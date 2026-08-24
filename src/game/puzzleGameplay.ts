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
import type {
  Cell,
  GameplayMode,
  LevelData,
  LongConnectionChargeBehavior,
} from './types';

export type PuzzleGameplayMode = Extract<GameplayMode, 'puzzle' | 'puzzle2'>;
export type PuzzleCompletionPresentation = 'piece-assembly' | 'fast-artwork-card';
export type PuzzleChargeCompletionEffect =
  | 'none'
  | 'screen-tint'
  | 'confetti'
  | 'soft-ripples'
  | 'soft-ripples-overlay'
  | 'star-burst';

const PUZZLE2_CHARGE_COMPLETION_EFFECTS: readonly PuzzleChargeCompletionEffect[] = [
  'none',
  'screen-tint',
  'confetti',
  'soft-ripples',
  'star-burst',
  'soft-ripples-overlay',
  'none',
  'none',
];

const puzzle2ChargeCompletionEffect = (levelId: number): PuzzleChargeCompletionEffect => {
  if (!Number.isInteger(levelId)) return 'none';
  return PUZZLE2_CHARGE_COMPLETION_EFFECTS[levelId - 1] ?? 'none';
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
    chargeBehavior: 'stage-progress-persistent',
    chargeCompletionEffect: puzzle2ChargeCompletionEffect,
    completionPresentation: 'fast-artwork-card',
  },
};

export const isPuzzleGameplayMode = (mode: GameplayMode): mode is PuzzleGameplayMode => (
  mode === 'puzzle' || mode === 'puzzle2'
);

export const puzzleGameplayDefinition = (
  mode: GameplayMode,
): PuzzleGameplayDefinition | undefined => (
  isPuzzleGameplayMode(mode) ? PUZZLE_GAMEPLAY_DEFINITIONS[mode] : undefined
);
