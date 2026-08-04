import { BoardShape, type Cell, type LevelData } from './types';

export const LEVEL_TWO_TOTAL = 100;
export const LEVEL_TWO_STAR_MILESTONES = [25, 60, 100] as const;
export const LEVEL_TWO_BALL_COLOR = 0x4f8f45;

export interface LevelTwoStageDefinition {
  columns: number;
  rows: number;
  numberOffset: number;
}

export const LEVEL_TWO_STAGE_DEFINITIONS: readonly LevelTwoStageDefinition[] = [
  { columns: 5, rows: 5, numberOffset: 0 },
  { columns: 5, rows: 7, numberOffset: 25 },
  { columns: 5, rows: 8, numberOffset: 60 },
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
