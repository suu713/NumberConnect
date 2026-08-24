import { LONG_CONNECTION_MAX_STEPS } from './longConnectionCharge';

export interface Puzzle2ChargeState {
  value: number;
  interacting: boolean;
  stageCompleted: boolean;
}

export type Puzzle2ChargeEvent =
  | { type: 'reset' }
  | { type: 'interaction-start' }
  | { type: 'interaction-stop' }
  | { type: 'progress'; progress: number; total: number }
  | { type: 'wrong' };

const clampPuzzle2Charge = (value: number): number => (
  Math.max(0, Math.min(LONG_CONNECTION_MAX_STEPS, value))
);

export const createPuzzle2ChargeState = (): Puzzle2ChargeState => ({
  value: 0,
  interacting: false,
  stageCompleted: false,
});

export const updatePuzzle2Charge = (
  state: Puzzle2ChargeState,
  event: Puzzle2ChargeEvent,
): Puzzle2ChargeState => {
  switch (event.type) {
    case 'reset':
      return createPuzzle2ChargeState();
    case 'interaction-start':
      return { ...state, interacting: true, stageCompleted: false };
    case 'interaction-stop':
      return { ...state, interacting: false, stageCompleted: false };
    case 'progress': {
      const total = Math.max(1, Math.floor(event.total));
      const progress = Math.max(0, Math.min(total, event.progress));
      const value = clampPuzzle2Charge(progress / total * LONG_CONNECTION_MAX_STEPS);
      return {
        ...state,
        value,
        stageCompleted: progress === total && state.value < LONG_CONNECTION_MAX_STEPS,
      };
    }
    case 'wrong':
      return { ...state, stageCompleted: false };
  }
};

export const isPuzzle2ChargeVisible = (state: Puzzle2ChargeState): boolean => (
  state.interacting && state.value > 0
);
