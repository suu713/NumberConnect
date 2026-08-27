import { describe, expect, it } from 'vitest';
import {
  createPuzzle2Level12ChargeState,
  PUZZLE2_LEVEL_TWELVE_CHARGE_CONFIG,
  puzzle2Level12EdgeProgress,
  puzzle2Level12EndpointPosition,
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

  it('uses only the quiet border layering requested for each stage', () => {
    expect([0, 1, 2, 3].map(puzzle2Level12StageVisualSettings)).toEqual([
      { fullBorderWidthPx: 8, innerLineAlpha: 0, layeredMaterial: false, fullSaturation: .8 },
      { fullBorderWidthPx: 8, innerLineAlpha: .18, layeredMaterial: false, fullSaturation: .82 },
      { fullBorderWidthPx: 9, innerLineAlpha: .18, layeredMaterial: true, fullSaturation: .83 },
      { fullBorderWidthPx: 10, innerLineAlpha: .2, layeredMaterial: true, fullSaturation: .85 },
    ]);
  });

  it('fills the four edges clockwise without changing public charge math', () => {
    expect(puzzle2Level12EdgeProgress(0)).toEqual({ top: 0, right: 0, bottom: 0, left: 0 });
    expect(puzzle2Level12EdgeProgress(.25)).toEqual({ top: 1, right: 0, bottom: 0, left: 0 });
    expect(puzzle2Level12EdgeProgress(.5)).toEqual({ top: 1, right: 1, bottom: 0, left: 0 });
    expect(puzzle2Level12EdgeProgress(.75)).toEqual({ top: 1, right: 1, bottom: 1, left: 0 });
    expect(puzzle2Level12EdgeProgress(1)).toEqual({ top: 1, right: 1, bottom: 1, left: 1 });
  });

  it('keeps the single endpoint on the active edge of the rectangular perimeter', () => {
    expect(puzzle2Level12EndpointPosition(.125, 200, 100)).toEqual({ x: 100, y: 0 });
    expect(puzzle2Level12EndpointPosition(.375, 200, 100)).toEqual({ x: 200, y: 50 });
    expect(puzzle2Level12EndpointPosition(.625, 200, 100)).toEqual({ x: 100, y: 100 });
    expect(puzzle2Level12EndpointPosition(.875, 200, 100)).toEqual({ x: 0, y: 50 });
  });

  it('centralizes the quiet motion timing and thickness values for Level 12', () => {
    expect(PUZZLE2_LEVEL_TWELVE_CHARGE_CONFIG).toMatchObject({
      chargeMoveDurationMs: 300,
      normalBorderWidthPx: 6,
      fullWidthTransitionDurationMs: 350,
      colorTransitionDurationMs: 500,
      errorDimDurationMs: 180,
      stageCompleteDurationMs: 520,
    });
  });
});
