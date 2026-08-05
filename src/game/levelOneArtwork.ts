export const LEVEL_ONE_ARTWORK_COLUMNS = 10;
export const LEVEL_ONE_ARTWORK_ROWS = 6;
export const LEVEL_ONE_ARTWORK_TILE_COUNT = LEVEL_ONE_ARTWORK_COLUMNS * LEVEL_ONE_ARTWORK_ROWS;
export const LEVEL_ONE_ARTWORK_STAGE_COUNT = 2;

// Representative colors sampled from public/level-one-pink-landscape.png on a 10 x 6 grid.
export const LEVEL_ONE_ARTWORK_COLORS: readonly number[] = [
  0xa2408a, 0xac3f83, 0xba4784, 0xd86398, 0xd37ab5,
  0xc576ba, 0xc371bb, 0xd076ba, 0xb36bbc, 0xa968bc,
  0xa53c7f, 0xb54579, 0xe16a8a, 0xf89c9f, 0xf796a5,
  0xf795a5, 0xea7eaf, 0xe77fb1, 0xdd6eac, 0xa848a4,
  0x96408b, 0xc16392, 0xf097a5, 0xf9b5b0, 0xea8bac,
  0xd272b2, 0xaa5cb9, 0xb265b9, 0xb44aa0, 0x7b328c,
  0x6d3379, 0x944896, 0xb4609c, 0xe58cb5, 0xdb76b8,
  0xbc66bf, 0x9757b7, 0x8948a1, 0x97469a, 0x6f3287,
  0x583489, 0x753689, 0xa44a9a, 0xad4a8a, 0xb4559a,
  0xb85099, 0xab4e9d, 0xa04ba3, 0x9f4096, 0x753185,
  0x3f256e, 0x502a79, 0x4d2771, 0x753676, 0xcc6a8b,
  0x96467f, 0x5e2e73, 0x5c2769, 0x572769, 0x502c7e,
];

const clampInteger = (value: number, minimum: number, maximum: number): number => (
  Math.max(minimum, Math.min(maximum, Math.floor(value)))
);

/** Maps stage one to the artwork's left half and stage two to its right half. */
export const levelOneArtworkSlotForStageCell = (
  stageIndex: number,
  cell: { x: number; y: number },
  columns: number,
  rows: number,
): number => {
  const half = clampInteger(stageIndex, 0, LEVEL_ONE_ARTWORK_STAGE_COUNT - 1);
  const safeColumns = Math.max(1, Math.floor(columns));
  const safeRows = Math.max(1, Math.floor(rows));
  const normalizedX = (clampInteger(cell.x, 0, safeColumns - 1) + 0.5) / safeColumns;
  const normalizedY = (clampInteger(cell.y, 0, safeRows - 1) + 0.5) / safeRows;
  const artworkX = (half + normalizedX) * 0.5;
  const artworkColumn = Math.min(
    LEVEL_ONE_ARTWORK_COLUMNS - 1,
    Math.floor(artworkX * LEVEL_ONE_ARTWORK_COLUMNS),
  );
  const artworkRow = Math.min(
    LEVEL_ONE_ARTWORK_ROWS - 1,
    Math.floor(normalizedY * LEVEL_ONE_ARTWORK_ROWS),
  );
  return artworkRow * LEVEL_ONE_ARTWORK_COLUMNS + artworkColumn;
};

export const levelOneArtworkColorForStageCell = (
  stageIndex: number,
  cell: { x: number; y: number },
  columns: number,
  rows: number,
): number => {
  const slot = levelOneArtworkSlotForStageCell(stageIndex, cell, columns, rows);
  return LEVEL_ONE_ARTWORK_COLORS[slot] ?? LEVEL_ONE_ARTWORK_COLORS[0] ?? 0xa5489d;
};

export const levelOneArtworkHalfForSlot = (slot: number): number => {
  const normalizedSlot = clampInteger(slot, 0, LEVEL_ONE_ARTWORK_TILE_COUNT - 1);
  const column = normalizedSlot % LEVEL_ONE_ARTWORK_COLUMNS;
  return (column + 0.5) / LEVEL_ONE_ARTWORK_COLUMNS >= 0.5 ? 1 : 0;
};

export const levelOneArtworkCssColor = (color: number): string => (
  `#${(color & 0xffffff).toString(16).padStart(6, '0')}`
);
