import { describe, expect, it } from 'vitest';
import {
  BOARD_BASE_DROP_MAX_STAGGER_MS,
  BOARD_BASE_DROP_WINDOW_MS,
  boardEntranceStagger,
  orderBoardBasesForEntrance,
  orderBoardNumbersForEntrance,
} from './boardEntrance';

describe('board entrance', () => {
  const cells = [
    { index: 3, x: 100, y: 100 },
    { index: 1, x: 0, y: 100 },
    { index: 2, x: 100, y: 0 },
    { index: 0, x: 0, y: 0 },
  ];

  it('drops bases diagonally from the top-left to the bottom-right', () => {
    expect(orderBoardBasesForEntrance(cells).map(({ index }) => index)).toEqual([0, 2, 1, 3]);
  });

  it('reveals numbers in path-number order', () => {
    expect(orderBoardNumbersForEntrance(cells).map(({ index }) => index)).toEqual([0, 1, 2, 3]);
  });

  it('keeps the diagonal sweep inside its timing window on large boards', () => {
    const stagger = boardEntranceStagger(
      244,
      BOARD_BASE_DROP_WINDOW_MS,
      BOARD_BASE_DROP_MAX_STAGGER_MS,
    );
    expect(stagger * 243).toBeCloseTo(BOARD_BASE_DROP_WINDOW_MS);
    expect(boardEntranceStagger(1, BOARD_BASE_DROP_WINDOW_MS, BOARD_BASE_DROP_MAX_STAGGER_MS)).toBe(0);
  });
});
