import { BoardShape, type Cell, type LevelData } from './types';
import {
  chooseLevelOneBoardCellIndex,
  chooseLevelOneBrushCellIndex,
} from './levelOneStages';
import {
  createLevelTwoStages,
  LEVEL_TWO_STAGE_DEFINITIONS,
} from './levelTwoStages';

export const LEVEL_THREE_TOTAL = 150;
export const LEVEL_THREE_STAR_MILESTONES = [25, 60, 100, 150] as const;
export const LEVEL_THREE_BALL_COLOR = 0x4f8f45;
export const LEVEL_THREE_PALETTE_STAGE_INDEX = 0;
export const LEVEL_THREE_BRUSH_STAGE_INDEX = 1;
export const LEVEL_THREE_BOARD_STAGE_INDEX = 2;

export const LEVEL_THREE_STAGE_DEFINITIONS = [
  ...LEVEL_TWO_STAGE_DEFINITIONS.map((definition) => ({ ...definition })),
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

const createFinalStage = (source: LevelData): LevelData => {
  const definition = LEVEL_THREE_STAGE_DEFINITIONS[3];
  return {
    levelId: source.levelId,
    boardShape: BoardShape.Rectangle,
    columns: definition.columns,
    rows: definition.rows,
    activeCells: activeCellsFor(definition.columns, definition.rows),
    solutionPath: verticalSnakePath(definition.columns, definition.rows),
    pathSource: 'generated',
    backgroundResourcePath: source.backgroundResourcePath,
    custom: source.custom,
  };
};

export const createLevelThreeStages = (source: LevelData): LevelData[] => [
  ...createLevelTwoStages(source),
  createFinalStage(source),
];

export const levelThreeStageTotal = (stages: readonly LevelData[]): number => (
  stages.reduce((total, stage) => total + stage.solutionPath.length, 0)
);

export const chooseLevelThreePaletteCellIndex = (
  cellCount: number,
  random: () => number = Math.random,
): number => chooseLevelOneBoardCellIndex(cellCount, random);

export const chooseLevelThreeBoardCellIndex = (
  cellCount: number,
  random: () => number = Math.random,
): number => chooseLevelOneBoardCellIndex(cellCount, random);

export const chooseLevelThreeBrushCellIndex = (
  cellCount: number,
  random: () => number = Math.random,
): number => chooseLevelOneBrushCellIndex(cellCount, random);
