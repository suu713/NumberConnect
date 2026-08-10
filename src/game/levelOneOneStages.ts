import { BoardShape, type Cell, type LevelData } from './types';

export const LEVEL_ONE_ONE_LEVEL_ID = 0;
export const LEVEL_ONE_ONE_LABEL = '1-1';
export const LEVEL_ONE_ONE_TOTAL = 13;
export const LEVEL_ONE_ONE_PALETTE_STAGE_INDEX = 1;
export const LEVEL_ONE_ONE_PALETTE_CELL_INDEX = 4;
export const LEVEL_ONE_ONE_RABBIT_STAGE_INDEX = 1;
export const LEVEL_ONE_ONE_RABBIT_CELL_INDEX = 6;
export const LEVEL_ONE_ONE_TUTORIAL_START_INDEX = 0;
export const LEVEL_ONE_ONE_TUTORIAL_END_INDEX = 3;
export const LEVEL_ONE_ONE_TUTORIAL_CYCLE_MS = 2200;
export const LEVEL_ONE_ONE_TUTORIAL_TRANSITION_MS = 400;
export const LEVEL_ONE_ONE_FOLLOWUP_HINT_START_INDEX = 2;
export const LEVEL_ONE_ONE_FOLLOWUP_HINT_END_INDEX = 3;
export const LEVEL_ONE_ONE_FOLLOWUP_HINT_DELAY_MS = 2000;

export interface LevelOneOneStageDefinition {
  columns: number;
  rows: number;
  numberOffset: number;
  progressOffset: number;
}

export const LEVEL_ONE_ONE_STAGE_DEFINITIONS: readonly LevelOneOneStageDefinition[] = [
  { columns: 4, rows: 1, numberOffset: 0, progressOffset: 0 },
  { columns: 3, rows: 3, numberOffset: 0, progressOffset: 4 },
];

const straightPath = (): Cell[] => (
  Array.from({ length: 4 }, (_, x) => ({ x, y: 0 }))
);

const simpleSnakePath = (): Cell[] => [
  { x: 0, y: 0 },
  { x: 1, y: 0 },
  { x: 2, y: 0 },
  { x: 2, y: 1 },
  { x: 1, y: 1 },
  { x: 0, y: 1 },
  { x: 0, y: 2 },
  { x: 1, y: 2 },
  { x: 2, y: 2 },
];

const createStage = (
  source: LevelData,
  definition: LevelOneOneStageDefinition,
  solutionPath: Cell[],
  hiddenNumbers: readonly number[],
): LevelData => ({
  levelId: LEVEL_ONE_ONE_LEVEL_ID,
  boardShape: BoardShape.Rectangle,
  columns: definition.columns,
  rows: definition.rows,
  activeCells: solutionPath.map((cell) => ({ ...cell })),
  solutionPath: solutionPath.map((cell) => ({ ...cell })),
  pathSource: 'manual',
  hiddenCells: hiddenNumbers.map((number) => ({ ...solutionPath[number - 1] })),
  backgroundResourcePath: source.backgroundResourcePath,
  custom: false,
});

export const LEVEL_ONE_ONE_LEVEL: LevelData = {
  levelId: LEVEL_ONE_ONE_LEVEL_ID,
  boardShape: BoardShape.Rectangle,
  columns: 4,
  rows: 1,
  activeCells: straightPath(),
  solutionPath: straightPath(),
  pathSource: 'manual',
  hiddenCells: [],
  backgroundResourcePath: 'LevelBackgrounds/apple',
  custom: false,
};

export const createLevelOneOneStages = (source: LevelData): LevelData[] => {
  const firstPath = straightPath();
  const secondPath = simpleSnakePath();
  return [
    createStage(source, LEVEL_ONE_ONE_STAGE_DEFINITIONS[0], firstPath, []),
    createStage(source, LEVEL_ONE_ONE_STAGE_DEFINITIONS[1], secondPath, [2, 4, 6]),
  ];
};

export const levelOneOneStageProgressOffset = (stageIndex: number): number => (
  LEVEL_ONE_ONE_STAGE_DEFINITIONS[stageIndex]?.progressOffset ?? 0
);
