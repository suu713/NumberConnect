import { describe, expect, it } from 'vitest';
import {
  isPuzzle2Level12Material,
  PUZZLE2_LEVEL12_DEFAULT_MATERIAL,
  PUZZLE2_LEVEL12_MATERIAL_GEOMETRY,
  PUZZLE2_LEVEL12_MATERIAL_PALETTE,
  PUZZLE2_LEVEL12_MATERIAL_TEXT_COLOR,
  PUZZLE2_LEVEL12_MATERIAL_VISUALS,
  puzzle2Level12MaterialColor,
  puzzle2Level12MaterialForKey,
} from './puzzle2Level12Materials';

describe('puzzle 2 level 12 material comparison', () => {
  it('uses the requested shared six-color palette and warm number color', () => {
    expect(PUZZLE2_LEVEL12_MATERIAL_PALETTE).toEqual([
      0xf5eedb,
      0xafc7a0,
      0x8fafbe,
      0xe8b08c,
      0xd8b35e,
      0xc9866e,
    ]);
    expect(PUZZLE2_LEVEL12_MATERIAL_TEXT_COLOR).toBe('#574c45');
    expect(Array.from({ length: 8 }, (_, index) => puzzle2Level12MaterialColor(index))).toEqual([
      0xf5eedb,
      0xafc7a0,
      0x8fafbe,
      0xe8b08c,
      0xd8b35e,
      0xc9866e,
      0xf5eedb,
      0xafc7a0,
    ]);
  });

  it('maps only the three requested number keys and defaults to satin porcelain', () => {
    expect(PUZZLE2_LEVEL12_DEFAULT_MATERIAL).toBe('level12-satin-porcelain');
    expect(puzzle2Level12MaterialForKey('1')).toBe('level12-satin-porcelain');
    expect(puzzle2Level12MaterialForKey('2')).toBe('level12-glazed-ceramic');
    expect(puzzle2Level12MaterialForKey('3')).toBe('level12-matte-enamel');
    expect(puzzle2Level12MaterialForKey('4')).toBeUndefined();
  });

  it('keeps geometry shared while making the material differences measurable', () => {
    expect(PUZZLE2_LEVEL12_MATERIAL_GEOMETRY.faceRadiusScale).toBe(.96);
    const satin = PUZZLE2_LEVEL12_MATERIAL_VISUALS['level12-satin-porcelain'];
    const glazed = PUZZLE2_LEVEL12_MATERIAL_VISUALS['level12-glazed-ceramic'];
    const enamel = PUZZLE2_LEVEL12_MATERIAL_VISUALS['level12-matte-enamel'];
    expect(glazed.highlightLighten).toBeGreaterThan(satin.highlightLighten);
    expect(glazed.surfaceRollStrength).toBeGreaterThan(satin.surfaceRollStrength);
    expect(glazed.rimAlpha).toBeGreaterThan(satin.rimAlpha);
    expect(enamel.highlightAlpha).toBe(0);
    expect(enamel.surfaceRollStrength).toBeLessThan(satin.surfaceRollStrength);
    expect(enamel.edgeDarken).toBeGreaterThan(satin.edgeDarken);
  });

  it('does not classify existing public materials as Level 12 test materials', () => {
    expect(isPuzzle2Level12Material('level12-satin-porcelain')).toBe(true);
    expect(isPuzzle2Level12Material('level12-glazed-ceramic')).toBe(true);
    expect(isPuzzle2Level12Material('level12-matte-enamel')).toBe(true);
    expect(isPuzzle2Level12Material('pom-pom')).toBe(false);
    expect(isPuzzle2Level12Material('glass-bead')).toBe(false);
    expect(isPuzzle2Level12Material(undefined)).toBe(false);
  });
});
