import { BoardShape, type Cell, type LevelData } from './types';
import {
  createPuzzle2Level13Stages,
  PUZZLE2_LEVEL_THIRTEEN_ID,
  PUZZLE2_LEVEL_THIRTEEN_STAGE_DEFINITIONS,
} from './puzzle2Level13Stages';

export const PUZZLE2_LEVEL_COUNT = 13;
export const PUZZLE2_ARTWORK_LEVEL_COUNT = 12;
export const PUZZLE2_TOTAL = 66;

const PUZZLE2_COMPACT_STAGE_LEVEL_COUNT = 3;

export const PUZZLE2_STAGE_DEFINITIONS = [
  { columns: 3, rows: 3, numberOffset: 0, progressOffset: 0 },
  { columns: 4, rows: 4, numberOffset: 0, progressOffset: 9 },
  { columns: 4, rows: 4, numberOffset: 0, progressOffset: 25 },
  { columns: 5, rows: 5, numberOffset: 0, progressOffset: 41 },
] as const;

const PUZZLE2_LATER_STAGE_DEFINITIONS = [
  { columns: 3, rows: 3, numberOffset: 0, progressOffset: 0 },
  { columns: 4, rows: 4, numberOffset: 0, progressOffset: 9 },
  { columns: 5, rows: 5, numberOffset: 0, progressOffset: 25 },
  { columns: 5, rows: 5, numberOffset: 0, progressOffset: 50 },
] as const;

// Level 7 is an independent copy of level 1. Keep a separate definition so
// later tuning either level cannot silently change the other one.
const PUZZLE2_LEVEL_SEVEN_STAGE_DEFINITIONS = [
  { columns: 3, rows: 3, numberOffset: 0, progressOffset: 0 },
  { columns: 4, rows: 4, numberOffset: 0, progressOffset: 9 },
  { columns: 4, rows: 4, numberOffset: 0, progressOffset: 25 },
  { columns: 5, rows: 5, numberOffset: 0, progressOffset: 41 },
] as const;

// Level 8 is another isolated copy of level 1. It owns its stage definition
// so its transition experiment can evolve without coupling the source level.
const PUZZLE2_LEVEL_EIGHT_STAGE_DEFINITIONS = [
  { columns: 3, rows: 3, numberOffset: 0, progressOffset: 0 },
  { columns: 4, rows: 4, numberOffset: 0, progressOffset: 9 },
  { columns: 4, rows: 4, numberOffset: 0, progressOffset: 25 },
  { columns: 5, rows: 5, numberOffset: 0, progressOffset: 41 },
] as const;

// Levels 9 and 10 deliberately own their board-size arrays. Their charge
// effects and paths can now be tuned without changing any earlier campaign.
const PUZZLE2_LEVEL_NINE_STAGE_DEFINITIONS = [
  { columns: 3, rows: 3, numberOffset: 0, progressOffset: 0 },
  { columns: 4, rows: 4, numberOffset: 0, progressOffset: 9 },
  { columns: 4, rows: 4, numberOffset: 0, progressOffset: 25 },
  { columns: 5, rows: 5, numberOffset: 0, progressOffset: 41 },
] as const;

const PUZZLE2_LEVEL_TEN_STAGE_DEFINITIONS = [
  { columns: 3, rows: 3, numberOffset: 0, progressOffset: 0 },
  { columns: 4, rows: 4, numberOffset: 0, progressOffset: 9 },
  { columns: 4, rows: 4, numberOffset: 0, progressOffset: 25 },
  { columns: 5, rows: 5, numberOffset: 0, progressOffset: 41 },
] as const;

// Level 11 is an independent copy of level 7. Its stage-completion animation
// can evolve without coupling the source level's board configuration.
const PUZZLE2_LEVEL_ELEVEN_STAGE_DEFINITIONS = [
  { columns: 3, rows: 3, numberOffset: 0, progressOffset: 0 },
  { columns: 4, rows: 4, numberOffset: 0, progressOffset: 9 },
  { columns: 4, rows: 4, numberOffset: 0, progressOffset: 25 },
  { columns: 5, rows: 5, numberOffset: 0, progressOffset: 41 },
] as const;

// Level 12 is a dedicated visual-validation copy. Its board capacities remain
// identical to level 11 while all charge experimentation stays level-local.
const PUZZLE2_LEVEL_TWELVE_STAGE_DEFINITIONS = [
  { columns: 3, rows: 3, numberOffset: 0, progressOffset: 0 },
  { columns: 4, rows: 4, numberOffset: 0, progressOffset: 9 },
  { columns: 4, rows: 4, numberOffset: 0, progressOffset: 25 },
  { columns: 5, rows: 5, numberOffset: 0, progressOffset: 41 },
] as const;

const PUZZLE2_QUESTION_HINT_DELAYS_MS = [
  0,
  0,
  1000,
  2000,
  3000,
  2000,
  0,
  0,
  3000,
  3000,
  0,
  0,
  0,
] as const;

type Puzzle2PathTransform =
  | 'identity'
  | 'flip-x'
  | 'flip-y'
  | 'rotate-180'
  | 'transpose'
  | 'transpose-flip-x'
  | 'transpose-flip-y'
  | 'anti-transpose';

const PUZZLE2_LEVEL_PATH_TRANSFORMS: readonly (readonly Puzzle2PathTransform[])[] = [
  ['identity', 'transpose', 'flip-x', 'transpose-flip-y'],
  ['transpose', 'flip-y', 'transpose-flip-x', 'rotate-180'],
  ['flip-x', 'transpose-flip-y', 'identity', 'anti-transpose'],
  ['transpose-flip-x', 'rotate-180', 'flip-y', 'transpose'],
  ['flip-y', 'anti-transpose', 'transpose-flip-y', 'flip-x'],
  ['transpose-flip-x', 'rotate-180', 'flip-y', 'transpose'],
  ['identity', 'transpose', 'flip-x', 'transpose-flip-y'],
  ['identity', 'transpose', 'flip-x', 'transpose-flip-y'],
  ['rotate-180', 'transpose-flip-x', 'flip-y', 'anti-transpose'],
  ['anti-transpose', 'flip-x', 'transpose-flip-y', 'rotate-180'],
  ['identity', 'transpose', 'flip-x', 'transpose-flip-y'],
  ['identity', 'transpose', 'flip-x', 'transpose-flip-y'],
];

const puzzle2ActiveCellsFor = (columns: number, rows: number): Cell[] => (
  Array.from({ length: columns * rows }, (_, index) => ({
    x: index % columns,
    y: Math.floor(index / columns),
  }))
);

const clampPuzzle2Integer = (value: number, minimum: number, maximum: number): number => (
  Math.max(minimum, Math.min(maximum, Math.floor(value)))
);

export const puzzle2ArtworkSlotForStageCell = (
  stageIndex: number,
  cell: Cell,
  columns: number,
  rows: number,
  artworkColumns: number,
  artworkRows: number,
): number => {
  const quadrant = clampPuzzle2Integer(stageIndex, 0, PUZZLE2_STAGE_DEFINITIONS.length - 1);
  const quadrantColumn = quadrant % 2;
  const quadrantRow = Math.floor(quadrant / 2);
  const safeColumns = Math.max(1, Math.floor(columns));
  const safeRows = Math.max(1, Math.floor(rows));
  const safeArtworkColumns = Math.max(1, Math.floor(artworkColumns));
  const safeArtworkRows = Math.max(1, Math.floor(artworkRows));
  const normalizedX = (
    clampPuzzle2Integer(cell.x, 0, safeColumns - 1) + 0.5
  ) / safeColumns;
  const normalizedY = (
    clampPuzzle2Integer(cell.y, 0, safeRows - 1) + 0.5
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

const puzzle2HorizontalSnakePath = (columns: number, rows: number): Cell[] => (
  Array.from({ length: rows }).flatMap((_, row) => {
    const rowColumns = Array.from({ length: columns }, (__, column) => column);
    if (row % 2 === 1) rowColumns.reverse();
    return rowColumns.map((column) => ({ x: column, y: row }));
  })
);

const transformPuzzle2Cell = (
  cell: Cell,
  columns: number,
  rows: number,
  transform: Puzzle2PathTransform,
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

const normalizedPuzzle2LevelId = (levelId: number): number => (
  Number.isFinite(levelId)
    ? Math.max(1, Math.min(PUZZLE2_LEVEL_COUNT, Math.floor(levelId)))
    : 1
);

export const puzzle2QuestionHintDelayMs = (levelIdValue: number): number => (
  PUZZLE2_QUESTION_HINT_DELAYS_MS[normalizedPuzzle2LevelId(levelIdValue) - 1]
);

export const puzzle2StageDefinitions = (levelIdValue: number) => {
  const levelId = normalizedPuzzle2LevelId(levelIdValue);
  if (levelId === PUZZLE2_LEVEL_THIRTEEN_ID) {
    return PUZZLE2_LEVEL_THIRTEEN_STAGE_DEFINITIONS;
  }
  if (levelId === 12) return PUZZLE2_LEVEL_TWELVE_STAGE_DEFINITIONS;
  if (levelId === 11) return PUZZLE2_LEVEL_ELEVEN_STAGE_DEFINITIONS;
  if (levelId === 10) return PUZZLE2_LEVEL_TEN_STAGE_DEFINITIONS;
  if (levelId === 9) return PUZZLE2_LEVEL_NINE_STAGE_DEFINITIONS;
  if (levelId === 8) return PUZZLE2_LEVEL_EIGHT_STAGE_DEFINITIONS;
  if (levelId === 7) return PUZZLE2_LEVEL_SEVEN_STAGE_DEFINITIONS;
  return levelId <= PUZZLE2_COMPACT_STAGE_LEVEL_COUNT
    ? PUZZLE2_STAGE_DEFINITIONS
    : PUZZLE2_LATER_STAGE_DEFINITIONS;
};

export const puzzle2TotalForLevel = (levelIdValue: number): number => (
  puzzle2StageDefinitions(levelIdValue).reduce(
    (total, { columns, rows }) => total + columns * rows,
    0,
  )
);

export const createPuzzle2Stages = (levelIdValue: number): LevelData[] => {
  const levelId = normalizedPuzzle2LevelId(levelIdValue);
  if (levelId === PUZZLE2_LEVEL_THIRTEEN_ID) return createPuzzle2Level13Stages();
  const transforms = PUZZLE2_LEVEL_PATH_TRANSFORMS[levelId - 1];
  return puzzle2StageDefinitions(levelId).map((definition, index) => {
    const { columns, rows } = definition;
    const solutionPath = puzzle2HorizontalSnakePath(columns, rows).map((cell) => (
      transformPuzzle2Cell(cell, columns, rows, transforms[index])
    ));
    return {
      levelId,
      boardShape: BoardShape.Square,
      columns,
      rows,
      activeCells: puzzle2ActiveCellsFor(columns, rows),
      solutionPath,
      pathSource: 'generated',
      custom: false,
    };
  });
};

export const PUZZLE2_LEVELS: readonly LevelData[] = Array.from(
  { length: PUZZLE2_LEVEL_COUNT },
  (_, index) => createPuzzle2Stages(index + 1)[0],
);

export const puzzle2StageTotal = (stages: readonly LevelData[]): number => (
  stages.reduce((total, stage) => total + stage.solutionPath.length, 0)
);
