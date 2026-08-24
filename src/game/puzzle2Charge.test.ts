import { describe, expect, it } from 'vitest';
import {
  createPuzzle2ChargeState,
  isPuzzle2ChargeVisible,
  updatePuzzle2Charge,
} from './puzzle2Charge';

describe('puzzle 2 charge', () => {
  it('reaches exactly 100% when the current stage is complete', () => {
    const started = updatePuzzle2Charge(createPuzzle2ChargeState(), {
      type: 'interaction-start',
    });
    const partial = updatePuzzle2Charge(started, { type: 'progress', progress: 4, total: 9 });
    const complete = updatePuzzle2Charge(partial, { type: 'progress', progress: 9, total: 9 });
    const repeatedComplete = updatePuzzle2Charge(complete, {
      type: 'progress',
      progress: 9,
      total: 9,
    });

    expect(partial.value).toBeCloseTo(40 / 9);
    expect(partial.stageCompleted).toBe(false);
    expect(complete.value).toBe(10);
    expect(complete.stageCompleted).toBe(true);
    expect(repeatedComplete.stageCompleted).toBe(false);
  });

  it('does not roll charge back after a wrong connection', () => {
    const charged = updatePuzzle2Charge(
      { value: 6.25, interacting: true, stageCompleted: false },
      { type: 'wrong' },
    );

    expect(charged).toEqual({
      value: 6.25,
      interacting: true,
      stageCompleted: false,
    });
  });

  it('hides on release and resumes at the stored value on the next interaction', () => {
    const charged = { value: 5.5, interacting: true, stageCompleted: false };
    const stopped = updatePuzzle2Charge(charged, { type: 'interaction-stop' });
    const resumed = updatePuzzle2Charge(stopped, { type: 'interaction-start' });

    expect(stopped.value).toBe(5.5);
    expect(isPuzzle2ChargeVisible(stopped)).toBe(false);
    expect(resumed.value).toBe(5.5);
    expect(isPuzzle2ChargeVisible(resumed)).toBe(true);
  });
});
