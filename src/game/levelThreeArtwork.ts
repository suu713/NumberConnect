export const LEVEL_THREE_ARTWORK_COLUMNS = 15;
export const LEVEL_THREE_ARTWORK_ROWS = 10;
export const LEVEL_THREE_ARTWORK_TILE_COUNT = (
  LEVEL_THREE_ARTWORK_COLUMNS * LEVEL_THREE_ARTWORK_ROWS
);

export const LEVEL_THREE_ARTWORK_STAGE_COUNT = 4;

// Representative colors sampled from public/level-one-landscape.png on a 15 x 10 grid.
export const LEVEL_THREE_ARTWORK_COLORS: readonly number[] = [
  0x345635, 0x476b54, 0x616f32, 0x8b9342, 0x72bada,
  0x75bbe3, 0x74b9df, 0x6bb5db, 0x69b5dd, 0xa8c3ca,
  0xccd3c5, 0x99c2d3, 0xaacdcc, 0x6cb8d4, 0x85bace,
  0x2c492b, 0x4f6631, 0xa8a353, 0xbfceb7, 0xc1d5d4,
  0xb8dadb, 0x8ac9e1, 0x99cadb, 0xbbcfd3, 0xdcd1c7,
  0xbfbab3, 0xd4bfa9, 0xf7dbb8, 0xcedfcd, 0xe2e3c6,
  0x335029, 0x526426, 0x738155, 0xb2af74, 0xe5d4c5,
  0xf0dbc3, 0xe8e4cc, 0xdbe0d1, 0xc7d8d2, 0x87adc7,
  0x6e96ba, 0x98a7aa, 0xa1afb2, 0xc9c1a3, 0xd8c99f,
  0x374d48, 0x415e45, 0x768d70, 0xb5b9ac, 0xd2d1d0,
  0xe6d9d0, 0xd5d1c6, 0x99b8cb, 0x78aacb, 0x5f97bb,
  0x627a56, 0x8d9863, 0x546f68, 0x647e6e, 0x8a9556,
  0x4a5545, 0x86976c, 0x7a9177, 0x85947e, 0xabbeb2,
  0xb4ced7, 0x85b5d2, 0x649dc2, 0x598ea9, 0x417089,
  0x345c6a, 0x486e81, 0x537150, 0x587457, 0x50705f,
  0x545b44, 0x647449, 0x788940, 0xaab66b, 0x9aaf7b,
  0x97b49d, 0x73acba, 0x5c9db2, 0x417d92, 0x245a6c,
  0x356579, 0x53859b, 0x386461, 0x3c6862, 0x376654,
  0x576b34, 0x707b3e, 0x999b35, 0xa6a849, 0x96b666,
  0xabd1b0, 0x6bc0cf, 0x4aa8c5, 0x29889c, 0x197c89,
  0x218191, 0x468d88, 0x377e70, 0x367565, 0x406d55,
  0x64702a, 0x6a7334, 0x8b9137, 0xa09b50, 0x7d8730,
  0x939938, 0x99a963, 0x8aa976, 0x93b390, 0x62a279,
  0x799a83, 0x70816a, 0x4a8466, 0x297d75, 0x5e8745,
  0x2f5347, 0x33565c, 0x3a614f, 0x526f43, 0x8c895a,
  0x83843e, 0x6a7c2a, 0x697b35, 0x6d7e2d, 0x767535,
  0x606924, 0x9d9436, 0x908f2a, 0x586229, 0x374e30,
  0x0c3228, 0x1c412e, 0x2e5036, 0x254325, 0x5d613d,
  0x837d64, 0x5b6853, 0x405729, 0x2b4d29, 0x374e22,
  0x405521, 0x536018, 0x465825, 0x2a402e, 0x1e3c2e,
];

const createArtworkSlotOrder = (): number[] => {
  const slots = Array.from({ length: LEVEL_THREE_ARTWORK_TILE_COUNT }, (_, index) => index);
  let state = 0x7133c9;
  for (let index = slots.length - 1; index > 0; index -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const swapIndex = state % (index + 1);
    [slots[index], slots[swapIndex]] = [slots[swapIndex], slots[index]];
  }
  return slots;
};

export const LEVEL_THREE_ARTWORK_SLOT_BY_NUMBER: readonly number[] = createArtworkSlotOrder();

export const LEVEL_THREE_ARTWORK_NUMBER_BY_SLOT: readonly number[] = (() => {
  const numbers = Array.from({ length: LEVEL_THREE_ARTWORK_TILE_COUNT }, () => 0);
  LEVEL_THREE_ARTWORK_SLOT_BY_NUMBER.forEach((slot, numberIndex) => {
    numbers[slot] = numberIndex;
  });
  return numbers;
})();

export const levelThreeArtworkColorForNumber = (numberIndex: number): number => {
  const normalized = Math.max(0, Math.min(
    LEVEL_THREE_ARTWORK_TILE_COUNT - 1,
    Math.floor(numberIndex),
  ));
  const slot = LEVEL_THREE_ARTWORK_SLOT_BY_NUMBER[normalized] ?? 0;
  return LEVEL_THREE_ARTWORK_COLORS[slot] ?? LEVEL_THREE_ARTWORK_COLORS[0] ?? 0x4f8f45;
};

const clampInteger = (value: number, minimum: number, maximum: number): number => (
  Math.max(minimum, Math.min(maximum, Math.floor(value)))
);

/**
 * Maps a board cell into one of four equal spatial regions of the finished artwork.
 * Stages are ordered top-left, top-right, bottom-left, bottom-right.
 */
export const levelThreeArtworkSlotForStageCell = (
  stageIndex: number,
  cell: { x: number; y: number },
  columns: number,
  rows: number,
): number => {
  const normalizedStage = clampInteger(stageIndex, 0, LEVEL_THREE_ARTWORK_STAGE_COUNT - 1);
  const quadrantColumn = normalizedStage % 2;
  const quadrantRow = Math.floor(normalizedStage / 2);
  const safeColumns = Math.max(1, Math.floor(columns));
  const safeRows = Math.max(1, Math.floor(rows));
  const normalizedX = (
    clampInteger(cell.x, 0, safeColumns - 1) + 0.5
  ) / safeColumns;
  const normalizedY = (
    clampInteger(cell.y, 0, safeRows - 1) + 0.5
  ) / safeRows;
  const artworkX = (quadrantColumn + normalizedX) * 0.5;
  const artworkY = (quadrantRow + normalizedY) * 0.5;
  const artworkColumn = Math.min(
    LEVEL_THREE_ARTWORK_COLUMNS - 1,
    Math.floor(artworkX * LEVEL_THREE_ARTWORK_COLUMNS),
  );
  const artworkRow = Math.min(
    LEVEL_THREE_ARTWORK_ROWS - 1,
    Math.floor(artworkY * LEVEL_THREE_ARTWORK_ROWS),
  );
  return artworkRow * LEVEL_THREE_ARTWORK_COLUMNS + artworkColumn;
};

export const levelThreeArtworkColorForStageCell = (
  stageIndex: number,
  cell: { x: number; y: number },
  columns: number,
  rows: number,
): number => {
  const slot = levelThreeArtworkSlotForStageCell(stageIndex, cell, columns, rows);
  return LEVEL_THREE_ARTWORK_COLORS[slot]
    ?? LEVEL_THREE_ARTWORK_COLORS[0]
    ?? 0x4f8f45;
};

export const levelThreeArtworkQuadrantForSlot = (slot: number): number => {
  const normalizedSlot = clampInteger(slot, 0, LEVEL_THREE_ARTWORK_TILE_COUNT - 1);
  const row = Math.floor(normalizedSlot / LEVEL_THREE_ARTWORK_COLUMNS);
  const column = normalizedSlot % LEVEL_THREE_ARTWORK_COLUMNS;
  const quadrantColumn = (column + 0.5) / LEVEL_THREE_ARTWORK_COLUMNS >= 0.5 ? 1 : 0;
  const quadrantRow = (row + 0.5) / LEVEL_THREE_ARTWORK_ROWS >= 0.5 ? 1 : 0;
  return quadrantRow * 2 + quadrantColumn;
};

export const levelThreeArtworkCssColor = (color: number): string => (
  `#${(color & 0xffffff).toString(16).padStart(6, '0')}`
);
