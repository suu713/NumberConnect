import { BoardShape, type Cell, type LevelData } from './types';

export const LEVEL_ONE_TOTAL = 25;
export const LEVEL_ONE_STAR_MILESTONES = [9, 25] as const;
export const LEVEL_ONE_PALETTE_STAGE_INDEX = 0;
export const LEVEL_ONE_BRUSH_STAGE_INDEX = 1;
export const LEVEL_ONE_BOARD_STAGE_INDEX = 1;
export const LEVEL_ONE_BALL_COLOR = 0xa5489d;

export interface LevelOneStageDefinition {
  columns: number;
  rows: number;
  numberOffset: number;
}

export const LEVEL_ONE_STAGE_DEFINITIONS: readonly LevelOneStageDefinition[] = [
  { columns: 3, rows: 3, numberOffset: 0 },
  { columns: 4, rows: 4, numberOffset: 9 },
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

const createIntroStage = (
  source: LevelData,
  definition: LevelOneStageDefinition,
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

export const createLevelOneStages = (source: LevelData): LevelData[] => {
  const first = createIntroStage(source, LEVEL_ONE_STAGE_DEFINITIONS[0], 'horizontal');
  const second = createIntroStage(source, LEVEL_ONE_STAGE_DEFINITIONS[1], 'vertical');
  return [first, second];
};

export const levelOneStageTotal = (stages: readonly LevelData[]): number => (
  stages.reduce((total, stage) => total + stage.solutionPath.length, 0)
);

const chooseLevelOneCollectibleCellIndex = (
  cellCount: number,
  startRatio: number,
  endRatio: number,
  random: () => number = Math.random,
): number => {
  const normalizedCount = Math.max(1, Math.floor(cellCount));
  if (normalizedCount <= 2) {
    const sample = Math.max(0, Math.min(0.999999, random()));
    return Math.floor(sample * normalizedCount);
  }
  const lastIndex = normalizedCount - 1;
  const lastInteriorIndex = lastIndex - 1;
  const firstCandidate = Math.max(1, Math.min(
    lastInteriorIndex,
    Math.round(lastIndex * startRatio),
  ));
  const lastCandidate = Math.max(firstCandidate, Math.min(
    lastInteriorIndex,
    Math.round(lastIndex * endRatio),
  ));
  const candidateCount = lastCandidate - firstCandidate + 1;
  const sample = Math.max(0, Math.min(0.999999, random()));
  return firstCandidate + Math.floor(sample * candidateCount);
};

export const chooseLevelOnePaletteCellIndex = (
  cellCount: number,
  random: () => number = Math.random,
): number => chooseLevelOneCollectibleCellIndex(cellCount, 0.35, 0.65, random);

export const chooseLevelOneBoardCellIndex = (
  cellCount: number,
  random: () => number = Math.random,
): number => chooseLevelOneCollectibleCellIndex(cellCount, 0.45, 0.52, random);

export const chooseLevelOneBrushCellIndex = (
  cellCount: number,
  random: () => number = Math.random,
): number => chooseLevelOneCollectibleCellIndex(cellCount, 0.12, 0.22, random);
