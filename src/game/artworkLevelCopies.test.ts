import { describe, expect, it } from 'vitest';
import levelsJson from '../../public/levels/levels.json';
import { decodeCompactLevelCollection } from './levelDataFormat';
import { createLevelOneStages, LEVEL_ONE_STAGE_DEFINITIONS } from './levelOneStages';
import { createLevelTwoStages, LEVEL_TWO_STAGE_DEFINITIONS } from './levelTwoStages';
import { createLevelThreeStages, LEVEL_THREE_STAGE_DEFINITIONS } from './levelThreeStages';

const levels = decodeCompactLevelCollection(levelsJson, false);

const stageSignature = (stages: ReturnType<typeof createLevelOneStages>) => stages.map((stage) => ({
  columns: stage.columns,
  rows: stage.rows,
  solutionPath: stage.solutionPath,
}));

describe('drawing levels four through eight', () => {
  it('copies only level 1 number boards and stages into level 4', () => {
    const original = createLevelOneStages(levels[0]);
    const copied = createLevelOneStages(levels[3]);
    expect(stageSignature(copied)).toEqual(stageSignature(original));
    expect(copied.every((stage) => stage.levelId === 4)).toBe(true);
    expect(LEVEL_ONE_STAGE_DEFINITIONS.map(({ numberOffset }) => numberOffset)).toEqual([0, 9]);
  });

  it('copies only level 2 number boards and stages into level 5', () => {
    const original = createLevelTwoStages(levels[1]);
    const copied = createLevelTwoStages(levels[4]);
    expect(stageSignature(copied)).toEqual(stageSignature(original));
    expect(copied.every((stage) => stage.levelId === 5)).toBe(true);
    expect(LEVEL_TWO_STAGE_DEFINITIONS.map(({ numberOffset }) => numberOffset)).toEqual([0, 25, 50]);
  });

  it('copies only level 3 number boards and stages into level 6', () => {
    const original = createLevelThreeStages(levels[2]);
    const copied = createLevelThreeStages(levels[5]);
    expect(stageSignature(copied)).toEqual(stageSignature(original));
    expect(copied.every((stage) => stage.levelId === 6)).toBe(true);
    expect(LEVEL_THREE_STAGE_DEFINITIONS.map(({ numberOffset }) => numberOffset))
      .toEqual([0, 25, 60, 100]);
  });

  it('reuses the two-stage level 1 board structure for level 7', () => {
    const original = createLevelOneStages(levels[0]);
    const copied = createLevelOneStages(levels[6]);
    expect(stageSignature(copied)).toEqual(stageSignature(original));
    expect(copied.every((stage) => stage.levelId === 7)).toBe(true);
  });

  it('reuses the three-stage level 2 board structure for level 8', () => {
    const original = createLevelTwoStages(levels[1]);
    const copied = createLevelTwoStages(levels[7]);
    expect(stageSignature(copied)).toEqual(stageSignature(original));
    expect(copied.every((stage) => stage.levelId === 8)).toBe(true);
  });
});
