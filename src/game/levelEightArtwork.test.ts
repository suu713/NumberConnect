import { describe, expect, it } from 'vitest';
import {
  LEVEL_EIGHT_ARTWORK_COLORS,
  LEVEL_EIGHT_ARTWORK_TILE_COUNT,
  levelEightArtworkColorForStageCell,
  levelEightArtworkSlotForStageCell,
  levelEightArtworkThirdForSlot,
} from './levelEightArtwork';

describe('level eight artwork mapping', () => {
  it('contains a complete 12 × 12 tropical-garden mosaic', () => {
    expect(LEVEL_EIGHT_ARTWORK_TILE_COUNT).toBe(144);
    expect(LEVEL_EIGHT_ARTWORK_COLORS).toHaveLength(144);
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
          const slot = levelEightArtworkSlotForStageCell(stageIndex, { x, y }, columns, rows);
          expect(levelEightArtworkThirdForSlot(slot)).toBe(stageIndex);
          expect(levelEightArtworkColorForStageCell(stageIndex, { x, y }, columns, rows))
            .toBe(LEVEL_EIGHT_ARTWORK_COLORS[slot]);
        }
      }
    });
  });
});
