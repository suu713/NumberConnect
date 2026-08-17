import { describe, expect, it } from 'vitest';
import { areNeighborCells } from './topology';
import {
  createPuzzleStages,
  PUZZLE_ARTWORK_LEVEL_COUNT,
  PUZZLE_LEVEL_COUNT,
  PUZZLE_STAGE_DEFINITIONS,
  PUZZLE_TOTAL,
  puzzleArtworkSlotForStageCell,
  puzzleStageDefinitions,
  puzzleStageTotal,
  puzzleTotalForLevel,
} from './puzzleStages';
import { cellKey } from './types';

describe('puzzle stages', () => {
  it('provides progress artwork for every puzzle level', () => {
    expect(PUZZLE_ARTWORK_LEVEL_COUNT).toBe(PUZZLE_LEVEL_COUNT);
  });

  it('creates the first three levels with four stages sized 9 + 16 + 16 + 25', () => {
    const expectedSizes = PUZZLE_STAGE_DEFINITIONS.map(({ columns, rows }) => [columns, rows]);
    const expectedCapacities = [9, 16, 16, 25];
    expect(PUZZLE_STAGE_DEFINITIONS.map(({ numberOffset }) => numberOffset)).toEqual([0, 9, 25, 41]);

    for (let levelId = 1; levelId <= 3; levelId += 1) {
      const stages = createPuzzleStages(levelId);
      expect(stages).toHaveLength(4);
      expect(stages.map(({ columns, rows }) => [columns, rows])).toEqual(expectedSizes);
      expect(stages.map((stage) => stage.solutionPath.length)).toEqual(expectedCapacities);
      expect(puzzleStageTotal(stages)).toBe(PUZZLE_TOTAL);
      expect(puzzleTotalForLevel(levelId)).toBe(PUZZLE_TOTAL);
    }
  });

  it('keeps the two later puzzle levels unchanged', () => {
    for (let levelId = 4; levelId <= PUZZLE_LEVEL_COUNT; levelId += 1) {
      const stages = createPuzzleStages(levelId);
      expect(puzzleStageDefinitions(levelId).map(({ numberOffset }) => numberOffset)).toEqual([0, 9, 25, 50]);
      expect(stages.map((stage) => stage.solutionPath.length)).toEqual([9, 16, 25, 25]);
      expect(puzzleTotalForLevel(levelId)).toBe(75);
    }
  });

  it('keeps every stage path simple, connected, and covering the full board', () => {
    for (let levelId = 1; levelId <= PUZZLE_LEVEL_COUNT; levelId += 1) {
      createPuzzleStages(levelId).forEach((stage) => {
        const pathKeys = stage.solutionPath.map(cellKey);
        expect(new Set(pathKeys).size).toBe(stage.columns * stage.rows);
        expect(new Set(stage.activeCells.map(cellKey))).toEqual(new Set(pathKeys));
        expect(stage.solutionPath.every((cell, index) => (
          index === 0 || areNeighborCells(stage.solutionPath[index - 1], cell, stage.boardShape)
        ))).toBe(true);
      });
    }
  });

  it('uses a distinct four-stage path set for each level', () => {
    const signatures = Array.from({ length: PUZZLE_LEVEL_COUNT }, (_, index) => (
      createPuzzleStages(index + 1)
        .map((stage) => stage.solutionPath.map(cellKey).join('|'))
        .join('::')
    ));
    expect(new Set(signatures).size).toBe(PUZZLE_LEVEL_COUNT);
  });

  it('maps the four puzzle stages to matching artwork quadrants', () => {
    const artworkSizes = [
      [10, 6],
      [12, 8],
      [15, 10],
    ] as const;

    artworkSizes.forEach(([artworkColumns, artworkRows]) => {
      createPuzzleStages(1).forEach((stage, stageIndex) => {
        stage.solutionPath.forEach((cell) => {
          const slot = puzzleArtworkSlotForStageCell(
            stageIndex,
            cell,
            stage.columns,
            stage.rows,
            artworkColumns,
            artworkRows,
          );
          const artworkColumn = slot % artworkColumns;
          const artworkRow = Math.floor(slot / artworkColumns);
          const quadrantColumn = (artworkColumn + 0.5) / artworkColumns >= 0.5 ? 1 : 0;
          const quadrantRow = (artworkRow + 0.5) / artworkRows >= 0.5 ? 1 : 0;
          expect(quadrantRow * 2 + quadrantColumn).toBe(stageIndex);
        });
      });
    });
  });
});
