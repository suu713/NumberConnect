export const PUZZLE2_ARTWORK_COLUMNS = 10;
export const PUZZLE2_ARTWORK_ROWS = 10;
export const PUZZLE2_ARTWORK_COLOR_COUNT = (
  PUZZLE2_ARTWORK_COLUMNS * PUZZLE2_ARTWORK_ROWS
);

export interface Puzzle2ArtworkDefinition {
  levelId: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  imagePath: string;
  colors: readonly number[];
  columns: number;
  rows: number;
}

const parseArtworkColors = (value: string): readonly number[] => (
  value.trim().split(/\s+/).map((color) => Number.parseInt(color, 16))
);

// Each palette is a 10 × 10 BOX-filtered sample of the exact image used by
// Puzzle 2. A quadrant therefore contains a 5 × 5 color grid, matching the
// largest Puzzle 2 board without sharing the legacy drawing-mode palettes.
const PUZZLE2_BASE_ARTWORK_DEFINITIONS: readonly Puzzle2ArtworkDefinition[] = [
  {
    levelId: 1,
    imagePath: './puzzle2/artwork/level-1.png',
    columns: PUZZLE2_ARTWORK_COLUMNS,
    rows: PUZZLE2_ARTWORK_ROWS,
    colors: parseArtworkColors(`
      48b5da 5dc5f1 81dcfe 9fe8fe b1ecfc c9f6ff dbfaff ebfdff c4e2e2 87bdb9
      317e74 3e969c 58b1c9 6cc0de a2d9f0 c7edf8 e9f9fb 74acb8 4693a9 367895
      12453f 528a92 5c98a1 76b7b7 81c7d1 9ed5de 5aa0a0 3e84a1 5ca0c0 246582
      031c1c 274f4a 87acb7 b6cad2 7eaec2 4990ad 2e799c 478fb2 599fc1 094057
      0e2d19 08261a 859e89 c8dbe0 67a8c6 3d8bb1 327fa6 59a0c4 2b6883 0a3f4f
      688e0c 4b6911 1c441a 577f7c 84bfde 4f9ec8 3a8dba 5a9dc0 124955 0d3021
      517e09 87aa0f 7ca116 7da020 95c49d 86b2c8 78bade 387c89 0e3926 16421a
      758e16 7f9d14 688f1f 6d9421 719f17 97b221 b1d028 aacc2c a0c727 74a524
      74792e 9f9948 94983c a4a526 a4a731 99af1b 9a8e4a 9c9f2e 899833 64831e
      1b4402 2a5604 32580b 425c14 364323 4b5a0e 5e7304 4e590d 41332b 453e06
    `),
  },
  {
    levelId: 2,
    imagePath: './puzzle2/artwork/level-2.png',
    columns: PUZZLE2_ARTWORK_COLUMNS,
    rows: PUZZLE2_ARTWORK_ROWS,
    colors: parseArtworkColors(`
      2b4114 3e6322 207a7e 1594c3 1594c2 1793c1 1594c3 1593c3 21849b 2b4e26
      534115 3a6744 3d8b62 28a5ba 22a5c6 738b8a 71a4a1 2fa8c6 b1bfa9 647644
      484523 869850 75a268 48bbbf 3cbac3 98a28b 8cb79e 9db5ae cd8d6b 999064
      6c6f5c b6a972 adbb8d 5ea282 6f9644 bca077 d58b57 b55135 c05835 696f24
      7c8a4f acb89e 989163 808a53 947138 c06e4c c6674b 715a47 af735a 4f522a
      79671d a8924b 9fa97c 9f906b 7f804b 846a5c 9e6c68 aa614d af4e34 611f09
      b09e84 a07a31 897534 766b41 3b4531 868d81 9d9087 9b5040 773223 863725
      8c7b59 b29d6c a2825b 5f4538 61361c 404436 684e36 725241 541c15 67432d
      8d6812 b9ad56 eabc7a c29e6e 76685f 675d5a 6a4b3a 46351f 5b2017 3b5024
      37260c 5d3b14 907649 b18a71 a87b64 906956 6d6164 604d4f 5a3427 453914
    `),
  },
  {
    levelId: 3,
    imagePath: './puzzle2/artwork/level-3.png',
    columns: PUZZLE2_ARTWORK_COLUMNS,
    rows: PUZZLE2_ARTWORK_ROWS,
    colors: parseArtworkColors(`
      6f9cdd 84abe3 b2ccef afcaf0 94b4e9 92b1e8 7da2e0 769ddd 6d98d9 6d98d9
      3a6a61 4e7787 6b9bc5 70a4d5 6699d3 5f93d0 578dcc 5388c9 5387c9 5589c9
      2d6340 2b6546 347145 388689 2479a9 145f9d 0c63ae 0c5eac 0b5caa 15648f
      2a532a 2f5f3a 386e3c 2b584e 175885 065ba4 065ea6 065ca4 1b5161 264b2a
      23452a 395827 426434 2b789e 0c82b3 0e90b0 27917c 295f43 2c5a24 244723
      233d27 1c322e 7a9e1d acc81f 9fb727 7ca832 80b234 4c7222 244229 152a2a
      538b84 608834 698c1f 8faa18 a5bb15 99b614 8cb26f 689b3d 2a4827 2a5129
      2a7989 3e92ab 6cb999 87c04f 79ba78 7bb84a 8cc283 71af82 49897a 5f9c54
      2b7cc2 16576c 2e98df 298cda 2c93d3 449fc1 1e76d5 25706c 43a7ad 248bd5
      0d5c83 0f4b2a 0a476a 164e27 1f5f58 1e7599 317e95 205a0c 0d5261 105c69
    `),
  },
  {
    levelId: 4,
    imagePath: './puzzle2/artwork/level-4.png',
    columns: PUZZLE2_ARTWORK_COLUMNS,
    rows: PUZZLE2_ARTWORK_ROWS,
    colors: parseArtworkColors(`
      842302 b94603 aa4804 822802 652002 652503 8b4706 7a3504 601a02 5c1902
      832503 8f3b09 963904 802203 7b2503 6c2a05 7d3206 9d3f04 923304 a45f0e
      481b02 793506 904810 8c3b08 914209 94490f 813504 672604 a36619 b46d0d
      855a0a 947e33 4dc8c8 82a581 90b895 94e8e7 89bb97 8c9265 c99436 8a470e
      394a0b 599f7b 03bafb 45a7b1 40b5c1 25d4c3 979637 a66f2e be8a39 8e5412
      4a5e44 497c80 108fcc 4c9b97 379cb7 949168 a77225 a7814d d3b976 8b4a11
      723b15 783514 73794c 557253 598976 af9b49 85452f 874d3f 9c8051 624622
      9e7359 889088 714e39 a6957e dfd3c3 a28f7f 69341f 532003 632f0c 5a3714
      51321c 607f89 71a7bd 86afbe ccd9d6 98c0c9 7c5d2f 44240b 371c10 3c1909
      443c40 4b7f9b 7a8b7f 98a895 b7b890 a1b19a 988243 825011 64380b 532d05
    `),
  },
  {
    levelId: 5,
    imagePath: './puzzle2/artwork/level-5.png',
    columns: PUZZLE2_ARTWORK_COLUMNS,
    rows: PUZZLE2_ARTWORK_ROWS,
    colors: parseArtworkColors(`
      c8dcb8 b4dabf 9fd2c1 95ccc1 84c3be 6eb8bd 6cb09f 6b812e 434d0f 2a3104
      dfe6ba cee2bf acb49b a8d4c1 95cdc3 9acdbd bcceaa 79a37a 555c16 454b13
      fadf99 f5e1a0 a7814f c0ceac b2bb94 f3e49f ebd296 bfccab b2bf99 9da43d
      c0895b f1cb85 b39459 dcad71 b77d4d d39c66 cf8248 dbb178 c9ae36 7e6f0b
      824824 7f412d 82633d 6b5638 785c3a 765b3c a38951 c5a05a c29a41 78511a
      72610d 716720 534b24 736e15 4b4f2d 3d452d 585944 786529 a38128 a47a17
      643710 5c460a 78590f 886314 5a4c10 574313 5a4a15 866d2e b67e38 8f3c1d
      1a1808 212308 393916 1e260f 171a1b 292f2a 6b6542 bba057 ba6b3a 972735
      131507 161408 0d1a0b 292e28 7a6b47 daae59 e9b75a b18f21 89431e 54291b
      0c140b 131f1b 253432 434f44 886a3c 94703c 6e5e3c 473c0c 532615 26170c
    `),
  },
];

// Level 6 keeps its existing Vienna artwork and palette. It is intentionally
// stored separately so replacing the first five images cannot alter level 6.
const PUZZLE2_LEVEL_SIX_ARTWORK_COLORS = parseArtworkColors(`
  686f47 b06341 918075 4298cd 5fb9f0 38abf1 1ca0f2 1a9ff1 59b5ef 3eaaf0
  6c5e35 526b3a 6c6952 6aa4ad a3cae0 a0baca 91b5b7 b2b8a2 99a395 87999b
  54593c 536543 63a19a 7ea48c bbaa7a a0a26d 829258 bdb284 b4a976 bfb275
  895436 575a31 5b7745 56804b 737843 58824a 59723e 667f43 587d3b 5c7a40
  366736 5c6235 968056 888765 666b47 667948 727458 828c5b 9da070 859a67
  4a5c39 555832 787345 6a6b4a 9d8e6a 989a79 767f53 83965e 868253 62784e
  837359 9d6b5a 656c40 3b6035 948f75 e3d1ac d6c392 897f4e 96795a 9d6550
  a56e62 816749 7d6e4f 848370 b8aa8f e2c199 cb7b67 837f56 e77f73 7e6c4b
  747771 a17288 6f6e65 8b8179 d4bf9c ac8f62 a1905f 9e7b5b 887054 38693f
  406049 4a5a5d 4d654e 4e635f a59988 766452 3f6b39 3e633a c78b77 666a5c
`);

// Level 7 deliberately owns a copy of level 1's palette. This mirrors its
// copied image while keeping later artwork changes isolated between levels.
const PUZZLE2_LEVEL_SEVEN_ARTWORK_COLORS = parseArtworkColors(`
  48b5da 5dc5f1 81dcfe 9fe8fe b1ecfc c9f6ff dbfaff ebfdff c4e2e2 87bdb9
  317e74 3e969c 58b1c9 6cc0de a2d9f0 c7edf8 e9f9fb 74acb8 4693a9 367895
  12453f 528a92 5c98a1 76b7b7 81c7d1 9ed5de 5aa0a0 3e84a1 5ca0c0 246582
  031c1c 274f4a 87acb7 b6cad2 7eaec2 4990ad 2e799c 478fb2 599fc1 094057
  0e2d19 08261a 859e89 c8dbe0 67a8c6 3d8bb1 327fa6 59a0c4 2b6883 0a3f4f
  688e0c 4b6911 1c441a 577f7c 84bfde 4f9ec8 3a8dba 5a9dc0 124955 0d3021
  517e09 87aa0f 7ca116 7da020 95c49d 86b2c8 78bade 387c89 0e3926 16421a
  758e16 7f9d14 688f1f 6d9421 719f17 97b221 b1d028 aacc2c a0c727 74a524
  74792e 9f9948 94983c a4a526 a4a731 99af1b 9a8e4a 9c9f2e 899833 64831e
  1b4402 2a5604 32580b 425c14 364323 4b5a0e 5e7304 4e590d 41332b 453e06
`);

// Level 8 owns a second snapshot of level 1's palette. Keeping the values in
// a separate array lets its mosaic transition be tuned without changing the
// source level or level 7's separate experiment.
const PUZZLE2_LEVEL_EIGHT_ARTWORK_COLORS = parseArtworkColors(`
  48b5da 5dc5f1 81dcfe 9fe8fe b1ecfc c9f6ff dbfaff ebfdff c4e2e2 87bdb9
  317e74 3e969c 58b1c9 6cc0de a2d9f0 c7edf8 e9f9fb 74acb8 4693a9 367895
  12453f 528a92 5c98a1 76b7b7 81c7d1 9ed5de 5aa0a0 3e84a1 5ca0c0 246582
  031c1c 274f4a 87acb7 b6cad2 7eaec2 4990ad 2e799c 478fb2 599fc1 094057
  0e2d19 08261a 859e89 c8dbe0 67a8c6 3d8bb1 327fa6 59a0c4 2b6883 0a3f4f
  688e0c 4b6911 1c441a 577f7c 84bfde 4f9ec8 3a8dba 5a9dc0 124955 0d3021
  517e09 87aa0f 7ca116 7da020 95c49d 86b2c8 78bade 387c89 0e3926 16421a
  758e16 7f9d14 688f1f 6d9421 719f17 97b221 b1d028 aacc2c a0c727 74a524
  74792e 9f9948 94983c a4a526 a4a731 99af1b 9a8e4a 9c9f2e 899833 64831e
  1b4402 2a5604 32580b 425c14 364323 4b5a0e 5e7304 4e590d 41332b 453e06
`);

// Levels 9 and 10 use local image copies and fresh palette arrays. They start
// from two existing paintings, but neither level shares a mutable color array
// or asset path with the source campaign.
const PUZZLE2_LEVEL_NINE_ARTWORK_COLORS = [
  ...PUZZLE2_BASE_ARTWORK_DEFINITIONS[1].colors,
] as const;

const PUZZLE2_LEVEL_TEN_ARTWORK_COLORS = [
  ...PUZZLE2_BASE_ARTWORK_DEFINITIONS[2].colors,
] as const;

// Level 11 owns a palette snapshot equal to level 7. The image itself is
// intentionally reused so this new level remains a pixel-perfect copy while
// its completion presentation stays isolated in the runtime.
const PUZZLE2_LEVEL_ELEVEN_ARTWORK_COLORS = [
  ...PUZZLE2_LEVEL_SEVEN_ARTWORK_COLORS,
] as const;

// Level 12 reuses the established level 7 image while owning its palette
// snapshot, so the charge experiment does not alter any earlier level data.
const PUZZLE2_LEVEL_TWELVE_ARTWORK_COLORS = [
  ...PUZZLE2_LEVEL_SEVEN_ARTWORK_COLORS,
] as const;

export const PUZZLE2_ARTWORK_DEFINITIONS: readonly Puzzle2ArtworkDefinition[] = [
  ...PUZZLE2_BASE_ARTWORK_DEFINITIONS,
  {
    levelId: 6,
    imagePath: './风景/维也纳-美泉宫/2.png',
    columns: PUZZLE2_ARTWORK_COLUMNS,
    rows: PUZZLE2_ARTWORK_ROWS,
    colors: PUZZLE2_LEVEL_SIX_ARTWORK_COLORS,
  },
  {
    levelId: 7,
    imagePath: './puzzle2/artwork/level-7.png',
    columns: PUZZLE2_ARTWORK_COLUMNS,
    rows: PUZZLE2_ARTWORK_ROWS,
    colors: PUZZLE2_LEVEL_SEVEN_ARTWORK_COLORS,
  },
  {
    levelId: 8,
    imagePath: './puzzle2/artwork/level-8.png',
    columns: PUZZLE2_ARTWORK_COLUMNS,
    rows: PUZZLE2_ARTWORK_ROWS,
    colors: PUZZLE2_LEVEL_EIGHT_ARTWORK_COLORS,
  },
  {
    levelId: 9,
    imagePath: './puzzle2/artwork/level-9.png',
    columns: PUZZLE2_ARTWORK_COLUMNS,
    rows: PUZZLE2_ARTWORK_ROWS,
    colors: PUZZLE2_LEVEL_NINE_ARTWORK_COLORS,
  },
  {
    levelId: 10,
    imagePath: './puzzle2/artwork/level-10.png',
    columns: PUZZLE2_ARTWORK_COLUMNS,
    rows: PUZZLE2_ARTWORK_ROWS,
    colors: PUZZLE2_LEVEL_TEN_ARTWORK_COLORS,
  },
  {
    levelId: 11,
    imagePath: './puzzle2/artwork/level-7.png',
    columns: PUZZLE2_ARTWORK_COLUMNS,
    rows: PUZZLE2_ARTWORK_ROWS,
    colors: PUZZLE2_LEVEL_ELEVEN_ARTWORK_COLORS,
  },
  {
    levelId: 12,
    imagePath: './puzzle2/artwork/level-7.png',
    columns: PUZZLE2_ARTWORK_COLUMNS,
    rows: PUZZLE2_ARTWORK_ROWS,
    colors: PUZZLE2_LEVEL_TWELVE_ARTWORK_COLORS,
  },
];

const normalizePuzzle2ArtworkLevelId = (levelIdValue: number): number => (
  Number.isFinite(levelIdValue)
    ? Math.max(1, Math.min(PUZZLE2_ARTWORK_DEFINITIONS.length, Math.floor(levelIdValue)))
    : 1
);

export const puzzle2ArtworkDefinitionForLevel = (
  levelIdValue: number,
): Puzzle2ArtworkDefinition => (
  PUZZLE2_ARTWORK_DEFINITIONS[normalizePuzzle2ArtworkLevelId(levelIdValue) - 1]
  ?? PUZZLE2_ARTWORK_DEFINITIONS[0]
);
