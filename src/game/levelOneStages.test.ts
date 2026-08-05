import { describe, expect, it } from 'vitest';
import levelsJson from '../../public/levels/levels.json';
import { decodeCompactLevelCollection } from './levelDataFormat';
import {
  chooseLevelOneBrushCellIndex,
  chooseLevelOneBoardCellIndex,
  chooseLevelOnePaletteCellIndex,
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

  it('uses 3×3 and 4×4 boards with 25 cells in total', () => {
    expect(stages.map(({ columns, rows }) => [columns, rows])).toEqual([
      [3, 3],
      [4, 4],
    ]);
    expect(stages.map((stage) => stage.solutionPath.length)).toEqual([9, 16]);
    expect(levelOneStageTotal(stages)).toBe(LEVEL_ONE_TOTAL);
  });

  it('keeps both simple stage paths connected', () => {
    stages.forEach((stage) => {
      expect(stage.solutionPath.every((cell, index) => (
        index === 0 || areNeighborCells(stage.solutionPath[index - 1], cell, stage.boardShape)
      ))).toBe(true);
    });
  });

  it('defines continuous number offsets and the requested star milestones', () => {
    expect(LEVEL_ONE_STAGE_DEFINITIONS.map(({ numberOffset }) => numberOffset)).toEqual([0, 9]);
    expect(LEVEL_ONE_STAR_MILESTONES).toEqual([9, 25]);
  });

  it('keeps the palette inside the first path', () => {
    expect(chooseLevelOnePaletteCellIndex(9, () => 0)).toBe(3);
    expect(chooseLevelOnePaletteCellIndex(9, () => 0.999999)).toBe(5);
  });

  it('places the brush before the drawing board in separate parts of stage two', () => {
    expect(chooseLevelOneBrushCellIndex(16, () => 0)).toBe(3);
    expect(chooseLevelOneBrushCellIndex(16, () => 0.999999)).toBe(6);
    expect(chooseLevelOneBoardCellIndex(16, () => 0)).toBe(9);
    expect(chooseLevelOneBoardCellIndex(16, () => 0.999999)).toBe(12);
  });
});
