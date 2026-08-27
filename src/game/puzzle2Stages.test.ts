import { describe, expect, it } from 'vitest';
import { areNeighborCells } from './topology';
import {
  createPuzzle2Stages,
  PUZZLE2_LEVEL_COUNT,
  PUZZLE2_STAGE_DEFINITIONS,
  PUZZLE2_TOTAL,
  puzzle2QuestionHintDelayMs,
  puzzle2StageDefinitions,
  puzzle2StageTotal,
  puzzle2TotalForLevel,
} from './puzzle2Stages';
import { cellKey } from './types';

describe('puzzle 2 stages', () => {
  it('starts as an independent copy of the four-stage puzzle campaign', () => {
    for (let levelId = 1; levelId <= PUZZLE2_LEVEL_COUNT; levelId += 1) {
      const stages = createPuzzle2Stages(levelId);
      expect(stages).toHaveLength(4);
      expect(stages.every((stage) => (
        new Set(stage.solutionPath.map(cellKey)).size === stage.columns * stage.rows
        && stage.solutionPath.every((cell, index) => (
          index === 0 || areNeighborCells(stage.solutionPath[index - 1], cell, stage.boardShape)
        ))
      ))).toBe(true);
    }
  });

  it('keeps its own compact-stage totals', () => {
    expect(PUZZLE2_STAGE_DEFINITIONS.map(({ numberOffset }) => numberOffset)).toEqual([0, 0, 0, 0]);
    expect(PUZZLE2_STAGE_DEFINITIONS.map(({ progressOffset }) => progressOffset)).toEqual([0, 9, 25, 41]);
    expect(puzzle2StageTotal(createPuzzle2Stages(1))).toBe(PUZZLE2_TOTAL);
    expect(puzzle2TotalForLevel(1)).toBe(PUZZLE2_TOTAL);
  });

  it('resets stage numbers while preserving later-level progress offsets', () => {
    const definitions = puzzle2StageDefinitions(5);
    expect(definitions.map(({ numberOffset }) => numberOffset)).toEqual([0, 0, 0, 0]);
    expect(definitions.map(({ progressOffset }) => progressOffset)).toEqual([0, 9, 25, 50]);
  });

  it('copies level 4 into an independent level 6 campaign', () => {
    const levelFour = createPuzzle2Stages(4);
    const levelSix = createPuzzle2Stages(6);
    const pathSignature = (stages: ReturnType<typeof createPuzzle2Stages>) => (
      stages.map((stage) => stage.solutionPath.map(cellKey))
    );

    expect(pathSignature(levelSix)).toEqual(pathSignature(levelFour));
    expect(levelSix.every((stage) => stage.levelId === 6)).toBe(true);
    expect(levelSix[0]).not.toBe(levelFour[0]);
    expect(levelSix[0]?.solutionPath).not.toBe(levelFour[0]?.solutionPath);
  });

  it('copies level 1 into an independent level 7 campaign', () => {
    const levelOne = createPuzzle2Stages(1);
    const levelSeven = createPuzzle2Stages(7);
    const pathSignature = (stages: ReturnType<typeof createPuzzle2Stages>) => (
      stages.map((stage) => stage.solutionPath.map(cellKey))
    );

    expect(puzzle2StageDefinitions(7)).toEqual(puzzle2StageDefinitions(1));
    expect(puzzle2StageDefinitions(7)).not.toBe(puzzle2StageDefinitions(1));
    expect(pathSignature(levelSeven)).toEqual(pathSignature(levelOne));
    expect(levelSeven.every((stage) => stage.levelId === 7)).toBe(true);
    expect(levelSeven[0]).not.toBe(levelOne[0]);
    expect(levelSeven[0]?.solutionPath).not.toBe(levelOne[0]?.solutionPath);
  });

  it('copies level 1 into an independent level 8 campaign', () => {
    const levelOne = createPuzzle2Stages(1);
    const levelEight = createPuzzle2Stages(8);
    const pathSignature = (stages: ReturnType<typeof createPuzzle2Stages>) => (
      stages.map((stage) => stage.solutionPath.map(cellKey))
    );

    expect(puzzle2StageDefinitions(8)).toEqual(puzzle2StageDefinitions(1));
    expect(puzzle2StageDefinitions(8)).not.toBe(puzzle2StageDefinitions(1));
    expect(pathSignature(levelEight)).toEqual(pathSignature(levelOne));
    expect(levelEight.every((stage) => stage.levelId === 8)).toBe(true);
    expect(levelEight[0]).not.toBe(levelOne[0]);
    expect(levelEight[0]?.solutionPath).not.toBe(levelOne[0]?.solutionPath);
  });

  it('adds independent level 9 and 10 campaigns with their own paths', () => {
    const levelOne = createPuzzle2Stages(1);
    const levelNine = createPuzzle2Stages(9);
    const levelTen = createPuzzle2Stages(10);
    const pathSignature = (stages: ReturnType<typeof createPuzzle2Stages>) => (
      stages.map((stage) => stage.solutionPath.map(cellKey))
    );

    expect(puzzle2StageDefinitions(9)).toEqual(puzzle2StageDefinitions(1));
    expect(puzzle2StageDefinitions(10)).toEqual(puzzle2StageDefinitions(1));
    expect(puzzle2StageDefinitions(9)).not.toBe(puzzle2StageDefinitions(1));
    expect(puzzle2StageDefinitions(10)).not.toBe(puzzle2StageDefinitions(1));
    expect(puzzle2StageDefinitions(10)).not.toBe(puzzle2StageDefinitions(9));
    expect(pathSignature(levelNine)).not.toEqual(pathSignature(levelOne));
    expect(pathSignature(levelTen)).not.toEqual(pathSignature(levelOne));
    expect(pathSignature(levelTen)).not.toEqual(pathSignature(levelNine));
    expect(levelNine.every((stage) => stage.levelId === 9)).toBe(true);
    expect(levelTen.every((stage) => stage.levelId === 10)).toBe(true);
  });

  it('copies level 7 into an independent level 11 campaign', () => {
    const levelSeven = createPuzzle2Stages(7);
    const levelEleven = createPuzzle2Stages(11);
    const pathSignature = (stages: ReturnType<typeof createPuzzle2Stages>) => (
      stages.map((stage) => stage.solutionPath.map(cellKey))
    );

    expect(puzzle2StageDefinitions(11)).toEqual(puzzle2StageDefinitions(7));
    expect(puzzle2StageDefinitions(11)).not.toBe(puzzle2StageDefinitions(7));
    expect(pathSignature(levelEleven)).toEqual(pathSignature(levelSeven));
    expect(levelEleven.every((stage) => stage.levelId === 11)).toBe(true);
    expect(levelEleven[0]).not.toBe(levelSeven[0]);
    expect(levelEleven[0]?.solutionPath).not.toBe(levelSeven[0]?.solutionPath);
  });

  it('copies level 11 into an independent level 12 visual-validation campaign', () => {
    const levelEleven = createPuzzle2Stages(11);
    const levelTwelve = createPuzzle2Stages(12);
    const pathSignature = (stages: ReturnType<typeof createPuzzle2Stages>) => (
      stages.map((stage) => stage.solutionPath.map(cellKey))
    );

    expect(puzzle2StageDefinitions(12)).toEqual(puzzle2StageDefinitions(11));
    expect(puzzle2StageDefinitions(12)).not.toBe(puzzle2StageDefinitions(11));
    expect(pathSignature(levelTwelve)).toEqual(pathSignature(levelEleven));
    expect(levelTwelve.every((stage) => stage.levelId === 12)).toBe(true);
    expect(levelTwelve[0]).not.toBe(levelEleven[0]);
    expect(levelTwelve[0]?.solutionPath).not.toBe(levelEleven[0]?.solutionPath);
  });

  it('uses immediate question hints for the first two levels and staggered idle delays after that', () => {
    expect(Array.from({ length: PUZZLE2_LEVEL_COUNT }, (_, index) => (
      puzzle2QuestionHintDelayMs(index + 1)
    ))).toEqual([0, 0, 1000, 2000, 3000, 2000, 0, 0, 3000, 3000, 0, 0]);
  });
});
