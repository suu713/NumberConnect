import { describe, expect, it } from 'vitest';
import { cellKey } from './types';
import {
  createLevelOneOneStages,
  LEVEL_ONE_ONE_FOLLOWUP_HINT_DELAY_MS,
  LEVEL_ONE_ONE_FOLLOWUP_HINT_END_INDEX,
  LEVEL_ONE_ONE_FOLLOWUP_HINT_START_INDEX,
  LEVEL_ONE_ONE_LEVEL,
  LEVEL_ONE_ONE_PALETTE_CELL_INDEX,
  LEVEL_ONE_ONE_PALETTE_STAGE_INDEX,
  LEVEL_ONE_ONE_RABBIT_CELL_INDEX,
  LEVEL_ONE_ONE_STAGE_DEFINITIONS,
  LEVEL_ONE_ONE_TOTAL,
  LEVEL_ONE_ONE_TUTORIAL_CYCLE_MS,
  LEVEL_ONE_ONE_TUTORIAL_END_INDEX,
  LEVEL_ONE_ONE_TUTORIAL_START_INDEX,
  LEVEL_ONE_ONE_TUTORIAL_TRANSITION_MS,
} from './levelOneOneStages';

describe('level 1-1 stages', () => {
  it('starts with a visible straight 1-4 board', () => {
    const [first] = createLevelOneOneStages(LEVEL_ONE_ONE_LEVEL);

    expect(first.columns).toBe(4);
    expect(first.rows).toBe(1);
    expect(first.solutionPath).toEqual(
      Array.from({ length: 4 }, (_, x) => ({ x, y: 0 })),
    );
    expect(first.hiddenCells).toEqual([]);
    expect(LEVEL_ONE_ONE_TUTORIAL_START_INDEX).toBe(0);
    expect(LEVEL_ONE_ONE_TUTORIAL_END_INDEX).toBe(3);
    expect(LEVEL_ONE_ONE_TUTORIAL_CYCLE_MS).toBe(2200);
    expect(LEVEL_ONE_ONE_TUTORIAL_TRANSITION_MS).toBe(400);
    expect(LEVEL_ONE_ONE_FOLLOWUP_HINT_START_INDEX).toBe(2);
    expect(LEVEL_ONE_ONE_FOLLOWUP_HINT_END_INDEX).toBe(3);
    expect(LEVEL_ONE_ONE_FOLLOWUP_HINT_DELAY_MS).toBe(2000);
  });

  it('uses a top-row 1-3 snake with 2, 4, and 6 hidden, a palette on 5, and a visible rabbit cell on 7', () => {
    const [, second] = createLevelOneOneStages(LEVEL_ONE_ONE_LEVEL);
    const hidden = new Set(second.hiddenCells?.map(cellKey));

    expect(second.solutionPath).toEqual([
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 2, y: 1 },
      { x: 1, y: 1 },
      { x: 0, y: 1 },
      { x: 0, y: 2 },
      { x: 1, y: 2 },
      { x: 2, y: 2 },
    ]);
    expect(second.solutionPath.every((cell, index, path) => {
      if (index === 0) return true;
      const previous = path[index - 1];
      return Math.abs(previous.x - cell.x) + Math.abs(previous.y - cell.y) === 1;
    })).toBe(true);
    expect([2, 4, 6].map((number) => hidden.has(cellKey(second.solutionPath[number - 1])))).toEqual([
      true,
      true,
      true,
    ]);
    expect(hidden.has(cellKey(second.solutionPath[0]))).toBe(false);
    expect(hidden.has(cellKey(second.solutionPath[2]))).toBe(false);
    expect(hidden.has(cellKey(second.solutionPath[4]))).toBe(false);
    expect(hidden.has(cellKey(second.solutionPath[6]))).toBe(false);
    expect(hidden.has(cellKey(second.solutionPath[8]))).toBe(false);
    expect(hidden.has(cellKey(second.solutionPath[LEVEL_ONE_ONE_PALETTE_CELL_INDEX]))).toBe(false);
    expect(hidden.has(cellKey(second.solutionPath[LEVEL_ONE_ONE_RABBIT_CELL_INDEX]))).toBe(false);
    expect(LEVEL_ONE_ONE_RABBIT_CELL_INDEX).toBe(6);
    expect(LEVEL_ONE_ONE_PALETTE_STAGE_INDEX).toBe(1);
    expect(LEVEL_ONE_ONE_PALETTE_CELL_INDEX).toBe(4);
    expect(LEVEL_ONE_ONE_STAGE_DEFINITIONS[1].numberOffset).toBe(0);
    expect(LEVEL_ONE_ONE_STAGE_DEFINITIONS[1].progressOffset).toBe(4);
    expect(LEVEL_ONE_ONE_TOTAL).toBe(13);
  });
});
