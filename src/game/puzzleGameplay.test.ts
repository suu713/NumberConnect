import { describe, expect, it } from 'vitest';
import {
  puzzle2ChargeCelebrationIsLimitedPerStage,
  puzzle2PetalBloomSettings,
  puzzle2ScreenTintSettings,
  puzzle2StageChargeCompletionEffect,
  puzzle3ScreenTintSettings,
  puzzle3StageChargeCompletionEffect,
  puzzleGameplayDefinition,
} from './puzzleGameplay';

describe('puzzle gameplay definitions', () => {
  it('keeps all three puzzle modes on separate level factories and collections', () => {
    const puzzle1 = puzzleGameplayDefinition('puzzle')!;
    const puzzle2 = puzzleGameplayDefinition('puzzle2')!;
    const puzzle3 = puzzleGameplayDefinition('puzzle3')!;

    expect(puzzle1.levels).not.toBe(puzzle2.levels);
    expect(puzzle2.levels).not.toBe(puzzle3.levels);
    expect(puzzle1.createStages).not.toBe(puzzle2.createStages);
    expect(puzzle2.createStages).not.toBe(puzzle3.createStages);
    expect(puzzle1.stageDefinitions).not.toBe(puzzle2.stageDefinitions);
    expect(puzzle2.stageDefinitions).not.toBe(puzzle3.stageDefinitions);
    expect(puzzle1.createStages(1)).not.toBe(puzzle2.createStages(1));
    expect(puzzle2.createStages(1)).not.toBe(puzzle3.createStages(1));
  });

  it('assigns each mode its own charge and completion behavior', () => {
    expect(puzzleGameplayDefinition('puzzle')).toMatchObject({
      milestoneIcon: 'puzzle-piece',
      minimumNumberHalo: false,
      emphasizeEndpointCells: false,
      chargeBehavior: 'legacy',
      completionPresentation: 'piece-assembly',
    });
    expect(puzzleGameplayDefinition('puzzle2')).toMatchObject({
      milestoneIcon: 'star',
      minimumNumberHalo: true,
      emphasizeEndpointCells: true,
      chargeBehavior: 'puzzle2-stage-capacity',
      completionPresentation: 'fast-artwork-card',
    });
    expect(puzzleGameplayDefinition('puzzle3')).toMatchObject({
      milestoneIcon: 'star',
      minimumNumberHalo: true,
      emphasizeEndpointCells: true,
      chargeBehavior: 'puzzle3-stage-final',
      completionPresentation: 'fast-artwork-card',
    });
    expect(puzzleGameplayDefinition('puzzle')?.ambiguousStepQuestionDelayMs(3)).toBeUndefined();
    expect(puzzleGameplayDefinition('puzzle2')?.ambiguousStepQuestionDelayMs(3)).toBe(1000);
    expect(puzzleGameplayDefinition('puzzle')?.chargeCompletionEffect(5)).toBe('none');
    expect(Array.from({ length: 12 }, (_, index) => (
      puzzleGameplayDefinition('puzzle2')?.chargeCompletionEffect(index + 1)
    ))).toEqual([
      'progressive-stage',
      'progressive-stage',
      'progressive-stage',
      'petal-bloom',
      'star-burst',
      'screen-tint',
      'none',
      'none',
      'spiral-star-trails',
      'petal-bloom',
      'none',
      'none',
    ]);
    expect(puzzleGameplayDefinition('puzzle2')?.chargeCompletionEffect(0)).toBe('none');
    expect(puzzleGameplayDefinition('puzzle2')?.chargeCompletionEffect(8)).toBe('none');
    expect(puzzleGameplayDefinition('puzzle2')?.chargeCompletionEffect(12)).toBe('none');
    expect(puzzleGameplayDefinition('puzzle2')?.chargeCompletionEffect(13)).toBe('none');
    expect(puzzleGameplayDefinition('puzzle3')?.chargeCompletionEffect(1)).toBe('screen-tint');
  });

  it('uses the level-11 mosaic transition for every玩法3 level', () => {
    const puzzle1 = puzzleGameplayDefinition('puzzle')!;
    const puzzle2 = puzzleGameplayDefinition('puzzle2')!;
    const puzzle3 = puzzleGameplayDefinition('puzzle3')!;

    expect(puzzle1.stageCompletionPresentation(11)).toBe('default');
    expect(puzzle2.stageCompletionPresentation(10)).toBe('default');
    expect(puzzle2.stageCompletionPresentation(11)).toBe('level-eleven-mosaic');
    expect(Array.from({ length: 10 }, (_, index) => (
      puzzle3.stageCompletionPresentation(index + 1)
    ))).toEqual(Array(10).fill('level-eleven-mosaic'));
  });

  it('progresses level 4 from width-only to tint and finally petals', () => {
    expect([0, 1, 2, 3].map((stageIndex) => (
      puzzle2StageChargeCompletionEffect(4, stageIndex)
    ))).toEqual(['none', 'screen-tint', 'screen-tint', 'petal-bloom']);
    expect(puzzle2ScreenTintSettings(4, 1)).toEqual({
      peakAlpha: .18,
      middleAlpha: .13,
      tailAlpha: .06,
    });
    expect(puzzle2ScreenTintSettings(4, 2)).toEqual({
      peakAlpha: .3,
      middleAlpha: .22,
      tailAlpha: .1,
    });
    expect(puzzle2ScreenTintSettings(4, 3)).toEqual(
      puzzle2ScreenTintSettings(4, 2),
    );
    expect(puzzle2PetalBloomSettings(4, 4)).toEqual({
      petalCount: 36,
      spreadScale: 1.26,
      sizeBoost: 2,
      waveDelayStepMs: 60,
    });
    expect(puzzle2StageChargeCompletionEffect(10, 0)).toBe('petal-bloom');
    expect(puzzle2PetalBloomSettings(10, 4)).toEqual({
      petalCount: 28,
      spreadScale: 1,
      sizeBoost: 0,
      waveDelayStepMs: 0,
    });
    expect(puzzle2ChargeCelebrationIsLimitedPerStage(4, 'petal-bloom')).toBe(true);
    expect(puzzle2ChargeCelebrationIsLimitedPerStage(4, 'confetti')).toBe(true);
    expect(puzzle2ChargeCelebrationIsLimitedPerStage(4, 'screen-tint')).toBe(false);
    expect(puzzle2ChargeCelebrationIsLimitedPerStage(10, 'petal-bloom')).toBe(false);
  });

  it('uses progressively stronger same-color tints for level 6 and petals only at the final fill', () => {
    expect([0, 1, 2, 3].map((stageIndex) => (
      puzzle2StageChargeCompletionEffect(6, stageIndex)
    ))).toEqual(['screen-tint', 'screen-tint', 'screen-tint', 'screen-tint']);
    expect(puzzle2StageChargeCompletionEffect(6, 3, true)).toBe('petal-bloom');
    expect(puzzle2StageChargeCompletionEffect(6, 2, true)).toBe('screen-tint');
    expect([0, 1, 2, 3].map((stageIndex) => (
      puzzle2ScreenTintSettings(6, stageIndex)
    ))).toEqual([
      { peakAlpha: .12, middleAlpha: .08, tailAlpha: .035 },
      { peakAlpha: .18, middleAlpha: .13, tailAlpha: .06 },
      { peakAlpha: .26, middleAlpha: .19, tailAlpha: .085 },
      { peakAlpha: .36, middleAlpha: .27, tailAlpha: .12 },
    ]);
    expect([0, 1, 2, 3].map((stageIndex) => (
      puzzle2ScreenTintSettings(6, stageIndex).peakAlpha
    ))).toEqual([.12, .18, .26, .36]);
  });

  it('keeps puzzle 3 stage one width-only and strengthens the screen tint afterwards', () => {
    expect([0, 1, 2, 3].map(puzzle3StageChargeCompletionEffect)).toEqual([
      'none',
      'screen-tint',
      'screen-tint',
      'screen-tint',
    ]);
    expect([0, 1, 2, 3].map(puzzle3ScreenTintSettings)).toEqual([
      { peakAlpha: 0, middleAlpha: 0, tailAlpha: 0 },
      { peakAlpha: .18, middleAlpha: .13, tailAlpha: .06 },
      { peakAlpha: .26, middleAlpha: .19, tailAlpha: .085 },
      { peakAlpha: .36, middleAlpha: .27, tailAlpha: .12 },
    ]);
  });
});
