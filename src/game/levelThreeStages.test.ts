import { describe, expect, it } from 'vitest';
import levelsJson from '../../public/levels/levels.json';
import { decodeCompactLevelCollection } from './levelDataFormat';
import {
  chooseLevelThreeBoardCellIndex,
  chooseLevelThreeBrushCellIndex,
  createLevelThreeStages,
  LEVEL_THREE_BALL_COLOR,
  LEVEL_THREE_BOARD_STAGE_INDEX,
  LEVEL_THREE_BRUSH_STAGE_INDEX,
  LEVEL_THREE_STAGE_DEFINITIONS,
  LEVEL_THREE_STAR_MILESTONES,
  LEVEL_THREE_TOTAL,
  levelThreeStageTotal,
} from './levelThreeStages';
import { areNeighborCells } from './topology';

describe('level three stages', () => {
  const source = decodeCompactLevelCollection(levelsJson, false)[2];
  const stages = createLevelThreeStages(source);

  it('uses the artwork-stage board sizes with 108 cells in total', () => {
    expect(stages.map(({ columns, rows }) => [columns, rows])).toEqual([
      [4, 6],
      [6, 6],
      [6, 8],
    ]);
    expect(stages.map((stage) => stage.solutionPath.length)).toEqual([24, 36, 48]);
    expect(levelThreeStageTotal(stages)).toBe(LEVEL_THREE_TOTAL);
  });

  it('keeps all paths connected and owned by level three', () => {
    stages.forEach((stage) => {
      expect(stage.levelId).toBe(3);
      expect(stage.solutionPath.every((cell, index) => (
        index === 0 || areNeighborCells(stage.solutionPath[index - 1], cell, stage.boardShape)
      ))).toBe(true);
    });
    expect(stages[2]).toBe(source);
  });

  it('defines independent milestones and the same grass-green board color as level two', () => {
    expect(LEVEL_THREE_STAGE_DEFINITIONS.map(({ numberOffset }) => numberOffset)).toEqual([0, 24, 60]);
    expect(LEVEL_THREE_STAR_MILESTONES).toEqual([24, 60, 108]);
    expect(LEVEL_THREE_BALL_COLOR).toBe(0x4f8f45);
  });

  it('places the board and brush away from their stage endpoints', () => {
    expect(chooseLevelThreeBoardCellIndex(36, () => 0)).toBe(8);
    expect(chooseLevelThreeBoardCellIndex(36, () => 0.999999)).toBe(27);
    expect(chooseLevelThreeBrushCellIndex(48, () => 0)).toBe(8);
    expect(chooseLevelThreeBrushCellIndex(48, () => 0.999999)).toBe(39);
  });

  it('hides the brush before the board in level three', () => {
    expect(LEVEL_THREE_BRUSH_STAGE_INDEX).toBe(1);
    expect(LEVEL_THREE_BOARD_STAGE_INDEX).toBe(2);
  });
});
