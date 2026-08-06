import { describe, expect, it } from 'vitest';
import {
  LEVEL_FOUR_ARTWORK_COLORS,
  LEVEL_FOUR_ARTWORK_TILE_COUNT,
  levelFourArtworkColorForStageCell,
  levelFourArtworkHalfForSlot,
  levelFourArtworkSlotForStageCell,
} from './levelFourArtwork';

describe('level four artwork mapping', () => {
  it('contains a complete 10 × 6 forest-village mosaic', () => {
    expect(LEVEL_FOUR_ARTWORK_TILE_COUNT).toBe(60);
    expect(LEVEL_FOUR_ARTWORK_COLORS).toHaveLength(60);
  });

  it('maps the copied two-stage board to separate artwork halves', () => {
    const stageSizes = [
      { columns: 3, rows: 3 },
      { columns: 4, rows: 4 },
    ];

    stageSizes.forEach(({ columns, rows }, stageIndex) => {
      for (let y = 0; y < rows; y += 1) {
        for (let x = 0; x < columns; x += 1) {
          const slot = levelFourArtworkSlotForStageCell(stageIndex, { x, y }, columns, rows);
          expect(levelFourArtworkHalfForSlot(slot)).toBe(stageIndex);
          expect(levelFourArtworkColorForStageCell(stageIndex, { x, y }, columns, rows))
            .toBe(LEVEL_FOUR_ARTWORK_COLORS[slot]);
        }
      }
    });
  });
});
