import { describe, expect, it } from 'vitest';
import levelsJson from '../../public/levels/levels.json';
import { decodeCompactLevelCollection } from './levelDataFormat';
import {
  createLevelTwoStages,
  LEVEL_TWO_STAGE_DEFINITIONS,
  LEVEL_TWO_STAR_MILESTONES,
  LEVEL_TWO_TOTAL,
  levelTwoStageTotal,
} from './levelTwoStages';
import { areNeighborCells } from './topology';

describe('level two stages', () => {
  const source = decodeCompactLevelCollection(levelsJson, false)[1];
  const stages = createLevelTwoStages(source);

  it('uses three boards with 100 cells in total', () => {
    expect(stages.map(({ columns, rows }) => [columns, rows])).toEqual([
      [5, 5],
      [5, 7],
      [5, 8],
    ]);
    expect(stages.map((stage) => stage.solutionPath.length)).toEqual([25, 35, 40]);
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
    expect(LEVEL_TWO_STAGE_DEFINITIONS.map(({ numberOffset }) => numberOffset)).toEqual([0, 25, 60]);
    expect(LEVEL_TWO_STAR_MILESTONES).toEqual([25, 60, 100]);
  });
});
