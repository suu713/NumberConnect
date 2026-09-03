import {
  createPuzzle2Stages,
  PUZZLE2_ARTWORK_LEVEL_COUNT,
  PUZZLE2_LEVELS,
  puzzle2ArtworkSlotForStageCell,
  puzzle2QuestionHintDelayMs,
  puzzle2StageDefinitions,
  puzzle2TotalForLevel,
} from './puzzle2Stages';
import {
  createPuzzleStages,
  PUZZLE_ARTWORK_LEVEL_COUNT,
  PUZZLE_LEVELS,
  puzzleArtworkSlotForStageCell,
  puzzleStageDefinitions,
  puzzleTotalForLevel,
} from './puzzleStages';
import {
  createPuzzle3Stages,
  PUZZLE3_ARTWORK_LEVEL_COUNT,
  PUZZLE3_LEVELS,
  puzzle3StageDefinitions,
  puzzle3TotalForLevel,
} from './puzzle3Stages';
import type {
  Cell,
  GameplayMode,
  LevelData,
  LongConnectionChargeBehavior,
} from './types';

export type PuzzleGameplayMode = Extract<GameplayMode, 'puzzle' | 'puzzle2' | 'puzzle3'>;
export type PuzzleCompletionPresentation = 'piece-assembly' | 'fast-artwork-card';
export type PuzzleStageCompletionPresentation = 'default' | 'level-eleven-mosaic';
export type PuzzleChargeCompletionEffect =
  | 'none'
  | 'progressive-stage'
  | 'screen-tint'
  | 'confetti'
  | 'soft-ripples'
  | 'soft-ripples-overlay'
  | 'star-burst'
  | 'spiral-star-trails'
  | 'petal-bloom';

const PUZZLE2_CHARGE_COMPLETION_EFFECTS: readonly PuzzleChargeCompletionEffect[] = [
  'progressive-stage',
  'progressive-stage',
  'progressive-stage',
  'petal-bloom',
  'star-burst',
  'screen-tint',
  'none',
  'none',
  'spiral-star-trails',
  'petal-bloom',
  'none',
  'none',
];

const puzzle2ChargeCompletionEffect = (levelId: number): PuzzleChargeCompletionEffect => {
  if (!Number.isInteger(levelId)) return 'none';
  return PUZZLE2_CHARGE_COMPLETION_EFFECTS[levelId - 1] ?? 'none';
};

export const puzzle2StageChargeCompletionEffect = (
  levelId: number,
  stageIndex: number,
  isFinalChargeFill = false,
): PuzzleChargeCompletionEffect => {
  if (levelId === 4) {
    if (stageIndex <= 0) return 'none';
    if (stageIndex <= 2) return 'screen-tint';
    return 'petal-bloom';
  }
  if (levelId === 6) {
    return isFinalChargeFill && stageIndex >= 3 ? 'petal-bloom' : 'screen-tint';
  }
  return puzzle2ChargeCompletionEffect(levelId);
};

export const puzzle3StageChargeCompletionEffect = (
  stageIndex: number,
): PuzzleChargeCompletionEffect => (
  Number.isFinite(stageIndex) && Math.floor(stageIndex) > 0
    ? 'screen-tint'
    : 'none'
);

export const puzzle2ChargeCelebrationIsLimitedPerStage = (
  levelId: number,
  effect: PuzzleChargeCompletionEffect,
): boolean => (
  levelId === 4
  && (effect === 'confetti' || effect === 'petal-bloom')
);

export interface Puzzle2ScreenTintSettings {
  readonly peakAlpha: number;
  readonly middleAlpha: number;
  readonly tailAlpha: number;
}

export const puzzle2ScreenTintSettings = (
  levelId: number,
  stageIndex: number,
): Puzzle2ScreenTintSettings => {
  if (levelId === 4 && stageIndex === 1) {
    return { peakAlpha: .18, middleAlpha: .13, tailAlpha: .06 };
  }
  if (levelId === 4 && stageIndex >= 2) {
    return { peakAlpha: .3, middleAlpha: .22, tailAlpha: .1 };
  }
  if (levelId === 6) {
    const stages: readonly Puzzle2ScreenTintSettings[] = [
      { peakAlpha: .12, middleAlpha: .08, tailAlpha: .035 },
      { peakAlpha: .18, middleAlpha: .13, tailAlpha: .06 },
      { peakAlpha: .26, middleAlpha: .19, tailAlpha: .085 },
      { peakAlpha: .36, middleAlpha: .27, tailAlpha: .12 },
    ];
    return stages[Math.max(0, Math.min(stages.length - 1, Math.floor(stageIndex)))]!;
  }
  return { peakAlpha: .52, middleAlpha: .42, tailAlpha: .24 };
};

export const puzzle3ScreenTintSettings = (
  stageIndexValue: number,
): Puzzle2ScreenTintSettings => {
  const stages: readonly Puzzle2ScreenTintSettings[] = [
    { peakAlpha: 0, middleAlpha: 0, tailAlpha: 0 },
    { peakAlpha: .18, middleAlpha: .13, tailAlpha: .06 },
    { peakAlpha: .26, middleAlpha: .19, tailAlpha: .085 },
    { peakAlpha: .36, middleAlpha: .27, tailAlpha: .12 },
  ];
  const stageIndex = Number.isFinite(stageIndexValue)
    ? Math.max(0, Math.min(stages.length - 1, Math.floor(stageIndexValue)))
    : 0;
  return stages[stageIndex]!;
};

export interface Puzzle2PetalBloomSettings {
  readonly petalCount: number;
  readonly spreadScale: number;
  readonly sizeBoost: number;
  readonly waveDelayStepMs: number;
}

export const puzzle2PetalBloomSettings = (
  levelId: number,
  releaseTierValue: number,
): Puzzle2PetalBloomSettings => {
  const releaseTier = Math.max(1, Math.min(4, Math.round(releaseTierValue)));
  const sizeBoost = levelId === 4 ? Math.max(0, releaseTier - 2) : 0;
  return {
    petalCount: 12 + releaseTier * 4 + sizeBoost * 4,
    spreadScale: 1 + sizeBoost * .13,
    sizeBoost,
    waveDelayStepMs: sizeBoost * 30,
  };
};

export interface PuzzleGameplayDefinition {
  readonly mode: PuzzleGameplayMode;
  readonly label: string;
  readonly levelLabel: string;
  readonly levels: readonly LevelData[];
  readonly artworkLevelCount: number;
  readonly createStages: (levelId: number) => LevelData[];
  readonly stageDefinitions: (levelId: number) => readonly {
    columns: number;
    rows: number;
    numberOffset: number;
    progressOffset?: number;
  }[];
  readonly totalForLevel: (levelId: number) => number;
  readonly artworkSlotForStageCell: (
    stageIndex: number,
    cell: Cell,
    columns: number,
    rows: number,
    artworkColumns: number,
    artworkRows: number,
  ) => number;
  readonly milestoneIcon: 'puzzle-piece' | 'star';
  readonly minimumNumberHalo: boolean;
  readonly emphasizeEndpointCells: boolean;
  readonly ambiguousStepQuestionDelayMs: (levelId: number) => number | undefined;
  readonly chargeBehavior: LongConnectionChargeBehavior;
  readonly chargeCompletionEffect: (levelId: number) => PuzzleChargeCompletionEffect;
  readonly stageCompletionPresentation: (
    levelId: number,
  ) => PuzzleStageCompletionPresentation;
  readonly completionPresentation: PuzzleCompletionPresentation;
}

const PUZZLE_GAMEPLAY_DEFINITIONS: Record<PuzzleGameplayMode, PuzzleGameplayDefinition> = {
  puzzle: {
    mode: 'puzzle',
    label: '玩法1',
    levelLabel: '拼图',
    levels: PUZZLE_LEVELS,
    artworkLevelCount: PUZZLE_ARTWORK_LEVEL_COUNT,
    createStages: createPuzzleStages,
    stageDefinitions: puzzleStageDefinitions,
    totalForLevel: puzzleTotalForLevel,
    artworkSlotForStageCell: puzzleArtworkSlotForStageCell,
    milestoneIcon: 'puzzle-piece',
    minimumNumberHalo: false,
    emphasizeEndpointCells: false,
    ambiguousStepQuestionDelayMs: () => undefined,
    chargeBehavior: 'legacy',
    chargeCompletionEffect: () => 'none',
    stageCompletionPresentation: () => 'default',
    completionPresentation: 'piece-assembly',
  },
  puzzle2: {
    mode: 'puzzle2',
    label: '玩法2',
    levelLabel: '玩法2',
    levels: PUZZLE2_LEVELS,
    artworkLevelCount: PUZZLE2_ARTWORK_LEVEL_COUNT,
    createStages: createPuzzle2Stages,
    stageDefinitions: puzzle2StageDefinitions,
    totalForLevel: puzzle2TotalForLevel,
    artworkSlotForStageCell: puzzle2ArtworkSlotForStageCell,
    milestoneIcon: 'star',
    minimumNumberHalo: true,
    emphasizeEndpointCells: true,
    ambiguousStepQuestionDelayMs: puzzle2QuestionHintDelayMs,
    chargeBehavior: 'puzzle2-stage-capacity',
    chargeCompletionEffect: puzzle2ChargeCompletionEffect,
    stageCompletionPresentation: (levelId) => (
      levelId === 11 ? 'level-eleven-mosaic' : 'default'
    ),
    completionPresentation: 'fast-artwork-card',
  },
  puzzle3: {
    mode: 'puzzle3',
    label: '玩法3',
    levelLabel: '玩法3',
    levels: PUZZLE3_LEVELS,
    artworkLevelCount: PUZZLE3_ARTWORK_LEVEL_COUNT,
    createStages: createPuzzle3Stages,
    stageDefinitions: puzzle3StageDefinitions,
    totalForLevel: puzzle3TotalForLevel,
    artworkSlotForStageCell: puzzle2ArtworkSlotForStageCell,
    milestoneIcon: 'star',
    minimumNumberHalo: true,
    emphasizeEndpointCells: true,
    ambiguousStepQuestionDelayMs: () => 0,
    chargeBehavior: 'puzzle3-stage-final',
    chargeCompletionEffect: () => 'screen-tint',
    stageCompletionPresentation: () => 'level-eleven-mosaic',
    completionPresentation: 'fast-artwork-card',
  },
};

export const isPuzzleGameplayMode = (mode: GameplayMode): mode is PuzzleGameplayMode => (
  mode === 'puzzle' || mode === 'puzzle2' || mode === 'puzzle3'
);

export const puzzleGameplayDefinition = (
  mode: GameplayMode,
): PuzzleGameplayDefinition | undefined => (
  isPuzzleGameplayMode(mode) ? PUZZLE_GAMEPLAY_DEFINITIONS[mode] : undefined
);
