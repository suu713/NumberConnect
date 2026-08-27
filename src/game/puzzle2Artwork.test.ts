import { describe, expect, it } from 'vitest';
import {
  PUZZLE2_ARTWORK_COLOR_COUNT,
  PUZZLE2_ARTWORK_COLUMNS,
  PUZZLE2_ARTWORK_DEFINITIONS,
  PUZZLE2_ARTWORK_ROWS,
  puzzle2ArtworkDefinitionForLevel,
} from './puzzle2Artwork';
import { puzzle2ArtworkSlotForStageCell } from './puzzle2Stages';

describe('puzzle 2 artwork definitions', () => {
  it('maps the first five levels to the new artwork folder in filename order', () => {
    expect(PUZZLE2_ARTWORK_DEFINITIONS.map((definition) => ({
      levelId: definition.levelId,
      imagePath: definition.imagePath,
      colorCount: definition.colors.length,
      signature: [definition.colors[0], definition.colors[55], definition.colors[99]],
    }))).toEqual([
      {
        levelId: 1,
        imagePath: './puzzle2/artwork/level-1.png',
        colorCount: PUZZLE2_ARTWORK_COLOR_COUNT,
        signature: [0x48b5da, 0x4f9ec8, 0x453e06],
      },
      {
        levelId: 2,
        imagePath: './puzzle2/artwork/level-2.png',
        colorCount: PUZZLE2_ARTWORK_COLOR_COUNT,
        signature: [0x2b4114, 0x846a5c, 0x453914],
      },
      {
        levelId: 3,
        imagePath: './puzzle2/artwork/level-3.png',
        colorCount: PUZZLE2_ARTWORK_COLOR_COUNT,
        signature: [0x6f9cdd, 0x7ca832, 0x105c69],
      },
      {
        levelId: 4,
        imagePath: './puzzle2/artwork/level-4.png',
        colorCount: PUZZLE2_ARTWORK_COLOR_COUNT,
        signature: [0x842302, 0x949168, 0x532d05],
      },
      {
        levelId: 5,
        imagePath: './puzzle2/artwork/level-5.png',
        colorCount: PUZZLE2_ARTWORK_COLOR_COUNT,
        signature: [0xc8dcb8, 0x3d452d, 0x26170c],
      },
      {
        levelId: 6,
        imagePath: './风景/维也纳-美泉宫/2.png',
        colorCount: PUZZLE2_ARTWORK_COLOR_COUNT,
        signature: [0x686f47, 0x989a79, 0x666a5c],
      },
      {
        levelId: 7,
        imagePath: './puzzle2/artwork/level-7.png',
        colorCount: PUZZLE2_ARTWORK_COLOR_COUNT,
        signature: [0x48b5da, 0x4f9ec8, 0x453e06],
      },
      {
        levelId: 8,
        imagePath: './puzzle2/artwork/level-8.png',
        colorCount: PUZZLE2_ARTWORK_COLOR_COUNT,
        signature: [0x48b5da, 0x4f9ec8, 0x453e06],
      },
      {
        levelId: 9,
        imagePath: './puzzle2/artwork/level-9.png',
        colorCount: PUZZLE2_ARTWORK_COLOR_COUNT,
        signature: [0x2b4114, 0x846a5c, 0x453914],
      },
      {
        levelId: 10,
        imagePath: './puzzle2/artwork/level-10.png',
        colorCount: PUZZLE2_ARTWORK_COLOR_COUNT,
        signature: [0x6f9cdd, 0x7ca832, 0x105c69],
      },
      {
        levelId: 11,
        imagePath: './puzzle2/artwork/level-7.png',
        colorCount: PUZZLE2_ARTWORK_COLOR_COUNT,
        signature: [0x48b5da, 0x4f9ec8, 0x453e06],
      },
      {
        levelId: 12,
        imagePath: './puzzle2/artwork/level-7.png',
        colorCount: PUZZLE2_ARTWORK_COLOR_COUNT,
        signature: [0x48b5da, 0x4f9ec8, 0x453e06],
      },
    ]);
    expect(PUZZLE2_ARTWORK_DEFINITIONS.every((definition) => (
      definition.colors.every((color) => Number.isInteger(color) && color >= 0 && color <= 0xffffff)
    ))).toBe(true);
  });

  it('keeps level 6 independent while replacing only the first five artworks', () => {
    const levelFour = puzzle2ArtworkDefinitionForLevel(4);
    const levelSix = puzzle2ArtworkDefinitionForLevel(6);

    expect(PUZZLE2_ARTWORK_DEFINITIONS).toHaveLength(12);
    expect(levelSix).not.toBe(levelFour);
    expect(levelSix.colors).not.toBe(levelFour.colors);
    expect(levelSix.imagePath).toBe('./风景/维也纳-美泉宫/2.png');
    expect(levelSix.colors).not.toEqual(levelFour.colors);
  });

  it('keeps the copied level 7 artwork independent from level 1', () => {
    const levelOne = puzzle2ArtworkDefinitionForLevel(1);
    const levelSeven = puzzle2ArtworkDefinitionForLevel(7);

    expect(levelSeven).not.toBe(levelOne);
    expect(levelSeven.imagePath).toBe('./puzzle2/artwork/level-7.png');
    expect(levelSeven.colors).toEqual(levelOne.colors);
    expect(levelSeven.colors).not.toBe(levelOne.colors);
  });

  it('keeps the copied level 8 artwork independent from levels 1 and 7', () => {
    const levelOne = puzzle2ArtworkDefinitionForLevel(1);
    const levelSeven = puzzle2ArtworkDefinitionForLevel(7);
    const levelEight = puzzle2ArtworkDefinitionForLevel(8);

    expect(levelEight).not.toBe(levelOne);
    expect(levelEight).not.toBe(levelSeven);
    expect(levelEight.imagePath).toBe('./puzzle2/artwork/level-8.png');
    expect(levelEight.colors).toEqual(levelOne.colors);
    expect(levelEight.colors).not.toBe(levelOne.colors);
    expect(levelEight.colors).not.toBe(levelSeven.colors);
  });

  it('keeps level 9 and 10 artwork copies independent from their sources', () => {
    const levelTwo = puzzle2ArtworkDefinitionForLevel(2);
    const levelThree = puzzle2ArtworkDefinitionForLevel(3);
    const levelNine = puzzle2ArtworkDefinitionForLevel(9);
    const levelTen = puzzle2ArtworkDefinitionForLevel(10);

    expect(levelNine.imagePath).toBe('./puzzle2/artwork/level-9.png');
    expect(levelTen.imagePath).toBe('./puzzle2/artwork/level-10.png');
    expect(levelNine.colors).toEqual(levelTwo.colors);
    expect(levelTen.colors).toEqual(levelThree.colors);
    expect(levelNine.colors).not.toBe(levelTwo.colors);
    expect(levelTen.colors).not.toBe(levelThree.colors);
    expect(levelNine.colors).not.toBe(levelTen.colors);
  });

  it('keeps the copied level 11 artwork independent from level 7', () => {
    const levelSeven = puzzle2ArtworkDefinitionForLevel(7);
    const levelEleven = puzzle2ArtworkDefinitionForLevel(11);

    expect(levelEleven).not.toBe(levelSeven);
    expect(levelEleven.imagePath).toBe(levelSeven.imagePath);
    expect(levelEleven.colors).toEqual(levelSeven.colors);
    expect(levelEleven.colors).not.toBe(levelSeven.colors);
  });

  it('keeps the copied level 12 artwork independent from levels 7 and 11', () => {
    const levelSeven = puzzle2ArtworkDefinitionForLevel(7);
    const levelEleven = puzzle2ArtworkDefinitionForLevel(11);
    const levelTwelve = puzzle2ArtworkDefinitionForLevel(12);

    expect(levelTwelve).not.toBe(levelSeven);
    expect(levelTwelve).not.toBe(levelEleven);
    expect(levelTwelve.imagePath).toBe(levelSeven.imagePath);
    expect(levelTwelve.colors).toEqual(levelSeven.colors);
    expect(levelTwelve.colors).not.toBe(levelSeven.colors);
    expect(levelTwelve.colors).not.toBe(levelEleven.colors);
  });

  it('maps a 5 × 5 stage one-to-one into its matching artwork quadrant', () => {
    for (let stageIndex = 0; stageIndex < 4; stageIndex += 1) {
      const quadrantColumn = stageIndex % 2;
      const quadrantRow = Math.floor(stageIndex / 2);
      const slots = Array.from({ length: 25 }, (_, index) => {
        const x = index % 5;
        const y = Math.floor(index / 5);
        const slot = puzzle2ArtworkSlotForStageCell(
          stageIndex,
          { x, y },
          5,
          5,
          PUZZLE2_ARTWORK_COLUMNS,
          PUZZLE2_ARTWORK_ROWS,
        );
        expect(slot).toBe((quadrantRow * 5 + y) * PUZZLE2_ARTWORK_COLUMNS + quadrantColumn * 5 + x);
        return slot;
      });
      expect(new Set(slots).size).toBe(25);
    }
  });
});
