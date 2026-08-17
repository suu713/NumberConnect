export interface BoardEntranceCell {
  index: number;
  x: number;
  y: number;
}

export const BOARD_BASE_DROP_DURATION_MS = 300;
export const BOARD_BASE_DROP_WINDOW_MS = 340;
export const BOARD_BASE_DROP_MAX_STAGGER_MS = 42;
export const BOARD_NUMBER_PHASE_GAP_MS = 55;
export const BOARD_NUMBER_REVEAL_DURATION_MS = 200;
export const BOARD_NUMBER_REVEAL_WINDOW_MS = 360;
export const BOARD_NUMBER_REVEAL_MAX_STAGGER_MS = 55;

export const boardEntranceStagger = (
  count: number,
  windowMs: number,
  maximumMs: number,
): number => (
  count <= 1 ? 0 : Math.min(maximumMs, windowMs / (count - 1))
);

export const orderBoardBasesForEntrance = <T extends BoardEntranceCell>(
  cells: readonly T[],
): T[] => (
  [...cells].sort((left, right) => (
    (left.x + left.y) - (right.x + right.y)
    || left.y - right.y
    || left.x - right.x
    || left.index - right.index
  ))
);

export const orderBoardNumbersForEntrance = <T extends BoardEntranceCell>(
  cells: readonly T[],
): T[] => (
  [...cells].sort((left, right) => left.index - right.index)
);
