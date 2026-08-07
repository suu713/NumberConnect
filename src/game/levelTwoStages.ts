import { BoardShape, type Cell, type LevelData } from './types';

export const LEVEL_TWO_TOTAL = 86;
export const LEVEL_TWO_STAR_MILESTONES = [25, 50, 86] as const;
export const LEVEL_TWO_BALL_COLOR = 0x276fcb;
export const LEVEL_TWO_PALETTE_STAGE_INDEX = 0;
export const LEVEL_TWO_BRUSH_STAGE_INDEX = 1;
export const LEVEL_TWO_BOARD_STAGE_INDEX = 2;

export interface LevelTwoStageDefinition {
  columns: number;
  rows: number;
  numberOffset: number;
}

export const LEVEL_TWO_STAGE_DEFINITIONS: readonly LevelTwoStageDefinition[] = [
  { columns: 5, rows: 5, numberOffset: 0 },
  { columns: 5, rows: 5, numberOffset: 25 },
  { columns: 6, rows: 6, numberOffset: 50 },
];

const activeCellsFor = (columns: number, rows: number): Cell[] => (
  Array.from({ length: columns * rows }, (_, index) => ({
    x: index % columns,
    y: Math.floor(index / columns),
  }))
);

const horizontalSnakePath = (columns: number, rows: number): Cell[] => (
  Array.from({ length: rows }).flatMap((_, row) => {
    const rowColumns = Array.from({ length: columns }, (__, column) => column);
    if (row % 2 === 1) rowColumns.reverse();
    return rowColumns.map((column) => ({ x: column, y: row }));
  })
);

const verticalSnakePath = (columns: number, rows: number): Cell[] => (
  Array.from({ length: columns }).flatMap((_, column) => {
    const columnRows = Array.from({ length: rows }, (__, row) => row);
    if (column % 2 === 1) columnRows.reverse();
    return columnRows.map((row) => ({ x: column, y: row }));
  })
);

const createStage = (
  source: LevelData,
  definition: LevelTwoStageDefinition,
  pathDirection: 'horizontal' | 'vertical',
): LevelData => {
  const { columns, rows } = definition;
  return {
    levelId: source.levelId,
    boardShape: BoardShape.Rectangle,
    columns,
    rows,
    activeCells: activeCellsFor(columns, rows),
    solutionPath: pathDirection === 'horizontal'
      ? horizontalSnakePath(columns, rows)
      : verticalSnakePath(columns, rows),
    pathSource: 'generated',
    backgroundResourcePath: source.backgroundResourcePath,
    custom: source.custom,
  };
};

export const createLevelTwoStages = (source: LevelData): LevelData[] => [
  createStage(source, LEVEL_TWO_STAGE_DEFINITIONS[0], 'horizontal'),
  createStage(source, LEVEL_TWO_STAGE_DEFINITIONS[1], 'vertical'),
  createStage(source, LEVEL_TWO_STAGE_DEFINITIONS[2], 'horizontal'),
];

export const levelTwoStageTotal = (stages: readonly LevelData[]): number => (
  stages.reduce((total, stage) => total + stage.solutionPath.length, 0)
);

const chooseLevelTwoCollectibleCellIndex = (
  cellCount: number,
  random: () => number = Math.random,
): number => {
  const normalizedCount = Math.max(1, Math.floor(cellCount));
  const edgePadding = Math.min(5, Math.floor((normalizedCount - 1) / 2));
  const firstCandidate = edgePadding;
  const candidateCount = Math.max(1, normalizedCount - edgePadding * 2);
  const sample = Math.max(0, Math.min(0.999999, random()));
  return firstCandidate + Math.floor(sample * candidateCount);
};

const chooseLevelTwoFinalCollectibleCellIndex = (
  cellCount: number,
  random: () => number = Math.random,
): number => {
  const normalizedCount = Math.max(1, Math.floor(cellCount));
  if (normalizedCount <= 2) return chooseLevelTwoCollectibleCellIndex(normalizedCount, random);
  const lastInteriorIndex = normalizedCount - 2;
  const firstCandidate = Math.max(1, Math.min(lastInteriorIndex, Math.round((normalizedCount - 1) * .22)));
  const lastCandidate = Math.max(firstCandidate, Math.min(lastInteriorIndex, Math.round((normalizedCount - 1) * .42)));
  const sample = Math.max(0, Math.min(.999999, random()));
  return firstCandidate + Math.floor(sample * (lastCandidate - firstCandidate + 1));
};

export const chooseLevelTwoPaletteCellIndex = (
  cellCount: number,
  random: () => number = Math.random,
): number => chooseLevelTwoCollectibleCellIndex(cellCount, random);

export const chooseLevelTwoBrushCellIndex = (
  cellCount: number,
  random: () => number = Math.random,
): number => chooseLevelTwoCollectibleCellIndex(cellCount, random);

export const chooseLevelTwoBoardCellIndex = (
  cellCount: number,
  random: () => number = Math.random,
): number => chooseLevelTwoFinalCollectibleCellIndex(cellCount, random);
