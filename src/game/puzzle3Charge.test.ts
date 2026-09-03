import { describe, expect, it } from 'vitest';
import {
  createPuzzle3ChargeState,
  isPuzzle3ChargeVisible,
  puzzle3ChargePraiseMessage,
  puzzle3ChargeConnectionsToFull,
  puzzle3ChargePlan,
  updatePuzzle3Charge,
  usesPuzzle3AdaptiveChargeCycle,
  type Puzzle3ChargeState,
} from './puzzle3Charge';

const connect = (
  state: Puzzle3ChargeState,
  levelId: number,
  totalNumbers: number,
): Puzzle3ChargeState => updatePuzzle3Charge(state, {
  type: 'connection',
  levelId,
  totalNumbers,
});

const interactingState = (): Puzzle3ChargeState => updatePuzzle3Charge(
  createPuzzle3ChargeState(),
  { type: 'interaction-start' },
);

describe('puzzle 3 charge', () => {
  it('uses Amazing for the first fill and Perfect for the final fill above 50', () => {
    for (const totalNumbers of [51, 81]) {
      expect(puzzle3ChargePraiseMessage(totalNumbers, 1, true, false)).toBe('Amazing!');
      expect(puzzle3ChargePraiseMessage(totalNumbers, 1, false, true)).toBeUndefined();
      expect(puzzle3ChargePraiseMessage(totalNumbers, 2, true, false)).toBe('Perfect!');
    }
  });

  it('uses Cool for the first fill and Great for the final fill from 26 through 50', () => {
    expect(puzzle3ChargePraiseMessage(25, 1, true, false)).toBeUndefined();
    for (const totalNumbers of [26, 49, 50]) {
      expect(puzzle3ChargePraiseMessage(totalNumbers, 1, true, false)).toBe('Cool!');
      expect(puzzle3ChargePraiseMessage(totalNumbers, 1, false, true)).toBeUndefined();
      expect(puzzle3ChargePraiseMessage(totalNumbers, 2, true, false)).toBe('Great!');
    }
  });

  it('emits Cool and Great once each for both double-fill charge plans', () => {
    for (const levelId of [4, 7, 10]) {
      let state = interactingState();
      const messages: string[] = [];
      for (let connection = 1; connection < 26; connection += 1) {
        state = connect(state, levelId, 26);
        const message = puzzle3ChargePraiseMessage(
          26,
          state.completedFills,
          state.justFilled,
          state.cycleCompleted,
        );
        if (message) messages.push(message);
      }
      expect(messages).toEqual(['Cool!', 'Great!']);
    }
  });

  it('keeps final-number charging outside levels 4 to 10', () => {
    expect([1, 3, 4, 6, 7, 10, 11].map(usesPuzzle3AdaptiveChargeCycle)).toEqual([
      false, false, true, true, true, true, false,
    ]);

    for (const levelId of [1, 2, 3, 11]) {
      const totalNumbers = 9;
      const plan = puzzle3ChargePlan(levelId, totalNumbers);
      expect(plan).toEqual({
        mode: 'final-number',
        fillNumberTargets: [9],
        connectionTargets: [8],
      });
      expect(puzzle3ChargeConnectionsToFull(totalNumbers, levelId)).toBe(8);

      let state = interactingState();
      for (let connection = 1; connection <= 8; connection += 1) {
        state = connect(state, levelId, totalNumbers);
        expect(state.value === 10).toBe(connection === 8);
        expect(state.justFilled).toBe(connection === 8);
      }
    }
  });

  it('fills levels 4 to 10 at capacity minus two when capacity is at most 25', () => {
    for (const levelId of [4, 5, 6, 7, 8, 9, 10]) {
      for (const totalNumbers of [9, 16, 25]) {
        const fillNumberTarget = totalNumbers - 2;
        const connectionTarget = fillNumberTarget - 1;
        expect(puzzle3ChargePlan(levelId, totalNumbers)).toEqual({
          mode: 'capacity-minus-two',
          fillNumberTargets: [fillNumberTarget],
          connectionTargets: [connectionTarget],
        });
        expect(puzzle3ChargeConnectionsToFull(totalNumbers, levelId)).toBe(connectionTarget);

        let state = interactingState();
        for (let connection = 1; connection <= connectionTarget; connection += 1) {
          state = connect(state, levelId, totalNumbers);
          if (connection < connectionTarget) {
            expect(state.value).toBeLessThan(10);
            expect(state.justFilled).toBe(false);
          } else {
            expect(state).toMatchObject({
              value: 10,
              completedFills: 1,
              justFilled: true,
              fullColorChanges: 0,
            });
          }
        }

        state = connect(state, levelId, totalNumbers);
        expect(state).toMatchObject({
          value: 10,
          completedFills: 1,
          justFilled: false,
          fullColorChanges: 1,
        });
        state = connect(state, levelId, totalNumbers);
        expect(state).toMatchObject({
          value: 10,
          completedFills: 1,
          justFilled: false,
          fullColorChanges: 2,
        });
      }
    }
  });

  it('splits even boards over 25 into exactly two complete fills', () => {
    const levelId = 4;
    const totalNumbers = 26;
    expect(puzzle3ChargePlan(levelId, totalNumbers)).toEqual({
      mode: 'double-fill',
      fillNumberTargets: [13, 13],
      connectionTargets: [12, 13],
    });

    let state = interactingState();
    const fillConnections: number[] = [];
    for (let connection = 1; connection < totalNumbers; connection += 1) {
      state = connect(state, levelId, totalNumbers);
      if (state.cycleCompleted || state.justFilled) fillConnections.push(connection);
    }

    expect(fillConnections).toEqual([12, 25]);
    expect(state).toMatchObject({
      value: 10,
      completedFills: 2,
      justFilled: true,
      cycleCompleted: false,
    });
  });

  it('absorbs an odd board into two balanced fills without one leftover number', () => {
    const levelId = 6;
    const totalNumbers = 27;
    expect(puzzle3ChargePlan(levelId, totalNumbers)).toEqual({
      mode: 'double-fill',
      fillNumberTargets: [14, 13],
      connectionTargets: [13, 13],
    });

    let state = interactingState();
    const fillConnections: number[] = [];
    for (let connection = 1; connection < totalNumbers; connection += 1) {
      state = connect(state, levelId, totalNumbers);
      if (state.cycleCompleted || state.justFilled) fillConnections.push(connection);
    }

    expect(fillConnections).toEqual([13, 26]);
    expect(state).toMatchObject({
      value: 10,
      completedFills: 2,
      justFilled: true,
      fullColorChanges: 0,
    });
  });

  it('fills each half two numbers early on even boards over 25 in levels 7 to 10', () => {
    for (const levelId of [7, 8, 9, 10]) {
      const totalNumbers = 26;
      expect(puzzle3ChargePlan(levelId, totalNumbers)).toEqual({
        mode: 'split-capacity-minus-two',
        fillNumberTargets: [11, 11],
        connectionTargets: [10, 11],
      });
      expect(puzzle3ChargeConnectionsToFull(totalNumbers, levelId)).toBe(10);

      let state = interactingState();
      const fillConnections: number[] = [];
      const completedCycleConnections: number[] = [];
      for (let connection = 1; connection < totalNumbers; connection += 1) {
        state = connect(state, levelId, totalNumbers);
        if (state.justFilled) fillConnections.push(connection);
        if (state.cycleCompleted) completedCycleConnections.push(connection);
      }

      expect(fillConnections).toEqual([10, 23]);
      expect(completedCycleConnections).toEqual([12]);
      expect(state).toMatchObject({
        value: 10,
        completedFills: 2,
        justFilled: false,
        cycleCompleted: false,
        fullColorChanges: 2,
      });
    }
  });

  it('gives the first half the extra number on odd boards over 25 in levels 7 to 10', () => {
    for (const levelId of [7, 8, 9, 10]) {
      const totalNumbers = 27;
      expect(puzzle3ChargePlan(levelId, totalNumbers)).toEqual({
        mode: 'split-capacity-minus-two',
        fillNumberTargets: [12, 11],
        connectionTargets: [11, 11],
      });

      let state = interactingState();
      const fillConnections: number[] = [];
      const completedCycleConnections: number[] = [];
      for (let connection = 1; connection < totalNumbers; connection += 1) {
        state = connect(state, levelId, totalNumbers);
        if (state.justFilled) fillConnections.push(connection);
        if (state.cycleCompleted) completedCycleConnections.push(connection);
      }

      expect(fillConnections).toEqual([11, 24]);
      expect(completedCycleConnections).toEqual([13]);
      expect(state).toMatchObject({
        value: 10,
        completedFills: 2,
        fullColorChanges: 2,
      });
    }
  });

  it('applies the split charge plan to the new 49 and 81 number stages', () => {
    const cases = [
      {
        totalNumbers: 49,
        fillNumberTargets: [23, 22],
        connectionTargets: [22, 22],
        fillConnections: [22, 46],
        completedCycleConnection: 24,
      },
      {
        totalNumbers: 81,
        fillNumberTargets: [39, 38],
        connectionTargets: [38, 38],
        fillConnections: [38, 78],
        completedCycleConnection: 40,
      },
    ] as const;

    for (const testCase of cases) {
      for (const levelId of [7, 10]) {
        expect(puzzle3ChargePlan(levelId, testCase.totalNumbers)).toEqual({
          mode: 'split-capacity-minus-two',
          fillNumberTargets: testCase.fillNumberTargets,
          connectionTargets: testCase.connectionTargets,
        });
      }

      let state = interactingState();
      const fillConnections: number[] = [];
      const completedCycleConnections: number[] = [];
      for (let connection = 1; connection < testCase.totalNumbers; connection += 1) {
        state = connect(state, 7, testCase.totalNumbers);
        if (state.justFilled) fillConnections.push(connection);
        if (state.cycleCompleted) completedCycleConnections.push(connection);
      }

      expect(fillConnections).toEqual(testCase.fillConnections);
      expect(completedCycleConnections).toEqual([testCase.completedCycleConnection]);
      expect(state).toMatchObject({
        value: 10,
        completedFills: 2,
        fullColorChanges: 2,
      });
    }
  });

  it('hides and restores partial progress without rolling back on mistakes', () => {
    let state = interactingState();
    for (let connection = 0; connection < 3; connection += 1) {
      state = connect(state, 4, 9);
    }
    expect(state).toMatchObject({
      value: 5,
      interacting: true,
      chargeConnections: 3,
      completedFills: 0,
    });
    expect(isPuzzle3ChargeVisible(state)).toBe(true);

    const stopped = updatePuzzle3Charge(state, { type: 'interaction-stop' });
    expect(stopped).toEqual({
      ...state,
      interacting: false,
    });
    expect(isPuzzle3ChargeVisible(stopped)).toBe(false);

    const resumed = updatePuzzle3Charge(stopped, { type: 'interaction-start' });
    expect(resumed).toEqual(state);
    expect(isPuzzle3ChargeVisible(resumed)).toBe(true);

    const wrong = updatePuzzle3Charge(resumed, { type: 'wrong' });
    expect(wrong).toEqual(resumed);
    expect(isPuzzle3ChargeVisible(wrong)).toBe(true);

    expect(updatePuzzle3Charge(state, { type: 'reset' })).toEqual(
      createPuzzle3ChargeState(),
    );
  });

  it('preserves a completed fill while hiding between interactions', () => {
    let state = interactingState();
    for (let connection = 0; connection < 13; connection += 1) {
      state = connect(state, 6, 27);
    }
    expect(state).toMatchObject({
      value: 10,
      chargeConnections: 0,
      completedFills: 1,
      cycleCompleted: true,
    });

    const stopped = updatePuzzle3Charge(state, { type: 'interaction-stop' });
    expect(stopped).toMatchObject({
      value: 10,
      interacting: false,
      chargeConnections: 0,
      completedFills: 1,
      cycleCompleted: false,
    });
    expect(isPuzzle3ChargeVisible(stopped)).toBe(false);

    const resumed = updatePuzzle3Charge(stopped, { type: 'interaction-start' });
    expect(resumed).toMatchObject({
      value: 10,
      interacting: true,
      chargeConnections: 0,
      completedFills: 1,
      cycleCompleted: false,
    });
    expect(isPuzzle3ChargeVisible(resumed)).toBe(true);

    const nextConnection = connect(resumed, 6, 27);
    expect(nextConnection).toMatchObject({
      value: 10 / 13,
      chargeConnections: 1,
      completedFills: 1,
    });
  });
});
