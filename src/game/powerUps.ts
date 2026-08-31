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
  selectedCenter: Cell,
): PaintBucketRevealSelection | undefined => {
  const center = solutionPath.find((cell) => cellKey(cell) === cellKey(selectedCenter));
  if (!center) return undefined;

  const cells = solutionPath
    .filter((cell) => (
      concealedCellKeys.has(cellKey(cell))
      && Math.abs(cell.x - center.x) <= 1
      && Math.abs(cell.y - center.y) <= 1
    ))
    .map((cell) => ({ ...cell }));
  return cells.length > 0 ? { center: { ...center }, cells } : undefined;
};
