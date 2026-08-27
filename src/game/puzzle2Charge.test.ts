import { describe, expect, it } from 'vitest';
import {
  createPuzzle2ChargeState,
  isPuzzle2ChargeVisible,
  puzzle2ChargeConnectionsToFull,
  puzzle2FixedChargeFillCount,
  PUZZLE2_CHARGE_REWARD_STAR_COUNT,
  PUZZLE2_CHARGE_TARGET_RATIO,
  PUZZLE2_FIXED_CONNECTIONS_TO_FULL,
  PUZZLE2_FULL_COLOR_CHANGES_BEFORE_RESET,
  updatePuzzle2Charge,
  usesPuzzle2FixedChargeCycle,
} from './puzzle2Charge';

describe('puzzle 2 charge', () => {
  it('derives the fill threshold from roughly 75% of the current board numbers', () => {
    expect(PUZZLE2_CHARGE_TARGET_RATIO).toBe(.75);
    expect([4, 5, 6, 7, 8, 9, 16, 25].map(puzzle2ChargeConnectionsToFull)).toEqual([
      2,
      3,
      4,
      4,
      5,
      6,
      11,
      18,
    ]);

    for (const totalNumbers of [4, 5, 7, 8, 9, 10, 11, 12, 16, 25]) {
      const connectedNumberRatio = (
        puzzle2ChargeConnectionsToFull(totalNumbers) + 1
      ) / totalNumbers;
      expect(connectedNumberRatio).toBeGreaterThanOrEqual(.7);
      expect(connectedNumberRatio).toBeLessThanOrEqual(.8);
    }
  });

  it('fills at the capacity-based threshold even when the board has fewer than eight numbers', () => {
    const totalNumbers = 7;
    const connectionsToFull = puzzle2ChargeConnectionsToFull(totalNumbers);
    let state = updatePuzzle2Charge(createPuzzle2ChargeState(), {
      type: 'interaction-start',
    });

    for (let connection = 1; connection <= connectionsToFull; connection += 1) {
      state = updatePuzzle2Charge(state, {
        type: 'connection',
        levelId: 1,
        totalNumbers,
      });
      expect(state.value).toBe(connection / connectionsToFull * 10);
      expect(state.justFilled).toBe(connection === connectionsToFull);
    }

    expect(connectionsToFull).toBe(4);
    expect(state.value).toBe(10);
  });

  it('uses a fresh capacity threshold for different stage sizes', () => {
    const thresholds = [9, 16, 25].map((totalNumbers) => {
      let state = updatePuzzle2Charge(createPuzzle2ChargeState(), {
        type: 'interaction-start',
      });
      const connectionsToFull = puzzle2ChargeConnectionsToFull(totalNumbers);
      for (let connection = 0; connection < connectionsToFull; connection += 1) {
        state = updatePuzzle2Charge(state, {
          type: 'connection',
          levelId: 1,
          totalNumbers,
        });
      }
      return {
        totalNumbers,
        connectionsToFull,
        value: state.value,
        justFilled: state.justFilled,
      };
    });

    expect(thresholds).toEqual([
      { totalNumbers: 9, connectionsToFull: 6, value: 10, justFilled: true },
      { totalNumbers: 16, connectionsToFull: 11, value: 10, justFilled: true },
      { totalNumbers: 25, connectionsToFull: 18, value: 10, justFilled: true },
    ]);
  });

  it('stays full for later successful connections in the same interaction', () => {
    const totalNumbers = 9;
    const connectionsToFull = puzzle2ChargeConnectionsToFull(totalNumbers);
    let state = {
      ...createPuzzle2ChargeState(),
      value: 10,
      chargeConnections: connectionsToFull,
      interacting: true,
    };

    state = updatePuzzle2Charge(state, {
      type: 'connection',
      levelId: 1,
      totalNumbers,
    });

    expect(state.value).toBe(10);
    expect(state.chargeConnections).toBe(connectionsToFull);
    expect(state.justFilled).toBe(false);
  });

  it('clears charge immediately after a wrong connection but keeps the drag active', () => {
    const cleared = updatePuzzle2Charge(
      {
        ...createPuzzle2ChargeState(),
        value: 5,
        chargeConnections: 3,
        interacting: true,
      },
      { type: 'wrong' },
    );
    const restarted = updatePuzzle2Charge(cleared, {
      type: 'connection',
      levelId: 1,
      totalNumbers: 9,
    });

    expect(cleared).toEqual({
      ...createPuzzle2ChargeState(),
      interacting: true,
    });
    expect(isPuzzle2ChargeVisible(cleared)).toBe(false);
    expect(restarted.chargeConnections).toBe(1);
    expect(restarted.value).toBeCloseTo(10 / 6);
    expect(isPuzzle2ChargeVisible(restarted)).toBe(true);
  });

  it('uses an eight-connection, five-color cycle only for levels 4 to 6', () => {
    expect([1, 3, 4, 5, 6, 7, 10].map(usesPuzzle2FixedChargeCycle)).toEqual([
      false,
      false,
      true,
      true,
      true,
      false,
      false,
    ]);

    for (const levelId of [4, 5, 6]) {
      let state = updatePuzzle2Charge(createPuzzle2ChargeState(), {
        type: 'interaction-start',
      });
      for (
        let connection = 1;
        connection <= PUZZLE2_FIXED_CONNECTIONS_TO_FULL;
        connection += 1
      ) {
        state = updatePuzzle2Charge(state, {
          type: 'connection',
          levelId,
          totalNumbers: 25,
        });
      }

      expect(state.value).toBe(10);
      expect(state.justFilled).toBe(true);
      expect(state.chargeConnections).toBe(PUZZLE2_FIXED_CONNECTIONS_TO_FULL);

      for (
        let colorChange = 1;
        colorChange < PUZZLE2_FULL_COLOR_CHANGES_BEFORE_RESET;
        colorChange += 1
      ) {
        state = updatePuzzle2Charge(state, {
          type: 'connection',
          levelId,
          totalNumbers: 25,
        });
        expect(state.value).toBe(10);
        expect(state.fullColorChanges).toBe(colorChange);
        expect(state.cycleCompleted).toBe(false);
      }

      state = updatePuzzle2Charge(state, {
        type: 'connection',
        levelId,
        totalNumbers: 25,
      });
      expect(state).toEqual({
        ...createPuzzle2ChargeState(),
        interacting: true,
        cycleCompleted: true,
      });

      state = updatePuzzle2Charge(state, {
        type: 'connection',
        levelId,
        totalNumbers: 25,
      });
      expect(state.chargeConnections).toBe(1);
      expect(state.value).toBe(1.25);
      expect(state.cycleCompleted).toBe(false);
    }
  });

  it('counts each possible full-charge release in a fixed-cycle stage', () => {
    expect([7, 9, 16, 25, 38].map(puzzle2FixedChargeFillCount)).toEqual([
      0,
      1,
      1,
      2,
      3,
    ]);
  });

  it('completes exactly three reward-star cycles across a level 4 to 6 run', () => {
    for (const levelId of [4, 5, 6]) {
      const completedCyclesByStage = [9, 16, 25, 25].map((totalNumbers) => {
        let state = updatePuzzle2Charge(createPuzzle2ChargeState(), {
          type: 'interaction-start',
        });
        let completedCycles = 0;
        for (let connection = 0; connection < totalNumbers - 1; connection += 1) {
          state = updatePuzzle2Charge(state, {
            type: 'connection',
            levelId,
            totalNumbers,
          });
          if (state.cycleCompleted) completedCycles += 1;
        }
        return completedCycles;
      });

      expect(completedCyclesByStage).toEqual([0, 1, 1, 1]);
      expect(completedCyclesByStage.reduce((total, count) => total + count, 0)).toBe(
        PUZZLE2_CHARGE_REWARD_STAR_COUNT,
      );
    }
  });

  it('clears a level 4 to 6 cycle when a new stage is installed', () => {
    const reset = updatePuzzle2Charge(
      {
        ...createPuzzle2ChargeState(),
        value: 10,
        chargeConnections: PUZZLE2_FIXED_CONNECTIONS_TO_FULL,
        fullColorChanges: 3,
        interacting: true,
      },
      { type: 'reset' },
    );

    expect(reset).toEqual(createPuzzle2ChargeState());
  });

  it('clears the count when the current connection interaction is interrupted', () => {
    const charged = {
      ...createPuzzle2ChargeState(),
      value: 5,
      chargeConnections: 3,
      interacting: true,
    };
    const stopped = updatePuzzle2Charge(charged, { type: 'interaction-stop' });
    const restarted = updatePuzzle2Charge(stopped, { type: 'interaction-start' });

    expect(stopped).toEqual(createPuzzle2ChargeState());
    expect(isPuzzle2ChargeVisible(stopped)).toBe(false);
    expect(restarted).toEqual({
      ...createPuzzle2ChargeState(),
      interacting: true,
    });
    expect(isPuzzle2ChargeVisible(restarted)).toBe(false);
  });

  it('clears all charge counting when a new board is installed', () => {
    const charged = updatePuzzle2Charge(
      {
        ...createPuzzle2ChargeState(),
        value: 10,
        chargeConnections: 6,
      },
      { type: 'reset' },
    );

    expect(charged).toEqual(createPuzzle2ChargeState());
  });
});
