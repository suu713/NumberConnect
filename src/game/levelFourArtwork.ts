export const LEVEL_FOUR_ARTWORK_COLUMNS = 10;
export const LEVEL_FOUR_ARTWORK_ROWS = 6;
export const LEVEL_FOUR_ARTWORK_TILE_COUNT = (
  LEVEL_FOUR_ARTWORK_COLUMNS * LEVEL_FOUR_ARTWORK_ROWS
);
export const LEVEL_FOUR_ARTWORK_STAGE_COUNT = 2;

// Representative colors sampled from public/level-four-forest-village.png on a 10 × 6 grid.
export const LEVEL_FOUR_ARTWORK_COLORS: readonly number[] = [
  0x3d6517, 0x6c8a17, 0xcdc723, 0xd5e6ed, 0x69c5ee,
  0x6ac4ee, 0x6dc8f0, 0x78cbf2, 0x6fc7f1, 0x6ec3ec,
  0x438252, 0x558d53, 0xa4b848, 0x86a346, 0xc9da94,
  0xc6e5ef, 0x764f35, 0xfcd3a3, 0xb9e8f7, 0xb8c45c,
  0xd19a4b, 0x59a089, 0x4a8056, 0x457151, 0xd0eaef,
  0x7d1f10, 0xa66a32, 0xb43319, 0xf86431, 0x669157,
  0x785f28, 0x4c753a, 0xf7dcbe, 0x537338, 0x6e9e67,
  0xb29f85, 0xd38b2e, 0xfde4ac, 0xfce5ad, 0x6ca077,
  0x5d7b20, 0x688524, 0x588e6b, 0xacab21, 0xc99a43,
  0x617410, 0x7a5a23, 0x9ea81a, 0x9d9234, 0x6b8424,
  0x657917, 0x959718, 0x95971c, 0xe4af57, 0xf1b752,
  0xb9b782, 0x8e9419, 0xcf901e, 0x566e1b, 0x34561c,
];

const clampInteger = (value: number, minimum: number, maximum: number): number => (
  Math.max(minimum, Math.min(maximum, Math.floor(value)))
);

/** Maps stage one to the artwork's left half and stage two to its right half. */
export const levelFourArtworkSlotForStageCell = (
  stageIndex: number,
  cell: { x: number; y: number },
  columns: number,
  rows: number,
): number => {
  const half = clampInteger(stageIndex, 0, LEVEL_FOUR_ARTWORK_STAGE_COUNT - 1);
  const safeColumns = Math.max(1, Math.floor(columns));
  const safeRows = Math.max(1, Math.floor(rows));
  const normalizedX = (clampInteger(cell.x, 0, safeColumns - 1) + 0.5) / safeColumns;
  const normalizedY = (clampInteger(cell.y, 0, safeRows - 1) + 0.5) / safeRows;
  const artworkX = (half + normalizedX) * 0.5;
  const artworkColumn = Math.min(
    LEVEL_FOUR_ARTWORK_COLUMNS - 1,
    Math.floor(artworkX * LEVEL_FOUR_ARTWORK_COLUMNS),
  );
  const artworkRow = Math.min(
    LEVEL_FOUR_ARTWORK_ROWS - 1,
    Math.floor(normalizedY * LEVEL_FOUR_ARTWORK_ROWS),
  );
  return artworkRow * LEVEL_FOUR_ARTWORK_COLUMNS + artworkColumn;
};

export const levelFourArtworkColorForStageCell = (
  stageIndex: number,
  cell: { x: number; y: number },
  columns: number,
  rows: number,
): number => {
  const slot = levelFourArtworkSlotForStageCell(stageIndex, cell, columns, rows);
  return LEVEL_FOUR_ARTWORK_COLORS[slot] ?? LEVEL_FOUR_ARTWORK_COLORS[0] ?? 0x4f8f45;
};

export const levelFourArtworkHalfForSlot = (slot: number): number => {
  const normalizedSlot = clampInteger(slot, 0, LEVEL_FOUR_ARTWORK_TILE_COUNT - 1);
  const column = normalizedSlot % LEVEL_FOUR_ARTWORK_COLUMNS;
  return (column + 0.5) / LEVEL_FOUR_ARTWORK_COLUMNS >= 0.5 ? 1 : 0;
};

export const levelFourArtworkCssColor = (color: number): string => (
  `#${(color & 0xffffff).toString(16).padStart(6, '0')}`
);
