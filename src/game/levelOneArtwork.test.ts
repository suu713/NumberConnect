import { describe, expect, it } from 'vitest';
import {
  LEVEL_ONE_ARTWORK_COLORS,
  LEVEL_ONE_ARTWORK_TILE_COUNT,
  levelOneArtworkColorForStageCell,
  levelOneArtworkHalfForSlot,
  levelOneArtworkSlotForStageCell,
} from './levelOneArtwork';

describe('level one artwork mapping', () => {
  it('contains a complete 10 × 6 pink-purple mosaic', () => {
    expect(LEVEL_ONE_ARTWORK_TILE_COUNT).toBe(60);
    expect(LEVEL_ONE_ARTWORK_COLORS).toHaveLength(60);
  });

  it('maps the two stages exclusively to the left and right artwork halves', () => {
    const stageSizes = [
      { columns: 3, rows: 3 },
      { columns: 4, rows: 4 },
    ];

    stageSizes.forEach(({ columns, rows }, stageIndex) => {
      for (let y = 0; y < rows; y += 1) {
        for (let x = 0; x < columns; x += 1) {
          const slot = levelOneArtworkSlotForStageCell(stageIndex, { x, y }, columns, rows);
          expect(levelOneArtworkHalfForSlot(slot)).toBe(stageIndex);
          expect(levelOneArtworkColorForStageCell(stageIndex, { x, y }, columns, rows))
            .toBe(LEVEL_ONE_ARTWORK_COLORS[slot]);
        }
      }
    });
  });
});
