import { BoardShape, type Cell, type LevelData } from './types';

export const PUZZLE_LEVEL_COUNT = 5;
export const PUZZLE_ARTWORK_LEVEL_COUNT = 5;
export const PUZZLE_TOTAL = 66;

const PUZZLE_COMPACT_STAGE_LEVEL_COUNT = 3;

export const PUZZLE_STAGE_DEFINITIONS = [
  { columns: 3, rows: 3, numberOffset: 0 },
  { columns: 4, rows: 4, numberOffset: 9 },
  { columns: 4, rows: 4, numberOffset: 25 },
  { columns: 5, rows: 5, numberOffset: 41 },
] as const;

const PUZZLE_LATER_STAGE_DEFINITIONS = [
  { columns: 3, rows: 3, numberOffset: 0 },
  { columns: 4, rows: 4, numberOffset: 9 },
  { columns: 5, rows: 5, numberOffset: 25 },
  { columns: 5, rows: 5, numberOffset: 50 },
] as const;

type PathTransform =
  | 'identity'
  | 'flip-x'
  | 'flip-y'
  | 'rotate-180'
  | 'transpose'
  | 'transpose-flip-x'
  | 'transpose-flip-y'
  | 'anti-transpose';

const LEVEL_PATH_TRANSFORMS: readonly (readonly PathTransform[])[] = [
  ['identity', 'transpose', 'flip-x', 'transpose-flip-y'],
  ['transpose', 'flip-y', 'transpose-flip-x', 'rotate-180'],
  ['flip-x', 'transpose-flip-y', 'identity', 'anti-transpose'],
  ['transpose-flip-x', 'rotate-180', 'flip-y', 'transpose'],
  ['flip-y', 'anti-transpose', 'transpose-flip-y', 'flip-x'],
];

const activeCellsFor = (columns: number, rows: number): Cell[] => (
  Array.from({ length: columns * rows }, (_, index) => ({
    x: index % columns,
    y: Math.floor(index / columns),
  }))
);

const clampInteger = (value: number, minimum: number, maximum: number): number => (
  Math.max(minimum, Math.min(maximum, Math.floor(value)))
);

/**
 * Maps each puzzle stage to the matching quarter of its finished artwork:
 * top-left, top-right, bottom-left, then bottom-right.
 */
export const puzzleArtworkSlotForStageCell = (
  stageIndex: number,
  cell: Cell,
  columns: number,
  rows: number,
  artworkColumns: number,
  artworkRows: number,
): number => {
  const quadrant = clampInteger(stageIndex, 0, PUZZLE_STAGE_DEFINITIONS.length - 1);
  const quadrantColumn = quadrant % 2;
  const quadrantRow = Math.floor(quadrant / 2);
  const safeColumns = Math.max(1, Math.floor(columns));
  const safeRows = Math.max(1, Math.floor(rows));
  const safeArtworkColumns = Math.max(1, Math.floor(artworkColumns));
  const safeArtworkRows = Math.max(1, Math.floor(artworkRows));
  const normalizedX = (
    clampInteger(cell.x, 0, safeColumns - 1) + 0.5
  ) / safeColumns;
  const normalizedY = (
    clampInteger(cell.y, 0, safeRows - 1) + 0.5
  ) / safeRows;
  const artworkX = (quadrantColumn + normalizedX) * 0.5;
  const artworkY = (quadrantRow + normalizedY) * 0.5;
  const artworkColumn = Math.min(
    safeArtworkColumns - 1,
    Math.floor(artworkX * safeArtworkColumns),
  );
  const artworkRow = Math.min(
    safeArtworkRows - 1,
    Math.floor(artworkY * safeArtworkRows),
  );
  return artworkRow * safeArtworkColumns + artworkColumn;
};

const horizontalSnakePath = (columns: number, rows: number): Cell[] => (
  Array.from({ length: rows }).flatMap((_, row) => {
    const rowColumns = Array.from({ length: columns }, (__, column) => column);
    if (row % 2 === 1) rowColumns.reverse();
    return rowColumns.map((column) => ({ x: column, y: row }));
  })
);

const transformCell = (
  cell: Cell,
  columns: number,
  rows: number,
  transform: PathTransform,
): Cell => {
  switch (transform) {
    case 'flip-x':
      return { x: columns - 1 - cell.x, y: cell.y };
    case 'flip-y':
      return { x: cell.x, y: rows - 1 - cell.y };
    case 'rotate-180':
      return { x: columns - 1 - cell.x, y: rows - 1 - cell.y };
    case 'transpose':
      return { x: cell.y, y: cell.x };
    case 'transpose-flip-x':
      return { x: rows - 1 - cell.y, y: cell.x };
    case 'transpose-flip-y':
      return { x: cell.y, y: columns - 1 - cell.x };
    case 'anti-transpose':
      return { x: rows - 1 - cell.y, y: columns - 1 - cell.x };
    default:
      return { ...cell };
  }
};

const normalizedPuzzleLevelId = (levelId: number): number => (
  Number.isFinite(levelId)
    ? Math.max(1, Math.min(PUZZLE_LEVEL_COUNT, Math.floor(levelId)))
    : 1
);

export const puzzleStageDefinitions = (levelIdValue: number) => (
  normalizedPuzzleLevelId(levelIdValue) <= PUZZLE_COMPACT_STAGE_LEVEL_COUNT
    ? PUZZLE_STAGE_DEFINITIONS
    : PUZZLE_LATER_STAGE_DEFINITIONS
);

export const puzzleTotalForLevel = (levelIdValue: number): number => (
  puzzleStageDefinitions(levelIdValue).reduce(
    (total, { columns, rows }) => total + columns * rows,
    0,
  )
);

export const createPuzzleStages = (levelIdValue: number): LevelData[] => {
  const levelId = normalizedPuzzleLevelId(levelIdValue);
  const transforms = LEVEL_PATH_TRANSFORMS[levelId - 1];
  return puzzleStageDefinitions(levelId).map((definition, index) => {
    const { columns, rows } = definition;
    const solutionPath = horizontalSnakePath(columns, rows).map((cell) => (
      transformCell(cell, columns, rows, transforms[index])
    ));
    return {
      levelId,
      boardShape: BoardShape.Square,
      columns,
      rows,
      activeCells: activeCellsFor(columns, rows),
      solutionPath,
      pathSource: 'generated',
      custom: false,
    };
  });
};

export const PUZZLE_LEVELS: readonly LevelData[] = Array.from(
  { length: PUZZLE_LEVEL_COUNT },
  (_, index) => createPuzzleStages(index + 1)[0],
);

export const puzzleStageTotal = (stages: readonly LevelData[]): number => (
  stages.reduce((total, stage) => total + stage.solutionPath.length, 0)
);
