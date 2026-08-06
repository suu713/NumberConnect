import { describe, expect, it } from 'vitest';
import {
  LEVEL_FIVE_ARTWORK_COLORS,
  LEVEL_FIVE_ARTWORK_TILE_COUNT,
  levelFiveArtworkColorForStageCell,
  levelFiveArtworkSlotForStageCell,
  levelFiveArtworkThirdForSlot,
} from './levelFiveArtwork';

describe('level five artwork mapping', () => {
  it('contains a complete 12 × 8 apple-harvest mosaic', () => {
    expect(LEVEL_FIVE_ARTWORK_TILE_COUNT).toBe(96);
    expect(LEVEL_FIVE_ARTWORK_COLORS).toHaveLength(96);
  });

  it('maps the copied three-stage board to separate artwork thirds', () => {
    const stageSizes = [
      { columns: 4, rows: 4 },
      { columns: 5, rows: 5 },
      { columns: 6, rows: 6 },
    ];

    stageSizes.forEach(({ columns, rows }, stageIndex) => {
      for (let y = 0; y < rows; y += 1) {
        for (let x = 0; x < columns; x += 1) {
          const slot = levelFiveArtworkSlotForStageCell(stageIndex, { x, y }, columns, rows);
          expect(levelFiveArtworkThirdForSlot(slot)).toBe(stageIndex);
          expect(levelFiveArtworkColorForStageCell(stageIndex, { x, y }, columns, rows))
            .toBe(LEVEL_FIVE_ARTWORK_COLORS[slot]);
        }
      }
    });
  });
});
