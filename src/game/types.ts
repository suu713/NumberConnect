import type { Puzzle2Level12ChargeEmission } from './puzzle2Level12Charge';

export enum BoardShape {
  Square = 0,
  Diamond = 1,
  Rectangle = 2,
  Level = 3,
  Hex = 4,
}

export const TOUCH_PREVIEW_SIZES = ['off', 'small', 'medium', 'large', 'zoom'] as const;
export type TouchPreviewSize = typeof TOUCH_PREVIEW_SIZES[number];

export const UI_THEMES = ['default', 'night'] as const;
export type UiTheme = typeof UI_THEMES[number];

export const INPUT_MODES = ['drag', 'click', 'auto-click'] as const;
export type InputMode = typeof INPUT_MODES[number];

export const GAMEPLAY_MODES = ['drawing', 'puzzle', 'puzzle2', 'puzzle3'] as const;
export type GameplayMode = typeof GAMEPLAY_MODES[number];

export type LongConnectionChargeBehavior =
  | 'legacy'
  | 'puzzle2-stage-capacity'
  | 'puzzle3-stage-final';

export const isTouchPreviewSize = (value: unknown): value is TouchPreviewSize => (
  typeof value === 'string' && (TOUCH_PREVIEW_SIZES as readonly string[]).includes(value)
);

export const isUiTheme = (value: unknown): value is UiTheme => (
  typeof value === 'string' && (UI_THEMES as readonly string[]).includes(value)
);

export const isInputMode = (value: unknown): value is InputMode => (
  typeof value === 'string' && (INPUT_MODES as readonly string[]).includes(value)
);

export const isGameplayMode = (value: unknown): value is GameplayMode => (
  typeof value === 'string' && (GAMEPLAY_MODES as readonly string[]).includes(value)
);

export const usesClickInput = (mode: InputMode): boolean => mode !== 'drag';

export interface Cell {
  x: number;
  y: number;
}

export interface LevelAlgorithmData {
  id: string;
  parameters: Record<string, unknown>;
}

export interface PowerUpTutorial {
  powerUp: 'watercolor-brush' | 'paint-bucket';
  targetNumber: number;
  message: string;
  completionMessage: string;
}

export interface LevelData {
  levelId: number;
  boardShape: BoardShape;
  rows: number;
  columns: number;
  activeCells: Cell[];
  solutionPath: Cell[];
  pathSource?: 'generated' | 'manual';
  hiddenCells?: Cell[];
  hiddenPowerUps?: Array<PowerUpTutorial['powerUp']>;
  powerUpTutorial?: PowerUpTutorial;
  algorithm?: LevelAlgorithmData;
  backgroundResourcePath?: string;
  createdAtUtc?: string;
  custom?: boolean;
}

export interface GameSettings {
  shape: BoardShape;
  squareSize: number;
  diamondSize: number;
  hexSize: number;
  rectangleSizeIndex: number;
  selectedLevelId: number;
  selectedPuzzleLevelId: number;
  selectedPuzzle2LevelId: number;
  selectedPuzzle3LevelId: number;
  gameplayMode: GameplayMode;
  hiddenPercent: number;
  maxHiddenRun: number;
  maxVisibleRun: number;
  targetCrossings: number;
  showNextNumber: boolean;
  showDifficultyScore: boolean;
  soundEnabled: boolean;
  inputMode: InputMode;
  uiTheme: UiTheme;
  touchPreviewSize: TouchPreviewSize;
  touchPreviewFollowsPointer: boolean;
}

export interface BoardNeighborhoodPreviewCell {
  index: number;
  offsetX: number;
  offsetY: number;
  value: number | null;
  center: boolean;
  inFocusRing: boolean;
}

export interface BoardNeighborhoodPreviewLine {
  fromIndex: number;
  toIndex: number;
}

export interface BoardNeighborhoodPreviewPointer {
  fromIndex: number;
  offsetX: number;
  offsetY: number;
}

export interface BoardViewportPreview {
  zoom: number;
  scrollX: number;
  scrollY: number;
  viewportWidthRatio: number;
  viewportHeightRatio: number;
  cellDiameterToStep: number;
  numberFontToCellDiameter: number;
}

export interface BoardNeighborhoodPreview {
  clientX: number;
  clientY: number;
  originClientX: number;
  originClientY: number;
  cells: BoardNeighborhoodPreviewCell[];
  lines: BoardNeighborhoodPreviewLine[];
  pointer: BoardNeighborhoodPreviewPointer | null;
  viewport?: BoardViewportPreview;
}

export interface BoardHoldScore {
  choiceQuantity: number;
  choiceScore: number;
  feasibleChoiceCount: number;
  extraScore: number;
  nextNumberDistance: number;
  reasoningBranchCount: number;
  reasoningBranchScore: number;
  actualScore: number;
  total: number;
  totalDigitScore: number;
  badgeScore: number;
}

export interface EndlessStageSettings {
  rows: number;
  columns: number;
  hiddenPercent: number;
  maxVisibleRun: number;
  maxHiddenRun: number;
  targetCrossings: number;
}

export type GameMode = 'normal' | 'endless';

export type BoardCollectibleKind = 'palette' | 'board' | 'brush' | 'extra' | 'bonus';

export interface BoardCollectibleReward {
  kind: BoardCollectibleKind;
  cell: Cell;
  playReward: boolean;
}

export interface BoardTutorialTrace {
  startIndex: number;
  endIndex: number;
  cycleDurationMs: number;
  loopTransitionMs: number;
  instructionOnly?: boolean;
  passiveFocusIndices?: number[];
  passiveQuestionIndex?: number;
  passiveHintDelayMs?: number;
  passiveHintFlashCount?: number;
  completionEmoji?: string;
  milestoneEmojis?: Array<{
    index: number;
    emoji: string;
    placement?: 'top-right' | 'left';
  }>;
  emphasisIndex?: number;
  instructionTitle?: string;
  instructionBody?: string;
  completionPraiseMessage?: string;
  completionInstructionTitle?: string;
  completionInstructionBody?: string;
  nextStepHintDelayMs?: number;
}

export type Puzzle2Level12Material =
  | 'level12-satin-porcelain'
  | 'level12-glazed-ceramic'
  | 'level12-matte-enamel';

export type PuzzleBallMaterial =
  | 'pom-pom'
  | 'water-drop'
  | 'glass-bead'
  | 'jelly'
  | 'cookie'
  | 'wood'
  | 'candy'
  | 'yarn-ball'
  | 'marshmallow'
  | 'dandelion'
  | 'vine'
  | 'cheese-ball'
  | 'sprinkle-candy'
  | 'terrazzo'
  | 'mother-of-pearl'
  | 'sugar-crystal'
  | Puzzle2Level12Material;

export interface LongConnectionChargeState {
  value: number;
  color: number;
  rolledBack: boolean;
  visible?: boolean;
  justFilled?: boolean;
  cycleCompleted?: boolean;
  completedFills?: number;
  fullWidth?: boolean;
  level12Visual?: Puzzle2Level12ChargeEmission;
}

export interface BoardSessionInput {
  level: LevelData;
  hiddenCells: Set<string>;
  numberOffset?: number;
  ballColor?: number;
  puzzleBallMaterial?: PuzzleBallMaterial;
  paletteCollectibleIndex?: number;
  boardCollectibleIndex?: number;
  brushCollectibleIndex?: number;
  extraCollectibleIndex?: number;
  bonusCollectibleIndex?: number;
  boardCollectibleTextureKey?: string;
  brushCollectibleTextureKey?: string;
  extraCollectibleTextureKey?: string;
  bonusCollectibleTextureKey?: string;
  artworkCellColors?: readonly number[];
  completionGemColors?: readonly string[];
  showNextNumber: boolean;
  showDifficultyScore: boolean;
  soundEnabled: boolean;
  inputMode: InputMode;
  touchPreviewRingDepth: 1 | 2;
  boardZoomEnabled: boolean;
  collectiblePresentation?: 'standard' | 'level-three';
  tutorialTrace?: BoardTutorialTrace;
  showMinimumNumberHalo?: boolean;
  emphasizeEndpointCells?: boolean;
  ambiguousStepQuestionDelayMs?: number;
  longConnectionChargeBehavior?: LongConnectionChargeBehavior;
  mode: GameMode;
  onProgress: (current: number, total: number) => void;
  onLongConnectionCharge?: (state: LongConnectionChargeState) => void;
  onCollectible?: (reward: BoardCollectibleReward) => void | Promise<void>;
  onWrong: (message: string) => void;
  onComplete: () => void;
  onTutorialFocusChange?: (active: boolean) => void;
  onNeighborhoodPreview?: (preview: BoardNeighborhoodPreview | null) => void;
  onHoldScore?: (score: BoardHoldScore | null) => void;
}

export const RECTANGLE_SIZES: ReadonlyArray<Readonly<Cell>> = [
  { x: 3, y: 5 },
  { x: 4, y: 6 },
  { x: 5, y: 8 },
  { x: 6, y: 10 },
  { x: 7, y: 12 },
];

export const DEFAULT_SETTINGS: GameSettings = {
  shape: BoardShape.Level,
  squareSize: 6,
  diamondSize: 6,
  hexSize: 6,
  rectangleSizeIndex: 1,
  selectedLevelId: 1,
  selectedPuzzleLevelId: 1,
  selectedPuzzle2LevelId: 1,
  selectedPuzzle3LevelId: 1,
  gameplayMode: 'drawing',
  hiddenPercent: 35,
  maxHiddenRun: 3,
  maxVisibleRun: 4,
  targetCrossings: 5,
  showNextNumber: true,
  showDifficultyScore: false,
  soundEnabled: true,
  inputMode: 'drag',
  uiTheme: 'default',
  touchPreviewSize: 'off',
  touchPreviewFollowsPointer: false,
};

export const cellKey = (cell: Cell): string => `${cell.x},${cell.y}`;

export const sameCell = (a: Cell, b: Cell): boolean => a.x === b.x && a.y === b.y;

export const backgroundUrl = (resourcePath?: string): string | undefined => {
  if (!resourcePath) return undefined;
  const name = resourcePath.split('/').pop();
  return name ? `./level-backgrounds/${name}.png` : undefined;
};
