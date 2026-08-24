import { describe, expect, it } from 'vitest';
import { puzzleGameplayDefinition } from './puzzleGameplay';

describe('puzzle gameplay definitions', () => {
  it('keeps玩法1 and玩法2 on separate level factories and level collections', () => {
    const puzzle1 = puzzleGameplayDefinition('puzzle')!;
    const puzzle2 = puzzleGameplayDefinition('puzzle2')!;

    expect(puzzle1.levels).not.toBe(puzzle2.levels);
    expect(puzzle1.createStages).not.toBe(puzzle2.createStages);
    expect(puzzle1.stageDefinitions).not.toBe(puzzle2.stageDefinitions);
    expect(puzzle1.createStages(1)).not.toBe(puzzle2.createStages(1));
  });

  it('assigns the new visuals and charge behavior only to玩法2', () => {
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
      chargeBehavior: 'stage-progress-persistent',
      completionPresentation: 'fast-artwork-card',
    });
    expect(puzzleGameplayDefinition('puzzle')?.ambiguousStepQuestionDelayMs(3)).toBeUndefined();
    expect(puzzleGameplayDefinition('puzzle2')?.ambiguousStepQuestionDelayMs(3)).toBe(1000);
    expect(puzzleGameplayDefinition('puzzle')?.chargeCompletionEffect(5)).toBe('none');
    expect(Array.from({ length: 8 }, (_, index) => (
      puzzleGameplayDefinition('puzzle2')?.chargeCompletionEffect(index + 1)
    ))).toEqual([
      'none',
      'screen-tint',
      'confetti',
      'soft-ripples',
      'star-burst',
      'soft-ripples-overlay',
      'none',
      'none',
    ]);
    expect(puzzleGameplayDefinition('puzzle2')?.chargeCompletionEffect(0)).toBe('none');
    expect(puzzleGameplayDefinition('puzzle2')?.chargeCompletionEffect(8)).toBe('none');
  });
});
