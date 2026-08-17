export interface ArtworkStageRegion {
  columns: number;
  rows: number;
  column: number;
  row: number;
}

const clampInteger = (value: number, minimum: number, maximum: number): number => (
  Math.max(minimum, Math.min(maximum, Math.floor(value)))
);

/**
 * Describes which slice of the finished square artwork belongs to a stage.
 * Two- and three-stage drawings fill horizontal slices; four-stage drawings
 * and puzzle runs fill quadrants in reading order.
 */
export const artworkStageRegion = (
  stageCountValue: number,
  stageIndexValue: number,
): ArtworkStageRegion => {
  const stageCount = clampInteger(stageCountValue, 1, 4);
  const stageIndex = clampInteger(stageIndexValue, 0, stageCount - 1);

  if (stageCount <= 3) {
    return {
      columns: stageCount,
      rows: 1,
      column: stageIndex,
      row: 0,
    };
  }

  return {
    columns: 2,
    rows: 2,
    column: stageIndex % 2,
    row: Math.floor(stageIndex / 2),
  };
};
