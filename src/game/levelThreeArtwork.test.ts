import { describe, expect, it } from 'vitest';
import {
  LEVEL_THREE_ARTWORK_COLORS,
  LEVEL_THREE_ARTWORK_NUMBER_BY_SLOT,
  LEVEL_THREE_ARTWORK_SLOT_BY_NUMBER,
  LEVEL_THREE_ARTWORK_TILE_COUNT,
  levelThreeArtworkColorForNumber,
} from './levelThreeArtwork';

describe('level three artwork mapping', () => {
  it('maps all 150 level numbers to unique artwork slots', () => {
    expect(LEVEL_THREE_ARTWORK_TILE_COUNT).toBe(150);
    expect(LEVEL_THREE_ARTWORK_COLORS).toHaveLength(150);
    expect(new Set(LEVEL_THREE_ARTWORK_SLOT_BY_NUMBER).size).toBe(150);
    expect([...LEVEL_THREE_ARTWORK_SLOT_BY_NUMBER].sort((a, b) => a - b)).toEqual(
      Array.from({ length: 150 }, (_, index) => index),
    );
  });

  it('keeps the number and slot mappings reversible', () => {
    LEVEL_THREE_ARTWORK_SLOT_BY_NUMBER.forEach((slot, numberIndex) => {
      expect(LEVEL_THREE_ARTWORK_NUMBER_BY_SLOT[slot]).toBe(numberIndex);
      expect(levelThreeArtworkColorForNumber(numberIndex)).toBe(LEVEL_THREE_ARTWORK_COLORS[slot]);
    });
  });
});
