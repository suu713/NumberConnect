import {
  BoardShape,
  DEFAULT_SETTINGS,
  isGameplayMode,
  isInputMode,
  isTouchPreviewSize,
  isUiTheme,
  type GameSettings,
  type LevelData,
} from './types';
import { decodeCompactLevelCollection } from './levelDataFormat';

const SETTINGS_KEY = 'number-connect.settings.v1';
const LEVEL_COLLECTION_KEY = 'number-connect.level-collection.v3';
const STORYBOOK_ARTWORK_KEY = 'number-connect.storybook-artworks.v1';
const COIN_WALLET_KEY = 'number-connect.coin-wallet.v1';
const STORYBOOK_ARTWORK_LEVEL_IDS = new Set([4, 5, 6]);

export interface CoinWallet {
  balance: number;
  rewardedLevelKeys: string[];
}

const hasStorage = (): boolean => typeof window !== 'undefined' && 'localStorage' in window;

const withDefaultAlgorithm = (level: LevelData): LevelData => {
  if (level.algorithm?.id === 'algorithm-1') {
    return {
      ...level,
      algorithm: {
        id: 'algorithm-1',
        parameters: {
          topology: 'board-shape',
          pathMode: 'single-stroke',
          targetCrossings: level.boardShape === BoardShape.Hex
            ? 0
            : Number.isFinite(Number(level.algorithm.parameters?.targetCrossings))
            ? Math.max(0, Math.min(99, Math.floor(Number(level.algorithm.parameters.targetCrossings))))
            : 0,
        },
      },
    };
  }
  if (level.algorithm) return level;
  return {
      ...level,
      algorithm: {
        id: 'algorithm-1',
        parameters: { topology: 'board-shape', pathMode: 'single-stroke', targetCrossings: 0 },
      },
    };
};

export const loadSettings = (): GameSettings => {
  if (!hasStorage()) return { ...DEFAULT_SETTINGS };
  try {
    const stored = JSON.parse(window.localStorage.getItem(SETTINGS_KEY) ?? '{}') as (
      Partial<GameSettings> & {
        touchPreviewEnabled?: boolean;
        collectionPresentation?: unknown;
      }
    );
    const {
      touchPreviewEnabled,
      collectionPresentation: legacyCollectionPresentation,
      ...currentSettings
    } = stored;
    void legacyCollectionPresentation;
    const touchPreviewSize = isTouchPreviewSize(stored.touchPreviewSize)
      ? stored.touchPreviewSize
      : touchPreviewEnabled === false
        ? 'off'
        : DEFAULT_SETTINGS.touchPreviewSize;
    const uiTheme = isUiTheme(stored.uiTheme) ? stored.uiTheme : DEFAULT_SETTINGS.uiTheme;
    const inputMode = isInputMode(stored.inputMode) ? stored.inputMode : DEFAULT_SETTINGS.inputMode;
    const gameplayMode = isGameplayMode(stored.gameplayMode)
      ? stored.gameplayMode
      : DEFAULT_SETTINGS.gameplayMode;
    const showDifficultyScore = stored.showDifficultyScore === true;
    return {
      ...DEFAULT_SETTINGS,
      ...currentSettings,
      gameplayMode,
      inputMode,
      uiTheme,
      touchPreviewSize,
      showDifficultyScore,
      shape: BoardShape.Level,
      squareSize: DEFAULT_SETTINGS.squareSize,
      diamondSize: DEFAULT_SETTINGS.diamondSize,
      hexSize: DEFAULT_SETTINGS.hexSize,
      rectangleSizeIndex: DEFAULT_SETTINGS.rectangleSizeIndex,
      hiddenPercent: DEFAULT_SETTINGS.hiddenPercent,
      maxHiddenRun: DEFAULT_SETTINGS.maxHiddenRun,
      maxVisibleRun: DEFAULT_SETTINGS.maxVisibleRun,
      targetCrossings: DEFAULT_SETTINGS.targetCrossings,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
};

export const saveSettings = (settings: GameSettings): void => {
  if (hasStorage()) window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
};

const parseLevelArray = (value: string | null): LevelData[] => {
  try {
    const parsed = JSON.parse(value ?? '[]') as unknown;
    return Array.isArray(parsed) ? parsed.filter((level): level is LevelData => (
      Boolean(level)
      && typeof level === 'object'
      && Number.isFinite(Number((level as LevelData).levelId))
      && Array.isArray((level as LevelData).activeCells)
      && Array.isArray((level as LevelData).solutionPath)
    )).map(withDefaultAlgorithm) : [];
  } catch {
    return [];
  }
};

export const loadLevelCollection = (bundledLevels: LevelData[]): LevelData[] => {
  if (!hasStorage()) return bundledLevels.map((level) => ({ ...level }));
  const storedValue = window.localStorage.getItem(LEVEL_COLLECTION_KEY);
  if (storedValue !== null) {
    return parseLevelArray(storedValue).sort((left, right) => left.levelId - right.levelId);
  }
  return bundledLevels.map((level) => ({ ...level }));
};

export const saveLevelCollection = (levels: LevelData[]): void => {
  const normalized = [...levels]
    .sort((left, right) => left.levelId - right.levelId)
    .map((level) => ({ ...level }));
  if (hasStorage()) window.localStorage.setItem(LEVEL_COLLECTION_KEY, JSON.stringify(normalized));
};

const normalizeCompletedArtworkLevelIds = (value: unknown): number[] => (
  Array.isArray(value)
    ? Array.from(new Set(value.filter((levelId): levelId is number => (
        Number.isInteger(levelId) && STORYBOOK_ARTWORK_LEVEL_IDS.has(levelId)
      )))).sort((left, right) => left - right)
    : []
);

export const loadCompletedArtworkLevelIds = (): Set<number> => {
  if (!hasStorage()) return new Set();
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORYBOOK_ARTWORK_KEY) ?? '[]') as unknown;
    return new Set(normalizeCompletedArtworkLevelIds(stored));
  } catch {
    return new Set();
  }
};

export const saveCompletedArtworkLevelIds = (levelIds: ReadonlySet<number>): void => {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(
      STORYBOOK_ARTWORK_KEY,
      JSON.stringify(normalizeCompletedArtworkLevelIds([...levelIds])),
    );
  } catch {
    // Storybook progress remains available for the current session when storage is unavailable.
  }
};

const normalizeCoinBalance = (value: unknown): number => {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) return 0;
  return Math.max(0, Math.min(Number.MAX_SAFE_INTEGER, Math.floor(numericValue)));
};

const isRewardedLevelKey = (value: unknown): value is string => (
  typeof value === 'string'
  && /^(drawing|puzzle|puzzle2|puzzle3):(0|[1-9]\d*)$/.test(value)
  && Number.isSafeInteger(Number(value.slice(value.indexOf(':') + 1)))
);

const normalizeRewardedLevelKeys = (value: unknown): string[] => (
  Array.isArray(value)
    ? Array.from(new Set(value.filter(isRewardedLevelKey))).sort()
    : []
);

const normalizeCoinWallet = (value: unknown): CoinWallet => {
  if (!value || typeof value !== 'object') return { balance: 0, rewardedLevelKeys: [] };
  const stored = value as Partial<CoinWallet>;
  return {
    balance: normalizeCoinBalance(stored.balance),
    rewardedLevelKeys: normalizeRewardedLevelKeys(stored.rewardedLevelKeys),
  };
};

export const loadCoinWallet = (): CoinWallet => {
  if (!hasStorage()) return { balance: 0, rewardedLevelKeys: [] };
  try {
    return normalizeCoinWallet(JSON.parse(window.localStorage.getItem(COIN_WALLET_KEY) ?? '{}'));
  } catch {
    return { balance: 0, rewardedLevelKeys: [] };
  }
};

export const saveCoinWallet = (wallet: CoinWallet): void => {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(COIN_WALLET_KEY, JSON.stringify(normalizeCoinWallet(wallet)));
  } catch {
    // The in-memory wallet still reflects the earned reward when storage is unavailable.
  }
};

export const loadBuiltInLevels = async (): Promise<LevelData[]> => {
  const response = await fetch('./levels/levels.json');
  if (!response.ok) throw new Error('Unable to load level collection');
  const payload = await response.json() as unknown;
  return decodeCompactLevelCollection(payload, false)
    .map((level): LevelData => ({
      ...level,
      pathSource: 'generated',
      algorithm: {
        id: 'algorithm-4',
        parameters: {},
      },
      custom: false,
    }))
    .sort((left, right) => left.levelId - right.levelId);
};

export const getNextLevelId = (levels: LevelData[]): number => {
  const used = new Set(levels.map((level) => level.levelId));
  let id = 1;
  while (used.has(id)) id += 1;
  return id;
};
