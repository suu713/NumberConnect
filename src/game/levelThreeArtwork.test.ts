import { describe, expect, it } from 'vitest';
import {
  LEVEL_THREE_ARTWORK_COLORS,
  LEVEL_THREE_ARTWORK_NUMBER_BY_SLOT,
  LEVEL_THREE_ARTWORK_SLOT_BY_NUMBER,
  LEVEL_THREE_ARTWORK_TILE_COUNT,
  levelThreeArtworkColorForStageCell,
  levelThreeArtworkColorForNumber,
  levelThreeArtworkQuadrantForSlot,
  levelThreeArtworkSlotForStageCell,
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

  it('maps the four stages to top-left, top-right, bottom-left, bottom-right', () => {
    const stageSizes = [
      { columns: 5, rows: 5 },
      { columns: 5, rows: 7 },
      { columns: 5, rows: 8 },
      { columns: 5, rows: 10 },
    ];

    stageSizes.forEach(({ columns, rows }, stageIndex) => {
      for (let y = 0; y < rows; y += 1) {
        for (let x = 0; x < columns; x += 1) {
          const slot = levelThreeArtworkSlotForStageCell(
            stageIndex,
            { x, y },
            columns,
            rows,
          );
          expect(levelThreeArtworkQuadrantForSlot(slot)).toBe(stageIndex);
          expect(levelThreeArtworkColorForStageCell(
            stageIndex,
            { x, y },
            columns,
            rows,
          )).toBe(LEVEL_THREE_ARTWORK_COLORS[slot]);
        }
      }
    });
  });
});
