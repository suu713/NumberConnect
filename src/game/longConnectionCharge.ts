export const LONG_CONNECTION_HORIZONTAL_STEPS = 5;
export const LONG_CONNECTION_MAX_STEPS = 10;

export interface LongConnectionChargeFill {
  horizontal: number;
  vertical: number;
}

const clampCharge = (value: number): number => (
  Math.max(0, Math.min(LONG_CONNECTION_MAX_STEPS, value))
);

export const advanceLongConnectionCharge = (value: number): number => (
  clampCharge(value + 1)
);

export const rollbackLongConnectionCharge = (value: number): number => (
  clampCharge(value) * 0.5
);

export const longConnectionChargeFill = (value: number): LongConnectionChargeFill => {
  const charge = clampCharge(value);
  return {
    horizontal: Math.min(1, charge / LONG_CONNECTION_HORIZONTAL_STEPS),
    vertical: Math.max(
      0,
      Math.min(
        1,
        (charge - LONG_CONNECTION_HORIZONTAL_STEPS)
          / (LONG_CONNECTION_MAX_STEPS - LONG_CONNECTION_HORIZONTAL_STEPS),
      ),
    ),
  };
};
