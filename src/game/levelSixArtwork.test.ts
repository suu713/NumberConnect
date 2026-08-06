import { describe, expect, it } from 'vitest';
import {
  LEVEL_SIX_ARTWORK_COLORS,
  LEVEL_SIX_ARTWORK_TILE_COUNT,
  levelSixArtworkColorForStageCell,
  levelSixArtworkQuadrantForSlot,
  levelSixArtworkSlotForStageCell,
} from './levelSixArtwork';

describe('level six artwork mapping', () => {
  it('contains a complete 15 × 10 lantern-pond mosaic', () => {
    expect(LEVEL_SIX_ARTWORK_TILE_COUNT).toBe(150);
    expect(LEVEL_SIX_ARTWORK_COLORS).toHaveLength(150);
  });

  it('maps the copied four-stage board to separate artwork quadrants', () => {
    const stageSizes = [
      { columns: 5, rows: 5 },
      { columns: 5, rows: 7 },
      { columns: 5, rows: 8 },
      { columns: 5, rows: 10 },
    ];

    stageSizes.forEach(({ columns, rows }, stageIndex) => {
      for (let y = 0; y < rows; y += 1) {
        for (let x = 0; x < columns; x += 1) {
          const slot = levelSixArtworkSlotForStageCell(stageIndex, { x, y }, columns, rows);
          expect(levelSixArtworkQuadrantForSlot(slot)).toBe(stageIndex);
          expect(levelSixArtworkColorForStageCell(stageIndex, { x, y }, columns, rows))
            .toBe(LEVEL_SIX_ARTWORK_COLORS[slot]);
        }
      }
    });
  });
});
