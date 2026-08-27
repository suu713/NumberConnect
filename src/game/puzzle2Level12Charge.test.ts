import { describe, expect, it } from 'vitest';
import {
  createPuzzle2Level12ChargeState,
  PUZZLE2_LEVEL_TWELVE_CHARGE_CONFIG,
  puzzle2Level12StageVisualSettings,
  updatePuzzle2Level12Charge,
} from './puzzle2Level12Charge';

describe('puzzle 2 level 12 visual charge', () => {
  it('uses the six cumulative-correct visual curve', () => {
    let state = createPuzzle2Level12ChargeState();
    const progress = [state.chargeVisualProgress];

    for (let index = 0; index < 6; index += 1) {
      state = updatePuzzle2Level12Charge(state, { type: 'correct' });
      progress.push(state.chargeVisualProgress);
    }

    expect(PUZZLE2_LEVEL_TWELVE_CHARGE_CONFIG.chargeCorrectCount).toBe(6);
    expect(progress).toEqual([0, .12, .26, .43, .62, .82, 1]);
    expect(state).toEqual({
      state: 'power-on',
      chargeCount: 6,
      chargeVisualProgress: 1,
      powerOn: true,
      justPoweredOn: true,
    });
  });

  it('keeps accumulated charge through wrong actions and interaction boundaries', () => {
    let state = createPuzzle2Level12ChargeState();
    state = updatePuzzle2Level12Charge(state, { type: 'correct' });
    state = updatePuzzle2Level12Charge(state, { type: 'correct' });
    state = updatePuzzle2Level12Charge(state, { type: 'wrong' });
    state = updatePuzzle2Level12Charge(state, { type: 'interaction-stop' });
    state = updatePuzzle2Level12Charge(state, { type: 'interaction-start' });
    state = updatePuzzle2Level12Charge(state, { type: 'correct' });

    expect(state).toMatchObject({
      state: 'charging',
      chargeCount: 3,
      chargeVisualProgress: .43,
      powerOn: false,
    });
  });

  it('enters Power On once and stays full through later correct and wrong actions', () => {
    let state = createPuzzle2Level12ChargeState();
    for (let index = 0; index < 6; index += 1) {
      state = updatePuzzle2Level12Charge(state, { type: 'correct' });
    }
    expect(state.justPoweredOn).toBe(true);

    state = updatePuzzle2Level12Charge(state, { type: 'correct' });
    expect(state).toEqual({
      state: 'power-on',
      chargeCount: 6,
      chargeVisualProgress: 1,
      powerOn: true,
      justPoweredOn: false,
    });

    state = updatePuzzle2Level12Charge(state, { type: 'wrong' });
    expect(state).toEqual({
      state: 'power-on',
      chargeCount: 6,
      chargeVisualProgress: 1,
      powerOn: true,
      justPoweredOn: false,
    });
  });

  it('fully resets only at a stage boundary', () => {
    let state = createPuzzle2Level12ChargeState();
    for (let index = 0; index < 6; index += 1) {
      state = updatePuzzle2Level12Charge(state, { type: 'correct' });
    }

    expect(updatePuzzle2Level12Charge(state, { type: 'stage-reset' })).toEqual(
      createPuzzle2Level12ChargeState(),
    );
  });

  it('enables only the requested cumulative stage effects', () => {
    expect([0, 1, 2, 3].map(puzzle2Level12StageVisualSettings)).toEqual([
      { environmentAlpha: 0, propagationEnabled: false, stage4ParticlesEnabled: false },
      { environmentAlpha: .1, propagationEnabled: false, stage4ParticlesEnabled: false },
      { environmentAlpha: .17, propagationEnabled: true, stage4ParticlesEnabled: false },
      { environmentAlpha: .17, propagationEnabled: true, stage4ParticlesEnabled: true },
    ]);
  });
});
