import Phaser from 'phaser';
import './styles.css';
import type { GameEventMap } from './app/GameEvents';
import { startLobbyAmbientNetwork } from './app/LobbyAmbientNetwork';
import { ScreenRouter, type ScreenName } from './app/ScreenRouter';
import { query } from './app/dom';
import { EventBus } from './core/events/EventBus';
import { artworkStageRegion } from './game/artworkStageRegion';
import { BoardScene } from './game/BoardScene';
import {
  dailyChallengeSeed,
  dailyChallengeStage,
  daysInMonth,
  formatDailyDateKey,
  isDailyDateKey,
  mondayFirstOffset,
  parseDailyDateKey,
} from './game/dailyChallenge';
import {
  DAILY_FLOWER_THEMES,
  dailyFlowerForMonth,
  flowerCartProgressForCompleted,
  julyGrowthProgressForCompleted,
  type DailyFlowerTheme,
  type JulyGrowthStage,
} from './game/dailyFlowerRewards';
import { getEndlessStageSettings } from './game/difficulty';
import { drawingLevelLabel, orderDrawingLevels } from './game/drawingLevelSequence';
import { selectHiddenCells } from './game/hidden';
import {
  LEVEL_ONE_ARTWORK_COLORS,
  LEVEL_ONE_ARTWORK_COLUMNS,
  LEVEL_ONE_ARTWORK_ROWS,
  levelOneArtworkColorForStageCell,
  levelOneArtworkCssColor,
} from './game/levelOneArtwork';
import {
  chooseLevelOneBrushCellIndex,
  chooseLevelOneBoardCellIndex,
  chooseLevelOnePaletteCellIndex,
  createLevelOneStages,
  LEVEL_ONE_BALL_COLOR,
  LEVEL_ONE_BOARD_STAGE_INDEX,
  LEVEL_ONE_BRUSH_STAGE_INDEX,
  LEVEL_ONE_PALETTE_STAGE_INDEX,
  LEVEL_ONE_STAGE_DEFINITIONS,
  LEVEL_ONE_TOTAL,
} from './game/levelOneStages';
import {
  createLevelOneOneStages,
  LEVEL_ONE_ONE_IDLE_HINT_DELAY_MS,
  LEVEL_ONE_ONE_LEVEL,
  LEVEL_ONE_ONE_LEVEL_ID,
  LEVEL_ONE_ONE_STAGE_DEFINITIONS,
  LEVEL_ONE_ONE_TOTAL,
  LEVEL_ONE_ONE_TUTORIAL_CYCLE_MS,
  LEVEL_ONE_ONE_TUTORIAL_END_INDEX,
  LEVEL_ONE_ONE_TUTORIAL_START_INDEX,
  LEVEL_ONE_ONE_TUTORIAL_TRANSITION_MS,
  levelOneOneStageProgressOffset,
} from './game/levelOneOneStages';
import {
  LEVEL_TWO_ARTWORK_COLORS,
  LEVEL_TWO_ARTWORK_COLUMNS,
  LEVEL_TWO_ARTWORK_ROWS,
  levelTwoArtworkColorForStageCell,
  levelTwoArtworkCssColor,
} from './game/levelTwoArtwork';
import {
  chooseLevelTwoBoardCellIndex,
  chooseLevelTwoBrushCellIndex,
  chooseLevelTwoPaletteCellIndex,
  createLevelTwoStages,
  LEVEL_TWO_BALL_COLOR,
  LEVEL_TWO_BOARD_STAGE_INDEX,
  LEVEL_TWO_BRUSH_STAGE_INDEX,
  LEVEL_TWO_PALETTE_STAGE_INDEX,
  LEVEL_TWO_STAGE_DEFINITIONS,
  LEVEL_TWO_TOTAL,
} from './game/levelTwoStages';
import {
  LEVEL_THREE_ARTWORK_COLORS,
  LEVEL_THREE_ARTWORK_COLUMNS,
  LEVEL_THREE_ARTWORK_ROWS,
  levelThreeArtworkColorForStageCell,
  levelThreeArtworkCssColor,
} from './game/levelThreeArtwork';
import {
  chooseLevelThreeBoardCellIndex,
  chooseLevelThreeBrushCellIndex,
  chooseLevelThreePaletteCellIndex,
  createLevelThreeStages,
  LEVEL_THREE_BALL_COLOR,
  LEVEL_THREE_BOARD_STAGE_INDEX,
  LEVEL_THREE_BRUSH_STAGE_INDEX,
  LEVEL_THREE_PALETTE_STAGE_INDEX,
  LEVEL_THREE_STAGE_DEFINITIONS,
  LEVEL_THREE_TOTAL,
} from './game/levelThreeStages';
import {
  LEVEL_FOUR_ARTWORK_COLORS,
  LEVEL_FOUR_ARTWORK_COLUMNS,
  LEVEL_FOUR_ARTWORK_ROWS,
  levelFourArtworkColorForStageCell,
  levelFourArtworkCssColor,
} from './game/levelFourArtwork';
import {
  LEVEL_FIVE_ARTWORK_COLORS,
  LEVEL_FIVE_ARTWORK_COLUMNS,
  LEVEL_FIVE_ARTWORK_ROWS,
  levelFiveArtworkColorForStageCell,
  levelFiveArtworkCssColor,
} from './game/levelFiveArtwork';
import {
  LEVEL_SIX_ARTWORK_COLORS,
  LEVEL_SIX_ARTWORK_COLUMNS,
  LEVEL_SIX_ARTWORK_ROWS,
  levelSixArtworkColorForStageCell,
  levelSixArtworkCssColor,
} from './game/levelSixArtwork';
import {
  LEVEL_SEVEN_ARTWORK_COLORS,
  LEVEL_SEVEN_ARTWORK_COLUMNS,
  LEVEL_SEVEN_ARTWORK_ROWS,
  levelSevenArtworkColorForStageCell,
  levelSevenArtworkCssColor,
} from './game/levelSevenArtwork';
import {
  LEVEL_EIGHT_ARTWORK_COLORS,
  LEVEL_EIGHT_ARTWORK_COLUMNS,
  LEVEL_EIGHT_ARTWORK_ROWS,
  levelEightArtworkColorForStageCell,
  levelEightArtworkCssColor,
} from './game/levelEightArtwork';
import { formatLives } from './game/lives';
import {
  LONG_CONNECTION_MAX_STEPS,
  longConnectionChargeFill,
} from './game/longConnectionCharge';
import { levelBallColor, levelBallColorCss } from './game/levelTheme';
import {
  choosePaintBucketReveal,
  chooseWatercolorReveal,
  type PowerUpId,
} from './game/powerUps';
import {
  PUZZLE_ARTWORK_LEVEL_COUNT,
} from './game/puzzleStages';
import {
  puzzle2ChargeCelebrationIsLimitedPerStage,
  puzzle2PetalBloomSettings,
  puzzle2ScreenTintSettings,
  puzzle2StageChargeCompletionEffect,
  puzzle3ScreenTintSettings,
  puzzle3StageChargeCompletionEffect,
  puzzleGameplayDefinition,
  type PuzzleChargeCompletionEffect,
  type PuzzleGameplayMode,
} from './game/puzzleGameplay';
import { puzzle2ArtworkDefinitionForLevel } from './game/puzzle2Artwork';
import {
  PUZZLE2_CHARGE_REWARD_STAR_COUNT,
  puzzle2FixedChargeFillCount,
  usesPuzzle2FixedChargeCycle,
} from './game/puzzle2Charge';
import {
  PUZZLE2_LEVEL_TWELVE_CHARGE_CONFIG,
  PUZZLE2_LEVEL_TWELVE_ID,
  puzzle2Level12EdgeProgress,
  puzzle2Level12EndpointPosition,
  puzzle2Level12StageVisualSettings,
} from './game/puzzle2Level12Charge';
import {
  PUZZLE2_LEVEL12_DEFAULT_MATERIAL,
  puzzle2Level12MaterialForKey,
  type Puzzle2Level12Material,
} from './game/puzzle2Level12Materials';
import { puzzle2StageChestProgressForLevel } from './game/puzzle2StageChest';
import { PUZZLE2_ARTWORK_LEVEL_COUNT } from './game/puzzle2Stages';
import { puzzle3ChargePraiseMessage } from './game/puzzle3Charge';
import {
  PUZZLE3_FINAL_LEVEL_ID,
  PUZZLE3_PENULTIMATE_LEVEL_ID,
  PUZZLE3_PENULTIMATE_MILESTONES,
  puzzle3BallMaterialForStage,
  puzzle3FinalArtworkRevealPercentage,
  puzzle3PenultimateProgressState,
} from './game/puzzle3Stages';
import {
  getNextLevelId,
  loadBuiltInLevels,
  loadCoinWallet,
  loadCompletedArtworkLevelIds,
  loadLevelCollection,
  loadSettings,
  saveCompletedArtworkLevelIds,
  saveCoinWallet,
  saveLevelCollection,
  saveSettings,
} from './game/storage';
import {
  BoardShape,
  cellKey,
  isGameplayMode,
  isInputMode,
  isTouchPreviewSize,
  isUiTheme,
  usesClickInput,
  type BoardCollectibleKind,
  type BoardCollectibleReward,
  type BoardNeighborhoodPreview,
  type BoardHoldScore,
  type BoardSessionInput,
  type Cell,
  type EndlessStageSettings,
  type GameMode,
  type GameSettings,
  type GameplayMode,
  type InputMode,
  type LevelData,
  type LongConnectionChargeState,
  type PowerUpTutorial,
  type PuzzleBallMaterial,
  type TouchPreviewSize,
  type UiTheme,
} from './game/types';
import {
  createVideoView,
  groupVideoViews,
  loadVideoViews,
  saveVideoViews,
  videoPlacementLabel,
  type VideoViewRecord,
} from './game/videoStats';
import { LevelEditorController } from './gameplay/editor';
import {
  advanceBeadProgress,
  advanceBeadSequence,
  beadJarLaunchInterval,
  loadBeadJarQueue,
  loadBeadPatterns,
  loadBeadSequence,
  loadCompletedBeadPatternIds,
  markBeadPatternCompleted,
  nextBeadsAcrossPatterns,
  orderedBeads,
  saveBeadJarQueue,
  saveBeadProgress,
  type BeadJarItem,
  type BeadPatternData,
  type BeadProgress,
} from './gameplay/beads';
import {
  collectionArtworkName,
  collectionArtworkResourcePath,
  collectionArtworkUrl,
} from './gameplay/collection/collectionArtwork';
import { generateEndlessLevel } from './gameplay/endless/generateEndlessLevel';

const UI_DESIGN_WIDTH = 750;
const UI_DESIGN_HEIGHT = 1334;
const UI_LOGICAL_WIDTH = 430;
const UI_LOGICAL_TO_DESIGN_SCALE = UI_DESIGN_WIDTH / UI_LOGICAL_WIDTH;

const syncFixedUiScale = (): void => {
  const designFitScale = Math.min(
    window.innerWidth / UI_DESIGN_WIDTH,
    window.innerHeight / UI_DESIGN_HEIGHT,
  );
  document.documentElement.style.setProperty(
    '--ui-scale',
    String(Math.max(0.01, designFitScale * UI_LOGICAL_TO_DESIGN_SCALE)),
  );
};

syncFixedUiScale();
window.addEventListener('resize', syncFixedUiScale);

const nextFrame = (): Promise<void> => new Promise((resolve) => requestAnimationFrame(() => resolve()));
const waitFor = (duration: number): Promise<void> => new Promise((resolve) => window.setTimeout(resolve, duration));
const preloadedArtworkImages = new Map<string, HTMLImageElement>();
const artworkImageDecodePromises = new Map<string, Promise<void>>();
const preloadArtworkImage = (imagePath: string): Promise<void> => {
  const existing = artworkImageDecodePromises.get(imagePath);
  if (existing) return existing;

  const image = new Image();
  image.decoding = 'async';
  image.src = imagePath;
  preloadedArtworkImages.set(imagePath, image);
  const ready = image.decode().catch(() => undefined);
  artworkImageDecodePromises.set(imagePath, ready);
  return ready;
};
const chargeColorCss = (color: number): string => (
  `#${(color & 0xffffff).toString(16).padStart(6, '0')}`
);
const readableArtworkTextColor = (color: number): string => {
  const red = color >> 16 & 0xff;
  const green = color >> 8 & 0xff;
  const blue = color & 0xff;
  return red * .299 + green * .587 + blue * .114 > 170
    ? '#19354a'
    : '#ffffff';
};
const paleChargeColorCss = (color: number, whiteMix = .76): string => {
  const mix = Math.max(0, Math.min(1, whiteMix));
  const channel = (shift: number): number => {
    const value = color >> shift & 0xff;
    return Math.round(value + (255 - value) * mix);
  };
  return `rgb(${channel(16)} ${channel(8)} ${channel(0)})`;
};
const puzzle2ChargeReleaseTier = (
  context?: PuzzleChargeCompletionContext,
): 1 | 2 | 3 | 4 => {
  if (!context || context.stageCount <= 1) return 1;
  const normalizedStage = Math.max(
    0,
    Math.min(1, context.stageIndex / (context.stageCount - 1)),
  );
  return Math.max(1, Math.min(4, Math.round(normalizedStage * 3) + 1)) as 1 | 2 | 3 | 4;
};
const LIFE_LOSS_DELAY_MS = 320;
const LIFE_LOSS_ANIMATION_MS = 860;
const LIFE_REVIVE_OVERLAY_FADE_MS = 180;
const LIFE_REVIVE_LAUNCH_DELAY_MS = 140;
const LIFE_REVIVE_FLIGHT_MS = 720;
const LIFE_REVIVE_ROW_SPACING_PX = 38;
const LIFE_REVIVE_HANDOFF_MS = 90;
const LIFE_REVIVE_LANDING_MS = 320;
const formatCompletionDuration = (durationMs: number): string => {
  const totalSeconds = Math.max(0, Math.floor(durationMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor(totalSeconds % 3600 / 60);
  const seconds = totalSeconds % 60;
  const padded = (value: number): string => String(value).padStart(2, '0');
  return hours > 0
    ? `${hours}:${padded(minutes)}:${padded(seconds)}`
    : `${padded(minutes)}:${padded(seconds)}`;
};
const ARTWORK_COMPLETION_REVEAL_CLASSES = [
  'is-active',
  'is-tools-intro',
  'is-tools-leaving',
  'is-artwork-mosaic-reveal',
  'is-artwork-direct-reveal',
  'is-stage-clusters',
  'is-clusters-joining',
  'is-stage-four-joining',
  'is-mosaic-forming',
  'is-artwork-revealing',
  'is-painting',
  'is-finished',
  'is-reward-ready',
  'is-leaving',
  'is-puzzle-artwork-reveal',
  'is-puzzle2-fast-reveal',
  'is-puzzle2-shining',
  'is-puzzle-assembling',
  'is-puzzle3-final-handoff',
  'is-square-artwork',
  'is-level-seven-clouded',
  'is-cloud-reveal',
  'is-cloud-dispersing',
  'has-completion-stats',
] as const;
const TOUCH_PREVIEW_ENTER_DURATION_MS = 240;
const TOUCH_PREVIEW_EXIT_DURATION_MS = 170;
const PRIMARY_ACTION_TRANSITION_DURATION_MS = 320;
const STAGE_ARTWORK_FORM_DURATION_MS = 420;
const STAGE_ARTWORK_WAVE_DURATION_MS = 360;
const STAGE_ARTWORK_HOLD_DURATION_MS = 180;
const STAGE_ARTWORK_FLIGHT_DURATION_MS = 500;
const STAGE_ARTWORK_SETTLE_DURATION_MS = 80;
const PUZZLE2_STAGE_RIPPLE_REVEAL_DURATION_MS = 720;
const PUZZLE2_STAGE_FOCUS_REVEAL_DURATION_MS = 900;
const PUZZLE2_STAGE_MOSAIC_IMAGE_DELAY_MS = 360;
const PUZZLE2_STAGE_MOSAIC_IMAGE_DURATION_MS = 280;
const PUZZLE2_LEVEL_ELEVEN_FINAL_STATE_HOLD_MS = 100;
const PUZZLE2_LEVEL_ELEVEN_NODE_TO_TILE_MS = 200;
const PUZZLE2_LEVEL_ELEVEN_MOSAIC_FORM_MS = 320;
const PUZZLE2_LEVEL_ELEVEN_MOSAIC_HOLD_MS = 100;
const PUZZLE2_LEVEL_ELEVEN_IMAGE_REVEAL_MS =
  PUZZLE2_STAGE_FOCUS_REVEAL_DURATION_MS;
const PUZZLE2_LEVEL_ELEVEN_IMAGE_HOLD_MS = 500;
const PUZZLE2_LEVEL_ELEVEN_IMAGE_FLIGHT_MS = 350;
const PUZZLE2_LEVEL_ELEVEN_LANDING_MS = 140;
const PUZZLE2_LEVEL_ELEVEN_COMPLETION_CLASS = 'is-puzzle2-level-eleven-stage-completing';
const PUZZLE2_LEVEL_ELEVEN_LANDING_CLASS = 'is-puzzle2-level-eleven-landing';
const PUZZLE2_LEVEL_FOUR_BOARD_SHRINK_DURATION_MS = (
  STAGE_ARTWORK_FORM_DURATION_MS + STAGE_ARTWORK_WAVE_DURATION_MS
);
const PUZZLE2_LEVEL_FOUR_BOARD_MASK_CLASS = 'is-puzzle2-stage-board-masked';
const RESULT_REVEAL_LEAD_IN_DURATION_MS = 150;
const ARTWORK_RESULT_REVEAL_DURATION_MS = 840;
const PUZZLE_RESULT_ASSEMBLY_DURATION_MS = 660;
const PUZZLE_RESULT_REVEAL_DURATION_MS = 600;
const PUZZLE2_RESULT_TRANSITION_DURATION_MS = 300;
const PUZZLE2_RESULT_CARD_ENTER_DURATION_MS = 480;
const PUZZLE2_RESULT_ARTWORK_HOLD_DURATION_MS = 720;
const PUZZLE2_RESULT_REWARD_SETTLE_DURATION_MS = 80;
const PUZZLE3_FINAL_VEIL_TRANSITION_MS = 300;
const PUZZLE3_FINAL_HANDOFF_DELAY_MS = Math.max(
  1,
  PUZZLE3_FINAL_VEIL_TRANSITION_MS - PUZZLE2_LEVEL_ELEVEN_LANDING_MS + 20,
);
const PUZZLE3_FINAL_HANDOFF_FLIGHT_MS = 640;
const PUZZLE3_FINAL_HANDOFF_BOARD_DELAY_MS = 410;
const PUZZLE3_LEVEL_COMPLETION_CELEBRATION_DELAY_MS = 260;
const PUZZLE3_LEVEL_COMPLETION_CELEBRATION_MS = 1350;
const PUZZLE2_CHARGE_COMPLETION_HOLD_DURATION_MS = 720;
const PUZZLE2_CHARGE_CYCLE_FADE_DURATION_MS = 620;
const PUZZLE2_CHARGE_COLLECTION_EFFECT_DURATION_MS = 460;
const PUZZLE2_PROGRESSIVE_CHARGE_EFFECT_DURATIONS_MS = [620, 760, 900, 1200] as const;
const PUZZLE2_CONFETTI_EFFECT_DURATION_MS = 1300;
const PUZZLE2_SPIRAL_STAR_EFFECT_DURATION_MS = 1080;
const PUZZLE2_PETAL_BLOOM_EFFECT_DURATION_MS = 1180;
const PUZZLE2_CONFETTI_RIBBONS_PER_SIDE = 12;
const PUZZLE2_CONFETTI_COLORS = [
  '#ff7676',
  '#ffd45f',
  '#62b9f5',
  '#74d49a',
  '#ad91ee',
  '#ff91bb',
  '#ffa85b',
  '#62d1c8',
] as const;
interface Puzzle2RewardEffectColor {
  readonly color: string;
  readonly glow: string;
}
const PUZZLE2_REWARD_STAR_PALETTE = [
  { color: '#ffd45f', glow: '#fff1a8' },
  { color: '#ff86b8', glow: '#ffd9e9' },
  { color: '#7e9df5', glow: '#dce6ff' },
  { color: '#63d5bd', glow: '#d4f8f0' },
  { color: '#aa84ef', glow: '#eadcff' },
  { color: '#ff9b62', glow: '#ffe0ce' },
] as const satisfies readonly Puzzle2RewardEffectColor[];
const PUZZLE2_REWARD_RIPPLE_PALETTE = [
  { color: '#56c8ff', glow: '#d5f3ff' },
  { color: '#68a5f4', glow: '#dae9ff' },
  { color: '#9784ed', glow: '#e8e0ff' },
  { color: '#58d3c2', glow: '#d5f8f3' },
] as const satisfies readonly Puzzle2RewardEffectColor[];
const applyPuzzle2RewardEffectColor = (
  element: HTMLElement,
  paletteColor: Puzzle2RewardEffectColor,
): void => {
  element.style.color = paletteColor.color;
  element.style.setProperty('--long-charge-effect-color', paletteColor.color);
  element.style.setProperty('--long-charge-effect-pale-color', paletteColor.glow);
};
const RESULT_TITLE_HOLD_DURATION_MS = 280;
const RESULT_REWARD_SETTLE_DURATION_MS = 200;
const POWER_UP_FLIGHT_DURATION_MS = 420;
const POWER_UP_RETURN_DURATION_MS = 360;
const BEAD_FLIGHT_DURATION_MS = 500;
const BEAD_RAPID_DEFAULT_INTERVAL_MS = 100;
const COLLECTION_MIN_LEVELS = 7;
const COLLECTION_PROGRESS_KEY = 'number-connect.collection-route.v1';
const DAILY_COMPLETION_KEY = 'number-connect.daily-completed.v1';
const ENDLESS_RUN_KEY = 'number-connect.endless-run.v1';
const REVIVE_LIFE_COUNT = 3;
const LEVEL_COMPLETION_COIN_REWARD = 20;

const applyUiTheme = (theme: UiTheme): void => {
  document.documentElement.dataset.theme = theme;
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute(
    'content',
    theme === 'default' ? '#fff4e3' : '#111823',
  );
};

const loadCollectionCompletedCount = (): number => {
  try {
    const value = Number(window.localStorage.getItem(COLLECTION_PROGRESS_KEY));
    return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
  } catch {
    return 0;
  }
};

const saveCollectionCompletedCount = (count: number): void => {
  try {
    window.localStorage.setItem(COLLECTION_PROGRESS_KEY, String(Math.max(0, Math.floor(count))));
  } catch {
    // Collection progress remains available for the current session when storage is unavailable.
  }
};

const loadCompletedDailyChallenges = (): Set<string> => {
  try {
    const stored = JSON.parse(window.localStorage.getItem(DAILY_COMPLETION_KEY) ?? '[]') as unknown;
    return new Set(Array.isArray(stored) ? stored.filter(isDailyDateKey) : []);
  } catch {
    return new Set();
  }
};

const saveCompletedDailyChallenges = (dates: ReadonlySet<string>): void => {
  try {
    window.localStorage.setItem(DAILY_COMPLETION_KEY, JSON.stringify([...dates].sort()));
  } catch {
    // Daily completion remains available for the current session when storage is unavailable.
  }
};

interface EndlessRunState {
  active: boolean;
  stage: number;
  lives: number;
  seed: number;
  bestStage: number;
}

const defaultEndlessRunState = (): EndlessRunState => ({
  active: false,
  stage: 1,
  lives: 3,
  seed: 1,
  bestStage: 1,
});

const loadEndlessRunState = (): EndlessRunState => {
  try {
    const stored = JSON.parse(window.localStorage.getItem(ENDLESS_RUN_KEY) ?? '{}') as Partial<EndlessRunState>;
    const stage = Number.isFinite(Number(stored.stage)) ? Math.max(1, Math.floor(Number(stored.stage))) : 1;
    const lives = Number.isFinite(Number(stored.lives)) ? Math.max(0, Math.floor(Number(stored.lives))) : 3;
    const seed = Number.isFinite(Number(stored.seed)) ? Math.max(1, Math.floor(Number(stored.seed))) : 1;
    const bestStage = Number.isFinite(Number(stored.bestStage))
      ? Math.max(stage, Math.floor(Number(stored.bestStage)))
      : stage;
    return { active: stored.active === true, stage, lives, seed, bestStage };
  } catch {
    return defaultEndlessRunState();
  }
};

const saveEndlessRunState = (state: EndlessRunState): void => {
  try {
    window.localStorage.setItem(ENDLESS_RUN_KEY, JSON.stringify(state));
  } catch {
    // Endless progress remains available for the current session when storage is unavailable.
  }
};

const initialEndlessRunState = loadEndlessRunState();

const COLLECTION_ARTWORK_LABELS: Record<string, string> = {
  apple: '苹果乐园',
  banana: '香蕉派对',
  orange: '橙子星球',
  grapes: '葡萄庄园',
  basket: '丰收画篮',
  pineapple: '菠萝海岸',
};

const collectionArtworkLabel = (index: number): string =>
  COLLECTION_ARTWORK_LABELS[collectionArtworkName(index)] ?? `画册 ${index + 1}`;

interface RoutePoint { x: number; y: number }

const roundedRoutePath = (points: RoutePoint[], radius = 20): string => {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let path = `M ${points[0].x} ${points[0].y}`;
  for (let index = 1; index < points.length - 1; index += 1) {
    const previous = points[index - 1];
    const current = points[index];
    const next = points[index + 1];
    const incomingLength = Math.hypot(current.x - previous.x, current.y - previous.y) || 1;
    const outgoingLength = Math.hypot(next.x - current.x, next.y - current.y) || 1;
    const cornerRadius = Math.min(radius, incomingLength * 0.35, outgoingLength * 0.35);
    const before = {
      x: current.x - (current.x - previous.x) / incomingLength * cornerRadius,
      y: current.y - (current.y - previous.y) / incomingLength * cornerRadius,
    };
    const after = {
      x: current.x + (next.x - current.x) / outgoingLength * cornerRadius,
      y: current.y + (next.y - current.y) / outgoingLength * cornerRadius,
    };
    path += ` L ${before.x} ${before.y} Q ${current.x} ${current.y} ${after.x} ${after.y}`;
  }
  const last = points[points.length - 1];
  return `${path} L ${last.x} ${last.y}`;
};

type ResultContext = 'normal' | 'collection' | 'daily' | 'endless-stage' | 'life-depleted' | 'editor-playtest';
type PlayContext = 'normal' | 'collection' | 'daily' | 'editor-playtest' | 'bead';
type LevelPickerSource = 'play-header' | 'settings-lobby' | 'settings-play';
type ArtworkTemplateLevelId = 1 | 2 | 3;
type ArtworkLevelId = typeof LEVEL_ONE_ONE_LEVEL_ID | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
type CompendiumArtworkLevelId = 4 | 5 | 6;
type PuzzleArtworkLevelId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
type FavoritesTab = 'album' | 'beads' | 'trophies';

interface CompendiumArtworkDetails {
  title: string;
  alt: string;
}

const COMPENDIUM_ARTWORK_LEVEL_IDS = [4, 5, 6] as const satisfies readonly CompendiumArtworkLevelId[];

const COMPENDIUM_ARTWORK_DETAILS: Record<CompendiumArtworkLevelId, CompendiumArtworkDetails> = {
  4: { title: '罗马晴径', alt: '晴日花园小径尽头的罗马斗兽场' },
  5: { title: '威尼斯花岸', alt: '鲜花阳台与贡多拉相映的威尼斯水巷' },
  6: { title: '巴黎午后', alt: '埃菲尔铁塔旁的巴黎街角咖啡馆' },
};

const CLASSIC_DAILY_FLOWER_EMOJI_NAMES = new Set(['荷花', '向日葵']);

const renderDailyFlowerIcon = (icon: HTMLElement, flower: DailyFlowerTheme): void => {
  const useClassicEmoji = CLASSIC_DAILY_FLOWER_EMOJI_NAMES.has(flower.name);
  icon.classList.toggle('is-classic-flower-emoji', useClassicEmoji);
  icon.dataset.flowerShape = flower.shape;
  icon.textContent = useClassicEmoji ? flower.symbol : '';
};

const applyDailyFlowerPalette = (element: HTMLElement, flower: DailyFlowerTheme): void => {
  element.style.setProperty('--daily-flower-petal', flower.petal);
  element.style.setProperty('--daily-flower-accent', flower.accent);
  element.style.setProperty('--daily-flower-center', flower.center);
  element.style.setProperty('--daily-flower-leaf', flower.leaf);
};

const julyGrowthCollectibleSymbol = (stage: JulyGrowthStage): string => {
  if (stage === 'flower') return '🪷';
  if (stage === 'basket') return '🧺';
  return '';
};

const FLOWER_CART_REVEAL_ORDER = [3, 1, 5, 2, 4, 0, 7, 6, 8] as const;

interface ArtworkCollectibleTheme {
  boardLabel: string;
  brushLabel: string;
  boardTextureKey: string;
  brushTextureKey: string;
  boardIconPath: string;
  brushIconPath: string;
  extraLabel?: string;
  extraTextureKey?: string;
  extraIconPath?: string;
  bonusLabel?: string;
  bonusTextureKey?: string;
  bonusIconPath?: string;
}

const isArtworkLevelId = (levelId: number): levelId is ArtworkLevelId => (
  Number.isInteger(levelId) && levelId >= LEVEL_ONE_ONE_LEVEL_ID && levelId <= 8
);

const isCompendiumArtworkLevelId = (levelId: number): levelId is CompendiumArtworkLevelId => (
  levelId === 4 || levelId === 5 || levelId === 6
);

const artworkTemplateLevelId = (levelId: ArtworkLevelId): ArtworkTemplateLevelId => (
  levelId === LEVEL_ONE_ONE_LEVEL_ID
    ? 1
    : ((levelId - 1) % 3) + 1
) as ArtworkTemplateLevelId;

const artworkStageDefinitions = (levelId: ArtworkLevelId) => (
  levelId === LEVEL_ONE_ONE_LEVEL_ID
    ? LEVEL_ONE_ONE_STAGE_DEFINITIONS
    : artworkTemplateLevelId(levelId) === 1
      ? LEVEL_ONE_STAGE_DEFINITIONS
      : artworkTemplateLevelId(levelId) === 2
        ? LEVEL_TWO_STAGE_DEFINITIONS
        : LEVEL_THREE_STAGE_DEFINITIONS
);

const artworkStageProgressOffset = (
  levelId: ArtworkLevelId,
  stageIndex: number,
): number => (
  levelId === LEVEL_ONE_ONE_LEVEL_ID
    ? levelOneOneStageProgressOffset(stageIndex)
    : artworkStageDefinitions(levelId)[stageIndex]?.numberOffset ?? 0
);

const puzzleStageProgressOffset = (definition?: {
  numberOffset: number;
  progressOffset?: number;
}): number => definition?.progressOffset ?? definition?.numberOffset ?? 0;

const artworkTotal = (levelId: ArtworkLevelId): number => (
  levelId === LEVEL_ONE_ONE_LEVEL_ID
    ? LEVEL_ONE_ONE_TOTAL
    : artworkTemplateLevelId(levelId) === 1
      ? LEVEL_ONE_TOTAL
      : artworkTemplateLevelId(levelId) === 2
        ? LEVEL_TWO_TOTAL
        : LEVEL_THREE_TOTAL
);

const artworkBallColor = (levelId: ArtworkLevelId): number => (
  levelId === LEVEL_ONE_ONE_LEVEL_ID
    ? levelBallColor(4)
    : levelId > 3
      ? levelBallColor(levelId)
      : levelId === 1
        ? LEVEL_ONE_BALL_COLOR
        : levelId === 2
          ? LEVEL_TWO_BALL_COLOR
          : LEVEL_THREE_BALL_COLOR
);

const artworkPaletteStageIndex = (levelId: ArtworkLevelId): number | undefined => (
  levelId === LEVEL_ONE_ONE_LEVEL_ID
    ? undefined
    : artworkTemplateLevelId(levelId) === 1
      ? LEVEL_ONE_PALETTE_STAGE_INDEX
      : artworkTemplateLevelId(levelId) === 2
        ? LEVEL_TWO_PALETTE_STAGE_INDEX
        : LEVEL_THREE_PALETTE_STAGE_INDEX
);

const artworkHasSecondaryCollectibles = (levelId: ArtworkLevelId): boolean => (
  levelId !== LEVEL_ONE_ONE_LEVEL_ID && levelId <= 8
);

const artworkCollectibleTheme = (
  levelId: ArtworkLevelId,
): ArtworkCollectibleTheme | undefined => {
  if (levelId === 4) {
    return {
      boardLabel: '蘑菇小屋',
      brushLabel: '白兔',
      boardTextureKey: 'level-four-cottage-collectible',
      brushTextureKey: 'level-four-rabbit-collectible',
      boardIconPath: './ui/collectibles/mushroom-cottage-cutout.png',
      brushIconPath: './ui/collectibles/forest-rabbit-cutout.png',
    };
  }
  if (levelId === 5) {
    return {
      boardLabel: '苹果篮',
      brushLabel: '松鼠',
      boardTextureKey: 'level-five-basket-collectible',
      brushTextureKey: 'level-five-squirrel-collectible',
      boardIconPath: './ui/collectibles/apple-basket-cutout.png',
      brushIconPath: './ui/collectibles/apple-squirrel-cutout.png',
    };
  }
  if (levelId === 6) {
    return {
      boardLabel: '森林灯笼',
      brushLabel: '小浣熊',
      boardTextureKey: 'level-six-lantern-collectible',
      brushTextureKey: 'level-six-raccoon-collectible',
      boardIconPath: './ui/collectibles/forest-acorn-lantern-cutout.png',
      brushIconPath: './ui/collectibles/raccoon-leaf-canoe-cutout.png',
      extraLabel: '睡莲',
      extraTextureKey: 'level-six-water-lily-collectible',
      extraIconPath: './ui/collectibles/twilight-water-lily-cutout.png',
    };
  }
  if (levelId === 7) {
    return {
      boardLabel: '狐狸',
      brushLabel: '提篮兔子',
      boardTextureKey: 'level-seven-fox-collectible',
      brushTextureKey: 'level-seven-rabbit-collectible',
      boardIconPath: './ui/collectibles/tropical-fox-cutout.png',
      brushIconPath: './ui/collectibles/tropical-basket-rabbit-cutout.png',
      extraLabel: '松鼠',
      extraTextureKey: 'level-seven-squirrel-collectible',
      extraIconPath: './ui/collectibles/tropical-squirrel-cutout.png',
    };
  }
  if (levelId === 8) {
    return {
      boardLabel: '变色龙',
      brushLabel: '青蛙',
      boardTextureKey: 'level-eight-chameleon-collectible',
      brushTextureKey: 'level-eight-frog-collectible',
      boardIconPath: './ui/collectibles/tropical-chameleon-cutout.png',
      brushIconPath: './ui/collectibles/tropical-frog-cutout.png',
      extraLabel: '白鸟',
      extraTextureKey: 'level-eight-bird-collectible',
      extraIconPath: './ui/collectibles/tropical-white-bird-cutout.png',
      bonusLabel: '灌木小兔',
      bonusTextureKey: 'level-eight-rabbit-collectible',
      bonusIconPath: './ui/collectibles/tropical-shy-rabbit-cutout.png',
    };
  }
  return undefined;
};

const artworkBrushStageIndex = (levelId: ArtworkLevelId): number | undefined => {
  if (levelId === LEVEL_ONE_ONE_LEVEL_ID) return undefined;
  if (!artworkHasSecondaryCollectibles(levelId)) return undefined;
  const templateLevelId = artworkTemplateLevelId(levelId);
  return templateLevelId === 1
    ? LEVEL_ONE_BRUSH_STAGE_INDEX
    : templateLevelId === 2
      ? LEVEL_TWO_BRUSH_STAGE_INDEX
      : LEVEL_THREE_BRUSH_STAGE_INDEX;
};

const artworkBoardStageIndex = (levelId: ArtworkLevelId): number | undefined => {
  if (levelId === LEVEL_ONE_ONE_LEVEL_ID) return undefined;
  if (!artworkHasSecondaryCollectibles(levelId)) return undefined;
  const templateLevelId = artworkTemplateLevelId(levelId);
  return templateLevelId === 1
    ? LEVEL_ONE_BOARD_STAGE_INDEX
    : templateLevelId === 2
      ? LEVEL_TWO_BOARD_STAGE_INDEX
      : LEVEL_THREE_BOARD_STAGE_INDEX;
};

const artworkExtraStageIndex = (levelId: ArtworkLevelId): number | undefined => (
  levelId === 6
    ? 3
    : levelId === 7 || levelId === 8
      ? 1
      : undefined
);

const artworkBonusStageIndex = (levelId: ArtworkLevelId): number | undefined => (
  levelId === 8 ? 2 : undefined
);

const artworkImagePath = (levelId: ArtworkLevelId): string | undefined => {
  if (levelId === LEVEL_ONE_ONE_LEVEL_ID) return './风景/威尼斯-大运河/3.png';
  if (levelId === 1) return './风景/威尼斯-大运河/1.png';
  if (levelId === 2) return './风景/巴黎-埃菲尔铁塔/1.png';
  if (levelId === 3) return './风景/维也纳-美泉宫/1.png';
  if (levelId === 4) return './风景/罗马-斗兽场/1.png';
  if (levelId === 5) return './风景/威尼斯-大运河/2.png';
  if (levelId === 6) return './风景/巴黎-埃菲尔铁塔/2.png';
  if (levelId === 7) return './风景/维也纳-美泉宫/2.png';
  if (levelId === 8) return './风景/罗马-斗兽场/2.png';
  return undefined;
};


const isPuzzleArtworkLevelId = (levelId: number): levelId is PuzzleArtworkLevelId => (
  Number.isInteger(levelId)
  && levelId >= 1
  && levelId <= Math.max(PUZZLE_ARTWORK_LEVEL_COUNT, PUZZLE2_ARTWORK_LEVEL_COUNT)
);

const puzzleArtworkLevelId = (levelId: PuzzleArtworkLevelId): ArtworkLevelId => {
  if (levelId === 9) return 5;
  if (levelId === 10) return 6;
  return (
    levelId === 6
      ? 7
      : levelId === 7 || levelId === 8 || levelId === 11 || levelId === 12
        ? 4
        : levelId + 3
  ) as ArtworkLevelId;
};

const puzzleArtworkImagePath = (levelId: PuzzleArtworkLevelId): string => (
  artworkImagePath(puzzleArtworkLevelId(levelId)) ?? './风景/罗马-斗兽场/1.png'
);

const puzzleArtworkImagePathForMode = (
  gameplayMode: PuzzleGameplayMode,
  levelId: PuzzleArtworkLevelId,
): string => (
  gameplayMode === 'puzzle2' || gameplayMode === 'puzzle3'
    ? puzzle2ArtworkDefinitionForLevel(levelId).imagePath
    : puzzleArtworkImagePath(levelId)
);

const puzzleBallMaterialForLevel = (levelId: number): PuzzleBallMaterial | undefined => {
  if (levelId === 2) return 'pom-pom';
  if (levelId === 3) return 'water-drop';
  if (levelId === 4 || levelId === 6) return 'glass-bead';
  if (levelId === 5) return 'jelly';
  return undefined;
};

const createArtworkStages = (levelId: ArtworkLevelId, source: LevelData): LevelData[] => {
  if (levelId === LEVEL_ONE_ONE_LEVEL_ID) return createLevelOneOneStages(source);
  const templateLevelId = artworkTemplateLevelId(levelId);
  if (templateLevelId === 1) return createLevelOneStages(source);
  if (templateLevelId === 2) return createLevelTwoStages(source);
  return createLevelThreeStages(source);
};

const chooseArtworkPaletteCellIndex = (levelId: ArtworkLevelId, cellCount: number): number => {
  const templateLevelId = artworkTemplateLevelId(levelId);
  if (templateLevelId === 1) return chooseLevelOnePaletteCellIndex(cellCount);
  if (templateLevelId === 2) return chooseLevelTwoPaletteCellIndex(cellCount);
  return chooseLevelThreePaletteCellIndex(cellCount);
};

const chooseArtworkBoardCellIndex = (levelId: ArtworkLevelId, cellCount: number): number => {
  const templateLevelId = artworkTemplateLevelId(levelId);
  if (templateLevelId === 1) return chooseLevelOneBoardCellIndex(cellCount);
  if (templateLevelId === 2) return chooseLevelTwoBoardCellIndex(cellCount);
  return chooseLevelThreeBoardCellIndex(cellCount);
};

const chooseArtworkBrushCellIndex = (levelId: ArtworkLevelId, cellCount: number): number => {
  const templateLevelId = artworkTemplateLevelId(levelId);
  if (templateLevelId === 1) return chooseLevelOneBrushCellIndex(cellCount);
  if (templateLevelId === 2) return chooseLevelTwoBrushCellIndex(cellCount);
  return chooseLevelThreeBrushCellIndex(cellCount);
};

const chooseDistinctArtworkCellIndex = (
  cellCount: number,
  preferredRatio: number,
  occupied: readonly (number | undefined)[],
): number | undefined => {
  const normalizedCount = Math.max(0, Math.floor(cellCount));
  if (normalizedCount === 0) return undefined;
  const minimum = normalizedCount > 2 ? 1 : 0;
  const maximum = normalizedCount > 2
    ? Math.max(minimum, Math.min(normalizedCount - 2, Math.floor((normalizedCount - 1) * .58)))
    : normalizedCount - 1;
  const preferred = Math.max(
    minimum,
    Math.min(maximum, Math.round((normalizedCount - 1) * preferredRatio)),
  );
  const occupiedSet = new Set(occupied.filter((index): index is number => index !== undefined));
  const candidates = Array.from(
    { length: Math.max(0, maximum - minimum + 1) },
    (_, offset) => minimum + offset,
  ).filter((index) => !occupiedSet.has(index));
  candidates.sort((left, right) => (
    Math.abs(left - preferred) - Math.abs(right - preferred)
    || left - right
  ));
  return candidates[0];
};

const artworkColorForStageCell = (
  levelId: ArtworkLevelId,
  stageIndex: number,
  cell: Cell,
  columns: number,
  rows: number,
): number => {
  if (levelId === LEVEL_ONE_ONE_LEVEL_ID) {
    return levelFourArtworkColorForStageCell(stageIndex, cell, columns, rows);
  }
  if (levelId === 1) {
    return levelOneArtworkColorForStageCell(stageIndex, cell, columns, rows);
  }
  if (levelId === 2) {
    return levelTwoArtworkColorForStageCell(stageIndex, cell, columns, rows);
  }
  if (levelId === 3) {
    return levelThreeArtworkColorForStageCell(stageIndex, cell, columns, rows);
  }
  if (levelId === 4) {
    return levelFourArtworkColorForStageCell(stageIndex, cell, columns, rows);
  }
  if (levelId === 5) {
    return levelFiveArtworkColorForStageCell(stageIndex, cell, columns, rows);
  }
  if (levelId === 6) {
    return levelSixArtworkColorForStageCell(stageIndex, cell, columns, rows);
  }
  if (levelId === 7) {
    return levelSevenArtworkColorForStageCell(stageIndex, cell, columns, rows);
  }
  if (levelId === 8) {
    return levelEightArtworkColorForStageCell(stageIndex, cell, columns, rows);
  }
  return artworkBallColor(levelId);
};

interface ArtworkMosaicDefinition {
  colors: readonly number[];
  columns: number;
  rows: number;
  cssColor: (color: number) => string;
}

const artworkMosaicDefinition = (
  levelId: ArtworkLevelId,
): ArtworkMosaicDefinition | undefined => {
  if (levelId === LEVEL_ONE_ONE_LEVEL_ID) {
    return {
      colors: LEVEL_FOUR_ARTWORK_COLORS,
      columns: LEVEL_FOUR_ARTWORK_COLUMNS,
      rows: LEVEL_FOUR_ARTWORK_ROWS,
      cssColor: levelFourArtworkCssColor,
    };
  }
  if (levelId === 1) {
    return {
      colors: LEVEL_ONE_ARTWORK_COLORS,
      columns: LEVEL_ONE_ARTWORK_COLUMNS,
      rows: LEVEL_ONE_ARTWORK_ROWS,
      cssColor: levelOneArtworkCssColor,
    };
  }
  if (levelId === 2) {
    return {
      colors: LEVEL_TWO_ARTWORK_COLORS,
      columns: LEVEL_TWO_ARTWORK_COLUMNS,
      rows: LEVEL_TWO_ARTWORK_ROWS,
      cssColor: levelTwoArtworkCssColor,
    };
  }
  if (levelId === 3) {
    return {
      colors: LEVEL_THREE_ARTWORK_COLORS,
      columns: LEVEL_THREE_ARTWORK_COLUMNS,
      rows: LEVEL_THREE_ARTWORK_ROWS,
      cssColor: levelThreeArtworkCssColor,
    };
  }
  if (levelId === 4) {
    return {
      colors: LEVEL_FOUR_ARTWORK_COLORS,
      columns: LEVEL_FOUR_ARTWORK_COLUMNS,
      rows: LEVEL_FOUR_ARTWORK_ROWS,
      cssColor: levelFourArtworkCssColor,
    };
  }
  if (levelId === 5) {
    return {
      colors: LEVEL_FIVE_ARTWORK_COLORS,
      columns: LEVEL_FIVE_ARTWORK_COLUMNS,
      rows: LEVEL_FIVE_ARTWORK_ROWS,
      cssColor: levelFiveArtworkCssColor,
    };
  }
  if (levelId === 6) {
    return {
      colors: LEVEL_SIX_ARTWORK_COLORS,
      columns: LEVEL_SIX_ARTWORK_COLUMNS,
      rows: LEVEL_SIX_ARTWORK_ROWS,
      cssColor: levelSixArtworkCssColor,
    };
  }
  if (levelId === 7) {
    return {
      colors: LEVEL_SEVEN_ARTWORK_COLORS,
      columns: LEVEL_SEVEN_ARTWORK_COLUMNS,
      rows: LEVEL_SEVEN_ARTWORK_ROWS,
      cssColor: levelSevenArtworkCssColor,
    };
  }
  if (levelId === 8) {
    return {
      colors: LEVEL_EIGHT_ARTWORK_COLORS,
      columns: LEVEL_EIGHT_ARTWORK_COLUMNS,
      rows: LEVEL_EIGHT_ARTWORK_ROWS,
      cssColor: levelEightArtworkCssColor,
    };
  }
  return undefined;
};

const puzzleArtworkColorForStageCell = (
  gameplayMode: PuzzleGameplayMode,
  levelId: PuzzleArtworkLevelId,
  stageIndex: number,
  cell: Cell,
  columns: number,
  rows: number,
): number => {
  const artworkLevelId = puzzleArtworkLevelId(levelId);
  const definition = gameplayMode === 'puzzle2' || gameplayMode === 'puzzle3'
    ? puzzle2ArtworkDefinitionForLevel(levelId)
    : artworkMosaicDefinition(artworkLevelId);
  if (!definition) return artworkBallColor(artworkLevelId);
  const gameplay = puzzleGameplayDefinition(gameplayMode);
  if (!gameplay) return artworkBallColor(artworkLevelId);
  const slot = gameplay.artworkSlotForStageCell(
    stageIndex,
    cell,
    columns,
    rows,
    definition.columns,
    definition.rows,
  );
  return definition.colors[slot]
    ?? definition.colors[0]
    ?? artworkBallColor(artworkLevelId);
};

interface ArtworkStageRun {
  levelId: ArtworkLevelId;
  sourceLevel: LevelData;
  stages: LevelData[];
  index: number;
  transitioning: boolean;
  revealingArtworkStage: boolean;
  paletteCellIndex?: number;
  paletteCollected: boolean;
  paletteProgressRevealed: boolean;
  palettePolished: boolean;
  boardCellIndex?: number;
  boardCollected: boolean;
  brushCellIndex?: number;
  brushCollected: boolean;
  extraCellIndex?: number;
  extraCollected: boolean;
  bonusCellIndex?: number;
  bonusCollected: boolean;
}

interface PuzzleStageRun {
  gameplayMode: PuzzleGameplayMode;
  levelId: number;
  sourceLevel: LevelData;
  stages: LevelData[];
  index: number;
  transitioning: boolean;
  revealingStage: boolean;
  completedStages: number;
  chargeRewardStarsClaimed: number;
  chargeRewardStarsLit: number;
  chargeCelebrationStageIndex?: number;
  chargeFillStageIndex: number;
  chargeFillsInStage: number;
}

interface PuzzleChargeCompletionContext {
  levelId: number;
  stageIndex: number;
  stageCount: number;
  totalNumbers: number;
}

interface ClientPoint {
  x: number;
  y: number;
}

const powerUpTransform = (
  point: ClientPoint,
  anchor: ClientPoint,
  rotation: number,
  scale: number,
): string => `translate3d(${point.x - anchor.x}px, ${point.y - anchor.y}px, 0) rotate(${rotation}deg) scale(${scale})`;

const powerUpFlightKeyframes = (
  start: ClientPoint,
  end: ClientPoint,
  anchor: ClientPoint,
  startRotation: number,
  endRotation: number,
  startScale: number,
  endScale: number,
): Keyframe[] => {
  const distance = Math.hypot(end.x - start.x, end.y - start.y);
  const direction = end.x >= start.x ? 1 : -1;
  const control = {
    x: (start.x + end.x) * 0.5 + direction * Math.min(46, 14 + distance * 0.05),
    y: Math.min(start.y, end.y) - Math.min(112, 34 + distance * 0.13),
  };
  return [0, 0.22, 0.48, 0.74, 1].map((progress) => {
    const inverse = 1 - progress;
    const point = {
      x: inverse * inverse * start.x + 2 * inverse * progress * control.x + progress * progress * end.x,
      y: inverse * inverse * start.y + 2 * inverse * progress * control.y + progress * progress * end.y,
    };
    return {
      offset: progress,
      transform: powerUpTransform(
        point,
        anchor,
        startRotation + (endRotation - startRotation) * progress,
        startScale + (endScale - startScale) * progress,
      ),
    };
  });
};

interface TouchPreviewVisibilityAnimation {
  fromScale: number;
  fromOpacity: number;
  toScale: number;
  toOpacity: number;
  duration: number;
  hideOnComplete: boolean;
  startTime?: number;
}

class NumberConnectApp {
  private readonly appShell = query<HTMLElement>('#app');
  private readonly screenRouter = new ScreenRouter();
  private readonly primaryActionButton = query<HTMLButtonElement>('#primary-action-button');
  private readonly primaryActionLabel = query<HTMLElement>('#primary-action-label');
  private readonly events = new EventBus<GameEventMap>();
  private readonly playScreen = query<HTMLElement>('#play-screen');
  private readonly longConnectionCharge = query<HTMLElement>('#long-connection-charge');
  private readonly playCoinBalance = query<HTMLElement>('#play-coin-balance');
  private readonly gameHost = query<HTMLElement>('#game-host');
  private readonly playLevelButton = query<HTMLButtonElement>('#play-level-button');
  private readonly levelLabel = query<HTMLElement>('#play-level-label');
  private readonly progressCounter = query<HTMLElement>('#progress-counter');
  private readonly progressLabel = query<HTMLElement>('#play-progress');
  private readonly levelProgressTrack = query<HTMLElement>('#level-progress-track');
  private readonly levelProgressFill = query<HTMLElement>('#level-progress-fill');
  private readonly levelProgressStars = Array.from(
    this.levelProgressTrack.querySelectorAll<HTMLElement>('.level-progress-star'),
  );
  private readonly puzzleProgressFrame = query<HTMLElement>('#puzzle-progress-frame');
  private readonly puzzleProgressFramePieces = Array.from(
    this.puzzleProgressFrame.querySelectorAll<HTMLElement>('[data-puzzle-piece]'),
  );
  private readonly puzzleProgressFrameCanvas = query<HTMLElement>(
    '.puzzle-progress-frame-canvas',
  );
  private readonly levelProgressBoardMarker = query<HTMLElement>('#level-progress-board-marker');
  private readonly levelProgressBrushMarker = query<HTMLElement>('#level-progress-brush-marker');
  private readonly levelProgressBoardSpecialIcon = query<HTMLImageElement>(
    '#level-progress-board-special-icon',
  );
  private readonly levelProgressBrushSpecialIcon = query<HTMLImageElement>(
    '#level-progress-brush-special-icon',
  );
  private readonly levelProgressExtraMarker = query<HTMLElement>('#level-progress-extra-marker');
  private readonly levelProgressExtraSpecialIcon = query<HTMLImageElement>(
    '#level-progress-extra-special-icon',
  );
  private readonly levelProgressBonusMarker = query<HTMLElement>('#level-progress-bonus-marker');
  private readonly levelProgressBonusSpecialIcon = query<HTMLImageElement>(
    '#level-progress-bonus-special-icon',
  );
  private readonly levelThreeArtworkPaletteProgress = query<HTMLElement>(
    '#level-three-artwork-palette-progress',
  );
  private readonly levelOneMissionDialog = query<HTMLDialogElement>('#level-one-mission-dialog');
  private readonly artworkMissionKicker = query<HTMLElement>('#artwork-mission-kicker');
  private readonly artworkMissionTitle = query<HTMLElement>('#level-one-mission-title');
  private readonly artworkMissionDescription = query<HTMLElement>('#level-one-mission-description');
  private readonly artworkMissionItems = query<HTMLElement>('#artwork-mission-items');
  private readonly artworkMissionPaletteItem = query<HTMLElement>('#artwork-mission-palette-item');
  private readonly artworkMissionBoardItem = query<HTMLElement>('#artwork-mission-board-item');
  private readonly artworkMissionBrushItem = query<HTMLElement>('#artwork-mission-brush-item');
  private readonly artworkMissionItemsJoinA = query<HTMLElement>('#artwork-mission-items-join-a');
  private readonly artworkMissionItemsJoinB = query<HTMLElement>('#artwork-mission-items-join-b');
  private readonly artworkMissionPreviewImage = query<HTMLImageElement>('#artwork-mission-preview-image');
  private readonly levelOnePaintingReveal = query<HTMLElement>('#level-one-painting-reveal');
  private readonly artworkPaintingRevealTitle = query<HTMLElement>('#artwork-painting-reveal-title');
  private readonly artworkCompletionStats = query<HTMLElement>('#artwork-completion-stats');
  private readonly artworkCompletionTime = query<HTMLElement>('#artwork-completion-time');
  private readonly artworkCompletionErrorsRow = query<HTMLElement>(
    '#artwork-completion-errors-row',
  );
  private readonly artworkCompletionErrors = query<HTMLElement>('#artwork-completion-errors');
  private readonly artworkCompletionLevelRow = query<HTMLElement>(
    '#artwork-completion-level-row',
  );
  private readonly artworkCompletionLevel = query<HTMLElement>('#artwork-completion-level');
  private readonly puzzle2StageChestProgress = query<HTMLElement>(
    '#puzzle2-stage-chest-progress',
  );
  private readonly puzzle2StageChestCount = query<HTMLElement>('#puzzle2-stage-chest-count');
  private readonly puzzle2StageChestHint = query<HTMLElement>('#puzzle2-stage-chest-hint');
  private readonly puzzle2StageChestTrack = query<HTMLElement>('#puzzle2-stage-chest-track');
  private readonly puzzle2StageChestSteps = Array.from(
    this.puzzle2StageChestTrack.querySelectorAll<HTMLElement>('i'),
  );
  private readonly artworkCompletionCoinReward = query<HTMLElement>(
    '#artwork-completion-coin-reward',
  );
  private readonly artworkCompletionContinueButton = query<HTMLButtonElement>(
    '#artwork-completion-continue-button',
  );
  private readonly puzzleCompletionArtwork = query<SVGSVGElement>('#puzzle-completion-artwork');
  private readonly artworkPaintingRevealCanvas = query<HTMLElement>(
    '.level-one-painting-reveal-canvas',
  );
  private readonly puzzleCompletionImages = Array.from(
    this.puzzleCompletionArtwork.querySelectorAll<SVGImageElement>('image'),
  );
  private readonly artworkMosaicGrid = query<HTMLElement>('#artwork-mosaic-grid');
  private readonly artworkStageClusters = query<HTMLElement>('#artwork-stage-clusters');
  private readonly artworkPaintingRevealBase = query<HTMLImageElement>(
    '.level-one-painting-reveal-base',
  );
  private readonly artworkPaintingRevealColorImage = query<HTMLImageElement>(
    '.level-one-painting-reveal-color img',
  );
  private readonly holdScoreFormula = query<HTMLElement>('#hold-score-formula');
  private readonly holdScoreTotal = query<HTMLElement>('#hold-score-total');
  private readonly holdScoreChoice = query<HTMLElement>('#hold-score-choice');
  private readonly holdScoreDistance = query<HTMLElement>('#hold-score-distance');
  private readonly holdScoreBranch = query<HTMLElement>('#hold-score-branch');
  private readonly holdScoreBadge = query<HTMLElement>('#hold-score-badge');
  private readonly holdScoreDigits = query<HTMLElement>('#hold-score-digits');
  private readonly holdScoreExtra = query<HTMLElement>('#hold-score-extra');
  private readonly holdScoreFeasible = query<HTMLElement>('#hold-score-feasible');
  private readonly livesLabel = query<HTMLElement>('#play-lives');
  private readonly powerUpStatus = query<HTMLElement>('#power-up-status');
  private readonly quickCompleteStageButton = query<HTMLButtonElement>(
    '#quick-complete-stage-button',
  );
  private readonly undoStepButton = query<HTMLButtonElement>('#undo-step-button');
  private readonly watercolorBrushButton = query<HTMLButtonElement>('#watercolor-brush-button');
  private readonly paintBucketButton = query<HTMLButtonElement>('#paint-bucket-button');
  private readonly powerUpTutorial = query<HTMLElement>('#power-up-tutorial');
  private readonly powerUpTutorialMessage = query<HTMLElement>('#power-up-tutorial-message');
  private readonly solutionToggle = query<HTMLInputElement>('#solution-toggle');
  private readonly touchPreview = query<HTMLElement>('#touch-preview');
  private readonly touchPreviewSurface = query<HTMLElement>('#touch-preview-surface');
  private readonly touchPreviewBoard = query<HTMLElement>('#touch-preview-board');
  private readonly touchPreviewCells = query<HTMLElement>('#touch-preview-cells');
  private readonly touchPreviewPathLines = query<SVGGElement>('#touch-preview-path-lines');
  private readonly touchPreviewPointerLine = query<SVGLineElement>('#touch-preview-pointer-line');
  private readonly touchPreviewViewport = query<HTMLElement>('#touch-preview-viewport');
  private readonly touchPreviewSizeControl = query<HTMLElement>('#touch-preview-size');
  private readonly inputModeControl = query<HTMLElement>('#settings-input-mode');
  private readonly gameplayModeControl = query<HTMLElement>('#settings-gameplay-mode');
  private readonly uiThemeControl = query<HTMLElement>('#settings-theme');
  private readonly resultOverlay = query<HTMLElement>('#result-overlay');
  private readonly resultTitle = query<HTMLElement>('#result-title');
  private readonly resultMessage = query<HTMLElement>('#result-message');
  private readonly resultCoinReward = query<HTMLElement>('#result-coin-reward');
  private readonly resultReward = query<HTMLElement>('#result-reward');
  private readonly resultActions = query<HTMLElement>('#result-actions');
  private readonly restartButton = query<HTMLButtonElement>('#restart-button');
  private readonly nextButton = query<HTMLButtonElement>('#next-button');
  private readonly resultLobbyButton = query<HTMLButtonElement>('#result-lobby-button');
  private readonly levelPickerDialog = query<HTMLDialogElement>('#level-picker-dialog');
  private readonly levelPickerGrid = query<HTMLElement>('#level-picker-grid');
  private readonly settingsDialog = query<HTMLDialogElement>('#settings-dialog');
  private readonly settingsSelectedLevel = query<HTMLElement>('#settings-selected-level');
  private readonly settingsRestartButton = query<HTMLButtonElement>('#settings-restart-button');
  private readonly compendiumArtworkDialog = query<HTMLDialogElement>('#compendium-artwork-dialog');
  private readonly compendiumArtworkImage = query<HTMLImageElement>('#compendium-artwork-image');
  private readonly compendiumArtworkTitle = query<HTMLElement>('#compendium-artwork-title');
  private readonly videoStatsDialog = query<HTMLDialogElement>('#video-stats-dialog');
  private readonly videoStatsCount = query<HTMLElement>('#video-stats-count');
  private readonly videoStatsTotal = query<HTMLElement>('#video-stats-total');
  private readonly videoStatsEmpty = query<HTMLElement>('#video-stats-empty');
  private readonly videoStatsList = query<HTMLOListElement>('#video-stats-list');
  private readonly beadBoard = query<HTMLElement>('#bead-pattern-board');
  private readonly beadScreen = query<HTMLElement>('#bead-screen');
  private readonly beadBackButton = query<HTMLButtonElement>('#bead-back-button');
  private readonly beadPatternName = query<HTMLElement>('#bead-pattern-name');
  private readonly beadProgressText = query<HTMLElement>('#bead-progress-text');
  private readonly beadProgressFill = query<HTMLElement>('#bead-progress-fill');
  private readonly beadStatus = query<HTMLElement>('#bead-screen-status');
  private readonly beadPlacementOverlay = query<HTMLElement>('#bead-placement-overlay');
  private readonly beadJarButton = query<HTMLButtonElement>('#bead-jar-button');
  private readonly beadJarContents = query<HTMLElement>('#bead-jar-contents');
  private readonly beadJarCount = query<HTMLElement>('#bead-jar-count');
  private readonly beadStartButton = query<HTMLButtonElement>('#bead-start-button');
  private readonly beadGalleryButton = query<HTMLButtonElement>('#bead-gallery-button');
  private readonly beadGalleryCount = query<HTMLElement>('#bead-gallery-count');
  private readonly collectionScreen = query<HTMLElement>('#collection-screen');
  private readonly collectionRoute = query<HTMLElement>('#collection-route');
  private readonly collectionRouteLines = query<SVGSVGElement>('#collection-route-lines');
  private readonly collectionRouteBase = query<SVGPathElement>('#collection-route-base');
  private readonly collectionRouteComplete = query<SVGPathElement>('#collection-route-complete');
  private readonly collectionRouteProgress = query<HTMLElement>('#collection-route-progress');
  private readonly dailyScreen = query<HTMLElement>('#daily-screen');
  private readonly dailyCalendarGrid = query<HTMLElement>('#daily-calendar-grid');
  private readonly dailyMonthLabel = query<HTMLElement>('#daily-month-label');
  private readonly dailyCompleteCount = query<HTMLElement>('#daily-complete-count');
  private readonly dailyMonthTotal = query<HTMLElement>('#daily-month-total');
  private readonly dailyFlowerCart = query<HTMLElement>('#daily-flower-cart');
  private readonly dailyFlowerName = query<HTMLElement>('#daily-flower-name');
  private readonly dailyProgressTrack = query<HTMLElement>('#daily-progress-track');
  private readonly dailyProgressFill = query<HTMLElement>('#daily-progress-fill');
  private readonly dailyGrowthMilestones = query<HTMLElement>('#daily-growth-milestones');
  private readonly dailyCompleteStageButton = query<HTMLButtonElement>('#daily-complete-stage-button');
  private readonly dailyCompleteStageLabel = query<HTMLElement>('#daily-complete-stage-label');
  private readonly dailyCompleteStageTarget = query<HTMLElement>('#daily-complete-stage-target');
  private readonly dailyRewardDialog = query<HTMLDialogElement>('#daily-reward-dialog');
  private readonly dailyRewardVisual = query<HTMLElement>('#daily-reward-visual');
  private readonly dailyRewardTitle = query<HTMLElement>('#daily-reward-title');
  private readonly dailyRewardDetail = query<HTMLElement>('#daily-reward-detail');
  private readonly dailyPlayButton = query<HTMLButtonElement>('#daily-play-button');
  private readonly dailyNextMonthButton = query<HTMLButtonElement>('#daily-next-month');
  private readonly gardenScreen = query<HTMLElement>('#garden-screen');
  private readonly gardenFlowerBed = query<HTMLElement>('#garden-flower-bed');
  private readonly gardenSpeciesCount = query<HTMLElement>('#garden-species-count');
  private readonly gardenOverviewCopy = query<HTMLElement>('#garden-overview-copy');
  private readonly gardenTotalDays = query<HTMLElement>('#garden-total-days');
  private readonly endlessCurrentStage = query<HTMLElement>('#endless-current-stage');
  private readonly endlessCurrentLives = query<HTMLElement>('#endless-current-lives');
  private readonly endlessBestStage = query<HTMLElement>('#endless-best-stage');
  private readonly endlessStartButton = query<HTMLButtonElement>('#endless-start-button');
  private readonly favoritesAlbumTab = query<HTMLButtonElement>('#favorites-album-tab');
  private readonly favoritesBeadTab = query<HTMLButtonElement>('#favorites-bead-tab');
  private readonly favoritesTrophyTab = query<HTMLButtonElement>('#favorites-trophy-tab');
  private readonly favoritesAlbumPanel = query<HTMLElement>('#favorites-album-panel');
  private readonly favoritesBeadPanel = query<HTMLElement>('#favorites-bead-panel');
  private readonly favoritesTrophyPanel = query<HTMLElement>('#favorites-trophy-panel');
  private readonly favoritesAlbumGrid = query<HTMLElement>('#favorites-album-grid');
  private readonly favoritesBeadGrid = query<HTMLElement>('#favorites-bead-grid');
  private readonly favoritesTrophyGrid = query<HTMLElement>('#favorites-trophy-grid');
  private readonly favoritesSummaryTitle = query<HTMLElement>('#favorites-summary-title');
  private readonly favoritesSummaryCount = query<HTMLElement>('#favorites-summary-count');
  private readonly beadGalleryDialog = query<HTMLDialogElement>('#bead-gallery-dialog');
  private readonly beadGalleryTotal = query<HTMLElement>('#bead-gallery-total');
  private readonly beadGalleryEmpty = query<HTMLElement>('#bead-gallery-empty');
  private readonly beadGalleryGrid = query<HTMLElement>('#bead-gallery-grid');
  private readonly beadGalleryListView = query<HTMLElement>('#bead-gallery-list-view');
  private readonly beadGalleryDetail = query<HTMLElement>('#bead-gallery-detail');
  private readonly beadGalleryDetailName = query<HTMLElement>('#bead-gallery-detail-name');
  private readonly beadGalleryDetailSize = query<HTMLElement>('#bead-gallery-detail-size');
  private readonly beadGalleryDetailImage = query<HTMLImageElement>('#bead-gallery-detail-image');

  private builtInLevels: LevelData[] = [];
  private levels: LevelData[] = [];
  private settings: GameSettings = loadSettings();
  private coinWallet = loadCoinWallet();
  private mode: GameMode = 'normal';
  private stage = initialEndlessRunState.stage;
  private lives = 3;
  private editorPlaytestErrorCount = 0;
  private endlessSeed = initialEndlessRunState.seed;
  private endlessSessionActive = initialEndlessRunState.active;
  private endlessLives = initialEndlessRunState.lives;
  private endlessHighScore = initialEndlessRunState.bestStage;
  private currentScreen: ScreenName = 'lobby';
  private primaryActionTransition?: Animation;
  private primaryActionTransitionToken = 0;
  private artworkPaletteMotionToken = 0;
  private artworkPaletteAbsorptionAnimation?: Animation;
  private currentLevel?: LevelData;
  private currentProgress = 0;
  private currentTotal = 0;
  private artworkStageRun?: ArtworkStageRun;
  private puzzleStageRun?: PuzzleStageRun;
  private settingsContext: 'lobby' | 'play' = 'lobby';
  private levelPickerSource: LevelPickerSource = 'play-header';
  private resultContext: ResultContext = 'normal';
  private resultActionBusy = false;
  private lifePresentationToken = 0;
  private lifeLossSequence: Promise<void> = Promise.resolve();
  private currentRunStartedAt = performance.now();
  private currentRunCompletedAt?: number;
  private currentRunErrorCount = 0;
  private currentLevelCoinReward = 0;
  private longConnectionChargeCompletionTimer?: number;
  private pendingLongConnectionChargeState?: LongConnectionChargeState;
  private longConnectionChargeEffectElement?: HTMLElement;
  private longConnectionChargeEffectTimer?: number;
  private puzzle3LevelTenChargeStageKey?: string;
  private puzzle3LevelTenRetainedChargeColor?: number;
  private puzzle3LevelTenReverseChargeActive = false;
  private puzzle3LevelTenReverseChargeValue = 0;
  private puzzle2Level12StageKey?: string;
  private puzzle2Level12BaseColor?: number;
  private puzzle2Level12ErrorTimer?: number;
  private puzzle2Level12StageCompletionTimer?: number;
  private puzzle2Level12StageCompletionResolve?: (completed: boolean) => void;
  private puzzle2Level12Endpoint?: HTMLElement;
  private puzzle2Level12ProgressAnimationFrame?: number;
  private puzzle2Level12DisplayedProgress = 0;
  private puzzle2Level12TargetProgress = 0;
  private puzzle2Level12Material: Puzzle2Level12Material = (
    PUZZLE2_LEVEL12_DEFAULT_MATERIAL
  );
  private solutionRevealed = false;
  private animatingPowerUp?: PowerUpId;
  private paintBucketSelectionActive = false;
  private activePowerUpTutorial?: PowerUpTutorial;
  private completedPowerUpTutorial?: PowerUpTutorial;
  private powerUpTutorialToken = 0;
  private powerUpMessage?: string;
  private powerUpMessageTone: 'neutral' | 'active' | 'success' = 'neutral';
  private videoViews: VideoViewRecord[] = loadVideoViews();
  private playContext: PlayContext = 'normal';
  private beadPatterns: BeadPatternData[] = [];
  private completedBeadPatternIds = new Set<string>();
  private beadPattern?: BeadPatternData;
  private beadProgress?: BeadProgress;
  private currentBeadReward: BeadJarItem[] = [];
  private beadJar: BeadJarItem[] = [];
  private beadRewardAnimating = false;
  private beadJarInFlight = 0;
  private beadJarLaunchIntervalMs = BEAD_RAPID_DEFAULT_INTERVAL_MS;
  private readonly completedBeadFlights = new Set<number>();
  private beadPatternFinishing = false;
  private beadJarPressHeld = false;
  private beadJarLongPressTriggered = false;
  private beadJarPressTimer?: number;
  private collectionCompletedCount = loadCollectionCompletedCount();
  private completedArtworkLevelIds = loadCompletedArtworkLevelIds();
  private currentCollectionIndex = 0;
  private dailyCalendarMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1, 12);
  private dailyChallengeDateKey = formatDailyDateKey(new Date());
  private completedDailyChallenges = loadCompletedDailyChallenges();
  private dailyChallengeProfile?: EndlessStageSettings;
  private favoritesTab: FavoritesTab = 'album';
  private activeNeighborhoodPreview: BoardNeighborhoodPreview | null = null;
  private manualTouchPreviewPosition?: { left: number; top: number };
  private touchPreviewDrag?: { pointerId: number; offsetX: number; offsetY: number };
  private touchPreviewViewportDrag?: { pointerId: number; offsetX: number; offsetY: number };
  private touchPreviewViewportGeometry?: {
    contentLeft: number;
    contentTop: number;
    contentWidth: number;
    contentHeight: number;
    frameWidth: number;
    frameHeight: number;
  };
  private activeGameTouchPointerId?: number;
  private touchPreviewVisibilityAnimation?: TouchPreviewVisibilityAnimation;
  private touchPreviewVisibilityFrame?: number;
  private touchPreviewVisibilityScale = 0.08;
  private touchPreviewVisibilityOpacity = 0;
  private touchPreviewHiding = false;
  private touchPreviewLastOrigin?: { x: number; y: number };
  private readonly touchPreviewCellNodes = new Map<number, HTMLElement>();
  private readonly touchPreviewPathLineNodes = new Map<string, SVGLineElement>();
  private touchPreviewTargetPosition?: { left: number; top: number };
  private touchPreviewRenderedPosition?: { left: number; top: number };
  private touchPreviewPositionFrame?: number;
  private touchPreviewLastFrameTime?: number;

  private readonly boardScene = new BoardScene();
  private readonly game: Phaser.Game;
  private readonly editor: LevelEditorController;

  public constructor() {
    applyUiTheme(this.settings.uiTheme);
    startLobbyAmbientNetwork();
    this.game = new Phaser.Game({
      type: Phaser.CANVAS,
      parent: this.gameHost,
      width: 640,
      height: 620,
      transparent: true,
      backgroundColor: 'rgba(0,0,0,0)',
      render: { antialias: true, roundPixels: false },
      scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH },
      input: {
        activePointers: 1,
        touch: { capture: true },
        windowEvents: true,
      },
      scene: [this.boardScene],
    });
    this.editor = new LevelEditorController(query<HTMLElement>('#editor-screen'), {
      getLevels: () => this.levels,
      getNextLevelId: () => getNextLevelId(this.levels),
      onLevelsChange: (levels) => {
        saveLevelCollection(levels);
        this.refreshLevels();
        this.refreshLevelOptions();
      },
      onPlaytest: (level) => void this.startEditorPlaytest(level),
      onBack: () => this.backToLobby(),
    });
    window.addEventListener('resize', () => requestAnimationFrame(() => {
      this.syncBeadCellSize();
      if (!this.collectionScreen.hidden) this.renderCollectionPath();
      if (this.isTouchPreviewEnabled()) {
        this.renderNeighborhoodPreview(this.activeNeighborhoodPreview);
      }
      this.repositionTouchPreview();
      this.repositionPowerUpTutorial();
    }));
    window.addEventListener('keydown', (event) => {
      this.handlePuzzle2Level12MaterialHotkey(event);
    });
  }

  private handlePuzzle2Level12MaterialHotkey(event: KeyboardEvent): void {
    const target = event.target;
    if (
      event.defaultPrevented
      || event.ctrlKey
      || event.metaKey
      || event.altKey
      || document.querySelector('dialog[open]')
      || target instanceof HTMLInputElement
      || target instanceof HTMLTextAreaElement
      || target instanceof HTMLSelectElement
      || (target instanceof HTMLElement && target.isContentEditable)
    ) return;

    const material = puzzle2Level12MaterialForKey(event.key);
    const run = this.puzzleStageRun;
    if (
      !material
      || this.currentScreen !== 'play'
      || !run
      || run.gameplayMode !== 'puzzle2'
      || run.levelId !== PUZZLE2_LEVEL_TWELVE_ID
    ) return;

    if (this.boardScene.setPuzzle2Level12Material(material)) {
      this.puzzle2Level12Material = material;
    }
  }

  public async initialize(): Promise<void> {
    const [builtInLevels, beadPatterns] = await Promise.all([
      loadBuiltInLevels(),
      loadBeadPatterns(),
      this.boardScene.whenReady(),
    ]);
    const beadSequence = loadBeadSequence(beadPatterns);
    this.builtInLevels = builtInLevels;
    this.beadPatterns = beadPatterns;
    this.beadPattern = beadSequence.pattern;
    this.beadProgress = beadSequence.progress;
    this.beadJar = loadBeadJarQueue(beadPatterns, beadSequence.progress);
    this.completedBeadPatternIds = new Set(loadCompletedBeadPatternIds(beadPatterns));
    this.refreshLevels();
    this.renderCoinBalance();
    this.bindLobby();
    this.bindPlayControls();
    this.bindSettings();
    this.editor.bind();
    this.refreshLevelOptions();
    this.renderVideoStats();
    this.renderBeadScreen();
    this.renderDailyCalendar();
    this.renderGarden();
    this.renderEndlessHub();
    this.renderFavoritesScreen();
    this.renderTouchPreviewState();
    this.renderInputMode();
  }

  private uiVisualScale(): number {
    if (this.appShell.classList.contains('is-editor-fullscreen')) return 1;
    const logicalWidth = this.appShell.offsetWidth;
    const visualWidth = this.appShell.getBoundingClientRect().width;
    return logicalWidth > 0 && visualWidth > 0 ? visualWidth / logicalWidth : 1;
  }

  private bindLobby(): void {
    this.primaryActionButton.addEventListener('click', () => {
      if (this.currentScreen === 'lobby') void this.startNormalMode();
      else if (this.currentScreen === 'daily') void this.startDailyChallenge(this.dailyChallengeDateKey);
      else if (this.currentScreen === 'endless') void this.startEndlessMode();
    });
    query('#start-button').addEventListener('click', () => void this.startNormalMode());
    query('#endless-button').addEventListener('click', () => this.openEndlessHub());
    query('#bead-mode-button').addEventListener('click', () => this.openBeadMode());
    query('#daily-challenge-entry-button').addEventListener('click', () => this.openDailyChallenge());
    query('#collection-back-button').addEventListener('click', () => this.backToLobby());
    query('#collection-gallery-button').addEventListener('click', () => this.openBeadGallery());
    this.beadBackButton.addEventListener('click', () => this.closeBeadMode());
    this.beadStartButton.addEventListener('click', () => void this.startBeadLevel());
    this.beadJarButton.addEventListener('pointerdown', (event) => this.handleBeadJarPointerDown(event));
    this.beadJarButton.addEventListener('pointerup', (event) => this.handleBeadJarPointerUp(event));
    this.beadJarButton.addEventListener('pointercancel', () => this.cancelBeadJarPress());
    this.beadJarButton.addEventListener('lostpointercapture', () => this.cancelBeadJarPress());
    this.beadJarButton.addEventListener('click', (event) => {
      if (event.detail === 0) void this.placeNextBeadFromJar();
    });
    this.beadJarButton.addEventListener('contextmenu', (event) => event.preventDefault());
    this.beadGalleryButton.addEventListener('click', () => this.openBeadGallery());
    query('#bead-gallery-close').addEventListener('click', () => this.beadGalleryDialog.close());
    query('#bead-gallery-detail-back').addEventListener('click', () => this.showBeadGalleryList());
    this.beadGalleryDialog.addEventListener('click', (event) => {
      if (event.target === this.beadGalleryDialog) this.beadGalleryDialog.close();
    });
    query('#challenge-button').addEventListener('click', () => this.openDailyChallenge());
    query('#night-editor-button').addEventListener('click', () => this.openEditor());
    query('#lobby-settings-button').addEventListener('click', () => this.openSettings('lobby'));
    query('#default-start-button').addEventListener('click', () => void this.startNormalMode());
    query('#default-bead-mode-button').addEventListener('click', () => this.openBeadMode());
    query('#default-daily-challenge-button').addEventListener('click', () => this.openDailyChallenge());
    query('#default-editor-button').addEventListener('click', () => this.openEditor());
    query('#default-garden-button').addEventListener('click', () => this.openGarden());
    query('#default-compendium-button').addEventListener('click', () => this.openFavorites());
    query('#default-lobby-settings-button').addEventListener('click', () => this.openSettings('lobby'));
    query('#daily-back-button').addEventListener('click', () => this.backToLobby());
    query('#daily-previous-month').addEventListener('click', () => this.shiftDailyCalendarMonth(-1));
    this.dailyNextMonthButton.addEventListener('click', () => this.shiftDailyCalendarMonth(1));
    query('#daily-today-button').addEventListener('click', () => {
      const today = new Date();
      this.dailyCalendarMonth = new Date(today.getFullYear(), today.getMonth(), 1, 12);
      this.dailyChallengeDateKey = formatDailyDateKey(today);
      this.renderDailyCalendar();
    });
    query('#daily-settings-button').addEventListener('click', () => this.openSettings('lobby'));
    this.dailyCompleteStageButton.addEventListener('click', () => this.completeCurrentDailyRewardStage());
    query('#daily-reward-close').addEventListener('click', () => this.dailyRewardDialog.close());
    this.dailyRewardDialog.addEventListener('click', (event) => {
      if (event.target === this.dailyRewardDialog) this.dailyRewardDialog.close();
    });
    this.dailyPlayButton.addEventListener('click', () => void this.startDailyChallenge(this.dailyChallengeDateKey));
    query('#endless-settings-button').addEventListener('click', () => this.openSettings('lobby'));
    this.endlessStartButton.addEventListener('click', () => void this.startEndlessMode());
    query('#favorites-back-button').addEventListener('click', () => this.backToLobby());
    query('#garden-back-button').addEventListener('click', () => this.backToLobby());
    this.favoritesAlbumTab.addEventListener('click', () => this.setFavoritesTab('album'));
    this.favoritesBeadTab.addEventListener('click', () => this.setFavoritesTab('beads'));
    this.favoritesTrophyTab.addEventListener('click', () => this.setFavoritesTab('trophies'));
    query('#compendium-artwork-close').addEventListener('click', () => this.compendiumArtworkDialog.close());
    this.compendiumArtworkDialog.addEventListener('click', (event) => {
      if (event.target === this.compendiumArtworkDialog) this.compendiumArtworkDialog.close();
    });
    this.compendiumArtworkDialog.addEventListener('close', () => {
      this.compendiumArtworkImage.removeAttribute('src');
      this.compendiumArtworkImage.alt = '';
      this.compendiumArtworkTitle.textContent = '';
    });
  }

  private openCompendiumArtworkPreview(levelId: CompendiumArtworkLevelId): void {
    if (!this.completedArtworkLevelIds.has(levelId)) return;
    const imagePath = artworkImagePath(levelId);
    if (!imagePath) return;
    const details = COMPENDIUM_ARTWORK_DETAILS[levelId];
    this.compendiumArtworkImage.src = imagePath;
    this.compendiumArtworkImage.alt = details.alt;
    this.compendiumArtworkTitle.textContent = details.title;
    if (!this.compendiumArtworkDialog.open) this.compendiumArtworkDialog.showModal();
  }

  private unlockCompendiumArtwork(levelId: ArtworkLevelId): void {
    if (!isCompendiumArtworkLevelId(levelId) || this.completedArtworkLevelIds.has(levelId)) return;
    this.completedArtworkLevelIds.add(levelId);
    saveCompletedArtworkLevelIds(this.completedArtworkLevelIds);
    if (this.currentScreen === 'favorites') this.renderFavoritesScreen();
  }
  private bindPlayControls(): void {
    this.playLevelButton.addEventListener('click', () => this.openLevelPicker('play-header'));
    this.levelPickerDialog.addEventListener('close', () => {
      if (!this.playScreen.hidden) {
        this.resumeBoardAfterOverlay();
      }
    });
    query('#play-settings-button').addEventListener('click', () => this.openSettings('play'));
    this.quickCompleteStageButton.addEventListener('click', () => this.quickCompleteCurrentStage());
    this.undoStepButton.addEventListener('click', () => this.undoLastConnectionStep());
    this.watercolorBrushButton.addEventListener('click', () => void this.useWatercolorBrush());
    this.paintBucketButton.addEventListener('click', () => void this.usePaintBucket());
    (['pointerdown', 'pointerup', 'click'] as const).forEach((eventName) => {
      this.playScreen.addEventListener(
        eventName,
        (event) => this.guardPowerUpTutorialInteraction(event),
        true,
      );
    });
    window.addEventListener(
      'keydown',
      (event) => this.guardPowerUpTutorialKeyboard(event),
      true,
    );
    this.bindSingleTouchInput();
    this.bindTouchPreviewDrag();
    this.bindTouchPreviewViewportDrag();
    this.restartButton.addEventListener('click', () => this.handleResultPrimary());
    this.nextButton.addEventListener('click', () => this.handleResultSecondary());
    this.resultLobbyButton.addEventListener('click', () => this.leavePlayScreen());
    this.artworkCompletionContinueButton.addEventListener('click', () => {
      void this.continueAfterArtworkCompletion();
    });
  }

  private renderCoinBalance(animate = false, balance = this.coinWallet.balance): void {
    const formattedBalance = balance.toLocaleString('zh-CN');
    document.querySelectorAll<HTMLElement>('[data-coin-balance]').forEach((label) => {
      label.textContent = formattedBalance;
    });
    document.querySelectorAll<HTMLElement>('.coin-balance').forEach((badge) => {
      badge.setAttribute('aria-label', `金币 ${formattedBalance}`);
      if (!animate) return;
      badge.classList.remove('is-earning');
      void badge.offsetWidth;
      badge.classList.add('is-earning');
    });
  }

  private applyLongConnectionChargeState(state: LongConnectionChargeState): void {
    const fill = longConnectionChargeFill(state.value);
    const color = chargeColorCss(state.color);
    this.longConnectionCharge.style.setProperty(
      '--long-charge-horizontal',
      String(fill.horizontal),
    );
    this.longConnectionCharge.style.setProperty(
      '--long-charge-vertical',
      String(fill.vertical),
    );
    this.longConnectionCharge.style.setProperty('--long-charge-color', color);
    this.longConnectionCharge.dataset.chargeValue = String(state.value);
    this.longConnectionCharge.classList.toggle(
      'is-active',
      state.visible ?? state.value > 0,
    );
    this.longConnectionCharge.classList.toggle('is-charge-full', state.fullWidth === true);
    if (!state.rolledBack) {
      this.longConnectionCharge.classList.remove('is-rollback');
      return;
    }
    this.longConnectionCharge.classList.remove('is-rollback');
    void this.longConnectionCharge.offsetWidth;
    this.longConnectionCharge.classList.add('is-rollback');
  }

  private resetPuzzle3LevelTenReverseChargeVisuals(): void {
    this.puzzle3LevelTenChargeStageKey = undefined;
    this.puzzle3LevelTenRetainedChargeColor = undefined;
    this.puzzle3LevelTenReverseChargeActive = false;
    this.puzzle3LevelTenReverseChargeValue = 0;
    this.longConnectionCharge.classList.remove('is-puzzle3-level-ten-reverse-charge');
    this.longConnectionCharge.style.removeProperty('--long-charge-reverse-horizontal');
    this.longConnectionCharge.style.removeProperty('--long-charge-reverse-vertical');
    this.longConnectionCharge.style.removeProperty('--long-charge-reverse-color');
    delete this.longConnectionCharge.dataset.reverseChargeValue;
  }

  private configurePuzzle3LevelTenReverseCharge(
    isPuzzle3Charge: boolean,
    context?: PuzzleChargeCompletionContext,
  ): boolean {
    const usesReverseCharge = (
      isPuzzle3Charge
      && context?.levelId === 10
      && context.totalNumbers > 25
    );
    if (!usesReverseCharge) {
      if (
        this.puzzle3LevelTenChargeStageKey !== undefined
        || this.longConnectionCharge.classList.contains('is-puzzle3-level-ten-reverse-charge')
      ) {
        this.resetPuzzle3LevelTenReverseChargeVisuals();
      }
      return false;
    }

    const stageKey = `${context.levelId}:${context.stageIndex}`;
    if (this.puzzle3LevelTenChargeStageKey !== stageKey) {
      this.resetPuzzle3LevelTenReverseChargeVisuals();
      this.puzzle3LevelTenChargeStageKey = stageKey;
    }
    return true;
  }

  private applyPuzzle3LevelTenReverseChargeState(state: LongConnectionChargeState): void {
    if (
      state.value < LONG_CONNECTION_MAX_STEPS
      || state.justFilled === true
      || this.puzzle3LevelTenReverseChargeValue > 0
    ) {
      this.puzzle3LevelTenReverseChargeValue = Math.max(
        0,
        Math.min(LONG_CONNECTION_MAX_STEPS, state.value),
      );
    }
    const reverseFill = longConnectionChargeFill(this.puzzle3LevelTenReverseChargeValue);
    const retainedColor = chargeColorCss(
      this.puzzle3LevelTenRetainedChargeColor ?? state.color,
    );
    this.longConnectionCharge.style.setProperty('--long-charge-horizontal', '1');
    this.longConnectionCharge.style.setProperty('--long-charge-vertical', '1');
    this.longConnectionCharge.style.setProperty('--long-charge-color', retainedColor);
    this.longConnectionCharge.style.setProperty(
      '--long-charge-reverse-horizontal',
      String(reverseFill.vertical),
    );
    this.longConnectionCharge.style.setProperty(
      '--long-charge-reverse-vertical',
      String(reverseFill.horizontal),
    );
    this.longConnectionCharge.style.setProperty(
      '--long-charge-reverse-color',
      chargeColorCss(state.color),
    );
    this.longConnectionCharge.dataset.chargeValue = String(state.value);
    this.longConnectionCharge.dataset.reverseChargeValue = String(
      this.puzzle3LevelTenReverseChargeValue,
    );
    this.longConnectionCharge.classList.add(
      'is-puzzle3-level-ten-reverse-charge',
      'is-charge-full',
    );
    this.longConnectionCharge.classList.toggle(
      'is-active',
      state.visible ?? state.value > 0,
    );
    this.longConnectionCharge.classList.remove('is-rollback');
  }

  private ensurePuzzle2Level12Endpoint(): HTMLElement {
    if (this.puzzle2Level12Endpoint) return this.puzzle2Level12Endpoint;
    const endpoint = document.createElement('i');
    endpoint.className = 'puzzle2-level12-charge-endpoint';
    endpoint.setAttribute('aria-hidden', 'true');
    this.longConnectionCharge.append(endpoint);
    this.puzzle2Level12Endpoint = endpoint;
    return endpoint;
  }

  private applyPuzzle2Level12Progress(progressValue: number): void {
    const progress = Number.isFinite(progressValue)
      ? Math.max(0, Math.min(1, progressValue))
      : 0;
    const edges = puzzle2Level12EdgeProgress(progress);
    this.puzzle2Level12DisplayedProgress = progress;
    this.longConnectionCharge.style.setProperty('--level12-top-progress', String(edges.top));
    this.longConnectionCharge.style.setProperty('--level12-right-progress', String(edges.right));
    this.longConnectionCharge.style.setProperty('--level12-bottom-progress', String(edges.bottom));
    this.longConnectionCharge.style.setProperty('--level12-left-progress', String(edges.left));
    this.longConnectionCharge.dataset.level12Progress = progress.toFixed(3);

    if (progress <= 0 || progress >= 1) {
      this.puzzle2Level12Endpoint?.classList.remove('is-visible');
      return;
    }
    const endpoint = this.ensurePuzzle2Level12Endpoint();
    const position = puzzle2Level12EndpointPosition(progress, 1, 1);
    endpoint.style.left = `${position.x * 100}%`;
    endpoint.style.top = `${position.y * 100}%`;
    endpoint.classList.add('is-visible');
  }

  private cancelPuzzle2Level12ProgressAnimation(): void {
    if (this.puzzle2Level12ProgressAnimationFrame === undefined) return;
    window.cancelAnimationFrame(this.puzzle2Level12ProgressAnimationFrame);
    this.puzzle2Level12ProgressAnimationFrame = undefined;
  }

  private setPuzzle2Level12Progress(progressValue: number, immediate = false): void {
    const target = Number.isFinite(progressValue)
      ? Math.max(0, Math.min(1, progressValue))
      : 0;
    if (!immediate && target === this.puzzle2Level12TargetProgress) return;

    this.cancelPuzzle2Level12ProgressAnimation();
    this.puzzle2Level12TargetProgress = target;
    if (
      immediate
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches
      || Math.abs(target - this.puzzle2Level12DisplayedProgress) < .001
    ) {
      this.applyPuzzle2Level12Progress(target);
      return;
    }

    const start = this.puzzle2Level12DisplayedProgress;
    const startTime = performance.now();
    const duration = PUZZLE2_LEVEL_TWELVE_CHARGE_CONFIG.chargeMoveDurationMs;
    const tick = (now: number): void => {
      const elapsed = Math.max(0, now - startTime);
      const linearProgress = Math.min(1, elapsed / duration);
      const easedProgress = 1 - (1 - linearProgress) ** 3;
      this.applyPuzzle2Level12Progress(start + (target - start) * easedProgress);
      if (linearProgress < 1) {
        this.puzzle2Level12ProgressAnimationFrame = window.requestAnimationFrame(tick);
      } else {
        this.puzzle2Level12ProgressAnimationFrame = undefined;
      }
    };
    this.puzzle2Level12ProgressAnimationFrame = window.requestAnimationFrame(tick);
  }

  private resetPuzzle2Level12ChargeVisuals(force = false): void {
    const active = (
      force
      || this.puzzle2Level12StageKey !== undefined
      || this.longConnectionCharge.classList.contains('is-puzzle2-level12')
    );
    if (!active) return;

    if (this.longConnectionChargeCompletionTimer !== undefined) {
      window.clearTimeout(this.longConnectionChargeCompletionTimer);
      this.longConnectionChargeCompletionTimer = undefined;
    }
    if (this.puzzle2Level12ErrorTimer !== undefined) {
      window.clearTimeout(this.puzzle2Level12ErrorTimer);
      this.puzzle2Level12ErrorTimer = undefined;
    }
    if (this.puzzle2Level12StageCompletionTimer !== undefined) {
      window.clearTimeout(this.puzzle2Level12StageCompletionTimer);
      this.puzzle2Level12StageCompletionTimer = undefined;
    }
    const stageCompletionResolve = this.puzzle2Level12StageCompletionResolve;
    this.puzzle2Level12StageCompletionResolve = undefined;
    stageCompletionResolve?.(false);

    this.pendingLongConnectionChargeState = undefined;
    this.cancelPuzzle2Level12ProgressAnimation();
    this.puzzle2Level12Endpoint?.remove();
    this.puzzle2Level12Endpoint = undefined;
    this.clearLongConnectionChargeEffect();
    this.longConnectionCharge.classList.remove(
      'is-active',
      'is-charge-full',
      'is-cycle-fading',
      'is-stage-complete',
      'is-rollback',
      'is-puzzle2-level12',
      'is-puzzle2-level12-full',
      'is-puzzle2-level12-error',
      'is-puzzle2-level12-stage-ending',
    );
    delete this.longConnectionCharge.dataset.level12Stage;
    delete this.longConnectionCharge.dataset.level12State;
    delete this.longConnectionCharge.dataset.level12ChargeCount;
    delete this.longConnectionCharge.dataset.level12Progress;
    [
      '--level12-top-progress',
      '--level12-right-progress',
      '--level12-bottom-progress',
      '--level12-left-progress',
      '--level12-normal-border-width',
      '--level12-full-border-width',
      '--level12-full-width-duration',
      '--level12-color-transition-duration',
      '--level12-normal-saturation',
      '--level12-full-saturation',
      '--level12-inner-line-alpha',
      '--level12-endpoint-size',
      '--level12-endpoint-white-mix',
      '--level12-error-duration',
      '--level12-error-brightness',
      '--level12-stage-complete-duration',
    ].forEach((property) => this.longConnectionCharge.style.removeProperty(property));
    this.puzzle2Level12StageKey = undefined;
    this.puzzle2Level12BaseColor = undefined;
    this.puzzle2Level12DisplayedProgress = 0;
    this.puzzle2Level12TargetProgress = 0;
  }

  private configurePuzzle2Level12Charge(
    state: LongConnectionChargeState,
    context: PuzzleChargeCompletionContext,
  ): boolean {
    const stageKey = `${context.levelId}:${context.stageIndex}`;
    const stageChanged = this.puzzle2Level12StageKey !== stageKey;
    if (stageChanged) {
      this.resetPuzzle2Level12ChargeVisuals(true);
      this.puzzle2Level12StageKey = stageKey;
      this.puzzle2Level12BaseColor = state.color;
    }

    const config = PUZZLE2_LEVEL_TWELVE_CHARGE_CONFIG;
    const stageVisuals = puzzle2Level12StageVisualSettings(context.stageIndex);
    this.longConnectionCharge.classList.add('is-puzzle2-level12');
    this.longConnectionCharge.dataset.level12Stage = String(context.stageIndex + 1);
    this.longConnectionCharge.style.setProperty(
      '--level12-normal-border-width',
      `${config.normalBorderWidthPx}px`,
    );
    this.longConnectionCharge.style.setProperty(
      '--level12-full-border-width',
      `${stageVisuals.fullBorderWidthPx}px`,
    );
    this.longConnectionCharge.style.setProperty(
      '--level12-full-width-duration',
      `${config.fullWidthTransitionDurationMs}ms`,
    );
    this.longConnectionCharge.style.setProperty(
      '--level12-color-transition-duration',
      `${config.colorTransitionDurationMs}ms`,
    );
    this.longConnectionCharge.style.setProperty(
      '--level12-normal-saturation',
      String(config.normalSaturation),
    );
    this.longConnectionCharge.style.setProperty(
      '--level12-full-saturation',
      String(stageVisuals.fullSaturation),
    );
    this.longConnectionCharge.style.setProperty(
      '--level12-inner-line-alpha',
      String(stageVisuals.innerLineAlpha),
    );
    this.longConnectionCharge.style.setProperty(
      '--level12-endpoint-size',
      `${config.endpointSizePx}px`,
    );
    this.longConnectionCharge.style.setProperty(
      '--level12-endpoint-white-mix',
      `${config.endpointWhiteMix * 100}%`,
    );
    this.longConnectionCharge.style.setProperty(
      '--level12-error-duration',
      `${config.errorDimDurationMs}ms`,
    );
    this.longConnectionCharge.style.setProperty(
      '--level12-error-brightness',
      String(config.errorDimBrightness),
    );
    this.longConnectionCharge.style.setProperty(
      '--level12-stage-complete-duration',
      `${config.stageCompleteDurationMs}ms`,
    );
    return stageChanged;
  }

  private playPuzzle2Level12WrongFeedback(): void {
    if (this.puzzle2Level12ErrorTimer !== undefined) {
      window.clearTimeout(this.puzzle2Level12ErrorTimer);
    }
    this.longConnectionCharge.classList.remove('is-puzzle2-level12-error');
    void this.longConnectionCharge.offsetWidth;
    this.longConnectionCharge.classList.add('is-puzzle2-level12-error');
    this.puzzle2Level12ErrorTimer = window.setTimeout(() => {
      this.puzzle2Level12ErrorTimer = undefined;
      this.longConnectionCharge.classList.remove('is-puzzle2-level12-error');
    }, PUZZLE2_LEVEL_TWELVE_CHARGE_CONFIG.errorDimDurationMs);
  }

  private renderPuzzle2Level12Charge(
    state: LongConnectionChargeState,
    context: PuzzleChargeCompletionContext,
  ): void {
    const visual = state.level12Visual;
    if (!visual) return;
    const stageChanged = this.configurePuzzle2Level12Charge(state, context);
    const baseColor = this.puzzle2Level12BaseColor ?? state.color;
    this.applyLongConnectionChargeState({
      ...state,
      color: visual.powerOn ? state.color : baseColor,
      rolledBack: false,
      visible: true,
      fullWidth: visual.powerOn,
    });
    this.longConnectionCharge.dataset.level12State = visual.state;
    this.longConnectionCharge.dataset.level12ChargeCount = String(visual.chargeCount);
    this.longConnectionCharge.classList.toggle(
      'is-puzzle2-level12-full',
      visual.powerOn,
    );
    this.setPuzzle2Level12Progress(visual.chargeVisualProgress, stageChanged);

    if (visual.pulse === 'wrong') {
      this.playPuzzle2Level12WrongFeedback();
    }
  }

  private async playPuzzle2Level12StageCompletion(run: PuzzleStageRun): Promise<boolean> {
    if (
      this.puzzleStageRun !== run
      || run.gameplayMode !== 'puzzle2'
      || run.levelId !== PUZZLE2_LEVEL_TWELVE_ID
    ) return false;

    if (this.puzzle2Level12ErrorTimer !== undefined) {
      window.clearTimeout(this.puzzle2Level12ErrorTimer);
      this.puzzle2Level12ErrorTimer = undefined;
    }
    this.longConnectionCharge.classList.remove(
      'is-stage-complete',
      'is-puzzle2-level12-error',
      'is-puzzle2-level12-stage-ending',
    );
    void this.longConnectionCharge.offsetWidth;
    this.longConnectionCharge.classList.add('is-puzzle2-level12-stage-ending');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.resetPuzzle2Level12ChargeVisuals();
      return true;
    }

    const completedStageIndex = run.index;
    return new Promise<boolean>((resolve) => {
      this.puzzle2Level12StageCompletionResolve = resolve;
      this.puzzle2Level12StageCompletionTimer = window.setTimeout(() => {
        this.puzzle2Level12StageCompletionTimer = undefined;
        this.puzzle2Level12StageCompletionResolve = undefined;
        const stillCurrent = (
          this.puzzleStageRun === run
          && run.index === completedStageIndex
        );
        this.resetPuzzle2Level12ChargeVisuals();
        resolve(stillCurrent);
      }, PUZZLE2_LEVEL_TWELVE_CHARGE_CONFIG.stageCompleteDurationMs);
    });
  }

  private applyLongConnectionChargeReleaseTier(tier: 1 | 2 | 3 | 4): void {
    this.longConnectionCharge.dataset.releaseTier = String(tier);
    this.longConnectionCharge.style.setProperty(
      '--long-charge-release-edge-size',
      `${9 + tier * 2}px`,
    );
    this.longConnectionCharge.style.setProperty(
      '--long-charge-release-peak-size',
      `${14 + tier * 3}px`,
    );
    this.longConnectionCharge.style.setProperty(
      '--long-charge-release-near-glow',
      `${7 + tier * 2}px`,
    );
    this.longConnectionCharge.style.setProperty(
      '--long-charge-release-far-glow',
      `${15 + tier * 5}px`,
    );
  }

  private clearLongConnectionChargeEffect(): void {
    if (this.longConnectionChargeEffectTimer !== undefined) {
      window.clearTimeout(this.longConnectionChargeEffectTimer);
      this.longConnectionChargeEffectTimer = undefined;
    }
    this.longConnectionChargeEffectElement?.remove();
    this.longConnectionChargeEffectElement = undefined;
  }

  private playLongConnectionChargeCollectionEffect(
    context?: PuzzleChargeCompletionContext,
    targetStar?: HTMLElement,
    onArrival?: () => void,
  ): void {
    this.clearLongConnectionChargeEffect();

    const duration = PUZZLE2_CHARGE_COLLECTION_EFFECT_DURATION_MS;
    const releaseTier = puzzle2ChargeReleaseTier(context);
    const rewardTargetColor = PUZZLE2_REWARD_STAR_PALETTE[0];
    const playScreenBounds = this.playScreen.getBoundingClientRect();
    const playScreenWidth = Math.max(1, this.playScreen.clientWidth);
    const playScreenHeight = Math.max(1, this.playScreen.clientHeight);
    const scaleX = playScreenBounds.width > 0 ? playScreenBounds.width / playScreenWidth : 1;
    const scaleY = playScreenBounds.height > 0 ? playScreenBounds.height / playScreenHeight : 1;
    const progressBounds = this.levelProgressTrack.getBoundingClientRect();
    const targetBounds = targetStar?.getBoundingClientRect() ?? progressBounds;
    const hasProgressTarget = targetBounds.width > 0 && targetBounds.height > 0;
    const targetX = hasProgressTarget
      ? (targetBounds.left + targetBounds.width / 2 - playScreenBounds.left) / scaleX
      : playScreenWidth / 2;
    const targetY = hasProgressTarget
      ? (targetBounds.top + targetBounds.height / 2 - playScreenBounds.top) / scaleY
      : 48;
    const root = document.createElement('div');
    root.className = 'long-charge-cycle-collection';
    root.setAttribute('aria-hidden', 'true');
    root.style.left = `${playScreenBounds.left}px`;
    root.style.top = `${playScreenBounds.top}px`;
    root.style.width = `${playScreenWidth}px`;
    root.style.height = `${playScreenHeight}px`;
    root.style.transform = `scale(${scaleX}, ${scaleY})`;
    root.style.transformOrigin = 'top left';
    root.style.setProperty('--long-charge-collection-color', rewardTargetColor.color);
    root.style.setProperty('--long-charge-collection-pale-color', rewardTargetColor.glow);

    const particlesPerEdge = 3 + releaseTier;
    const particleCount = particlesPerEdge * 4;
    for (let index = 0; index < particleCount; index += 1) {
      const side = index % 4;
      const sideIndex = Math.floor(index / 4);
      const sideProgress = (sideIndex + 1) / (particlesPerEdge + 1);
      const edgeInset = 7;
      let startX = playScreenWidth * sideProgress;
      let startY = edgeInset;
      if (side === 1) {
        startX = playScreenWidth - edgeInset;
        startY = playScreenHeight * sideProgress;
      } else if (side === 2) {
        startY = playScreenHeight - edgeInset;
      } else if (side === 3) {
        startX = edgeInset;
        startY = playScreenHeight * sideProgress;
      }

      const targetJitterX = (index % 5 - 2) * 2.4;
      const targetJitterY = (index % 3 - 1) * 1.8;
      const endX = targetX - startX + targetJitterX;
      const endY = targetY - startY + targetJitterY;
      const inwardX = (playScreenWidth / 2 - startX) * .06;
      const inwardY = (playScreenHeight / 2 - startY) * .05;
      const midX = endX * .52 + inwardX;
      const midY = endY * .46 + inwardY;
      const isRibbon = index % 6 === 0;
      const isStar = !isRibbon && index % 4 === 0;
      const particleColor = PUZZLE2_REWARD_STAR_PALETTE[
        index % PUZZLE2_REWARD_STAR_PALETTE.length
      ];
      const particle = document.createElement(isRibbon ? 'b' : 'i');
      particle.className = `long-charge-cycle-collection-particle ${
        isRibbon
          ? 'long-charge-cycle-collection-particle--ribbon'
          : isStar
            ? 'long-charge-cycle-collection-particle--star'
            : 'long-charge-cycle-collection-particle--spark'
      }`;
      if (isStar) particle.textContent = '✦';
      const delay = sideIndex % 3 * 12 + side * 4;
      const spinDirection = index % 2 === 0 ? 1 : -1;
      particle.style.left = `${startX}px`;
      particle.style.top = `${startY}px`;
      particle.style.color = particleColor.color;
      particle.style.animationDelay = `${delay}ms`;
      particle.style.animationDuration = `${Math.max(1, duration - delay)}ms`;
      particle.style.setProperty('--collection-mid-x', `${midX}px`);
      particle.style.setProperty('--collection-mid-y', `${midY}px`);
      particle.style.setProperty('--collection-end-x', `${endX}px`);
      particle.style.setProperty('--collection-end-y', `${endY}px`);
      particle.style.setProperty('--collection-start-rotation', `${spinDirection * 8}deg`);
      particle.style.setProperty('--collection-mid-rotation', `${spinDirection * (90 + index % 4 * 25)}deg`);
      particle.style.setProperty('--collection-end-rotation', `${spinDirection * (190 + index % 5 * 32)}deg`);
      if (isRibbon) {
        particle.style.width = `${4 + index % 3}px`;
        particle.style.height = `${12 + index % 4 * 2}px`;
        particle.style.backgroundColor = particleColor.color;
      } else if (isStar) {
        particle.style.fontSize = `${11 + index % 3 * 2}px`;
      } else {
        const size = 3 + index % 4;
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.backgroundColor = particleColor.color;
      }
      root.append(particle);
    }

    const rewardTarget = document.createElement('span');
    rewardTarget.className = 'long-charge-cycle-collection-target';
    rewardTarget.textContent = '✦';
    rewardTarget.style.left = `${targetX}px`;
    rewardTarget.style.top = `${targetY}px`;
    rewardTarget.style.setProperty(
      '--collection-arrival-delay',
      `${Math.round(duration * .56)}ms`,
    );
    rewardTarget.style.setProperty(
      '--collection-arrival-duration',
      `${Math.round(duration * .3)}ms`,
    );
    root.append(rewardTarget);

    document.body.append(root);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (onArrival) {
      if (reduceMotion) onArrival();
      else window.setTimeout(onArrival, Math.round(duration * .72));
    }
    window.setTimeout(() => root.remove(), duration);
  }

  private reservePuzzle2ChargeRewardStar(
    context?: PuzzleChargeCompletionContext,
  ): { run: PuzzleStageRun; index: number; marker: HTMLElement } | undefined {
    const run = this.puzzleStageRun;
    if (
      !context
      || !run
      || run.gameplayMode !== 'puzzle2'
      || run.levelId !== context.levelId
      || run.index !== context.stageIndex
      || !usesPuzzle2FixedChargeCycle(run.levelId)
      || run.chargeRewardStarsClaimed >= PUZZLE2_CHARGE_REWARD_STAR_COUNT
    ) return undefined;

    const index = run.chargeRewardStarsClaimed;
    const marker = this.levelProgressStars[index];
    if (!marker) return undefined;
    run.chargeRewardStarsClaimed += 1;
    return { run, index, marker };
  }

  private lightPuzzle2ChargeRewardStar(run: PuzzleStageRun, index: number): void {
    if (this.puzzleStageRun !== run) return;
    run.chargeRewardStarsLit = Math.max(
      run.chargeRewardStarsLit,
      Math.min(PUZZLE2_CHARGE_REWARD_STAR_COUNT, index + 1),
    );
    this.renderProgress();
  }

  private reservePuzzle2StageChargeCelebration(
    effect: PuzzleChargeCompletionEffect,
    context?: PuzzleChargeCompletionContext,
  ): boolean {
    if (
      !context
      || !puzzle2ChargeCelebrationIsLimitedPerStage(context.levelId, effect)
    ) return true;

    const run = this.puzzleStageRun;
    if (
      !run
      || run.gameplayMode !== 'puzzle2'
      || run.levelId !== context.levelId
      || run.index !== context.stageIndex
    ) return true;
    if (run.chargeCelebrationStageIndex === context.stageIndex) return false;
    run.chargeCelebrationStageIndex = context.stageIndex;
    return true;
  }

  private resolvePuzzle2ChargeCompletionEffect(
    state: LongConnectionChargeState,
    effect: PuzzleChargeCompletionEffect,
    context?: PuzzleChargeCompletionContext,
  ): PuzzleChargeCompletionEffect {
    if (!state.justFilled || context?.levelId !== 6) return effect;
    const run = this.puzzleStageRun;
    if (
      !run
      || run.gameplayMode !== 'puzzle2'
      || run.levelId !== context.levelId
      || run.index !== context.stageIndex
    ) return effect;

    if (run.chargeFillStageIndex !== context.stageIndex) {
      run.chargeFillStageIndex = context.stageIndex;
      run.chargeFillsInStage = 0;
    }
    run.chargeFillsInStage += 1;
    const stage = run.stages[context.stageIndex];
    const isFinalChargeFill = (
      context.stageIndex === context.stageCount - 1
      && run.chargeFillsInStage === puzzle2FixedChargeFillCount(
        stage?.solutionPath.length ?? 0,
      )
    );
    return puzzle2StageChargeCompletionEffect(
      context.levelId,
      context.stageIndex,
      isFinalChargeFill,
    );
  }

  private resetPuzzle2ChargeProgressColor(): void {
    this.levelProgressTrack.classList.remove('is-charge-color-synced');
    this.levelProgressTrack.style.removeProperty('--puzzle2-charge-progress-color');
    this.levelProgressTrack.style.removeProperty('--puzzle2-charge-progress-pale');
  }

  private syncPuzzle2ChargeProgressColor(colorValue: number): void {
    this.levelProgressTrack.style.setProperty(
      '--puzzle2-charge-progress-color',
      chargeColorCss(colorValue),
    );
    this.levelProgressTrack.style.setProperty(
      '--puzzle2-charge-progress-pale',
      paleChargeColorCss(colorValue, .68),
    );
    this.levelProgressTrack.classList.add('is-charge-color-synced');
  }

  private playLongConnectionChargeEffect(
    effect: PuzzleChargeCompletionEffect,
    context?: PuzzleChargeCompletionContext,
    colorValue?: number,
  ): void {
    this.clearLongConnectionChargeEffect();
    if (effect === 'none') return;

    const releaseTier = puzzle2ChargeReleaseTier(context);
    const playsStageCelebration = this.reservePuzzle2StageChargeCelebration(effect, context);
    const isProgressiveEffect = effect === 'progressive-stage';
    const isPuzzle3PetalBloomEffect = (
      effect === 'petal-bloom'
      && this.puzzleStageRun?.gameplayMode === 'puzzle3'
      && (context?.totalNumbers ?? 0) > 50
    );
    const isPuzzle3ScreenTintEffect = (
      (effect === 'screen-tint' || isPuzzle3PetalBloomEffect)
      && this.puzzleStageRun?.gameplayMode === 'puzzle3'
    );
    const duration = isProgressiveEffect
      ? PUZZLE2_PROGRESSIVE_CHARGE_EFFECT_DURATIONS_MS[releaseTier - 1]
      : effect === 'confetti' && playsStageCelebration
        ? PUZZLE2_CONFETTI_EFFECT_DURATION_MS
        : effect === 'spiral-star-trails'
          ? PUZZLE2_SPIRAL_STAR_EFFECT_DURATION_MS
          : effect === 'petal-bloom' && playsStageCelebration
            ? PUZZLE2_PETAL_BLOOM_EFFECT_DURATION_MS
            : PUZZLE2_CHARGE_COMPLETION_HOLD_DURATION_MS;
    const isTopLayerEffect = (
      isProgressiveEffect
      || effect === 'confetti'
      || effect === 'screen-tint'
      || effect === 'soft-ripples-overlay'
      || effect === 'star-burst'
      || effect === 'spiral-star-trails'
      || effect === 'petal-bloom'
    );
    const defaultEffectColor = PUZZLE2_REWARD_RIPPLE_PALETTE[0];
    const root = document.createElement('div');
    root.className = `long-charge-completion-effect long-charge-completion-effect--${effect}`;
    if (!playsStageCelebration) {
      root.classList.add('long-charge-completion-effect--celebration-suppressed');
    }
    if (effect === 'soft-ripples-overlay') {
      root.classList.add('long-charge-completion-effect--soft-ripples');
    }
    root.setAttribute('aria-hidden', 'true');
    root.style.setProperty('--long-charge-effect-color', defaultEffectColor.color);
    root.style.setProperty('--long-charge-effect-pale-color', defaultEffectColor.glow);
    root.style.setProperty('--long-charge-effect-duration', `${duration}ms`);
    root.style.setProperty('--long-charge-effect-tier', String(releaseTier));
    root.style.setProperty(
      '--long-charge-effect-ripple-alpha',
      String(.24 + releaseTier * .1),
    );
    root.style.setProperty(
      '--long-charge-effect-line-size',
      `${1.55 + releaseTier * .35}px`,
    );
    root.style.setProperty(
      '--long-charge-effect-glow-size',
      `${10 + releaseTier * 4}px`,
    );
    root.style.setProperty(
      '--long-charge-effect-star-peak-alpha',
      String(.7 + releaseTier * .07),
    );
    root.style.setProperty(
      '--long-charge-effect-star-tail-alpha',
      String(.5 + releaseTier * .075),
    );
    root.classList.add(`long-charge-completion-effect--tier-${releaseTier}`);

    const usesStageScreenTint = (
      effect === 'screen-tint'
      || isPuzzle3PetalBloomEffect
      || (
        effect === 'petal-bloom'
        && (
          (context?.levelId === 4 && context.stageIndex >= 3)
          || context?.levelId === 6
        )
      )
    );
    if (usesStageScreenTint) {
      const tintSettings = isPuzzle3ScreenTintEffect
        ? puzzle3ScreenTintSettings(context?.stageIndex ?? 0)
        : puzzle2ScreenTintSettings(
            context?.levelId ?? 0,
            context?.stageIndex ?? 0,
          );
      if (effect !== 'screen-tint') {
        root.classList.add('long-charge-completion-effect--with-screen-tint');
      }
      root.style.setProperty(
        '--long-charge-screen-tint-color',
        colorValue === undefined
          ? defaultEffectColor.glow
          : paleChargeColorCss(
              colorValue,
              context?.levelId === 6 || isPuzzle3ScreenTintEffect ? .62 : .28,
            ),
      );
      root.style.setProperty('--long-charge-screen-tint-duration', '720ms');
      root.style.setProperty(
        '--long-charge-screen-tint-peak-alpha',
        String(tintSettings.peakAlpha),
      );
      root.style.setProperty(
        '--long-charge-screen-tint-middle-alpha',
        String(tintSettings.middleAlpha),
      );
      root.style.setProperty(
        '--long-charge-screen-tint-tail-alpha',
        String(tintSettings.tailAlpha),
      );
    }

    if (isTopLayerEffect) {
      const playScreenBounds = this.playScreen.getBoundingClientRect();
      const playScreenWidth = Math.max(1, this.playScreen.clientWidth);
      const playScreenHeight = Math.max(1, this.playScreen.clientHeight);
      const scaleX = playScreenBounds.width > 0 ? playScreenBounds.width / playScreenWidth : 1;
      const scaleY = playScreenBounds.height > 0 ? playScreenBounds.height / playScreenHeight : 1;
      root.style.inset = 'auto';
      root.style.left = `${playScreenBounds.left}px`;
      root.style.top = `${playScreenBounds.top}px`;
      root.style.width = `${playScreenWidth}px`;
      root.style.height = `${playScreenHeight}px`;
      root.style.transform = `scale(${scaleX}, ${scaleY})`;
      root.style.transformOrigin = 'top left';
    }

    if (isProgressiveEffect) {
      const rippleCount = releaseTier >= 3 ? 2 : releaseTier >= 2 ? 1 : 0;
      for (let index = 0; index < rippleCount; index += 1) {
        const ripple = document.createElement('span');
        const delay = index * 92;
        ripple.className = 'long-charge-progressive-ripple';
        applyPuzzle2RewardEffectColor(
          ripple,
          PUZZLE2_REWARD_RIPPLE_PALETTE[index % PUZZLE2_REWARD_RIPPLE_PALETTE.length],
        );
        ripple.style.animationDelay = `${delay}ms`;
        ripple.style.animationDuration = `${duration - delay}ms`;
        root.append(ripple);
      }

      const starCount = releaseTier >= 4 ? 10 : releaseTier >= 3 ? 6 : 0;
      const endDistance = Math.min(235, Math.max(120, this.playScreen.clientWidth * .37));
      for (let index = 0; index < starCount; index += 1) {
        const star = document.createElement('i');
        const angle = -90 + index * (360 / starCount);
        const delay = index % 2 * 28;
        star.className = 'long-charge-progressive-star';
        star.textContent = '✦';
        applyPuzzle2RewardEffectColor(
          star,
          PUZZLE2_REWARD_STAR_PALETTE[index % PUZZLE2_REWARD_STAR_PALETTE.length],
        );
        star.style.fontSize = `${15 + index % 3 * 3}px`;
        star.style.animationDelay = `${delay}ms`;
        star.style.animationDuration = `${Math.max(1, duration - delay)}ms`;
        star.style.setProperty('--star-angle', `${angle}deg`);
        star.style.setProperty('--star-counter-angle', `${-angle}deg`);
        star.style.setProperty('--star-start-distance', `${endDistance * .28}px`);
        star.style.setProperty('--star-end-distance', `${endDistance}px`);
        root.append(star);
      }

      if (releaseTier === 4) {
        const ribbonsPerSide = 8;
        const ribbonCount = ribbonsPerSide * 2;
        const burstWidth = Math.max(320, this.playScreen.clientWidth);
        const ribbonColors = PUZZLE2_REWARD_STAR_PALETTE.map(({ color }) => color);
        for (let index = 0; index < ribbonCount; index += 1) {
          const ribbon = document.createElement('b');
          const fromLeft = index < ribbonsPerSide;
          const sideIndex = index % ribbonsPerSide;
          const direction = fromLeft ? 1 : -1;
          const delay = sideIndex % 4 * 28 + (fromLeft ? 0 : 14);
          const crestX = direction * burstWidth * (.2 + sideIndex % 4 * .05);
          const crestY = -(180 + sideIndex % 4 * 34 + Math.floor(sideIndex / 4) * 18);
          const midX = direction * burstWidth * (.29 + sideIndex % 4 * .045);
          const midY = crestY * .52;
          const endX = direction * burstWidth * (.39 + sideIndex % 4 * .04);
          const endY = 34 + sideIndex % 3 * 18;
          const spinDirection = sideIndex % 2 === 0 ? 1 : -1;
          const spin = spinDirection * (320 + sideIndex % 4 * 68);
          ribbon.className = 'long-charge-progressive-ribbon';
          ribbon.style.left = fromLeft ? '-10px' : 'calc(100% + 10px)';
          ribbon.style.top = `${72 + sideIndex % 3 * 6}%`;
          ribbon.style.width = `${5 + sideIndex % 3 * 2}px`;
          ribbon.style.height = `${14 + sideIndex % 4 * 3}px`;
          ribbon.style.backgroundColor = ribbonColors[index % ribbonColors.length];
          ribbon.style.animationDelay = `${delay}ms`;
          ribbon.style.animationDuration = `${Math.max(1, duration - delay)}ms`;
          ribbon.style.setProperty('--confetti-crest-x', `${crestX}px`);
          ribbon.style.setProperty('--confetti-crest-y', `${crestY}px`);
          ribbon.style.setProperty('--confetti-mid-x', `${midX}px`);
          ribbon.style.setProperty('--confetti-mid-y', `${midY}px`);
          ribbon.style.setProperty('--confetti-end-x', `${endX}px`);
          ribbon.style.setProperty('--confetti-end-y', `${endY}px`);
          ribbon.style.setProperty('--confetti-crest-spin', `${spin * .48}deg`);
          ribbon.style.setProperty('--confetti-mid-spin', `${spin * .76}deg`);
          ribbon.style.setProperty('--confetti-spin', `${spin}deg`);
          root.append(ribbon);
        }
      }
    } else if (effect === 'confetti' && playsStageCelebration) {
      const burstWidth = Math.max(320, this.playScreen.clientWidth);
      const ribbonCount = PUZZLE2_CONFETTI_RIBBONS_PER_SIDE * 2;
      for (let index = 0; index < ribbonCount; index += 1) {
        const ribbon = document.createElement('i');
        const fromLeft = index < PUZZLE2_CONFETTI_RIBBONS_PER_SIDE;
        const sideIndex = index % PUZZLE2_CONFETTI_RIBBONS_PER_SIDE;
        const direction = fromLeft ? 1 : -1;
        const delay = sideIndex % 4 * 26 + (fromLeft ? 0 : 12);
        const crestX = direction * burstWidth * (.23 + sideIndex % 4 * .055);
        const crestY = -(210 + sideIndex % 4 * 38 + Math.floor(sideIndex / 4) * 18);
        const midX = direction * burstWidth * (.32 + sideIndex % 4 * .05);
        const midY = crestY * .52;
        const endX = direction * burstWidth * (.42 + sideIndex % 4 * .04);
        const endY = 36 + sideIndex % 3 * 20;
        const spinDirection = sideIndex % 2 === 0 ? 1 : -1;
        const spin = spinDirection * (340 + sideIndex % 4 * 72);
        ribbon.style.left = fromLeft ? '-12px' : 'calc(100% + 12px)';
        ribbon.style.top = `${72 + sideIndex % 3 * 6}%`;
        ribbon.style.width = `${5 + sideIndex % 3 * 2}px`;
        ribbon.style.height = `${14 + sideIndex % 4 * 3}px`;
        ribbon.style.backgroundColor = PUZZLE2_CONFETTI_COLORS[index % PUZZLE2_CONFETTI_COLORS.length];
        ribbon.style.animationDelay = `${delay}ms`;
        ribbon.style.animationDuration = `${duration - delay}ms`;
        ribbon.style.setProperty('--confetti-crest-x', `${crestX}px`);
        ribbon.style.setProperty('--confetti-crest-y', `${crestY}px`);
        ribbon.style.setProperty('--confetti-mid-x', `${midX}px`);
        ribbon.style.setProperty('--confetti-mid-y', `${midY}px`);
        ribbon.style.setProperty('--confetti-end-x', `${endX}px`);
        ribbon.style.setProperty('--confetti-end-y', `${endY}px`);
        ribbon.style.setProperty('--confetti-crest-spin', `${spin * .48}deg`);
        ribbon.style.setProperty('--confetti-mid-spin', `${spin * .76}deg`);
        ribbon.style.setProperty('--confetti-spin', `${spin}deg`);
        root.append(ribbon);
      }
    } else if (effect === 'soft-ripples' || effect === 'soft-ripples-overlay') {
      const rippleCount = (effect === 'soft-ripples-overlay' ? 2 : 1) + releaseTier;
      for (let index = 0; index < rippleCount; index += 1) {
        const ripple = document.createElement('i');
        const delay = index * 70;
        applyPuzzle2RewardEffectColor(
          ripple,
          PUZZLE2_REWARD_RIPPLE_PALETTE[index % PUZZLE2_REWARD_RIPPLE_PALETTE.length],
        );
        ripple.style.animationDelay = `${delay}ms`;
        ripple.style.animationDuration = `${Math.max(1, duration - delay)}ms`;
        root.append(ripple);
      }
    } else if (effect === 'star-burst') {
      const endDistance = Math.min(235, Math.max(120, this.playScreen.clientWidth * .37));
      const starCount = 6 + releaseTier * 3;
      for (let index = 0; index < starCount; index += 1) {
        const star = document.createElement('i');
        const angle = -90 + index * (360 / starCount);
        const delay = index % 3 * 24;
        star.textContent = '✦';
        applyPuzzle2RewardEffectColor(
          star,
          PUZZLE2_REWARD_STAR_PALETTE[index % PUZZLE2_REWARD_STAR_PALETTE.length],
        );
        star.style.fontSize = `${16 + index % 3 * 3}px`;
        star.style.animationDelay = `${delay}ms`;
        star.style.animationDuration = `${Math.max(1, duration - delay)}ms`;
        star.style.setProperty('--star-angle', `${angle}deg`);
        star.style.setProperty('--star-counter-angle', `${-angle}deg`);
        star.style.setProperty('--star-start-distance', `${endDistance * .3}px`);
        star.style.setProperty('--star-end-distance', `${endDistance}px`);
        root.append(star);
      }
    } else if (effect === 'spiral-star-trails') {
      for (let index = 0; index < 2; index += 1) {
        const ring = document.createElement('span');
        const delay = index * 110;
        ring.className = 'long-charge-spiral-ring';
        applyPuzzle2RewardEffectColor(
          ring,
          PUZZLE2_REWARD_RIPPLE_PALETTE[index % PUZZLE2_REWARD_RIPPLE_PALETTE.length],
        );
        ring.style.animationDelay = `${delay}ms`;
        ring.style.animationDuration = `${duration - delay}ms`;
        root.append(ring);
      }

      const starCount = 14;
      const endDistance = Math.min(220, Math.max(126, this.playScreen.clientWidth * .34));
      for (let index = 0; index < starCount; index += 1) {
        const star = document.createElement('i');
        const armDirection = index % 2 === 0 ? 1 : -1;
        const angle = -90 + index * (360 / starCount);
        const startAngle = angle - armDirection * 118;
        const middleAngle = angle - armDirection * 42;
        const endAngle = angle + armDirection * 16;
        const endRadius = endDistance * (.64 + index % 4 * .1);
        const delay = index % 7 * 22;
        star.className = 'long-charge-spiral-star';
        star.textContent = index % 3 === 0 ? '✦' : index % 3 === 1 ? '✧' : '•';
        applyPuzzle2RewardEffectColor(
          star,
          PUZZLE2_REWARD_STAR_PALETTE[index % PUZZLE2_REWARD_STAR_PALETTE.length],
        );
        star.style.fontSize = `${12 + index % 4 * 2}px`;
        star.style.animationDelay = `${delay}ms`;
        star.style.animationDuration = `${Math.max(1, duration - delay)}ms`;
        star.style.setProperty('--spiral-start-angle', `${startAngle}deg`);
        star.style.setProperty('--spiral-middle-angle', `${middleAngle}deg`);
        star.style.setProperty('--spiral-end-angle', `${endAngle}deg`);
        star.style.setProperty('--spiral-start-counter-angle', `${-startAngle}deg`);
        star.style.setProperty('--spiral-middle-counter-angle', `${-middleAngle}deg`);
        star.style.setProperty('--spiral-end-counter-angle', `${-endAngle}deg`);
        star.style.setProperty('--spiral-middle-radius', `${endRadius * .52}px`);
        star.style.setProperty('--spiral-end-radius', `${endRadius}px`);
        root.append(star);
      }
    } else if (effect === 'petal-bloom' && playsStageCelebration) {
      const petalSettings = puzzle2PetalBloomSettings(
        context?.levelId ?? 0,
        releaseTier,
      );
      const levelFourPetalBoost = petalSettings.sizeBoost;
      const petalCount = petalSettings.petalCount;
      const petalsPerSide = petalCount / 2;
      const spreadScale = petalSettings.spreadScale;
      if (context?.levelId === 4) {
        root.dataset.petalStageTier = String(releaseTier);
      }
      for (let index = 0; index < petalCount; index += 1) {
        const petal = document.createElement('i');
        const fromLeft = index < petalsPerSide;
        const sideIndex = index % petalsPerSide;
        const direction = fromLeft ? 1 : -1;
        const delay = (
          sideIndex % 5 * 24
          + (fromLeft ? 0 : 14)
          + Math.floor(sideIndex / 5) * petalSettings.waveDelayStepMs
        );
        const crestX = direction * (62 + sideIndex % 5 * 26) * spreadScale;
        const crestY = -(154 + sideIndex % 6 * 25) * (1 + levelFourPetalBoost * .08);
        const endX = direction * (110 + sideIndex % 5 * 29) * spreadScale;
        const endY = -(54 + sideIndex % 4 * 18) * (1 + levelFourPetalBoost * .1);
        const spinDirection = sideIndex % 2 === 0 ? 1 : -1;
        const petalColor = PUZZLE2_REWARD_STAR_PALETTE[
          index % PUZZLE2_REWARD_STAR_PALETTE.length
        ];
        petal.className = 'long-charge-petal-bloom-petal';
        petal.style.left = fromLeft ? '16%' : '84%';
        petal.style.top = `${75 + sideIndex % 3 * 2}%`;
        petal.style.width = `${7 + sideIndex % 3 * 2 + levelFourPetalBoost}px`;
        petal.style.height = `${12 + sideIndex % 4 * 2 + levelFourPetalBoost * 2}px`;
        petal.style.backgroundColor = petalColor.color;
        applyPuzzle2RewardEffectColor(petal, petalColor);
        petal.style.animationDelay = `${delay}ms`;
        petal.style.animationDuration = `${Math.max(1, duration - delay)}ms`;
        petal.style.setProperty('--petal-crest-x', `${crestX}px`);
        petal.style.setProperty('--petal-crest-y', `${crestY}px`);
        petal.style.setProperty('--petal-end-x', `${endX}px`);
        petal.style.setProperty('--petal-end-y', `${endY}px`);
        petal.style.setProperty('--petal-start-rotation', `${spinDirection * 14}deg`);
        petal.style.setProperty(
          '--petal-crest-rotation',
          `${spinDirection * (150 + sideIndex % 4 * 42)}deg`,
        );
        petal.style.setProperty(
          '--petal-end-rotation',
          `${spinDirection * (340 + sideIndex % 5 * 58)}deg`,
        );
        root.append(petal);
      }

      for (let side = 0; side < 2; side += 1) {
        const bloom = document.createElement('span');
        const bloomColor = PUZZLE2_REWARD_STAR_PALETTE[
          (side * 3 + releaseTier) % PUZZLE2_REWARD_STAR_PALETTE.length
        ];
        bloom.className = 'long-charge-petal-bloom-core';
        bloom.textContent = '✿';
        bloom.style.left = side === 0 ? '16%' : '84%';
        bloom.style.top = '76%';
        bloom.style.width = `${38 + levelFourPetalBoost * 4}px`;
        bloom.style.height = `${38 + levelFourPetalBoost * 4}px`;
        bloom.style.fontSize = `${31 + levelFourPetalBoost * 3}px`;
        applyPuzzle2RewardEffectColor(bloom, bloomColor);
        bloom.style.animationDelay = `${side * 42}ms`;
        bloom.style.animationDuration = `${Math.round(duration * .68)}ms`;
        root.append(bloom);
      }
    }

    const effectHost = isTopLayerEffect ? document.body : this.playScreen;
    effectHost.append(root);
    this.longConnectionChargeEffectElement = root;
    this.longConnectionChargeEffectTimer = window.setTimeout(() => {
      this.longConnectionChargeEffectTimer = undefined;
      root.remove();
      if (this.longConnectionChargeEffectElement === root) {
        this.longConnectionChargeEffectElement = undefined;
      }
    }, duration);
  }

  private renderLongConnectionCharge(
    state: LongConnectionChargeState,
    completionEffect: PuzzleChargeCompletionEffect = 'none',
    context?: PuzzleChargeCompletionContext,
  ): void {
    if (
      context?.levelId === PUZZLE2_LEVEL_TWELVE_ID
      && state.level12Visual
    ) {
      this.renderPuzzle2Level12Charge(state, context);
      return;
    }
    if (this.puzzle2Level12StageKey !== undefined) {
      this.resetPuzzle2Level12ChargeVisuals();
    }
    const isPuzzle3Charge = this.puzzleStageRun?.gameplayMode === 'puzzle3';
    const usesPuzzle3LevelTenReverseCharge = this.configurePuzzle3LevelTenReverseCharge(
      isPuzzle3Charge,
      context,
    );
    const applyChargeState = (nextState: LongConnectionChargeState): void => {
      if (
        usesPuzzle3LevelTenReverseCharge
        && this.puzzle3LevelTenReverseChargeActive
      ) {
        this.applyPuzzle3LevelTenReverseChargeState(nextState);
        return;
      }
      this.applyLongConnectionChargeState(nextState);
    };
    const resolvedCompletionEffect = this.resolvePuzzle2ChargeCompletionEffect(
      state,
      completionEffect,
      context,
    );
    if (
      state.rolledBack
      && state.value <= 0
      && this.puzzleStageRun !== undefined
      && puzzleGameplayDefinition(this.puzzleStageRun.gameplayMode)?.chargeBehavior !== 'legacy'
    ) {
      if (this.longConnectionChargeCompletionTimer !== undefined) {
        window.clearTimeout(this.longConnectionChargeCompletionTimer);
        this.longConnectionChargeCompletionTimer = undefined;
      }
      this.pendingLongConnectionChargeState = undefined;
      this.clearLongConnectionChargeEffect();
      this.longConnectionCharge.classList.remove('is-stage-complete', 'is-cycle-fading');
      applyChargeState({
        ...state,
        rolledBack: false,
        visible: false,
        fullWidth: false,
      });
      return;
    }

    if (isPuzzle3Charge && state.cycleCompleted) {
      if (usesPuzzle3LevelTenReverseCharge) {
        if (this.longConnectionChargeCompletionTimer !== undefined) {
          window.clearTimeout(this.longConnectionChargeCompletionTimer);
          this.longConnectionChargeCompletionTimer = undefined;
        }
        this.pendingLongConnectionChargeState = undefined;
        this.clearLongConnectionChargeEffect();
        this.longConnectionCharge.classList.remove('is-stage-complete', 'is-cycle-fading');
        this.puzzle3LevelTenRetainedChargeColor = state.color;
        this.puzzle3LevelTenReverseChargeActive = true;
        this.puzzle3LevelTenReverseChargeValue = 0;
        applyChargeState({
          ...state,
          rolledBack: false,
          fullWidth: true,
          cycleCompleted: false,
        });
        return;
      }
      const praiseMessage = puzzle3ChargePraiseMessage(
        context?.totalNumbers ?? 0,
        state.completedFills ?? 0,
        state.justFilled === true,
        state.cycleCompleted === true,
      );
      if (praiseMessage) {
        this.boardScene.showStagePraise(praiseMessage, {
          showSparkles: false,
          placement: 'progress-board-gap',
        });
      }
      if (this.longConnectionChargeCompletionTimer !== undefined) {
        window.clearTimeout(this.longConnectionChargeCompletionTimer);
        this.longConnectionChargeCompletionTimer = undefined;
      }
      this.pendingLongConnectionChargeState = undefined;
      this.clearLongConnectionChargeEffect();
      this.longConnectionCharge.classList.remove('is-stage-complete', 'is-cycle-fading');
      applyChargeState({
        ...state,
        rolledBack: false,
        visible: false,
        fullWidth: false,
        cycleCompleted: false,
      });
      return;
    }

    if (state.cycleCompleted) {
      if (this.longConnectionChargeCompletionTimer !== undefined) {
        window.clearTimeout(this.longConnectionChargeCompletionTimer);
      }
      this.pendingLongConnectionChargeState = undefined;
      applyChargeState({
        ...state,
        value: LONG_CONNECTION_MAX_STEPS,
        visible: true,
        fullWidth: true,
        cycleCompleted: false,
      });
      this.longConnectionCharge.classList.remove('is-stage-complete', 'is-cycle-fading');
      void this.longConnectionCharge.offsetWidth;
      this.longConnectionCharge.classList.add(
        'is-active',
        'is-charge-full',
        'is-cycle-fading',
      );
      const rewardStar = this.reservePuzzle2ChargeRewardStar(context);
      this.playLongConnectionChargeCollectionEffect(
        context,
        rewardStar?.marker,
        rewardStar
          ? () => this.lightPuzzle2ChargeRewardStar(rewardStar.run, rewardStar.index)
          : undefined,
      );
      this.longConnectionChargeCompletionTimer = window.setTimeout(() => {
        this.longConnectionChargeCompletionTimer = undefined;
        this.longConnectionCharge.classList.remove('is-cycle-fading');
        const pendingState = this.pendingLongConnectionChargeState;
        this.pendingLongConnectionChargeState = undefined;
        if (pendingState) applyChargeState(pendingState);
        else applyChargeState({
          ...state,
          cycleCompleted: false,
          visible: false,
          fullWidth: false,
        });
      }, PUZZLE2_CHARGE_CYCLE_FADE_DURATION_MS);
      return;
    }

    if (state.justFilled) {
      const praiseMessage = isPuzzle3Charge
        ? puzzle3ChargePraiseMessage(
            context?.totalNumbers ?? 0,
            state.completedFills ?? 0,
            true,
            false,
          )
        : undefined;
      const playsPuzzle3FinalPetalBloom = (
        praiseMessage === 'Perfect!'
        && (context?.totalNumbers ?? 0) > 50
      );
      if (praiseMessage) {
        this.boardScene.showStagePraise(praiseMessage, {
          showSparkles: false,
          placement: 'progress-board-gap',
        });
      }
      if (this.longConnectionChargeCompletionTimer !== undefined) {
        window.clearTimeout(this.longConnectionChargeCompletionTimer);
      }
      this.pendingLongConnectionChargeState = undefined;
      this.longConnectionCharge.classList.remove('is-cycle-fading');
      if (resolvedCompletionEffect === 'progressive-stage') {
        this.applyLongConnectionChargeReleaseTier(puzzle2ChargeReleaseTier(context));
      } else {
        delete this.longConnectionCharge.dataset.releaseTier;
        this.longConnectionCharge.style.removeProperty('--long-charge-release-edge-size');
        this.longConnectionCharge.style.removeProperty('--long-charge-release-peak-size');
        this.longConnectionCharge.style.removeProperty('--long-charge-release-near-glow');
        this.longConnectionCharge.style.removeProperty('--long-charge-release-far-glow');
      }
      applyChargeState({
        ...state,
        value: LONG_CONNECTION_MAX_STEPS,
        visible: true,
        fullWidth: true,
      });
      this.longConnectionCharge.classList.remove('is-stage-complete');
      void this.longConnectionCharge.offsetWidth;
      this.longConnectionCharge.classList.add('is-active', 'is-stage-complete');
      if (
        context?.levelId === 2
        && this.puzzleStageRun?.gameplayMode === 'puzzle2'
      ) {
        this.syncPuzzle2ChargeProgressColor(state.color);
      }
      this.playLongConnectionChargeEffect(
        playsPuzzle3FinalPetalBloom ? 'petal-bloom' : resolvedCompletionEffect,
        context,
        state.color,
      );
      this.longConnectionChargeCompletionTimer = window.setTimeout(() => {
        this.longConnectionChargeCompletionTimer = undefined;
        this.longConnectionCharge.classList.remove('is-stage-complete');
        const pendingState = this.pendingLongConnectionChargeState;
        this.pendingLongConnectionChargeState = undefined;
        if (pendingState) applyChargeState(pendingState);
        else applyChargeState({
          ...state,
          justFilled: false,
          fullWidth: true,
        });
      }, PUZZLE2_CHARGE_COMPLETION_HOLD_DURATION_MS);
      return;
    }

    if (this.longConnectionChargeCompletionTimer !== undefined) {
      this.pendingLongConnectionChargeState = { ...state };
      if (isPuzzle3Charge) {
        this.longConnectionCharge.classList.remove('is-stage-complete', 'is-cycle-fading');
        applyChargeState(state);
        return;
      }
      if (state.fullWidth && state.value >= LONG_CONNECTION_MAX_STEPS) {
        applyChargeState({
          ...state,
          visible: true,
          fullWidth: true,
        });
      }
      return;
    }

    applyChargeState(state);
  }

  private setCoinRewardChip(chip: HTMLElement, amount: number): void {
    chip.hidden = amount <= 0;
    if (amount <= 0) return;
    chip.dataset.rewardAmount = String(amount);
  }

  private async collectCoinReward(chip: HTMLElement, amount: number): Promise<void> {
    if (amount <= 0) return;
    const previousBalance = Math.max(0, this.coinWallet.balance - amount);
    this.renderCoinBalance(false, previousBalance);
    this.playScreen.classList.add('is-completion-reward-visible');
    await nextFrame();

    const source = (chip.querySelector<HTMLElement>('img') ?? chip).getBoundingClientRect();
    const target = (
      this.playCoinBalance.querySelector<HTMLElement>('img') ?? this.playCoinBalance
    ).getBoundingClientRect();
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (
      reduceMotion
      || source.width <= 0
      || source.height <= 0
      || target.width <= 0
      || target.height <= 0
    ) {
      this.renderCoinBalance(true);
      return;
    }

    const layer = document.createElement('span');
    layer.className = 'coin-collection-layer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.append(layer);
    chip.classList.add('is-collecting');

    const coinCount = 5;
    const startCenterX = source.left + source.width * .5;
    const startCenterY = source.top + source.height * .5;
    const targetCenterX = target.left + target.width * .5;
    const targetCenterY = target.top + target.height * .5;
    const flights = Array.from({ length: coinCount }, (_, index) => {
      const coin = document.createElement('img');
      const fan = index - (coinCount - 1) * .5;
      const startX = startCenterX + fan * 3;
      const startY = startCenterY + Math.abs(fan) * 1.5;
      const deltaX = targetCenterX - startX;
      const deltaY = targetCenterY - startY;
      coin.className = 'coin-collection-flight';
      coin.src = './ui/currency/star-coin.png';
      coin.alt = '';
      coin.draggable = false;
      coin.style.left = `${startX}px`;
      coin.style.top = `${startY}px`;
      layer.append(coin);
      const flight = coin.animate([
        {
          opacity: 0,
          transform: `translate(-50%, -50%) translateY(5px) rotate(${fan * -8}deg) scale(.48)`,
          offset: 0,
        },
        {
          opacity: 1,
          transform: `translate(-50%, -50%) translateY(-4px) rotate(${fan * 5}deg) scale(1.02)`,
          offset: .16,
        },
        {
          opacity: 1,
          transform: `translate(calc(-50% + ${deltaX * .46 + fan * 8}px), calc(-50% + ${deltaY * .46 - 48 - Math.abs(fan) * 4}px)) rotate(${150 + fan * 24}deg) scale(.9)`,
          offset: .54,
        },
        {
          opacity: .92,
          transform: `translate(calc(-50% + ${deltaX}px), calc(-50% + ${deltaY}px)) rotate(${330 + fan * 20}deg) scale(.5)`,
          offset: 1,
        },
      ], {
        delay: index * 68,
        duration: 610,
        easing: 'cubic-bezier(.22,.68,.2,1)',
        fill: 'both',
      });
      return flight.finished
        .catch(() => undefined)
        .then(() => {
          const collected = Math.round(amount * (index + 1) / coinCount);
          this.renderCoinBalance(false, previousBalance + collected);
          coin.remove();
        });
    });

    try {
      await Promise.all(flights);
    } finally {
      layer.remove();
      chip.classList.remove('is-collecting');
      this.renderCoinBalance(true);
    }
    await waitFor(120);
  }

  private awardCurrentNormalLevelCoins(): number {
    if (this.playContext !== 'normal' || this.mode !== 'normal') return 0;
    if (this.currentLevelCoinReward > 0) return this.currentLevelCoinReward;
    const artworkRun = this.activeArtworkStageRun();
    const puzzleRun = this.puzzleStageRun;
    const sourceLevel = artworkRun?.sourceLevel ?? puzzleRun?.sourceLevel ?? this.currentLevel;
    const levelId = artworkRun?.levelId ?? puzzleRun?.levelId ?? sourceLevel?.levelId;
    if (
      !sourceLevel
      || sourceLevel.custom === true
      || levelId === undefined
      || !Number.isSafeInteger(levelId)
      || levelId < 0
    ) return 0;

    const rewardKey = `${this.settings.gameplayMode}:${levelId}`;
    if (this.coinWallet.rewardedLevelKeys.includes(rewardKey)) return 0;
    this.coinWallet = {
      balance: Math.min(
        Number.MAX_SAFE_INTEGER,
        this.coinWallet.balance + LEVEL_COMPLETION_COIN_REWARD,
      ),
      rewardedLevelKeys: [...this.coinWallet.rewardedLevelKeys, rewardKey],
    };
    saveCoinWallet(this.coinWallet);
    return LEVEL_COMPLETION_COIN_REWARD;
  }

  private bindSingleTouchInput(): void {
    this.playScreen.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'touch') return;
      if (this.activeGameTouchPointerId === undefined) {
        this.activeGameTouchPointerId = event.pointerId;
        return;
      }
      if (this.activeGameTouchPointerId !== event.pointerId) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }, { capture: true });

    const releaseTouch = (event: PointerEvent): void => {
      if (event.pointerType === 'touch' && this.activeGameTouchPointerId === event.pointerId) {
        this.activeGameTouchPointerId = undefined;
      }
    };
    this.playScreen.addEventListener('pointerup', releaseTouch, { capture: true });
    this.playScreen.addEventListener('pointercancel', releaseTouch, { capture: true });
  }

  private bindTouchPreviewDrag(): void {
    this.touchPreview.addEventListener('pointerdown', (event) => {
      if (
        !this.isTouchPreviewEnabled()
        || this.isTouchPreviewZoomMode()
        || !this.activeNeighborhoodPreview
        || this.settings.touchPreviewFollowsPointer
        || this.touchPreviewHiding
        || this.touchPreview.hidden
        || event.button !== 0
      ) return;
      event.preventDefault();
      event.stopPropagation();
      const bounds = this.touchPreview.getBoundingClientRect();
      const scale = this.uiVisualScale();
      this.touchPreviewDrag = {
        pointerId: event.pointerId,
        offsetX: (event.clientX - bounds.left) / scale,
        offsetY: (event.clientY - bounds.top) / scale,
      };
      this.touchPreview.classList.add('is-dragging');
      this.touchPreview.setPointerCapture(event.pointerId);
    });
    this.touchPreview.addEventListener('pointermove', (event) => {
      if (this.touchPreviewDrag?.pointerId !== event.pointerId) return;
      event.preventDefault();
      event.stopPropagation();
      const playBounds = this.playScreen.getBoundingClientRect();
      const scale = this.uiVisualScale();
      this.placeTouchPreview(
        (event.clientX - playBounds.left) / scale - this.touchPreviewDrag.offsetX,
        (event.clientY - playBounds.top) / scale - this.touchPreviewDrag.offsetY,
        true,
      );
    });
    const finishDrag = (event: PointerEvent): void => this.finishTouchPreviewDrag(event.pointerId);
    this.touchPreview.addEventListener('pointerup', finishDrag);
    this.touchPreview.addEventListener('pointercancel', finishDrag);
    this.touchPreview.addEventListener('lostpointercapture', finishDrag);
  }

  private finishTouchPreviewDrag(pointerId: number): void {
    if (this.touchPreviewDrag?.pointerId !== pointerId) return;
    this.touchPreviewDrag = undefined;
    this.touchPreview.classList.remove('is-dragging');
    if (this.touchPreview.hasPointerCapture(pointerId)) {
      this.touchPreview.releasePointerCapture(pointerId);
    }
  }

  private bindTouchPreviewViewportDrag(): void {
    this.touchPreviewViewport.addEventListener('pointerdown', (event) => {
      if (
        !this.isTouchPreviewZoomMode()
        || this.touchPreviewViewport.hidden
        || !this.touchPreviewViewportGeometry
        || event.button !== 0
      ) return;
      event.preventDefault();
      event.stopPropagation();
      const boardBounds = this.touchPreviewBoard.getBoundingClientRect();
      const frameBounds = this.touchPreviewViewport.getBoundingClientRect();
      this.touchPreviewViewportDrag = {
        pointerId: event.pointerId,
        offsetX: (event.clientX - frameBounds.left) / Math.max(1, boardBounds.width),
        offsetY: (event.clientY - frameBounds.top) / Math.max(1, boardBounds.height),
      };
      this.touchPreviewViewport.classList.add('is-dragging');
      this.touchPreviewViewport.setPointerCapture(event.pointerId);
    });
    this.touchPreviewViewport.addEventListener('pointermove', (event) => {
      if (this.touchPreviewViewportDrag?.pointerId !== event.pointerId) return;
      event.preventDefault();
      event.stopPropagation();
      this.moveBoardViewportFromPreview(event.clientX, event.clientY);
    });
    const finishViewportDrag = (event: PointerEvent): void => {
      if (this.touchPreviewViewportDrag?.pointerId !== event.pointerId) return;
      this.touchPreviewViewportDrag = undefined;
      this.touchPreviewViewport.classList.remove('is-dragging');
      if (this.touchPreviewViewport.hasPointerCapture(event.pointerId)) {
        this.touchPreviewViewport.releasePointerCapture(event.pointerId);
      }
    };
    this.touchPreviewViewport.addEventListener('pointerup', finishViewportDrag);
    this.touchPreviewViewport.addEventListener('pointercancel', finishViewportDrag);
    this.touchPreviewViewport.addEventListener('lostpointercapture', finishViewportDrag);
  }

  private moveBoardViewportFromPreview(clientX: number, clientY: number): void {
    const drag = this.touchPreviewViewportDrag;
    const geometry = this.touchPreviewViewportGeometry;
    if (!drag || !geometry) return;
    const boardBounds = this.touchPreviewBoard.getBoundingClientRect();
    const pointerX = (clientX - boardBounds.left) / Math.max(1, boardBounds.width);
    const pointerY = (clientY - boardBounds.top) / Math.max(1, boardBounds.height);
    const frameLeft = pointerX - drag.offsetX;
    const frameTop = pointerY - drag.offsetY;
    const horizontalTravel = Math.max(0, geometry.contentWidth - geometry.frameWidth);
    const verticalTravel = Math.max(0, geometry.contentHeight - geometry.frameHeight);
    const scrollX = horizontalTravel <= 0
      ? 0.5
      : (frameLeft - geometry.contentLeft) / horizontalTravel;
    const scrollY = verticalTravel <= 0
      ? 0.5
      : (frameTop - geometry.contentTop) / verticalTravel;
    this.boardScene.setBoardViewportPosition(scrollX, scrollY);
  }

  private handleNeighborhoodPreview(preview: BoardNeighborhoodPreview | null): void {
    const previousPreview = this.activeNeighborhoodPreview;
    const zoomMode = this.isTouchPreviewZoomMode();
    const focusIndex = preview?.cells.find((cell) => cell.center)?.index;
    const activePreview = zoomMode ? preview : focusIndex === undefined ? null : preview;
    this.activeNeighborhoodPreview = activePreview;
    if (!this.isTouchPreviewEnabled() || !activePreview || this.currentScreen !== 'play') {
      this.hideTouchPreview(previousPreview);
      return;
    }

    const shouldAnimateIn = previousPreview === null || this.touchPreview.hidden || this.touchPreviewHiding;
    this.touchPreviewLastOrigin = {
      x: activePreview.originClientX,
      y: activePreview.originClientY,
    };
    this.touchPreview.hidden = false;
    this.renderNeighborhoodPreview(activePreview);
    if (zoomMode) {
      this.cancelTouchPreviewVisibilityAnimation();
      this.touchPreviewHiding = false;
      this.applyTouchPreviewVisibility(1, 1);
      this.repositionTouchPreview();
      return;
    }
    if (activePreview.pointer && this.settings.touchPreviewFollowsPointer && !this.touchPreviewDrag) {
      this.placeTouchPreviewAbove(activePreview.clientX, activePreview.clientY, !shouldAnimateIn);
    } else if (shouldAnimateIn) {
      this.repositionTouchPreview();
    }
    if (shouldAnimateIn) this.animateTouchPreviewIn(activePreview);
  }

  private renderHoldScore(score: BoardHoldScore | null): void {
    const visible = (
      this.settings.showDifficultyScore
      && score !== null
      && this.currentScreen === 'play'
    );
    this.holdScoreFormula.classList.toggle('is-inactive', !visible);
    this.holdScoreFormula.setAttribute('aria-hidden', String(!visible));
    if (!score) return;
    this.holdScoreTotal.textContent = String(score.total);
    this.holdScoreChoice.textContent = String(score.choiceScore);
    this.holdScoreDistance.textContent = String(score.nextNumberDistance);
    this.holdScoreBranch.textContent = String(score.reasoningBranchScore);
    this.holdScoreBadge.textContent = String(score.badgeScore);
    this.holdScoreDigits.textContent = String(score.totalDigitScore);
    this.holdScoreExtra.textContent = String(score.extraScore);
    this.holdScoreFeasible.textContent = String(score.feasibleChoiceCount);
  }

  private renderTouchPreviewState(): void {
    const previewSize = this.settings.touchPreviewSize;
    const enabled = previewSize !== 'off';
    const zoomMode = previewSize === 'zoom';
    const followsPointer = enabled && !zoomMode && this.settings.touchPreviewFollowsPointer;
    this.touchPreview.dataset.size = previewSize;
    if (!enabled || !followsPointer) this.cancelTouchPreviewPositionAnimation();
    this.touchPreview.classList.toggle('is-following', followsPointer);
    this.touchPreview.classList.toggle('is-zoom-mode', zoomMode);
    this.touchPreview.setAttribute(
      'aria-label',
      zoomMode
        ? '完整关卡缩略图，可拖动红色视口框移动放大棋盘'
        : followsPointer
        ? '正在跟随触摸位置的关卡小窗'
        : '关卡小窗，可按住任意位置拖动',
    );
    if (!enabled || this.currentScreen !== 'play') {
      const previousPreview = this.activeNeighborhoodPreview;
      if (!enabled) this.activeNeighborhoodPreview = null;
      this.hideTouchPreview(previousPreview);
      return;
    }
    if (!this.activeNeighborhoodPreview) {
      this.hideTouchPreview();
      return;
    }
    const shouldAnimateIn = this.touchPreview.hidden || this.touchPreviewHiding;
    this.touchPreview.hidden = false;
    this.renderNeighborhoodPreview(this.activeNeighborhoodPreview);
    if (zoomMode) {
      this.cancelTouchPreviewVisibilityAnimation();
      this.touchPreviewHiding = false;
      this.applyTouchPreviewVisibility(1, 1);
      this.repositionTouchPreview();
      return;
    }
    if (this.settings.touchPreviewFollowsPointer && this.activeNeighborhoodPreview.pointer) {
      this.placeTouchPreviewAbove(
        this.activeNeighborhoodPreview.clientX,
        this.activeNeighborhoodPreview.clientY,
        !shouldAnimateIn,
      );
    } else {
      this.repositionTouchPreview();
    }
    if (shouldAnimateIn) this.animateTouchPreviewIn(this.activeNeighborhoodPreview);
  }

  private animateTouchPreviewIn(preview: BoardNeighborhoodPreview): void {
    const wasAnimating = this.touchPreviewVisibilityFrame !== undefined;
    this.cancelTouchPreviewVisibilityAnimation();
    this.touchPreviewHiding = false;
    this.setTouchPreviewAnimationOrigin(preview.originClientX, preview.originClientY);
    if (!wasAnimating) this.applyTouchPreviewVisibility(0.08, 0);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.applyTouchPreviewVisibility(1, 1);
      return;
    }

    this.touchPreviewVisibilityAnimation = {
      fromScale: this.touchPreviewVisibilityScale,
      fromOpacity: this.touchPreviewVisibilityOpacity,
      toScale: 1,
      toOpacity: 1,
      duration: TOUCH_PREVIEW_ENTER_DURATION_MS,
      hideOnComplete: false,
    };
    this.touchPreviewVisibilityFrame = requestAnimationFrame((timestamp) => (
      this.animateTouchPreviewVisibility(timestamp)
    ));
  }

  private hideTouchPreview(preview?: BoardNeighborhoodPreview | null): void {
    if (this.touchPreview.hidden || this.touchPreviewHiding) return;
    this.touchPreviewHiding = true;
    this.cancelTouchPreviewPositionAnimation();
    const drag = this.touchPreviewDrag;
    this.touchPreviewDrag = undefined;
    this.touchPreview.classList.remove('is-dragging');
    if (drag && this.touchPreview.hasPointerCapture(drag.pointerId)) {
      this.touchPreview.releasePointerCapture(drag.pointerId);
    }
    const viewportDrag = this.touchPreviewViewportDrag;
    this.touchPreviewViewportDrag = undefined;
    this.touchPreviewViewport.classList.remove('is-dragging');
    if (viewportDrag && this.touchPreviewViewport.hasPointerCapture(viewportDrag.pointerId)) {
      this.touchPreviewViewport.releasePointerCapture(viewportDrag.pointerId);
    }

    const origin = preview
      ? { x: preview.originClientX, y: preview.originClientY }
      : this.touchPreviewLastOrigin;
    if (!origin || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.finishTouchPreviewHide();
      return;
    }

    this.cancelTouchPreviewVisibilityAnimation();
    this.setTouchPreviewAnimationOrigin(origin.x, origin.y);
    this.touchPreviewVisibilityAnimation = {
      fromScale: this.touchPreviewVisibilityScale,
      fromOpacity: this.touchPreviewVisibilityOpacity,
      toScale: 0.08,
      toOpacity: 0,
      duration: TOUCH_PREVIEW_EXIT_DURATION_MS,
      hideOnComplete: true,
    };
    this.touchPreviewVisibilityFrame = requestAnimationFrame((timestamp) => (
      this.animateTouchPreviewVisibility(timestamp)
    ));
  }

  private animateTouchPreviewVisibility(timestamp: number): void {
    this.touchPreviewVisibilityFrame = undefined;
    const animation = this.touchPreviewVisibilityAnimation;
    if (!animation) return;
    if (animation.startTime === undefined) animation.startTime = timestamp;
    const progress = Math.min(1, Math.max(0, (timestamp - animation.startTime) / animation.duration));
    const scaleProgress = animation.hideOnComplete
      ? progress ** 3
      : 1 + 2.35 * (progress - 1) ** 3 + 1.35 * (progress - 1) ** 2;
    const opacityProgress = animation.hideOnComplete
      ? progress ** 2
      : 1 - (1 - progress) ** 3;
    this.applyTouchPreviewVisibility(
      animation.fromScale + (animation.toScale - animation.fromScale) * scaleProgress,
      animation.fromOpacity + (animation.toOpacity - animation.fromOpacity) * opacityProgress,
    );

    if (progress < 1) {
      this.touchPreviewVisibilityFrame = requestAnimationFrame((nextTimestamp) => (
        this.animateTouchPreviewVisibility(nextTimestamp)
      ));
      return;
    }

    this.touchPreviewVisibilityAnimation = undefined;
    if (animation.hideOnComplete && !this.activeNeighborhoodPreview) {
      this.finishTouchPreviewHide();
      return;
    }
    this.touchPreviewHiding = false;
    this.applyTouchPreviewVisibility(1, 1);
  }

  private applyTouchPreviewVisibility(scale: number, opacity: number): void {
    this.touchPreviewVisibilityScale = scale;
    this.touchPreviewVisibilityOpacity = opacity;
    this.touchPreviewSurface.style.transform = `scale(${scale})`;
    this.touchPreviewSurface.style.opacity = String(opacity);
  }

  private setTouchPreviewAnimationOrigin(clientX: number, clientY: number): void {
    const bounds = this.touchPreview.getBoundingClientRect();
    const scale = this.uiVisualScale();
    this.touchPreviewSurface.style.transformOrigin = (
      `${(clientX - bounds.left) / scale}px ${(clientY - bounds.top) / scale}px`
    );
  }

  private cancelTouchPreviewVisibilityAnimation(): void {
    if (this.touchPreviewVisibilityFrame !== undefined) {
      cancelAnimationFrame(this.touchPreviewVisibilityFrame);
      this.touchPreviewVisibilityFrame = undefined;
    }
    this.touchPreviewVisibilityAnimation = undefined;
  }

  private finishTouchPreviewHide(): void {
    this.cancelTouchPreviewVisibilityAnimation();
    this.touchPreviewHiding = false;
    this.touchPreview.hidden = true;
    this.applyTouchPreviewVisibility(0.08, 0);
    this.renderNeighborhoodPreview(null);
  }

  private renderNeighborhoodPreview(preview: BoardNeighborhoodPreview | null): void {
    const zoomMode = this.isTouchPreviewZoomMode();
    const artworkRun = this.activeArtworkStageRun();
    this.touchPreviewBoard.style.setProperty(
      '--level-ball-color',
      artworkRun
        ? `#${artworkBallColor(artworkRun.levelId).toString(16).padStart(6, '0')}`
        : levelBallColorCss(this.currentLevel?.levelId ?? 1),
    );
    this.touchPreviewBoard.classList.toggle('is-active', preview !== null);
    if (!preview) {
      this.touchPreviewBoard.classList.remove('has-focus');
      this.touchPreviewCells.replaceChildren();
      this.touchPreviewCellNodes.clear();
      this.touchPreviewPathLines.replaceChildren();
      this.touchPreviewPathLineNodes.clear();
      this.touchPreviewPointerLine.toggleAttribute('hidden', true);
      this.touchPreviewViewport.hidden = true;
      this.touchPreviewViewportGeometry = undefined;
      this.touchPreviewBoard.setAttribute('aria-label', '等待关卡载入');
      return;
    }

    const center = preview.cells.find((cell) => cell.center);
    const hasFocus = center !== undefined;
    this.touchPreviewBoard.classList.toggle('has-focus', hasFocus);
    const maxOffset = Math.max(
      0.5,
      ...preview.cells.flatMap((cell) => [Math.abs(cell.offsetX), Math.abs(cell.offsetY)]),
    );
    const boardSize = Math.max(
      1,
      Math.min(
        this.touchPreviewBoard.clientWidth || 144,
        this.touchPreviewBoard.clientHeight || this.touchPreviewBoard.clientWidth || 144,
      ),
    );
    const defaultGridUnitSize = (boardSize * 0.84) / Math.max(1, maxOffset * 2);
    const cellDiameterToStep = preview.viewport?.cellDiameterToStep ?? 0.62;
    const zoomContentWidth = (
      Math.max(...preview.cells.map((cell) => cell.offsetX))
      - Math.min(...preview.cells.map((cell) => cell.offsetX))
      + cellDiameterToStep
    );
    const zoomContentHeight = (
      Math.max(...preview.cells.map((cell) => cell.offsetY))
      - Math.min(...preview.cells.map((cell) => cell.offsetY))
      + cellDiameterToStep
    );
    const gridUnitSize = zoomMode
      ? (boardSize * 0.84) / Math.max(cellDiameterToStep, zoomContentWidth, zoomContentHeight)
      : defaultGridUnitSize;
    const offsetPercent = (offset: number): number => (
      50 + (offset * gridUnitSize / boardSize) * 100
    );
    const contentScale = this.settings.touchPreviewSize === 'large' ? 0.6 : 1;
    const targetGridUnitSize = boardSize * 0.31 * contentScale;
    const cameraScale = zoomMode
      ? 1
      : Math.max(0.25, Math.min(12, targetGridUnitSize / gridUnitSize));
    const targetCellSize = boardSize * 0.2 * contentScale;
    const cellSize = zoomMode
      ? gridUnitSize * cellDiameterToStep
      : targetCellSize / cameraScale;
    this.touchPreviewBoard.style.setProperty('--touch-preview-cell-size', `${cellSize.toFixed(2)}px`);
    this.touchPreviewBoard.style.setProperty(
      '--touch-preview-line-width',
      `${Math.max(3.5, Math.min(4.5, boardSize * 0.03)).toFixed(2)}px`,
    );
    const positions = new Map<number, { x: number; y: number }>();

    preview.cells.forEach((previewCell) => {
      const position = {
        x: offsetPercent(previewCell.offsetX),
        y: offsetPercent(previewCell.offsetY),
      };
      positions.set(previewCell.index, position);
      let cell = this.touchPreviewCellNodes.get(previewCell.index);
      if (!cell) {
        cell = document.createElement('span');
        this.touchPreviewCellNodes.set(previewCell.index, cell);
        this.touchPreviewCells.append(cell);
      }
      const className = [
        'touch-preview-cell',
        previewCell.value === null ? 'is-hidden' : '',
        previewCell.center ? 'is-center' : '',
        previewCell.inFocusRing ? 'is-in-focus-ring' : '',
      ].filter(Boolean).join(' ');
      if (cell.className !== className) cell.className = className;
      const x = `${position.x.toFixed(3)}%`;
      const y = `${position.y.toFixed(3)}%`;
      if (cell.style.getPropertyValue('--preview-x') !== x) cell.style.setProperty('--preview-x', x);
      if (cell.style.getPropertyValue('--preview-y') !== y) cell.style.setProperty('--preview-y', y);
      const text = previewCell.value === null ? '' : String(previewCell.value);
      if (cell.textContent !== text) cell.textContent = text;
      const fontScale = zoomMode
        ? preview.viewport?.numberFontToCellDiameter ?? 0.6
        : text.length >= 3 ? 0.37 : text.length === 2 ? 0.48 : 0.6;
      const fontSize = `${
        (zoomMode
          ? Math.max(1.7, cellSize * fontScale)
          : Math.max(3.5 / cameraScale, cellSize * fontScale)
        ).toFixed(2)
      }px`;
      if (cell.style.getPropertyValue('--touch-preview-font-size') !== fontSize) {
        cell.style.setProperty('--touch-preview-font-size', fontSize);
      }
      cell.setAttribute('aria-hidden', 'true');
    });

    this.touchPreviewCellNodes.forEach((cell, index) => {
      if (positions.has(index)) return;
      cell.remove();
      this.touchPreviewCellNodes.delete(index);
    });

    const focusPosition = center ? positions.get(center.index) : undefined;
    if (zoomMode) {
      this.touchPreviewBoard.style.setProperty('--preview-camera-x', '0px');
      this.touchPreviewBoard.style.setProperty('--preview-camera-y', '0px');
      this.touchPreviewBoard.style.setProperty('--preview-camera-scale', '1');
    } else if (focusPosition) {
      const cameraX = boardSize * 0.5 - (focusPosition.x / 100) * boardSize * cameraScale;
      const cameraY = boardSize * 0.5 - (focusPosition.y / 100) * boardSize * cameraScale;
      const cameraProperties = {
        '--preview-camera-x': `${cameraX.toFixed(3)}px`,
        '--preview-camera-y': `${cameraY.toFixed(3)}px`,
        '--preview-camera-scale': cameraScale.toFixed(5),
      };
      Object.entries(cameraProperties).forEach(([name, value]) => {
        if (this.touchPreviewBoard.style.getPropertyValue(name) !== value) {
          this.touchPreviewBoard.style.setProperty(name, value);
        }
      });
    }

    const setLineCoordinates = (
      line: SVGLineElement,
      from: { x: number; y: number },
      to: { x: number; y: number },
    ): void => {
      const coordinates = {
        x1: from.x.toFixed(3),
        y1: from.y.toFixed(3),
        x2: to.x.toFixed(3),
        y2: to.y.toFixed(3),
      };
      Object.entries(coordinates).forEach(([name, value]) => {
        if (line.getAttribute(name) !== value) line.setAttribute(name, value);
        const property = `--preview-${name}`;
        const percentage = `${value}%`;
        if (line.style.getPropertyValue(property) !== percentage) {
          line.style.setProperty(property, percentage);
        }
      });
    };
    const activeLineKeys = new Set<string>();
    const focusRingIndices = new Set(
      preview.cells.filter((cell) => cell.inFocusRing).map((cell) => cell.index),
    );
    preview.lines.forEach(({ fromIndex, toIndex }) => {
      const from = positions.get(fromIndex);
      const to = positions.get(toIndex);
      if (!from || !to) return;
      const key = fromIndex < toIndex ? `${fromIndex}:${toIndex}` : `${toIndex}:${fromIndex}`;
      activeLineKeys.add(key);
      let line = this.touchPreviewPathLineNodes.get(key);
      if (!line) {
        line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.classList.add('touch-preview-path-line');
        this.touchPreviewPathLineNodes.set(key, line);
        this.touchPreviewPathLines.append(line);
      }
      line.classList.toggle(
        'is-in-focus-ring',
        focusRingIndices.has(fromIndex) && focusRingIndices.has(toIndex),
      );
      setLineCoordinates(line, from, to);
    });

    this.touchPreviewPathLineNodes.forEach((line, key) => {
      if (activeLineKeys.has(key)) return;
      line.remove();
      this.touchPreviewPathLineNodes.delete(key);
    });

    const pointerStart = preview.pointer ? positions.get(preview.pointer.fromIndex) : undefined;
    if (preview.pointer && pointerStart) {
      const pointerEnd = {
        x: offsetPercent(preview.pointer.offsetX),
        y: offsetPercent(preview.pointer.offsetY),
      };
      this.touchPreviewPointerLine.toggleAttribute('hidden', false);
      setLineCoordinates(this.touchPreviewPointerLine, pointerStart, pointerEnd);
    } else {
      this.touchPreviewPointerLine.toggleAttribute('hidden', true);
    }

    this.renderTouchPreviewViewport(preview, positions, cellSize, boardSize);
    this.touchPreviewBoard.setAttribute(
      'aria-label',
      zoomMode
        ? '完整关卡缩略图，红框表示当前放大区域'
        : center === undefined
        ? `按住棋盘数字查看当前格周围${this.settings.touchPreviewSize === 'large' ? '两圈' : '一圈'}`
        : `完整关卡网格，当前格${center.value === null ? '为隐藏数字' : `数字为 ${center.value}`}`,
    );
  }

  private renderTouchPreviewViewport(
    preview: BoardNeighborhoodPreview,
    positions: ReadonlyMap<number, { x: number; y: number }>,
    cellSize: number,
    boardSize: number,
  ): void {
    if (!this.isTouchPreviewZoomMode() || !preview.viewport || positions.size === 0) {
      this.touchPreviewViewport.hidden = true;
      this.touchPreviewViewportGeometry = undefined;
      return;
    }

    const positionValues = [...positions.values()];
    const cellRadius = (cellSize / Math.max(1, boardSize)) * 0.5;
    const contentLeft = Math.max(0.01, Math.min(...positionValues.map(({ x }) => x / 100)) - cellRadius);
    const contentTop = Math.max(0.01, Math.min(...positionValues.map(({ y }) => y / 100)) - cellRadius);
    const contentRight = Math.min(0.99, Math.max(...positionValues.map(({ x }) => x / 100)) + cellRadius);
    const contentBottom = Math.min(0.99, Math.max(...positionValues.map(({ y }) => y / 100)) + cellRadius);
    const contentWidth = Math.max(0.01, contentRight - contentLeft);
    const contentHeight = Math.max(0.01, contentBottom - contentTop);
    const frameWidth = contentWidth * preview.viewport.viewportWidthRatio;
    const frameHeight = contentHeight * preview.viewport.viewportHeightRatio;
    const frameLeft = contentLeft + (contentWidth - frameWidth) * preview.viewport.scrollX;
    const frameTop = contentTop + (contentHeight - frameHeight) * preview.viewport.scrollY;

    this.touchPreviewViewportGeometry = {
      contentLeft,
      contentTop,
      contentWidth,
      contentHeight,
      frameWidth,
      frameHeight,
    };
    this.touchPreviewViewport.style.left = `${(frameLeft * 100).toFixed(3)}%`;
    this.touchPreviewViewport.style.top = `${(frameTop * 100).toFixed(3)}%`;
    this.touchPreviewViewport.style.width = `${(frameWidth * 100).toFixed(3)}%`;
    this.touchPreviewViewport.style.height = `${(frameHeight * 100).toFixed(3)}%`;
    this.touchPreviewViewport.hidden = false;
  }

  private repositionTouchPreview(): void {
    if (!this.isTouchPreviewEnabled() || this.touchPreview.hidden || this.touchPreviewDrag) return;
    if (this.isTouchPreviewZoomMode()) {
      this.placeTouchPreview(10, 10, false);
      return;
    }
    if (this.settings.touchPreviewFollowsPointer && this.activeNeighborhoodPreview?.pointer) {
      this.placeTouchPreviewAbove(
        this.activeNeighborhoodPreview.clientX,
        this.activeNeighborhoodPreview.clientY,
      );
      return;
    }
    if (this.manualTouchPreviewPosition) {
      this.placeTouchPreview(
        this.manualTouchPreviewPosition.left,
        this.manualTouchPreviewPosition.top,
        true,
      );
      return;
    }
    const playBounds = this.playScreen.getBoundingClientRect();
    const hostBounds = this.gameHost.getBoundingClientRect();
    const scale = this.uiVisualScale();
    this.placeTouchPreview(
      (hostBounds.right - playBounds.left) / scale - this.touchPreview.offsetWidth - 10,
      (hostBounds.top - playBounds.top) / scale + 10,
      true,
    );
  }

  private placeTouchPreviewAbove(clientX: number, clientY: number, smooth = true): void {
    const playBounds = this.playScreen.getBoundingClientRect();
    const scale = this.uiVisualScale();
    this.placeTouchPreview(
      (clientX - playBounds.left) / scale - this.touchPreview.offsetWidth * 0.5,
      (clientY - playBounds.top) / scale - this.touchPreview.offsetHeight - 24,
      false,
      smooth,
    );
  }

  private placeTouchPreview(
    left: number,
    top: number,
    rememberManualPosition: boolean,
    smooth = false,
  ): void {
    const playBounds = this.playScreen.getBoundingClientRect();
    const scale = this.uiVisualScale();
    const margin = 8;
    const maxLeft = Math.max(margin, this.playScreen.clientWidth - this.touchPreview.offsetWidth - margin);
    const maxTop = Math.max(margin, this.playScreen.clientHeight - this.touchPreview.offsetHeight - margin);
    const nextPosition = {
      left: Math.min(maxLeft, Math.max(margin, left)),
      top: Math.min(maxTop, Math.max(margin, top)),
    };
    if (rememberManualPosition) this.manualTouchPreviewPosition = nextPosition;
    if (smooth && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.touchPreviewTargetPosition = nextPosition;
      if (!this.touchPreviewRenderedPosition) {
        const bounds = this.touchPreview.getBoundingClientRect();
        this.touchPreviewRenderedPosition = {
          left: (bounds.left - playBounds.left) / scale,
          top: (bounds.top - playBounds.top) / scale,
        };
      }
      if (this.touchPreviewPositionFrame === undefined) {
        this.touchPreviewLastFrameTime = undefined;
        this.touchPreviewPositionFrame = requestAnimationFrame((timestamp) => (
          this.animateTouchPreviewPosition(timestamp)
        ));
      }
      return;
    }
    this.cancelTouchPreviewPositionAnimation();
    this.applyTouchPreviewPosition(nextPosition);
  }

  private animateTouchPreviewPosition(timestamp: number): void {
    this.touchPreviewPositionFrame = undefined;
    const target = this.touchPreviewTargetPosition;
    if (!target) return;
    const current = this.touchPreviewRenderedPosition ?? target;
    const deltaX = target.left - current.left;
    const deltaY = target.top - current.top;
    if (Math.abs(deltaX) < 0.35 && Math.abs(deltaY) < 0.35) {
      this.applyTouchPreviewPosition(target);
      this.touchPreviewTargetPosition = undefined;
      this.touchPreviewLastFrameTime = undefined;
      return;
    }
    const elapsed = this.touchPreviewLastFrameTime === undefined
      ? 1000 / 60
      : Math.min(40, Math.max(1, timestamp - this.touchPreviewLastFrameTime));
    this.touchPreviewLastFrameTime = timestamp;
    const interpolation = 1 - Math.exp(-elapsed / 55);
    this.applyTouchPreviewPosition({
      left: current.left + deltaX * interpolation,
      top: current.top + deltaY * interpolation,
    });
    this.touchPreviewPositionFrame = requestAnimationFrame((nextTimestamp) => (
      this.animateTouchPreviewPosition(nextTimestamp)
    ));
  }

  private applyTouchPreviewPosition(position: { left: number; top: number }): void {
    this.touchPreview.style.right = 'auto';
    this.touchPreview.style.left = '0';
    this.touchPreview.style.top = '0';
    this.touchPreview.style.transform = `translate3d(${position.left}px, ${position.top}px, 0)`;
    this.touchPreviewRenderedPosition = position;
  }

  private cancelTouchPreviewPositionAnimation(): void {
    if (this.touchPreviewPositionFrame !== undefined) cancelAnimationFrame(this.touchPreviewPositionFrame);
    this.touchPreviewPositionFrame = undefined;
    this.touchPreviewTargetPosition = undefined;
    this.touchPreviewLastFrameTime = undefined;
  }

  private isTouchPreviewEnabled(): boolean {
    return this.settings.touchPreviewSize !== 'off';
  }

  private isTouchPreviewZoomMode(): boolean {
    return this.settings.touchPreviewSize === 'zoom';
  }

  private selectedTouchPreviewSize(): TouchPreviewSize {
    const value = this.touchPreviewSizeControl.querySelector<HTMLInputElement>(
      'input[name="touch-preview-size"]:checked',
    )?.value;
    return isTouchPreviewSize(value) ? value : 'off';
  }

  private setTouchPreviewSizeControl(size: TouchPreviewSize): void {
    this.touchPreviewSizeControl.querySelectorAll<HTMLInputElement>(
      'input[name="touch-preview-size"]',
    ).forEach((input) => {
      input.checked = input.value === size;
    });
  }

  private selectedInputMode(): InputMode {
    const value = this.inputModeControl.querySelector<HTMLInputElement>(
      'input[name="input-mode"]:checked',
    )?.value;
    return isInputMode(value) ? value : 'drag';
  }

  private setInputModeControl(mode: InputMode): void {
    this.inputModeControl.querySelectorAll<HTMLInputElement>('input[name="input-mode"]').forEach((input) => {
      input.checked = input.value === mode;
    });
  }

  private renderInputMode(): void {
    this.playScreen.classList.toggle('is-click-input', usesClickInput(this.settings.inputMode));
  }

  private selectedGameplayMode(): GameplayMode {
    const value = this.gameplayModeControl.querySelector<HTMLInputElement>(
      'input[name="gameplay-mode"]:checked',
    )?.value;
    return isGameplayMode(value) ? value : 'drawing';
  }

  private setGameplayModeControl(mode: GameplayMode): void {
    this.gameplayModeControl.querySelectorAll<HTMLInputElement>(
      'input[name="gameplay-mode"]',
    ).forEach((input) => {
      input.checked = input.value === mode;
    });
  }

  private drawingLevelOptions(): readonly LevelData[] {
    return [LEVEL_ONE_ONE_LEVEL, ...orderDrawingLevels(this.levels)];
  }

  private normalLevelOptions(): readonly LevelData[] {
    return puzzleGameplayDefinition(this.settings.gameplayMode)?.levels
      ?? this.drawingLevelOptions();
  }

  private selectedNormalLevelId(): number {
    if (this.settings.gameplayMode === 'puzzle') return this.settings.selectedPuzzleLevelId;
    if (this.settings.gameplayMode === 'puzzle2') return this.settings.selectedPuzzle2LevelId;
    if (this.settings.gameplayMode === 'puzzle3') return this.settings.selectedPuzzle3LevelId;
    return this.settings.selectedLevelId;
  }

  private setSelectedNormalLevelId(levelId: number): void {
    if (this.settings.gameplayMode === 'puzzle') {
      this.settings.selectedPuzzleLevelId = levelId;
    } else if (this.settings.gameplayMode === 'puzzle2') {
      this.settings.selectedPuzzle2LevelId = levelId;
    } else if (this.settings.gameplayMode === 'puzzle3') {
      this.settings.selectedPuzzle3LevelId = levelId;
    } else {
      this.settings.selectedLevelId = levelId;
    }
  }

  private selectedUiTheme(): UiTheme {
    const value = this.uiThemeControl.querySelector<HTMLInputElement>(
      'input[name="ui-theme"]:checked',
    )?.value;
    return isUiTheme(value) ? value : 'default';
  }

  private setUiThemeControl(theme: UiTheme): void {
    this.uiThemeControl.querySelectorAll<HTMLInputElement>('input[name="ui-theme"]').forEach((input) => {
      input.checked = input.value === theme;
    });
  }

  private bindSettings(): void {
    this.settingsDialog.addEventListener('change', () => this.applySettingsChange());
    query('#settings-level-list-row').addEventListener('click', () => {
      const source: LevelPickerSource = this.settingsContext === 'play'
        ? 'settings-play'
        : 'settings-lobby';
      this.settingsDialog.close();
      this.openLevelPicker(source);
    });
    query('#video-stats-button').addEventListener('click', () => this.openVideoStats());
    query('#video-stats-reset').addEventListener('click', () => this.resetVideoStats());
    query('#settings-clear-data-button').addEventListener('click', () => this.clearAllLocalData());
    query('#settings-quick-complete-row').addEventListener('click', () => {
      if (this.settingsContext !== 'play') return;
      this.settingsDialog.close();
      this.boardScene.setPaused(false);
      this.boardScene.quickComplete();
    });
    this.settingsRestartButton.addEventListener('click', () => this.restartFromSettings());
    query('#settings-lobby-button').addEventListener('click', () => {
      this.settingsDialog.close();
      if (this.settingsContext === 'play') this.leavePlayScreen();
      else this.backToLobby();
    });
    this.settingsDialog.addEventListener('close', () => {
      if (this.settingsContext === 'play' && !this.levelPickerDialog.open) {
        this.resumeBoardAfterOverlay();
      }
    });
  }

  private refreshLevels(): void {
    this.levels = loadLevelCollection(this.builtInLevels);
    const drawingLevels = this.drawingLevelOptions();
    if (!drawingLevels.some((level) => level.levelId === this.settings.selectedLevelId)) {
      this.settings.selectedLevelId = drawingLevels[0]?.levelId ?? LEVEL_ONE_ONE_LEVEL_ID;
    }
    const puzzle1 = puzzleGameplayDefinition('puzzle')!;
    if (!puzzle1.levels.some((level) => level.levelId === this.settings.selectedPuzzleLevelId)) {
      this.settings.selectedPuzzleLevelId = puzzle1.levels[0]?.levelId ?? 1;
    }
    const puzzle2 = puzzleGameplayDefinition('puzzle2')!;
    if (!puzzle2.levels.some((level) => level.levelId === this.settings.selectedPuzzle2LevelId)) {
      this.settings.selectedPuzzle2LevelId = puzzle2.levels[0]?.levelId ?? 1;
    }
    const puzzle3 = puzzleGameplayDefinition('puzzle3')!;
    if (!puzzle3.levels.some((level) => level.levelId === this.settings.selectedPuzzle3LevelId)) {
      this.settings.selectedPuzzle3LevelId = puzzle3.levels[0]?.levelId ?? 1;
    }
  }

  private showScreen(name: ScreenName): void {
    const previousScreen = this.currentScreen;
    this.cancelPrimaryActionTransition();
    if (name !== 'play') this.cancelPowerUpTutorial();
    if (name !== 'play') this.resetPuzzle2Level12ChargeVisuals();
    this.currentScreen = name;
    this.screenRouter.show(name);
    this.transitionPrimaryAction(previousScreen, name);
  }

  private hasPrimaryAction(screen: ScreenName): boolean {
    return screen === 'lobby' || screen === 'endless';
  }

  private transitionPrimaryAction(previousScreen: ScreenName, nextScreen: ScreenName): void {
    const previousHasAction = this.hasPrimaryAction(previousScreen);
    const nextHasAction = this.hasPrimaryAction(nextScreen);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (previousHasAction && nextHasAction) {
      this.renderPrimaryAction();
      return;
    }

    if (previousHasAction && (nextScreen === 'favorites' || nextScreen === 'garden')) {
      this.renderPrimaryActionFor(previousScreen);
      this.primaryActionButton.disabled = true;
      if (reduceMotion) {
        this.primaryActionButton.hidden = true;
        return;
      }
      this.animatePrimaryAction([
        { transform: 'translate3d(0, 0, 0)' },
        { transform: `translate3d(-${this.appShell.clientWidth || UI_LOGICAL_WIDTH}px, 0, 0)` },
      ], true);
      return;
    }

    if ((previousScreen === 'favorites' || previousScreen === 'garden') && nextHasAction) {
      this.renderPrimaryActionFor(nextScreen);
      if (reduceMotion) return;
      this.animatePrimaryAction([
        { transform: `translate3d(-${this.appShell.clientWidth || UI_LOGICAL_WIDTH}px, 0, 0)` },
        { transform: 'translate3d(0, 0, 0)' },
      ], false);
      return;
    }

    this.renderPrimaryAction();
  }

  private animatePrimaryAction(keyframes: Keyframe[], hideOnComplete: boolean): void {
    const animation = this.primaryActionButton.animate(keyframes, {
      duration: PRIMARY_ACTION_TRANSITION_DURATION_MS,
      easing: 'cubic-bezier(.22, 1, .36, 1)',
      fill: 'both',
    });
    const transitionToken = ++this.primaryActionTransitionToken;
    this.primaryActionTransition = animation;
    void animation.finished.then(() => {
      if (transitionToken !== this.primaryActionTransitionToken) return;
      this.primaryActionTransition = undefined;
      if (hideOnComplete) this.primaryActionButton.hidden = true;
      animation.cancel();
    }).catch(() => undefined);
  }

  private cancelPrimaryActionTransition(): void {
    this.primaryActionTransitionToken += 1;
    this.primaryActionTransition?.cancel();
    this.primaryActionTransition = undefined;
  }

  private renderPrimaryAction(): void {
    if (!this.hasPrimaryAction(this.currentScreen)) {
      this.primaryActionButton.hidden = true;
      this.primaryActionButton.disabled = true;
      return;
    }
    this.renderPrimaryActionFor(this.currentScreen);
  }

  private renderPrimaryActionFor(screen: ScreenName): void {
    if (!this.hasPrimaryAction(screen)) return;
    this.primaryActionButton.hidden = false;
    this.primaryActionButton.disabled = false;

    if (screen === 'lobby') {
      this.primaryActionButton.dataset.actionTheme = 'lobby';
      const levelId = this.selectedNormalLevelId();
      const label = this.settings.gameplayMode === 'drawing'
        ? drawingLevelLabel(levelId)
        : String(levelId);
      this.primaryActionLabel.textContent = `第 ${label} 关`;
      this.primaryActionButton.setAttribute('aria-label', `开始第 ${label} 关`);
      return;
    }

    if (screen === 'daily') {
      this.primaryActionButton.dataset.actionTheme = 'challenge';
      this.primaryActionLabel.textContent = this.dailyPlayButton.textContent?.trim() || '开始挑战';
      this.primaryActionButton.setAttribute('aria-label', this.dailyPlayButton.getAttribute('aria-label') || '开始每日挑战');
      return;
    }

    this.primaryActionButton.dataset.actionTheme = 'endless';
    this.primaryActionLabel.textContent = this.endlessStartButton.textContent?.trim() || '开始游戏';
    this.primaryActionButton.setAttribute('aria-label', '开始无尽模式');
  }

  private async showPlayScreen(): Promise<void> {
    this.boardScene.setPaused(false);
    this.setSolutionReveal(false);
    this.showScreen('play');
    this.renderTouchPreviewState();
    this.resultOverlay.hidden = true;
    this.resultActionBusy = false;
    this.setResultActionsDisabled(false);
    await nextFrame();
    this.game.scale.resize(Math.max(320, this.gameHost.clientWidth), Math.max(420, this.gameHost.clientHeight));
    await nextFrame();
    this.game.scale.resize(Math.max(320, this.gameHost.clientWidth), Math.max(420, this.gameHost.clientHeight));
  }

  private openLevelPicker(source: LevelPickerSource): void {
    if (
      this.levelPickerDialog.open
      || (source === 'play-header' && this.playLevelButton.disabled)
    ) return;
    this.levelPickerSource = source;
    this.refreshLevelOptions();
    if (!this.playScreen.hidden) this.boardScene.setPaused(true);
    this.levelPickerDialog.showModal();
  }

  private async selectLevelFromPicker(levelId: number): Promise<void> {
    const level = this.normalLevelOptions().find((candidate) => candidate.levelId === levelId);
    if (!level) return;
    const changed = this.currentLevel?.levelId !== levelId;
    this.settings.shape = BoardShape.Level;
    this.setSelectedNormalLevelId(levelId);
    saveSettings(this.settings);
    this.renderDefaultLobbyLevelNumber();
    this.settingsSelectedLevel.textContent = `关卡 ${
      this.settings.gameplayMode === 'drawing' ? drawingLevelLabel(levelId) : levelId
    } ›`;
    const canSwitchCurrentBoard = (
      !this.playScreen.hidden
      && this.playContext === 'normal'
      && this.mode === 'normal'
    );
    const shouldSwitchCurrentBoard = (
      canSwitchCurrentBoard
      && (this.levelPickerSource === 'settings-play' || changed)
    );
    this.levelPickerDialog.close();
    if (!shouldSwitchCurrentBoard) return;
    if (
      this.settings.gameplayMode === 'drawing'
      && level.levelId === 1
      && level.custom !== true
      && !(await this.confirmLevelOneMission())
    ) {
      this.resumeBoardAfterOverlay();
      return;
    }
    this.setCurrentBoard(level);
    this.resumeBoardAfterOverlay();
  }

  private setSolutionReveal(revealed: boolean): void {
    this.solutionRevealed = revealed;
    this.solutionToggle.checked = revealed;
    this.boardScene.setSolutionReveal(revealed);
    if (revealed) this.setPowerUpMessage();
    this.renderPowerUps();
  }

  private async startNormalMode(): Promise<void> {
    const level = this.createNormalLevel();
    if (
      this.settings.gameplayMode === 'drawing'
      && this.currentScreen === 'lobby'
      && level.levelId === 1
      && level.custom !== true
      && !(await this.confirmLevelOneMission())
    ) return;
    this.playContext = 'normal';
    this.mode = 'normal';
    this.lives = 3;
    this.renderLives();
    await this.showPlayScreen();
    this.setCurrentBoard(level);
  }

  private confirmLevelOneMission(): Promise<boolean> {
    if (this.levelOneMissionDialog.open) return Promise.resolve(false);
    this.artworkMissionKicker.textContent = `关卡 ${drawingLevelLabel(1)} · 创作任务`;
    this.artworkMissionTitle.textContent = '集齐调色盘、画笔和画板，完成这幅画！';
    this.artworkMissionDescription.textContent = '在两个连续阶段中找到三件创作工具，让 25 个粉紫色圆汇成最终画作。';
    this.artworkMissionItems.classList.add('has-three-tools');
    this.artworkMissionItems.setAttribute('aria-label', '需要收集调色盘、画笔和画板');
    this.artworkMissionPreviewImage.src = artworkImagePath(1) ?? '';
    const paletteStage = this.artworkMissionPaletteItem.querySelector('small');
    const boardStage = this.artworkMissionBoardItem.querySelector('small');
    const brushStage = this.artworkMissionBrushItem.querySelector('small');
    if (paletteStage) paletteStage.textContent = '阶段 1';
    if (boardStage) boardStage.textContent = '阶段 2';
    if (brushStage) brushStage.textContent = '阶段 2';
    this.artworkMissionItems.replaceChildren(
      this.artworkMissionPaletteItem,
      this.artworkMissionItemsJoinA,
      this.artworkMissionBrushItem,
      this.artworkMissionItemsJoinB,
      this.artworkMissionBoardItem,
    );
    this.levelOneMissionDialog.returnValue = 'cancel';
    this.levelOneMissionDialog.showModal();
    return new Promise((resolve) => {
      this.levelOneMissionDialog.addEventListener('close', () => {
        resolve(this.levelOneMissionDialog.returnValue === 'start');
      }, { once: true });
    });
  }

  private resumeBoardAfterOverlay(): void {
    const keepPaused = this.levelPickerDialog.open
      || this.settingsDialog.open
      || this.levelOneMissionDialog.open;
    this.boardScene.setPaused(keepPaused);
    this.renderPowerUps();
  }

  private async startEndlessMode(): Promise<void> {
    const canResume = this.endlessSessionActive && this.endlessLives > 0;
    if (!canResume) {
      this.endlessSessionActive = true;
      this.stage = 1;
      this.endlessLives = 3;
      this.endlessSeed = Date.now() & 0x7fffffff;
    }
    this.playContext = 'normal';
    this.mode = 'endless';
    this.lives = this.endlessLives;
    this.renderLives();
    await this.showPlayScreen();
    const profile = getEndlessStageSettings(this.stage);
    const level = this.createEndlessLevel(this.stage, profile);
    this.setCurrentBoard(level, profile);
  }

  private async startDailyChallenge(dateKey: string): Promise<void> {
    const challengeDate = parseDailyDateKey(dateKey);
    if (!challengeDate) return;
    this.dailyChallengeDateKey = dateKey;
    this.dailyCalendarMonth = new Date(
      challengeDate.getFullYear(),
      challengeDate.getMonth(),
      1,
      12,
    );
    const profile = getEndlessStageSettings(dailyChallengeStage(dateKey));
    this.dailyChallengeProfile = profile;
    this.playContext = 'daily';
    this.mode = 'normal';
    this.lives = 3;
    this.renderLives();
    await this.showPlayScreen();
    const generated = generateEndlessLevel(profile, dailyChallengeSeed(dateKey));
    this.setCurrentBoard({
      ...generated,
      levelId: Number(dateKey.replaceAll('-', '')),
    }, profile);
  }

  private async startBeadLevel(): Promise<void> {
    if (!this.beadPattern || !this.beadProgress) return;
    if (this.beadJar.length > 0) {
      this.renderBeadScreen(undefined, '请先把玻璃瓶中的拼豆放入图纸。');
      return;
    }
    const level = this.createDrawingLevel();
    const reward = nextBeadsAcrossPatterns(
      this.beadPatterns,
      this.beadPattern,
      this.beadProgress,
      level.solutionPath.length,
    );
    if (reward.length === 0) {
      this.renderBeadScreen(undefined, '图案已经全部完成。');
      return;
    }

    this.playContext = 'bead';
    this.mode = 'normal';
    this.currentBeadReward = reward;
    this.lives = 3;
    this.renderLives();
    await this.showPlayScreen();
    this.setCurrentBoard(level);
  }

  private async startEditorPlaytest(level: LevelData): Promise<void> {
    this.playContext = 'editor-playtest';
    this.mode = 'normal';
    this.editorPlaytestErrorCount = 0;
    this.renderLives();
    await this.showPlayScreen();
    this.setCurrentBoard(level);
  }

  private createDrawingLevel(): LevelData {
    const drawingLevels = this.drawingLevelOptions();
    const selected = drawingLevels.find((level) => (
      level.levelId === this.settings.selectedLevelId
    )) ?? drawingLevels[0];
    if (!selected) throw new Error('没有可用的关卡。');
    return selected;
  }

  private createNormalLevel(): LevelData {
    if (this.settings.gameplayMode === 'drawing') return this.createDrawingLevel();
    const gameplay = puzzleGameplayDefinition(this.settings.gameplayMode);
    if (!gameplay) throw new Error('没有可用的玩法。');
    const selected = gameplay.levels.find((level) => (
      level.levelId === this.selectedNormalLevelId()
    )) ?? gameplay.levels[0];
    if (!selected) throw new Error(`没有可用的${gameplay.label}关卡。`);
    return selected;
  }

  private createEndlessLevel(stage: number, profile: EndlessStageSettings): LevelData {
    return generateEndlessLevel(profile, this.endlessSeed + stage * 1000003);
  }

  private activeArtworkStageRun(): ArtworkStageRun | undefined {
    return this.artworkStageRun;
  }

  private artworkStageContext(level: LevelData): {
    levelId: ArtworkLevelId;
    index: number;
    stageCount: number;
    numberOffset: number;
    progressOffset: number;
    total: number;
    paletteCollectibleIndex?: number;
    boardCollectibleIndex?: number;
    brushCollectibleIndex?: number;
    extraCollectibleIndex?: number;
    bonusCollectibleIndex?: number;
  } | undefined {
    const run = this.activeArtworkStageRun();
    if (!run || run.stages[run.index] !== level) return undefined;
    const definitions = artworkStageDefinitions(run.levelId);
    return {
      levelId: run.levelId,
      index: run.index,
      stageCount: run.stages.length,
      numberOffset: definitions[run.index].numberOffset,
      progressOffset: artworkStageProgressOffset(run.levelId, run.index),
      total: artworkTotal(run.levelId),
      paletteCollectibleIndex: run.index === artworkPaletteStageIndex(run.levelId)
        ? run.paletteCellIndex
        : undefined,
      boardCollectibleIndex: artworkBoardStageIndex(run.levelId) === run.index
        ? run.boardCellIndex
        : undefined,
      brushCollectibleIndex: artworkBrushStageIndex(run.levelId) === run.index
        ? run.brushCellIndex
        : undefined,
      extraCollectibleIndex: artworkExtraStageIndex(run.levelId) === run.index
        ? run.extraCellIndex
        : undefined,
      bonusCollectibleIndex: artworkBonusStageIndex(run.levelId) === run.index
        ? run.bonusCellIndex
        : undefined,
    };
  }

  private puzzleStageContext(level: LevelData): {
    levelId: number;
    index: number;
    stageCount: number;
    numberOffset: number;
    progressOffset: number;
    total: number;
  } | undefined {
    const run = this.puzzleStageRun;
    if (!run || run.stages[run.index] !== level) return undefined;
    const gameplay = puzzleGameplayDefinition(run.gameplayMode);
    if (!gameplay) return undefined;
    const definitions = gameplay.stageDefinitions(run.levelId);
    const definition = definitions[run.index];
    return {
      levelId: run.levelId,
      index: run.index,
      stageCount: run.stages.length,
      numberOffset: definition.numberOffset,
      progressOffset: puzzleStageProgressOffset(definition),
      total: gameplay.totalForLevel(run.levelId),
    };
  }

  private makeSession(level: LevelData, profile?: EndlessStageSettings): BoardSessionInput {
    const hiddenPercent = profile?.hiddenPercent ?? this.settings.hiddenPercent;
    const maxHiddenRun = profile?.maxHiddenRun ?? this.settings.maxHiddenRun;
    const maxVisibleRun = profile?.maxVisibleRun ?? this.settings.maxVisibleRun;
    const seed = (this.mode === 'endless' ? this.endlessSeed + this.stage * 1000003 : level.levelId) | 0;
    const artworkStage = this.artworkStageContext(level);
    const collectibleTheme = artworkStage
      ? artworkCollectibleTheme(artworkStage.levelId)
      : undefined;
    const puzzleStage = this.puzzleStageContext(level);
    const puzzleGameplay = this.puzzleStageRun
      ? puzzleGameplayDefinition(this.puzzleStageRun.gameplayMode)
      : undefined;
    const puzzleArtworkLevel = puzzleStage && isPuzzleArtworkLevelId(puzzleStage.levelId)
      ? puzzleArtworkLevelId(puzzleStage.levelId)
      : undefined;
    const stagedLevel = artworkStage ?? puzzleStage;
    const progressTotal = stagedLevel?.total ?? level.solutionPath.length;
    const hiddenCells = level.hiddenCells === undefined
      ? selectHiddenCells(level.solutionPath, hiddenPercent, maxHiddenRun, maxVisibleRun, seed)
      : new Set(level.hiddenCells.map(cellKey));
    const paletteCollectibleIndex = artworkStage?.paletteCollectibleIndex;
    const boardCollectibleIndex = artworkStage?.boardCollectibleIndex;
    const brushCollectibleIndex = artworkStage?.brushCollectibleIndex;
    const extraCollectibleIndex = artworkStage?.extraCollectibleIndex;
    const bonusCollectibleIndex = artworkStage?.bonusCollectibleIndex;
    [
      paletteCollectibleIndex,
      boardCollectibleIndex,
      brushCollectibleIndex,
      extraCollectibleIndex,
      bonusCollectibleIndex,
    ]
      .forEach((collectibleIndex) => {
      if (collectibleIndex === undefined) return;
      const collectibleCell = level.solutionPath[collectibleIndex];
      if (collectibleCell) {
        hiddenCells.delete(cellKey(collectibleCell));
      }
    });
    const eventContext = {
      mode: this.mode,
      levelId: level.levelId,
      stage: this.mode === 'endless'
        ? this.stage
        : stagedLevel
          ? stagedLevel.index + 1
          : undefined,
    };
    const level12TestMaterial = (
      puzzleStage
      && this.puzzleStageRun?.gameplayMode === 'puzzle2'
      && puzzleStage.levelId === PUZZLE2_LEVEL_TWELVE_ID
    )
      ? this.puzzle2Level12Material
      : undefined;
    return {
      level,
      hiddenCells,
      numberOffset: stagedLevel?.numberOffset,
      ballColor: artworkStage
        ? artworkBallColor(artworkStage.levelId)
        : puzzleArtworkLevel === undefined
          ? undefined
          : artworkBallColor(puzzleArtworkLevel),
      puzzleBallMaterial: puzzleStage
        ? level12TestMaterial
          ?? (
            this.puzzleStageRun?.gameplayMode === 'puzzle3'
              ? puzzle3BallMaterialForStage(puzzleStage.levelId, puzzleStage.index)
              : undefined
          )
          ?? puzzleBallMaterialForLevel(puzzleStage.levelId)
        : undefined,
      paletteCollectibleIndex,
      boardCollectibleIndex,
      brushCollectibleIndex,
      extraCollectibleIndex,
      bonusCollectibleIndex,
      boardCollectibleTextureKey: collectibleTheme?.boardTextureKey,
      brushCollectibleTextureKey: collectibleTheme?.brushTextureKey,
      extraCollectibleTextureKey: collectibleTheme?.extraTextureKey,
      bonusCollectibleTextureKey: collectibleTheme?.bonusTextureKey,
      artworkCellColors: artworkStage
        ? level.solutionPath.map((cell) => artworkColorForStageCell(
            artworkStage.levelId,
            artworkStage.index,
            cell,
            level.columns,
            level.rows,
          ))
          : puzzleArtworkLevel !== undefined && puzzleStage && puzzleGameplay
            ? level.solutionPath.map((cell) => puzzleArtworkColorForStageCell(
                puzzleGameplay.mode,
                puzzleStage.levelId as PuzzleArtworkLevelId,
                puzzleStage.index,
                cell,
                level.columns,
                level.rows,
              ))
            : undefined,
      completionGemColors: this.playContext === 'bead'
        ? this.currentBeadReward.map((bead) => bead.color)
        : undefined,
      showNextNumber: this.settings.showNextNumber,
      showDifficultyScore: this.settings.showDifficultyScore,
      soundEnabled: this.settings.soundEnabled,
      inputMode: this.settings.inputMode,
      touchPreviewRingDepth: this.settings.touchPreviewSize === 'large' ? 2 : 1,
      boardZoomEnabled: this.isTouchPreviewZoomMode(),
      collectiblePresentation: artworkStage ? 'level-three' : 'standard',
      tutorialTrace: artworkStage?.levelId === LEVEL_ONE_ONE_LEVEL_ID
        ? artworkStage.index === 0
          ? {
              startIndex: LEVEL_ONE_ONE_TUTORIAL_START_INDEX,
              endIndex: LEVEL_ONE_ONE_TUTORIAL_END_INDEX,
              cycleDurationMs: LEVEL_ONE_ONE_TUTORIAL_CYCLE_MS,
              loopTransitionMs: LEVEL_ONE_ONE_TUTORIAL_TRANSITION_MS,
              instructionTitle: '按顺序连接',
              instructionBody: '从小到大连接数字',
            }
          : artworkStage.index === 1
            ? {
                startIndex: 0,
                endIndex: 2,
                cycleDurationMs: LEVEL_ONE_ONE_TUTORIAL_CYCLE_MS,
                loopTransitionMs: LEVEL_ONE_ONE_TUTORIAL_TRANSITION_MS,
                instructionOnly: true,
                passiveFocusIndices: [0, 2],
                passiveQuestionIndex: 1,
                passiveHintDelayMs: 3000,
                passiveHintFlashCount: 3,
                milestoneEmojis: [
                  { index: 1, emoji: '👏', placement: 'top-right' },
                  { index: 6, emoji: '👍', placement: 'left' },
                ],
                instructionTitle: '补全缺失数字',
                instructionBody: '观察周围数字，推断出空位中的数字，并连接',
                nextStepHintDelayMs: LEVEL_ONE_ONE_IDLE_HINT_DELAY_MS,
              }
            : undefined
        : undefined,
      showMinimumNumberHalo: puzzleGameplay?.minimumNumberHalo ?? false,
      emphasizeEndpointCells: puzzleGameplay?.emphasizeEndpointCells ?? false,
      ambiguousStepQuestionDelayMs: puzzleStage && puzzleGameplay
        ? puzzleGameplay.ambiguousStepQuestionDelayMs(puzzleStage.levelId)
        : undefined,
      longConnectionChargeBehavior: puzzleGameplay?.chargeBehavior ?? 'legacy',
      mode: this.mode,
      onLongConnectionCharge: (state) => this.renderLongConnectionCharge(
        state,
        puzzleStage && puzzleGameplay?.mode === 'puzzle2'
          ? puzzle2StageChargeCompletionEffect(puzzleStage.levelId, puzzleStage.index)
          : puzzleStage && puzzleGameplay?.mode === 'puzzle3'
            ? puzzle3StageChargeCompletionEffect(puzzleStage.index)
            : puzzleGameplay?.chargeCompletionEffect(level.levelId) ?? 'none',
        puzzleStage
          ? {
              levelId: puzzleStage.levelId,
              stageIndex: puzzleStage.index,
              stageCount: puzzleStage.stageCount,
              totalNumbers: level.solutionPath.length,
            }
          : undefined,
      ),
      onProgress: (stageProgress, _stageTotal) => {
        const current = (stagedLevel?.progressOffset ?? 0) + stageProgress;
        this.currentProgress = current;
        this.currentTotal = progressTotal;
        this.renderProgress();
        this.renderPowerUps();
        if (this.playContext !== 'editor-playtest') {
          this.events.emit('level.progressed', { ...eventContext, current, total: progressTotal });
        }
      },
      onCollectible: artworkStage
        ? (reward) => this.collectArtworkCollectible(reward)
        : undefined,
      onWrong: (message) => {
        if (this.playContext !== 'editor-playtest') {
          this.events.emit('level.wrong-move', { ...eventContext, current: this.currentProgress, message });
        }
        this.handleWrong();
      },
      onComplete: () => {
        const hasAnotherStagedBoard = stagedLevel
          ? stagedLevel.index + 1 < stagedLevel.stageCount
          : false;
        if (!hasAnotherStagedBoard && this.currentRunCompletedAt === undefined) {
          this.currentRunCompletedAt = performance.now();
        }
        if (this.playContext !== 'editor-playtest' && !hasAnotherStagedBoard) {
          this.events.emit('level.completed', { ...eventContext, total: progressTotal });
        }
        void this.handleCompleteForLevel(level);
      },
      onTutorialFocusChange: (active) => {
        this.playScreen.classList.toggle('is-tutorial-focus', active);
      },
      onNeighborhoodPreview: (preview) => this.handleNeighborhoodPreview(preview),
      onHoldScore: (score) => this.renderHoldScore(score),
    };
  }

  private async handleCompleteForLevel(level: LevelData): Promise<void> {
    if (this.currentLevel !== level) return;
    await this.handleComplete();
  }

  private setCurrentBoard(level: LevelData, profile?: EndlessStageSettings): void {
    this.resetPuzzle2Level12ChargeVisuals();
    this.currentRunStartedAt = performance.now();
    this.currentRunCompletedAt = undefined;
    this.currentRunErrorCount = 0;
    this.currentLevelCoinReward = 0;
    this.playScreen.classList.remove('is-completion-reward-visible');
    this.resultCoinReward.hidden = true;
    this.artworkCompletionCoinReward.hidden = true;
    this.resetPuzzle2ChargeProgressColor();
    this.resetArtworkPaletteMotion();
    let boardLevel = level;
    const puzzleGameplay = puzzleGameplayDefinition(this.settings.gameplayMode);
    const canUsePuzzleStages = (
      this.playContext === 'normal'
      && this.mode === 'normal'
      && puzzleGameplay !== undefined
      && puzzleGameplay.levels.some((candidate) => candidate.levelId === level.levelId)
    );
    const canUseArtworkStages = (
      this.playContext === 'normal'
      && this.mode === 'normal'
      && this.settings.gameplayMode === 'drawing'
      && isArtworkLevelId(level.levelId)
      && level.custom !== true
    );
    if (canUsePuzzleStages && puzzleGameplay) {
      const currentRun = this.puzzleStageRun;
      const sourceLevel = currentRun?.stages.includes(level)
        ? currentRun.sourceLevel
        : level;
      const stages = puzzleGameplay.createStages(level.levelId);
      this.puzzleStageRun = {
        gameplayMode: puzzleGameplay.mode,
        levelId: level.levelId,
        sourceLevel,
        stages,
        index: 0,
        transitioning: false,
        revealingStage: false,
        completedStages: 0,
        chargeRewardStarsClaimed: 0,
        chargeRewardStarsLit: 0,
        chargeCelebrationStageIndex: undefined,
        chargeFillStageIndex: 0,
        chargeFillsInStage: 0,
      };
      if (
        puzzleGameplay.stageCompletionPresentation(level.levelId) === 'level-eleven-mosaic'
        || (
          puzzleGameplay.mode === 'puzzle2'
          && (level.levelId === 4 || level.levelId === 6)
        )
      ) {
        void preloadArtworkImage(puzzleArtworkImagePathForMode(
          puzzleGameplay.mode,
          level.levelId as PuzzleArtworkLevelId,
        ));
      }
      this.artworkStageRun = undefined;
      [boardLevel] = stages;
    } else if (canUseArtworkStages) {
      this.puzzleStageRun = undefined;
      const levelId = level.levelId as ArtworkLevelId;
      const currentRun = this.artworkStageRun?.levelId === levelId
        ? this.artworkStageRun
        : undefined;
      const sourceLevel = currentRun?.stages.includes(level)
        ? currentRun.sourceLevel
        : level;
      const stages = createArtworkStages(levelId, sourceLevel);
      const paletteStageIndex = artworkPaletteStageIndex(levelId);
      const boardStageIndex = artworkBoardStageIndex(levelId);
      const brushStageIndex = artworkBrushStageIndex(levelId);
      const extraStageIndex = artworkExtraStageIndex(levelId);
      const bonusStageIndex = artworkBonusStageIndex(levelId);
      const boardStage = boardStageIndex === undefined ? undefined : stages[boardStageIndex];
      const brushStage = brushStageIndex === undefined ? undefined : stages[brushStageIndex];
      const extraStage = extraStageIndex === undefined ? undefined : stages[extraStageIndex];
      const bonusStage = bonusStageIndex === undefined ? undefined : stages[bonusStageIndex];
      const paletteStage = paletteStageIndex === undefined
        ? undefined
        : stages[paletteStageIndex];
      const paletteCellIndex = paletteStage
        ? chooseArtworkPaletteCellIndex(levelId, paletteStage.solutionPath.length)
        : undefined;
      const boardCellIndex = boardStage
        ? levelId === 7
          ? chooseDistinctArtworkCellIndex(boardStage.solutionPath.length, .54, [])
          : levelId === 8
            ? chooseDistinctArtworkCellIndex(boardStage.solutionPath.length, .48, [])
            : chooseArtworkBoardCellIndex(levelId, boardStage.solutionPath.length)
        : undefined;
      const brushCellIndex = brushStage
        ? levelId === 7
          ? chooseDistinctArtworkCellIndex(brushStage.solutionPath.length, .14, [])
          : levelId === 8
            ? chooseDistinctArtworkCellIndex(brushStage.solutionPath.length, .18, [])
            : chooseArtworkBrushCellIndex(levelId, brushStage.solutionPath.length)
        : undefined;
      const occupiedOnStage = (stageIndex: number): (number | undefined)[] => [
        paletteStageIndex === stageIndex ? paletteCellIndex : undefined,
        boardStageIndex === stageIndex ? boardCellIndex : undefined,
        brushStageIndex === stageIndex ? brushCellIndex : undefined,
      ];
      const extraCellIndex = extraStage
        ? levelId === 6
          ? chooseArtworkBoardCellIndex(levelId, extraStage.solutionPath.length)
          : chooseDistinctArtworkCellIndex(
              extraStage.solutionPath.length,
              levelId === 7 ? .34 : .48,
              occupiedOnStage(extraStageIndex!),
            )
        : undefined;
      const bonusCellIndex = bonusStage
        ? chooseDistinctArtworkCellIndex(
            bonusStage.solutionPath.length,
            levelId === 8 ? .2 : .3,
            [
              ...occupiedOnStage(bonusStageIndex!),
              extraStageIndex === bonusStageIndex ? extraCellIndex : undefined,
            ],
          )
        : undefined;
      const run: ArtworkStageRun = {
        levelId,
        sourceLevel,
        stages,
        index: 0,
        transitioning: false,
        revealingArtworkStage: false,
        paletteCellIndex,
        paletteCollected: false,
        paletteProgressRevealed: false,
        palettePolished: false,
        boardCellIndex,
        boardCollected: false,
        brushCellIndex,
        brushCollected: false,
        extraCellIndex,
        extraCollected: false,
        bonusCellIndex,
        bonusCollected: false,
      };
      this.artworkStageRun = run;
      [boardLevel] = stages;
    } else {
      this.puzzleStageRun = undefined;
      this.artworkStageRun = undefined;
    }

    this.currentLevel = boardLevel;
    this.gameHost.classList.remove(PUZZLE2_LEVEL_FOUR_BOARD_MASK_CLASS);
    this.resetPowerUps();
    this.currentProgress = 0;
    this.currentTotal = this.puzzleStageRun
      ? puzzleGameplayDefinition(this.puzzleStageRun.gameplayMode)!
          .totalForLevel(this.puzzleStageRun.levelId)
      : this.artworkStageRun
        ? artworkTotal(this.artworkStageRun.levelId)
        : boardLevel.solutionPath.length;
    this.updateGameHeading(boardLevel);
    this.renderProgress();
    this.boardScene.setBoard(this.makeSession(boardLevel, profile));
    this.renderPowerUps();
    this.schedulePowerUpTutorial();
    if (this.playContext !== 'editor-playtest') {
      this.events.emit('level.started', {
        mode: this.mode,
        levelId: boardLevel.levelId,
        stage: this.mode === 'endless'
          ? this.stage
          : this.activeArtworkStageRun() || this.puzzleStageRun
            ? 1
            : undefined,
        total: this.currentTotal,
      });
    }
  }

  private updateGameHeading(level: LevelData): void {
    const canSelectLevel = this.playContext === 'normal' && this.mode === 'normal';
    this.playLevelButton.disabled = !canSelectLevel;
    this.playLevelButton.title = canSelectLevel ? '选择关卡' : '';

    if (this.playContext === 'daily') {
      const date = parseDailyDateKey(this.dailyChallengeDateKey);
      this.levelLabel.textContent = date
        ? `每日挑战 · ${date.getMonth() + 1}月${date.getDate()}日`
        : '每日挑战';
      return;
    }
    if (this.playContext === 'collection') {
      this.levelLabel.textContent = `收集关卡 ${this.currentCollectionIndex + 1}`;
      return;
    }
    if (this.playContext === 'bead') {
      this.levelLabel.textContent = `拼豆关卡 · 关卡 ${level.levelId}`;
      return;
    }
    if (this.playContext === 'editor-playtest') {
      this.levelLabel.textContent = `试玩关卡 · ${level.columns} × ${level.rows}`;
      return;
    }
    if (this.mode === 'endless') {
      this.levelLabel.textContent = `无尽 · 阶段 ${this.stage}`;
      return;
    }
    if (this.puzzleStageRun) {
      const gameplay = puzzleGameplayDefinition(this.puzzleStageRun.gameplayMode)!;
      this.levelLabel.textContent = (
        `${gameplay.levelLabel} ${this.puzzleStageRun.levelId} · 阶段 ${this.puzzleStageRun.index + 1}/${this.puzzleStageRun.stages.length}`
      );
      return;
    }
    const artworkRun = this.activeArtworkStageRun();
    if (artworkRun) {
      this.levelLabel.textContent = (
        `关卡 ${drawingLevelLabel(artworkRun.levelId)} · 阶段 ${artworkRun.index + 1}/${artworkRun.stages.length}`
      );
      return;
    }
    this.levelLabel.textContent = `${level.custom ? '自制关卡' : '关卡'} ${level.levelId}`;
  }

  private renderProgress(): void {
    this.progressLabel.textContent = `${this.currentProgress} / ${this.currentTotal}`;
    const artworkRun = this.activeArtworkStageRun();
    const puzzleRun = this.puzzleStageRun && isPuzzleArtworkLevelId(this.puzzleStageRun.levelId)
      ? this.puzzleStageRun
      : undefined;
    const puzzleGameplay = puzzleRun
      ? puzzleGameplayDefinition(puzzleRun.gameplayMode)
      : undefined;
    const usesChargeRewardStars = (
      puzzleRun?.gameplayMode === 'puzzle2'
      && usesPuzzle2FixedChargeCycle(puzzleRun.levelId)
    );
    const usesPuzzle3PenultimateProgress = (
      puzzleRun?.gameplayMode === 'puzzle3'
      && puzzleRun.levelId === PUZZLE3_PENULTIMATE_LEVEL_ID
    );
    const usesPuzzle3FinalArtworkReveal = (
      puzzleRun?.gameplayMode === 'puzzle3'
      && puzzleRun.levelId === PUZZLE3_FINAL_LEVEL_ID
    );
    const hidesPuzzleProgressNumbers = puzzleRun?.gameplayMode === 'puzzle3';
    this.progressLabel.hidden = hidesPuzzleProgressNumbers;
    this.renderArtworkPaletteProgress(artworkRun);
    const stagedLevelId = artworkRun?.levelId;
    const staged = stagedLevelId !== undefined || puzzleRun !== undefined;
    const boardStageIndex = artworkRun
      ? artworkBoardStageIndex(artworkRun.levelId)
      : undefined;
    const brushStageIndex = artworkRun
      ? artworkBrushStageIndex(artworkRun.levelId)
      : undefined;
    const extraStageIndex = artworkRun
      ? artworkExtraStageIndex(artworkRun.levelId)
      : undefined;
    const bonusStageIndex = artworkRun
      ? artworkBonusStageIndex(artworkRun.levelId)
      : undefined;
    const showBoardMarker = (
      artworkRun !== undefined
      && boardStageIndex !== undefined
      && artworkRun.boardCellIndex !== undefined
    );
    const showBrushMarker = (
      artworkRun !== undefined
      && brushStageIndex !== undefined
      && artworkRun.brushCellIndex !== undefined
    );
    const showExtraMarker = (
      artworkRun !== undefined
      && extraStageIndex !== undefined
      && artworkRun.extraCellIndex !== undefined
    );
    const showBonusMarker = (
      artworkRun !== undefined
      && bonusStageIndex !== undefined
      && artworkRun.bonusCellIndex !== undefined
    );
    const collectibleTheme = artworkRun
      ? artworkCollectibleTheme(artworkRun.levelId)
      : undefined;
    const useSpecialCollectibles = collectibleTheme !== undefined;
    if (collectibleTheme) {
      this.levelProgressBoardSpecialIcon.src = collectibleTheme.boardIconPath;
      this.levelProgressBrushSpecialIcon.src = collectibleTheme.brushIconPath;
      if (collectibleTheme.extraIconPath) {
        this.levelProgressExtraSpecialIcon.src = collectibleTheme.extraIconPath;
      }
      if (collectibleTheme.bonusIconPath) {
        this.levelProgressBonusSpecialIcon.src = collectibleTheme.bonusIconPath;
      }
    }
    this.progressCounter.classList.toggle('is-staged', staged);
    this.levelProgressTrack.classList.toggle(
      'is-puzzle-progress',
      puzzleGameplay?.milestoneIcon === 'puzzle-piece',
    );
    this.levelProgressTrack.classList.toggle(
      'is-puzzle2-progress',
      puzzleGameplay?.milestoneIcon === 'star',
    );
    this.levelProgressTrack.classList.toggle(
      'is-charge-reward-progress',
      usesChargeRewardStars,
    );
    this.levelProgressTrack.classList.toggle(
      'is-puzzle3-penultimate-progress',
      usesPuzzle3PenultimateProgress,
    );
    this.puzzleProgressFrame.classList.toggle(
      'is-puzzle3-penultimate-frame',
      usesPuzzle3PenultimateProgress,
    );
    this.puzzleProgressFrame.classList.toggle(
      'is-puzzle3-final-frame',
      usesPuzzle3FinalArtworkReveal,
    );
    this.levelProgressTrack.hidden = !staged;
    this.puzzleProgressFrame.hidden = puzzleRun === undefined;
    this.levelProgressBoardMarker.hidden = !showBoardMarker;
    this.levelProgressBrushMarker.hidden = !showBrushMarker;
    this.levelProgressExtraMarker.hidden = !showExtraMarker;
    this.levelProgressBonusMarker.hidden = !showBonusMarker;
    this.levelProgressBoardMarker.classList.toggle('is-special', useSpecialCollectibles);
    this.levelProgressBrushMarker.classList.toggle('is-special', useSpecialCollectibles);
    this.levelProgressExtraMarker.classList.toggle('is-special', showExtraMarker);
    this.levelProgressBonusMarker.classList.toggle('is-special', showBonusMarker);
    if (!staged) {
      this.progressCounter.setAttribute(
        'aria-label',
        `连接进度 ${this.currentProgress} / ${this.currentTotal}`,
      );
      return;
    }

    if (puzzleRun) {
      this.renderPuzzleProgress(puzzleRun);
      return;
    }

    const total = artworkTotal(stagedLevelId!);
    const progress = Math.max(0, Math.min(total, this.currentProgress));
    const percentage = (progress / total) * 100;
    this.levelProgressFill.style.width = `${percentage}%`;
    const stagedLevelLabel = drawingLevelLabel(stagedLevelId!);
    this.levelProgressTrack.setAttribute('aria-label', `关卡 ${stagedLevelLabel} 总进度`);
    this.levelProgressTrack.setAttribute('aria-valuemax', String(total));
    this.levelProgressTrack.setAttribute('aria-valuenow', String(progress));
    this.levelProgressTrack.setAttribute(
      'aria-valuetext',
      `已连接 ${progress} 个数字，共 ${total} 个`,
    );
    this.progressCounter.setAttribute(
      'aria-label',
      `关卡 ${stagedLevelLabel} ${artworkRun?.stages.length ?? 1} 阶段连接进度 ${progress} / ${total}`,
    );
    if (artworkRun) {
      const definitions = artworkStageDefinitions(artworkRun.levelId);
      if (showBoardMarker && boardStageIndex !== undefined) {
        this.renderLevelOneCollectibleMarker(
          this.levelProgressBoardMarker,
          collectibleTheme?.boardLabel ?? '画板',
          artworkStageProgressOffset(artworkRun.levelId, boardStageIndex)
            + artworkRun.boardCellIndex! + 1,
          artworkRun.boardCollected,
          total,
          definitions[boardStageIndex].numberOffset + artworkRun.boardCellIndex! + 1,
        );
      }
      if (showBrushMarker && brushStageIndex !== undefined) {
        this.renderLevelOneCollectibleMarker(
          this.levelProgressBrushMarker,
          collectibleTheme?.brushLabel ?? '画笔',
          artworkStageProgressOffset(artworkRun.levelId, brushStageIndex)
            + artworkRun.brushCellIndex! + 1,
          artworkRun.brushCollected,
          total,
          definitions[brushStageIndex].numberOffset + artworkRun.brushCellIndex! + 1,
        );
      }
      if (showExtraMarker && extraStageIndex !== undefined) {
        this.renderLevelOneCollectibleMarker(
          this.levelProgressExtraMarker,
          collectibleTheme?.extraLabel ?? '特别元素',
          artworkStageProgressOffset(artworkRun.levelId, extraStageIndex)
            + artworkRun.extraCellIndex! + 1,
          artworkRun.extraCollected,
          total,
          definitions[extraStageIndex].numberOffset + artworkRun.extraCellIndex! + 1,
        );
      }
      if (showBonusMarker && bonusStageIndex !== undefined) {
        this.renderLevelOneCollectibleMarker(
          this.levelProgressBonusMarker,
          collectibleTheme?.bonusLabel ?? '特别元素',
          artworkStageProgressOffset(artworkRun.levelId, bonusStageIndex)
            + artworkRun.bonusCellIndex! + 1,
          artworkRun.bonusCollected,
          total,
          definitions[bonusStageIndex].numberOffset + artworkRun.bonusCellIndex! + 1,
        );
      }
    }
    this.levelProgressStars.forEach((star) => {
      star.hidden = true;
      star.classList.remove('is-earned');
    });
  }

  private renderPuzzleProgress(run: PuzzleStageRun): void {
    const gameplay = puzzleGameplayDefinition(run.gameplayMode);
    if (!gameplay) return;
    const definitions = gameplay.stageDefinitions(run.levelId);
    const total = gameplay.totalForLevel(run.levelId);
    const milestones = definitions.slice(1).map(puzzleStageProgressOffset);
    const progress = Math.max(0, Math.min(total, this.currentProgress));
    const usesChargeRewardStars = (
      run.gameplayMode === 'puzzle2'
      && usesPuzzle2FixedChargeCycle(run.levelId)
    );
    const litRewardStars = Math.max(
      0,
      Math.min(PUZZLE2_CHARGE_REWARD_STAR_COUNT, run.chargeRewardStarsLit),
    );
    const percentage = progress / total * 100;
    const completed = Math.max(0, Math.min(run.stages.length, run.completedStages));
    const usesPuzzle3PenultimateProgress = (
      run.gameplayMode === 'puzzle3'
      && run.levelId === PUZZLE3_PENULTIMATE_LEVEL_ID
    );
    const usesPuzzle3FinalArtworkReveal = (
      run.gameplayMode === 'puzzle3'
      && run.levelId === PUZZLE3_FINAL_LEVEL_ID
    );
    const puzzle3PenultimateState = usesPuzzle3PenultimateProgress
      ? puzzle3PenultimateProgressState(percentage)
      : undefined;
    const puzzle3FinalRevealPercentage = usesPuzzle3FinalArtworkReveal
      ? puzzle3FinalArtworkRevealPercentage(completed)
      : undefined;
    this.levelProgressFill.style.width = `${
      puzzle3PenultimateState?.railFillPercentage ?? percentage
    }%`;
    this.levelProgressTrack.setAttribute('aria-label', `${gameplay.levelLabel} ${run.levelId} 总进度`);
    if (puzzle3PenultimateState) {
      const roundedPercentage = Math.round(puzzle3PenultimateState.percentage);
      this.levelProgressTrack.setAttribute('aria-valuemax', '100');
      this.levelProgressTrack.setAttribute('aria-valuenow', String(roundedPercentage));
      this.levelProgressTrack.setAttribute('aria-valuetext', `当前进度 ${roundedPercentage}%`);
    } else {
      this.levelProgressTrack.setAttribute('aria-valuemax', String(total));
      this.levelProgressTrack.setAttribute('aria-valuenow', String(progress));
      this.levelProgressTrack.setAttribute(
        'aria-valuetext',
        `已连接 ${progress} 个数字，共 ${total} 个`,
      );
    }
    this.progressCounter.setAttribute(
      'aria-label',
      `${gameplay.levelLabel} ${run.levelId} 四阶段连接进度 ${progress} / ${total}`,
    );

    this.levelProgressStars.forEach((marker, index) => {
      const label = marker.querySelector<HTMLElement>('small');
      if (puzzle3PenultimateState) {
        const milestone = PUZZLE3_PENULTIMATE_MILESTONES[index];
        marker.hidden = milestone === undefined;
        if (milestone === undefined) {
          marker.classList.remove('is-earned');
          return;
        }
        const earned = puzzle3PenultimateState.earnedMilestones[index] ?? false;
        marker.dataset.milestone = String(milestone);
        marker.style.setProperty('--milestone-position', `${milestone}%`);
        if (label) label.hidden = true;
        marker.classList.toggle('is-earned', earned);
        marker.title = `${milestone}% 里程碑：${earned ? '已完成' : '未完成'}`;
        marker.setAttribute(
          'aria-label',
          `${milestone}% 星级里程碑，${earned ? '已完成' : '未完成'}`,
        );
        return;
      }
      if (usesChargeRewardStars) {
        const visible = index < PUZZLE2_CHARGE_REWARD_STAR_COUNT;
        marker.hidden = !visible;
        if (!visible) {
          marker.classList.remove('is-earned');
          return;
        }
        const earned = index < litRewardStars;
        const position = (index + 1) / (PUZZLE2_CHARGE_REWARD_STAR_COUNT + 1) * 100;
        marker.dataset.milestone = `charge-reward-${index + 1}`;
        marker.style.setProperty('--milestone-position', `${position}%`);
        if (label) label.hidden = true;
        marker.classList.toggle('is-earned', earned);
        marker.title = `蓄力奖励星星 ${index + 1}：${earned ? '已点亮' : '未点亮'}`;
        marker.setAttribute(
          'aria-label',
          `蓄力奖励星星 ${index + 1}，${earned ? '已点亮' : '未点亮'}`,
        );
        return;
      }

      const milestone = milestones[index];
      marker.hidden = milestone === undefined;
      if (milestone === undefined) return;
      const earned = progress >= milestone;
      marker.dataset.milestone = String(milestone);
      marker.style.setProperty('--milestone-position', `${milestone / total * 100}%`);
      if (label) {
        label.hidden = run.gameplayMode === 'puzzle3';
        label.textContent = String(milestone);
      }
      marker.classList.toggle('is-earned', earned);
      const milestoneLabel = gameplay.milestoneIcon === 'star' ? '星星' : '拼图块';
      marker.title = `阶段 ${index + 1} ${milestoneLabel}：${earned ? '已点亮' : '未点亮'}`;
      marker.setAttribute(
        'aria-label',
        `阶段 ${index + 1} ${milestoneLabel}，连接 ${milestone} 个数字，${earned ? '已点亮' : '未点亮'}`,
      );
    });

    const imagePath = puzzleArtworkImagePathForMode(
      run.gameplayMode,
      run.levelId as PuzzleArtworkLevelId,
    );
    if (usesPuzzle3PenultimateProgress || usesPuzzle3FinalArtworkReveal) {
      this.puzzleProgressFrameCanvas.style.backgroundImage = `url("${imagePath}")`;
    } else {
      this.puzzleProgressFrameCanvas.style.removeProperty('background-image');
    }
    if (puzzle3FinalRevealPercentage === undefined) {
      this.puzzleProgressFrameCanvas.style.removeProperty('--puzzle3-final-reveal');
    } else {
      this.puzzleProgressFrameCanvas.style.setProperty(
        '--puzzle3-final-reveal',
        `${puzzle3FinalRevealPercentage}%`,
      );
    }
    this.puzzleProgressFramePieces.forEach((piece, index) => {
      piece.style.backgroundImage = `url("${imagePath}")`;
      const filled = index < completed;
      if (!filled) piece.classList.remove(PUZZLE2_LEVEL_ELEVEN_LANDING_CLASS);
      piece.classList.toggle('is-filled', filled);
    });
    const frameLabel = this.puzzleProgressFrame.querySelector<HTMLElement>('small');
    if (frameLabel) {
      frameLabel.hidden = run.gameplayMode === 'puzzle3';
      frameLabel.textContent = String(total);
    }
    const frameComplete = puzzle3PenultimateState?.frameComplete
      ?? (puzzle3FinalRevealPercentage !== undefined
        ? puzzle3FinalRevealPercentage >= 100
        : completed === run.stages.length);
    const frameHasProgress = puzzle3PenultimateState
      ? puzzle3PenultimateState.percentage > 0
      : puzzle3FinalRevealPercentage !== undefined
        ? puzzle3FinalRevealPercentage > 0
        : completed > 0;
    this.puzzleProgressFrame.classList.toggle('has-progress', frameHasProgress);
    this.puzzleProgressFrame.classList.toggle('is-complete', frameComplete);
    if (puzzle3PenultimateState) {
      const roundedPercentage = Math.round(puzzle3PenultimateState.percentage);
      this.puzzleProgressFrame.setAttribute(
        'aria-label',
        `收藏画框，当前进度 ${roundedPercentage}%，${frameComplete ? '已完成' : '未完成'}`,
      );
      this.puzzleProgressFrame.title = `最终收藏画框：${roundedPercentage}%`;
    } else if (puzzle3FinalRevealPercentage !== undefined) {
      this.puzzleProgressFrame.setAttribute(
        'aria-label',
        `最终画作，已揭示 ${puzzle3FinalRevealPercentage}%`,
      );
      this.puzzleProgressFrame.title = `最终画作：已揭示 ${puzzle3FinalRevealPercentage}%`;
    } else {
      this.puzzleProgressFrame.setAttribute(
        'aria-label',
        `画框，已拼入 ${completed} / ${run.stages.length} 块`,
      );
      this.puzzleProgressFrame.title = `最终画框：${completed} / ${run.stages.length} 块`;
    }
  }

  private renderArtworkPaletteProgress(run?: ArtworkStageRun): void {
    const visible = run?.paletteCellIndex !== undefined;
    this.levelThreeArtworkPaletteProgress.hidden = !visible;
    if (!visible || !run) return;

    const revealed = run.paletteProgressRevealed;
    this.levelThreeArtworkPaletteProgress.classList.toggle(
      'is-undiscovered',
      !revealed,
    );
    if (revealed) {
      this.levelThreeArtworkPaletteProgress.removeAttribute('aria-hidden');
    } else {
      this.levelThreeArtworkPaletteProgress.setAttribute('aria-hidden', 'true');
    }
    this.levelThreeArtworkPaletteProgress.style.setProperty(
      '--palette-fill',
      revealed ? '100%' : '0%',
    );
    this.levelThreeArtworkPaletteProgress.classList.toggle('has-progress', revealed);

    if (
      run.palettePolished
      && !this.levelThreeArtworkPaletteProgress.classList.contains('is-polishing')
    ) {
      this.levelThreeArtworkPaletteProgress.classList.remove('is-polishing');
      void this.levelThreeArtworkPaletteProgress.offsetWidth;
      this.levelThreeArtworkPaletteProgress.classList.add('is-polishing');
    } else if (!run.palettePolished) {
      this.levelThreeArtworkPaletteProgress.classList.remove('is-polishing');
    }
    this.levelThreeArtworkPaletteProgress.setAttribute(
      'aria-label',
      revealed
        ? `画作调色盘，${run.palettePolished ? '已擦亮' : '已点亮'}`
        : run.levelId === LEVEL_ONE_ONE_LEVEL_ID
          ? '画作调色盘，连接到数字 5 后点亮'
          : '画作调色盘，完成第一阶段后点亮',
    );
  }

  private renderLevelOneCollectibleMarker(
    marker: HTMLElement,
    label: string,
    progressNumber: number,
    collected: boolean,
    total: number,
    displayNumber = progressNumber,
  ): void {
    marker.style.setProperty('--collectible-position', `${progressNumber / total * 100}%`);
    marker.classList.toggle('is-earned', collected);
    marker.title = collected
      ? `${label}约在数字 ${displayNumber}：已获得`
      : `未知收集物约在数字 ${displayNumber}：未点亮`;
    marker.setAttribute(
      'aria-label',
      collected
        ? `${label}目标，约在数字 ${displayNumber}，已获得`
        : `未知收集物目标，约在数字 ${displayNumber}，未点亮`,
    );
  }

  private artworkCollectibleStageIndex(
    run: ArtworkStageRun,
    kind: BoardCollectibleKind,
  ): number | undefined {
    if (kind === 'palette') return artworkPaletteStageIndex(run.levelId);
    if (kind === 'board') return artworkBoardStageIndex(run.levelId);
    if (kind === 'brush') return artworkBrushStageIndex(run.levelId);
    if (kind === 'extra') return artworkExtraStageIndex(run.levelId);
    return artworkBonusStageIndex(run.levelId);
  }

  private artworkCollectibleCellIndex(
    run: ArtworkStageRun,
    kind: BoardCollectibleKind,
  ): number | undefined {
    if (kind === 'palette') return run.paletteCellIndex;
    if (kind === 'board') return run.boardCellIndex;
    if (kind === 'brush') return run.brushCellIndex;
    if (kind === 'extra') return run.extraCellIndex;
    return run.bonusCellIndex;
  }

  private artworkCollectibleIsCollected(
    run: ArtworkStageRun,
    kind: BoardCollectibleKind,
  ): boolean {
    if (kind === 'palette') return run.paletteCollected;
    if (kind === 'board') return run.boardCollected;
    if (kind === 'brush') return run.brushCollected;
    if (kind === 'extra') return run.extraCollected;
    return run.bonusCollected;
  }

  private illuminateArtworkCollectible(
    run: ArtworkStageRun,
    kind: BoardCollectibleKind,
  ): void {
    if (this.activeArtworkStageRun() !== run) return;
    if (kind === 'palette') {
      run.paletteCollected = true;
      run.paletteProgressRevealed = true;
      run.palettePolished = true;
    } else if (kind === 'board') {
      run.boardCollected = true;
    } else if (kind === 'brush') {
      run.brushCollected = true;
    } else if (kind === 'extra') {
      run.extraCollected = true;
    } else {
      run.bonusCollected = true;
    }
    this.renderProgress();
  }

  private artworkCollectibleProgressTarget(kind: BoardCollectibleKind): HTMLElement {
    if (kind === 'palette') return this.levelThreeArtworkPaletteProgress;
    if (kind === 'board') return this.levelProgressBoardMarker;
    if (kind === 'brush') return this.levelProgressBrushMarker;
    if (kind === 'extra') return this.levelProgressExtraMarker;
    return this.levelProgressBonusMarker;
  }

  private cloneArtworkCollectibleFlightContent(
    kind: BoardCollectibleKind,
    target: HTMLElement,
  ): HTMLElement | undefined {
    const source = kind === 'palette'
      ? target.querySelector<HTMLElement>('.level-three-artwork-palette-progress-icon')
      : target.classList.contains('is-special')
        ? target.querySelector<HTMLElement>('.level-progress-special-icon')
        : kind === 'board'
          ? target.querySelector<HTMLElement>('.level-progress-default-board')
          : target.querySelector<HTMLElement>('.level-progress-default-brush');
    if (!source) return undefined;
    const content = source.cloneNode(true) as HTMLElement;
    content.removeAttribute('id');
    content.querySelectorAll<HTMLElement>('[id]').forEach((element) => {
      element.removeAttribute('id');
    });
    content.classList.add('artwork-collectible-flight__content');
    content.setAttribute('aria-hidden', 'true');
    if (content instanceof HTMLImageElement) {
      content.alt = '';
      content.draggable = false;
    }
    return content;
  }

  private async collectArtworkCollectible({
    kind,
    cell,
    playReward,
  }: BoardCollectibleReward): Promise<void> {
    const run = this.activeArtworkStageRun();
    if (!run || this.artworkCollectibleIsCollected(run, kind)) return;
    const stageIndex = this.artworkCollectibleStageIndex(run, kind);
    const collectibleIndex = this.artworkCollectibleCellIndex(run, kind);
    const expectedCell = stageIndex === run.index && collectibleIndex !== undefined
      ? run.stages[run.index]?.solutionPath[collectibleIndex]
      : undefined;
    if (!expectedCell || cellKey(expectedCell) !== cellKey(cell)) return;

    const illuminate = (): void => this.illuminateArtworkCollectible(run, kind);
    if (
      !playReward
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      illuminate();
      return;
    }

    const source = this.boardScene.cellClientPosition(cell);
    const target = this.artworkCollectibleProgressTarget(kind);
    const targetIcon = kind === 'palette'
      ? target.querySelector<HTMLElement>('.level-three-artwork-palette-progress-icon') ?? target
      : target.querySelector<HTMLElement>(
          target.classList.contains('is-special')
            ? '.level-progress-special-icon'
            : kind === 'board'
              ? '.level-progress-default-board'
              : '.level-progress-default-brush',
        ) ?? target;
    const targetBounds = targetIcon.getBoundingClientRect();
    const content = this.cloneArtworkCollectibleFlightContent(kind, target);
    if (
      !source
      || !content
      || targetBounds.width <= 0
      || targetBounds.height <= 0
    ) {
      illuminate();
      return;
    }

    const size = 52;
    const flight = document.createElement('span');
    flight.className = `artwork-collectible-flight artwork-collectible-flight--${kind}`;
    flight.setAttribute('aria-hidden', 'true');
    flight.style.left = `${source.x - size * .5}px`;
    flight.style.top = `${source.y - size * .5}px`;
    flight.append(content);
    document.body.append(flight);

    const targetX = targetBounds.left + targetBounds.width * .5;
    const targetY = targetBounds.top + targetBounds.height * .5;
    const deltaX = targetX - source.x;
    const deltaY = targetY - source.y;
    const landingScale = Math.max(
      .32,
      Math.min(1, Math.max(targetBounds.width, targetBounds.height) / size),
    );
    const landingTransform = `translate3d(${deltaX}px, ${deltaY}px, 0) scale(${landingScale}) rotate(0deg)`;
    const handoffTransform = `translate3d(${deltaX}px, ${deltaY}px, 0) scale(${landingScale * .92}) rotate(0deg)`;
    let illuminated = false;
    try {
      const animation = flight.animate([
        {
          opacity: 1,
          transform: 'translate3d(0, 0, 0) scale(.82) rotate(-7deg)',
          filter: 'saturate(1.04) drop-shadow(0 7px 10px rgba(27,52,66,.26))',
        },
        {
          offset: .2,
          opacity: 1,
          transform: 'translate3d(0, -13px, 0) scale(1.08) rotate(-12deg)',
          filter: 'saturate(1.14) drop-shadow(0 11px 14px rgba(27,52,66,.3))',
        },
        {
          offset: .78,
          opacity: 1,
          transform: `translate3d(${deltaX * .86}px, ${deltaY * .86 - 7}px, 0) scale(${Math.max(landingScale, .76)}) rotate(4deg)`,
          filter: 'saturate(1.18) drop-shadow(0 8px 11px rgba(27,52,66,.24))',
        },
        {
          opacity: 1,
          transform: landingTransform,
          filter: 'saturate(1.12) brightness(1.05) drop-shadow(0 2px 4px rgba(27,52,66,.16))',
        },
      ], {
        duration: 720,
        easing: 'cubic-bezier(.2,.78,.22,1)',
        fill: 'forwards',
      });
      await animation.finished.catch(() => undefined);
      illuminate();
      illuminated = true;
      const handoff = flight.animate([
        { opacity: 1, transform: landingTransform },
        { opacity: 0, transform: handoffTransform },
      ], {
        duration: 160,
        easing: 'ease-out',
        fill: 'forwards',
      });
      await handoff.finished.catch(() => undefined);
    } finally {
      if (!illuminated) illuminate();
      flight.remove();
    }
  }

  private setPowerUpMessage(
    message?: string,
    tone: 'neutral' | 'active' | 'success' = 'neutral',
  ): void {
    this.powerUpMessage = message;
    this.powerUpMessageTone = message ? tone : 'neutral';
  }

  private powerUpTutorialButton(
    tutorial = this.activePowerUpTutorial ?? this.completedPowerUpTutorial,
  ): HTMLButtonElement | undefined {
    if (tutorial?.powerUp === 'watercolor-brush') return this.watercolorBrushButton;
    if (tutorial?.powerUp === 'paint-bucket') return this.paintBucketButton;
    return undefined;
  }

  private powerUpTutorialIsCurrent(tutorial: PowerUpTutorial): boolean {
    const level = this.currentLevel;
    const targetCell = level?.solutionPath[tutorial.targetNumber - 1];
    return Boolean(
      this.currentScreen === 'play'
      && this.playContext === 'normal'
      && this.mode === 'normal'
      && level?.powerUpTutorial === tutorial
      && targetCell
      && !this.solutionRevealed
      && this.boardScene.concealedCellKeys().has(cellKey(targetCell)),
    );
  }

  private cancelPowerUpTutorial(): void {
    this.stopPaintBucketSelection();
    this.powerUpTutorialToken += 1;
    this.activePowerUpTutorial = undefined;
    this.completedPowerUpTutorial = undefined;
    this.playScreen.classList.remove('is-power-up-tutorial', 'is-paint-bucket-selecting');
    delete this.playScreen.dataset.powerUpTutorial;
    this.powerUpTutorial.classList.remove('is-using', 'is-complete', 'is-selecting');
    this.powerUpTutorial.hidden = true;
  }

  private completePowerUpTutorial(tutorial: PowerUpTutorial): void {
    if (this.activePowerUpTutorial !== tutorial) return;
    this.stopPaintBucketSelection();
    this.powerUpTutorialToken += 1;
    this.activePowerUpTutorial = undefined;
    this.completedPowerUpTutorial = tutorial;
    this.playScreen.classList.remove('is-power-up-tutorial');
    delete this.playScreen.dataset.powerUpTutorial;
    this.powerUpTutorial.classList.remove('is-using', 'is-selecting');
    this.powerUpTutorial.classList.add('is-complete');
    this.powerUpTutorialMessage.textContent = tutorial.completionMessage;
    this.powerUpTutorial.hidden = false;
    this.repositionPowerUpTutorial();
    requestAnimationFrame(() => this.repositionPowerUpTutorial());
  }

  private schedulePowerUpTutorial(): void {
    this.cancelPowerUpTutorial();
    const tutorial = this.currentLevel?.powerUpTutorial;
    if (!tutorial || !this.powerUpTutorialIsCurrent(tutorial)) return;
    const token = ++this.powerUpTutorialToken;

    void (async () => {
      for (let attempt = 0; attempt < 50; attempt += 1) {
        if (
          token !== this.powerUpTutorialToken
          || !this.powerUpTutorialIsCurrent(tutorial)
        ) return;
        if (this.boardScene.canUsePowerUp()) {
          this.activePowerUpTutorial = tutorial;
          this.powerUpTutorialMessage.textContent = tutorial.message;
          this.powerUpTutorial.hidden = false;
          this.powerUpTutorial.classList.remove('is-complete', 'is-selecting', 'is-using');
          this.playScreen.classList.add('is-power-up-tutorial');
          this.playScreen.dataset.powerUpTutorial = tutorial.powerUp;
          this.setPowerUpMessage(tutorial.message, 'active');
          this.renderPowerUps();
          this.repositionPowerUpTutorial();
          requestAnimationFrame(() => this.repositionPowerUpTutorial());
          this.powerUpTutorialButton(tutorial)?.focus({ preventScroll: true });
          return;
        }
        await waitFor(50);
      }
    })();
  }

  private repositionPowerUpTutorial(): void {
    this.powerUpTutorial.style.setProperty('--power-up-tutorial-message-y', '144px');
    if (this.paintBucketSelectionActive) {
      this.powerUpTutorial.style.setProperty('--power-up-tutorial-x', '50%');
      return;
    }
    const tutorial = this.activePowerUpTutorial ?? this.completedPowerUpTutorial;
    const button = this.powerUpTutorialButton(tutorial);
    if (!tutorial || !button || this.powerUpTutorial.hidden) return;
    const playBounds = this.playScreen.getBoundingClientRect();
    const buttonBounds = button.getBoundingClientRect();
    const scaleX = playBounds.width / this.playScreen.offsetWidth || 1;
    const scaleY = playBounds.height / this.playScreen.offsetHeight || 1;
    this.powerUpTutorial.style.setProperty(
      '--power-up-tutorial-x',
      `${(buttonBounds.left - playBounds.left + buttonBounds.width * .5) / scaleX}px`,
    );
    this.powerUpTutorial.style.setProperty(
      '--power-up-tutorial-y',
      `${(buttonBounds.top - playBounds.top + buttonBounds.height * .5) / scaleY}px`,
    );
  }

  private beginPaintBucketSelection(): boolean {
    const started = this.boardScene.setCellSelectionHandler(
      (cell) => void this.applyPaintBucketSelection(cell),
    );
    if (!started) return false;

    this.paintBucketSelectionActive = true;
    this.playScreen.classList.remove('is-power-up-tutorial');
    this.playScreen.classList.add('is-paint-bucket-selecting');
    delete this.playScreen.dataset.powerUpTutorial;
    this.powerUpTutorialMessage.textContent = '选择一个位置，显示区域内所有数字！';
    this.powerUpTutorial.hidden = false;
    this.powerUpTutorial.classList.remove('is-using', 'is-complete');
    this.powerUpTutorial.classList.add('is-selecting');
    this.setPowerUpMessage('选择一个位置，显示区域内所有数字！', 'active');
    this.repositionPowerUpTutorial();
    this.renderPowerUps();
    return true;
  }

  private stopPaintBucketSelection(): void {
    if (!this.paintBucketSelectionActive) return;
    this.paintBucketSelectionActive = false;
    this.boardScene.setCellSelectionHandler();
    this.playScreen.classList.remove('is-paint-bucket-selecting');
    this.powerUpTutorial.classList.remove('is-selecting');
  }

  private restorePowerUpTutorial(tutorial: PowerUpTutorial): void {
    if (this.activePowerUpTutorial !== tutorial) return;
    this.powerUpTutorialMessage.textContent = tutorial.message;
    this.powerUpTutorial.hidden = false;
    this.powerUpTutorial.classList.remove('is-using', 'is-complete', 'is-selecting');
    this.playScreen.classList.remove('is-paint-bucket-selecting');
    this.playScreen.classList.add('is-power-up-tutorial');
    this.playScreen.dataset.powerUpTutorial = tutorial.powerUp;
    this.setPowerUpMessage(tutorial.message, 'active');
    this.renderPowerUps();
    this.repositionPowerUpTutorial();
    requestAnimationFrame(() => this.repositionPowerUpTutorial());
    this.powerUpTutorialButton(tutorial)?.focus({ preventScroll: true });
  }

  private cancelPaintBucketSelection(): void {
    if (!this.paintBucketSelectionActive) return;
    const guidedTutorial = this.activePowerUpTutorial?.powerUp === 'paint-bucket'
      ? this.activePowerUpTutorial
      : undefined;
    this.stopPaintBucketSelection();
    if (guidedTutorial) {
      this.restorePowerUpTutorial(guidedTutorial);
      return;
    }
    this.powerUpTutorial.hidden = true;
    this.setPowerUpMessage('已取消使用范围提示道具。');
    this.renderPowerUps();
  }

  private guardPowerUpTutorialInteraction(event: Event): void {
    if (this.paintBucketSelectionActive) {
      const targetIsBoard = event.target instanceof Node && this.gameHost.contains(event.target);
      if (targetIsBoard || event.type !== 'click') return;
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      this.cancelPaintBucketSelection();
      return;
    }
    if (!this.activePowerUpTutorial) return;
    const button = this.powerUpTutorialButton();
    if (button && event.target instanceof Node && button.contains(event.target)) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    button?.focus({ preventScroll: true });
  }

  private guardPowerUpTutorialKeyboard(event: KeyboardEvent): void {
    if (this.paintBucketSelectionActive) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      if (event.key === 'Escape') this.cancelPaintBucketSelection();
      return;
    }
    if (!this.activePowerUpTutorial) return;
    const button = this.powerUpTutorialButton();
    const targetIsButton = button && event.target instanceof Node && button.contains(event.target);
    if (targetIsButton && (event.key === 'Enter' || event.key === ' ')) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    button?.focus({ preventScroll: true });
  }

  private resetPowerUps(): void {
    this.cancelPowerUpTutorial();
    this.setPowerUpMessage();
  }

  private quickCompleteCurrentStage(): void {
    if (this.animatingPowerUp || this.paintBucketSelectionActive) return;
    if (!this.boardScene.quickComplete()) {
      this.setPowerUpMessage('当前阶段正在切换，请稍后再试。');
    }
    this.renderPowerUps();
  }

  private renderPowerUps(): void {
    const concealedCount = this.boardScene.concealedCellKeys().size;
    const noRevealTargets = !this.currentLevel || this.solutionRevealed || concealedCount === 0;
    const animationBusy = this.animatingPowerUp !== undefined;
    const selectionBusy = this.paintBucketSelectionActive;
    const powerUpBusy = animationBusy || selectionBusy;
    const tutorialActive = this.activePowerUpTutorial !== undefined;
    const tutorialPowerUp = this.activePowerUpTutorial?.powerUp;
    const hiddenPowerUps = new Set(this.currentLevel?.hiddenPowerUps ?? []);
    const brushHidden = hiddenPowerUps.has('watercolor-brush');
    const bucketHidden = hiddenPowerUps.has('paint-bucket');
    const undoAvailable = !this.solutionRevealed && this.boardScene.canUndoStep();
    const artworkRun = this.activeArtworkStageRun();
    const puzzleRun = this.puzzleStageRun;
    const puzzleGameplay = puzzleRun
      ? puzzleGameplayDefinition(puzzleRun.gameplayMode)
      : undefined;
    const stageOffset = artworkRun
      ? artworkStageProgressOffset(artworkRun.levelId, artworkRun.index)
      : puzzleRun
        ? puzzleStageProgressOffset(
            puzzleGameplay?.stageDefinitions(puzzleRun.levelId)[puzzleRun.index],
          )
        : 0;
    const stageComplete = !this.currentLevel
      || this.currentProgress >= stageOffset + this.currentLevel.solutionPath.length;
    const stageBusy = Boolean(
      artworkRun?.transitioning
      || artworkRun?.revealingArtworkStage
      || puzzleRun?.transitioning
      || puzzleRun?.revealingStage,
    );

    this.quickCompleteStageButton.disabled = (
      stageComplete
      || stageBusy
      || powerUpBusy
      || tutorialActive
      || this.solutionRevealed
    );
    this.undoStepButton.disabled = !undoAvailable || powerUpBusy || tutorialActive;
    this.watercolorBrushButton.hidden = brushHidden;
    this.paintBucketButton.hidden = bucketHidden;
    this.watercolorBrushButton.disabled = (
      brushHidden
      || noRevealTargets
      || powerUpBusy
      || (tutorialActive && tutorialPowerUp !== 'watercolor-brush')
    );
    this.paintBucketButton.disabled = (
      bucketHidden
      || noRevealTargets
      || powerUpBusy
      || (tutorialActive && tutorialPowerUp !== 'paint-bucket')
    );
    this.paintBucketButton.classList.toggle('is-active', selectionBusy);
    this.watercolorBrushButton.setAttribute(
      'aria-label',
      this.animatingPowerUp === 'watercolor-brush'
        ? '水彩笔，正在显示下一个空白数字'
        : '水彩笔，显示最小的空白数字，可重复使用',
    );
    this.paintBucketButton.setAttribute(
      'aria-label',
      this.animatingPowerUp === 'paint-bucket'
        ? '范围提示道具，正在显示所选位置和周围一圈数字'
        : selectionBusy
          ? '范围提示道具，等待选择一个位置'
          : '范围提示道具，选择一个位置并显示该位置和周围一圈数字，可重复使用',
    );
    this.undoStepButton.setAttribute(
      'aria-label',
      undoAvailable ? '撤回道具，撤回上一步连接' : '撤回道具，当前没有可撤回的连接',
    );
    this.playScreen.classList.toggle('is-power-up-animating', animationBusy);
    this.playScreen.setAttribute('aria-busy', String(powerUpBusy));

    let message = this.powerUpMessage;
    let tone = this.powerUpMessageTone;
    if (!message && this.solutionRevealed) {
      message = '答案显示时，道具暂不可用。';
    } else if (!message && concealedCount === 0 && !undoAvailable) {
      message = '当前没有可用的道具目标。';
    } else if (!message) {
      message = '道具可重复使用';
    }
    this.powerUpStatus.textContent = message;
    this.powerUpStatus.classList.toggle('is-active', tone === 'active');
    this.powerUpStatus.classList.toggle('is-success', tone === 'success');
  }

  private undoLastConnectionStep(): void {
    if (!this.boardScene.undoLastStep()) {
      this.setPowerUpMessage('当前没有可撤回的连接。');
      this.renderPowerUps();
      return;
    }
    this.setPowerUpMessage('已撤回一步。', 'success');
    this.renderPowerUps();
  }

  private async animatePowerUpUse<T>(
    id: PowerUpId,
    button: HTMLButtonElement,
    target: ClientPoint | undefined,
    applyEffect: () => T,
  ): Promise<T> {
    let effectApplied = false;
    let effectResult: T;
    const applyEffectOnce = (): T => {
      if (!effectApplied) {
        effectApplied = true;
        effectResult = applyEffect();
      }
      return effectResult!;
    };

    this.animatingPowerUp = id;
    button.classList.add('is-animating');
    this.renderPowerUps();

    let layer: HTMLElement | undefined;
    try {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const sourceImage = button.querySelector<HTMLImageElement>('.power-up-icon img');
      const sourceBounds = sourceImage?.getBoundingClientRect();
      if (
        reducedMotion
        || !target
        || !sourceImage
        || !sourceBounds
        || sourceBounds.width <= 0
        || sourceBounds.height <= 0
      ) {
        await nextFrame();
        return applyEffectOnce();
      }

      layer = document.createElement('div');
      layer.className = 'power-up-flight-layer';
      layer.setAttribute('aria-hidden', 'true');

      const tool = document.createElement('img');
      tool.className = `power-up-flight-tool power-up-flight-tool--${id}`;
      tool.src = sourceImage.currentSrc || sourceImage.src;
      tool.alt = '';
      tool.draggable = false;
      tool.style.width = `${sourceBounds.width}px`;
      tool.style.height = `${sourceBounds.height}px`;

      const anchor = id === 'watercolor-brush'
        ? { x: sourceBounds.width * 0.19, y: sourceBounds.height * 0.82 }
        : { x: sourceBounds.width * 0.5, y: sourceBounds.height * 0.56 };
      const start = {
        x: sourceBounds.left + anchor.x,
        y: sourceBounds.top + anchor.y,
      };
      const arrival = id === 'paint-bucket'
        ? { x: target.x, y: target.y - sourceBounds.height * 0.16 }
        : target;
      tool.style.transformOrigin = `${anchor.x}px ${anchor.y}px`;
      tool.style.transform = powerUpTransform(start, anchor, 0, 1);
      layer.append(tool);
      document.body.append(layer);

      const outward = tool.animate(
        powerUpFlightKeyframes(start, arrival, anchor, 0, 0, 1, 1.08),
        {
          duration: POWER_UP_FLIGHT_DURATION_MS,
          easing: 'cubic-bezier(.2,.76,.22,1)',
          fill: 'forwards',
        },
      );
      await outward.finished;

      if (id === 'watercolor-brush') {
        const brushMotion = tool.animate([
          { offset: 0, transform: powerUpTransform(arrival, anchor, 0, 1.08) },
          { offset: 0.2, transform: powerUpTransform({ x: arrival.x - 5, y: arrival.y }, anchor, -10, 1.11) },
          { offset: 0.42, transform: powerUpTransform({ x: arrival.x + 6, y: arrival.y }, anchor, 11, 1.11) },
          { offset: 0.64, transform: powerUpTransform({ x: arrival.x - 5, y: arrival.y }, anchor, -9, 1.1) },
          { offset: 0.84, transform: powerUpTransform({ x: arrival.x + 4, y: arrival.y }, anchor, 7, 1.09) },
          { offset: 1, transform: powerUpTransform(arrival, anchor, 0, 1.08) },
        ], {
          duration: 520,
          easing: 'ease-in-out',
          fill: 'forwards',
        });
        await waitFor(275);
        applyEffectOnce();
        await brushMotion.finished;
      } else {
        const bucketMotion = tool.animate([
          { offset: 0, transform: powerUpTransform(arrival, anchor, 0, 1.08) },
          { offset: 0.2, transform: powerUpTransform({ x: arrival.x + 2, y: arrival.y - 2 }, anchor, 10, 1.09) },
          { offset: 0.52, transform: powerUpTransform({ x: arrival.x - 3, y: arrival.y - 5 }, anchor, -54, 1.11) },
          { offset: 0.74, transform: powerUpTransform({ x: arrival.x - 4, y: arrival.y - 4 }, anchor, -62, 1.11) },
          { offset: 1, transform: powerUpTransform({ x: arrival.x - 3, y: arrival.y - 3 }, anchor, -56, 1.1) },
        ], {
          duration: 560,
          easing: 'cubic-bezier(.34,.02,.24,1)',
          fill: 'forwards',
        });
        await waitFor(330);
        const drop = document.createElement('i');
        drop.className = 'power-up-pour-drop';
        drop.style.left = `${target.x}px`;
        drop.style.top = `${target.y}px`;
        layer.append(drop);
        const dropMotion = drop.animate([
          { offset: 0, opacity: 0, transform: 'translate(-50%, -28px) scale(.28)' },
          { offset: 0.2, opacity: 1, transform: 'translate(-50%, -18px) scale(.55)' },
          { offset: 0.62, opacity: 0.9, transform: 'translate(-50%, -2px) scale(.9)' },
          { offset: 1, opacity: 0, transform: 'translate(-50%, 4px) scale(1.35)' },
        ], {
          duration: 430,
          easing: 'cubic-bezier(.2,.72,.25,1)',
          fill: 'forwards',
        });
        applyEffectOnce();
        await bucketMotion.finished;
        const uprightMotion = tool.animate([
          { transform: powerUpTransform({ x: arrival.x - 3, y: arrival.y - 3 }, anchor, -56, 1.1) },
          { transform: powerUpTransform(arrival, anchor, 8, 1.08) },
          { transform: powerUpTransform(arrival, anchor, 0, 1.08) },
        ], {
          duration: 190,
          easing: 'cubic-bezier(.3,.8,.35,1.18)',
          fill: 'forwards',
        });
        await Promise.all([uprightMotion.finished, dropMotion.finished]);
      }

      const returnBounds = sourceImage.getBoundingClientRect();
      const returnPoint = returnBounds.width > 0 && returnBounds.height > 0
        ? { x: returnBounds.left + anchor.x, y: returnBounds.top + anchor.y }
        : start;
      const returning = tool.animate(
        powerUpFlightKeyframes(arrival, returnPoint, anchor, 0, 0, 1.08, 1),
        {
          duration: POWER_UP_RETURN_DURATION_MS,
          easing: 'cubic-bezier(.38,.02,.24,1)',
          fill: 'forwards',
        },
      );
      await returning.finished;
      return applyEffectOnce();
    } catch {
      return applyEffectOnce();
    } finally {
      layer?.remove();
      button.classList.remove('is-animating');
      if (this.animatingPowerUp === id) this.animatingPowerUp = undefined;
      this.renderPowerUps();
    }
  }

  private async useWatercolorBrush(): Promise<void> {
    if (this.animatingPowerUp || this.paintBucketSelectionActive) return;
    if (!this.currentLevel || this.solutionRevealed) {
      this.setPowerUpMessage('当前无法使用水彩笔。');
      this.renderPowerUps();
      return;
    }
    if (!this.boardScene.canUsePowerUp()) {
      this.setPowerUpMessage('棋盘正在准备，请稍后再试。');
      this.renderPowerUps();
      return;
    }

    const level = this.currentLevel;
    const guidedTutorial = this.activePowerUpTutorial?.powerUp === 'watercolor-brush'
      ? this.activePowerUpTutorial
      : undefined;
    const cell = chooseWatercolorReveal(
      level.solutionPath,
      this.boardScene.concealedCellKeys(),
    );
    if (!cell) {
      this.setPowerUpMessage('当前没有需要显示的空位。');
      this.renderPowerUps();
      return;
    }
    if (guidedTutorial) this.powerUpTutorial.classList.add('is-using');
    this.setPowerUpMessage('水彩笔正在前往最小的空白数字。', 'active');
    const revealed = await this.animatePowerUpUse(
      'watercolor-brush',
      this.watercolorBrushButton,
      this.boardScene.cellClientPosition(cell),
      () => this.boardScene.revealCells([cell]),
    );
    if (revealed.length === 0) {
      this.powerUpTutorial.classList.remove('is-using');
      this.setPowerUpMessage(
        guidedTutorial?.message ?? '这次没有显示空位，请再试一次。',
        guidedTutorial ? 'active' : 'neutral',
      );
      this.renderPowerUps();
      return;
    }

    const revealedNumber = level.solutionPath.findIndex((pathCell) => (
      cellKey(pathCell) === cellKey(revealed[0])
    )) + 1;
    const tutorialTarget = guidedTutorial
      ? level.solutionPath[guidedTutorial.targetNumber - 1]
      : undefined;
    if (
      guidedTutorial
      && tutorialTarget
      && revealed.some((revealedCell) => cellKey(revealedCell) === cellKey(tutorialTarget))
    ) {
      this.completePowerUpTutorial(guidedTutorial);
    }
    this.setPowerUpMessage(`水彩笔显示了数字 ${revealedNumber}。`, 'success');
    this.renderPowerUps();
  }

  private usePaintBucket(): void {
    if (this.animatingPowerUp || this.paintBucketSelectionActive) return;
    if (!this.currentLevel || this.solutionRevealed || this.boardScene.concealedCellKeys().size === 0) {
      this.setPowerUpMessage('当前没有需要显示的空位。');
      this.renderPowerUps();
      return;
    }
    if (!this.boardScene.canUsePowerUp()) {
      this.setPowerUpMessage('棋盘正在准备，请稍后再试。');
      this.renderPowerUps();
      return;
    }

    if (!this.beginPaintBucketSelection()) {
      this.setPowerUpMessage('棋盘正在准备，请稍后再试。');
      this.renderPowerUps();
    }
  }

  private async applyPaintBucketSelection(center: Cell): Promise<void> {
    if (!this.paintBucketSelectionActive || this.animatingPowerUp || !this.currentLevel) return;
    const level = this.currentLevel;
    const guidedTutorial = this.activePowerUpTutorial?.powerUp === 'paint-bucket'
      ? this.activePowerUpTutorial
      : undefined;
    const selection = choosePaintBucketReveal(
      level.solutionPath,
      this.boardScene.concealedCellKeys(),
      center,
    );
    if (!selection) {
      this.powerUpTutorialMessage.textContent = '该范围没有空白数字，请重新选择';
      this.setPowerUpMessage('该范围没有空白数字，请重新选择。', 'active');
      this.renderPowerUps();
      return;
    }

    this.stopPaintBucketSelection();
    const target = this.boardScene.cellClientPosition(selection.center);
    if (guidedTutorial) this.powerUpTutorial.classList.add('is-using');
    this.powerUpTutorial.hidden = true;
    this.setPowerUpMessage('范围提示道具正在显示所选位置和周围一圈数字。', 'active');
    const revealed = await this.animatePowerUpUse(
      'paint-bucket',
      this.paintBucketButton,
      target,
      () => this.boardScene.revealCells(selection.cells),
    );
    if (revealed.length === 0) {
      this.powerUpTutorial.classList.remove('is-using');
      if (guidedTutorial) {
        this.restorePowerUpTutorial(guidedTutorial);
      } else {
        this.setPowerUpMessage('这次没有显示空位，请再试一次。');
      }
      this.renderPowerUps();
      return;
    }
    if (guidedTutorial) this.completePowerUpTutorial(guidedTutorial);
    this.setPowerUpMessage(`范围提示道具显示了 ${revealed.length} 个空位。`, 'success');
    this.renderPowerUps();
  }

  private renderLives(): void {
    this.lifePresentationToken += 1;
    this.lifeLossSequence = Promise.resolve();
    if (this.playContext === 'editor-playtest') {
      this.livesLabel.hidden = false;
      this.livesLabel.textContent = `错误 × ${this.editorPlaytestErrorCount}`;
      this.livesLabel.setAttribute('aria-label', `错误次数 ${this.editorPlaytestErrorCount}`);
      return;
    }
    this.syncLivesState();
    this.renderLifeCounterValue(this.lives);
  }

  private syncLivesState(): void {
    if (this.mode === 'endless' && this.endlessSessionActive) {
      this.endlessLives = this.lives;
      this.recordEndlessProgress();
    }
    this.livesLabel.hidden = false;
    this.livesLabel.setAttribute('aria-label', `生命值 ${this.lives}`);
  }

  private renderLifeCounterValue(livesValue: number, keepEmptySlots = false): void {
    const lives = Math.max(0, Math.floor(livesValue));
    if ((lives === 0 && !keepEmptySlots) || lives > 3) {
      this.livesLabel.textContent = formatLives(lives);
      return;
    }

    const hearts = Array.from({ length: 3 }, (_, index) => {
      const heart = document.createElement('span');
      heart.className = 'life-counter-heart';
      heart.textContent = '';
      heart.setAttribute('aria-hidden', 'true');
      if (index >= lives) heart.classList.add('is-empty');
      return heart;
    });
    this.livesLabel.replaceChildren(...hearts);
  }

  private async animateLifeLoss(
    previousLives: number,
    remainingLives: number,
    token: number,
  ): Promise<void> {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || previousLives > 3 || previousLives <= 0) {
      if (token === this.lifePresentationToken) {
        this.renderLifeCounterValue(remainingLives);
      }
      return;
    }

    await waitFor(LIFE_LOSS_DELAY_MS);
    if (token !== this.lifePresentationToken) return;

    let hearts = Array.from(
      this.livesLabel.querySelectorAll<HTMLElement>('.life-counter-heart'),
    );
    let heart = hearts[previousLives - 1];
    if (!heart || heart.classList.contains('is-empty')) {
      this.renderLifeCounterValue(previousLives);
      hearts = Array.from(
        this.livesLabel.querySelectorAll<HTMLElement>('.life-counter-heart'),
      );
      heart = hearts[previousLives - 1];
    }
    if (!heart) {
      this.renderLifeCounterValue(remainingLives);
      return;
    }

    void heart.offsetWidth;
    heart.classList.add('is-losing');

    await waitFor(LIFE_LOSS_ANIMATION_MS);
    if (token === this.lifePresentationToken) {
      this.renderLifeCounterValue(remainingLives);
    }
  }

  private async playReviveHeartFlight(
    source: { x: number; y: number },
    flightLayer: HTMLElement,
    target: HTMLElement,
    index: number,
    token: number,
  ): Promise<void> {
    if (token !== this.lifePresentationToken) return;

    const targetBounds = target.getBoundingClientRect();
    if (targetBounds.width <= 0 || targetBounds.height <= 0) return;

    const size = 34;
    const flight = document.createElement('span');
    flight.className = 'life-revive-flight';
    flight.textContent = '';
    flight.setAttribute('aria-hidden', 'true');
    flight.style.left = `${source.x - size * .5}px`;
    flight.style.top = `${source.y - size * .5}px`;
    flightLayer.append(flight);

    const targetX = targetBounds.left + targetBounds.width * .5;
    const targetY = targetBounds.top + targetBounds.height * .5;
    const deltaX = targetX - source.x;
    const deltaY = targetY - source.y;
    const fanX = (index - (REVIVE_LIFE_COUNT - 1) * .5) * 8;
    const entryRotation = (index - (REVIVE_LIFE_COUNT - 1) * .5) * 5;
    const approachRotation = (index - (REVIVE_LIFE_COUNT - 1) * .5) * 4;
    const landingScale = Math.max(
      .3,
      Math.min(1, Math.max(targetBounds.width, targetBounds.height) / size),
    );
    const landingTransform = `translate3d(${deltaX}px, ${deltaY}px, 0) scale(${landingScale}) rotate(0deg)`;
    try {
      const animation = flight.animate([
        {
          opacity: 0,
          transform: `translate3d(0, 8px, 0) scale(.3) rotate(${entryRotation}deg)`,
          filter: 'drop-shadow(0 4px 7px rgba(52,126,65,.2))',
        },
        {
          offset: .18,
          opacity: 1,
          transform: `translate3d(0, -10px, 0) scale(1.28) rotate(${entryRotation}deg)`,
          filter: 'drop-shadow(0 8px 13px rgba(52,126,65,.34))',
        },
        {
          offset: .32,
          opacity: 1,
          transform: `translate3d(0, -13px, 0) scale(.94) rotate(${entryRotation * .45}deg)`,
          filter: 'drop-shadow(0 6px 10px rgba(52,126,65,.26))',
        },
        {
          offset: .46,
          opacity: 1,
          transform: 'translate3d(0, -13px, 0) scale(1.08) rotate(0deg)',
          filter: 'drop-shadow(0 0 13px rgba(132,216,94,.58))',
        },
        {
          offset: .52,
          opacity: 1,
          transform: 'translate3d(0, -13px, 0) scale(1) rotate(0deg)',
          filter: 'drop-shadow(0 6px 9px rgba(52,126,65,.24))',
        },
        {
          offset: .82,
          opacity: 1,
          transform: `translate3d(${deltaX * .84 + fanX}px, ${deltaY * .84 - 12}px, 0) scale(${Math.max(landingScale, .7)}) rotate(${approachRotation}deg)`,
          filter: 'drop-shadow(0 5px 8px rgba(52,126,65,.22))',
        },
        {
          opacity: 1,
          transform: landingTransform,
          filter: 'drop-shadow(0 1px 3px rgba(52,126,65,.18))',
        },
      ], {
        duration: LIFE_REVIVE_FLIGHT_MS,
        easing: 'cubic-bezier(.2,.78,.22,1)',
        fill: 'forwards',
      });
      await animation.finished.catch(() => undefined);
      if (token !== this.lifePresentationToken) return;

      target.classList.remove('is-empty');
      target.classList.add('is-reviving');
      const handoff = flight.animate([
        { opacity: 1, transform: landingTransform },
        { opacity: 0, transform: `translate3d(${deltaX}px, ${deltaY}px, 0) scale(${landingScale * .76}) rotate(0deg)` },
      ], {
        duration: LIFE_REVIVE_HANDOFF_MS,
        easing: 'ease-out',
        fill: 'forwards',
      });
      await Promise.all([
        handoff.finished.catch(() => undefined),
        waitFor(LIFE_REVIVE_LANDING_MS),
      ]);
    } finally {
      flight.remove();
    }
  }

  private async playLifeReviveAnimation(
    source: { x: number; y: number },
    token: number,
  ): Promise<void> {
    this.renderLifeCounterValue(0, true);
    await nextFrame();
    if (token !== this.lifePresentationToken) return;
    const targets = Array.from(
      this.livesLabel.querySelectorAll<HTMLElement>('.life-counter-heart'),
    ).slice(0, REVIVE_LIFE_COUNT);
    const flightLayer = document.createElement('div');
    flightLayer.className = 'life-revive-layer';
    flightLayer.setAttribute('aria-hidden', 'true');
    flightLayer.setAttribute('popover', 'manual');
    document.body.append(flightLayer);
    if (typeof flightLayer.showPopover === 'function') {
      try {
        flightLayer.showPopover();
      } catch {
        // The z-index fallback still keeps the animation above the game surface.
      }
    }
    try {
      await Promise.all(
        targets.map((target, index) => {
          const rowOffset = (index - (targets.length - 1) * .5) * LIFE_REVIVE_ROW_SPACING_PX;
          return this.playReviveHeartFlight(
            { x: source.x + rowOffset, y: source.y },
            flightLayer,
            target,
            index,
            token,
          );
        }),
      );
    } finally {
      if (typeof flightLayer.hidePopover === 'function') {
        try {
          flightLayer.hidePopover();
        } catch {
          // The layer may already have left the top layer during teardown.
        }
      }
      flightLayer.remove();
    }
  }

  private recordEndlessProgress(): void {
    if (this.endlessSessionActive) this.endlessHighScore = Math.max(this.endlessHighScore, this.stage);
    saveEndlessRunState({
      active: this.endlessSessionActive,
      stage: this.stage,
      lives: this.endlessLives,
      seed: this.endlessSeed,
      bestStage: this.endlessHighScore,
    });
    this.renderEndlessHub();
  }

  private renderEndlessHub(): void {
    this.endlessCurrentStage.textContent = String(this.stage);
    const endlessLives = Math.max(0, Math.floor(this.endlessLives));
    this.endlessCurrentLives.textContent = endlessLives > 3
      ? `🍃 × ${endlessLives}`
      : endlessLives > 0
        ? '🍃'.repeat(endlessLives)
        : '🍃 × 0';
    this.endlessCurrentLives.setAttribute('aria-label', `当前生命 ${endlessLives}`);
    this.endlessBestStage.textContent = String(this.endlessHighScore);
    const label = this.endlessStartButton.querySelector<HTMLElement>('strong');
    const canResume = this.endlessSessionActive && this.endlessLives > 0;
    if (label) label.textContent = canResume ? `继续第 ${this.stage} 阶段` : '开始游戏';
    this.renderPrimaryAction();
  }

  private handleWrong(): void {
    if (this.playContext === 'editor-playtest') {
      this.currentRunErrorCount += 1;
      this.editorPlaytestErrorCount += 1;
      this.renderLives();
      return;
    }
    if (this.lives <= 0) return;
    this.currentRunErrorCount += 1;
    const previousLives = this.lives;
    this.lives -= 1;
    const remainingLives = this.lives;
    const token = this.lifePresentationToken;
    this.syncLivesState();
    if (remainingLives === 0) this.boardScene.setPaused(true);
    this.lifeLossSequence = this.lifeLossSequence
      .then(async () => {
        if (token !== this.lifePresentationToken) return;
        await this.animateLifeLoss(previousLives, remainingLives, token);
        if (
          remainingLives === 0
          && this.lives === 0
          && token === this.lifePresentationToken
        ) {
          this.handleLifeDepleted();
        }
      })
      .catch(() => undefined);
  }

  private handleLifeDepleted(): void {
    this.cancelPowerUpTutorial();
    this.renderPowerUps();
    this.boardScene.setPaused(true);
    this.resultContext = 'life-depleted';
    this.resultTitle.textContent = '生命已耗尽';
    const progress = `当前数字进度 ${this.currentProgress} / ${this.currentTotal}`;
    this.resultMessage.textContent = this.mode === 'endless' ? `阶段 ${this.stage} · ${progress}` : progress;
    this.resultReward.hidden = true;
    this.restartButton.textContent = '重新开始';
    this.nextButton.textContent = `观看视频复活 +${REVIVE_LIFE_COUNT}🍃`;
    this.nextButton.hidden = false;
    this.resultLobbyButton.textContent = this.mode === 'endless'
      ? '返回无尽模式'
      : this.playContext === 'bead'
        ? '返回拼豆图纸'
        : this.playContext === 'collection'
          ? '返回收集路线'
          : this.playContext === 'daily'
            ? '返回每日挑战'
            : '放弃';
    this.resultActions.classList.remove('is-single');
    this.setResultActionsDisabled(false);
    this.resultOverlay.hidden = false;
  }

  private showEditorPlaytestResult(): void {
    this.resultContext = 'editor-playtest';
    this.resultTitle.textContent = '试玩完成';
    this.resultMessage.textContent = `当前编辑器关卡可以完整通关，本次错误 ${this.editorPlaytestErrorCount} 次。`;
    this.resultReward.hidden = true;
    this.restartButton.textContent = '再试一次';
    this.nextButton.hidden = true;
    this.resultLobbyButton.textContent = '返回编辑器';
    this.resultActions.classList.add('is-single');
    this.setResultActionsDisabled(false);
    this.resultOverlay.hidden = false;
  }

  private async showNormalResult(): Promise<void> {
    const artworkRun = this.activeArtworkStageRun();
    const puzzleRun = this.puzzleStageRun;
    const puzzleGameplay = puzzleRun
      ? puzzleGameplayDefinition(puzzleRun.gameplayMode)
      : undefined;
    const artworkStageCount = artworkRun?.stages.length === 2
      ? '两'
      : artworkRun?.stages.length === 3
        ? '三'
        : '四';
    this.resultContext = 'normal';
    this.resultTitle.textContent = artworkRun
      ? '完成画作！'
      : puzzleRun
        ? `${puzzleGameplay?.label ?? '拼图'}完成！`
        : '漂亮的一笔！';
    this.resultMessage.textContent = artworkRun
      ? `${artworkStageCount}个阶段全部完成，共连接 ${artworkTotal(artworkRun.levelId)} 个数字。${
          isCompendiumArtworkLevelId(artworkRun.levelId) ? '画作已收入图鉴。' : ''
        }`
      : puzzleRun
        ? `四个阶段全部完成，共连接 ${puzzleGameplay?.totalForLevel(puzzleRun.levelId) ?? 0} 个数字。`
        : '你已连接棋盘上的所有数字。';
    this.setCoinRewardChip(this.resultCoinReward, this.currentLevelCoinReward);
    this.resultReward.hidden = true;
    this.restartButton.textContent = '重新挑战';
    this.nextButton.hidden = false;
    this.nextButton.textContent = '下一关';
    this.resultLobbyButton.textContent = '返回大厅';
    this.resultActions.classList.remove('is-single');
    this.setResultActionsDisabled(this.currentLevelCoinReward > 0);
    this.resultOverlay.hidden = false;
    if (this.currentLevelCoinReward > 0) {
      await nextFrame();
      await this.collectCoinReward(this.resultCoinReward, this.currentLevelCoinReward);
    }
    this.setResultActionsDisabled(false);
  }

  private completePuzzleStage(run: PuzzleStageRun): void {
    if (this.puzzleStageRun !== run) return;
    run.completedStages = Math.max(run.completedStages, run.index + 1);
    this.renderProgress();
  }

  private completeArtworkStage(run: ArtworkStageRun): void {
    if (this.activeArtworkStageRun() !== run) return;
    this.renderProgress();
  }

  private async playArtworkPaletteAbsorption(
    run: ArtworkStageRun,
    arrivalDelays: readonly number[],
    particleCount: number,
  ): Promise<void> {
    if (
      this.activeArtworkStageRun() !== run
      || arrivalDelays.length === 0
      || particleCount === 0
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) return;
    const palette = this.levelThreeArtworkPaletteProgress;
    const icon = palette.querySelector<HTMLElement>(
      '.level-three-artwork-palette-progress-icon',
    ) ?? palette;
    const motionToken = ++this.artworkPaletteMotionToken;
    const orderedArrivals = [...arrivalDelays]
      .map((delay) => Math.max(0, delay))
      .sort((left, right) => left - right);
    const firstArrival = orderedArrivals[0];
    const pulseCount = Math.max(1, Math.min(4, Math.ceil(particleCount / 12)));
    const stageProgress = Math.min(1, Math.max(0, (run.index + 1) / run.stages.length));

    await waitFor(firstArrival + 8);
    if (
      motionToken !== this.artworkPaletteMotionToken
      || this.activeArtworkStageRun() !== run
    ) return;

    const timedKeyframes: Array<Keyframe & { timelineTime: number }> = [{
      timelineTime: 0,
      transform: 'scale(1)',
      easing: 'ease-out',
    }];
    const pulseGap = Math.round(34 + stageProgress * 10);
    let previousEnd = 0;
    for (let pulseIndex = 0; pulseIndex < pulseCount; pulseIndex += 1) {
      const groupStart = Math.floor(pulseIndex * orderedArrivals.length / pulseCount);
      const groupEnd = Math.max(
        groupStart + 1,
        Math.floor((pulseIndex + 1) * orderedArrivals.length / pulseCount),
      );
      const groupSize = Math.min(orderedArrivals.length, groupEnd) - groupStart;
      const groupLoad = Math.min(1, groupSize / 12);
      const requestedStart = Math.max(0, orderedArrivals[groupStart] - firstArrival);
      const pulseStart = Math.max(
        requestedStart,
        previousEnd + (pulseIndex === 0 ? 0 : pulseGap),
      );
      const pulseDuration = Math.round(190 + stageProgress * 20 + groupLoad * 18);
      const squeezeX = 1.008 + groupLoad * .004;
      const peakX = 1.032 + stageProgress * .03 + groupLoad * .012;
      const peakY = 1.045 + stageProgress * .04 + groupLoad * .015;

      timedKeyframes.push(
        {
          timelineTime: pulseStart,
          transform: 'scale(1)',
          easing: 'cubic-bezier(.33,0,.67,1)',
        },
        {
          timelineTime: pulseStart + pulseDuration * .16,
          transform: `scaleX(${squeezeX.toFixed(3)}) scaleY(.991)`,
          easing: 'cubic-bezier(.25,.45,.35,1)',
        },
        {
          timelineTime: pulseStart + pulseDuration * .52,
          transform: `scaleX(${peakX.toFixed(3)}) scaleY(${peakY.toFixed(3)})`,
          easing: 'cubic-bezier(.3,0,.4,1)',
        },
        {
          timelineTime: pulseStart + pulseDuration,
          transform: 'scale(1)',
          easing: 'ease-out',
        },
      );
      previousEnd = pulseStart + pulseDuration;
    }

    const timelineDuration = Math.max(1, previousEnd);
    const keyframes: Keyframe[] = timedKeyframes.map(({ timelineTime, ...keyframe }) => ({
      ...keyframe,
      offset: Math.min(1, timelineTime / timelineDuration),
    }));

    this.artworkPaletteAbsorptionAnimation?.cancel();
    palette.classList.remove('is-absorbing');
    void palette.offsetWidth;
    palette.classList.add('is-absorbing');
    const absorption = icon.animate(keyframes, {
      duration: timelineDuration,
      easing: 'linear',
      fill: 'both',
    });
    this.artworkPaletteAbsorptionAnimation = absorption;
    await absorption.finished.catch(() => undefined);
    if (this.artworkPaletteAbsorptionAnimation === absorption) {
      this.artworkPaletteAbsorptionAnimation = undefined;
      absorption.cancel();
    }
    if (
      motionToken === this.artworkPaletteMotionToken
      && this.activeArtworkStageRun() === run
    ) {
      palette.classList.remove('is-absorbing');
    }
  }

  private resetArtworkPaletteMotion(): void {
    this.artworkPaletteMotionToken += 1;
    this.artworkPaletteAbsorptionAnimation?.cancel();
    this.artworkPaletteAbsorptionAnimation = undefined;
    this.levelThreeArtworkPaletteProgress.classList.remove(
      'is-absorbing',
      'is-polishing',
    );
  }

  private revealArtworkPaletteProgress(run: ArtworkStageRun): void {
    if (
      this.activeArtworkStageRun() !== run
      || run.paletteProgressRevealed
    ) return;
    run.paletteProgressRevealed = true;
    this.renderProgress();
  }

  private polishArtworkPaletteProgress(run: ArtworkStageRun): void {
    if (
      this.activeArtworkStageRun() !== run
      || !run.paletteProgressRevealed
      || run.palettePolished
    ) return;
    run.palettePolished = true;
    this.renderProgress();
  }

  private async playArtworkPaletteDiscoveryFlight(
    run: ArtworkStageRun,
    reduceMotion: boolean,
  ): Promise<void> {
    const paletteStageIndex = artworkPaletteStageIndex(run.levelId);
    if (
      run.paletteCellIndex === undefined
      || run.index !== paletteStageIndex
      || run.paletteProgressRevealed
    ) return;

    if (reduceMotion) {
      this.revealArtworkPaletteProgress(run);
      this.polishArtworkPaletteProgress(run);
      return;
    }

    const paletteIndex = run.paletteCellIndex;
    const paletteCell = paletteIndex === undefined
      ? undefined
      : run.stages[run.index].solutionPath[paletteIndex];
    const source = paletteCell
      ? this.boardScene.cellClientPosition(paletteCell)
      : undefined;
    const targetIcon = this.levelThreeArtworkPaletteProgress.querySelector<HTMLElement>(
      '.level-three-artwork-palette-progress-icon',
    ) ?? this.levelThreeArtworkPaletteProgress;
    const target = targetIcon.getBoundingClientRect();

    if (!source || target.width <= 0 || target.height <= 0) {
      this.revealArtworkPaletteProgress(run);
      this.polishArtworkPaletteProgress(run);
      return;
    }

    const flight = document.createElement('span');
    const icon = document.createElement('span');
    flight.className = 'level-three-palette-discovery-flight';
    flight.setAttribute('aria-hidden', 'true');
    icon.className = 'level-three-artwork-palette-layer artwork-palette-icon';
    icon.append(document.createElement('i'));
    flight.append(icon);
    flight.style.left = `${source.x - 24}px`;
    flight.style.top = `${source.y - 20.5}px`;
    document.body.append(flight);

    const deltaX = target.left + target.width * 0.5 - source.x;
    const deltaY = target.top + target.height * 0.5 - source.y;
    const landingScale = Math.max(.6, Math.min(target.width / 48, target.height / 41));
    const landingTransform = `translate3d(${deltaX}px, ${deltaY}px, 0) scale(${landingScale}) rotate(0deg)`;
    const landingFilter = 'saturate(1.08) brightness(1.04) drop-shadow(0 3px 5px rgba(27, 52, 66, .18))';
    try {
      const animation = flight.animate([
        {
          opacity: 1,
          transform: 'translate3d(0, 0, 0) scale(.76) rotate(-8deg)',
          filter: 'saturate(1) drop-shadow(0 6px 9px rgba(27, 52, 66, .25))',
        },
        {
          offset: .2,
          opacity: 1,
          transform: 'translate3d(0, -12px, 0) scale(1.06) rotate(-14deg)',
          filter: 'saturate(1.12) drop-shadow(0 10px 13px rgba(27, 52, 66, .3))',
        },
        {
          offset: .78,
          opacity: 1,
          transform: `translate3d(${deltaX * .86}px, ${deltaY * .86 - 8}px, 0) scale(.98) rotate(4deg)`,
          filter: 'saturate(1.16) drop-shadow(0 8px 10px rgba(27, 52, 66, .25))',
        },
        {
          opacity: 1,
          transform: landingTransform,
          filter: landingFilter,
        },
      ], {
        duration: 360,
        easing: 'cubic-bezier(.2,.78,.22,1)',
        fill: 'forwards',
      });
      await animation.finished.catch(() => undefined);
      this.revealArtworkPaletteProgress(run);
      const handoff = flight.animate([
        { opacity: 1, transform: landingTransform, filter: landingFilter },
        { opacity: 0, transform: landingTransform, filter: landingFilter },
      ], {
        duration: 120,
        easing: 'ease-out',
        fill: 'forwards',
      });
      await handoff.finished.catch(() => undefined);
      this.polishArtworkPaletteProgress(run);
    } finally {
      this.revealArtworkPaletteProgress(run);
      flight.remove();
    }
  }

  private async collectPuzzle2LevelElevenStageArtwork(
    run: PuzzleStageRun,
    stage: LevelData,
    imagePath: string,
    numberOffset: number,
  ): Promise<void> {
    const imageReady = preloadArtworkImage(imagePath);
    let layer: HTMLElement | undefined;
    let stageCompleted = false;
    const completeStage = (): void => {
      if (stageCompleted) return;
      stageCompleted = true;
      this.completePuzzleStage(run);
    };

    try {
      await waitFor(PUZZLE2_LEVEL_ELEVEN_FINAL_STATE_HOLD_MS);
      if (this.puzzleStageRun !== run) return;

      const cells = stage.solutionPath.map((cell, pathIndex) => ({
        cell,
        pathIndex,
        position: this.boardScene.cellClientPosition(cell),
      })).filter((entry): entry is typeof entry & { position: ClientPoint } => (
        entry.position !== undefined
      ));
      if (cells.length === 0) return;

      const distinctCoordinates = (values: number[]): number[] => Array.from(new Set(
        values.map((value) => Math.round(value * 10) / 10),
      )).sort((left, right) => left - right);
      const smallestGap = (values: number[], fallback: number): number => {
        let gap = Number.POSITIVE_INFINITY;
        for (let index = 1; index < values.length; index += 1) {
          const candidate = values[index] - values[index - 1];
          if (candidate > 1) gap = Math.min(gap, candidate);
        }
        return Number.isFinite(gap) ? gap : fallback;
      };
      const hostBounds = this.gameHost.getBoundingClientRect();
      const xCoordinates = distinctCoordinates(cells.map(({ position }) => position.x));
      const yCoordinates = distinctCoordinates(cells.map(({ position }) => position.y));
      const xGap = smallestGap(xCoordinates, hostBounds.width / Math.max(1, stage.columns));
      const yGap = smallestGap(yCoordinates, hostBounds.height / Math.max(1, stage.rows));
      const imageCellWidth = Math.max(12, xGap + .8);
      const imageCellHeight = Math.max(12, yGap + .8);
      const circleSize = Math.max(16, Math.min(
        58,
        Math.min(xGap, yGap) * .68,
        imageCellWidth - 4,
        imageCellHeight - 4,
      ));
      const availableHeight = hostBounds.height > 0 ? hostBounds.height : window.innerHeight;
      const rewardSize = Math.max(180, Math.min(
        320,
        window.innerWidth * .56,
        availableHeight * .42,
      ));
      const rewardLeft = (window.innerWidth - rewardSize) * .5;
      const rewardTop = (window.innerHeight - rewardSize) * .5;
      const targetCellWidth = rewardSize / Math.max(1, stage.columns);
      const targetCellHeight = rewardSize / Math.max(1, stage.rows);
      const region = artworkStageRegion(run.stages.length, run.index);

      layer = document.createElement('div');
      layer.className = 'puzzle2-level-eleven-stage-completion';
      layer.setAttribute('aria-hidden', 'true');
      layer.dataset.stageIndex = String(run.index);
      const motionMosaic = document.createElement('span');
      motionMosaic.className = 'puzzle2-level-eleven-stage-completion__motion';
      const rewardCard = document.createElement('span');
      rewardCard.className = 'puzzle2-level-eleven-stage-completion__card';
      rewardCard.style.left = `${rewardLeft}px`;
      rewardCard.style.top = `${rewardTop}px`;
      rewardCard.style.width = `${rewardSize}px`;
      rewardCard.style.height = `${rewardSize}px`;
      const settledMosaic = document.createElement('span');
      settledMosaic.className = 'puzzle2-level-eleven-stage-completion__mosaic';
      settledMosaic.style.gridTemplateColumns = `repeat(${stage.columns}, minmax(0, 1fr))`;
      settledMosaic.style.gridTemplateRows = `repeat(${stage.rows}, minmax(0, 1fr))`;
      const picture = document.createElement('span');
      picture.className = 'puzzle2-level-eleven-stage-completion__picture';
      const pictureImage = document.createElement('img');
      pictureImage.alt = '';
      pictureImage.decoding = 'async';
      pictureImage.draggable = false;
      pictureImage.src = imagePath;
      pictureImage.style.left = `${-region.column * rewardSize}px`;
      pictureImage.style.top = `${-region.row * rewardSize}px`;
      pictureImage.style.width = `${region.columns * rewardSize}px`;
      pictureImage.style.height = `${region.rows * rewardSize}px`;
      pictureImage.style.opacity = '0';
      picture.append(pictureImage);
      rewardCard.append(settledMosaic, picture);
      layer.append(motionMosaic, rewardCard);

      const pictureRevealTiles: Array<{
        element: HTMLElement;
        image: HTMLImageElement;
        diagonal: number;
      }> = [];
      const animatedTiles: Array<{
        element: HTMLElement;
        number: HTMLElement;
        startTransform: string;
        targetTransform: string;
      }> = [];
      cells.forEach(({ cell, pathIndex, position }) => {
        const tileColor = puzzleArtworkColorForStageCell(
          run.gameplayMode,
          run.levelId as PuzzleArtworkLevelId,
          run.index,
          cell,
          stage.columns,
          stage.rows,
        );
        const color = levelThreeArtworkCssColor(tileColor);
        const sourceLeft = position.x - circleSize * .5;
        const sourceTop = position.y - circleSize * .5;
        const targetLeft = rewardLeft + cell.x * targetCellWidth;
        const targetTop = rewardTop + cell.y * targetCellHeight;
        const transformFor = (
          left: number,
          top: number,
          width: number,
          height: number,
        ): string => (
          `translate3d(${left}px, ${top}px, 0) scaleX(${width / circleSize}) scaleY(${height / circleSize})`
        );
        const startTransform = transformFor(sourceLeft, sourceTop, circleSize, circleSize);
        const targetTransform = transformFor(
          targetLeft,
          targetTop,
          targetCellWidth + .35,
          targetCellHeight + .35,
        );
        const tile = document.createElement('span');
        tile.className = 'puzzle2-level-eleven-stage-completion__tile';
        tile.style.width = `${circleSize}px`;
        tile.style.height = `${circleSize}px`;
        tile.style.backgroundColor = color;
        tile.style.color = readableArtworkTextColor(tileColor);
        tile.style.transform = startTransform;
        const number = document.createElement('b');
        number.textContent = String(numberOffset + pathIndex + 1);
        number.style.fontSize = `${Math.max(10, circleSize * .38)}px`;
        tile.append(number);
        motionMosaic.append(tile);

        const settledTile = document.createElement('i');
        settledTile.style.gridColumnStart = String(cell.x + 1);
        settledTile.style.gridRowStart = String(cell.y + 1);
        settledTile.style.backgroundColor = color;
        settledMosaic.append(settledTile);

        const revealTile = document.createElement('span');
        revealTile.className = 'puzzle2-level-eleven-stage-completion__picture-tile';
        revealTile.style.left = `${cell.x * targetCellWidth}px`;
        revealTile.style.top = `${cell.y * targetCellHeight}px`;
        revealTile.style.width = `${targetCellWidth + .35}px`;
        revealTile.style.height = `${targetCellHeight + .35}px`;
        const revealTileImage = pictureImage.cloneNode(false) as HTMLImageElement;
        revealTileImage.className = 'puzzle2-level-eleven-stage-completion__picture-tile-image';
        revealTileImage.style.left = `${-(region.column * rewardSize + cell.x * targetCellWidth)}px`;
        revealTileImage.style.top = `${-(region.row * rewardSize + cell.y * targetCellHeight)}px`;
        revealTileImage.style.opacity = '0';
        revealTile.append(revealTileImage);
        picture.append(revealTile);
        pictureRevealTiles.push({
          element: revealTile,
          image: revealTileImage,
          diagonal: cell.x + cell.y,
        });
        animatedTiles.push({
          element: tile,
          number,
          startTransform,
          targetTransform,
        });
      });

      document.body.append(layer);
      void layer.offsetWidth;
      this.gameHost.classList.add(PUZZLE2_LEVEL_ELEVEN_COMPLETION_CLASS);
      const assemblyAnimations: Animation[] = [];
      animatedTiles.forEach((tile) => {
        // Morphing into a square tile and shrinking into the reward mosaic
        // begin on the same frame, so there is no full-size color-block pause.
        assemblyAnimations.push(tile.element.animate([
          {
            borderRadius: '50%',
            boxShadow: 'inset 0 -2px 5px rgba(11,34,45,.14), 0 3px 8px rgba(33,62,73,.2)',
          },
          {
            offset: .56,
            borderRadius: '10%',
          },
          {
            borderRadius: '0%',
            boxShadow: 'none',
          },
        ], {
          duration: PUZZLE2_LEVEL_ELEVEN_NODE_TO_TILE_MS,
          easing: 'cubic-bezier(.2,.76,.22,1)',
          fill: 'forwards',
        }));
        assemblyAnimations.push(tile.element.animate([
          { transform: tile.startTransform },
          { transform: tile.targetTransform },
        ], {
          duration: PUZZLE2_LEVEL_ELEVEN_MOSAIC_FORM_MS,
          easing: 'cubic-bezier(.18,.72,.22,1)',
          fill: 'forwards',
        }));
        assemblyAnimations.push(tile.number.animate([
          { opacity: 1 },
          { offset: .72, opacity: 0 },
          { opacity: 0 },
        ], {
          duration: PUZZLE2_LEVEL_ELEVEN_NODE_TO_TILE_MS,
          easing: 'ease-out',
          fill: 'forwards',
        }));
      });
      await Promise.all(assemblyAnimations.map((animation) => (
        animation.finished.catch(() => undefined)
      )));
      animatedTiles.forEach((tile) => {
        tile.element.style.borderRadius = '0';
        tile.element.style.borderColor = 'transparent';
        tile.element.style.boxShadow = 'none';
        tile.element.style.transform = tile.targetTransform;
        tile.number.remove();
      });
      rewardCard.style.opacity = '1';
      motionMosaic.style.opacity = '0';
      assemblyAnimations.forEach((animation) => animation.cancel());
      await waitFor(PUZZLE2_LEVEL_ELEVEN_MOSAIC_HOLD_MS);

      await imageReady;
      const loadedImage = preloadedArtworkImages.get(imagePath);
      const imageAvailable = Boolean(
        loadedImage?.complete
        && loadedImage.naturalWidth > 0
        && loadedImage.naturalHeight > 0
      );
      if (imageAvailable) {
        const diagonalSpan = Math.max(1, stage.columns + stage.rows - 2);
        const revealWaveDuration = Math.round(PUZZLE2_LEVEL_ELEVEN_IMAGE_REVEAL_MS * .5);
        const revealTileDuration = Math.max(
          1,
          PUZZLE2_LEVEL_ELEVEN_IMAGE_REVEAL_MS - revealWaveDuration,
        );
        picture.style.opacity = '1';
        picture.style.filter = 'none';
        const revealAnimations: Animation[] = [settledMosaic.animate([
          { opacity: 1, filter: 'blur(0)' },
          { offset: .38, opacity: .92, filter: 'blur(1px)' },
          { opacity: 0, filter: 'blur(5px)' },
        ], {
          duration: PUZZLE2_LEVEL_ELEVEN_IMAGE_REVEAL_MS,
          easing: 'cubic-bezier(.2,.68,.22,1)',
          fill: 'forwards',
        })];
        pictureRevealTiles.forEach((tile) => {
          const delay = Math.round(tile.diagonal / diagonalSpan * revealWaveDuration);
          revealAnimations.push(tile.image.animate([
            { opacity: 0, filter: 'blur(10px)' },
            { offset: .46, opacity: .7, filter: 'blur(4px)' },
            { opacity: 1, filter: 'blur(0)' },
          ], {
            duration: revealTileDuration,
            delay,
            easing: 'cubic-bezier(.2,.68,.22,1)',
            fill: 'forwards',
          }));
        });
        await Promise.all(revealAnimations.map((animation) => animation.finished.catch(() => undefined)));
        settledMosaic.style.opacity = '0';
        settledMosaic.style.filter = 'blur(5px)';
        pictureImage.style.opacity = '1';
        pictureRevealTiles.forEach((tile) => tile.element.remove());
        picture.style.opacity = '1';
        picture.style.filter = 'none';
        revealAnimations.forEach((animation) => animation.cancel());
      } else {
        picture.remove();
        await waitFor(PUZZLE2_LEVEL_ELEVEN_IMAGE_REVEAL_MS);
      }
      await waitFor(PUZZLE2_LEVEL_ELEVEN_IMAGE_HOLD_MS);

      const usesPuzzle3FinalArtworkReveal = (
        run.gameplayMode === 'puzzle3'
        && run.levelId === PUZZLE3_FINAL_LEVEL_ID
      );
      const targetElement = usesPuzzle3FinalArtworkReveal
        ? this.puzzleProgressFrameCanvas
        : this.puzzleProgressFramePieces[run.index] ?? this.puzzleProgressFrame;
      const target = targetElement.getBoundingClientRect();
      const source = rewardCard.getBoundingClientRect();
      if (
        source.width > 0
        && source.height > 0
        && target.width > 0
        && target.height > 0
      ) {
        const deltaX = target.left + target.width * .5 - (source.left + source.width * .5);
        const deltaY = target.top + target.height * .5 - (source.top + source.height * .5);
        const targetScale = Math.max(.01, Math.min(
          target.width / source.width,
          target.height / source.height,
        ) * .9);
        const landingTransform = `translate3d(${deltaX}px, ${deltaY}px, 0) scale(${targetScale})`;
        const flight = rewardCard.animate([
          {
            opacity: 1,
            transform: 'translate3d(0, 0, 0) scale(1)',
          },
          {
            offset: .48,
            opacity: 1,
            transform: `translate3d(${deltaX * .46}px, ${deltaY * .46 - 7}px, 0) scale(.72)`,
          },
          {
            opacity: 1,
            transform: landingTransform,
          },
        ], {
          duration: PUZZLE2_LEVEL_ELEVEN_IMAGE_FLIGHT_MS,
          easing: 'cubic-bezier(.4,0,.2,1)',
          fill: 'forwards',
        });
        await flight.finished.catch(() => undefined);
        if (!usesPuzzle3FinalArtworkReveal) {
          targetElement.classList.add(PUZZLE2_LEVEL_ELEVEN_LANDING_CLASS);
        }
        completeStage();
        const landing = rewardCard.animate([
          { opacity: 1, transform: landingTransform },
          {
            offset: .48,
            opacity: 1,
            transform: `translate3d(${deltaX}px, ${deltaY}px, 0) scale(${targetScale * 1.12})`,
          },
          { opacity: 0, transform: landingTransform },
        ], {
          duration: PUZZLE2_LEVEL_ELEVEN_LANDING_MS,
          easing: 'cubic-bezier(.2,.8,.24,1)',
          fill: 'forwards',
        });
        await landing.finished.catch(() => undefined);
      } else {
        completeStage();
        const fade = rewardCard.animate([
          { opacity: 1 },
          { opacity: 0 },
        ], {
          duration: PUZZLE2_LEVEL_ELEVEN_LANDING_MS,
          easing: 'ease-out',
          fill: 'forwards',
        });
        await fade.finished.catch(() => undefined);
      }
    } catch {
      completeStage();
    } finally {
      layer?.remove();
      this.gameHost.classList.remove(PUZZLE2_LEVEL_ELEVEN_COMPLETION_CLASS);
      completeStage();
    }
  }

  private async playStageArtworkImageFlight(
    overlay: HTMLElement,
    target: DOMRect,
    run?: ArtworkStageRun,
  ): Promise<void> {
    const source = overlay.getBoundingClientRect();
    if (
      source.width <= 0
      || source.height <= 0
      || target.width <= 0
      || target.height <= 0
    ) return;

    const startScale = Math.max(
      .01,
      Number.parseFloat(overlay.style.getPropertyValue('--puzzle2-stage-board-scale')) || 1,
    );
    const deltaX = target.left + target.width * .5 - (source.left + source.width * .5);
    const deltaY = target.top + target.height * .5 - (source.top + source.height * .5);
    const targetScale = Math.max(.045, Math.min(
      target.width / source.width,
      target.height / source.height,
    ) * .78 * startScale);
    const duration = STAGE_ARTWORK_FLIGHT_DURATION_MS;
    overlay.classList.add('is-collecting');
    const flight = overlay.animate([
      {
        opacity: 1,
        transform: `translate3d(0, 0, 0) scale(${startScale})`,
        filter: 'saturate(1) brightness(1)',
      },
      {
        offset: .18,
        opacity: 1,
        transform: `translate3d(0, -8px, 0) scale(${startScale * 1.018})`,
        filter: 'saturate(1.05) brightness(1.025)',
      },
      {
        opacity: .08,
        transform: `translate3d(${deltaX}px, ${deltaY}px, 0) scale(${targetScale})`,
        filter: 'saturate(1.1) brightness(1.06)',
      },
    ], {
      duration,
      easing: 'cubic-bezier(.22,.72,.2,1)',
      fill: 'forwards',
    });

    const paletteFeedback = !run
      || run.paletteCellIndex === undefined
      || !run.paletteProgressRevealed
      ? Promise.resolve()
      : this.playArtworkPaletteAbsorption(run, [duration], 1);

    await Promise.all([
      flight.finished.catch(() => undefined),
      paletteFeedback,
    ]);
  }

  private async collectStageArtwork(run: ArtworkStageRun | PuzzleStageRun): Promise<void> {
    const puzzleRun = this.puzzleStageRun === run ? this.puzzleStageRun : undefined;
    const artworkRun = puzzleRun ? undefined : run as ArtworkStageRun;
    if (puzzleRun) {
      if (!isPuzzleArtworkLevelId(puzzleRun.levelId)) return;
    } else if (!artworkRun || this.activeArtworkStageRun() !== artworkRun) {
      return;
    }
    const stage = run.stages[run.index];
    const artworkLevelId = puzzleRun
      ? puzzleArtworkLevelId(puzzleRun.levelId as PuzzleArtworkLevelId)
      : artworkRun!.levelId;
    const imagePath = puzzleRun
      ? puzzleArtworkImagePathForMode(
          puzzleRun.gameplayMode,
          puzzleRun.levelId as PuzzleArtworkLevelId,
        )
      : artworkImagePath(artworkLevelId);
    const isPuzzle2RippleTransition = (
      puzzleRun?.gameplayMode === 'puzzle2'
      && puzzleRun.levelId === 6
    );
    const isPuzzle2FocusTransition = (
      puzzleRun?.gameplayMode === 'puzzle2'
      && puzzleRun.levelId === 7
    );
    const isPuzzle2MosaicTransition = (
      puzzleRun?.gameplayMode === 'puzzle2'
      && puzzleRun.levelId === 8
    );
    const isPuzzle2LevelFourShrinkTransition = (
      puzzleRun?.gameplayMode === 'puzzle2'
      && puzzleRun.levelId === 4
    );
    const isPuzzle2LevelElevenTransition = (
      puzzleRun !== undefined
      && puzzleGameplayDefinition(puzzleRun.gameplayMode)
        ?.stageCompletionPresentation(puzzleRun.levelId) === 'level-eleven-mosaic'
    );
    const stageDefinitions = puzzleRun
      ? puzzleGameplayDefinition(puzzleRun.gameplayMode)!.stageDefinitions(puzzleRun.levelId)
      : artworkStageDefinitions(artworkRun!.levelId);
    const numberOffset = stageDefinitions[run.index]?.numberOffset ?? 0;
    const completeStage = (): void => {
      if (puzzleRun) this.completePuzzleStage(puzzleRun);
      else this.completeArtworkStage(artworkRun!);
    };
    if (!imagePath) {
      completeStage();
      return;
    }
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isPuzzle2LevelElevenTransition) {
      if (reduceMotion) {
        completeStage();
        await waitFor(STAGE_ARTWORK_SETTLE_DURATION_MS);
      } else {
        await this.collectPuzzle2LevelElevenStageArtwork(
          puzzleRun!,
          stage,
          imagePath,
          numberOffset,
        );
      }
      return;
    }
    if (
      (
        isPuzzle2LevelFourShrinkTransition
        || isPuzzle2RippleTransition
        || isPuzzle2MosaicTransition
      )
      && !reduceMotion
    ) {
      await preloadArtworkImage(imagePath);
    }
    if (reduceMotion) {
      if (
        artworkRun?.paletteCellIndex !== undefined
        && artworkPaletteStageIndex(artworkRun.levelId) === artworkRun.index
      ) {
        await this.playArtworkPaletteDiscoveryFlight(artworkRun, true);
      }
      completeStage();
      await waitFor(STAGE_ARTWORK_SETTLE_DURATION_MS);
      return;
    }

    const cells = stage.solutionPath.map((cell, pathIndex) => ({
      cell,
      pathIndex,
      position: this.boardScene.cellClientPosition(cell),
    })).filter((entry): entry is typeof entry & { position: ClientPoint } => (
      entry.position !== undefined
    ));
    if (cells.length === 0) {
      if (
        artworkRun?.paletteCellIndex !== undefined
        && artworkPaletteStageIndex(artworkRun.levelId) === artworkRun.index
      ) {
        await this.playArtworkPaletteDiscoveryFlight(artworkRun, true);
      }
      completeStage();
      return;
    }

    const distinctCoordinates = (values: number[]): number[] => Array.from(new Set(
      values.map((value) => Math.round(value * 10) / 10),
    )).sort((left, right) => left - right);
    const smallestGap = (values: number[], fallback: number): number => {
      let gap = Number.POSITIVE_INFINITY;
      for (let index = 1; index < values.length; index += 1) {
        const candidate = values[index] - values[index - 1];
        if (candidate > 1) gap = Math.min(gap, candidate);
      }
      return Number.isFinite(gap) ? gap : fallback;
    };
    const hostBounds = this.gameHost.getBoundingClientRect();
    const xCoordinates = distinctCoordinates(cells.map(({ position }) => position.x));
    const yCoordinates = distinctCoordinates(cells.map(({ position }) => position.y));
    const xGap = smallestGap(xCoordinates, hostBounds.width / Math.max(1, stage.columns));
    const yGap = smallestGap(yCoordinates, hostBounds.height / Math.max(1, stage.rows));
    const cellGap = Math.min(xGap, yGap);
    // The revealed backs use the full grid cell, with a sub-pixel overlap to
    // prevent hairline seams while preserving one continuous image crop.
    const imageCellWidth = Math.max(18, xGap + .8);
    const imageCellHeight = Math.max(18, yGap + .8);
    const left = Math.min(...cells.map(({ position }) => position.x)) - imageCellWidth * 0.5;
    const top = Math.min(...cells.map(({ position }) => position.y)) - imageCellHeight * 0.5;
    const right = Math.max(...cells.map(({ position }) => position.x)) + imageCellWidth * 0.5;
    const bottom = Math.max(...cells.map(({ position }) => position.y)) + imageCellHeight * 0.5;
    const region = artworkStageRegion(run.stages.length, run.index);
    const overlayWidth = right - left;
    const overlayHeight = bottom - top;
    const levelFourBoardScale = isPuzzle2LevelFourShrinkTransition
      ? Math.max(.62, Math.min(.76, 238 / Math.max(overlayWidth, overlayHeight)))
      : 1;
    const circleSize = Math.max(18, Math.min(
      58,
      cellGap * .68,
      imageCellWidth - 4,
      imageCellHeight - 4,
    ));
    const diagonalSpan = Math.max(1, stage.columns + stage.rows - 2);
    const waveStep = STAGE_ARTWORK_WAVE_DURATION_MS / diagonalSpan;
    let maximumFlipDelay = 0;
    const overlay = document.createElement('div');
    overlay.className = 'artwork-stage-image-flight';
    if (isPuzzle2LevelFourShrinkTransition) {
      overlay.classList.add('artwork-stage-image-flight--puzzle2-shrink-reveal');
    } else if (isPuzzle2RippleTransition) {
      overlay.classList.add('artwork-stage-image-flight--puzzle2-ripple');
    } else if (isPuzzle2FocusTransition) {
      overlay.classList.add('artwork-stage-image-flight--puzzle2-focus');
    } else if (isPuzzle2MosaicTransition) {
      overlay.classList.add('artwork-stage-image-flight--puzzle2-mosaic-stagger');
    }
    overlay.setAttribute('aria-hidden', 'true');
    overlay.dataset.stageIndex = String(run.index);
    overlay.dataset.stageRegion = `${region.column},${region.row}/${region.columns}x${region.rows}`;
    overlay.style.left = `${left}px`;
    overlay.style.top = `${top}px`;
    overlay.style.width = `${overlayWidth}px`;
    overlay.style.height = `${overlayHeight}px`;
    overlay.style.setProperty('--puzzle2-stage-board-scale', String(levelFourBoardScale));
    overlay.style.setProperty(
      '--puzzle2-stage-board-shrink-duration',
      `${PUZZLE2_LEVEL_FOUR_BOARD_SHRINK_DURATION_MS}ms`,
    );
    overlay.style.setProperty('--stage-tile-flip-duration', `${STAGE_ARTWORK_FORM_DURATION_MS}ms`);
    overlay.style.setProperty(
      '--puzzle2-stage-ripple-duration',
      `${PUZZLE2_STAGE_RIPPLE_REVEAL_DURATION_MS}ms`,
    );
    overlay.style.setProperty(
      '--puzzle2-stage-focus-duration',
      `${PUZZLE2_STAGE_FOCUS_REVEAL_DURATION_MS}ms`,
    );

    if (isPuzzle2RippleTransition) {
      const image = document.createElement('span');
      image.className = 'artwork-stage-ripple-image';
      image.style.backgroundImage = `url("${imagePath}")`;
      image.style.backgroundSize = `${overlayWidth * region.columns}px ${overlayHeight * region.rows}px`;
      image.style.backgroundPosition = `${-region.column * overlayWidth}px ${-region.row * overlayHeight}px`;
      overlay.append(image);
    } else {
      cells.forEach(({ cell, pathIndex, position }) => {
        const tile = document.createElement('span');
        const inner = document.createElement('span');
        const front = document.createElement('span');
        const back = document.createElement('span');
        const picture = isPuzzle2MosaicTransition ? document.createElement('span') : undefined;
        const number = document.createElement('b');
        const tileLeft = position.x - left - imageCellWidth * .5;
        const tileTop = position.y - top - imageCellHeight * .5;
        const flipDelay = Math.round((cell.x + cell.y) * waveStep + cell.y * 2);
        const tileColor = puzzleRun
          ? puzzleArtworkColorForStageCell(
              puzzleRun.gameplayMode,
              puzzleRun.levelId as PuzzleArtworkLevelId,
              run.index,
              cell,
              stage.columns,
              stage.rows,
            )
          : artworkColorForStageCell(
              artworkLevelId,
              run.index,
              cell,
              stage.columns,
              stage.rows,
            );
        maximumFlipDelay = Math.max(maximumFlipDelay, flipDelay);
        tile.className = 'artwork-stage-reveal-tile';
        inner.className = 'artwork-stage-reveal-tile__inner';
        front.className = 'artwork-stage-reveal-tile__face artwork-stage-reveal-tile__front';
        back.className = 'artwork-stage-reveal-tile__face artwork-stage-reveal-tile__back';
        tile.style.left = `${tileLeft}px`;
        tile.style.top = `${tileTop}px`;
        tile.style.width = `${imageCellWidth}px`;
        tile.style.height = `${imageCellHeight}px`;
        tile.style.setProperty('--stage-tile-delay', `${flipDelay}ms`);
        tile.style.setProperty('--stage-tile-expand-delay', `${flipDelay + 175}ms`);
        tile.style.setProperty(
          '--puzzle2-stage-mosaic-image-delay',
          `${flipDelay + PUZZLE2_STAGE_MOSAIC_IMAGE_DELAY_MS}ms`,
        );
        tile.style.setProperty(
          '--puzzle2-stage-mosaic-image-duration',
          `${PUZZLE2_STAGE_MOSAIC_IMAGE_DURATION_MS}ms`,
        );
        tile.style.setProperty('--stage-circle-inset-x', `${(imageCellWidth - circleSize) * .5}px`);
        tile.style.setProperty('--stage-circle-inset-y', `${(imageCellHeight - circleSize) * .5}px`);
        tile.style.setProperty('--stage-tile-number-size', `${Math.max(10, circleSize * .38)}px`);
        tile.dataset.stageCell = `${cell.x},${cell.y}`;
        front.style.backgroundColor = levelThreeArtworkCssColor(tileColor);
        number.textContent = String(numberOffset + pathIndex + 1);
        front.append(number);
        const imageSize = `${overlayWidth * region.columns}px ${overlayHeight * region.rows}px`;
        const imagePosition = `${-(region.column * overlayWidth + tileLeft)}px ${-(region.row * overlayHeight + tileTop)}px`;
        if (picture) {
          picture.className = 'artwork-stage-reveal-tile__picture';
          picture.style.backgroundImage = `url("${imagePath}")`;
          picture.style.backgroundSize = imageSize;
          picture.style.backgroundPosition = imagePosition;
          back.style.backgroundColor = levelThreeArtworkCssColor(tileColor);
          back.append(picture);
        } else {
          back.style.backgroundImage = `url("${imagePath}")`;
          back.style.backgroundSize = imageSize;
          back.style.backgroundPosition = imagePosition;
        }
        inner.append(front, back);
        tile.append(inner);
        overlay.append(tile);
      });
    }

    document.body.append(overlay);
    try {
      if (isPuzzle2LevelFourShrinkTransition) {
        // The DOM copy owns the shrink-and-reveal handoff. Keeping Phaser
        // masked avoids a second, hidden canvas transform and removes the
        // one-frame hitch while the standard top-left tile wave plays.
        this.gameHost.classList.add(PUZZLE2_LEVEL_FOUR_BOARD_MASK_CLASS);
        void overlay.offsetWidth;
        overlay.classList.add('is-shrinking');
      }
      this.gameHost.classList.add('is-stage-artwork-revealing');
      void overlay.offsetWidth;
      overlay.classList.add('is-forming');
      const companionFlight = (
        artworkRun?.paletteCellIndex !== undefined
        && artworkPaletteStageIndex(artworkRun.levelId) === artworkRun.index
      )
        ? this.playArtworkPaletteDiscoveryFlight(artworkRun, false)
        : Promise.resolve();

      const formationDuration = isPuzzle2RippleTransition
        ? PUZZLE2_STAGE_RIPPLE_REVEAL_DURATION_MS
        : maximumFlipDelay + (
            isPuzzle2MosaicTransition
              ? PUZZLE2_STAGE_MOSAIC_IMAGE_DELAY_MS + PUZZLE2_STAGE_MOSAIC_IMAGE_DURATION_MS
              : isPuzzle2FocusTransition
                ? PUZZLE2_STAGE_FOCUS_REVEAL_DURATION_MS
                : STAGE_ARTWORK_FORM_DURATION_MS
          );

      await Promise.all([waitFor(formationDuration), companionFlight]);
      if (isPuzzle2LevelFourShrinkTransition) {
        // Commit the fully revealed final tile before collection starts.
        await nextFrame();
      }
      this.gameHost.classList.remove('is-stage-artwork-revealing');
      this.gameHost.classList.add('is-stage-artwork-collecting');
      await waitFor(STAGE_ARTWORK_HOLD_DURATION_MS);
      const targetElement = puzzleRun
        ? this.puzzleProgressFramePieces[run.index] ?? this.puzzleProgressFrame
        : !artworkRun!.paletteProgressRevealed
          ? this.levelProgressFill
          : this.levelThreeArtworkPaletteProgress.querySelector<HTMLElement>(
              '.level-three-artwork-palette-progress-icon',
            ) ?? this.levelThreeArtworkPaletteProgress;
      const target = targetElement.getBoundingClientRect();
      if (artworkRun) {
        await this.playStageArtworkImageFlight(
          overlay,
          target,
          artworkRun,
        );
      } else {
        await this.playStageArtworkImageFlight(overlay, target);
      }
      completeStage();
      await waitFor(STAGE_ARTWORK_SETTLE_DURATION_MS);
    } finally {
      overlay.remove();
      this.gameHost.classList.remove(
        'is-stage-artwork-revealing',
        'is-stage-artwork-collecting',
      );
    }
  }

  private resetArtworkCompletionReveal(): void {
    const reveal = this.levelOnePaintingReveal;
    reveal.hidden = true;
    reveal.classList.remove(...ARTWORK_COMPLETION_REVEAL_CLASSES);
    this.artworkCompletionStats.hidden = true;
    this.artworkCompletionStats.classList.remove('has-puzzle2-stage-chest');
    this.artworkCompletionErrorsRow.hidden = false;
    this.artworkCompletionLevelRow.hidden = false;
    this.puzzle2StageChestProgress.hidden = true;
    this.puzzle2StageChestProgress.classList.remove('is-unlocked');
    this.artworkCompletionCoinReward.hidden = true;
    this.artworkCompletionContinueButton.disabled = false;
    this.artworkMosaicGrid.classList.remove('is-two-halves', 'is-three-thirds');
    this.artworkMosaicGrid.replaceChildren();
    this.artworkStageClusters.replaceChildren();
    this.puzzleCompletionArtwork.setAttribute('hidden', '');
  }

  private nextNormalLevelButtonLabel(): string {
    const levels = this.normalLevelOptions();
    if (levels.length === 0) return 'Next Level';
    const currentLevelId = this.currentLevel?.levelId ?? this.selectedNormalLevelId();
    const currentIndex = levels.findIndex((level) => level.levelId === currentLevelId);
    const nextLevel = levels[(Math.max(0, currentIndex) + 1) % levels.length];
    const label = this.settings.gameplayMode === 'drawing'
      ? drawingLevelLabel(nextLevel.levelId)
      : String(nextLevel.levelId);
    return `Level ${label}`;
  }

  private configureArtworkCompletionStats(
    levelLabel?: string,
    puzzle2ChestLevelId?: number,
  ): void {
    const showPuzzle2Chest = puzzle2ChestLevelId !== undefined;
    const visible = levelLabel !== undefined || showPuzzle2Chest;
    this.levelOnePaintingReveal.classList.toggle('has-completion-stats', visible);
    this.artworkCompletionStats.hidden = !visible;
    this.artworkCompletionStats.classList.toggle(
      'has-puzzle2-stage-chest',
      showPuzzle2Chest,
    );
    this.artworkCompletionErrorsRow.hidden = showPuzzle2Chest;
    this.artworkCompletionLevelRow.hidden = showPuzzle2Chest;
    this.puzzle2StageChestProgress.hidden = !showPuzzle2Chest;
    if (!visible) return;
    const completedAt = this.currentRunCompletedAt ?? performance.now();
    this.artworkCompletionTime.textContent = formatCompletionDuration(
      completedAt - this.currentRunStartedAt,
    );
    if (showPuzzle2Chest) {
      const progress = puzzle2StageChestProgressForLevel(puzzle2ChestLevelId);
      this.puzzle2StageChestCount.textContent = `${progress.completed} / ${progress.target}`;
      this.puzzle2StageChestHint.textContent = progress.unlocked
        ? '阶段宝箱奖励已解锁'
        : `再玩 ${progress.remaining} 关可获得宝箱奖励`;
      this.puzzle2StageChestTrack.setAttribute('aria-valuemax', String(progress.target));
      this.puzzle2StageChestTrack.setAttribute('aria-valuenow', String(progress.completed));
      this.puzzle2StageChestTrack.setAttribute(
        'aria-valuetext',
        progress.unlocked
          ? '阶段宝箱奖励已解锁'
          : `还差 ${progress.remaining} 关获得阶段宝箱奖励`,
      );
      this.puzzle2StageChestProgress.classList.toggle('is-unlocked', progress.unlocked);
      this.puzzle2StageChestSteps.forEach((step, index) => {
        step.classList.toggle('is-complete', index < progress.completed);
      });
      return;
    }
    this.artworkCompletionErrors.textContent = String(this.currentRunErrorCount);
    if (levelLabel !== undefined) this.artworkCompletionLevel.textContent = levelLabel;
  }

  private async hideArtworkCompletionReveal(): Promise<void> {
    const reveal = this.levelOnePaintingReveal;
    if (reveal.hidden) return;
    reveal.classList.add('is-leaving');
    await waitFor(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 140);
    this.resetArtworkCompletionReveal();
  }

  private async continueAfterArtworkCompletion(): Promise<void> {
    if (this.resultActionBusy || this.levelOnePaintingReveal.hidden) return;
    this.resultActionBusy = true;
    this.artworkCompletionContinueButton.disabled = true;
    try {
      await this.startNextNormalLevel();
    } finally {
      this.resultActionBusy = false;
      this.artworkCompletionContinueButton.disabled = false;
    }
  }

  private async showArtworkPaintingReveal(run: ArtworkStageRun): Promise<boolean> {
    const imagePath = artworkImagePath(run.levelId);
    if (!imagePath) return false;
    const reveal = this.levelOnePaintingReveal;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.resetArtworkCompletionReveal();
    this.artworkCompletionContinueButton.disabled = true;
    this.artworkCompletionContinueButton.textContent = this.nextNormalLevelButtonLabel();
    this.setCoinRewardChip(this.artworkCompletionCoinReward, this.currentLevelCoinReward);
    this.configureArtworkCompletionStats(
      run.levelId === LEVEL_ONE_ONE_LEVEL_ID
        ? undefined
        : `Level ${drawingLevelLabel(run.levelId)}`,
    );
    this.artworkPaintingRevealTitle.textContent = 'Well done!';
    this.puzzleCompletionArtwork.setAttribute('hidden', '');
    this.artworkPaintingRevealBase.src = imagePath;
    this.artworkPaintingRevealColorImage.src = imagePath;
    reveal.classList.add('is-square-artwork');
    reveal.hidden = false;
    void reveal.offsetWidth;
    reveal.classList.add('is-active', 'is-artwork-direct-reveal');
    if (reduceMotion) {
      reveal.classList.add(
        'is-artwork-revealing',
        'is-reward-ready',
        'is-finished',
      );
      await this.collectCoinReward(
        this.artworkCompletionCoinReward,
        this.currentLevelCoinReward,
      );
    } else {
      await waitFor(RESULT_REVEAL_LEAD_IN_DURATION_MS);
      reveal.classList.add('is-artwork-revealing');
      await waitFor(ARTWORK_RESULT_REVEAL_DURATION_MS);
      reveal.classList.add('is-finished');
      await waitFor(RESULT_TITLE_HOLD_DURATION_MS);
      reveal.classList.add('is-reward-ready');
      await nextFrame();
      await this.collectCoinReward(
        this.artworkCompletionCoinReward,
        this.currentLevelCoinReward,
      );
      await waitFor(RESULT_REWARD_SETTLE_DURATION_MS);
    }
    this.resultContext = 'normal';
    this.resultActionBusy = false;
    this.artworkCompletionContinueButton.disabled = false;
    this.artworkCompletionContinueButton.focus({ preventScroll: true });
    return true;
  }

  private async showPuzzlePaintingReveal(run: PuzzleStageRun): Promise<boolean> {
    if (!isPuzzleArtworkLevelId(run.levelId)) return false;
    const imagePath = puzzleArtworkImagePathForMode(run.gameplayMode, run.levelId);
    const reveal = this.levelOnePaintingReveal;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.resetArtworkCompletionReveal();
    this.artworkCompletionContinueButton.disabled = true;
    this.artworkCompletionContinueButton.textContent = this.nextNormalLevelButtonLabel();
    this.setCoinRewardChip(this.artworkCompletionCoinReward, this.currentLevelCoinReward);
    this.configureArtworkCompletionStats(`Level ${run.levelId}`);
    this.artworkPaintingRevealTitle.textContent = 'Well done!';
    this.puzzleCompletionImages.forEach((image) => image.setAttribute('href', imagePath));
    this.puzzleCompletionArtwork.removeAttribute('hidden');
    reveal.classList.add('is-square-artwork');
    reveal.hidden = false;
    void reveal.offsetWidth;
    reveal.classList.add('is-active', 'is-puzzle-artwork-reveal');

    if (reduceMotion) {
      reveal.classList.add(
        'is-puzzle-assembling',
        'is-artwork-revealing',
        'is-reward-ready',
        'is-finished',
      );
      await this.collectCoinReward(
        this.artworkCompletionCoinReward,
        this.currentLevelCoinReward,
      );
    } else {
      await waitFor(RESULT_REVEAL_LEAD_IN_DURATION_MS);
      reveal.classList.add('is-puzzle-assembling');
      await waitFor(PUZZLE_RESULT_ASSEMBLY_DURATION_MS);
      reveal.classList.add('is-artwork-revealing');
      await waitFor(PUZZLE_RESULT_REVEAL_DURATION_MS);
      reveal.classList.add('is-finished');
      await waitFor(RESULT_TITLE_HOLD_DURATION_MS);
      reveal.classList.add('is-reward-ready');
      await nextFrame();
      await this.collectCoinReward(
        this.artworkCompletionCoinReward,
        this.currentLevelCoinReward,
      );
      await waitFor(RESULT_REWARD_SETTLE_DURATION_MS);
    }
    this.resultContext = 'normal';
    this.resultActionBusy = false;
    this.artworkCompletionContinueButton.disabled = false;
    this.artworkCompletionContinueButton.focus({ preventScroll: true });
    return true;
  }

  private async playPuzzle3FinalArtworkHandoff(
    imagePath: string,
    source: DOMRect,
    target: DOMRect,
  ): Promise<boolean> {
    if (
      source.width <= 0
      || source.height <= 0
      || target.width <= 0
      || target.height <= 0
    ) return false;

    const artwork = document.createElement('img');
    artwork.className = 'puzzle3-final-artwork-handoff';
    artwork.src = imagePath;
    artwork.alt = '';
    artwork.decoding = 'async';
    artwork.draggable = false;
    artwork.setAttribute('aria-hidden', 'true');
    artwork.style.left = `${source.left}px`;
    artwork.style.top = `${source.top}px`;
    artwork.style.width = `${source.width}px`;
    artwork.style.height = `${source.height}px`;
    document.body.append(artwork);

    try {
      const deltaX = target.left + target.width * .5 - (source.left + source.width * .5);
      const deltaY = target.top + target.height * .5 - (source.top + source.height * .5);
      const targetScale = Math.max(.01, Math.min(
        target.width / source.width,
        target.height / source.height,
      ));
      const landingTransform = `translate3d(${deltaX}px, ${deltaY}px, 0) scale(${targetScale})`;
      const animation = artwork.animate([
        {
          opacity: 1,
          transform: 'translate3d(0, 0, 0) scale(1)',
          filter: 'saturate(1) drop-shadow(0 3px 5px rgba(48, 57, 65, .2))',
        },
        {
          offset: .2,
          opacity: 1,
          transform: 'translate3d(0, -8px, 0) scale(1.08)',
          filter: 'saturate(1.03) drop-shadow(0 9px 13px rgba(48, 57, 65, .24))',
        },
        {
          offset: .78,
          opacity: 1,
          transform: `translate3d(${deltaX * .82}px, ${deltaY * .82 - 5}px, 0) scale(${1 + (targetScale - 1) * .82})`,
          filter: 'saturate(1.02) drop-shadow(0 7px 10px rgba(48, 57, 65, .2))',
        },
        {
          opacity: 0,
          transform: landingTransform,
          filter: 'saturate(1) drop-shadow(0 2px 3px rgba(48, 57, 65, .12))',
        },
      ], {
        duration: PUZZLE3_FINAL_HANDOFF_FLIGHT_MS,
        easing: 'cubic-bezier(.22,.72,.2,1)',
        fill: 'forwards',
      });
      const finished = animation.finished.catch(() => undefined);
      await waitFor(PUZZLE3_FINAL_HANDOFF_BOARD_DELAY_MS);
      this.levelOnePaintingReveal.classList.add('is-artwork-revealing');
      await finished;
      animation.cancel();
      return true;
    } catch {
      return false;
    } finally {
      artwork.remove();
    }
  }

  private async playPuzzle3LevelCompletionCelebration(): Promise<void> {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const playScreenBounds = this.playScreen.getBoundingClientRect();
    const playScreenWidth = Math.max(1, this.playScreen.clientWidth);
    const playScreenHeight = Math.max(1, this.playScreen.clientHeight);
    const scaleX = playScreenBounds.width > 0 ? playScreenBounds.width / playScreenWidth : 1;
    const scaleY = playScreenBounds.height > 0 ? playScreenBounds.height / playScreenHeight : 1;
    const boardBounds = this.gameHost.getBoundingClientRect();
    const boardCenterX = boardBounds.width > 0
      ? (boardBounds.left + boardBounds.width * .5 - playScreenBounds.left) / scaleX
      : playScreenWidth * .5;
    const boardCenterY = boardBounds.height > 0
      ? (boardBounds.top + boardBounds.height * .5 - playScreenBounds.top) / scaleY
      : playScreenHeight * .52;
    const root = document.createElement('div');
    root.className = 'puzzle3-level-completion-celebration';
    root.setAttribute('aria-hidden', 'true');
    root.style.left = `${playScreenBounds.left}px`;
    root.style.top = `${playScreenBounds.top}px`;
    root.style.width = `${playScreenWidth}px`;
    root.style.height = `${playScreenHeight}px`;
    root.style.transform = `scale(${scaleX}, ${scaleY})`;
    root.style.transformOrigin = 'top left';
    root.style.setProperty('--puzzle3-celebration-x', `${boardCenterX}px`);
    root.style.setProperty('--puzzle3-celebration-y', `${boardCenterY}px`);

    const emoji = document.createElement('span');
    emoji.className = 'puzzle3-level-completion-emoji';
    emoji.textContent = '🥳';
    root.append(emoji);

    if (!reduceMotion) {
      const flowerGlyphs = ['✿', '❀', '✾'];
      const flowerColors = ['#e98ca8', '#eeb45f', '#b79ed9', '#df93ba', '#9fc8ae'];
      const flowersPerSide = 8;
      for (let index = 0; index < flowersPerSide * 2; index += 1) {
        const flower = document.createElement('i');
        const fromLeft = index < flowersPerSide;
        const sideIndex = index % flowersPerSide;
        const direction = fromLeft ? 1 : -1;
        const delay = sideIndex % 4 * 42 + (fromLeft ? 0 : 24);
        const duration = 940 + sideIndex % 3 * 90;
        const midX = direction * (30 + sideIndex % 3 * 12);
        const midY = 34 + sideIndex % 4 * 9;
        const endX = direction * (66 + sideIndex % 4 * 13);
        const endY = 112 + sideIndex % 3 * 22;
        const spinDirection = sideIndex % 2 === 0 ? 1 : -1;
        flower.className = fromLeft
          ? 'puzzle3-level-completion-flower is-left'
          : 'puzzle3-level-completion-flower is-right';
        flower.textContent = flowerGlyphs[(sideIndex + (fromLeft ? 0 : 1)) % flowerGlyphs.length];
        flower.style.top = `${17 + (sideIndex * 19 + (fromLeft ? 0 : 8)) % 58}%`;
        flower.style.color = flowerColors[(index + sideIndex) % flowerColors.length];
        flower.style.fontSize = `${14 + sideIndex % 4 * 3}px`;
        flower.style.animationDelay = `${delay}ms`;
        flower.style.animationDuration = `${duration}ms`;
        flower.style.setProperty('--puzzle3-flower-mid-x', `${midX}px`);
        flower.style.setProperty('--puzzle3-flower-mid-y', `${midY}px`);
        flower.style.setProperty('--puzzle3-flower-end-x', `${endX}px`);
        flower.style.setProperty('--puzzle3-flower-end-y', `${endY}px`);
        flower.style.setProperty('--puzzle3-flower-start-rotation', `${spinDirection * (12 + sideIndex * 3)}deg`);
        flower.style.setProperty('--puzzle3-flower-mid-rotation', `${spinDirection * (82 + sideIndex * 17)}deg`);
        flower.style.setProperty('--puzzle3-flower-end-rotation', `${spinDirection * (190 + sideIndex * 29)}deg`);
        root.append(flower);
      }
    } else {
      root.classList.add('is-reduced-motion');
    }

    document.body.append(root);
    try {
      await nextFrame();
      root.classList.add('is-playing');
      await waitFor(reduceMotion ? 380 : PUZZLE3_LEVEL_COMPLETION_CELEBRATION_MS);
    } finally {
      root.remove();
    }
  }

  private async showPuzzle2PaintingReveal(run: PuzzleStageRun): Promise<boolean> {
    if (
      puzzleGameplayDefinition(run.gameplayMode)?.completionPresentation !== 'fast-artwork-card'
      || !isPuzzleArtworkLevelId(run.levelId)
    ) return false;
    const imagePath = puzzleArtworkImagePathForMode(run.gameplayMode, run.levelId);
    const reveal = this.levelOnePaintingReveal;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const usesPuzzle3FinalArtworkHandoff = (
      run.gameplayMode === 'puzzle3'
      && run.levelId === PUZZLE3_FINAL_LEVEL_ID
    );
    if (usesPuzzle3FinalArtworkHandoff && !reduceMotion) {
      await waitFor(PUZZLE3_FINAL_HANDOFF_DELAY_MS);
    }
    const handoffSource = usesPuzzle3FinalArtworkHandoff
      ? this.puzzleProgressFrameCanvas.getBoundingClientRect()
      : undefined;
    this.resetArtworkCompletionReveal();
    this.artworkCompletionContinueButton.disabled = true;
    this.artworkCompletionContinueButton.textContent = this.nextNormalLevelButtonLabel();
    this.setCoinRewardChip(this.artworkCompletionCoinReward, this.currentLevelCoinReward);
    this.configureArtworkCompletionStats(undefined, run.levelId);
    this.artworkPaintingRevealTitle.textContent = 'Well done!';
    this.puzzleCompletionImages.forEach((image) => image.setAttribute('href', imagePath));
    this.puzzleCompletionArtwork.removeAttribute('hidden');
    reveal.classList.add('is-square-artwork');
    reveal.hidden = false;
    reveal.classList.add(
      'is-puzzle-artwork-reveal',
      'is-puzzle2-fast-reveal',
    );
    reveal.classList.toggle('is-puzzle3-final-handoff', usesPuzzle3FinalArtworkHandoff);
    void reveal.offsetWidth;
    reveal.classList.add('is-active');
    this.gameHost.classList.remove(PUZZLE2_LEVEL_FOUR_BOARD_MASK_CLASS);

    if (reduceMotion) {
      reveal.classList.add(
        'is-artwork-revealing',
        'is-finished',
        'is-reward-ready',
      );
      await this.collectCoinReward(
        this.artworkCompletionCoinReward,
        this.currentLevelCoinReward,
      );
    } else if (usesPuzzle3FinalArtworkHandoff && handoffSource) {
      await nextFrame();
      const handedOff = await this.playPuzzle3FinalArtworkHandoff(
        imagePath,
        handoffSource,
        this.artworkPaintingRevealCanvas.getBoundingClientRect(),
      );
      if (!handedOff) {
        reveal.classList.add('is-artwork-revealing');
        await waitFor(PUZZLE2_RESULT_CARD_ENTER_DURATION_MS);
      } else {
        await waitFor(Math.max(
          0,
          PUZZLE2_RESULT_CARD_ENTER_DURATION_MS
            - (PUZZLE3_FINAL_HANDOFF_FLIGHT_MS - PUZZLE3_FINAL_HANDOFF_BOARD_DELAY_MS),
        ));
      }
      reveal.classList.add('is-puzzle2-shining');
      await waitFor(PUZZLE2_RESULT_ARTWORK_HOLD_DURATION_MS);
      reveal.classList.add('is-finished', 'is-reward-ready');
      await nextFrame();
      await this.collectCoinReward(
        this.artworkCompletionCoinReward,
        this.currentLevelCoinReward,
      );
      await waitFor(PUZZLE2_RESULT_REWARD_SETTLE_DURATION_MS);
    } else {
      await waitFor(PUZZLE2_RESULT_TRANSITION_DURATION_MS);
      await nextFrame();
      reveal.classList.add('is-artwork-revealing');
      await waitFor(PUZZLE2_RESULT_CARD_ENTER_DURATION_MS);
      reveal.classList.add('is-puzzle2-shining');
      await waitFor(PUZZLE2_RESULT_ARTWORK_HOLD_DURATION_MS);
      reveal.classList.add('is-finished', 'is-reward-ready');
      await nextFrame();
      await this.collectCoinReward(
        this.artworkCompletionCoinReward,
        this.currentLevelCoinReward,
      );
      await waitFor(PUZZLE2_RESULT_REWARD_SETTLE_DURATION_MS);
    }
    this.resultContext = 'normal';
    this.resultActionBusy = false;
    this.artworkCompletionContinueButton.disabled = false;
    this.artworkCompletionContinueButton.focus({ preventScroll: true });
    return true;
  }

  private showCollectionResult(): void {
    const total = this.collectionLevelCount();
    const hasNext = this.currentCollectionIndex + 1 < total;
    this.resultContext = 'collection';
    this.resultTitle.textContent = `图片 ${this.currentCollectionIndex + 1} 已收集`;
    this.resultMessage.textContent = hasNext
      ? `图片已放入路线节点，关卡 ${this.currentCollectionIndex + 2} 已解锁。`
      : '最后一张图片已放入路线节点，整条收集路线已经完成。';
    this.resultReward.hidden = true;
    this.restartButton.textContent = '重新挑战';
    this.nextButton.hidden = !hasNext;
    this.nextButton.textContent = '下一关';
    this.resultLobbyButton.textContent = '返回收集路线';
    this.resultActions.classList.toggle('is-single', !hasNext);
    this.setResultActionsDisabled(false);
    this.resultOverlay.hidden = false;
  }

  private showDailyChallengeResult(): void {
    const date = parseDailyDateKey(this.dailyChallengeDateKey);
    const nextDate = new Date(
      date?.getFullYear() ?? new Date().getFullYear(),
      date?.getMonth() ?? new Date().getMonth(),
      (date?.getDate() ?? new Date().getDate()) + 1,
      12,
    );
    const flower = dailyFlowerForMonth(date?.getMonth() ?? new Date().getMonth());
    this.resultContext = 'daily';
    this.resultTitle.textContent = `${flower.name}已收集！`;
    this.resultMessage.textContent = date
      ? `${date.getFullYear()} 年 ${date.getMonth() + 1} 月 ${date.getDate()} 日挑战完成，花朵已放进本月花车。`
      : '这一天的挑战完成，花朵已放进本月花车。';
    this.resultReward.hidden = true;
    this.restartButton.textContent = `继续挑战 ${nextDate.getMonth() + 1}月${nextDate.getDate()}日`;
    this.nextButton.hidden = true;
    this.resultLobbyButton.textContent = '返回';
    this.resultActions.classList.add('is-single');
    this.setResultActionsDisabled(false);
    this.resultOverlay.hidden = false;
  }

  private showEndlessStageResult(): void {
    this.resultContext = 'endless-stage';
    this.resultTitle.textContent = `阶段 ${this.stage}`;
    this.resultMessage.textContent = '已完成';
    this.resultReward.textContent = '🍃 +1';
    this.resultReward.hidden = false;
    this.restartButton.textContent = '下一阶段';
    this.nextButton.textContent = '观看视频 · 额外 +1🍃';
    this.nextButton.hidden = false;
    this.resultLobbyButton.textContent = '返回无尽模式';
    this.resultActions.classList.remove('is-single');
    this.setResultActionsDisabled(false);
    this.resultOverlay.hidden = false;
  }

  private setResultActionsDisabled(disabled: boolean): void {
    this.restartButton.disabled = disabled;
    this.nextButton.disabled = disabled;
  }

  private handleResultPrimary(): void {
    if (this.resultActionBusy) return;
    if (this.resultContext === 'endless-stage') {
      void this.advanceEndlessStage(false);
    } else if (this.resultContext === 'life-depleted') {
      this.restartAfterFailure();
    } else if (this.resultContext === 'editor-playtest') {
      this.editorPlaytestErrorCount = 0;
      this.renderLives();
      this.restartCurrent();
    } else if (this.resultContext === 'daily') {
      void this.continueToNextDailyChallenge();
    } else {
      this.lives = 3;
      this.renderLives();
      this.restartCurrent();
    }
  }

  private async continueToNextDailyChallenge(): Promise<void> {
    if (this.resultActionBusy || this.resultContext !== 'daily') return;
    const currentDate = parseDailyDateKey(this.dailyChallengeDateKey) ?? new Date();
    const nextDate = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      currentDate.getDate() + 1,
      12,
    );
    this.resultActionBusy = true;
    this.setResultActionsDisabled(true);
    this.resultOverlay.hidden = true;
    try {
      await this.startDailyChallenge(formatDailyDateKey(nextDate));
    } finally {
      this.resultActionBusy = false;
      this.setResultActionsDisabled(false);
    }
  }

  private handleResultSecondary(): void {
    if (this.resultActionBusy) return;
    if (this.resultContext === 'endless-stage') {
      void this.advanceEndlessStage(true);
    } else if (this.resultContext === 'life-depleted') {
      void this.continueAfterFailureVideo();
    } else if (this.resultContext === 'collection') {
      this.nextCollectionLevel();
    } else if (this.resultContext === 'normal') {
      this.nextLevel();
    }
  }

  private async advancePuzzleStage(): Promise<void> {
    const run = this.puzzleStageRun;
    if (!run || run.transitioning || run.index + 1 >= run.stages.length) return;
    const gameplay = puzzleGameplayDefinition(run.gameplayMode);
    if (!gameplay) return;

    run.transitioning = true;
    run.index += 1;
    run.chargeFillStageIndex = run.index;
    run.chargeFillsInStage = 0;
    const next = run.stages[run.index];
    const definition = gameplay.stageDefinitions(run.levelId)[run.index];
    this.currentLevel = next;
    this.currentProgress = puzzleStageProgressOffset(definition);
    this.currentTotal = gameplay.totalForLevel(run.levelId);
    this.updateGameHeading(next);
    this.renderProgress();
    this.resetPowerUps();
    this.setPowerUpMessage(`正在准备阶段 ${run.index + 1}/${run.stages.length}。`);
    this.renderPowerUps();
    const unmaskLevelFourBoardAfterFirstFrame = (
      run.gameplayMode === 'puzzle2'
      && run.levelId === 4
      && this.gameHost.classList.contains(PUZZLE2_LEVEL_FOUR_BOARD_MASK_CLASS)
    );

    try {
      // Use the same top-left staggered drop as every other puzzle stage.
      // The level-four canvas remains masked for only the first prepared frame,
      // which prevents the completed board from flashing back without skipping
      // any part of the new board's entrance animation.
      this.boardScene.setBoard(this.makeSession(next));
      if (unmaskLevelFourBoardAfterFirstFrame) {
        await nextFrame();
        this.gameHost.classList.remove(PUZZLE2_LEVEL_FOUR_BOARD_MASK_CLASS);
      }
    } finally {
      if (unmaskLevelFourBoardAfterFirstFrame) {
        this.gameHost.classList.remove(PUZZLE2_LEVEL_FOUR_BOARD_MASK_CLASS);
      }
      if (this.puzzleStageRun === run) {
        run.transitioning = false;
        this.setPowerUpMessage();
        this.renderPowerUps();
        this.schedulePowerUpTutorial();
      }
    }
  }

  private async advanceArtworkStage(): Promise<void> {
    const run = this.activeArtworkStageRun();
    if (!run || run.transitioning || run.index + 1 >= run.stages.length) return;

    run.transitioning = true;
    run.index += 1;
    const next = run.stages[run.index];
    this.currentLevel = next;
    this.currentProgress = artworkStageProgressOffset(run.levelId, run.index);
    this.currentTotal = artworkTotal(run.levelId);
    this.updateGameHeading(next);
    this.renderProgress();
    this.resetPowerUps();
    this.setPowerUpMessage(`正在准备阶段 ${run.index + 1}/${run.stages.length}。`);
    this.renderPowerUps();

    try {
      this.boardScene.setBoard(this.makeSession(next));
    } finally {
      if (this.activeArtworkStageRun() === run) {
        run.transitioning = false;
        this.setPowerUpMessage();
        this.renderPowerUps();
      }
    }
  }

  private async handleComplete(): Promise<void> {
    const artworkRun = this.activeArtworkStageRun();
    const puzzleRun = this.puzzleStageRun;
    let artworkStageAnimated = false;
    let puzzleStageAnimated = false;
    if (
      puzzleRun?.gameplayMode === 'puzzle2'
      && puzzleRun.levelId === PUZZLE2_LEVEL_TWELVE_ID
    ) {
      const stageCompletionFinished = await this.playPuzzle2Level12StageCompletion(puzzleRun);
      if (!stageCompletionFinished || this.puzzleStageRun !== puzzleRun) return;
    }
    if (artworkRun) {
      if (artworkRun.revealingArtworkStage) return;
      const levelOneOnePraiseMessage = artworkRun.levelId === LEVEL_ONE_ONE_LEVEL_ID
        ? artworkRun.index === 0
          ? 'Good Job!'
          : artworkRun.index === artworkRun.stages.length - 1
            ? 'Amazing!'
            : undefined
        : undefined;
      artworkRun.revealingArtworkStage = true;
      try {
        if (levelOneOnePraiseMessage) {
          this.boardScene.showStagePraise(levelOneOnePraiseMessage);
        }
        await this.collectStageArtwork(artworkRun);
      } finally {
        artworkRun.revealingArtworkStage = false;
      }
      if (this.activeArtworkStageRun() !== artworkRun) return;
      artworkStageAnimated = true;
    }
    if (
      puzzleRun
      && isPuzzleArtworkLevelId(puzzleRun.levelId)
    ) {
      if (puzzleRun.revealingStage) return;
      puzzleRun.revealingStage = true;
      try {
        const isPuzzle3FinalStage = (
          puzzleRun.gameplayMode === 'puzzle3'
          && puzzleRun.index === puzzleRun.stages.length - 1
        );
        if (isPuzzle3FinalStage) {
          const delayedCelebration = (async (): Promise<void> => {
            await waitFor(PUZZLE3_LEVEL_COMPLETION_CELEBRATION_DELAY_MS);
            if (this.puzzleStageRun !== puzzleRun) return;
            await this.playPuzzle3LevelCompletionCelebration();
          })();
          await Promise.all([
            this.collectStageArtwork(puzzleRun),
            delayedCelebration,
          ]);
        } else {
          await this.collectStageArtwork(puzzleRun);
        }
      } finally {
        puzzleRun.revealingStage = false;
      }
      if (this.puzzleStageRun !== puzzleRun) return;
      puzzleStageAnimated = true;
    }
    if (artworkRun && artworkRun.index + 1 < artworkRun.stages.length) {
      await this.advanceArtworkStage();
      return;
    }
    if (puzzleRun && !puzzleStageAnimated) this.completePuzzleStage(puzzleRun);
    if (puzzleRun && puzzleRun.index + 1 < puzzleRun.stages.length) {
      await this.advancePuzzleStage();
      return;
    }
    if (this.playContext === 'bead') {
      await this.boardScene.showCompletion();
      if (this.playContext !== 'bead' || !this.beadPattern || !this.beadProgress) return;

      const reward = [...this.currentBeadReward];
      const rewardCount = reward.length;
      this.beadJar = [...this.beadJar, ...reward];
      saveBeadJarQueue(this.beadJar);
      this.currentBeadReward = [];
      this.selectNextDrawingLevel();
      this.showScreen('bead');
      this.renderBeadScreen(
        undefined,
        `本关获得 ${rewardCount} 颗拼豆，已收进玻璃瓶。`,
      );
      return;
    }
    if (this.playContext === 'editor-playtest') {
      await this.boardScene.showCompletion();
      if (this.playContext === 'editor-playtest') this.showEditorPlaytestResult();
      return;
    }
    if (this.playContext === 'daily') {
      await this.boardScene.showCompletion();
      if (this.playContext !== 'daily') return;
      const completedDate = parseDailyDateKey(this.dailyChallengeDateKey);
      const wasAlreadyCompleted = this.completedDailyChallenges.has(this.dailyChallengeDateKey);
      const completedBefore = completedDate
        ? this.completedDailyChallengeCountForMonth(completedDate.getFullYear(), completedDate.getMonth())
        : 0;
      this.completedDailyChallenges.add(this.dailyChallengeDateKey);
      saveCompletedDailyChallenges(this.completedDailyChallenges);
      this.renderDailyCalendar();
      this.showDailyChallengeResult();
      if (completedDate && !wasAlreadyCompleted) {
        this.showDailyStageRewardIfUnlocked(
          completedDate.getMonth(),
          completedBefore,
          completedBefore + 1,
          daysInMonth(completedDate.getFullYear(), completedDate.getMonth()),
        );
      }
      return;
    }
    if (this.mode === 'endless') {
      this.lives += 1;
      this.renderLives();
      this.showEndlessStageResult();
      return;
    }

    if (this.playContext === 'collection') {
      await this.boardScene.showCompletion({ revealImage: true });
      this.completeCollectionLevel();
      this.showCollectionResult();
    } else {
      this.currentLevelCoinReward = this.awardCurrentNormalLevelCoins();
      const completedPuzzleRun = this.puzzleStageRun;
      const hasPuzzleArtwork = completedPuzzleRun !== undefined
        && isPuzzleArtworkLevelId(completedPuzzleRun.levelId);
      if (!artworkStageAnimated && !hasPuzzleArtwork) await this.boardScene.showCompletion();
      const completedArtworkRun = this.activeArtworkStageRun();
      if (completedArtworkRun) {
        const showedCompletion = await this.showArtworkPaintingReveal(completedArtworkRun);
        this.unlockCompendiumArtwork(completedArtworkRun.levelId);
        if (showedCompletion) return;
      }
      if (completedPuzzleRun && hasPuzzleArtwork) {
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const completionPresentation = puzzleGameplayDefinition(
          completedPuzzleRun.gameplayMode,
        )?.completionPresentation;
        if (completionPresentation !== 'fast-artwork-card') {
          await waitFor(reduceMotion ? 1 : 260);
        }
        const showedCompletion = completionPresentation === 'fast-artwork-card'
          ? await this.showPuzzle2PaintingReveal(completedPuzzleRun)
          : await this.showPuzzlePaintingReveal(completedPuzzleRun);
        if (showedCompletion) return;
      }
      await this.showNormalResult();
    }
  }

  private async advanceEndlessStage(watchedVideo: boolean): Promise<void> {
    if (this.resultActionBusy || this.resultContext !== 'endless-stage') return;
    this.resultActionBusy = true;
    this.setResultActionsDisabled(true);

    if (watchedVideo) {
      this.lives += 1;
      this.renderLives();
      this.videoViews.push(createVideoView('endless-stage-complete', this.stage));
      this.events.emit('video.rewarded', { placement: 'endless-stage-complete', stage: this.stage });
      saveVideoViews(this.videoViews);
      this.renderVideoStats();
    }

    this.resultOverlay.hidden = true;
    this.stage += 1;
    this.recordEndlessProgress();
    const profile = getEndlessStageSettings(this.stage);
    const next = this.createEndlessLevel(this.stage, profile);
    this.currentLevel = next;
    this.currentProgress = 0;
    this.currentTotal = next.solutionPath.length;
    this.updateGameHeading(next);
    this.renderProgress();
    this.resetPowerUps();
    this.setPowerUpMessage('正在准备下一关。');
    this.renderPowerUps();

    try {
      await this.boardScene.transitionTo(this.makeSession(next, profile));
    } finally {
      this.setPowerUpMessage();
      this.renderPowerUps();
      this.resultActionBusy = false;
      this.setResultActionsDisabled(false);
    }
  }

  private restartAfterFailure(): void {
    this.lives = 3;
    this.renderLives();
    this.restartCurrent();
  }

  private restartFromSettings(): void {
    if (this.settingsContext !== 'play') return;
    this.settingsDialog.close();
    this.setSolutionReveal(false);
    if (this.playContext === 'editor-playtest') {
      this.editorPlaytestErrorCount = 0;
    } else if (this.mode !== 'endless') {
      this.lives = 3;
    }
    this.renderLives();
    this.restartCurrent();
  }

  private async continueAfterFailureVideo(): Promise<void> {
    if (this.resultActionBusy || this.resultContext !== 'life-depleted') return;
    this.resultActionBusy = true;
    this.setResultActionsDisabled(true);
    const source = {
      x: window.innerWidth * .5,
      y: window.innerHeight * .5,
    };
    const placement = this.mode === 'endless' ? 'endless-life-depleted' : 'normal-life-depleted';
    this.videoViews.push(createVideoView(placement, this.mode === 'endless' ? this.stage : undefined));
    this.events.emit('video.rewarded', { placement, stage: this.mode === 'endless' ? this.stage : undefined });
    saveVideoViews(this.videoViews);
    this.renderVideoStats();

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const token = this.lifePresentationToken + 1;
    this.lifePresentationToken = token;
    this.lifeLossSequence = Promise.resolve();
    try {
      if (!reducedMotion) {
        const fade = this.resultOverlay.animate([
          { opacity: 1, transform: 'scale(1)' },
          { opacity: 0, transform: 'scale(.985)' },
        ], {
          duration: LIFE_REVIVE_OVERLAY_FADE_MS,
          easing: 'ease-in',
          fill: 'forwards',
        });
        await fade.finished.catch(() => undefined);
        fade.cancel();
      }
      this.resultOverlay.hidden = true;
      if (!reducedMotion) {
        await waitFor(LIFE_REVIVE_LAUNCH_DELAY_MS);
        await this.playLifeReviveAnimation(source, token);
      }
    } finally {
      this.resultOverlay.hidden = true;
      this.lives = REVIVE_LIFE_COUNT;
      this.renderLives();
      this.boardScene.setPaused(false);
      this.resultActionBusy = false;
      this.setResultActionsDisabled(false);
    }
  }

  private restartCurrent(): void {
    this.resultOverlay.hidden = true;
    this.boardScene.setPaused(false);
    if (this.mode === 'endless') {
      const profile = getEndlessStageSettings(this.stage);
      this.setCurrentBoard(this.createEndlessLevel(this.stage, profile), profile);
    } else if (this.puzzleStageRun) {
      this.setCurrentBoard(this.puzzleStageRun.sourceLevel);
    } else if (this.artworkStageRun) {
      this.setCurrentBoard(this.artworkStageRun.sourceLevel);
    } else if (this.currentLevel) {
      this.setCurrentBoard(
        this.currentLevel,
        this.playContext === 'daily' ? this.dailyChallengeProfile : undefined,
      );
    }
  }

  private nextLevel(): void {
    void this.startNextNormalLevel();
  }

  private async startNextNormalLevel(): Promise<void> {
    const previousSelectedLevelId = this.selectedNormalLevelId();
    this.selectNextNormalLevel();
    const level = this.createNormalLevel();
    if (
      this.settings.gameplayMode === 'drawing'
      && level.levelId === 1
      && level.custom !== true
      && !(await this.confirmLevelOneMission())
    ) {
      this.setSelectedNormalLevelId(previousSelectedLevelId);
      saveSettings(this.settings);
      this.renderDefaultLobbyLevelNumber();
      return;
    }
    await this.hideArtworkCompletionReveal();
    this.resultOverlay.hidden = true;
    this.lives = 3;
    this.renderLives();
    this.setCurrentBoard(level);
  }

  private nextCollectionLevel(): void {
    const nextIndex = this.currentCollectionIndex + 1;
    if (nextIndex >= this.collectionLevelCount()) {
      this.leavePlayScreen();
      return;
    }
    this.resultOverlay.hidden = true;
    this.currentCollectionIndex = nextIndex;
    this.lives = 3;
    this.renderLives();
    this.setCurrentBoard(this.createCollectionLevel(nextIndex));
  }

  private selectNextNormalLevel(): void {
    const levels = this.normalLevelOptions();
    if (levels.length === 0) return;
    const currentId = this.currentLevel?.levelId ?? this.selectedNormalLevelId();
    const index = levels.findIndex((level) => level.levelId === currentId);
    const nextIndex = (Math.max(0, index) + 1) % levels.length;
    this.setSelectedNormalLevelId(levels[nextIndex].levelId);
    saveSettings(this.settings);
    this.renderDefaultLobbyLevelNumber();
  }

  private selectNextDrawingLevel(): void {
    const levels = orderDrawingLevels(this.levels);
    if (levels.length === 0) return;
    const currentId = this.currentLevel?.levelId ?? this.settings.selectedLevelId;
    const index = levels.findIndex((level) => level.levelId === currentId);
    const nextIndex = index < 0 ? 0 : (index + 1) % levels.length;
    this.settings.selectedLevelId = levels[nextIndex].levelId;
    saveSettings(this.settings);
    this.renderDefaultLobbyLevelNumber();
  }

  private backToLobby(): void {
    this.playContext = 'normal';
    this.resultOverlay.hidden = true;
    this.playScreen.classList.remove('is-completion-reward-visible');
    this.cancelPowerUpTutorial();
    this.boardScene.setPaused(true);
    this.showScreen('lobby');
  }

  private leavePlayScreen(): void {
    this.resultOverlay.hidden = true;
    this.playScreen.classList.remove('is-completion-reward-visible');
    this.cancelPowerUpTutorial();
    this.boardScene.setPaused(true);
    if (this.playContext === 'bead') {
      this.currentBeadReward = [];
      this.renderBeadScreen(undefined, '本关未完成，没有消耗拼豆进度。');
      this.showScreen('bead');
      return;
    }
    if (this.playContext === 'editor-playtest') {
      this.showScreen('editor');
      this.editor.resumeFromPlaytest();
      return;
    }
    if (this.playContext === 'collection') {
      this.showScreen('collection');
      this.renderCollectionMap();
      return;
    }
    if (this.playContext === 'daily') {
      this.showScreen('daily');
      this.renderDailyCalendar();
      return;
    }
    if (this.mode === 'endless') {
      this.showScreen('endless');
      this.renderEndlessHub();
      return;
    }
    this.backToLobby();
  }

  private openSettings(context: 'lobby' | 'play'): void {
    this.settingsContext = context;
    if (context === 'play') {
      this.boardScene.setPaused(true);
    }
    this.populateSettingsForm();
    this.renderVideoStats();
    const leaveButton = query<HTMLButtonElement>('#settings-lobby-button');
    leaveButton.hidden = context === 'lobby';
    query<HTMLElement>('#settings-actions').hidden = context === 'lobby';
    leaveButton.textContent = this.mode === 'endless'
      ? '返回无尽模式'
      : this.playContext === 'editor-playtest'
        ? '返回编辑器'
        : this.playContext === 'bead'
          ? '返回拼豆图纸'
          : this.playContext === 'collection'
            ? '返回收集路线'
            : this.playContext === 'daily'
              ? '返回每日挑战'
              : '返回大厅';
    query<HTMLElement>('#settings-solution-row').hidden = context !== 'play';
    query<HTMLElement>('#settings-quick-complete-row').hidden = context !== 'play';
    this.settingsDialog.showModal();
  }

  private openVideoStats(): void {
    this.renderVideoStats();
    this.videoStatsDialog.showModal();
  }

  private resetVideoStats(): void {
    this.videoViews = [];
    saveVideoViews(this.videoViews);
    this.renderVideoStats();
  }

  private clearAllLocalData(): void {
    const confirmed = window.confirm(
      '确定清除全部本地数据吗？\\n\\n关卡进度、拼豆收藏、设置、自制关卡和统计数据都将被永久删除。',
    );
    if (!confirmed) return;
    window.localStorage.clear();
    window.sessionStorage.clear();
    window.location.reload();
  }

  private renderVideoStats(): void {
    const count = this.videoViews.length;
    this.videoStatsCount.textContent = `${count} 次 ›`;
    this.videoStatsTotal.textContent = String(count);
    this.videoStatsEmpty.hidden = count > 0;
    this.videoStatsList.hidden = count === 0;

    const items = groupVideoViews(this.videoViews).map((group) => {
      const item = document.createElement('li');
      const placement = document.createElement('b');
      placement.textContent = videoPlacementLabel(group.placement);
      const placementCount = document.createElement('strong');
      placementCount.textContent = `${group.count} 次`;
      item.append(placement, placementCount);
      return item;
    });
    this.videoStatsList.replaceChildren(...items);
  }

  private populateSettingsForm(): void {
    const selectedLevelId = this.selectedNormalLevelId();
    const selectedLabel = this.settings.gameplayMode === 'drawing'
      ? drawingLevelLabel(selectedLevelId)
      : String(selectedLevelId);
    this.settingsSelectedLevel.textContent = `关卡 ${selectedLabel} ›`;
    this.setGameplayModeControl(this.settings.gameplayMode);
    this.setInputModeControl(this.settings.inputMode);
    query<HTMLInputElement>('#settings-next').checked = this.settings.showNextNumber;
    query<HTMLInputElement>('#settings-difficulty-score').checked = this.settings.showDifficultyScore;
    query<HTMLInputElement>('#settings-sound').checked = this.settings.soundEnabled;
    this.setUiThemeControl(this.settings.uiTheme);
    this.solutionToggle.checked = this.solutionRevealed;
    this.setTouchPreviewSizeControl(this.settings.touchPreviewSize);
    query<HTMLInputElement>('#settings-touch-preview-follow').checked = this.settings.touchPreviewFollowsPointer;
    this.refreshSettingsControls();
  }

  private refreshLevelOptions(): void {
    const levels = this.normalLevelOptions();
    const selectedLevelId = this.selectedNormalLevelId();
    const options = levels.map((level) => {
      const option = document.createElement('button');
      const selected = level.levelId === selectedLevelId;
      const levelNumber = this.settings.gameplayMode === 'drawing'
        ? drawingLevelLabel(level.levelId)
        : String(level.levelId);
      option.type = 'button';
      option.className = 'level-picker-option';
      option.dataset.levelId = String(level.levelId);
      option.setAttribute('role', 'listitem');
      option.classList.toggle('is-selected', selected);
      if (selected) option.setAttribute('aria-current', 'true');
      const puzzleGameplay = puzzleGameplayDefinition(this.settings.gameplayMode);
      const label = puzzleGameplay
        ? puzzleGameplay.label
        : level.custom
          ? '自制关卡'
          : '关卡';
      option.innerHTML = `<strong>${levelNumber}</strong><small>${label}</small>`;
      option.addEventListener('click', () => void this.selectLevelFromPicker(level.levelId));
      return option;
    });
    this.levelPickerGrid.replaceChildren(...options);
    const selectedLabel = this.settings.gameplayMode === 'drawing'
      ? drawingLevelLabel(selectedLevelId)
      : String(selectedLevelId);
    this.settingsSelectedLevel.textContent = `关卡 ${selectedLabel} ›`;
    this.renderDefaultLobbyLevelNumber();
  }

  private renderDefaultLobbyLevelNumber(): void {
    const selectedLevelId = this.selectedNormalLevelId();
    query<HTMLElement>('#default-level-number').textContent = this.settings.gameplayMode === 'drawing'
      ? drawingLevelLabel(selectedLevelId)
      : String(selectedLevelId);
    this.renderPrimaryAction();
  }

  private refreshSettingsControls(): void {
    const previewSize = this.selectedTouchPreviewSize();
    query<HTMLInputElement>('#settings-touch-preview-follow').disabled = (
      previewSize === 'off' || previewSize === 'zoom'
    );
    query<HTMLInputElement>('#settings-next').disabled = usesClickInput(this.selectedInputMode());
  }

  private applySettingsChange(): void {
    const previousGameplayMode = this.settings.gameplayMode;
    this.settings.gameplayMode = this.selectedGameplayMode();
    this.settings.inputMode = this.selectedInputMode();
    this.settings.showNextNumber = query<HTMLInputElement>('#settings-next').checked;
    this.settings.showDifficultyScore = query<HTMLInputElement>('#settings-difficulty-score').checked;
    this.settings.soundEnabled = query<HTMLInputElement>('#settings-sound').checked;
    this.settings.uiTheme = this.selectedUiTheme();
    this.settings.touchPreviewSize = this.selectedTouchPreviewSize();
    this.settings.touchPreviewFollowsPointer = query<HTMLInputElement>('#settings-touch-preview-follow').checked;
    applyUiTheme(this.settings.uiTheme);
    saveSettings(this.settings);
    if (this.settings.gameplayMode !== previousGameplayMode) {
      this.refreshLevelOptions();
      if (
        this.settingsContext === 'play'
        && this.playContext === 'normal'
        && this.mode === 'normal'
      ) {
        this.resultOverlay.hidden = true;
        this.lives = 3;
        this.renderLives();
        this.setSolutionReveal(false);
        this.setCurrentBoard(this.createNormalLevel());
      }
    }
    this.renderDefaultLobbyLevelNumber();
    this.refreshSettingsControls();
    this.renderTouchPreviewState();
    this.renderInputMode();
    this.boardScene.setRuntimePreferences({
      showNextNumber: this.settings.showNextNumber,
      showDifficultyScore: this.settings.showDifficultyScore,
      soundEnabled: this.settings.soundEnabled,
      inputMode: this.settings.inputMode,
      touchPreviewRingDepth: this.settings.touchPreviewSize === 'large' ? 2 : 1,
      boardZoomEnabled: this.isTouchPreviewZoomMode(),
    });

    if (this.settingsContext === 'play') {
      this.setSolutionReveal(this.solutionToggle.checked);
    }
  }

  private openEditor(): void {
    this.playContext = 'normal';
    this.showScreen('editor');
    this.editor.open();
  }

  private openDailyChallenge(): void {
    const today = new Date();
    this.playContext = 'normal';
    this.dailyCalendarMonth = new Date(today.getFullYear(), today.getMonth(), 1, 12);
    this.dailyChallengeDateKey = formatDailyDateKey(today);
    this.showScreen('daily');
    this.renderDailyCalendar();
    this.dailyScreen.querySelector<HTMLElement>('.daily-screen-stage')?.scrollTo({ top: 0 });
  }

  private shiftDailyCalendarMonth(offset: number): void {
    const candidate = new Date(
      this.dailyCalendarMonth.getFullYear(),
      this.dailyCalendarMonth.getMonth() + offset,
      1,
      12,
    );
    const today = new Date();
    const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1, 12);
    if (candidate.getTime() > currentMonth.getTime()) return;
    this.dailyCalendarMonth = candidate;
    const isCurrentMonth = candidate.getTime() === currentMonth.getTime();
    const selectedDay = isCurrentMonth ? today.getDate() : daysInMonth(candidate.getFullYear(), candidate.getMonth());
    this.dailyChallengeDateKey = formatDailyDateKey(new Date(candidate.getFullYear(), candidate.getMonth(), selectedDay, 12));
    this.renderDailyCalendar();
  }

  private completeCurrentDailyRewardStage(): void {
    const year = this.dailyCalendarMonth.getFullYear();
    const month = this.dailyCalendarMonth.getMonth();
    const monthDayCount = daysInMonth(year, month);
    const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
    const completedThisMonth = [...this.completedDailyChallenges]
      .filter((dateKey) => dateKey.startsWith(monthPrefix)).length;
    const nextMilestone = month === 6
      ? julyGrowthProgressForCompleted(completedThisMonth).nextMilestone
      : flowerCartProgressForCompleted(completedThisMonth, monthDayCount).nextMilestone;
    if (!nextMilestone) return;

    let completedCount = completedThisMonth;
    for (let day = 1; day <= monthDayCount && completedCount < nextMilestone.days; day += 1) {
      const dateKey = formatDailyDateKey(new Date(year, month, day, 12));
      if (this.completedDailyChallenges.has(dateKey)) continue;
      this.completedDailyChallenges.add(dateKey);
      completedCount += 1;
    }
    if (completedCount === completedThisMonth) return;
    saveCompletedDailyChallenges(this.completedDailyChallenges);
    this.renderDailyCalendar();
    this.showDailyStageRewardIfUnlocked(month, completedThisMonth, completedCount, monthDayCount);
  }

  private showDailyStageRewardIfUnlocked(
    month: number,
    completedBefore: number,
    completedAfter: number,
    monthDayCount: number,
  ): void {
    const flower = dailyFlowerForMonth(month);
    if (month === 6) {
      const before = julyGrowthProgressForCompleted(completedBefore);
      const after = julyGrowthProgressForCompleted(completedAfter);
      if (after.unlockedMilestones <= before.unlockedMilestones) return;
      this.dailyRewardVisual.classList.remove('daily-flower-icon', 'is-classic-flower-emoji');
      delete this.dailyRewardVisual.dataset.flowerShape;
      this.dailyRewardVisual.dataset.rewardStage = after.stage;
      this.dailyRewardVisual.textContent = julyGrowthCollectibleSymbol(after.stage);
      this.dailyRewardTitle.textContent = after.stage === 'flower'
        ? `得到了一朵${flower.name}`
        : after.stage === 'basket'
          ? `得到了装满${flower.name}的花篮`
          : `得到了${flower.name}的${after.label}`;
      this.dailyRewardDetail.textContent = `完成 ${completedAfter} 天挑战，七月成长奖励已收入图鉴。`;
    } else {
      const before = flowerCartProgressForCompleted(completedBefore, monthDayCount);
      const after = flowerCartProgressForCompleted(completedAfter, monthDayCount);
      if (after.unlockedMilestones <= before.unlockedMilestones) return;
      this.dailyRewardVisual.classList.add('daily-flower-icon');
      this.dailyRewardVisual.dataset.rewardStage = 'monthly-flower';
      renderDailyFlowerIcon(this.dailyRewardVisual, flower);
      this.dailyRewardTitle.textContent = `得到了一束${flower.name}`;
      this.dailyRewardDetail.textContent = `完成 ${completedAfter} 天挑战，鲜花已经放进奖励推车。`;
    }
    this.dailyRewardDialog.style.setProperty('--daily-flower-petal', flower.petal);
    this.dailyRewardDialog.style.setProperty('--daily-flower-accent', flower.accent);
    this.dailyRewardDialog.style.setProperty('--daily-flower-center', flower.center);
    this.dailyRewardDialog.style.setProperty('--daily-flower-leaf', flower.leaf);
    if (this.dailyRewardDialog.open) this.dailyRewardDialog.close();
    this.dailyRewardDialog.showModal();
  }

  private renderDailyCalendar(): void {
    const year = this.dailyCalendarMonth.getFullYear();
    const month = this.dailyCalendarMonth.getMonth();
    const flower = dailyFlowerForMonth(month);
    const today = new Date();
    const todayKey = formatDailyDateKey(today);
    const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1, 12);
    const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
    const completedThisMonth = [...this.completedDailyChallenges].filter((key) => key.startsWith(monthPrefix)).length;
    const monthDayCount = daysInMonth(year, month);
    const isJulyGrowthReward = month === 6;
    const julyGrowth = julyGrowthProgressForCompleted(completedThisMonth);
    const cartProgress = flowerCartProgressForCompleted(completedThisMonth, monthDayCount);
    const completedCount = this.dailyCompleteCount.querySelector<HTMLElement>('b');
    if (completedCount) completedCount.textContent = String(completedThisMonth);
    this.dailyCompleteCount.setAttribute('aria-label', `本月已完成 ${completedThisMonth} 天`);
    this.dailyMonthTotal.textContent = String(monthDayCount);
    this.dailyFlowerName.textContent = isJulyGrowthReward
      ? `7月荷花 · ${julyGrowth.label}`
      : `${month + 1}月花 · ${flower.name}`;
    this.dailyFlowerCart.setAttribute('aria-label', isJulyGrowthReward
      ? `${year}年7月成长奖励，当前阶段：${julyGrowth.label}`
      : `${year}年${month + 1}月奖励：${cartProgress.label}，本月花为${flower.name}`);
    const visibleCartFlowers = new Set<number>(FLOWER_CART_REVEAL_ORDER.slice(0, cartProgress.visibleFlowers));
    this.dailyFlowerCart.querySelectorAll<HTMLElement>('.daily-flower-icon').forEach((icon, index) => {
      renderDailyFlowerIcon(icon, flower);
      icon.setAttribute('aria-hidden', 'true');
      icon.classList.toggle('is-visible', !isJulyGrowthReward && visibleCartFlowers.has(index));
    });
    this.dailyScreen.dataset.flowerShape = flower.shape;
    this.dailyScreen.dataset.rewardMode = isJulyGrowthReward ? 'growth' : 'flowers';
    if (isJulyGrowthReward) {
      this.dailyScreen.dataset.growthStage = julyGrowth.stage;
      delete this.dailyScreen.dataset.cartFill;
    } else {
      delete this.dailyScreen.dataset.growthStage;
      this.dailyScreen.dataset.cartFill = cartProgress.stage;
    }
    this.dailyScreen.style.setProperty('--daily-flower-petal', flower.petal);
    this.dailyScreen.style.setProperty('--daily-flower-accent', flower.accent);
    this.dailyScreen.style.setProperty('--daily-flower-center', flower.center);
    this.dailyScreen.style.setProperty('--daily-flower-leaf', flower.leaf);
    this.dailyGrowthMilestones.hidden = !isJulyGrowthReward;
    this.dailyGrowthMilestones.querySelectorAll<HTMLElement>('[data-growth-milestone]').forEach((milestone, index) => {
      milestone.classList.toggle('is-unlocked', isJulyGrowthReward && index < julyGrowth.unlockedMilestones);
      milestone.classList.toggle('is-current', isJulyGrowthReward && index === julyGrowth.unlockedMilestones - 1);
      milestone.classList.toggle('is-next', isJulyGrowthReward && index === julyGrowth.unlockedMilestones);
    });
    this.dailyProgressFill.style.width = isJulyGrowthReward
      ? `${julyGrowth.unlockedMilestones * 20}%`
      : `${(completedThisMonth / monthDayCount) * 100}%`;
    this.dailyProgressTrack.setAttribute('aria-valuemax', String(monthDayCount));
    this.dailyProgressTrack.setAttribute('aria-valuenow', String(completedThisMonth));
    this.dailyProgressTrack.setAttribute('aria-valuetext', isJulyGrowthReward
      ? `已完成 ${completedThisMonth} / ${monthDayCount} 天，当前成长阶段：${julyGrowth.label}`
      : `已收集 ${completedThisMonth} / ${monthDayCount} 朵${flower.name}`);
    const nextMilestone = isJulyGrowthReward ? julyGrowth.nextMilestone : cartProgress.nextMilestone;
    this.dailyCompleteStageButton.hidden = false;
    this.dailyCompleteStageButton.disabled = nextMilestone === undefined;
    this.dailyCompleteStageLabel.textContent = nextMilestone ? '快速完成该阶段' : '本月阶段已全部完成';
    this.dailyCompleteStageTarget.textContent = nextMilestone
      ? isJulyGrowthReward
        ? `补齐至 ${nextMilestone.days} 天 · ${nextMilestone.label}`
        : `补齐至 ${nextMilestone.days} 天 · 增加${flower.name}`
      : isJulyGrowthReward
        ? '花篮已收入图鉴'
        : '鲜花推车已经装满';
    this.dailyCompleteStageButton.setAttribute('aria-label', nextMilestone
      ? `快速完成本月当前阶段，补齐至${nextMilestone.days}天`
      : '本月所有奖励阶段均已完成');

    this.dailyMonthLabel.textContent = new Intl.DateTimeFormat('zh-CN', {
      year: 'numeric',
      month: 'long',
    }).format(this.dailyCalendarMonth);
    this.dailyNextMonthButton.disabled = this.dailyCalendarMonth.getTime() >= currentMonth.getTime();

    const emptyCells = Array.from({ length: mondayFirstOffset(year, month) }, () => {
      const empty = document.createElement('span');
      empty.className = 'daily-calendar-empty';
      empty.setAttribute('aria-hidden', 'true');
      return empty;
    });
    const dayCells = Array.from({ length: monthDayCount }, (_, index) => {
      const day = index + 1;
      const date = new Date(year, month, day, 12);
      const dateKey = formatDailyDateKey(date);
      const isFuture = dateKey > todayKey;
      const isToday = dateKey === todayKey;
      const isCompleted = this.completedDailyChallenges.has(dateKey);
      const isSelected = dateKey === this.dailyChallengeDateKey;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'daily-calendar-day';
      button.classList.toggle('is-future', isFuture);
      button.classList.toggle('is-today', isToday);
      button.classList.toggle('is-completed', isCompleted);
      button.classList.toggle('is-selected', isSelected);
      button.disabled = isFuture;
      button.setAttribute('role', 'gridcell');
      button.setAttribute('aria-selected', String(isSelected));
      if (isToday) button.setAttribute('aria-current', 'date');
      button.setAttribute(
        'aria-label',
        `${year}年${month + 1}月${day}日${isFuture ? '，尚未开放' : isCompleted ? `，已完成，已收集${flower.name}` : '，开始挑战'}`,
      );
      const number = document.createElement('span');
      number.className = 'daily-calendar-number';
      number.textContent = String(day);
      button.append(number);
      if (isCompleted) {
        const flowerIcon = document.createElement('i');
        flowerIcon.className = 'daily-calendar-flower daily-flower-icon';
        renderDailyFlowerIcon(flowerIcon, flower);
        flowerIcon.setAttribute('aria-hidden', 'true');
        button.append(flowerIcon);
      }
      if (!isFuture) button.addEventListener('click', () => {
        this.dailyChallengeDateKey = dateKey;
        this.renderDailyCalendar();
      });
      return button;
    });
    this.dailyCalendarGrid.replaceChildren(...emptyCells, ...dayCells);
    const selectedDate = parseDailyDateKey(this.dailyChallengeDateKey);
    const selectedLabel = selectedDate
      ? `${selectedDate.getMonth() + 1}月${selectedDate.getDate()}日`
      : '所选日期';
    this.dailyPlayButton.textContent = this.completedDailyChallenges.has(this.dailyChallengeDateKey) ? '再次挑战' : '开始挑战';
    this.dailyPlayButton.setAttribute('aria-label', `${selectedLabel}，${this.dailyPlayButton.textContent}`);
    this.renderPrimaryAction();
  }

  private openEndlessHub(): void {
    this.boardScene.setPaused(true);
    this.showScreen('endless');
    this.renderEndlessHub();
  }

  private openGarden(): void {
    this.boardScene.setPaused(true);
    this.showScreen('garden');
    this.renderGarden();
    this.gardenScreen.querySelector<HTMLElement>('.garden-stage')?.scrollTo({ top: 0 });
  }

  private completedDailyChallengeCountForFlowerMonth(month: number): number {
    return [...this.completedDailyChallenges].reduce((total, dateKey) => {
      const date = parseDailyDateKey(dateKey);
      return date?.getMonth() === month ? total + 1 : total;
    }, 0);
  }

  private createGardenFlowerPlant(
    flower: DailyFlowerTheme,
    month: number,
    plantIndex: number,
  ): HTMLElement {
    const plant = document.createElement('span');
    plant.className = 'garden-plant';
    plant.dataset.flowerShape = flower.shape;
    plant.setAttribute('aria-hidden', 'true');
    applyDailyFlowerPalette(plant, flower);
    const height = flower.shape === 'lotus'
      ? 54
      : flower.shape === 'bell'
        ? 68 + ((month * 5 + plantIndex * 7) % 11)
        : 63 + ((month * 7 + plantIndex * 11) % 23);
    const lean = flower.shape === 'bell'
      ? ((month * 3 + plantIndex * 5) % 5) - 2
      : ((month * 5 + plantIndex * 7) % 11) - 5;
    const bloomRotation = flower.shape === 'bell'
      ? ((month + plantIndex * 3) % 5) - 2
      : ((month * 3 + plantIndex * 9) % 13) - 6;
    plant.style.setProperty('--garden-plant-height', `${height}px`);
    plant.style.setProperty('--garden-lean', `${lean}deg`);
    plant.style.setProperty('--garden-bloom-rotation', `${bloomRotation}deg`);
    plant.style.setProperty('--garden-delay', `${month * 24 + plantIndex * 52}ms`);

    const stem = document.createElement('i');
    stem.className = 'garden-plant__stem';
    const leftLeaf = document.createElement('i');
    leftLeaf.className = 'garden-plant__leaf garden-plant__leaf--left';
    const rightLeaf = document.createElement('i');
    rightLeaf.className = 'garden-plant__leaf garden-plant__leaf--right';
    const bloom = document.createElement('span');
    if (flower.shape === 'bell') {
      bloom.className = 'garden-plant__bloom garden-lily-sprig';
      for (const name of ['one', 'two', 'three']) {
        const bell = document.createElement('i');
        bell.className = `garden-lily-bell garden-lily-bell--${name}`;
        bloom.append(bell);
      }
    } else {
      bloom.className = 'garden-plant__bloom daily-flower-icon';
      renderDailyFlowerIcon(bloom, flower);
    }
    plant.append(stem, leftLeaf, rightLeaf, bloom);
    return plant;
  }

  private createGardenYoungPlant(
    stage: JulyGrowthStage,
    flower: DailyFlowerTheme,
  ): HTMLElement {
    const plant = document.createElement('span');
    plant.className = 'garden-young-plant';
    plant.dataset.growthStage = stage;
    plant.setAttribute('aria-hidden', 'true');
    applyDailyFlowerPalette(plant, flower);
    const seed = document.createElement('i');
    seed.className = 'garden-young-plant__seed';
    const stem = document.createElement('i');
    stem.className = 'garden-young-plant__stem';
    const leftLeaf = document.createElement('i');
    leftLeaf.className = 'garden-young-plant__leaf garden-young-plant__leaf--left';
    const rightLeaf = document.createElement('i');
    rightLeaf.className = 'garden-young-plant__leaf garden-young-plant__leaf--right';
    const bud = document.createElement('i');
    bud.className = 'garden-young-plant__bud';
    plant.append(seed, stem, leftLeaf, rightLeaf, bud);
    return plant;
  }

  private renderGarden(): void {
    const currentYear = new Date().getFullYear();
    const monthRecords = DAILY_FLOWER_THEMES.map((flower, month) => ({
      flower,
      month,
      completedDays: this.completedDailyChallengeCountForFlowerMonth(month),
    }));
    const plantedRecords = monthRecords.filter(({ completedDays }) => completedDays > 0);
    const totalCompletedDays = monthRecords.reduce(
      (total, { completedDays }) => total + completedDays,
      0,
    );
    const speciesLabel = `${plantedRecords.length}/${DAILY_FLOWER_THEMES.length}`;
    this.gardenSpeciesCount.textContent = speciesLabel;
    this.gardenSpeciesCount.setAttribute(
      'aria-label',
      `已收集花种 ${plantedRecords.length} / ${DAILY_FLOWER_THEMES.length}`,
    );
    this.gardenTotalDays.textContent = `${totalCompletedDays} 天`;
    this.gardenOverviewCopy.textContent = plantedRecords.length > 0
      ? `已种下 ${plantedRecords.length} 种花，继续挑战让花圃更茂盛`
      : '完成每日挑战，把每个月的花种进花园';

    if (plantedRecords.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'garden-empty';
      empty.setAttribute('role', 'listitem');
      const plot = document.createElement('span');
      plot.className = 'garden-empty__plot';
      plot.setAttribute('aria-hidden', 'true');
      const title = document.createElement('strong');
      title.textContent = '花园正在等待第一颗种子';
      const detail = document.createElement('p');
      detail.textContent = '完成任意一天的每日挑战，对应月份的花就会在这里生长。';
      empty.append(plot, title, detail);
      this.gardenFlowerBed.replaceChildren(empty);
      return;
    }

    const patches = plantedRecords.map(({ flower, month, completedDays }) => {
      const patch = document.createElement('article');
      patch.className = 'garden-patch';
      patch.dataset.flowerShape = flower.shape;
      patch.setAttribute('role', 'listitem');
      applyDailyFlowerPalette(patch, flower);
      patch.style.setProperty('--garden-soil', month % 2 === 0 ? '#9c6847' : '#8f6243');

      const plants = document.createElement('span');
      plants.className = 'garden-patch__plants';
      let progressLabel: string;
      if (month === 6) {
        const growth = julyGrowthProgressForCompleted(completedDays);
        progressLabel = `${growth.label} · 累计 ${completedDays} 天`;
        if (growth.stage === 'seed' || growth.stage === 'seedling' || growth.stage === 'bud') {
          plants.append(this.createGardenYoungPlant(growth.stage, flower));
        } else {
          const lotusCount = growth.stage === 'basket' ? 5 : 1;
          for (let index = 0; index < lotusCount; index += 1) {
            plants.append(this.createGardenFlowerPlant(flower, month, index));
          }
        }
      } else {
        const cart = flowerCartProgressForCompleted(
          completedDays,
          daysInMonth(currentYear, month),
        );
        const plantCount = Math.max(1, Math.min(5, cart.unlockedMilestones));
        progressLabel = `已种 ${plantCount} 株 · 累计 ${completedDays} 天`;
        for (let index = 0; index < plantCount; index += 1) {
          plants.append(this.createGardenFlowerPlant(flower, month, index));
        }
      }

      patch.setAttribute(
        'aria-label',
        `${month + 1}月${flower.name}，${progressLabel}`,
      );
      const sign = document.createElement('span');
      sign.className = 'garden-patch__sign';
      const name = document.createElement('strong');
      name.textContent = `${month + 1}月 · ${flower.name}`;
      const progress = document.createElement('small');
      progress.textContent = progressLabel;
      sign.append(name, progress);
      patch.append(plants, sign);
      return patch;
    });
    this.gardenFlowerBed.replaceChildren(...patches);
  }

  private openFavorites(): void {
    this.boardScene.setPaused(true);
    this.showScreen('favorites');
    this.renderFavoritesScreen();
  }

  private setFavoritesTab(tab: FavoritesTab): void {
    this.favoritesTab = tab;
    this.renderFavoritesScreen();
  }

  private completedDailyChallengeCountForMonth(year: number, month: number): number {
    const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
    return [...this.completedDailyChallenges].filter((dateKey) => dateKey.startsWith(monthPrefix)).length;
  }

  private renderFavoritesScreen(): void {
    const albumActive = this.favoritesTab === 'album';
    const beadActive = this.favoritesTab === 'beads';
    const trophyActive = this.favoritesTab === 'trophies';
    this.favoritesAlbumTab.classList.toggle('is-active', albumActive);
    this.favoritesBeadTab.classList.toggle('is-active', beadActive);
    this.favoritesTrophyTab.classList.toggle('is-active', trophyActive);
    this.favoritesAlbumTab.setAttribute('aria-selected', String(albumActive));
    this.favoritesBeadTab.setAttribute('aria-selected', String(beadActive));
    this.favoritesTrophyTab.setAttribute('aria-selected', String(trophyActive));
    this.favoritesAlbumPanel.hidden = !albumActive;
    this.favoritesBeadPanel.hidden = !beadActive;
    this.favoritesTrophyPanel.hidden = !trophyActive;

    const collectionTotal = this.collectionLevelCount();
    const collectionCompleted = Math.min(this.collectionCompletedCount, collectionTotal);
    const levelArtworkCompleted = COMPENDIUM_ARTWORK_LEVEL_IDS.filter(
      (levelId) => this.completedArtworkLevelIds.has(levelId),
    ).length;
    const albumTotal = collectionTotal + COMPENDIUM_ARTWORK_LEVEL_IDS.length;
    const albumCompleted = collectionCompleted + levelArtworkCompleted;
    const beadCompleted = this.beadPatterns.filter((pattern) => this.completedBeadPatternIds.has(pattern.id)).length;
    const dailyRewardYear = this.dailyCalendarMonth.getFullYear();
    const dailyRewardCompleted = DAILY_FLOWER_THEMES.filter((_, month) => (
      this.completedDailyChallengeCountForMonth(dailyRewardYear, month) > 0
    )).length;
    const current = albumActive
      ? { completed: albumCompleted, total: albumTotal, title: '画作图鉴' }
      : beadActive
        ? { completed: beadCompleted, total: this.beadPatterns.length, title: '拼豆图鉴' }
        : { completed: dailyRewardCompleted, total: DAILY_FLOWER_THEMES.length, title: '每日挑战' };
    const count = `${current.completed} / ${current.total}`;
    this.favoritesSummaryCount.textContent = count;
    this.favoritesSummaryTitle.textContent = current.title;
    this.renderFavoriteAlbumGrid(collectionTotal, collectionCompleted);
    this.renderFavoriteBeadGrid();
    this.renderFavoriteDailyChallengeGrid();
  }

  private renderFavoriteAlbumGrid(total: number, completed: number): void {
    const levelArtworkCards = COMPENDIUM_ARTWORK_LEVEL_IDS.map((levelId) => {
      const collected = this.completedArtworkLevelIds.has(levelId);
      const details = COMPENDIUM_ARTWORK_DETAILS[levelId];
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'favorite-card favorite-card--album favorite-card--level-artwork';
      card.classList.toggle('is-locked', !collected);
      card.disabled = !collected;
      card.setAttribute('role', 'listitem');
      card.setAttribute('aria-label', collected
        ? `${details.title}，已收集，点击放大查看`
        : `${details.title}，完成关卡 ${drawingLevelLabel(levelId)} 后解锁`);

      const art = document.createElement('span');
      art.className = 'favorite-card__art';
      const image = document.createElement('img');
      image.src = artworkImagePath(levelId) ?? '';
      image.alt = '';
      image.loading = 'lazy';
      art.append(image);
      if (!collected) {
        const lock = document.createElement('b');
        lock.className = 'favorite-card__lock';
        lock.textContent = '锁';
        art.append(lock);
      }

      const copy = document.createElement('span');
      copy.className = 'favorite-card__copy';
      const labels = document.createElement('span');
      const name = document.createElement('strong');
      name.textContent = details.title;
      const number = document.createElement('small');
      number.textContent = `关卡 ${drawingLevelLabel(levelId)} 画作`;
      labels.append(name, number);
      const status = document.createElement('i');
      status.textContent = collected ? '已收集' : '未解锁';
      copy.append(labels, status);
      card.append(art, copy);
      if (collected) card.addEventListener('click', () => this.openCompendiumArtworkPreview(levelId));
      return card;
    });

    const collectionCards = Array.from({ length: total }, (_, index) => {
      const collected = index < completed;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'favorite-card favorite-card--album';
      card.classList.toggle('is-locked', !collected);
      card.disabled = !collected;
      card.setAttribute('role', 'listitem');
      card.setAttribute('aria-label', collected
        ? `${collectionArtworkLabel(index)}，已收集，打开收集路线`
        : `${collectionArtworkLabel(index)}，尚未解锁`);

      const art = document.createElement('span');
      art.className = 'favorite-card__art';
      const image = document.createElement('img');
      image.src = collectionArtworkUrl(index);
      image.alt = '';
      image.loading = 'lazy';
      art.append(image);
      if (!collected) {
        const lock = document.createElement('b');
        lock.className = 'favorite-card__lock';
        lock.textContent = '锁';
        art.append(lock);
      }

      const copy = document.createElement('span');
      copy.className = 'favorite-card__copy';
      const labels = document.createElement('span');
      const name = document.createElement('strong');
      name.textContent = collectionArtworkLabel(index);
      const number = document.createElement('small');
      number.textContent = `画册 ${index + 1}`;
      labels.append(name, number);
      const status = document.createElement('i');
      status.textContent = collected ? '已收集' : '未解锁';
      copy.append(labels, status);
      card.append(art, copy);
      if (collected) card.addEventListener('click', () => this.openCollectionMode());
      return card;
    });
    this.favoritesAlbumGrid.replaceChildren(...levelArtworkCards, ...collectionCards);
  }

  private renderFavoriteBeadGrid(): void {
    const cards = this.beadPatterns.map((pattern) => {
      const completed = this.completedBeadPatternIds.has(pattern.id);
      const current = this.beadPattern?.id === pattern.id;
      const total = orderedBeads(pattern).length;
      const collected = current ? this.beadProgress?.collected ?? 0 : 0;
      const locked = !completed && !current;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'favorite-card favorite-card--bead';
      card.classList.toggle('is-locked', locked);
      card.disabled = locked;
      card.setAttribute('role', 'listitem');
      card.setAttribute('aria-label', completed
        ? `${pattern.name}，已完成`
        : current
          ? `${pattern.name}，已收集 ${collected} / ${total} 颗拼豆`
          : `${pattern.name}，尚未解锁`);

      const art = document.createElement('span');
      art.className = 'favorite-card__art';
      const image = document.createElement('img');
      image.src = `./bead-patterns/${pattern.id}.svg`;
      image.alt = '';
      image.loading = 'lazy';
      art.append(image);
      if (locked) {
        const lock = document.createElement('b');
        lock.className = 'favorite-card__lock';
        lock.textContent = '锁';
        art.append(lock);
      }

      const copy = document.createElement('span');
      copy.className = 'favorite-card__copy';
      const labels = document.createElement('span');
      const name = document.createElement('strong');
      name.textContent = pattern.name;
      const size = document.createElement('small');
      size.textContent = completed
        ? `${pattern.width} × ${pattern.height}`
        : current
          ? `${collected} / ${total} 颗`
          : `${pattern.width} × ${pattern.height}`;
      labels.append(name, size);
      const status = document.createElement('i');
      status.textContent = completed ? '已完成' : current ? '进行中' : '未解锁';
      copy.append(labels, status);
      card.append(art, copy);
      if (completed) {
        card.addEventListener('click', () => {
          this.beadGalleryDialog.showModal();
          this.showBeadGalleryDetail(pattern);
        });
      } else if (current) {
        card.addEventListener('click', () => this.openBeadMode());
      }
      return card;
    });
    this.favoritesBeadGrid.replaceChildren(...cards);
  }

  private renderFavoriteDailyChallengeGrid(): void {
    const year = this.dailyCalendarMonth.getFullYear();
    const cards = DAILY_FLOWER_THEMES.map((flower, month) => {
      const completedDays = this.completedDailyChallengeCountForMonth(year, month);
      const monthDayCount = daysInMonth(year, month);
      const collected = completedDays > 0;
      const julyGrowth = month === 6 ? julyGrowthProgressForCompleted(completedDays) : undefined;
      const cartProgress = flowerCartProgressForCompleted(completedDays, monthDayCount);
      const rewardLabel = julyGrowth?.label ?? cartProgress.label;
      const title = `${month + 1}月 · ${flower.name}`;
      const detail = month === 6
        ? collected
          ? `完成 ${completedDays} / 31 天 · ${rewardLabel}`
          : '完成 1 天解锁种子'
        : collected
          ? `完成 ${completedDays} 天挑战`
          : `完成 1 天解锁${flower.name}`;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'favorite-card favorite-card--trophy favorite-card--daily-reward';
      card.classList.toggle('is-locked', !collected);
      card.disabled = true;
      card.setAttribute('role', 'listitem');
      card.setAttribute('aria-label', collected
        ? `${year}年${title}，已收集${rewardLabel}`
        : `${year}年${title}，未解锁，${detail}`);

      const art = document.createElement('span');
      art.className = 'favorite-card__art';
      if (julyGrowth) {
        const rewardIcon = document.createElement('span');
        rewardIcon.className = 'favorite-card__daily-reward';
        rewardIcon.dataset.rewardStage = julyGrowth.stage;
        rewardIcon.setAttribute('aria-hidden', 'true');
        rewardIcon.style.setProperty('--daily-flower-petal', flower.petal);
        rewardIcon.style.setProperty('--daily-flower-accent', flower.accent);
        rewardIcon.style.setProperty('--daily-flower-center', flower.center);
        rewardIcon.style.setProperty('--daily-flower-leaf', flower.leaf);
        rewardIcon.textContent = julyGrowthCollectibleSymbol(julyGrowth.stage);
        art.append(rewardIcon);
      } else {
        const cart = document.createElement('span');
        cart.className = 'daily-flower-cart favorite-card__flower-cart';
        cart.dataset.cartFill = cartProgress.stage;
        cart.setAttribute('aria-hidden', 'true');
        cart.style.setProperty('--daily-flower-petal', flower.petal);
        cart.style.setProperty('--daily-flower-accent', flower.accent);
        cart.style.setProperty('--daily-flower-center', flower.center);
        cart.style.setProperty('--daily-flower-leaf', flower.leaf);

        const flowers = document.createElement('span');
        flowers.className = 'daily-flower-cart__flowers';
        const visibleFlowers = new Set<number>(
          FLOWER_CART_REVEAL_ORDER.slice(0, cartProgress.visibleFlowers),
        );
        for (let index = 0; index < FLOWER_CART_REVEAL_ORDER.length; index += 1) {
          const icon = document.createElement('i');
          icon.className = 'daily-flower-icon';
          icon.classList.toggle('is-visible', visibleFlowers.has(index));
          renderDailyFlowerIcon(icon, flower);
          flowers.append(icon);
        }

        const basket = document.createElement('span');
        basket.className = 'daily-flower-cart__basket';
        const frame = document.createElement('span');
        frame.className = 'daily-flower-cart__frame';
        const wheel = document.createElement('span');
        wheel.className = 'daily-flower-cart__wheel';
        cart.append(flowers, basket, frame, wheel);
        art.append(cart);
      }
      if (!collected) {
        const lock = document.createElement('b');
        lock.className = 'favorite-card__lock';
        lock.textContent = '锁';
        art.append(lock);
      }

      const copy = document.createElement('span');
      copy.className = 'favorite-card__copy';
      const labels = document.createElement('span');
      const name = document.createElement('strong');
      name.textContent = title;
      const requirement = document.createElement('small');
      requirement.textContent = detail;
      labels.append(name, requirement);
      const status = document.createElement('i');
      status.textContent = collected ? '已收集' : '未解锁';
      copy.append(labels, status);
      card.append(art, copy);
      return card;
    });
    this.favoritesTrophyGrid.replaceChildren(...cards);
  }

  private openCollectionMode(): void {
    this.playContext = 'collection';
    this.showScreen('collection');
    this.renderCollectionMap();
  }

  private collectionLevelCount(): number {
    return Math.max(COLLECTION_MIN_LEVELS, this.levels.length);
  }

  private createCollectionLevel(index: number): LevelData {
    const existing = this.levels[index];
    const stage = index + 1;
    const level = existing ?? generateEndlessLevel(
      getEndlessStageSettings(stage),
      730001 + stage * 1009,
    );
    return {
      ...level,
      levelId: stage,
      backgroundResourcePath: collectionArtworkResourcePath(index),
    };
  }

  private async startCollectionLevel(index: number): Promise<void> {
    const total = this.collectionLevelCount();
    const completed = Math.min(this.collectionCompletedCount, total);
    if (index < 0 || index >= total || index > completed) return;
    this.currentCollectionIndex = index;
    this.playContext = 'collection';
    this.mode = 'normal';
    this.lives = 3;
    this.renderLives();
    await this.showPlayScreen();
    this.setCurrentBoard(this.createCollectionLevel(index));
  }

  private completeCollectionLevel(): void {
    const total = this.collectionLevelCount();
    this.collectionCompletedCount = Math.min(
      total,
      Math.max(this.collectionCompletedCount, this.currentCollectionIndex + 1),
    );
    saveCollectionCompletedCount(this.collectionCompletedCount);
  }

  private renderCollectionMap(): void {
    const total = this.collectionLevelCount();
    const completed = Math.min(this.collectionCompletedCount, total);
    this.collectionCompletedCount = completed;
    this.collectionRouteProgress.textContent = `${completed} / ${total}`;
    const rows = total <= 3 ? 1 : 1 + Math.ceil((total - 3) / 2);
    this.collectionRoute.style.setProperty('--collection-route-rows', String(rows));

    const nodes = Array.from({ length: total }, (_, index) => {
      const node = document.createElement('button');
      node.type = 'button';
      node.className = 'collection-level-node';
      node.dataset.collectionIndex = String(index);
      const isCompleted = index < completed;
      const isCurrent = index === completed && completed < total;
      const isLocked = index > completed;
      node.classList.toggle('is-completed', isCompleted);
      node.classList.toggle('is-current', isCurrent);
      node.classList.toggle('is-locked', isLocked);
      node.disabled = isLocked;

      let row: number;
      let column: number;
      if (index < 3) {
        row = 1;
        column = index + 1;
      } else {
        row = 2 + Math.floor((index - 3) / 2);
        const positionInRow = (index - 3) % 2;
        column = row % 2 === 0
          ? (positionInRow === 0 ? 3 : 1)
          : (positionInRow === 0 ? 1 : 3);
      }
      node.style.gridRow = String(row);
      node.style.gridColumn = String(column);

      const bubble = document.createElement('span');
      bubble.className = 'collection-level-node__bubble';
      if (isCompleted) {
        const image = document.createElement('img');
        image.src = collectionArtworkUrl(index);
        image.alt = '';
        image.loading = 'lazy';
        image.decoding = 'async';
        const number = document.createElement('b');
        number.className = 'collection-level-node__number';
        number.textContent = String(index + 1);
        bubble.append(image, number);
      } else {
        bubble.textContent = String(index + 1);
      }
      const state = document.createElement('small');
      state.textContent = isCompleted ? '已收集' : isCurrent ? '当前关卡' : '未解锁';
      node.setAttribute('aria-label', `收集关卡 ${index + 1}，${state.textContent}`);
      node.append(bubble, state);
      if (!isLocked) node.addEventListener('click', () => void this.startCollectionLevel(index));
      return node;
    });

    this.collectionRoute.replaceChildren(this.collectionRouteLines, ...nodes);
    requestAnimationFrame(() => this.renderCollectionPath());
  }

  private renderCollectionPath(): void {
    if (this.collectionScreen.hidden) return;
    const routeBounds = this.collectionRoute.getBoundingClientRect();
    const scale = this.uiVisualScale();
    const nodes = Array.from(this.collectionRoute.querySelectorAll<HTMLElement>('.collection-level-node'));
    if (routeBounds.width <= 0 || routeBounds.height <= 0 || nodes.length === 0) return;
    const points = nodes.map((node) => {
      const bounds = node.getBoundingClientRect();
      return {
        x: (bounds.left - routeBounds.left + bounds.width * 0.5) / scale,
        y: (bounds.top - routeBounds.top + bounds.height * 0.5) / scale - 10,
      };
    });
    this.collectionRouteLines.setAttribute(
      'viewBox',
      `0 0 ${routeBounds.width / scale} ${routeBounds.height / scale}`,
    );
    this.collectionRouteBase.setAttribute('d', roundedRoutePath(points));
    const availableCount = Math.min(points.length, this.collectionCompletedCount + 1);
    this.collectionRouteComplete.setAttribute('d', roundedRoutePath(points.slice(0, availableCount)));
  }

  private openBeadMode(): void {
    this.playContext = 'bead';
    this.renderBeadScreen();
    this.showScreen('bead');
    if (this.beadJar.length > 0) requestAnimationFrame(() => this.beadJarButton.focus());
  }

  private openBeadGallery(): void {
    if (this.beadRewardAnimating) return;
    this.renderBeadGallery();
    this.showBeadGalleryList();
    this.beadGalleryDialog.showModal();
  }

  private showBeadGalleryList(): void {
    this.beadGalleryDetail.hidden = true;
    this.beadGalleryListView.hidden = false;
    this.beadGalleryListView.scrollTop = 0;
  }

  private showBeadGalleryDetail(pattern: BeadPatternData): void {
    this.beadGalleryDetailName.textContent = pattern.name;
    this.beadGalleryDetailSize.textContent = `${pattern.width} × ${pattern.height} · 已完成`;
    this.beadGalleryDetailImage.src = `./bead-patterns/${pattern.id}.svg`;
    this.beadGalleryDetailImage.alt = `${pattern.name}完整拼豆图案`;
    this.beadGalleryListView.hidden = true;
    this.beadGalleryDetail.hidden = false;
    this.beadGalleryDetail.scrollTop = 0;
  }

  private renderBeadGallery(): void {
    const completedPatterns = this.beadPatterns.filter((pattern) => this.completedBeadPatternIds.has(pattern.id));
    this.beadGalleryCount.textContent = String(completedPatterns.length);
    this.beadGalleryTotal.textContent = `${completedPatterns.length} / ${this.beadPatterns.length}`;
    this.beadGalleryEmpty.hidden = completedPatterns.length > 0;
    this.beadGalleryGrid.hidden = completedPatterns.length === 0;

    const items = completedPatterns.map((pattern) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'bead-gallery-item';
      item.setAttribute('role', 'listitem');
      item.setAttribute('aria-label', `查看${pattern.name}，${pattern.width}乘${pattern.height}`);

      const art = document.createElement('span');
      art.className = 'bead-gallery-item-art';
      const image = document.createElement('img');
      image.src = `./bead-patterns/${pattern.id}.svg`;
      image.alt = '';
      image.loading = 'lazy';
      art.append(image);

      const copy = document.createElement('span');
      copy.className = 'bead-gallery-item-copy';
      const name = document.createElement('strong');
      name.textContent = pattern.name;
      const size = document.createElement('small');
      size.textContent = `${pattern.width} × ${pattern.height}`;
      copy.append(name, size);
      item.append(art, copy);
      item.addEventListener('click', () => this.showBeadGalleryDetail(pattern));
      return item;
    });
    this.beadGalleryGrid.replaceChildren(...items);
  }

  private closeBeadMode(): void {
    if (this.beadRewardAnimating) return;
    this.cancelBeadJarPress();
    this.playContext = 'normal';
    this.showScreen('lobby');
  }

  private handleBeadJarPointerDown(event: PointerEvent): void {
    if (this.beadJar.length === 0 || this.beadRewardAnimating) return;
    event.preventDefault();
    this.cancelBeadJarPress();
    this.beadJarPressHeld = true;
    this.beadJarLongPressTriggered = false;
    this.beadJarButton.classList.add('is-pressing');
    this.beadJarButton.setPointerCapture(event.pointerId);
    this.beadJarPressTimer = window.setTimeout(() => {
      this.beadJarPressTimer = undefined;
      if (!this.beadJarPressHeld) return;
      this.beadJarLongPressTriggered = true;
      this.beadJarLaunchIntervalMs = beadJarLaunchInterval(
        this.beadJar.slice(this.beadJarInFlight),
      );
      this.beadJarButton.classList.add('is-long-pressing');
      void this.drainBeadJarWhileHeld();
    }, 340);
  }

  private handleBeadJarPointerUp(event: PointerEvent): void {
    if (!this.beadJarPressHeld) return;
    event.preventDefault();
    const wasLongPress = this.beadJarLongPressTriggered;
    this.beadJarPressHeld = false;
    this.beadJarLaunchIntervalMs = BEAD_RAPID_DEFAULT_INTERVAL_MS;
    this.beadJarButton.classList.remove('is-pressing', 'is-long-pressing');
    if (this.beadJarPressTimer !== undefined) {
      window.clearTimeout(this.beadJarPressTimer);
      this.beadJarPressTimer = undefined;
    }
    if (this.beadJarButton.hasPointerCapture(event.pointerId)) {
      this.beadJarButton.releasePointerCapture(event.pointerId);
    }
    if (!wasLongPress) void this.placeNextBeadFromJar();
  }

  private cancelBeadJarPress(): void {
    this.beadJarPressHeld = false;
    this.beadJarLongPressTriggered = false;
    this.beadJarLaunchIntervalMs = BEAD_RAPID_DEFAULT_INTERVAL_MS;
    this.beadJarButton.classList.remove('is-pressing', 'is-long-pressing');
    if (this.beadJarPressTimer !== undefined) {
      window.clearTimeout(this.beadJarPressTimer);
      this.beadJarPressTimer = undefined;
    }
  }

  private async drainBeadJarWhileHeld(): Promise<void> {
    while (this.beadJarPressHeld && this.beadJar.length - this.beadJarInFlight > 0) {
      const nextBead = this.beadJar[this.beadJarInFlight];
      if (
        this.beadPatternFinishing
        || !nextBead
        || nextBead.patternId !== this.beadPattern?.id
      ) break;
      void this.placeNextBeadFromJar();
      await waitFor(this.beadJarLaunchIntervalMs);
    }
  }

  private async placeNextBeadFromJar(): Promise<boolean> {
    const rapidPlacement = this.beadJarLongPressTriggered && this.beadJarPressHeld;
    if (
      (this.beadRewardAnimating && !rapidPlacement)
      || this.beadJar.length - this.beadJarInFlight <= 0
      || !this.beadPattern
      || !this.beadProgress
      || this.beadPatternFinishing
    ) return false;
    const flightOrder = this.beadProgress.collected + this.beadJarInFlight;
    const bead = this.beadJar[this.beadJarInFlight];
    if (!bead || bead.patternId !== this.beadPattern.id) return false;
    const target = this.beadBoard.querySelector<HTMLElement>(
      `[data-bead-order="${flightOrder}"]`,
    );
    if (!target) return false;
    this.beadJarInFlight += 1;
    this.beadRewardAnimating = true;
    this.renderBeadJar();

    const layer = document.createElement('div');
    layer.className = 'bead-flight-layer';
    layer.setAttribute('aria-hidden', 'true');
    const gem = document.createElement('i');
    gem.className = 'bead-flight-gem';
    gem.style.setProperty('--bead-color', bead.color);
    const appRect = this.appShell.getBoundingClientRect();
    const jarImage = this.beadJarButton.querySelector<HTMLImageElement>('img');
    const jarRect = (jarImage ?? this.beadJarButton).getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const scale = this.uiVisualScale();
    const startX = (jarRect.left - appRect.left + jarRect.width * 0.5) / scale;
    const startY = (jarRect.top - appRect.top + jarRect.height * 0.66) / scale;
    const targetX = (targetRect.left - appRect.left + targetRect.width * 0.5) / scale;
    const targetY = (targetRect.top - appRect.top + targetRect.height * 0.5) / scale;
    const deltaX = targetX - startX;
    const deltaY = targetY - startY;
    const landingScale = Math.max(0.24, Math.min(0.78, targetRect.width / scale / 26));
    gem.style.left = `${startX}px`;
    gem.style.top = `${startY}px`;
    gem.style.transform = `translate(-50%, -50%) rotate(-12deg) scale(${landingScale})`;
    layer.append(gem);
    this.appShell.append(layer);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    try {
      const animation = gem.animate([
        {
          transform: `translate(-50%, -50%) rotate(-12deg) scale(${landingScale})`,
          offset: 0,
        },
        {
          transform: `translate(calc(-50% + ${deltaX * 0.48}px), calc(-50% + ${deltaY * 0.48 - 48}px)) rotate(16deg) scale(${landingScale})`,
          offset: 0.48,
        },
        {
          transform: `translate(calc(-50% + ${deltaX}px), calc(-50% + ${deltaY}px)) rotate(0deg) scale(${landingScale})`,
          offset: 1,
        },
      ], {
        duration: reducedMotion ? 1 : BEAD_FLIGHT_DURATION_MS,
        easing: 'cubic-bezier(.2,.72,.2,1)',
        fill: 'forwards',
      });
      try {
        await animation.finished;
      } catch {
        // A canceled animation still settles its bead into the saved position.
      }
      target.classList.add('is-filled');
      this.emitBeadPlacementSparkles(target);
      this.completedBeadFlights.add(flightOrder);
    } finally {
      layer.remove();
    }

    await this.flushCompletedBeadFlights();
    return true;
  }

  private emitBeadPlacementSparkles(target: HTMLElement): void {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const appRect = this.appShell.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const scale = this.uiVisualScale();
    const burst = document.createElement('span');
    burst.className = 'bead-placement-burst';
    burst.setAttribute('aria-hidden', 'true');
    burst.style.left = `${(targetRect.left - appRect.left + targetRect.width * 0.5) / scale}px`;
    burst.style.top = `${(targetRect.top - appRect.top + targetRect.height * 0.5) / scale}px`;
    this.appShell.append(burst);

    const particleCount = 1 + Math.floor(Math.random() * 3);
    const animations: Animation[] = [];
    for (let index = 0; index < particleCount; index += 1) {
      const particle = document.createElement('i');
      particle.className = 'bead-placement-spark';
      particle.style.setProperty('--sparkle-size', `${5 + Math.random() * 4}px`);
      burst.append(particle);

      const angle = Math.random() * Math.PI * 2;
      const distance = 13 + Math.random() * 15;
      const offsetX = Math.cos(angle) * distance;
      const offsetY = Math.sin(angle) * distance - 5;
      const rotation = 28 + Math.random() * 54;
      animations.push(particle.animate([
        {
          opacity: 0,
          transform: 'translate(-50%, -50%) scale(.25) rotate(0deg)',
          offset: 0,
        },
        {
          opacity: 1,
          transform: `translate(calc(-50% + ${offsetX * 0.22}px), calc(-50% + ${offsetY * 0.22}px)) scale(1) rotate(${rotation * 0.24}deg)`,
          offset: 0.42,
        },
        {
          opacity: 0,
          transform: `translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px)) scale(.45) rotate(${rotation}deg)`,
          offset: 1,
        },
      ], {
        duration: 700 + Math.random() * 250,
        easing: 'cubic-bezier(.35,0,.25,1)',
        fill: 'forwards',
      }));
    }

    void Promise.allSettled(animations.map((animation) => animation.finished))
      .then(() => burst.remove());
  }

  private async flushCompletedBeadFlights(): Promise<void> {
    if (!this.beadPattern || !this.beadProgress) return;
    let changed = false;
    while (this.completedBeadFlights.has(this.beadProgress.collected)) {
      this.completedBeadFlights.delete(this.beadProgress.collected);
      this.beadProgress = advanceBeadProgress(this.beadPattern, this.beadProgress, 1);
      this.beadJar.shift();
      this.beadJarInFlight = Math.max(0, this.beadJarInFlight - 1);
      changed = true;
    }
    this.beadRewardAnimating = this.beadJarInFlight > 0;
    if (!changed) return;
    saveBeadProgress(this.beadProgress);
    saveBeadJarQueue(this.beadJar);

    const completed = this.beadProgress.collected >= orderedBeads(this.beadPattern).length;
    if (completed && !this.beadPatternFinishing) {
      this.beadPatternFinishing = true;
      try {
        if (this.beadJar.length > 0) {
          await this.continueBeadJarIntoNextPattern(this.beadPattern);
        } else {
          await this.finishBeadPatternFromJar(this.beadPattern);
        }
      } finally {
        this.beadPatternFinishing = false;
        if (this.beadJarPressHeld && this.beadJarLongPressTriggered && this.beadJar.length > 0) {
          void this.drainBeadJarWhileHeld();
        }
      }
      return;
    }
    this.updateBeadPlacementUi(
      this.beadJar.length > 0
        ? `再放 ${this.beadJar.length} 颗，瓶子就空了。`
        : '瓶中的拼豆已全部归位。',
    );
  }

  private async finishBeadPatternFromJar(completedPattern: BeadPatternData): Promise<void> {
    if (!this.beadProgress) return;
    this.completedBeadPatternIds = new Set(markBeadPatternCompleted(
      this.beadPatterns,
      completedPattern.id,
    ));
    this.renderBeadScreen(undefined, `${completedPattern.name}完成！`);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) await waitFor(620);
    if (this.beadPattern?.id !== completedPattern.id || this.beadJar.length > 0) return;
    const nextSequence = advanceBeadSequence(
      this.beadPatterns,
      completedPattern,
      this.beadProgress,
    );
    this.beadPattern = nextSequence.pattern;
    this.beadProgress = nextSequence.progress;
    this.beadScreen.scrollTop = 0;
    this.renderBeadScreen(
      undefined,
      `${completedPattern.name}已收藏，下一个图案：${nextSequence.pattern.name}`,
    );
  }

  private async continueBeadJarIntoNextPattern(completedPattern: BeadPatternData): Promise<void> {
    if (!this.beadProgress) return;
    this.completedBeadPatternIds = new Set(markBeadPatternCompleted(
      this.beadPatterns,
      completedPattern.id,
    ));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reducedMotion) {
      const outgoing = this.beadBoard.animate([
        { opacity: 1, transform: 'translate3d(0,0,0)' },
        { opacity: 0, transform: 'translate3d(-112%,0,0)' },
      ], {
        duration: 260,
        easing: 'cubic-bezier(.4,0,.8,.25)',
        fill: 'forwards',
      });
      try {
        await outgoing.finished;
      } catch {
        // A canceled transition still advances to the queued pattern.
      } finally {
        outgoing.cancel();
      }
    }

    const nextSequence = advanceBeadSequence(
      this.beadPatterns,
      completedPattern,
      this.beadProgress,
    );
    this.beadPattern = nextSequence.pattern;
    this.beadProgress = nextSequence.progress;
    this.beadScreen.scrollTop = 0;
    this.renderBeadScreen(
      undefined,
      `${completedPattern.name}已完成，继续拼${nextSequence.pattern.name}。`,
    );

    if (!reducedMotion) {
      try {
        await this.beadBoard.animate([
          { opacity: 0, transform: 'translate3d(112%,0,0)' },
          { opacity: 1, transform: 'translate3d(0,0,0)' },
        ], {
          duration: 300,
          easing: 'cubic-bezier(.22,1,.36,1)',
        }).finished;
      } catch {
        // The new pattern remains active if the entrance animation is canceled.
      }
    }
  }

  private renderBeadJar(): void {
    const count = Math.max(0, this.beadJar.length - this.beadJarInFlight);
    const placementRequired = this.beadJar.length > 0;
    this.beadScreen.classList.toggle('is-bead-placement-required', placementRequired);
    this.beadScreen.setAttribute('aria-busy', String(placementRequired));
    this.beadPlacementOverlay.hidden = !placementRequired;
    this.beadJarButton.hidden = !placementRequired;
    this.beadBackButton.disabled = placementRequired;
    this.beadGalleryButton.disabled = placementRequired;
    this.beadJarCount.textContent = String(count);
    this.beadJarButton.disabled = count === 0;
    this.beadJarButton.setAttribute(
      'aria-label',
      count === 0
        ? '拼豆瓶是空的'
        : `拼豆瓶中有${count}颗，点击放置一颗，长按连续放置`,
    );
    const hint = this.beadJarButton.querySelector('small');
    if (hint) hint.textContent = count === 0
      ? '通关获得的拼豆会收集在这里'
      : '点击放 1 颗 · 长按连续放置';

    const preview = this.beadJar.slice(this.beadJarInFlight, this.beadJarInFlight + 20);
    const gems = preview.map((bead, index) => {
      const gem = document.createElement('i');
      const row = Math.floor(index / 5);
      const column = index % 5;
      gem.className = 'bead-jar-gem';
      gem.style.setProperty('--bead-color', bead.color);
      gem.style.left = `${column * 10 + (row % 2) * 3}px`;
      gem.style.top = `${27 - row * 7 + (column % 2) * 2}px`;
      gem.style.transform = `rotate(${(index * 37) % 42 - 21}deg) scale(${0.72 + index % 3 * 0.08})`;
      return gem;
    });
    this.beadJarContents.replaceChildren(...gems);
  }

  private updateBeadPlacementUi(message: string): void {
    if (!this.beadPattern || !this.beadProgress) return;
    const total = orderedBeads(this.beadPattern).length;
    const collected = Math.min(total, this.beadProgress.collected);
    const percent = total === 0 ? 100 : Math.round(collected / total * 100);
    this.beadProgressText.textContent = `${collected}/${total}`;
    this.beadProgressFill.style.width = `${percent}%`;
    this.beadProgressFill.parentElement?.setAttribute('aria-valuenow', String(percent));
    this.beadBoard.setAttribute(
      'aria-label',
      `${this.beadPattern.width}乘${this.beadPattern.height}${this.beadPattern.name}拼豆图纸，已完成${percent}%`,
    );
    this.beadStatus.textContent = message;
    this.beadStartButton.disabled = this.beadJar.length > 0 || collected >= total;
    this.beadStartButton.textContent = this.beadJar.length > 0
      ? `先放完瓶中的 ${this.beadJar.length} 颗`
      : collected >= total
        ? '图案已完成'
        : `进入关卡 · 可获得 ${Math.min(total - collected, this.createNormalLevel().solutionPath.length)} 颗`;
    this.renderBeadJar();
  }

  private syncBeadCellSize(pattern: BeadPatternData | undefined = this.beadPattern): void {
    if (!pattern || this.beadBoard.clientWidth <= 0 || this.beadBoard.clientHeight <= 0) return;
    const styles = window.getComputedStyle(this.beadBoard);
    const numberValue = (value: string): number => Number.parseFloat(value) || 0;
    const contentWidth = this.beadBoard.clientWidth
      - numberValue(styles.paddingLeft)
      - numberValue(styles.paddingRight);
    const contentHeight = this.beadBoard.clientHeight
      - numberValue(styles.paddingTop)
      - numberValue(styles.paddingBottom);
    const columnGap = numberValue(styles.columnGap);
    const rowGap = numberValue(styles.rowGap);
    const columnTrack = (contentWidth - columnGap * Math.max(0, pattern.width - 1)) / pattern.width;
    const rowTrack = (contentHeight - rowGap * Math.max(0, pattern.height - 1)) / pattern.height;
    const dotSize = Math.max(1, Math.min(columnTrack, rowTrack));
    let minX = pattern.width;
    let minY = pattern.height;
    let maxX = -1;
    let maxY = -1;
    pattern.data.forEach((row, y) => row.forEach((color, x) => {
      if (!color) return;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }));
    const shiftColumns = maxX >= minX ? (pattern.width - 1 - minX - maxX) / 2 : 0;
    const shiftRows = maxY >= minY ? (pattern.height - 1 - minY - maxY) / 2 : 0;
    this.beadBoard.style.setProperty('--bead-dot-size', `${dotSize.toFixed(3)}px`);
    this.beadBoard.style.setProperty('--bead-art-shift-x', `${(shiftColumns * dotSize).toFixed(3)}px`);
    this.beadBoard.style.setProperty('--bead-art-shift-y', `${(shiftRows * dotSize).toFixed(3)}px`);
  }

  private renderBeadScreen(_animateFrom?: number, message?: string, displayCollected?: number): void {
    if (!this.beadPattern || !this.beadProgress) {
      this.beadStartButton.disabled = true;
      this.beadStatus.textContent = '拼豆图纸读取失败。';
      return;
    }

    const pattern = this.beadPattern;
    const beads = orderedBeads(pattern);
    const collected = Math.min(beads.length, displayCollected ?? this.beadProgress.collected);
    const beadOrder = new Map(beads.map((bead, index) => [`${bead.x},${bead.y}`, index]));
    const cells: HTMLElement[] = [];
    const outlineCells: HTMLElement[] = [];

    for (let y = 0; y < pattern.height; y += 1) {
      for (let x = 0; x < pattern.width; x += 1) {
        const key = `${x},${y}`;
        const color = pattern.data[y][x];
        const cell = document.createElement('span');
        cell.className = 'bead-pattern-cell';
        if (color) {
          const order = beadOrder.get(key) ?? -1;
          cell.dataset.beadOrder = String(order);
          cell.classList.add('is-target');
          cell.style.setProperty('--bead-color', color);
          if (order < collected) cell.classList.add('is-filled');

          const outlineCell = document.createElement('i');
          outlineCell.className = 'bead-pattern-outline-cell';
          outlineCell.style.gridColumn = String(x + 1);
          outlineCell.style.gridRow = String(y + 1);
          outlineCells.push(outlineCell);
        }
        cells.push(cell);
      }
    }

    const percent = beads.length === 0 ? 100 : Math.round(collected / beads.length * 100);
    const remaining = beads.length - collected;
    const waitingInJar = Math.min(
      remaining,
      this.beadJar.filter((bead) => bead.patternId === pattern.id).length,
    );
    const availableToEarn = Math.max(0, remaining - waitingInJar);
    const levelSize = this.levels.length > 0 ? this.createNormalLevel().solutionPath.length : 0;
    const nextReward = Math.min(availableToEarn, levelSize);
    const outlineLayer = document.createElement('span');
    outlineLayer.className = 'bead-pattern-outline-layer';
    outlineLayer.setAttribute('aria-hidden', 'true');
    outlineLayer.style.gridTemplateColumns = `repeat(${pattern.width}, 1fr)`;
    outlineLayer.style.gridTemplateRows = `repeat(${pattern.height}, 1fr)`;
    outlineLayer.replaceChildren(...outlineCells);
    const boardWidth = Math.min(326, 380 * pattern.width / pattern.height);
    this.beadBoard.style.setProperty('--bead-board-width', `${boardWidth.toFixed(1)}px`);
    this.beadBoard.style.gridTemplateColumns = `repeat(${pattern.width}, 1fr)`;
    this.beadBoard.style.gridTemplateRows = `repeat(${pattern.height}, 1fr)`;
    this.beadBoard.style.aspectRatio = `${pattern.width} / ${pattern.height}`;
    this.beadBoard.replaceChildren(outlineLayer, ...cells);
    this.syncBeadCellSize(pattern);
    requestAnimationFrame(() => {
      if (this.beadPattern?.id === pattern.id) this.syncBeadCellSize(pattern);
    });
    this.beadBoard.setAttribute('aria-label', `${pattern.width}乘${pattern.height}${pattern.name}拼豆图纸，已完成${percent}%`);
    this.beadPatternName.textContent = pattern.name;
    this.beadProgressText.textContent = `${collected}/${beads.length}`;
    this.beadProgressFill.style.width = `${percent}%`;
    const progressbar = this.beadProgressFill.parentElement;
    progressbar?.setAttribute('aria-valuenow', String(percent));
    this.beadStatus.textContent = message ?? (
      waitingInJar > 0
        ? `瓶中还有 ${waitingInJar} 颗，点击玻璃瓶放入图纸。`
        : remaining > 0
          ? `还差 ${remaining} 颗拼豆完成图案`
          : '图案完成！所有拼豆都已归位。'
    );
    this.beadStartButton.disabled = remaining === 0 || waitingInJar > 0;
    this.beadStartButton.textContent = remaining === 0
      ? '图案已完成'
      : waitingInJar > 0
        ? `先放完瓶中的 ${waitingInJar} 颗`
      : `进入关卡 · 可获得 ${nextReward} 颗`;
    this.renderBeadJar();
    this.beadGalleryCount.textContent = String(this.completedBeadPatternIds.size);
  }

}

const app = new NumberConnectApp();
void app.initialize().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  query<HTMLElement>('#lobby-title').textContent = '加载失败';
  query<HTMLElement>('#lobby-title').title = message;
  console.error(error);
});
