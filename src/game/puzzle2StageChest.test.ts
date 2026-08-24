import { describe, expect, it } from 'vitest';
import { puzzle2StageChestProgressForLevel } from './puzzle2StageChest';

describe('puzzle 2 stage chest progress', () => {
  it('advances once per campaign level toward the five-level chest', () => {
    expect(puzzle2StageChestProgressForLevel(1)).toEqual({
      completed: 1,
      target: 5,
      remaining: 4,
      unlocked: false,
    });
    expect(puzzle2StageChestProgressForLevel(4)).toEqual({
      completed: 4,
      target: 5,
      remaining: 1,
      unlocked: false,
    });
  });

  it('caps the final level at an unlocked chest', () => {
    expect(puzzle2StageChestProgressForLevel(5)).toEqual({
      completed: 5,
      target: 5,
      remaining: 0,
      unlocked: true,
    });
    expect(puzzle2StageChestProgressForLevel(99)).toEqual(
      puzzle2StageChestProgressForLevel(5),
    );
    expect(puzzle2StageChestProgressForLevel(6)).toEqual(
      puzzle2StageChestProgressForLevel(5),
    );
  });
});
