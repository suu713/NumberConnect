export const LEVEL_EIGHT_ARTWORK_COLUMNS = 12;
export const LEVEL_EIGHT_ARTWORK_ROWS = 12;
export const LEVEL_EIGHT_ARTWORK_TILE_COUNT = (
  LEVEL_EIGHT_ARTWORK_COLUMNS * LEVEL_EIGHT_ARTWORK_ROWS
);
export const LEVEL_EIGHT_ARTWORK_STAGE_COUNT = 3;

// Representative colors sampled from public/level-eight-tropical-garden.png on a 12 × 12 grid.
export const LEVEL_EIGHT_ARTWORK_COLORS: readonly number[] = [
  0x3c8978, 0x619357, 0x629a6a, 0x66a184, 0x67b3cd, 0x65abaa,
  0x6fa075, 0x629567, 0x689f7c, 0x6a8c41, 0x3d8265, 0x7bb2c3,
  0x3b7f53, 0x869a38, 0x4f9170, 0x8db297, 0x94af98, 0x5b8f62,
  0xa18a61, 0x9b7646, 0x477448, 0x939b31, 0x87a15c, 0x59977b,
  0x668a41, 0x718c3a, 0x658e44, 0x5c976e, 0x688f56, 0xd68b4c,
  0xd77b37, 0xcb7137, 0x9f6434, 0x838e29, 0x849336, 0x3a7d52,
  0x4c793e, 0x97a03d, 0x75842d, 0x33774a, 0x4e8446, 0x4c8347,
  0x748f63, 0x838759, 0x3c6941, 0x91922a, 0x5f843a, 0x558749,
  0x507a3a, 0x7f8d2e, 0x4e7832, 0x3d723b, 0x5c803e, 0x6c8846,
  0x8e9c5f, 0xaa9059, 0x4c6739, 0x7e8a25, 0x60873c, 0x327140,
  0x5d6631, 0x816e26, 0x978a3d, 0x96a146, 0xd9c17b, 0xc1b35f,
  0x8c964d, 0xa3a554, 0x818a4c, 0x92805b, 0x9f7432, 0x817431,
  0x696c4e, 0x9b6e4b, 0x968e3b, 0xcba964, 0xdfc080, 0xc7b46d,
  0xbbb066, 0xada362, 0x94925a, 0x97885b, 0x868934, 0x697c34,
  0x8c6a46, 0x8a7051, 0xad9840, 0xdcaa74, 0xdfc089, 0xd6c086,
  0xd1a764, 0xb6964e, 0x88924c, 0x77803a, 0x517b34, 0x466c2d,
  0x57782f, 0x756935, 0x8e8d47, 0xb09664, 0xcdab78, 0xe2c282,
  0x8d875b, 0xb9a26d, 0xa79643, 0xae7b34, 0x7d5723, 0x7c6527,
  0x40713f, 0x4d8c66, 0x3f8961, 0x5b9366, 0xbdb577, 0xecce90,
  0xe9cc8e, 0xc2ac5c, 0xa08435, 0x957b2c, 0x906d36, 0x688233,
  0x317357, 0x35795b, 0x347e5e, 0x408360, 0x59874e, 0xb1a253,
  0xeac67f, 0xbdb069, 0x648334, 0x5b8239, 0x6e8543, 0x6d9040,
  0x1e593f, 0x356c53, 0x366d54, 0x196453, 0x537952, 0xa99660,
  0xdab772, 0xd7b66f, 0x958f56, 0x748841, 0x4e7e3c, 0x47753a,
];

const clampInteger = (value: number, minimum: number, maximum: number): number => (
  Math.max(minimum, Math.min(maximum, Math.floor(value)))
);

/** Maps the copied three stages to the artwork's left, middle, and right thirds. */
export const levelEightArtworkSlotForStageCell = (
  stageIndex: number,
  cell: { x: number; y: number },
  columns: number,
  rows: number,
): number => {
  const third = clampInteger(stageIndex, 0, LEVEL_EIGHT_ARTWORK_STAGE_COUNT - 1);
  const safeColumns = Math.max(1, Math.floor(columns));
  const safeRows = Math.max(1, Math.floor(rows));
  const normalizedX = (clampInteger(cell.x, 0, safeColumns - 1) + 0.5) / safeColumns;
  const normalizedY = (clampInteger(cell.y, 0, safeRows - 1) + 0.5) / safeRows;
  const artworkX = (third + normalizedX) / LEVEL_EIGHT_ARTWORK_STAGE_COUNT;
  const artworkColumn = Math.min(
    LEVEL_EIGHT_ARTWORK_COLUMNS - 1,
    Math.floor(artworkX * LEVEL_EIGHT_ARTWORK_COLUMNS),
  );
  const artworkRow = Math.min(
    LEVEL_EIGHT_ARTWORK_ROWS - 1,
    Math.floor(normalizedY * LEVEL_EIGHT_ARTWORK_ROWS),
  );
  return artworkRow * LEVEL_EIGHT_ARTWORK_COLUMNS + artworkColumn;
};

export const levelEightArtworkColorForStageCell = (
  stageIndex: number,
  cell: { x: number; y: number },
  columns: number,
  rows: number,
): number => {
  const slot = levelEightArtworkSlotForStageCell(stageIndex, cell, columns, rows);
  return LEVEL_EIGHT_ARTWORK_COLORS[slot] ?? LEVEL_EIGHT_ARTWORK_COLORS[0] ?? 0x4f8f45;
};

export const levelEightArtworkThirdForSlot = (slot: number): number => {
  const normalizedSlot = clampInteger(slot, 0, LEVEL_EIGHT_ARTWORK_TILE_COUNT - 1);
  const column = normalizedSlot % LEVEL_EIGHT_ARTWORK_COLUMNS;
  return Math.min(
    LEVEL_EIGHT_ARTWORK_STAGE_COUNT - 1,
    Math.floor(column / (LEVEL_EIGHT_ARTWORK_COLUMNS / LEVEL_EIGHT_ARTWORK_STAGE_COUNT)),
  );
};

export const levelEightArtworkCssColor = (color: number): string => (
  `#${(color & 0xffffff).toString(16).padStart(6, '0')}`
);
