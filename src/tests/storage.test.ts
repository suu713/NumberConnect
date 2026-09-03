import { describe, expect, it, vi } from 'vitest';
import {
  loadBuiltInLevels,
  loadCoinWallet,
  loadCompletedArtworkLevelIds,
  loadLevelCollection,
  loadSettings,
  saveCompletedArtworkLevelIds,
  saveCoinWallet,
  saveLevelCollection,
} from '../game/storage';
import { BoardShape, DEFAULT_SETTINGS, type LevelData } from '../game/types';

const makeLevel = (levelId: number, custom = false): LevelData => ({
  levelId,
  boardShape: BoardShape.Square,
  rows: 1,
  columns: 1,
  activeCells: [{ x: 0, y: 0 }],
  solutionPath: [{ x: 0, y: 0 }],
  algorithm: {
    id: 'algorithm-2',
    parameters: {},
  },
  custom,
});

describe('game settings migration', () => {
  it('keeps level mode and ignores removed procedural settings', () => {
    const getItem = vi.fn(() => JSON.stringify({
      shape: BoardShape.Hex,
      hiddenPercent: 90,
      maxHiddenRun: 12,
      targetCrossings: 20,
      selectedLevelId: 4,
      showNextNumber: false,
    }));
    vi.stubGlobal('window', { localStorage: { getItem } });

    try {
      const settings = loadSettings();
      expect(settings).toMatchObject({
        shape: BoardShape.Level,
        hiddenPercent: DEFAULT_SETTINGS.hiddenPercent,
        maxHiddenRun: DEFAULT_SETTINGS.maxHiddenRun,
        targetCrossings: DEFAULT_SETTINGS.targetCrossings,
        selectedLevelId: 4,
        gameplayMode: DEFAULT_SETTINGS.gameplayMode,
        selectedPuzzleLevelId: DEFAULT_SETTINGS.selectedPuzzleLevelId,
        selectedPuzzle2LevelId: DEFAULT_SETTINGS.selectedPuzzle2LevelId,
        selectedPuzzle3LevelId: DEFAULT_SETTINGS.selectedPuzzle3LevelId,
        showNextNumber: false,
        showDifficultyScore: false,
        inputMode: DEFAULT_SETTINGS.inputMode,
        touchPreviewSize: DEFAULT_SETTINGS.touchPreviewSize,
        touchPreviewFollowsPointer: DEFAULT_SETTINGS.touchPreviewFollowsPointer,
      });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('migrates saved small-window preferences', () => {
    const getItem = vi.fn(() => JSON.stringify({
      touchPreviewEnabled: false,
      touchPreviewFollowsPointer: true,
    }));
    vi.stubGlobal('window', { localStorage: { getItem } });

    try {
      expect(loadSettings()).toMatchObject({
        touchPreviewSize: 'off',
        touchPreviewFollowsPointer: true,
      });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('loads the persistent zoomed board preview mode', () => {
    const getItem = vi.fn(() => JSON.stringify({ touchPreviewSize: 'zoom' }));
    vi.stubGlobal('window', { localStorage: { getItem } });

    try {
      expect(loadSettings().touchPreviewSize).toBe('zoom');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('defaults optional playfield overlays off and restores an explicit score preference', () => {
    const getItem = vi.fn()
      .mockReturnValueOnce('{}')
      .mockReturnValueOnce(JSON.stringify({ showDifficultyScore: true }));
    vi.stubGlobal('window', { localStorage: { getItem } });

    try {
      expect(loadSettings()).toMatchObject({
        showDifficultyScore: false,
        touchPreviewSize: 'off',
      });
      expect(loadSettings().showDifficultyScore).toBe(true);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('loads a valid input mode and falls back from an invalid one', () => {
    const getItem = vi.fn()
      .mockReturnValueOnce(JSON.stringify({ inputMode: 'auto-click' }))
      .mockReturnValueOnce(JSON.stringify({ inputMode: 'click' }))
      .mockReturnValueOnce(JSON.stringify({ inputMode: 'keyboard' }));
    vi.stubGlobal('window', { localStorage: { getItem } });

    try {
      expect(loadSettings().inputMode).toBe('auto-click');
      expect(loadSettings().inputMode).toBe('click');
      expect(loadSettings().inputMode).toBe('drag');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('loads a valid gameplay mode and falls back from an invalid one', () => {
    const getItem = vi.fn()
      .mockReturnValueOnce(JSON.stringify({ gameplayMode: 'puzzle', selectedPuzzleLevelId: 5 }))
      .mockReturnValueOnce(JSON.stringify({ gameplayMode: 'puzzle2', selectedPuzzle2LevelId: 3 }))
      .mockReturnValueOnce(JSON.stringify({ gameplayMode: 'puzzle3', selectedPuzzle3LevelId: 8 }))
      .mockReturnValueOnce(JSON.stringify({ gameplayMode: 'arcade', selectedPuzzleLevelId: 4 }));
    vi.stubGlobal('window', { localStorage: { getItem } });

    try {
      expect(loadSettings()).toMatchObject({ gameplayMode: 'puzzle', selectedPuzzleLevelId: 5 });
      expect(loadSettings()).toMatchObject({ gameplayMode: 'puzzle2', selectedPuzzle2LevelId: 3 });
      expect(loadSettings()).toMatchObject({ gameplayMode: 'puzzle3', selectedPuzzle3LevelId: 8 });
      expect(loadSettings()).toMatchObject({
        gameplayMode: DEFAULT_SETTINGS.gameplayMode,
        selectedPuzzleLevelId: 4,
      });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('drops the removed collection presentation preference from legacy saves', () => {
    const getItem = vi.fn(() => JSON.stringify({ collectionPresentation: 'adjusted' }));
    vi.stubGlobal('window', { localStorage: { getItem } });

    try {
      expect(loadSettings()).not.toHaveProperty('collectionPresentation');
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('level collection migration', () => {
  it('ignores the obsolete v2 collection and starts from the new bundled levels', () => {
    const bundled = [makeLevel(1)];
    const getItem = vi.fn((key: string) => (
      key === 'number-connect.level-collection.v2'
        ? JSON.stringify([makeLevel(9, true)])
        : null
    ));
    vi.stubGlobal('window', { localStorage: { getItem } });

    try {
      expect(loadLevelCollection(bundled)).toEqual(bundled);
      expect(getItem).toHaveBeenCalledWith('number-connect.level-collection.v3');
      expect(getItem).not.toHaveBeenCalledWith('number-connect.level-collection.v2');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('loads and saves editor changes with the v3 collection key', () => {
    const stored = [makeLevel(7, true)];
    const getItem = vi.fn((key: string) => (
      key === 'number-connect.level-collection.v3' ? JSON.stringify(stored) : null
    ));
    const setItem = vi.fn();
    vi.stubGlobal('window', { localStorage: { getItem, setItem } });

    try {
      expect(loadLevelCollection([makeLevel(1)])).toEqual(stored);
      saveLevelCollection(stored);
      expect(setItem).toHaveBeenCalledWith(
        'number-connect.level-collection.v3',
        JSON.stringify(stored),
      );
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('treats exported bundled levels as official campaign levels', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({
      ok: true,
      json: async () => [{ data: [[1]] }],
    })));

    try {
      await expect(loadBuiltInLevels()).resolves.toMatchObject([{
        levelId: 1,
        pathSource: 'generated',
        algorithm: { id: 'algorithm-4' },
        custom: false,
      }]);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('storybook artwork progress', () => {
  it('loads only completed storybook artwork levels without duplicates', () => {
    const getItem = vi.fn(() => JSON.stringify([6, 4, 4, 2, '5', 99]));
    vi.stubGlobal('window', { localStorage: { getItem } });

    try {
      expect([...loadCompletedArtworkLevelIds()]).toEqual([4, 6]);
      expect(getItem).toHaveBeenCalledWith('number-connect.storybook-artworks.v1');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('falls back to no unlocked artwork when saved progress is invalid', () => {
    vi.stubGlobal('window', { localStorage: { getItem: vi.fn(() => '{broken') } });

    try {
      expect([...loadCompletedArtworkLevelIds()]).toEqual([]);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('saves supported artwork levels in stable order', () => {
    const setItem = vi.fn();
    vi.stubGlobal('window', { localStorage: { setItem } });

    try {
      saveCompletedArtworkLevelIds(new Set([6, 99, 5, 4]));
      expect(setItem).toHaveBeenCalledWith(
        'number-connect.storybook-artworks.v1',
        JSON.stringify([4, 5, 6]),
      );
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('coin wallet', () => {
  it('loads a normalized balance and unique campaign reward keys', () => {
    const getItem = vi.fn(() => JSON.stringify({
      balance: 57.8,
      rewardedLevelKeys: [
        'puzzle:2',
        'puzzle2:2',
        'puzzle3:7',
        'drawing:0',
        'puzzle:2',
        'daily:2026-07-01',
        'drawing:-1',
        'drawing:9007199254740992',
      ],
    }));
    vi.stubGlobal('window', { localStorage: { getItem } });

    try {
      expect(loadCoinWallet()).toEqual({
        balance: 57,
        rewardedLevelKeys: ['drawing:0', 'puzzle2:2', 'puzzle3:7', 'puzzle:2'],
      });
      expect(getItem).toHaveBeenCalledWith('number-connect.coin-wallet.v1');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('falls back to an empty wallet when saved data is invalid', () => {
    vi.stubGlobal('window', { localStorage: { getItem: vi.fn(() => '{broken') } });

    try {
      expect(loadCoinWallet()).toEqual({ balance: 0, rewardedLevelKeys: [] });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('saves a stable, sanitized wallet', () => {
    const setItem = vi.fn();
    vi.stubGlobal('window', { localStorage: { setItem } });

    try {
      saveCoinWallet({
        balance: 41.9,
        rewardedLevelKeys: [
          'puzzle:5',
          'puzzle2:5',
          'puzzle3:5',
          'drawing:1',
          'puzzle:5',
          'invalid',
        ],
      });
      expect(setItem).toHaveBeenCalledWith(
        'number-connect.coin-wallet.v1',
        JSON.stringify({
          balance: 41,
          rewardedLevelKeys: ['drawing:1', 'puzzle2:5', 'puzzle3:5', 'puzzle:5'],
        }),
      );
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
