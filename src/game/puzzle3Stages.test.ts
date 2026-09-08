import { describe, expect, it } from 'vitest';
import { areNeighborCells } from './topology';
import {
  createPuzzle3Stages,
  PUZZLE3_EXPANDED_STAGE_DEFINITIONS,
  PUZZLE3_EXPANDED_TOTAL,
  PUZZLE3_FINAL_LEVEL_ID,
  PUZZLE3_FINAL_STAGE_COUNT,
  PUZZLE3_LEVEL_ONE_STAGE_MATERIALS,
  PUZZLE3_PENULTIMATE_LEVEL_ID,
  PUZZLE3_PENULTIMATE_MILESTONES,
  PUZZLE3_LEVEL_SEVEN_STAGE_MATERIALS,
  PUZZLE3_LEVEL_SIX_STAGE_MATERIALS,
  PUZZLE3_LEVEL_COUNT,
  PUZZLE3_LEVELS,
  PUZZLE3_STAGE_DEFINITIONS,
  PUZZLE3_TOTAL,
  puzzle3BallMaterialForStage,
  puzzle3FinalArtworkRevealPercentage,
  puzzle3PenultimateProgressState,
  puzzle3StageDefinitions,
  puzzle3StageTotal,
  puzzle3TotalForLevel,
} from './puzzle3Stages';
import { cellKey } from './types';

describe('puzzle 3 stages', () => {
  it('uses the four new ball materials across level one', () => {
    expect(PUZZLE3_LEVEL_ONE_STAGE_MATERIALS).toEqual([
      'cookie',
      'wood',
      'candy',
      'yarn-ball',
    ]);
    expect(Array.from({ length: 4 }, (_, stageIndex) => (
      puzzle3BallMaterialForStage(1, stageIndex)
    ))).toEqual(PUZZLE3_LEVEL_ONE_STAGE_MATERIALS);
    expect(puzzle3BallMaterialForStage(2, 0)).toBeUndefined();
    expect(puzzle3BallMaterialForStage(1, 4)).toBeUndefined();
  });

  it('fills level six with four materials and carries the fifth into level seven', () => {
    expect(PUZZLE3_LEVEL_SIX_STAGE_MATERIALS).toEqual([
      'marshmallow',
      'dandelion',
      'vine',
      'cheese-ball',
    ]);
    expect(Array.from({ length: 4 }, (_, stageIndex) => (
      puzzle3BallMaterialForStage(6, stageIndex)
    ))).toEqual(PUZZLE3_LEVEL_SIX_STAGE_MATERIALS);
    expect(PUZZLE3_LEVEL_SEVEN_STAGE_MATERIALS).toEqual([
      'sprinkle-candy',
      'terrazzo',
      'mother-of-pearl',
      'sugar-crystal',
    ]);
    expect(puzzle3BallMaterialForStage(7, 0)).toBe('sprinkle-candy');
    expect(puzzle3BallMaterialForStage(7, 1)).toBe('terrazzo');
    expect(puzzle3BallMaterialForStage(7, 2)).toBe('mother-of-pearl');
    expect(puzzle3BallMaterialForStage(7, 3)).toBe('sugar-crystal');
    expect(puzzle3BallMaterialForStage(7, 4)).toBeUndefined();
  });

  it('creates a distinct ten-level campaign with four stages per level', () => {
    expect(PUZZLE3_LEVEL_COUNT).toBe(10);
    expect(PUZZLE3_LEVELS).toHaveLength(10);
    expect(PUZZLE3_LEVELS.map(({ levelId }) => levelId)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
    ]);

    const signatures = Array.from({ length: PUZZLE3_LEVEL_COUNT }, (_, index) => (
      createPuzzle3Stages(index + 1)
        .map((stage) => stage.solutionPath.map(cellKey).join('|'))
        .join('::')
    ));
    expect(new Set(signatures).size).toBe(PUZZLE3_LEVEL_COUNT);
  });

  it('keeps every generated path complete and connected', () => {
    for (let levelId = 1; levelId <= PUZZLE3_LEVEL_COUNT; levelId += 1) {
      const stages = createPuzzle3Stages(levelId);
      expect(stages).toHaveLength(4);
      expect(stages.map((stage) => stage.solutionPath.length)).toEqual(
        levelId >= 7 && levelId <= 10
          ? [9, 25, 49, 81]
          : [9, 16, 16, 25],
      );
      expect(stages.every((stage) => (
        new Set(stage.solutionPath.map(cellKey)).size === stage.columns * stage.rows
        && stage.solutionPath.every((cell, index) => (
          index === 0 || areNeighborCells(
            stage.solutionPath[index - 1]!,
            cell,
            stage.boardShape,
          )
        ))
      ))).toBe(true);
    }
  });

  it('uses expanded stage sizes and totals for levels 7 to 10', () => {
    expect(PUZZLE3_STAGE_DEFINITIONS.map(({ progressOffset }) => progressOffset)).toEqual([
      0, 9, 25, 41,
    ]);
    expect(
      PUZZLE3_EXPANDED_STAGE_DEFINITIONS.map(({ progressOffset }) => progressOffset),
    ).toEqual([0, 9, 34, 83]);
    expect(puzzle3StageDefinitions(1)).toBe(PUZZLE3_STAGE_DEFINITIONS);
    expect(puzzle3StageDefinitions(7)).toBe(PUZZLE3_EXPANDED_STAGE_DEFINITIONS);
    expect(puzzle3StageDefinitions(8)).toBe(PUZZLE3_EXPANDED_STAGE_DEFINITIONS);
    expect(puzzle3StageDefinitions(9)).toBe(PUZZLE3_EXPANDED_STAGE_DEFINITIONS);
    expect(puzzle3StageDefinitions(10)).toBe(PUZZLE3_EXPANDED_STAGE_DEFINITIONS);
    expect(puzzle3StageTotal(createPuzzle3Stages(1))).toBe(PUZZLE3_TOTAL);
    expect(puzzle3StageTotal(createPuzzle3Stages(7))).toBe(PUZZLE3_EXPANDED_TOTAL);
    expect(puzzle3TotalForLevel(9)).toBe(PUZZLE3_EXPANDED_TOTAL);
    expect(puzzle3TotalForLevel(10)).toBe(PUZZLE3_EXPANDED_TOTAL);
  });

  it('maps the penultimate level to continuous 25/50/75 percent milestones', () => {
    expect(PUZZLE3_PENULTIMATE_LEVEL_ID).toBe(9);
    expect(PUZZLE3_PENULTIMATE_MILESTONES).toEqual([25, 50, 75]);

    const cases = [
      { progress: 0, stars: [false, false, false], frame: false },
      { progress: 24, stars: [false, false, false], frame: false },
      { progress: 25, stars: [true, false, false], frame: false },
      { progress: 49, stars: [true, false, false], frame: false },
      { progress: 50, stars: [true, true, false], frame: false },
      { progress: 74, stars: [true, true, false], frame: false },
      { progress: 75, stars: [true, true, true], frame: false },
      { progress: 99, stars: [true, true, true], frame: false },
      { progress: 100, stars: [true, true, true], frame: true },
    ];

    cases.forEach(({ progress, stars, frame }) => {
      const state = puzzle3PenultimateProgressState(progress);
      expect(state.percentage).toBe(progress);
      expect(state.earnedMilestones).toEqual(stars);
      expect(state.frameComplete).toBe(frame);
    });

    const fillWidths = cases.map(({ progress }) => (
      puzzle3PenultimateProgressState(progress).railFillPercentage
    ));
    expect(fillWidths).toEqual([...fillWidths].sort((left, right) => left - right));
    expect(fillWidths[7]).toBeLessThan(100);
    expect(fillWidths[8]).toBe(100);
  });

  it('reveals one quarter of the final artwork after each completed stage', () => {
    expect(PUZZLE3_FINAL_LEVEL_ID).toBe(10);
    expect(PUZZLE3_FINAL_STAGE_COUNT).toBe(4);
    expect([
      0, 1, 2, 3, 4,
    ].map(puzzle3FinalArtworkRevealPercentage)).toEqual([
      0, 25, 50, 75, 100,
    ]);
    expect(puzzle3FinalArtworkRevealPercentage(-1)).toBe(0);
    expect(puzzle3FinalArtworkRevealPercentage(4.9)).toBe(100);
    expect(puzzle3FinalArtworkRevealPercentage(Number.NaN)).toBe(0);
  });
});
