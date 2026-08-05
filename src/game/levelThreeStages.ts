import type { LevelData } from './types';
import {
  chooseLevelOneBoardCellIndex,
  chooseLevelOneBrushCellIndex,
  createLevelOneStages,
  LEVEL_ONE_STAGE_DEFINITIONS,
} from './levelOneStages';

export const LEVEL_THREE_TOTAL = 108;
export const LEVEL_THREE_STAR_MILESTONES = [24, 60, 108] as const;
export const LEVEL_THREE_BALL_COLOR = 0x4f8f45;
export const LEVEL_THREE_BRUSH_STAGE_INDEX = 1;
export const LEVEL_THREE_BOARD_STAGE_INDEX = 2;

export const LEVEL_THREE_STAGE_DEFINITIONS = LEVEL_ONE_STAGE_DEFINITIONS.map((definition) => ({
  ...definition,
}));

export const createLevelThreeStages = (source: LevelData): LevelData[] => (
  createLevelOneStages(source)
);

export const levelThreeStageTotal = (stages: readonly LevelData[]): number => (
  stages.reduce((total, stage) => total + stage.solutionPath.length, 0)
);

export const chooseLevelThreeBoardCellIndex = (
  cellCount: number,
  random: () => number = Math.random,
): number => chooseLevelOneBoardCellIndex(cellCount, random);

export const chooseLevelThreeBrushCellIndex = (
  cellCount: number,
  random: () => number = Math.random,
): number => chooseLevelOneBrushCellIndex(cellCount, random);
