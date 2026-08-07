import { describe, expect, it } from 'vitest';
import levelsJson from '../../public/levels/levels.json';
import { decodeCompactLevelCollection } from './levelDataFormat';
import {
  chooseLevelThreeBoardCellIndex,
  chooseLevelThreeBrushCellIndex,
  chooseLevelThreePaletteCellIndex,
  createLevelThreeStages,
  LEVEL_THREE_BALL_COLOR,
  LEVEL_THREE_BOARD_STAGE_INDEX,
  LEVEL_THREE_BRUSH_STAGE_INDEX,
  LEVEL_THREE_PALETTE_STAGE_INDEX,
  LEVEL_THREE_STAGE_DEFINITIONS,
  LEVEL_THREE_STAR_MILESTONES,
  LEVEL_THREE_TOTAL,
  levelThreeStageTotal,
} from './levelThreeStages';
import { areNeighborCells } from './topology';

describe('level three stages', () => {
  const source = decodeCompactLevelCollection(levelsJson, false)[2];
  const stages = createLevelThreeStages(source);

  it('retains its four independent legacy boards for 150 cells', () => {
    expect(stages.map(({ columns, rows }) => [columns, rows])).toEqual([
      [5, 5],
      [5, 7],
      [5, 8],
      [5, 10],
    ]);
    expect(stages.map((stage) => stage.solutionPath.length)).toEqual([25, 35, 40, 50]);
    expect(levelThreeStageTotal(stages)).toBe(LEVEL_THREE_TOTAL);
  });

  it('keeps all paths connected and owned by level three', () => {
    stages.forEach((stage) => {
      expect(stage.levelId).toBe(3);
      expect(stage.solutionPath.every((cell, index) => (
        index === 0 || areNeighborCells(stage.solutionPath[index - 1], cell, stage.boardShape)
      ))).toBe(true);
    });
  });

  it('defines independent milestones and the same grass-green board color as level two', () => {
    expect(LEVEL_THREE_STAGE_DEFINITIONS.map(({ numberOffset }) => numberOffset)).toEqual([0, 25, 60, 100]);
    expect(LEVEL_THREE_STAR_MILESTONES).toEqual([25, 60, 100, 150]);
    expect(LEVEL_THREE_BALL_COLOR).toBe(0x4f8f45);
  });

  it('places all three tools away from their stage endpoints', () => {
    expect(chooseLevelThreePaletteCellIndex(25, () => 0)).toBe(8);
    expect(chooseLevelThreePaletteCellIndex(25, () => 0.999999)).toBe(16);
    expect(chooseLevelThreeBrushCellIndex(35, () => 0)).toBe(8);
    expect(chooseLevelThreeBrushCellIndex(35, () => 0.999999)).toBe(26);
    expect(chooseLevelThreeBoardCellIndex(40, () => 0)).toBe(8);
    expect(chooseLevelThreeBoardCellIndex(40, () => 0.999999)).toBe(16);
    expect(chooseLevelThreeBoardCellIndex(50, () => 0)).toBe(10);
    expect(chooseLevelThreeBoardCellIndex(50, () => 0.999999)).toBe(21);
  });

  it('hides the palette, brush, and board in the first three stages', () => {
    expect(LEVEL_THREE_PALETTE_STAGE_INDEX).toBe(0);
    expect(LEVEL_THREE_BRUSH_STAGE_INDEX).toBe(1);
    expect(LEVEL_THREE_BOARD_STAGE_INDEX).toBe(2);
  });
});
