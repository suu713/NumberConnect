import { describe, expect, it } from 'vitest';
import { artworkStageRegion } from './artworkStageRegion';

describe('artwork stage image regions', () => {
  it('maps two-stage drawings to left and right halves', () => {
    expect(artworkStageRegion(2, 0)).toEqual({
      columns: 2,
      rows: 1,
      column: 0,
      row: 0,
    });
    expect(artworkStageRegion(2, 1)).toEqual({
      columns: 2,
      rows: 1,
      column: 1,
      row: 0,
    });
  });

  it('maps three-stage drawings to horizontal thirds', () => {
    expect(artworkStageRegion(3, 1)).toEqual({
      columns: 3,
      rows: 1,
      column: 1,
      row: 0,
    });
  });

  it('maps four-stage drawings and puzzles to quadrants', () => {
    expect([0, 1, 2, 3].map((index) => artworkStageRegion(4, index))).toEqual([
      { columns: 2, rows: 2, column: 0, row: 0 },
      { columns: 2, rows: 2, column: 1, row: 0 },
      { columns: 2, rows: 2, column: 0, row: 1 },
      { columns: 2, rows: 2, column: 1, row: 1 },
    ]);
  });

  it('clamps malformed counts and indexes', () => {
    expect(artworkStageRegion(0, 8)).toEqual({
      columns: 1,
      rows: 1,
      column: 0,
      row: 0,
    });
    expect(artworkStageRegion(4, 99)).toEqual({
      columns: 2,
      rows: 2,
      column: 1,
      row: 1,
    });
  });
});
