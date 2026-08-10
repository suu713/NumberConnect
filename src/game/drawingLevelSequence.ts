import {
  LEVEL_ONE_ONE_LABEL,
  LEVEL_ONE_ONE_LEVEL_ID,
} from './levelOneOneStages';

export const REORDERED_DRAWING_LEVEL_IDS = [4, 5, 6, 7, 8, 1, 2, 3] as const;

const displayNumberByLevelId = new Map<number, number>(
  REORDERED_DRAWING_LEVEL_IDS.map((levelId, index) => [levelId, index + 1]),
);

export const drawingLevelDisplayNumber = (levelId: number): number => (
  displayNumberByLevelId.get(levelId) ?? levelId
);

export const drawingLevelLabel = (levelId: number): string => (
  levelId === LEVEL_ONE_ONE_LEVEL_ID
    ? LEVEL_ONE_ONE_LABEL
    : String(drawingLevelDisplayNumber(levelId))
);

export const orderDrawingLevels = <T extends { levelId: number }>(
  levels: readonly T[],
): T[] => levels
  .map((level, originalIndex) => ({ level, originalIndex }))
  .sort((left, right) => {
    const leftRank = displayNumberByLevelId.get(left.level.levelId);
    const rightRank = displayNumberByLevelId.get(right.level.levelId);
    if (leftRank !== undefined && rightRank !== undefined) return leftRank - rightRank;
    if (leftRank !== undefined) return -1;
    if (rightRank !== undefined) return 1;
    return left.originalIndex - right.originalIndex;
  })
  .map(({ level }) => level);
