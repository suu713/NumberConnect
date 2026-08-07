import { BoardShape, type Cell, type LevelData } from './types';
export const LEVEL_THREE_TOTAL = 150;
export const LEVEL_THREE_STAR_MILESTONES = [25, 60, 100, 150] as const;
export const LEVEL_THREE_BALL_COLOR = 0x4f8f45;
export const LEVEL_THREE_PALETTE_STAGE_INDEX = 0;
export const LEVEL_THREE_BRUSH_STAGE_INDEX = 1;
export const LEVEL_THREE_BOARD_STAGE_INDEX = 2;

export const LEVEL_THREE_STAGE_DEFINITIONS = [
  { columns: 5, rows: 5, numberOffset: 0 },
  { columns: 5, rows: 7, numberOffset: 25 },
  { columns: 5, rows: 8, numberOffset: 60 },
  { columns: 5, rows: 10, numberOffset: 100 },
] as const;

const activeCellsFor = (columns: number, rows: number): Cell[] => (
  Array.from({ length: columns * rows }, (_, index) => ({
    x: index % columns,
    y: Math.floor(index / columns),
  }))
);

const verticalSnakePath = (columns: number, rows: number): Cell[] => (
  Array.from({ length: columns }).flatMap((_, column) => {
    const columnRows = Array.from({ length: rows }, (__, row) => row);
    if (column % 2 === 1) columnRows.reverse();
    return columnRows.map((row) => ({ x: column, y: row }));
  })
);

const horizontalSnakePath = (columns: number, rows: number): Cell[] => (
  Array.from({ length: rows }).flatMap((_, row) => {
    const rowColumns = Array.from({ length: columns }, (__, column) => column);
    if (row % 2 === 1) rowColumns.reverse();
    return rowColumns.map((column) => ({ x: column, y: row }));
  })
);

const createStage = (
  source: LevelData,
  definition: (typeof LEVEL_THREE_STAGE_DEFINITIONS)[number],
  pathDirection: 'horizontal' | 'vertical',
): LevelData => {
  return {
    levelId: source.levelId,
    boardShape: BoardShape.Rectangle,
    columns: definition.columns,
    rows: definition.rows,
    activeCells: activeCellsFor(definition.columns, definition.rows),
    solutionPath: pathDirection === 'horizontal'
      ? horizontalSnakePath(definition.columns, definition.rows)
      : verticalSnakePath(definition.columns, definition.rows),
    pathSource: 'generated',
    backgroundResourcePath: source.backgroundResourcePath,
    custom: source.custom,
  };
};

export const createLevelThreeStages = (source: LevelData): LevelData[] => [
  createStage(source, LEVEL_THREE_STAGE_DEFINITIONS[0], 'horizontal'),
  createStage(source, LEVEL_THREE_STAGE_DEFINITIONS[1], 'vertical'),
  createStage(source, LEVEL_THREE_STAGE_DEFINITIONS[2], 'horizontal'),
  createStage(source, LEVEL_THREE_STAGE_DEFINITIONS[3], 'vertical'),
];

export const levelThreeStageTotal = (stages: readonly LevelData[]): number => (
  stages.reduce((total, stage) => total + stage.solutionPath.length, 0)
);

const chooseLevelThreeCollectibleCellIndex = (
  cellCount: number,
  random: () => number = Math.random,
): number => {
  const normalizedCount = Math.max(1, Math.floor(cellCount));
  const edgePadding = Math.min(8, Math.floor((normalizedCount - 1) / 2));
  const firstCandidate = edgePadding;
  const candidateCount = Math.max(1, normalizedCount - edgePadding * 2);
  const sample = Math.max(0, Math.min(0.999999, random()));
  return firstCandidate + Math.floor(sample * candidateCount);
};

const chooseLevelThreeFinalCollectibleCellIndex = (
  cellCount: number,
  random: () => number = Math.random,
): number => {
  const normalizedCount = Math.max(1, Math.floor(cellCount));
  if (normalizedCount <= 2) return chooseLevelThreeCollectibleCellIndex(normalizedCount, random);
  const lastInteriorIndex = normalizedCount - 2;
  const firstCandidate = Math.max(1, Math.min(lastInteriorIndex, Math.round((normalizedCount - 1) * .2)));
  const lastCandidate = Math.max(firstCandidate, Math.min(lastInteriorIndex, Math.round((normalizedCount - 1) * .42)));
  const sample = Math.max(0, Math.min(.999999, random()));
  return firstCandidate + Math.floor(sample * (lastCandidate - firstCandidate + 1));
};

export const chooseLevelThreePaletteCellIndex = (
  cellCount: number,
  random: () => number = Math.random,
): number => chooseLevelThreeCollectibleCellIndex(cellCount, random);

export const chooseLevelThreeBoardCellIndex = (
  cellCount: number,
  random: () => number = Math.random,
): number => chooseLevelThreeFinalCollectibleCellIndex(cellCount, random);

export const chooseLevelThreeBrushCellIndex = (
  cellCount: number,
  random: () => number = Math.random,
): number => chooseLevelThreeCollectibleCellIndex(cellCount, random);
