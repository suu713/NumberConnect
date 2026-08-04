import { BoardShape, type Cell, type LevelData } from './types';

export const LEVEL_ONE_TOTAL = 108;
export const LEVEL_ONE_STAR_MILESTONES = [24, 60, 108] as const;

export interface LevelOneStageDefinition {
  columns: number;
  rows: number;
  numberOffset: number;
}

export const LEVEL_ONE_STAGE_DEFINITIONS: readonly LevelOneStageDefinition[] = [
  { columns: 4, rows: 6, numberOffset: 0 },
  { columns: 6, rows: 6, numberOffset: 24 },
  { columns: 6, rows: 8, numberOffset: 60 },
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

const isSixByEightLevel = (level: LevelData): boolean => (
  level.columns === 6
  && level.rows === 8
  && level.solutionPath.length === 48
  && level.activeCells.length === 48
);

export const createLevelOneStages = (source: LevelData): LevelData[] => {
  const first = createIntroStage(source, LEVEL_ONE_STAGE_DEFINITIONS[0], 'horizontal');
  const second = createIntroStage(source, LEVEL_ONE_STAGE_DEFINITIONS[1], 'vertical');
  const third = isSixByEightLevel(source)
    ? source
    : createIntroStage(source, LEVEL_ONE_STAGE_DEFINITIONS[2], 'horizontal');
  return [first, second, third];
};

export const levelOneStageTotal = (stages: readonly LevelData[]): number => (
  stages.reduce((total, stage) => total + stage.solutionPath.length, 0)
);

const chooseLevelOneCollectibleCellIndex = (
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

export const chooseLevelOneBoardCellIndex = (
  cellCount: number,
  random: () => number = Math.random,
): number => chooseLevelOneCollectibleCellIndex(cellCount, random);

export const chooseLevelOneBrushCellIndex = (
  cellCount: number,
  random: () => number = Math.random,
): number => chooseLevelOneCollectibleCellIndex(cellCount, random);
