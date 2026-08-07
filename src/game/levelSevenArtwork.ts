export const LEVEL_SEVEN_ARTWORK_COLUMNS = 10;
export const LEVEL_SEVEN_ARTWORK_ROWS = 10;
export const LEVEL_SEVEN_ARTWORK_TILE_COUNT = (
  LEVEL_SEVEN_ARTWORK_COLUMNS * LEVEL_SEVEN_ARTWORK_ROWS
);
export const LEVEL_SEVEN_ARTWORK_STAGE_COUNT = 2;

// Representative colors sampled from public/level-seven-tropical-friends.png on a 10 × 10 grid.
export const LEVEL_SEVEN_ARTWORK_COLORS: readonly number[] = [
  0xd3ccaf, 0xe4d6b3, 0xf2dfb9, 0xf6e2bb, 0xf5e0b7,
  0xe1d6b4, 0xe2d6b3, 0xe1d4b1, 0xe0d4b2, 0xe4d3af,
  0xded3b2, 0xecdab4, 0xddd5b6, 0xe8d9b6, 0xeedcb6,
  0xf0dcb5, 0xecdbb5, 0xe3d6b3, 0xebd9b4, 0xd1ceb3,
  0xdcd1b0, 0xead8b3, 0xd8d1b3, 0xd7cfb1, 0xe1d4b2,
  0xe9d8b2, 0xe6d6b2, 0xe6d6b0, 0xe6d7b2, 0xd9d1b3,
  0xded2b1, 0xe7d7b2, 0xd8d0b1, 0xd9d0b0, 0xe0d3b0,
  0xded4b3, 0xe7d7b1, 0xe4d4ae, 0xe1d3b0, 0xdfd3b2,
  0xe1c88f, 0xe8d1a3, 0xe0cfa1, 0xe5cc90, 0xdabf79,
  0xcbbc85, 0xd9c78b, 0xd3b990, 0xdaac7d, 0xdda96e,
  0x9a8a57, 0xc3a677, 0xb2a85d, 0xe2b36f, 0xc1ab5a,
  0xc0af65, 0x9a9449, 0xa3926a, 0x8b8a34, 0x707b2d,
  0x7d6a36, 0x896c34, 0xceab5d, 0xcf9861, 0xdfbd79,
  0xc19247, 0xba9c55, 0x888435, 0x4d6f2a, 0x3c5e25,
  0x466b2a, 0x5d753f, 0x799558, 0xb6a161, 0xe4c075,
  0xa09564, 0xc3a155, 0x9d7625, 0x9d5f1a, 0x7c6d1f,
  0x31724b, 0x337e55, 0x377f55, 0x5e8b50, 0xc1a95a,
  0xe7c174, 0xa59741, 0x677a28, 0x5a782b, 0x5c7c2e,
  0x236342, 0x136149, 0x17674c, 0x327048, 0xa08e40,
  0xdfb261, 0xb19c4d, 0x687c36, 0x527b2e, 0x4f772f,
];

const clampInteger = (value: number, minimum: number, maximum: number): number => (
  Math.max(minimum, Math.min(maximum, Math.floor(value)))
);

/** Maps the copied two stages to the artwork's left and right halves. */
export const levelSevenArtworkSlotForStageCell = (
  stageIndex: number,
  cell: { x: number; y: number },
  columns: number,
  rows: number,
): number => {
  const half = clampInteger(stageIndex, 0, LEVEL_SEVEN_ARTWORK_STAGE_COUNT - 1);
  const safeColumns = Math.max(1, Math.floor(columns));
  const safeRows = Math.max(1, Math.floor(rows));
  const normalizedX = (clampInteger(cell.x, 0, safeColumns - 1) + 0.5) / safeColumns;
  const normalizedY = (clampInteger(cell.y, 0, safeRows - 1) + 0.5) / safeRows;
  const artworkX = (half + normalizedX) * 0.5;
  const artworkColumn = Math.min(
    LEVEL_SEVEN_ARTWORK_COLUMNS - 1,
    Math.floor(artworkX * LEVEL_SEVEN_ARTWORK_COLUMNS),
  );
  const artworkRow = Math.min(
    LEVEL_SEVEN_ARTWORK_ROWS - 1,
    Math.floor(normalizedY * LEVEL_SEVEN_ARTWORK_ROWS),
  );
  return artworkRow * LEVEL_SEVEN_ARTWORK_COLUMNS + artworkColumn;
};

export const levelSevenArtworkColorForStageCell = (
  stageIndex: number,
  cell: { x: number; y: number },
  columns: number,
  rows: number,
): number => {
  const slot = levelSevenArtworkSlotForStageCell(stageIndex, cell, columns, rows);
  return LEVEL_SEVEN_ARTWORK_COLORS[slot] ?? LEVEL_SEVEN_ARTWORK_COLORS[0] ?? 0x4f8f45;
};

export const levelSevenArtworkHalfForSlot = (slot: number): number => {
  const normalizedSlot = clampInteger(slot, 0, LEVEL_SEVEN_ARTWORK_TILE_COUNT - 1);
  const column = normalizedSlot % LEVEL_SEVEN_ARTWORK_COLUMNS;
  return (column + 0.5) / LEVEL_SEVEN_ARTWORK_COLUMNS >= 0.5 ? 1 : 0;
};

export const levelSevenArtworkCssColor = (color: number): string => (
  `#${(color & 0xffffff).toString(16).padStart(6, '0')}`
);
