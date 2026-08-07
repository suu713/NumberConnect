import { describe, expect, it } from 'vitest';
import {
  LEVEL_SEVEN_ARTWORK_COLORS,
  LEVEL_SEVEN_ARTWORK_TILE_COUNT,
  levelSevenArtworkColorForStageCell,
  levelSevenArtworkHalfForSlot,
  levelSevenArtworkSlotForStageCell,
} from './levelSevenArtwork';

describe('level seven artwork mapping', () => {
  it('contains a complete 10 × 10 tropical-friends mosaic', () => {
    expect(LEVEL_SEVEN_ARTWORK_TILE_COUNT).toBe(100);
    expect(LEVEL_SEVEN_ARTWORK_COLORS).toHaveLength(100);
  });

  it('keeps the board palette free of fog-white tiles', () => {
    const fogWhiteTiles = LEVEL_SEVEN_ARTWORK_COLORS.filter((color) => {
      const red = (color >> 16) & 0xff;
      const green = (color >> 8) & 0xff;
      const blue = color & 0xff;
      return red >= 238 && green >= 238 && blue >= 238;
    });

    expect(fogWhiteTiles).toEqual([]);
  });

  it('maps the copied two-stage board to separate artwork halves', () => {
    const stageSizes = [
      { columns: 3, rows: 3 },
      { columns: 4, rows: 4 },
    ];

    stageSizes.forEach(({ columns, rows }, stageIndex) => {
      for (let y = 0; y < rows; y += 1) {
        for (let x = 0; x < columns; x += 1) {
          const slot = levelSevenArtworkSlotForStageCell(stageIndex, { x, y }, columns, rows);
          expect(levelSevenArtworkHalfForSlot(slot)).toBe(stageIndex);
          expect(levelSevenArtworkColorForStageCell(stageIndex, { x, y }, columns, rows))
            .toBe(LEVEL_SEVEN_ARTWORK_COLORS[slot]);
        }
      }
    });
  });
});
