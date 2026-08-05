import { describe, expect, it } from 'vitest';
import levelsJson from '../../public/levels/levels.json';
import { decodeCompactLevelCollection } from './levelDataFormat';
import {
  chooseLevelTwoBoardCellIndex,
  chooseLevelTwoBrushCellIndex,
  chooseLevelTwoPaletteCellIndex,
  createLevelTwoStages,
  LEVEL_TWO_BOARD_STAGE_INDEX,
  LEVEL_TWO_BRUSH_STAGE_INDEX,
  LEVEL_TWO_PALETTE_STAGE_INDEX,
  LEVEL_TWO_STAGE_DEFINITIONS,
  LEVEL_TWO_STAR_MILESTONES,
  LEVEL_TWO_TOTAL,
  levelTwoStageTotal,
} from './levelTwoStages';
import { areNeighborCells } from './topology';

describe('level two stages', () => {
  const source = decodeCompactLevelCollection(levelsJson, false)[1];
  const stages = createLevelTwoStages(source);

  it('uses 5×5, 5×5, and 6×6 boards with 86 cells in total', () => {
    expect(stages.map(({ columns, rows }) => [columns, rows])).toEqual([
      [5, 5],
      [5, 5],
      [6, 6],
    ]);
    expect(stages.map((stage) => stage.solutionPath.length)).toEqual([25, 25, 36]);
    expect(levelTwoStageTotal(stages)).toBe(LEVEL_TWO_TOTAL);
  });

  it('keeps every generated path connected and owned by level two', () => {
    stages.forEach((stage) => {
      expect(stage.levelId).toBe(source.levelId);
      expect(stage.solutionPath.every((cell, index) => (
        index === 0 || areNeighborCells(stage.solutionPath[index - 1], cell, stage.boardShape)
      ))).toBe(true);
    });
  });

  it('defines continuous offsets and star milestones', () => {
    expect(LEVEL_TWO_STAGE_DEFINITIONS.map(({ numberOffset }) => numberOffset)).toEqual([0, 25, 50]);
    expect(LEVEL_TWO_STAR_MILESTONES).toEqual([25, 50, 86]);
  });

  it('places one drawing tool inside each stage away from the endpoints', () => {
    expect(chooseLevelTwoPaletteCellIndex(25, () => 0)).toBe(5);
    expect(chooseLevelTwoPaletteCellIndex(25, () => 0.999999)).toBe(19);
    expect(chooseLevelTwoBrushCellIndex(25, () => 0)).toBe(5);
    expect(chooseLevelTwoBrushCellIndex(25, () => 0.999999)).toBe(19);
    expect(chooseLevelTwoBoardCellIndex(36, () => 0)).toBe(5);
    expect(chooseLevelTwoBoardCellIndex(36, () => 0.999999)).toBe(30);
    expect(LEVEL_TWO_PALETTE_STAGE_INDEX).toBe(0);
    expect(LEVEL_TWO_BRUSH_STAGE_INDEX).toBe(1);
    expect(LEVEL_TWO_BOARD_STAGE_INDEX).toBe(2);
  });
});
