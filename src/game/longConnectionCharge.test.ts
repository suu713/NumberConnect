import { describe, expect, it } from 'vitest';
import {
  advanceLongConnectionCharge,
  longConnectionChargeFill,
  rollbackLongConnectionCharge,
} from './longConnectionCharge';

describe('long connection charge', () => {
  it('fills the top and bottom over the first five connections', () => {
    expect(longConnectionChargeFill(1)).toEqual({ horizontal: 0.2, vertical: 0 });
    expect(longConnectionChargeFill(5)).toEqual({ horizontal: 1, vertical: 0 });
  });

  it('starts the side bars on the sixth connection and fills them on the tenth', () => {
    expect(longConnectionChargeFill(6)).toEqual({ horizontal: 1, vertical: 0.2 });
    expect(longConnectionChargeFill(10)).toEqual({ horizontal: 1, vertical: 1 });
  });

  it('keeps a full charge while later connections continue changing its color', () => {
    expect(advanceLongConnectionCharge(10)).toBe(10);
    expect(advanceLongConnectionCharge(24)).toBe(10);
  });

  it('rolls the current charge back to half instead of clearing it', () => {
    expect(rollbackLongConnectionCharge(10)).toBe(5);
    expect(rollbackLongConnectionCharge(6)).toBe(3);
    expect(rollbackLongConnectionCharge(1)).toBe(0.5);
  });
});
