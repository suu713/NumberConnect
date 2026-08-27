export const PUZZLE2_LEVEL_TWELVE_ID = 12;

export type Puzzle2Level12ChargeVisualState = 'idle' | 'charging' | 'power-on';

export interface Puzzle2Level12ChargeState {
  readonly state: Puzzle2Level12ChargeVisualState;
  readonly chargeCount: number;
  readonly chargeVisualProgress: number;
  readonly powerOn: boolean;
  readonly justPoweredOn: boolean;
}

export type Puzzle2Level12ChargeEvent =
  | { readonly type: 'correct' }
  | { readonly type: 'wrong' }
  | { readonly type: 'interaction-start' }
  | { readonly type: 'interaction-stop' }
  | { readonly type: 'stage-reset' };

export type Puzzle2Level12ChargePulse = 'none' | 'correct' | 'wrong';

export interface Puzzle2Level12ChargeEmission extends Puzzle2Level12ChargeState {
  readonly pulse: Puzzle2Level12ChargePulse;
}

export interface Puzzle2Level12StageVisualSettings {
  readonly fullBorderWidthPx: number;
  readonly innerLineAlpha: number;
  readonly layeredMaterial: boolean;
  readonly fullSaturation: number;
}

export interface Puzzle2Level12EdgeProgress {
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly left: number;
}

export interface Puzzle2Level12EndpointPosition {
  readonly x: number;
  readonly y: number;
}

export const PUZZLE2_LEVEL_TWELVE_CHARGE_CONFIG = {
  chargeCorrectCount: 6,
  chargeVisualProgress: [0, .12, .26, .43, .62, .82, 1] as const,
  chargeMoveDurationMs: 300,
  normalBorderWidthPx: 6,
  fullWidthTransitionDurationMs: 350,
  colorTransitionDurationMs: 500,
  normalSaturation: .7,
  endpointSizePx: 8,
  endpointWhiteMix: .08,
  errorDimDurationMs: 180,
  errorDimBrightness: .93,
  stageCompleteHoldMs: 120,
  stageCompleteFadeMs: 400,
  stageCompleteDurationMs: 520,
} as const;

export const PUZZLE2_LEVEL_TWELVE_STAGE_VISUALS: readonly Puzzle2Level12StageVisualSettings[] = [
  {
    fullBorderWidthPx: 8,
    innerLineAlpha: 0,
    layeredMaterial: false,
    fullSaturation: .8,
  },
  {
    fullBorderWidthPx: 8,
    innerLineAlpha: .18,
    layeredMaterial: false,
    fullSaturation: .82,
  },
  {
    fullBorderWidthPx: 9,
    innerLineAlpha: .18,
    layeredMaterial: true,
    fullSaturation: .83,
  },
  {
    fullBorderWidthPx: 10,
    innerLineAlpha: .2,
    layeredMaterial: true,
    fullSaturation: .85,
  },
] as const;

const clampUnit = (value: number): number => (
  Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0
);

export const puzzle2Level12EdgeProgress = (
  progressValue: number,
): Puzzle2Level12EdgeProgress => {
  const perimeterProgress = clampUnit(progressValue) * 4;
  return {
    top: clampUnit(perimeterProgress),
    right: clampUnit(perimeterProgress - 1),
    bottom: clampUnit(perimeterProgress - 2),
    left: clampUnit(perimeterProgress - 3),
  };
};

export const puzzle2Level12EndpointPosition = (
  progressValue: number,
  widthValue: number,
  heightValue: number,
): Puzzle2Level12EndpointPosition => {
  const progress = clampUnit(progressValue);
  const width = Number.isFinite(widthValue) ? Math.max(0, widthValue) : 0;
  const height = Number.isFinite(heightValue) ? Math.max(0, heightValue) : 0;
  if (progress <= .25) return { x: width * progress * 4, y: 0 };
  if (progress <= .5) return { x: width, y: height * (progress * 4 - 1) };
  if (progress <= .75) return { x: width * (3 - progress * 4), y: height };
  return { x: 0, y: height * (4 - progress * 4) };
};

export const createPuzzle2Level12ChargeState = (): Puzzle2Level12ChargeState => ({
  state: 'idle',
  chargeCount: 0,
  chargeVisualProgress: 0,
  powerOn: false,
  justPoweredOn: false,
});

const withoutPowerOnTransition = (
  state: Puzzle2Level12ChargeState,
): Puzzle2Level12ChargeState => (
  state.justPoweredOn ? { ...state, justPoweredOn: false } : state
);

export const updatePuzzle2Level12Charge = (
  state: Puzzle2Level12ChargeState,
  event: Puzzle2Level12ChargeEvent,
): Puzzle2Level12ChargeState => {
  if (event.type === 'stage-reset') return createPuzzle2Level12ChargeState();

  const stableState = withoutPowerOnTransition(state);
  if (event.type !== 'correct' || stableState.powerOn) return stableState;

  const chargeCount = Math.min(
    PUZZLE2_LEVEL_TWELVE_CHARGE_CONFIG.chargeCorrectCount,
    stableState.chargeCount + 1,
  );
  const powerOn = chargeCount === PUZZLE2_LEVEL_TWELVE_CHARGE_CONFIG.chargeCorrectCount;
  return {
    state: powerOn ? 'power-on' : 'charging',
    chargeCount,
    chargeVisualProgress: (
      PUZZLE2_LEVEL_TWELVE_CHARGE_CONFIG.chargeVisualProgress[chargeCount] ?? 1
    ),
    powerOn,
    justPoweredOn: powerOn,
  };
};

export const puzzle2Level12StageVisualSettings = (
  stageIndexValue: number,
): Puzzle2Level12StageVisualSettings => {
  const stageIndex = Number.isFinite(stageIndexValue)
    ? Math.max(0, Math.min(
        PUZZLE2_LEVEL_TWELVE_STAGE_VISUALS.length - 1,
        Math.floor(stageIndexValue),
      ))
    : 0;
  return PUZZLE2_LEVEL_TWELVE_STAGE_VISUALS[stageIndex]!;
};
