import { describe, expect, it } from 'vitest';
import { cellKey, type Cell } from './types';
import { choosePaintBucketReveal, chooseWatercolorReveal } from './powerUps';

const squarePath: Cell[] = Array.from({ length: 16 }, (_, index) => ({
  x: index % 4,
  y: Math.floor(index / 4),
}));

describe('power-up reveal selection', () => {
  it('selects the smallest concealed number for the watercolor brush', () => {
    const concealed = new Set([cellKey(squarePath[7]), cellKey(squarePath[2])]);

    expect(chooseWatercolorReveal(squarePath, concealed)).toEqual(squarePath[2]);
    expect(chooseWatercolorReveal(squarePath, new Set())).toBeUndefined();
  });

  it('automatically chooses the 3 by 3 area with the most concealed cells', () => {
    const concealed = new Set(squarePath.map(cellKey));
    concealed.delete('1,1');

    const selection = choosePaintBucketReveal(squarePath, concealed);

    expect(selection?.center).toEqual({ x: 1, y: 1 });
    expect(selection?.cells.map(cellKey)).toEqual([
      '0,0', '1,0', '2,0',
      '0,1', '2,1',
      '0,2', '1,2', '2,2',
    ]);
  });

  it('keeps the earliest path center when maximum 3 by 3 counts tie', () => {
    const concealed = new Set([
      '0,0', '1,0',
      '0,1', '1,1',
    ]);

    const selection = choosePaintBucketReveal(squarePath, concealed);

    expect(selection?.center).toEqual({ x: 0, y: 0 });
    expect(selection?.cells.map(cellKey)).toEqual([
      '0,0', '1,0', '0,1', '1,1',
    ]);
  });

  it('returns no paint-bucket selection when nothing is concealed', () => {
    expect(choosePaintBucketReveal(squarePath, new Set())).toBeUndefined();
  });
});
