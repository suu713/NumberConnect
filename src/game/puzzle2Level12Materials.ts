import type { Puzzle2Level12Material } from './types';

export type { Puzzle2Level12Material } from './types';

export const PUZZLE2_LEVEL12_MATERIAL_PALETTE = [
  0xf5eedb,
  0xafc7a0,
  0x8fafbe,
  0xe8b08c,
  0xd8b35e,
  0xc9866e,
] as const;

export const PUZZLE2_LEVEL12_MATERIAL_TEXT_COLOR = '#574c45';

export const PUZZLE2_LEVEL12_DEFAULT_MATERIAL: Puzzle2Level12Material = (
  'level12-satin-porcelain'
);

export const PUZZLE2_LEVEL12_MATERIAL_GEOMETRY = {
  faceRadiusScale: .96,
  contactShadowOffsetY: .11,
  contactShadowWidthScale: 2.08,
  contactShadowHeightScale: 2.02,
  contactShadowAlpha: .1,
} as const;

export interface Puzzle2Level12MaterialVisualSettings {
  readonly label: string;
  readonly edgeDarken: number;
  readonly faceLighten: number;
  readonly surfaceRollStrength: number;
  readonly rimAlpha: number;
  readonly highlightLighten: number;
  readonly highlightAlpha: number;
  readonly highlightWidthScale: number;
  readonly highlightHeightScale: number;
}

export const PUZZLE2_LEVEL12_MATERIAL_VISUALS: Readonly<
  Record<Puzzle2Level12Material, Puzzle2Level12MaterialVisualSettings>
> = {
  'level12-satin-porcelain': {
    label: 'Satin Porcelain',
    edgeDarken: .055,
    faceLighten: .015,
    surfaceRollStrength: .38,
    rimAlpha: .05,
    highlightLighten: .9,
    highlightAlpha: .075,
    highlightWidthScale: 1.55,
    highlightHeightScale: .78,
  },
  'level12-glazed-ceramic': {
    label: 'Glazed Ceramic',
    edgeDarken: .12,
    faceLighten: .035,
    surfaceRollStrength: .62,
    rimAlpha: .18,
    highlightLighten: .95,
    highlightAlpha: .1,
    highlightWidthScale: .9,
    highlightHeightScale: .42,
  },
  'level12-matte-enamel': {
    label: 'Matte Enamel',
    edgeDarken: .1,
    faceLighten: 0,
    surfaceRollStrength: 0,
    rimAlpha: .16,
    highlightLighten: 0,
    highlightAlpha: 0,
    highlightWidthScale: 0,
    highlightHeightScale: 0,
  },
} as const;

const MATERIAL_BY_KEY: Readonly<Record<string, Puzzle2Level12Material>> = {
  '1': 'level12-satin-porcelain',
  '2': 'level12-glazed-ceramic',
  '3': 'level12-matte-enamel',
};

export const isPuzzle2Level12Material = (
  material: string | undefined,
): material is Puzzle2Level12Material => (
  material !== undefined
  && Object.prototype.hasOwnProperty.call(PUZZLE2_LEVEL12_MATERIAL_VISUALS, material)
);

export const puzzle2Level12MaterialForKey = (
  key: string,
): Puzzle2Level12Material | undefined => MATERIAL_BY_KEY[key];

export const puzzle2Level12MaterialColor = (cellIndex: number): number => {
  const normalizedIndex = Number.isFinite(cellIndex) ? Math.max(0, Math.floor(cellIndex)) : 0;
  return PUZZLE2_LEVEL12_MATERIAL_PALETTE[
    normalizedIndex % PUZZLE2_LEVEL12_MATERIAL_PALETTE.length
  ];
};
