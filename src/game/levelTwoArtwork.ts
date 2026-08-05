export const LEVEL_TWO_ARTWORK_COLUMNS = 12;
export const LEVEL_TWO_ARTWORK_ROWS = 8;
export const LEVEL_TWO_ARTWORK_TILE_COUNT = LEVEL_TWO_ARTWORK_COLUMNS * LEVEL_TWO_ARTWORK_ROWS;
export const LEVEL_TWO_ARTWORK_STAGE_COUNT = 3;

// Representative colors sampled from public/level-two-blue-landscape.png on a 12 x 8 grid.
export const LEVEL_TWO_ARTWORK_COLORS: readonly number[] = [
  0x102c9b, 0x1c3fb7, 0x3157ca, 0x2343b8, 0x1f42b8, 0x1535ad,
  0x1a40bb, 0x2249c6, 0x1437b0, 0x1432a4, 0x15309c, 0x16319c,
  0x1a3891, 0x2b56cb, 0x1837a7, 0x3f5fc8, 0x436fde, 0x3a6cdf,
  0x4687ee, 0x3c7ceb, 0x3e70df, 0x4a74de, 0x466fdc, 0x2a52c8,
  0x0e1f56, 0x173385, 0x2246af, 0x3158c1, 0x4b73dc, 0x4874e4,
  0x5690f2, 0x6a9ef5, 0x5b85ea, 0x315ad2, 0x2d57cd, 0x1c3da2,
  0x122155, 0x274592, 0x19327c, 0x0e2464, 0x234ab3, 0x204bb9,
  0x3162ce, 0x2e5bc7, 0x3561cd, 0x214ab4, 0x1b419f, 0x0f2c79,
  0x0e2461, 0x16367c, 0x3067c0, 0x13398a, 0x114299, 0x1355c4,
  0x1b62cf, 0x2369d6, 0x337adf, 0x164197, 0x1a3988, 0x152c6a,
  0x09418a, 0x1265b7, 0x0971b6, 0x0c65b0, 0x2a82de, 0x2d89e6,
  0x4fb1f3, 0x4faef4, 0x3a8fea, 0x2068c3, 0x163e8f, 0x1a3187,
  0x0c2966, 0x25418c, 0x1e4fb0, 0x216cc3, 0x1c74c9, 0x1372c6,
  0x339de0, 0x1881d2, 0x1e53a8, 0x1b3781, 0x1d3d91, 0x111d73,
  0x0a1b4a, 0x0c215e, 0x102268, 0x172e79, 0x1b3077, 0x1c3a86,
  0x1b4492, 0x1e3b86, 0x183281, 0x102f72, 0x092567, 0x05174f,
];

const clampInteger = (value: number, minimum: number, maximum: number): number => (
  Math.max(minimum, Math.min(maximum, Math.floor(value)))
);

/** Maps the three stages to the left, middle, and right thirds of the artwork. */
export const levelTwoArtworkSlotForStageCell = (
  stageIndex: number,
  cell: { x: number; y: number },
  columns: number,
  rows: number,
): number => {
  const third = clampInteger(stageIndex, 0, LEVEL_TWO_ARTWORK_STAGE_COUNT - 1);
  const safeColumns = Math.max(1, Math.floor(columns));
  const safeRows = Math.max(1, Math.floor(rows));
  const normalizedX = (clampInteger(cell.x, 0, safeColumns - 1) + 0.5) / safeColumns;
  const normalizedY = (clampInteger(cell.y, 0, safeRows - 1) + 0.5) / safeRows;
  const artworkX = (third + normalizedX) / LEVEL_TWO_ARTWORK_STAGE_COUNT;
  const artworkColumn = Math.min(
    LEVEL_TWO_ARTWORK_COLUMNS - 1,
    Math.floor(artworkX * LEVEL_TWO_ARTWORK_COLUMNS),
  );
  const artworkRow = Math.min(
    LEVEL_TWO_ARTWORK_ROWS - 1,
    Math.floor(normalizedY * LEVEL_TWO_ARTWORK_ROWS),
  );
  return artworkRow * LEVEL_TWO_ARTWORK_COLUMNS + artworkColumn;
};

export const levelTwoArtworkColorForStageCell = (
  stageIndex: number,
  cell: { x: number; y: number },
  columns: number,
  rows: number,
): number => {
  const slot = levelTwoArtworkSlotForStageCell(stageIndex, cell, columns, rows);
  return LEVEL_TWO_ARTWORK_COLORS[slot] ?? LEVEL_TWO_ARTWORK_COLORS[0] ?? 0x276fcb;
};

export const levelTwoArtworkThirdForSlot = (slot: number): number => {
  const normalizedSlot = clampInteger(slot, 0, LEVEL_TWO_ARTWORK_TILE_COUNT - 1);
  const column = normalizedSlot % LEVEL_TWO_ARTWORK_COLUMNS;
  return Math.min(
    LEVEL_TWO_ARTWORK_STAGE_COUNT - 1,
    Math.floor(column / (LEVEL_TWO_ARTWORK_COLUMNS / LEVEL_TWO_ARTWORK_STAGE_COUNT)),
  );
};

export const levelTwoArtworkCssColor = (color: number): string => (
  `#${(color & 0xffffff).toString(16).padStart(6, '0')}`
);
