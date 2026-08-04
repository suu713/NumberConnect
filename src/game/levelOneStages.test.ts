import { describe, expect, it } from 'vitest';
import levelsJson from '../../public/levels/levels.json';
import { decodeCompactLevelCollection } from './levelDataFormat';
import {
  chooseLevelOneBrushCellIndex,
  chooseLevelOneBoardCellIndex,
  createLevelOneStages,
  LEVEL_ONE_STAGE_DEFINITIONS,
  LEVEL_ONE_STAR_MILESTONES,
  LEVEL_ONE_TOTAL,
  levelOneStageTotal,
} from './levelOneStages';
import { areNeighborCells } from './topology';

describe('level one stages', () => {
  const source = decodeCompactLevelCollection(levelsJson, false)[0];
  const stages = createLevelOneStages(source);

  it('uses 4×6, 6×6, and 6×8 boards with 108 cells in total', () => {
    expect(stages.map(({ columns, rows }) => [columns, rows])).toEqual([
      [4, 6],
      [6, 6],
      [6, 8],
    ]);
    expect(stages.map((stage) => stage.solutionPath.length)).toEqual([24, 36, 48]);
    expect(levelOneStageTotal(stages)).toBe(LEVEL_ONE_TOTAL);
  });

  it('keeps every stage path connected and preserves the original level as stage three', () => {
    stages.forEach((stage) => {
      expect(stage.solutionPath.every((cell, index) => (
        index === 0 || areNeighborCells(stage.solutionPath[index - 1], cell, stage.boardShape)
      ))).toBe(true);
    });
    expect(stages[2]).toBe(source);
  });

  it('defines continuous number offsets and the requested star milestones', () => {
    expect(LEVEL_ONE_STAGE_DEFINITIONS.map(({ numberOffset }) => numberOffset)).toEqual([0, 24, 60]);
    expect(LEVEL_ONE_STAR_MILESTONES).toEqual([24, 60, 108]);
  });

  it('chooses the drawing-board cell away from the second stage endpoints', () => {
    expect(chooseLevelOneBoardCellIndex(36, () => 0)).toBe(8);
    expect(chooseLevelOneBoardCellIndex(36, () => 0.999999)).toBe(27);
  });

  it('chooses the brush cell away from the third stage endpoints', () => {
    expect(chooseLevelOneBrushCellIndex(48, () => 0)).toBe(8);
    expect(chooseLevelOneBrushCellIndex(48, () => 0.999999)).toBe(39);
  });
});
