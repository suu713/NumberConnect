import { describe, expect, it } from 'vitest';
import {
  drawingLevelDisplayNumber,
  drawingLevelLabel,
  orderDrawingLevels,
} from './drawingLevelSequence';

describe('drawing level sequence', () => {
  it('moves legacy levels 1-3 behind legacy level 8', () => {
    const levels = Array.from({ length: 10 }, (_, index) => ({ levelId: index + 1 }));

    expect(orderDrawingLevels(levels).map(({ levelId }) => levelId)).toEqual([
      4, 5, 6, 7, 8, 1, 2, 3, 9, 10,
    ]);
    expect(levels.map(({ levelId }) => levelId)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
    ]);
  });

  it('renumbers reordered levels while preserving the 1-1 tutorial label', () => {
    expect(drawingLevelLabel(0)).toBe('1-1');
    expect([4, 5, 6, 7, 8, 1, 2, 3].map(drawingLevelDisplayNumber)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8,
    ]);
    expect(drawingLevelLabel(9)).toBe('9');
  });
});
