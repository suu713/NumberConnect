import {
  BoardShape,
  type Cell,
  type LevelData,
  type PuzzleBallMaterial,
} from './types';

export const PUZZLE3_LEVEL_COUNT = 10;
export const PUZZLE3_ARTWORK_LEVEL_COUNT = 10;
export const PUZZLE3_TOTAL = 66;
export const PUZZLE3_EXPANDED_TOTAL = 164;
export const PUZZLE3_PENULTIMATE_LEVEL_ID = PUZZLE3_LEVEL_COUNT - 1;
export const PUZZLE3_PENULTIMATE_MILESTONES = [25, 50, 75] as const;
export const PUZZLE3_FINAL_LEVEL_ID = PUZZLE3_LEVEL_COUNT;
export const PUZZLE3_FINAL_STAGE_COUNT = 4;

export const puzzle3FinalArtworkRevealPercentage = (
  completedStagesValue: number,
): number => {
  const completedStages = Number.isFinite(completedStagesValue)
    ? Math.max(0, Math.min(PUZZLE3_FINAL_STAGE_COUNT, Math.floor(completedStagesValue)))
    : 0;
  return completedStages / PUZZLE3_FINAL_STAGE_COUNT * 100;
};

const PUZZLE3_PENULTIMATE_TRACK_WIDTH = 450;
const PUZZLE3_PENULTIMATE_FRAME_SIZE = 60;
const PUZZLE3_PENULTIMATE_FRAME_GAP = 8;
const PUZZLE3_PENULTIMATE_RAIL_END = (
  PUZZLE3_PENULTIMATE_TRACK_WIDTH
  - PUZZLE3_PENULTIMATE_FRAME_SIZE * 0.5
  - PUZZLE3_PENULTIMATE_FRAME_GAP
);

export interface Puzzle3PenultimateProgressState {
  percentage: number;
  railFillPercentage: number;
  earnedMilestones: readonly boolean[];
  frameComplete: boolean;
}

export const puzzle3PenultimateProgressState = (
  progressPercentageValue: number,
): Puzzle3PenultimateProgressState => {
  const percentage = Number.isFinite(progressPercentageValue)
    ? Math.max(0, Math.min(100, progressPercentageValue))
    : 0;
  const finalMilestone = PUZZLE3_PENULTIMATE_MILESTONES.at(-1)!;
  const finalMilestonePosition = (
    PUZZLE3_PENULTIMATE_TRACK_WIDTH * finalMilestone / 100
  );
  const fillPosition = percentage <= finalMilestone
    ? PUZZLE3_PENULTIMATE_TRACK_WIDTH * percentage / 100
    : finalMilestonePosition + (
        (percentage - finalMilestone)
        / (100 - finalMilestone)
        * (PUZZLE3_PENULTIMATE_RAIL_END - finalMilestonePosition)
      );

  return {
    percentage,
    railFillPercentage: Math.max(
      0,
      Math.min(100, fillPosition / PUZZLE3_PENULTIMATE_RAIL_END * 100),
    ),
    earnedMilestones: PUZZLE3_PENULTIMATE_MILESTONES.map((milestone) => (
      percentage >= milestone
    )),
    frameComplete: percentage >= 100,
  };
};

export const PUZZLE3_LEVEL_ONE_STAGE_MATERIALS = [
  'cookie',
  'wood',
  'candy',
  'yarn-ball',
] as const satisfies readonly PuzzleBallMaterial[];

export const PUZZLE3_LEVEL_SIX_STAGE_MATERIALS = [
  'marshmallow',
  'dandelion',
  'vine',
  'cheese-ball',
] as const satisfies readonly PuzzleBallMaterial[];

export const PUZZLE3_LEVEL_SEVEN_STAGE_MATERIALS = [
  'sprinkle-candy',
  'terrazzo',
  'mother-of-pearl',
  'sugar-crystal',
] as const satisfies readonly PuzzleBallMaterial[];

export const puzzle3BallMaterialForStage = (
  levelId: number,
  stageIndex: number,
): PuzzleBallMaterial | undefined => (
  Number.isInteger(stageIndex)
    ? levelId === 1
      ? PUZZLE3_LEVEL_ONE_STAGE_MATERIALS[stageIndex]
      : levelId === 6
        ? PUZZLE3_LEVEL_SIX_STAGE_MATERIALS[stageIndex]
        : levelId === 7
          ? PUZZLE3_LEVEL_SEVEN_STAGE_MATERIALS[stageIndex]
          : undefined
    : undefined
);

export const PUZZLE3_STAGE_DEFINITIONS = [
  { columns: 3, rows: 3, numberOffset: 0, progressOffset: 0 },
  { columns: 4, rows: 4, numberOffset: 0, progressOffset: 9 },
  { columns: 4, rows: 4, numberOffset: 0, progressOffset: 25 },
  { columns: 5, rows: 5, numberOffset: 0, progressOffset: 41 },
] as const;

export const PUZZLE3_EXPANDED_STAGE_DEFINITIONS = [
  { columns: 3, rows: 3, numberOffset: 0, progressOffset: 0 },
  { columns: 5, rows: 5, numberOffset: 0, progressOffset: 9 },
  { columns: 7, rows: 7, numberOffset: 0, progressOffset: 34 },
  { columns: 9, rows: 9, numberOffset: 0, progressOffset: 83 },
] as const;

type Puzzle3PathTransform =
  | 'identity'
  | 'flip-x'
  | 'flip-y'
  | 'rotate-180'
  | 'transpose'
  | 'transpose-flip-x'
  | 'transpose-flip-y'
  | 'anti-transpose';

const PUZZLE3_LEVEL_PATH_TRANSFORMS: readonly (readonly Puzzle3PathTransform[])[] = [
  ['identity', 'transpose', 'flip-x', 'transpose-flip-y'],
  ['transpose', 'flip-y', 'anti-transpose', 'rotate-180'],
  ['flip-x', 'transpose-flip-y', 'identity', 'anti-transpose'],
  ['transpose-flip-x', 'rotate-180', 'flip-y', 'transpose'],
  ['flip-y', 'anti-transpose', 'transpose-flip-y', 'flip-x'],
  ['rotate-180', 'identity', 'transpose-flip-x', 'flip-y'],
  ['anti-transpose', 'transpose-flip-x', 'rotate-180', 'identity'],
  ['transpose-flip-y', 'flip-x', 'transpose', 'rotate-180'],
  ['rotate-180', 'transpose', 'anti-transpose', 'flip-y'],
  ['anti-transpose', 'identity', 'transpose-flip-y', 'transpose-flip-x'],
];

const normalizePuzzle3LevelId = (levelIdValue: number): number => (
  Number.isFinite(levelIdValue)
    ? Math.max(1, Math.min(PUZZLE3_LEVEL_COUNT, Math.floor(levelIdValue)))
    : 1
);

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

const transformCell = (
  cell: Cell,
  columns: number,
  rows: number,
  transform: Puzzle3PathTransform,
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

export const puzzle3StageDefinitions = (levelIdValue: number) => {
  const levelId = normalizePuzzle3LevelId(levelIdValue);
  return levelId >= 7 && levelId <= 10
    ? PUZZLE3_EXPANDED_STAGE_DEFINITIONS
    : PUZZLE3_STAGE_DEFINITIONS;
};

export const puzzle3TotalForLevel = (levelIdValue: number): number => (
  puzzle3StageDefinitions(levelIdValue).reduce(
    (total, stage) => total + stage.columns * stage.rows,
    0,
  )
);

export const createPuzzle3Stages = (levelIdValue: number): LevelData[] => {
  const levelId = normalizePuzzle3LevelId(levelIdValue);
  const transforms = PUZZLE3_LEVEL_PATH_TRANSFORMS[levelId - 1]!;
  return puzzle3StageDefinitions(levelId).map(({ columns, rows }, stageIndex) => ({
    levelId,
    boardShape: BoardShape.Square,
    columns,
    rows,
    activeCells: activeCellsFor(columns, rows),
    solutionPath: horizontalSnakePath(columns, rows).map((cell) => (
      transformCell(cell, columns, rows, transforms[stageIndex]!)
    )),
    pathSource: 'generated',
    custom: false,
  }));
};

export const PUZZLE3_LEVELS: readonly LevelData[] = Array.from(
  { length: PUZZLE3_LEVEL_COUNT },
  (_, index) => createPuzzle3Stages(index + 1)[0]!,
);

export const puzzle3StageTotal = (stages: readonly LevelData[]): number => (
  stages.reduce((total, stage) => total + stage.solutionPath.length, 0)
);
