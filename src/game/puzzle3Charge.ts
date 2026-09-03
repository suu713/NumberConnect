import { LONG_CONNECTION_MAX_STEPS } from './longConnectionCharge';

export interface Puzzle3ChargeState {
  value: number;
  interacting: boolean;
  chargeConnections: number;
  fullColorChanges: number;
  completedFills: number;
  justFilled: boolean;
  cycleCompleted: boolean;
}

export type Puzzle3ChargeEvent =
  | { type: 'reset' }
  | { type: 'interaction-start' }
  | { type: 'interaction-stop' }
  | { type: 'connection'; levelId: number; totalNumbers: number }
  | { type: 'wrong' };

export type Puzzle3ChargePlanMode =
  | 'final-number'
  | 'capacity-minus-two'
  | 'double-fill'
  | 'split-capacity-minus-two';

export interface Puzzle3ChargePlan {
  mode: Puzzle3ChargePlanMode;
  fillNumberTargets: readonly number[];
  connectionTargets: readonly number[];
}

export const usesPuzzle3AdaptiveChargeCycle = (levelId: number): boolean => (
  Number.isInteger(levelId) && levelId >= 4 && levelId <= 10
);

export type Puzzle3ChargePraiseMessage =
  | 'Cool!'
  | 'Great!'
  | 'Amazing!'
  | 'Perfect!';

export const puzzle3ChargePraiseMessage = (
  totalNumbersValue: number,
  completedFillsValue: number,
  justFilled: boolean,
  _cycleCompleted: boolean,
): Puzzle3ChargePraiseMessage | undefined => {
  const totalNumbers = Number.isFinite(totalNumbersValue)
    ? Math.floor(totalNumbersValue)
    : 0;

  if (totalNumbers > 50) {
    if (!justFilled) return undefined;
    if (completedFillsValue === 1) return 'Amazing!';
    if (completedFillsValue >= 2) return 'Perfect!';
    return undefined;
  }

  if (totalNumbers > 25) {
    if (!justFilled) return undefined;
    if (completedFillsValue === 1) return 'Cool!';
    if (completedFillsValue >= 2) return 'Great!';
  }

  return undefined;
};

const usesPuzzle3SplitCapacityChargeCycle = (levelId: number): boolean => (
  Number.isInteger(levelId) && levelId >= 7 && levelId <= 10
);

export const puzzle3ChargePlan = (
  levelId: number,
  totalNumbersValue: number,
): Puzzle3ChargePlan => {
  const totalNumbers = Number.isFinite(totalNumbersValue)
    ? Math.max(2, Math.floor(totalNumbersValue))
    : 2;

  if (!usesPuzzle3AdaptiveChargeCycle(levelId)) {
    return {
      mode: 'final-number',
      fillNumberTargets: [totalNumbers],
      connectionTargets: [totalNumbers - 1],
    };
  }

  if (totalNumbers <= 25) {
    const fillNumberTarget = Math.max(2, totalNumbers - 2);
    return {
      mode: 'capacity-minus-two',
      fillNumberTargets: [fillNumberTarget],
      connectionTargets: [fillNumberTarget - 1],
    };
  }

  const firstSegmentNumbers = Math.ceil(totalNumbers / 2);
  const secondSegmentNumbers = totalNumbers - firstSegmentNumbers;

  if (usesPuzzle3SplitCapacityChargeCycle(levelId)) {
    const firstFillNumberTarget = firstSegmentNumbers - 2;
    const secondFillNumberTarget = secondSegmentNumbers - 2;
    return {
      mode: 'split-capacity-minus-two',
      fillNumberTargets: [firstFillNumberTarget, secondFillNumberTarget],
      // The first segment owns the already-connected starting number. Every
      // later segment starts charging on the connection into its first number.
      connectionTargets: [firstFillNumberTarget - 1, secondFillNumberTarget],
    };
  }

  // The first segment owns the already-connected starting number. Giving an
  // odd board's extra number to that segment keeps both connection targets
  // equal (27 => 14 + 13 numbers => 13 + 13 charge connections).
  return {
    mode: 'double-fill',
    fillNumberTargets: [firstSegmentNumbers, secondSegmentNumbers],
    connectionTargets: [firstSegmentNumbers - 1, secondSegmentNumbers],
  };
};

export const puzzle3ChargeConnectionsToFull = (
  totalNumbersValue: number,
  levelId = 1,
): number => {
  const plan = puzzle3ChargePlan(levelId, totalNumbersValue);
  return plan.connectionTargets[0] ?? 1;
};

export const createPuzzle3ChargeState = (): Puzzle3ChargeState => ({
  value: 0,
  interacting: false,
  chargeConnections: 0,
  fullColorChanges: 0,
  completedFills: 0,
  justFilled: false,
  cycleCompleted: false,
});

const clearTransientState = (state: Puzzle3ChargeState): Puzzle3ChargeState => ({
  ...state,
  justFilled: false,
  cycleCompleted: false,
});

const chargeValue = (chargeConnections: number, connectionsToFull: number): number => (
  Math.max(
    0,
    Math.min(
      LONG_CONNECTION_MAX_STEPS,
      chargeConnections / Math.max(1, connectionsToFull) * LONG_CONNECTION_MAX_STEPS,
    ),
  )
);

export const updatePuzzle3Charge = (
  state: Puzzle3ChargeState,
  event: Puzzle3ChargeEvent,
): Puzzle3ChargeState => {
  switch (event.type) {
    case 'reset':
      return createPuzzle3ChargeState();
    case 'interaction-start':
      return {
        ...clearTransientState(state),
        interacting: true,
      };
    case 'interaction-stop':
      return {
        ...clearTransientState(state),
        interacting: false,
      };
    case 'connection': {
      const baseState = clearTransientState(state);
      const plan = puzzle3ChargePlan(event.levelId, event.totalNumbers);

      if (plan.mode === 'split-capacity-minus-two') {
        if (baseState.completedFills >= 2) {
          return {
            ...baseState,
            value: LONG_CONNECTION_MAX_STEPS,
            fullColorChanges: baseState.fullColorChanges + 1,
          };
        }

        if (
          baseState.completedFills === 1
          && (
            baseState.fullColorChanges >= 2
            || baseState.value < LONG_CONNECTION_MAX_STEPS
          )
        ) {
          const connectionsToFull = plan.connectionTargets[1] ?? 1;
          const chargeConnections = Math.min(
            connectionsToFull,
            baseState.chargeConnections + 1,
          );
          const filled = chargeConnections === connectionsToFull;
          return {
            ...baseState,
            value: chargeValue(chargeConnections, connectionsToFull),
            chargeConnections,
            fullColorChanges: 0,
            completedFills: filled ? 2 : 1,
            justFilled: filled,
          };
        }

        if (baseState.completedFills === 1) {
          const fullColorChanges = baseState.fullColorChanges + 1;
          const cycleCompleted = fullColorChanges >= 2;
          return {
            ...baseState,
            value: LONG_CONNECTION_MAX_STEPS,
            chargeConnections: cycleCompleted ? 0 : baseState.chargeConnections,
            fullColorChanges,
            cycleCompleted,
          };
        }

        const connectionsToFull = plan.connectionTargets[0] ?? 1;
        const chargeConnections = Math.min(
          connectionsToFull,
          baseState.chargeConnections + 1,
        );
        const filled = chargeConnections === connectionsToFull;
        return {
          ...baseState,
          value: chargeValue(chargeConnections, connectionsToFull),
          chargeConnections,
          fullColorChanges: 0,
          completedFills: filled ? 1 : 0,
          justFilled: filled,
        };
      }

      if (plan.mode === 'double-fill') {
        if (baseState.completedFills >= 2) {
          return {
            ...baseState,
            value: LONG_CONNECTION_MAX_STEPS,
            fullColorChanges: baseState.fullColorChanges + 1,
          };
        }

        const connectionsToFull = plan.connectionTargets[baseState.completedFills] ?? 1;
        const chargeConnections = Math.min(
          connectionsToFull,
          baseState.chargeConnections + 1,
        );
        const filled = chargeConnections === connectionsToFull;
        if (filled && baseState.completedFills === 0) {
          return {
            ...baseState,
            value: LONG_CONNECTION_MAX_STEPS,
            chargeConnections: 0,
            fullColorChanges: 0,
            completedFills: 1,
            justFilled: true,
            cycleCompleted: true,
          };
        }
        return {
          ...baseState,
          value: chargeValue(chargeConnections, connectionsToFull),
          chargeConnections,
          fullColorChanges: 0,
          completedFills: filled ? 2 : baseState.completedFills,
          justFilled: filled,
        };
      }

      const connectionsToFull = plan.connectionTargets[0] ?? 1;
      if (baseState.chargeConnections >= connectionsToFull) {
        return {
          ...baseState,
          value: LONG_CONNECTION_MAX_STEPS,
          chargeConnections: connectionsToFull,
          fullColorChanges: plan.mode === 'capacity-minus-two'
            ? baseState.fullColorChanges + 1
            : baseState.fullColorChanges,
          completedFills: 1,
        };
      }
      const chargeConnections = Math.min(
        connectionsToFull,
        baseState.chargeConnections + 1,
      );
      const filled = chargeConnections === connectionsToFull;
      return {
        ...baseState,
        value: chargeValue(chargeConnections, connectionsToFull),
        chargeConnections,
        fullColorChanges: 0,
        completedFills: filled ? 1 : 0,
        justFilled: filled,
      };
    }
    case 'wrong':
      return clearTransientState(state);
  }
};

export const isPuzzle3ChargeVisible = (state: Puzzle3ChargeState): boolean => (
  state.interacting && state.value > 0
);
