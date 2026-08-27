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
  readonly originClientX?: number;
  readonly originClientY?: number;
}

export interface Puzzle2Level12StageVisualSettings {
  readonly environmentAlpha: number;
  readonly propagationEnabled: boolean;
  readonly stage4ParticlesEnabled: boolean;
}

export const PUZZLE2_LEVEL_TWELVE_CHARGE_CONFIG = {
  chargeCorrectCount: 6,
  chargeVisualProgress: [0, .12, .26, .43, .62, .82, 1] as const,
  powerOnWidthPeak: 1.4,
  powerOnWidthSettled: 1.12,
  powerOnExpandMs: 120,
  powerOnSettleMs: 140,
  colorPulseInMs: 130,
  colorPulseHoldMs: 100,
  colorPulseOutMs: 240,
  errorDimMs: 200,
  stage2EnvironmentAlpha: .1,
  stage3EnvironmentAlpha: .17,
  colorPropagationMs: 200,
  stage4ParticleIntensity: {
    correct: 4,
    stageComplete: 12,
  },
  stage4ParticleDurationMs: 620,
  stage4CompletionParticleDurationMs: 760,
  stageCompleteDurationMs: 760,
} as const;

export const PUZZLE2_LEVEL_TWELVE_STAGE_VISUALS: readonly Puzzle2Level12StageVisualSettings[] = [
  {
    environmentAlpha: 0,
    propagationEnabled: false,
    stage4ParticlesEnabled: false,
  },
  {
    environmentAlpha: PUZZLE2_LEVEL_TWELVE_CHARGE_CONFIG.stage2EnvironmentAlpha,
    propagationEnabled: false,
    stage4ParticlesEnabled: false,
  },
  {
    environmentAlpha: PUZZLE2_LEVEL_TWELVE_CHARGE_CONFIG.stage3EnvironmentAlpha,
    propagationEnabled: true,
    stage4ParticlesEnabled: false,
  },
  {
    environmentAlpha: PUZZLE2_LEVEL_TWELVE_CHARGE_CONFIG.stage3EnvironmentAlpha,
    propagationEnabled: true,
    stage4ParticlesEnabled: true,
  },
] as const;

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
