import { cellKey, type Cell } from './types';

export type PowerUpId = 'watercolor-brush' | 'paint-bucket';

export const chooseWatercolorReveal = (
  solutionPath: ReadonlyArray<Cell>,
  concealedCellKeys: ReadonlySet<string>,
): Cell | undefined => {
  const cell = solutionPath.find((candidate) => (
    concealedCellKeys.has(cellKey(candidate))
  ));
  return cell ? { ...cell } : undefined;
};

export interface PaintBucketRevealSelection {
  center: Cell;
  cells: Cell[];
}

export const choosePaintBucketReveal = (
  solutionPath: ReadonlyArray<Cell>,
  concealedCellKeys: ReadonlySet<string>,
): PaintBucketRevealSelection | undefined => {
  let best: PaintBucketRevealSelection | undefined;
  solutionPath.forEach((center) => {
    const cells = solutionPath
      .filter((cell) => (
        concealedCellKeys.has(cellKey(cell))
        && Math.abs(cell.x - center.x) <= 1
        && Math.abs(cell.y - center.y) <= 1
      ))
      .map((cell) => ({ ...cell }));
    if (cells.length === 0 || (best && cells.length <= best.cells.length)) return;
    best = { center: { ...center }, cells };
  });
  return best;
};
