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

  it('reveals concealed cells in the selected 3 by 3 area', () => {
    const concealed = new Set(squarePath.map(cellKey));
    concealed.delete('1,1');

    const selection = choosePaintBucketReveal(squarePath, concealed, { x: 1, y: 1 });

    expect(selection?.center).toEqual({ x: 1, y: 1 });
    expect(selection?.cells.map(cellKey)).toEqual([
      '0,0', '1,0', '2,0',
      '0,1', '2,1',
      '0,2', '1,2', '2,2',
    ]);
  });

  it('uses the player-selected center instead of choosing the fullest area', () => {
    const concealed = new Set([
      '0,0', '1,0',
      '0,1', '1,1',
      '3,3',
    ]);

    const selection = choosePaintBucketReveal(squarePath, concealed, { x: 3, y: 3 });

    expect(selection?.center).toEqual({ x: 3, y: 3 });
    expect(selection?.cells.map(cellKey)).toEqual(['3,3']);
  });

  it('returns no paint-bucket selection for an empty area or invalid center', () => {
    expect(choosePaintBucketReveal(squarePath, new Set(), { x: 1, y: 1 })).toBeUndefined();
    expect(choosePaintBucketReveal(squarePath, new Set(['0,0']), { x: 8, y: 8 })).toBeUndefined();
  });
});
