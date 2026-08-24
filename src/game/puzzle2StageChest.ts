export const PUZZLE2_STAGE_CHEST_TARGET = 5;

export interface Puzzle2StageChestProgress {
  completed: number;
  target: number;
  remaining: number;
  unlocked: boolean;
}

export const puzzle2StageChestProgressForLevel = (
  levelIdValue: number,
): Puzzle2StageChestProgress => {
  const normalizedLevelId = Number.isFinite(levelIdValue)
    ? Math.floor(levelIdValue)
    : 0;
  const completed = Math.max(0, Math.min(PUZZLE2_STAGE_CHEST_TARGET, normalizedLevelId));
  const remaining = PUZZLE2_STAGE_CHEST_TARGET - completed;
  return {
    completed,
    target: PUZZLE2_STAGE_CHEST_TARGET,
    remaining,
    unlocked: remaining === 0,
  };
};
