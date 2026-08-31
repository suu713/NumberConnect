import { BoardShape, type Cell, type LevelData } from './types';

export const PUZZLE2_LEVEL_THIRTEEN_ID = 13;

export const PUZZLE2_LEVEL_THIRTEEN_STAGE_DEFINITIONS = [
  { columns: 3, rows: 4, numberOffset: 0, progressOffset: 0 },
  { columns: 5, rows: 5, numberOffset: 0, progressOffset: 12 },
] as const;

// Row-major number layouts reconstructed from the two supplied references.
// Hidden circles still keep their authored number here so the complete path is
// deterministic; the matching hidden-number lists control what the player sees.
const PUZZLE2_LEVEL_THIRTEEN_NUMBER_LAYOUTS = [
  [
    [4, 3, 12],
    [5, 2, 11],
    [6, 1, 10],
    [7, 8, 9],
  ],
  [
    [24, 25, 4, 8, 7],
    [23, 3, 9, 5, 6],
    [22, 2, 1, 10, 12],
    [21, 18, 17, 13, 11],
    [19, 20, 16, 15, 14],
  ],
] as const;

const PUZZLE2_LEVEL_THIRTEEN_HIDDEN_NUMBERS = [
  [2, 4, 5, 7, 8, 10, 11],
  [3, 4, 5, 7, 9, 10, 14, 17, 19, 21, 24],
] as const;

const createSolutionPath = (
  numberLayout: readonly (readonly number[])[],
): Cell[] => {
  const cellCount = numberLayout.reduce((total, row) => total + row.length, 0);
  const solutionPath = Array.from({ length: cellCount }, () => ({ x: 0, y: 0 }));
  numberLayout.forEach((row, y) => {
    row.forEach((number, x) => {
      solutionPath[number - 1] = { x, y };
    });
  });
  return solutionPath;
};

export const createPuzzle2Level13Stages = (): LevelData[] => (
  PUZZLE2_LEVEL_THIRTEEN_STAGE_DEFINITIONS.map((definition, stageIndex) => {
    const solutionPath = createSolutionPath(
      PUZZLE2_LEVEL_THIRTEEN_NUMBER_LAYOUTS[stageIndex],
    );
    return {
      levelId: PUZZLE2_LEVEL_THIRTEEN_ID,
      boardShape: BoardShape.Square,
      columns: definition.columns,
      rows: definition.rows,
      activeCells: Array.from(
        { length: definition.columns * definition.rows },
        (_, index) => ({
          x: index % definition.columns,
          y: Math.floor(index / definition.columns),
        }),
      ),
      solutionPath,
      pathSource: 'manual',
      hiddenCells: PUZZLE2_LEVEL_THIRTEEN_HIDDEN_NUMBERS[stageIndex].map(
        (number) => ({ ...solutionPath[number - 1] }),
      ),
      hiddenPowerUps: stageIndex === 0 ? ['paint-bucket'] : undefined,
      powerUpTutorial: stageIndex === 0
        ? {
            powerUp: 'watercolor-brush',
            targetNumber: 2,
            message: '显示下一个空白数字！',
            completionMessage: '继续连接所有数字！',
          }
        : {
            powerUp: 'paint-bucket',
            targetNumber: 3,
            message: '显示空白最多的3×3区域内所有数字！',
            completionMessage: '继续连接所有数字！',
          },
      custom: false,
    };
  })
);
