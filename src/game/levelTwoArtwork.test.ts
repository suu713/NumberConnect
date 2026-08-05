import { describe, expect, it } from 'vitest';
import {
  LEVEL_TWO_ARTWORK_COLORS,
  LEVEL_TWO_ARTWORK_TILE_COUNT,
  levelTwoArtworkColorForStageCell,
  levelTwoArtworkSlotForStageCell,
  levelTwoArtworkThirdForSlot,
} from './levelTwoArtwork';

describe('level two artwork mapping', () => {
  it('contains a complete 12 × 8 blue mosaic', () => {
    expect(LEVEL_TWO_ARTWORK_TILE_COUNT).toBe(96);
    expect(LEVEL_TWO_ARTWORK_COLORS).toHaveLength(96);
  });

  it('maps the stages exclusively to the left, middle, and right thirds', () => {
    const stageSizes = [
      { columns: 5, rows: 5 },
      { columns: 5, rows: 5 },
      { columns: 6, rows: 6 },
    ];

    stageSizes.forEach(({ columns, rows }, stageIndex) => {
      for (let y = 0; y < rows; y += 1) {
        for (let x = 0; x < columns; x += 1) {
          const slot = levelTwoArtworkSlotForStageCell(stageIndex, { x, y }, columns, rows);
          expect(levelTwoArtworkThirdForSlot(slot)).toBe(stageIndex);
          expect(levelTwoArtworkColorForStageCell(stageIndex, { x, y }, columns, rows))
            .toBe(LEVEL_TWO_ARTWORK_COLORS[slot]);
        }
      }
    });
  });
});
