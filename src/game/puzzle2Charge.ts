import { LONG_CONNECTION_MAX_STEPS } from './longConnectionCharge';

export const PUZZLE2_CHARGE_TARGET_RATIO = .75;
export const PUZZLE2_FIXED_CONNECTIONS_TO_FULL = 8;
export const PUZZLE2_FULL_COLOR_CHANGES_BEFORE_RESET = 5;
export const PUZZLE2_CHARGE_REWARD_STAR_COUNT = 3;

export const usesPuzzle2FixedChargeCycle = (levelId: number): boolean => (
  Number.isInteger(levelId) && levelId >= 4 && levelId <= 6
);

export const puzzle2FixedChargeFillCount = (totalNumbersValue: number): number => {
  const totalNumbers = Number.isFinite(totalNumbersValue)
    ? Math.max(1, Math.floor(totalNumbersValue))
    : 1;
  const availableConnections = Math.max(0, totalNumbers - 1);
  if (availableConnections < PUZZLE2_FIXED_CONNECTIONS_TO_FULL) return 0;
  const fullCycleConnections = (
    PUZZLE2_FIXED_CONNECTIONS_TO_FULL
    + PUZZLE2_FULL_COLOR_CHANGES_BEFORE_RESET
  );
  return 1 + Math.floor(
    (availableConnections - PUZZLE2_FIXED_CONNECTIONS_TO_FULL) / fullCycleConnections,
  );
};

export const puzzle2ChargeConnectionsToFull = (totalNumbersValue: number): number => {
  const totalNumbers = Number.isFinite(totalNumbersValue)
    ? Math.max(2, Math.floor(totalNumbersValue))
    : 2;
  const connectedNumbersToFull = Math.max(
    2,
    Math.min(totalNumbers, Math.round(totalNumbers * PUZZLE2_CHARGE_TARGET_RATIO)),
  );
  return connectedNumbersToFull - 1;
};

export interface Puzzle2ChargeState {
  value: number;
  interacting: boolean;
  chargeConnections: number;
  fullColorChanges: number;
  justFilled: boolean;
  cycleCompleted: boolean;
}

export type Puzzle2ChargeEvent =
  | { type: 'reset' }
  | { type: 'interaction-start' }
  | { type: 'interaction-stop' }
  | { type: 'connection'; levelId: number; totalNumbers: number }
  | { type: 'wrong' };

export const createPuzzle2ChargeState = (): Puzzle2ChargeState => ({
  value: 0,
  interacting: false,
  chargeConnections: 0,
  fullColorChanges: 0,
  justFilled: false,
  cycleCompleted: false,
});

const clearTransientPuzzle2ChargeState = (
  state: Puzzle2ChargeState,
): Puzzle2ChargeState => ({
  ...state,
  justFilled: false,
  cycleCompleted: false,
});

const puzzle2ChargeValue = (
  chargeConnections: number,
  connectionsToFull: number,
): number => (
  Math.max(
    0,
    Math.min(
      LONG_CONNECTION_MAX_STEPS,
      chargeConnections / Math.max(1, connectionsToFull) * LONG_CONNECTION_MAX_STEPS,
    ),
  )
);

export const updatePuzzle2Charge = (
  state: Puzzle2ChargeState,
  event: Puzzle2ChargeEvent,
): Puzzle2ChargeState => {
  switch (event.type) {
    case 'reset':
      return createPuzzle2ChargeState();
    case 'interaction-start':
      return { ...createPuzzle2ChargeState(), interacting: true };
    case 'interaction-stop':
      return createPuzzle2ChargeState();
    case 'connection': {
      const baseState = clearTransientPuzzle2ChargeState(state);
      if (usesPuzzle2FixedChargeCycle(event.levelId)) {
        if (baseState.chargeConnections < PUZZLE2_FIXED_CONNECTIONS_TO_FULL) {
          const chargeConnections = baseState.chargeConnections + 1;
          return {
            ...baseState,
            value: puzzle2ChargeValue(
              chargeConnections,
              PUZZLE2_FIXED_CONNECTIONS_TO_FULL,
            ),
            chargeConnections,
            fullColorChanges: 0,
            justFilled: chargeConnections === PUZZLE2_FIXED_CONNECTIONS_TO_FULL,
          };
        }

        const fullColorChanges = baseState.fullColorChanges + 1;
        if (fullColorChanges >= PUZZLE2_FULL_COLOR_CHANGES_BEFORE_RESET) {
          return {
            ...createPuzzle2ChargeState(),
            interacting: baseState.interacting,
            cycleCompleted: true,
          };
        }

        return {
          ...baseState,
          value: LONG_CONNECTION_MAX_STEPS,
          chargeConnections: PUZZLE2_FIXED_CONNECTIONS_TO_FULL,
          fullColorChanges,
        };
      }

      const connectionsToFull = puzzle2ChargeConnectionsToFull(event.totalNumbers);
      const chargeConnections = Math.min(
        connectionsToFull,
        baseState.chargeConnections + 1,
      );
      return {
        ...baseState,
        value: puzzle2ChargeValue(chargeConnections, connectionsToFull),
        chargeConnections,
        fullColorChanges: 0,
        justFilled: (
          baseState.chargeConnections < connectionsToFull
          && chargeConnections === connectionsToFull
        ),
      };
    }
    case 'wrong':
      return {
        ...createPuzzle2ChargeState(),
        interacting: state.interacting,
      };
  }
};

export const isPuzzle2ChargeVisible = (state: Puzzle2ChargeState): boolean => (
  state.interacting && state.value > 0
);
