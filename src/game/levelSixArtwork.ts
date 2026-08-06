export const LEVEL_SIX_ARTWORK_COLUMNS = 15;
export const LEVEL_SIX_ARTWORK_ROWS = 10;
export const LEVEL_SIX_ARTWORK_TILE_COUNT = (
  LEVEL_SIX_ARTWORK_COLUMNS * LEVEL_SIX_ARTWORK_ROWS
);
export const LEVEL_SIX_ARTWORK_STAGE_COUNT = 4;

// Representative colors sampled from public/level-six-lantern-pond.png on a 15 × 10 grid.
export const LEVEL_SIX_ARTWORK_COLORS: readonly number[] = [
  0x1a2526, 0x102932, 0x173a46, 0x2e586e, 0x22414b,
  0x223838, 0x1f3637, 0x1d3b3e, 0x1e3332, 0x353720,
  0x30281d, 0x3b2d1c, 0x34291b, 0x332f23, 0x262719,
  0x253227, 0x2a3b32, 0x41472c, 0x1a363a, 0x153d52,
  0x193743, 0x2e3e37, 0x384431, 0x454a2b, 0x4b481c,
  0x403d1f, 0x443920, 0x443318, 0x402c10, 0x291c10,
  0x1c2824, 0x1a2b26, 0x2a3927, 0x27352b, 0x1d3b45,
  0x204454, 0x24362f, 0x2b3625, 0x29321f, 0x282f1d,
  0x3a351e, 0xba7516, 0x9b5908, 0x372f14, 0x3d2b0c,
  0x101f20, 0x0a2029, 0x163034, 0x38423f, 0x705d48,
  0x746452, 0x154254, 0x203b3b, 0x223a34, 0x1d3632,
  0x453f24, 0xe6a221, 0xdd8d0e, 0x38311c, 0x202a1b,
  0x0a2028, 0x122d2e, 0x0f383d, 0x4f5350, 0x854a22,
  0xb36f2d, 0x114a63, 0x2e4c4e, 0x244247, 0x1a3b3f,
  0x102f31, 0x574620, 0x4c3c1d, 0x192927, 0x152824,
  0x3b3b30, 0x18332d, 0x5c4628, 0x514a3b, 0x42220c,
  0x5b3712, 0x3f3c26, 0x3b4f32, 0x163e47, 0x3b4b4a,
  0x0f3535, 0x133331, 0x142d2c, 0x3e372c, 0x272b1a,
  0x293835, 0x15342f, 0x29260f, 0x4f2003, 0x3a1b06,
  0x613406, 0x5a4f08, 0x4a4f30, 0x4d5448, 0x3b4840,
  0x344334, 0x65501b, 0x403a1f, 0x332e20, 0x222b19,
  0x16312e, 0x063037, 0x192b10, 0x2b3305, 0x464009,
  0x2f3009, 0x262b10, 0x323c2c, 0x203d43, 0x2c4140,
  0x705a2a, 0xcf830c, 0x865411, 0x3b3615, 0x353511,
  0x122f39, 0x243843, 0x021f29, 0x22321b, 0x222f1c,
  0x152823, 0x17302f, 0x15373c, 0x16353a, 0x2e3a37,
  0x684a21, 0xbb730a, 0x754f14, 0x6b5639, 0x2e352a,
  0x232a25, 0x2b2927, 0x1a3430, 0x08262f, 0x0d1d1f,
  0x272a25, 0x042b35, 0x072a30, 0x203229, 0x37321e,
  0x302416, 0x4a3b14, 0x353011, 0x1e220e, 0x121f0e,
];

const clampInteger = (value: number, minimum: number, maximum: number): number => (
  Math.max(minimum, Math.min(maximum, Math.floor(value)))
);

/** Maps the copied four stages to top-left, top-right, bottom-left, and bottom-right. */
export const levelSixArtworkSlotForStageCell = (
  stageIndex: number,
  cell: { x: number; y: number },
  columns: number,
  rows: number,
): number => {
  const quadrant = clampInteger(stageIndex, 0, LEVEL_SIX_ARTWORK_STAGE_COUNT - 1);
  const quadrantColumn = quadrant % 2;
  const quadrantRow = Math.floor(quadrant / 2);
  const safeColumns = Math.max(1, Math.floor(columns));
  const safeRows = Math.max(1, Math.floor(rows));
  const normalizedX = (clampInteger(cell.x, 0, safeColumns - 1) + 0.5) / safeColumns;
  const normalizedY = (clampInteger(cell.y, 0, safeRows - 1) + 0.5) / safeRows;
  const artworkX = (quadrantColumn + normalizedX) * 0.5;
  const artworkY = (quadrantRow + normalizedY) * 0.5;
  const artworkColumn = Math.min(
    LEVEL_SIX_ARTWORK_COLUMNS - 1,
    Math.floor(artworkX * LEVEL_SIX_ARTWORK_COLUMNS),
  );
  const artworkRow = Math.min(
    LEVEL_SIX_ARTWORK_ROWS - 1,
    Math.floor(artworkY * LEVEL_SIX_ARTWORK_ROWS),
  );
  return artworkRow * LEVEL_SIX_ARTWORK_COLUMNS + artworkColumn;
};

export const levelSixArtworkColorForStageCell = (
  stageIndex: number,
  cell: { x: number; y: number },
  columns: number,
  rows: number,
): number => {
  const slot = levelSixArtworkSlotForStageCell(stageIndex, cell, columns, rows);
  return LEVEL_SIX_ARTWORK_COLORS[slot] ?? LEVEL_SIX_ARTWORK_COLORS[0] ?? 0x173a46;
};

export const levelSixArtworkQuadrantForSlot = (slot: number): number => {
  const normalizedSlot = clampInteger(slot, 0, LEVEL_SIX_ARTWORK_TILE_COUNT - 1);
  const row = Math.floor(normalizedSlot / LEVEL_SIX_ARTWORK_COLUMNS);
  const column = normalizedSlot % LEVEL_SIX_ARTWORK_COLUMNS;
  const quadrantColumn = (column + 0.5) / LEVEL_SIX_ARTWORK_COLUMNS >= 0.5 ? 1 : 0;
  const quadrantRow = (row + 0.5) / LEVEL_SIX_ARTWORK_ROWS >= 0.5 ? 1 : 0;
  return quadrantRow * 2 + quadrantColumn;
};

export const levelSixArtworkCssColor = (color: number): string => (
  `#${(color & 0xffffff).toString(16).padStart(6, '0')}`
);
