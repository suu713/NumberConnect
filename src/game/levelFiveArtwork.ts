export const LEVEL_FIVE_ARTWORK_COLUMNS = 12;
export const LEVEL_FIVE_ARTWORK_ROWS = 8;
export const LEVEL_FIVE_ARTWORK_TILE_COUNT = (
  LEVEL_FIVE_ARTWORK_COLUMNS * LEVEL_FIVE_ARTWORK_ROWS
);
export const LEVEL_FIVE_ARTWORK_STAGE_COUNT = 3;

// Representative colors sampled from public/level-five-apple-harvest.png on a 12 × 8 grid.
export const LEVEL_FIVE_ARTWORK_COLORS: readonly number[] = [
  0x233f05, 0x3d3603, 0x424904, 0x506105, 0x754805, 0x7f630a,
  0x7c7211, 0x775d0b, 0xac8f1a, 0xa8a032, 0xa19b35, 0x6a6b10,
  0x294205, 0x423104, 0x7d4708, 0x414a06, 0x5b4e06, 0x74780c,
  0x728129, 0x858326, 0xb3a233, 0x9a9237, 0x83892a, 0x5c5116,
  0x2a3206, 0x394507, 0x514606, 0x3f4c0e, 0x5e5c13, 0x687521,
  0x867b22, 0x95902a, 0xab923e, 0x71782b, 0x4d591f, 0x3b4716,
  0x3e3e09, 0x354c0a, 0x66460e, 0x3a4610, 0x635d16, 0x988821,
  0xb48116, 0xcc9e23, 0xca9b3b, 0x6f7224, 0x616d19, 0x475c12,
  0x3a4207, 0x5b5f0c, 0x615d1e, 0x706f16, 0x696d0e, 0x67691a,
  0xb3791c, 0xc78a39, 0xc06812, 0x736819, 0x364e13, 0x344f10,
  0x535a0a, 0x7d6715, 0x756d13, 0x7b780b, 0x8f5a0c, 0x957d12,
  0xa57f2b, 0x825826, 0xa2540f, 0x726215, 0x4b5a17, 0x2b4313,
  0x56570b, 0x84721a, 0x7a6309, 0x5b5707, 0x863507, 0x85500e,
  0x685223, 0x4c4325, 0x8d5f18, 0x6b6417, 0x4d5f0c, 0x223f0f,
  0x2f4307, 0x5f6004, 0x6c6b05, 0x826b0f, 0x9c6f16, 0xa97018,
  0xb37e1e, 0xa67f1a, 0x716d0c, 0x3c4d0f, 0x213909, 0x142d07,
];

const clampInteger = (value: number, minimum: number, maximum: number): number => (
  Math.max(minimum, Math.min(maximum, Math.floor(value)))
);

/** Maps the three copied stages to the left, middle, and right thirds of the artwork. */
export const levelFiveArtworkSlotForStageCell = (
  stageIndex: number,
  cell: { x: number; y: number },
  columns: number,
  rows: number,
): number => {
  const third = clampInteger(stageIndex, 0, LEVEL_FIVE_ARTWORK_STAGE_COUNT - 1);
  const safeColumns = Math.max(1, Math.floor(columns));
  const safeRows = Math.max(1, Math.floor(rows));
  const normalizedX = (clampInteger(cell.x, 0, safeColumns - 1) + 0.5) / safeColumns;
  const normalizedY = (clampInteger(cell.y, 0, safeRows - 1) + 0.5) / safeRows;
  const artworkX = (third + normalizedX) / LEVEL_FIVE_ARTWORK_STAGE_COUNT;
  const artworkColumn = Math.min(
    LEVEL_FIVE_ARTWORK_COLUMNS - 1,
    Math.floor(artworkX * LEVEL_FIVE_ARTWORK_COLUMNS),
  );
  const artworkRow = Math.min(
    LEVEL_FIVE_ARTWORK_ROWS - 1,
    Math.floor(normalizedY * LEVEL_FIVE_ARTWORK_ROWS),
  );
  return artworkRow * LEVEL_FIVE_ARTWORK_COLUMNS + artworkColumn;
};

export const levelFiveArtworkColorForStageCell = (
  stageIndex: number,
  cell: { x: number; y: number },
  columns: number,
  rows: number,
): number => {
  const slot = levelFiveArtworkSlotForStageCell(stageIndex, cell, columns, rows);
  return LEVEL_FIVE_ARTWORK_COLORS[slot] ?? LEVEL_FIVE_ARTWORK_COLORS[0] ?? 0x6b7c18;
};

export const levelFiveArtworkThirdForSlot = (slot: number): number => {
  const normalizedSlot = clampInteger(slot, 0, LEVEL_FIVE_ARTWORK_TILE_COUNT - 1);
  const column = normalizedSlot % LEVEL_FIVE_ARTWORK_COLUMNS;
  return Math.min(
    LEVEL_FIVE_ARTWORK_STAGE_COUNT - 1,
    Math.floor(column / (LEVEL_FIVE_ARTWORK_COLUMNS / LEVEL_FIVE_ARTWORK_STAGE_COUNT)),
  );
};

export const levelFiveArtworkCssColor = (color: number): string => (
  `#${(color & 0xffffff).toString(16).padStart(6, '0')}`
);
