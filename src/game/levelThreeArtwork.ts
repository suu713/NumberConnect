export const LEVEL_THREE_ARTWORK_COLUMNS = 12;
export const LEVEL_THREE_ARTWORK_ROWS = 9;
export const LEVEL_THREE_ARTWORK_TILE_COUNT = (
  LEVEL_THREE_ARTWORK_COLUMNS * LEVEL_THREE_ARTWORK_ROWS
);

// Representative colors sampled from public/level-one-landscape.png on a 12 x 9 grid.
export const LEVEL_THREE_ARTWORK_COLORS: readonly number[] = [
  0x305736, 0x5a764f, 0x8d9444, 0x74bcca, 0x66bef2, 0x6ab9e1,
  0x5fb6e2, 0xa5c2cb, 0xd2d2bf, 0xb9cdc5, 0x82c5d4, 0x77bcd5,
  0x2c4e28, 0x697628, 0xb0b472, 0xcdd7d0, 0xbddcd7, 0x8dcfe5,
  0xb3d3d9, 0xe2d5c7, 0xb1b4b8, 0xdcc2b1, 0xefe6c5, 0xe3e3c7,
  0x304d27, 0x4d662f, 0xa3a876, 0xf0d5b9, 0xf7d8bf, 0xf0e1c2,
  0xcdd8cf, 0x69a5d1, 0x72969a, 0x93a694, 0x95a095, 0xc1b67f,
  0x43594c, 0x678265, 0x889b92, 0xbfcace, 0xddded9, 0x93b8d0,
  0x64a4cf, 0x4c8cb2, 0x537058, 0x637b5a, 0x507259, 0x6e864c,
  0x596148, 0x79915c, 0x8d9f5f, 0x97ac84, 0x90b9be, 0x66a5c3,
  0x508caa, 0x356378, 0x325f7f, 0x3d6c7f, 0x456a56, 0x3d6b63,
  0x5a6a3c, 0x6e7831, 0xa3a938, 0x9cbe6e, 0x91c7b6, 0x50b3d6,
  0x2789ab, 0x08697f, 0x2f879a, 0x43867d, 0x357061, 0x2f6750,
  0x5b6c21, 0x7f862e, 0xada437, 0x848e2a, 0xa1b156, 0x8abf96,
  0x81beaa, 0x3ea78a, 0x4c9797, 0x4d846e, 0x1e877e, 0x4a8453,
  0x405f47, 0x446755, 0x50713f, 0x8e8d4d, 0x888827, 0x6c7b18,
  0x7b8329, 0x83802e, 0x83792c, 0xab992a, 0x6b7e33, 0x465b27,
  0x08362c, 0x1c4a3b, 0x20492c, 0x575f37, 0x8d8367, 0x46603d,
  0x2b5122, 0x2c4827, 0x3f5818, 0x5e6c10, 0x304623, 0x1d3b2d,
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

export const levelThreeArtworkCssColor = (color: number): string => (
  `#${(color & 0xffffff).toString(16).padStart(6, '0')}`
);
