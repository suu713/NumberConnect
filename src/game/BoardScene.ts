import Phaser from 'phaser';
import { COLLECTION_ARTWORK_NAMES } from '../gameplay/collection/collectionArtwork';
import {
  buildBoardNeighborhoodPreview,
  calculateHeldCellScore,
} from './boardNeighborhood';
import {
  baseCellRadiusForStep,
  CELL_GLOW_RADIUS_MARGIN,
  CELL_GLOW_STROKE_WIDTH,
  CELL_HINT_MAX_SCALE,
  CELL_RADIUS_SCALE,
  maximumStepForExtent,
  numberFontSizeForBoard,
} from './boardSizing';
import {
  BOARD_BASE_DROP_DURATION_MS,
  BOARD_BASE_DROP_MAX_STAGGER_MS,
  BOARD_BASE_DROP_WINDOW_MS,
  BOARD_NUMBER_PHASE_GAP_MS,
  BOARD_NUMBER_REVEAL_DURATION_MS,
  BOARD_NUMBER_REVEAL_MAX_STAGGER_MS,
  BOARD_NUMBER_REVEAL_WINDOW_MS,
  boardEntranceStagger,
  orderBoardBasesForEntrance,
  orderBoardNumbersForEntrance,
} from './boardEntrance';
import { calculateBoardViewportLayout } from './boardViewport';
import { ConnectionProgress, type ConnectionAction, type ConnectionFailure } from './connectionProgress';
import {
  dragJudgmentMode,
  shouldHandleDragAction,
  shouldShowDragQuestion,
} from './dragJudgment';
import { findSwappableHiddenPairs } from './hiddenSwap';
import {
  advanceLongConnectionCharge,
  LONG_CONNECTION_MAX_STEPS,
  rollbackLongConnectionCharge,
} from './longConnectionCharge';
import { PathCompletionSolver } from './pathCompletionSolver';
import {
  createPuzzle2ChargeState,
  isPuzzle2ChargeVisible,
  updatePuzzle2Charge,
  type Puzzle2ChargeState,
} from './puzzle2Charge';
import {
  createPuzzle3ChargeState,
  isPuzzle3ChargeVisible,
  updatePuzzle3Charge,
  type Puzzle3ChargeState,
} from './puzzle3Charge';
import {
  createPuzzle2Level12ChargeState,
  PUZZLE2_LEVEL_TWELVE_ID,
  updatePuzzle2Level12Charge,
  type Puzzle2Level12ChargePulse,
  type Puzzle2Level12ChargeState,
} from './puzzle2Level12Charge';
import {
  isPuzzle2Level12Material,
  PUZZLE2_LEVEL12_MATERIAL_GEOMETRY,
  PUZZLE2_LEVEL12_MATERIAL_TEXT_COLOR,
  PUZZLE2_LEVEL12_MATERIAL_VISUALS,
  puzzle2Level12MaterialColor,
  type Puzzle2Level12Material,
} from './puzzle2Level12Materials';
import { projectCell } from './topology';
import {
  BoardShape,
  backgroundUrl,
  cellKey,
  usesClickInput,
  type BoardCollectibleKind,
  type BoardCollectibleReward,
  type BoardSessionInput,
  type Cell,
  type PuzzleBallMaterial,
} from './types';
import { levelBallColor } from './levelTheme';

type CellShape = Phaser.GameObjects.Arc | Phaser.GameObjects.Polygon;

interface CellView {
  cell: Cell;
  index: number;
  x: number;
  y: number;
  liquidRing: CellShape;
  depthSurface: Phaser.GameObjects.Graphics;
  circle: CellShape;
  materialSurface?: Phaser.GameObjects.Graphics;
  hollowRing: CellShape;
  glow: CellShape;
  label: Phaser.GameObjects.Text;
  paletteMarker?: Phaser.GameObjects.Container;
  boardMarker?: Phaser.GameObjects.Container;
  brushMarker?: Phaser.GameObjects.Container;
  extraMarker?: Phaser.GameObjects.Container;
  bonusMarker?: Phaser.GameObjects.Container;
  collectibleMarker?: Phaser.GameObjects.Container;
  collectibleFlipEnabled: boolean;
  collectibleRevealed: boolean;
  collectibleCollected: boolean;
  collectibleFlipAnimating: boolean;
  questionMark: Phaser.GameObjects.Text;
  questionShown: boolean;
}

interface BoardView {
  root: Phaser.GameObjects.Container;
  panel: Phaser.GameObjects.Rectangle;
  solutionLines: Phaser.GameObjects.Graphics;
  lines: Phaser.GameObjects.Graphics;
  pointerLine: Phaser.GameObjects.Graphics;
  choiceScore: Phaser.GameObjects.Text;
  cells: Map<string, CellView>;
  radius: number;
  step: number;
  numberFontSize: number;
  centerX: number;
  centerY: number;
  panelWidth: number;
  panelHeight: number;
  ballColor: number;
  tutorialTrace?: TutorialTraceView;
  tutorialCompletionIdleHint?: TutorialTraceView;
  tutorialInstruction?: TutorialInstructionView;
  tutorialFocus?: TutorialFocusView;
}

interface TutorialTraceView {
  container: Phaser.GameObjects.Container;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

interface TutorialInstructionView {
  container: Phaser.GameObjects.Container;
  title: Phaser.GameObjects.Text;
  body: Phaser.GameObjects.Text;
}

interface TutorialFocusView {
  rings: Phaser.GameObjects.Container[];
  pulseTween?: Phaser.Tweens.Tween;
}

interface ConnectedCollectibleReward {
  kind: BoardCollectibleKind;
  cell: Cell;
  view: CellView;
}

interface CollectibleTweenOptions {
  scaleX?: number;
  scaleY?: number;
  alpha?: number;
  duration: number;
  ease: string;
  easeParams?: number[];
  yoyo?: boolean;
}

const COLORS = {
  text: '#ffffff',
  revealedHiddenText: '#bdd0e7',
  selectedText: '#ffffff',
  hint: 0x6bb6ff,
  consecutiveHint: 0x57d88b,
  minimumNumberHalo: 0xffe8ad,
  powerUpTarget: 0xf0a23a,
  powerUpReveal: 0x55c7ef,
  tutorialEmphasis: 0xffcb52,
  wrong: 0xf5b4bb,
};

const hexagonPoints = (radius: number): Phaser.Geom.Point[] => Array.from({ length: 6 }, (_, index) => {
  const angle = Phaser.Math.DegToRad(index * 60);
  return new Phaser.Geom.Point(radius + Math.cos(angle) * radius, radius + Math.sin(angle) * radius);
});

const METABALL_BLEND = 0.5;
const METABALL_HANDLE_LENGTH_RATE = 2.4;
const METABALL_CURVE_SAMPLES = 12;
const BOARD_HORIZONTAL_PADDING = 5;
const BOARD_VERTICAL_PADDING = 10;
const BOARD_CONTENT_SCALE = 0.94;
const AUTO_CLICK_STEP_DELAY_MS = 400;
const BOARD_ZOOM_SCALE = 1.5;
const BOARD_ZOOM_EDGE_INSET = 16;
const HIDDEN_QUESTION_ALPHA = 0.28;
const PUZZLE2_QUESTION_HINT_ALPHA = 0.58;
const HIDDEN_QUESTION_MIN_SCALE = 0.55;
const HIDDEN_QUESTION_SHOW_DURATION_MS = 170;
const HIDDEN_QUESTION_HIDE_DURATION_MS = 120;
const COLLECTIBLE_FLIP_SCALE_X = 0.055;
const WRONG_CELL_FEEDBACK_DURATION_MS = 420;
const WRONG_CELL_SHAKE_CYCLES = 2;
const TUTORIAL_INSTRUCTION_CARD_HEIGHT = 82;
const TUTORIAL_INSTRUCTION_CARD_RADIUS = 20;
const colorHex = (color: number): string =>
  `#${(color & 0xffffff).toString(16).padStart(6, '0')}`;

const readableTextColor = (color: number): string => {
  const red = (color >> 16) & 0xff;
  const green = (color >> 8) & 0xff;
  const blue = color & 0xff;
  return red * 0.299 + green * 0.587 + blue * 0.114 > 170
    ? '#19354a'
    : COLORS.selectedText;
};

const puzzleMaterialTextColor = (
  material: PuzzleBallMaterial | undefined,
  color: number,
): string => (
  isPuzzle2Level12Material(material)
    ? PUZZLE2_LEVEL12_MATERIAL_TEXT_COLOR
    : material === 'cookie' || material === 'wood'
      ? '#3b281c'
      : material === 'candy' || material === 'yarn-ball'
        ? '#263449'
        : material === 'marshmallow'
          ? '#57445a'
          : material === 'dandelion'
            ? '#5b4b22'
            : material === 'vine'
              ? '#214b36'
              : material === 'cheese-ball'
                ? '#60451a'
                : material === 'sprinkle-candy'
                  ? '#6d3048'
                  : material === 'terrazzo'
                    ? '#39485a'
                    : material === 'mother-of-pearl'
                      ? '#3f4963'
                      : material === 'sugar-crystal'
                        ? '#37465d'
                        : readableTextColor(color)
);

const liquidBallRadius = (radius: number): number => radius + Math.max(1.5, radius * 0.055);

const clampUnit = (value: number): number => Math.max(-1, Math.min(1, value));

const polarPoint = (
  originX: number,
  originY: number,
  angle: number,
  length: number,
): Phaser.Geom.Point => new Phaser.Geom.Point(
  originX + Math.cos(angle) * length,
  originY + Math.sin(angle) * length,
);

const cubicBezierPoint = (
  start: Phaser.Geom.Point,
  control1: Phaser.Geom.Point,
  control2: Phaser.Geom.Point,
  end: Phaser.Geom.Point,
  progress: number,
): Phaser.Geom.Point => {
  const inverse = 1 - progress;
  const inverseSquared = inverse * inverse;
  const progressSquared = progress * progress;
  return new Phaser.Geom.Point(
    inverseSquared * inverse * start.x
      + 3 * inverseSquared * progress * control1.x
      + 3 * inverse * progressSquared * control2.x
      + progressSquared * progress * end.x,
    inverseSquared * inverse * start.y
      + 3 * inverseSquared * progress * control1.y
      + 3 * inverse * progressSquared * control2.y
      + progressSquared * progress * end.y,
  );
};

// Geometry adapted from the Paper.js Meta Balls example:
// https://paperjs.org/examples/meta-balls/
const metaballBridgePoints = (
  firstX: number,
  firstY: number,
  firstRadius: number,
  secondX: number,
  secondY: number,
  secondRadius: number,
): Phaser.Geom.Point[] => {
  const deltaX = secondX - firstX;
  const deltaY = secondY - firstY;
  const distance = Math.hypot(deltaX, deltaY);
  if (
    firstRadius <= 0
    || secondRadius <= 0
    || distance < 0.5
    || distance <= Math.abs(firstRadius - secondRadius)
  ) return [];

  let firstOverlapAngle = 0;
  let secondOverlapAngle = 0;
  if (distance < firstRadius + secondRadius) {
    firstOverlapAngle = Math.acos(clampUnit(
      (firstRadius * firstRadius + distance * distance - secondRadius * secondRadius)
        / (2 * firstRadius * distance),
    ));
    secondOverlapAngle = Math.acos(clampUnit(
      (secondRadius * secondRadius + distance * distance - firstRadius * firstRadius)
        / (2 * secondRadius * distance),
    ));
  }

  const centerAngle = Math.atan2(deltaY, deltaX);
  const radiusAngle = Math.acos(clampUnit((firstRadius - secondRadius) / distance));
  const firstAngleA = centerAngle
    + firstOverlapAngle
    + (radiusAngle - firstOverlapAngle) * METABALL_BLEND;
  const firstAngleB = centerAngle
    - firstOverlapAngle
    - (radiusAngle - firstOverlapAngle) * METABALL_BLEND;
  const secondAngleA = centerAngle
    + Math.PI
    - secondOverlapAngle
    - (Math.PI - secondOverlapAngle - radiusAngle) * METABALL_BLEND;
  const secondAngleB = centerAngle
    - Math.PI
    + secondOverlapAngle
    + (Math.PI - secondOverlapAngle - radiusAngle) * METABALL_BLEND;

  const firstA = polarPoint(firstX, firstY, firstAngleA, firstRadius);
  const firstB = polarPoint(firstX, firstY, firstAngleB, firstRadius);
  const secondA = polarPoint(secondX, secondY, secondAngleA, secondRadius);
  const secondB = polarPoint(secondX, secondY, secondAngleB, secondRadius);
  const totalRadius = firstRadius + secondRadius;
  const endpointDistance = Math.hypot(firstA.x - secondA.x, firstA.y - secondA.y);
  let handleScale = Math.min(
    METABALL_BLEND * METABALL_HANDLE_LENGTH_RATE,
    endpointDistance / totalRadius,
  );
  handleScale *= Math.min(1, distance * 2 / totalRadius);

  const firstHandleLength = firstRadius * handleScale;
  const secondHandleLength = secondRadius * handleScale;
  const firstControlA = polarPoint(
    firstA.x,
    firstA.y,
    firstAngleA - Math.PI / 2,
    firstHandleLength,
  );
  const secondControlA = polarPoint(
    secondA.x,
    secondA.y,
    secondAngleA + Math.PI / 2,
    secondHandleLength,
  );
  const secondControlB = polarPoint(
    secondB.x,
    secondB.y,
    secondAngleB - Math.PI / 2,
    secondHandleLength,
  );
  const firstControlB = polarPoint(
    firstB.x,
    firstB.y,
    firstAngleB + Math.PI / 2,
    firstHandleLength,
  );

  const points: Phaser.Geom.Point[] = [];
  for (let sample = 0; sample <= METABALL_CURVE_SAMPLES; sample += 1) {
    points.push(cubicBezierPoint(
      firstA,
      firstControlA,
      secondControlA,
      secondA,
      sample / METABALL_CURVE_SAMPLES,
    ));
  }
  points.push(secondB);
  for (let sample = 1; sample <= METABALL_CURVE_SAMPLES; sample += 1) {
    points.push(cubicBezierPoint(
      secondB,
      secondControlB,
      firstControlB,
      firstB,
      sample / METABALL_CURVE_SAMPLES,
    ));
  }
  return points;
};

const mixRgbColor = (source: number, target: number, amount: number): number => {
  const ratio = Phaser.Math.Clamp(amount, 0, 1);
  const sourceRed = (source >> 16) & 0xff;
  const sourceGreen = (source >> 8) & 0xff;
  const sourceBlue = source & 0xff;
  const targetRed = (target >> 16) & 0xff;
  const targetGreen = (target >> 8) & 0xff;
  const targetBlue = target & 0xff;
  const red = Math.round(sourceRed + (targetRed - sourceRed) * ratio);
  const green = Math.round(sourceGreen + (targetGreen - sourceGreen) * ratio);
  const blue = Math.round(sourceBlue + (targetBlue - sourceBlue) * ratio);
  return (red << 16) | (green << 8) | blue;
};

const lightenedColor = (color: number, amount: number): number => (
  mixRgbColor(color, 0xffffff, amount)
);

const darkenedColor = (color: number, amount: number): number => (
  mixRgbColor(color, 0x071626, amount)
);

const POM_POM_IDLE_COLOR = 0xf8f7f2;
const WATER_DROP_IDLE_COLOR = 0x72d9ff;
const JELLY_COLORS = [
  0xff629f,
  0x55c8f5,
  0x9a7cf2,
  0xffad4f,
  0x57d5a1,
  0xff746d,
  0x5fa2ff,
  0xd86ee8,
] as const;
const COOKIE_COLORS = [0xdca258, 0xe5ad65, 0xd4934e] as const;
const WOOD_COLORS = [0xb97a42, 0xc88a4c, 0xa96838] as const;
const CANDY_COLORS = [
  0xff8fb7,
  0x72d8f4,
  0xffcf68,
  0xa993f3,
  0x72dcb0,
] as const;
const YARN_BALL_COLORS = [
  0xeb88ad,
  0x72aee8,
  0xe9ac59,
  0x9e8be1,
  0x67bd9e,
] as const;
const MARSHMALLOW_COLORS = [0xfff0f3, 0xf2f7ff, 0xfff6df, 0xf5edff] as const;
const DANDELION_COLORS = [0xfff6bd, 0xfff1a8, 0xfff9d6] as const;
const VINE_COLORS = [0x8bd3a1, 0x73c88f, 0x9bd9aa] as const;
const CHEESE_BALL_COLORS = [0xffdd7d, 0xffe591, 0xf8cf68] as const;
const SPRINKLE_CANDY_COLORS = [0xffaac1, 0xffb5ca, 0xff9fbd] as const;
const TERRAZZO_COLORS = [0xf3eadf, 0xe8f2ee, 0xf4e7ec] as const;
const MOTHER_OF_PEARL_COLORS = [0xe9f5ff, 0xf5ecff, 0xe8fff5] as const;
const SUGAR_CRYSTAL_COLORS = [0xdff5ff, 0xeee7ff, 0xffedf5] as const;

const puzzleMaterialCellColor = (
  material: PuzzleBallMaterial | undefined,
  cellIndex: number,
  fallbackColor: number,
): number => {
  if (isPuzzle2Level12Material(material)) return puzzle2Level12MaterialColor(cellIndex);
  if (material === 'pom-pom') return POM_POM_IDLE_COLOR;
  if (material === 'water-drop') return WATER_DROP_IDLE_COLOR;
  if (material === 'jelly') return JELLY_COLORS[cellIndex % JELLY_COLORS.length];
  if (material === 'cookie') return COOKIE_COLORS[cellIndex % COOKIE_COLORS.length];
  if (material === 'wood') return WOOD_COLORS[cellIndex % WOOD_COLORS.length];
  if (material === 'candy') return CANDY_COLORS[cellIndex % CANDY_COLORS.length];
  if (material === 'yarn-ball') {
    return YARN_BALL_COLORS[cellIndex % YARN_BALL_COLORS.length];
  }
  if (material === 'marshmallow') {
    return MARSHMALLOW_COLORS[cellIndex % MARSHMALLOW_COLORS.length];
  }
  if (material === 'dandelion') {
    return DANDELION_COLORS[cellIndex % DANDELION_COLORS.length];
  }
  if (material === 'vine') return VINE_COLORS[cellIndex % VINE_COLORS.length];
  if (material === 'cheese-ball') {
    return CHEESE_BALL_COLORS[cellIndex % CHEESE_BALL_COLORS.length];
  }
  if (material === 'sprinkle-candy') {
    return SPRINKLE_CANDY_COLORS[cellIndex % SPRINKLE_CANDY_COLORS.length];
  }
  if (material === 'terrazzo') return TERRAZZO_COLORS[cellIndex % TERRAZZO_COLORS.length];
  if (material === 'mother-of-pearl') {
    return MOTHER_OF_PEARL_COLORS[cellIndex % MOTHER_OF_PEARL_COLORS.length];
  }
  if (material === 'sugar-crystal') {
    return SUGAR_CRYSTAL_COLORS[cellIndex % SUGAR_CRYSTAL_COLORS.length];
  }
  return fallbackColor;
};

const puzzleIdleCellColor = (
  session: BoardSessionInput,
  cellIndex: number,
  fallbackColor: number,
): number => {
  const materialColor = puzzleMaterialCellColor(
    session.puzzleBallMaterial,
    cellIndex,
    fallbackColor,
  );
  if (session.emphasizeEndpointCells !== true) return materialColor;

  const lastIndex = session.level.solutionPath.length - 1;
  if (cellIndex === 0 || cellIndex === lastIndex) {
    return mixRgbColor(materialColor, 0x000000, 0.46);
  }
  return lightenedColor(materialColor, 0.52);
};

const puzzleMaterialOutlineColor = (
  material: PuzzleBallMaterial | undefined,
  color: number,
): number => {
  if (isPuzzle2Level12Material(material)) {
    return darkenedColor(color, PUZZLE2_LEVEL12_MATERIAL_VISUALS[material].edgeDarken);
  }
  if (material === 'pom-pom') return darkenedColor(color, 0.32);
  if (material === 'water-drop') return darkenedColor(color, 0.2);
  if (material === 'cookie') return darkenedColor(color, 0.34);
  if (material === 'wood') return darkenedColor(color, 0.42);
  if (material === 'candy') return darkenedColor(color, 0.2);
  if (material === 'yarn-ball') return darkenedColor(color, 0.3);
  if (material === 'marshmallow') return darkenedColor(color, 0.16);
  if (material === 'dandelion') return darkenedColor(color, 0.2);
  if (material === 'vine') return darkenedColor(color, 0.36);
  if (material === 'cheese-ball') return darkenedColor(color, 0.26);
  if (material === 'sprinkle-candy') return darkenedColor(color, 0.16);
  if (material === 'terrazzo') return darkenedColor(color, 0.2);
  if (material === 'mother-of-pearl') return darkenedColor(color, 0.14);
  if (material === 'sugar-crystal') return darkenedColor(color, 0.2);
  return color;
};

const puzzleMaterialBaseAlpha = (material?: PuzzleBallMaterial): number => {
  if (material === 'water-drop') return 0.42;
  if (material === 'glass-bead') return 0.3;
  if (material === 'jelly') return 0.5;
  if (material === 'pom-pom') return 0.92;
  if (material === 'candy') return 0.86;
  if (material === 'yarn-ball') return 0.96;
  if (material === 'marshmallow' || material === 'dandelion') return 0.94;
  if (material === 'sprinkle-candy') return 0.96;
  if (material === 'mother-of-pearl') return 0.78;
  if (material === 'sugar-crystal') return 0.88;
  return 1;
};

const puzzleMaterialRingAlpha = (material?: PuzzleBallMaterial): number => {
  if (material === 'water-drop') return 0.62;
  if (material === 'glass-bead') return 0.46;
  if (material === 'jelly') return 0.68;
  if (material === 'cookie' || material === 'wood') return 0.9;
  if (material === 'candy') return 0.72;
  if (material === 'yarn-ball') return 0.86;
  if (material === 'marshmallow' || material === 'dandelion') return 0.84;
  if (material === 'vine' || material === 'cheese-ball') return 0.9;
  if (material === 'sprinkle-candy') return 0.8;
  if (material === 'terrazzo') return 0.9;
  if (material === 'mother-of-pearl') return 0.62;
  if (material === 'sugar-crystal') return 0.72;
  return 1;
};

const drawCellDepthSurface = (
  graphics: Phaser.GameObjects.Graphics,
  color: number,
  radius: number,
  material?: PuzzleBallMaterial,
): void => {
  graphics.clear();
  const softMaterial = material === 'pom-pom'
    || material === 'yarn-ball'
    || material === 'marshmallow'
    || material === 'dandelion';
  const shadow = darkenedColor(color, softMaterial ? 0.28 : 0.5);

  if (isPuzzle2Level12Material(material)) {
    const geometry = PUZZLE2_LEVEL12_MATERIAL_GEOMETRY;
    graphics.fillStyle(darkenedColor(color, .2), geometry.contactShadowAlpha);
    graphics.fillEllipse(
      0,
      radius * geometry.contactShadowOffsetY,
      radius * geometry.contactShadowWidthScale,
      radius * geometry.contactShadowHeightScale,
    );
    graphics.fillStyle(lightenedColor(color, .08), .12);
    graphics.fillEllipse(
      -radius * .025,
      -radius * .035,
      radius * 1.94,
      radius * 1.92,
    );
    return;
  }

  if (softMaterial) {
    // Plush fibres need only a soft contact shadow. A pale rim reads as the
    // unwanted white stitching that connected wool deliberately avoids.
    graphics.fillStyle(shadow, 0.13);
    graphics.fillEllipse(0, radius * 0.15, radius * 2.34, radius * 2.2);
    return;
  }

  // Two slightly offset silhouettes create a short contact edge instead of a
  // detached drop shadow: light catches the upper lip while the lower edge
  // settles into the pale board surface.
  graphics.fillStyle(shadow, material ? 0.17 : 0.14);
  graphics.fillEllipse(0, radius * 0.1, radius * 2.16, radius * 2.1);
  graphics.fillStyle(0xffffff, material ? 0.42 : 0.5);
  graphics.fillEllipse(0, -radius * 0.055, radius * 2.05, radius * 2.03);
};

const drawEmptyCellDepthSurface = (
  graphics: Phaser.GameObjects.Graphics,
  radius: number,
): void => {
  graphics.clear();

  // Hidden cells use a pearl-like dome: a cool perimeter gradually rolls into
  // a broad white highlight. Many close layers keep the Canvas renderer from
  // showing the flat concentric ledges of the previous socket treatment.
  graphics.fillStyle(0x8090a0, 0.055);
  graphics.fillEllipse(0, radius * 0.045, radius * 2.02, radius * 2.02);

  const layerCount = 24;
  const edgeColor = 0xd5dde3;
  for (let layer = 0; layer < layerCount; layer += 1) {
    const progress = layer / (layerCount - 1);
    const layerRadius = radius * (1 - progress * 0.76);
    const highlightProgress = Math.pow(progress, 0.68);
    const layerColor = mixRgbColor(edgeColor, 0xffffff, highlightProgress);
    const highlightShift = radius * progress;
    graphics.fillStyle(layerColor, 1);
    graphics.fillCircle(
      highlightShift * 0.085,
      highlightShift * 0.07,
      layerRadius,
    );
  }

  graphics.fillStyle(0xffffff, 0.36);
  graphics.fillEllipse(
    radius * 0.12,
    radius * 0.1,
    radius * 0.54,
    radius * 0.46,
  );
};

const drawStandardOrbSurface = (
  graphics: Phaser.GameObjects.Graphics,
  color: number,
  radius: number,
  centerX = 0,
  centerY = 0,
): void => {
  // The bridge stays flat so adjoining colors remain clean, while each node
  // receives its own softly rolled face. This restores the rounded beads after
  // artwork colors replace the idle first-level color.
  const layerCount = 24;
  const edgeColor = darkenedColor(color, 0.16);
  const highlightColor = lightenedColor(color, 0.24);
  for (let layer = 0; layer < layerCount; layer += 1) {
    const progress = layer / (layerCount - 1);
    const layerRadius = radius * 0.96 * (1 - progress * 0.76);
    const highlightProgress = Math.pow(progress, 0.7);
    const layerColor = mixRgbColor(edgeColor, highlightColor, highlightProgress);
    const lightShift = radius * progress;
    graphics.fillStyle(layerColor, 1);
    graphics.fillCircle(
      centerX - lightShift * 0.055,
      centerY - lightShift * 0.075,
      layerRadius,
    );
  }

  graphics.fillStyle(0xffffff, 0.16);
  graphics.fillEllipse(
    centerX - radius * 0.2,
    centerY - radius * 0.29,
    radius * 0.7,
    radius * 0.3,
  );
};

const drawPuzzle2Level12MaterialOrb = (
  graphics: Phaser.GameObjects.Graphics,
  material: Puzzle2Level12Material,
  color: number,
  radius: number,
  centerX = 0,
  centerY = 0,
): void => {
  const geometry = PUZZLE2_LEVEL12_MATERIAL_GEOMETRY;
  const settings = PUZZLE2_LEVEL12_MATERIAL_VISUALS[material];
  const edgeColor = darkenedColor(color, settings.edgeDarken);
  const faceColor = lightenedColor(color, settings.faceLighten);
  const faceRadius = radius * geometry.faceRadiusScale;

  graphics.fillStyle(edgeColor, 1);
  graphics.fillCircle(centerX, centerY, faceRadius);

  const layerCount = 12;
  for (let layer = 0; layer < layerCount; layer += 1) {
    const progress = layer / (layerCount - 1);
    const layerRadius = radius * (.91 - progress * .12);
    const layerColor = mixRgbColor(
      faceColor,
      edgeColor,
      settings.surfaceRollStrength * (1 - progress),
    );
    const lightShift = radius * progress;
    graphics.fillStyle(layerColor, 1);
    graphics.fillCircle(
      centerX - lightShift * .018,
      centerY - lightShift * .025,
      layerRadius,
    );
  }

  if (settings.highlightAlpha > 0) {
    const highlightColor = lightenedColor(color, settings.highlightLighten);
    const highlightLayers = 6;
    for (let layer = 0; layer < highlightLayers; layer += 1) {
      const progress = layer / (highlightLayers - 1);
      graphics.fillStyle(highlightColor, settings.highlightAlpha / highlightLayers);
      graphics.fillEllipse(
        centerX - radius * (material === 'level12-glazed-ceramic' ? .2 : .1),
        centerY - radius * (material === 'level12-glazed-ceramic' ? .28 : .25),
        radius * settings.highlightWidthScale * (1 - progress * .32),
        radius * settings.highlightHeightScale * (1 - progress * .4),
      );
    }
  }

  graphics.lineStyle(
    Math.max(1, radius * .042),
    edgeColor,
    settings.rimAlpha,
  );
  graphics.strokeCircle(centerX, centerY, faceRadius - Math.max(.5, radius * .02));
};

const drawCookieMaterialOrb = (
  graphics: Phaser.GameObjects.Graphics,
  color: number,
  radius: number,
  seed: number,
  centerX: number,
  centerY: number,
): void => {
  const cookieColor = mixRgbColor(
    color,
    COOKIE_COLORS[seed % COOKIE_COLORS.length],
    0.72,
  );
  const bakedEdge = darkenedColor(cookieColor, 0.3);
  const toastedSpot = darkenedColor(cookieColor, 0.16);
  const crumbLight = lightenedColor(cookieColor, 0.24);

  graphics.fillStyle(bakedEdge, 0.24);
  graphics.fillEllipse(
    centerX + radius * 0.035,
    centerY + radius * 0.12,
    radius * 2.08,
    radius * 1.98,
  );
  graphics.fillStyle(bakedEdge, 1);
  graphics.fillCircle(centerX, centerY, radius);
  graphics.fillStyle(cookieColor, 1);
  graphics.fillCircle(centerX - radius * 0.015, centerY - radius * 0.035, radius * 0.91);

  const toastedCount = radius < 28 ? 8 : 11;
  for (let spot = 0; spot < toastedCount; spot += 1) {
    const angle = spot * 2.399 + seed * 0.73;
    const distance = radius * (0.2 + ((spot * 7 + seed * 3) % 5) * 0.1);
    const spotRadius = radius * (0.025 + ((spot * 11 + seed) % 4) * 0.009);
    graphics.fillStyle(spot % 3 === 0 ? crumbLight : toastedSpot, spot % 3 === 0 ? 0.44 : 0.32);
    graphics.fillCircle(
      centerX + Math.cos(angle) * distance,
      centerY + Math.sin(angle) * distance,
      spotRadius,
    );
  }

  const chipCount = radius < 28 ? 5 : 7;
  for (let chip = 0; chip < chipCount; chip += 1) {
    const angle = chip * 2.17 + seed * 0.91;
    const distance = radius * (0.35 + ((chip * 5 + seed) % 4) * 0.075);
    const chipRadius = radius * (0.07 + ((chip * 3 + seed) % 3) * 0.015);
    const chipX = centerX + Math.cos(angle) * distance;
    const chipY = centerY + Math.sin(angle) * distance;
    graphics.fillStyle(0x5d3424, 0.94);
    graphics.fillCircle(chipX, chipY, chipRadius);
    graphics.fillStyle(0xa96a43, 0.55);
    graphics.fillCircle(
      chipX - chipRadius * 0.28,
      chipY - chipRadius * 0.3,
      chipRadius * 0.34,
    );
  }

  graphics.fillStyle(0xfff4cf, 0.25);
  graphics.fillEllipse(
    centerX - radius * 0.25,
    centerY - radius * 0.36,
    radius * 0.56,
    radius * 0.22,
  );
  graphics.lineStyle(Math.max(1, radius * 0.045), bakedEdge, 0.62);
  graphics.strokeCircle(centerX, centerY, radius * 0.96);
};

const drawWoodMaterialOrb = (
  graphics: Phaser.GameObjects.Graphics,
  color: number,
  radius: number,
  seed: number,
  centerX: number,
  centerY: number,
): void => {
  const woodColor = mixRgbColor(
    color,
    WOOD_COLORS[seed % WOOD_COLORS.length],
    0.74,
  );
  const barkColor = darkenedColor(woodColor, 0.38);
  const grainColor = darkenedColor(woodColor, 0.24);
  const sapwoodColor = lightenedColor(woodColor, 0.18);

  graphics.fillStyle(barkColor, 0.26);
  graphics.fillEllipse(
    centerX + radius * 0.04,
    centerY + radius * 0.13,
    radius * 2.08,
    radius * 1.98,
  );
  graphics.fillStyle(barkColor, 1);
  graphics.fillCircle(centerX, centerY, radius);
  graphics.fillStyle(woodColor, 1);
  graphics.fillCircle(centerX, centerY - radius * 0.025, radius * 0.91);

  graphics.lineStyle(Math.max(1, radius * 0.035), grainColor, 0.52);
  graphics.strokeEllipse(
    centerX - radius * 0.08,
    centerY - radius * 0.02,
    radius * 1.48,
    radius * 0.7,
  );
  graphics.strokeEllipse(
    centerX - radius * 0.04,
    centerY,
    radius * 1.72,
    radius * 1.14,
  );
  graphics.lineStyle(Math.max(1, radius * 0.026), sapwoodColor, 0.42);
  graphics.strokeEllipse(
    centerX - radius * 0.12,
    centerY - radius * 0.08,
    radius * 1.18,
    radius * 0.42,
  );

  const knotX = centerX + radius * (seed % 2 === 0 ? 0.47 : -0.47);
  const knotY = centerY + radius * (((seed * 7) % 5) - 2) * 0.09;
  graphics.fillStyle(grainColor, 0.48);
  graphics.fillEllipse(knotX, knotY, radius * 0.22, radius * 0.15);
  graphics.lineStyle(Math.max(1, radius * 0.027), barkColor, 0.66);
  graphics.strokeEllipse(knotX, knotY, radius * 0.34, radius * 0.23);

  graphics.fillStyle(0xffe6b5, 0.18);
  graphics.fillEllipse(
    centerX - radius * 0.27,
    centerY - radius * 0.38,
    radius * 0.56,
    radius * 0.19,
  );
  graphics.lineStyle(Math.max(1, radius * 0.05), barkColor, 0.76);
  graphics.strokeCircle(centerX, centerY, radius * 0.96);
};

const drawCandyMaterialOrb = (
  graphics: Phaser.GameObjects.Graphics,
  color: number,
  radius: number,
  seed: number,
  centerX: number,
  centerY: number,
): void => {
  const candyColor = mixRgbColor(
    color,
    CANDY_COLORS[seed % CANDY_COLORS.length],
    0.66,
  );
  const edgeColor = darkenedColor(candyColor, 0.2);
  const brightColor = lightenedColor(candyColor, 0.4);

  graphics.fillStyle(edgeColor, 0.2);
  graphics.fillEllipse(
    centerX + radius * 0.04,
    centerY + radius * 0.13,
    radius * 2.08,
    radius * 1.98,
  );
  graphics.fillStyle(edgeColor, 0.96);
  graphics.fillCircle(centerX, centerY, radius);
  graphics.fillStyle(candyColor, 1);
  graphics.fillCircle(centerX, centerY - radius * 0.025, radius * 0.91);
  graphics.fillStyle(brightColor, 0.22);
  graphics.fillEllipse(centerX, centerY - radius * 0.2, radius * 1.55, radius * 1.08);

  for (let band = -1; band <= 1; band += 1) {
    graphics.lineStyle(
      Math.max(1.4, radius * 0.105),
      band === 0 ? 0xffffff : brightColor,
      band === 0 ? 0.55 : 0.42,
    );
    graphics.beginPath();
    for (let sample = 0; sample <= 14; sample += 1) {
      const progress = sample / 14;
      const localX = (progress - 0.5) * radius * 1.48;
      const localY = band * radius * 0.34
        + Math.sin(progress * Math.PI * 1.55 + seed * 0.42 + band) * radius * 0.105;
      if (sample === 0) graphics.moveTo(centerX + localX, centerY + localY);
      else graphics.lineTo(centerX + localX, centerY + localY);
    }
    graphics.strokePath();
  }

  graphics.lineStyle(Math.max(1, radius * 0.04), 0xffffff, 0.64);
  graphics.strokeCircle(centerX - radius * 0.025, centerY - radius * 0.04, radius * 0.84);
  graphics.fillStyle(0xffffff, 0.82);
  graphics.fillEllipse(
    centerX - radius * 0.29,
    centerY - radius * 0.38,
    radius * 0.48,
    radius * 0.2,
  );
  graphics.fillStyle(0xffffff, 0.68);
  graphics.fillCircle(centerX - radius * 0.43, centerY - radius * 0.13, radius * 0.055);
};

const drawYarnBallMaterialOrb = (
  graphics: Phaser.GameObjects.Graphics,
  color: number,
  radius: number,
  seed: number,
  centerX: number,
  centerY: number,
): void => {
  const yarnColor = mixRgbColor(
    color,
    YARN_BALL_COLORS[seed % YARN_BALL_COLORS.length],
    0.64,
  );
  const shadowColor = darkenedColor(yarnColor, 0.3);
  const threadDark = darkenedColor(yarnColor, 0.2);
  const threadLight = lightenedColor(yarnColor, 0.34);

  graphics.fillStyle(shadowColor, 0.16);
  graphics.fillEllipse(
    centerX + radius * 0.02,
    centerY + radius * 0.12,
    radius * 2.12,
    radius * 2.03,
  );
  graphics.fillStyle(shadowColor, 1);
  graphics.fillCircle(centerX, centerY, radius);
  graphics.fillStyle(yarnColor, 1);
  graphics.fillCircle(centerX, centerY - radius * 0.02, radius * 0.91);

  const drawThreadCurve = (
    reverse: boolean,
    offset: number,
    strokeColor: number,
    alpha: number,
  ): void => {
    graphics.lineStyle(Math.max(1, radius * 0.045), strokeColor, alpha);
    graphics.beginPath();
    for (let sample = 0; sample <= 16; sample += 1) {
      const progress = sample / 16;
      const localX = (progress - 0.5) * radius * 1.48;
      const diagonal = (progress - 0.5) * radius * 0.84 * (reverse ? -1 : 1);
      const wave = Math.sin(progress * Math.PI * 2 + seed * 0.27 + offset) * radius * 0.08;
      const localY = diagonal + wave + offset * radius * 0.11;
      if (sample === 0) graphics.moveTo(centerX + localX, centerY + localY);
      else graphics.lineTo(centerX + localX, centerY + localY);
    }
    graphics.strokePath();
  };

  drawThreadCurve(false, -0.7, threadDark, 0.48);
  drawThreadCurve(false, 0.65, threadLight, 0.58);
  drawThreadCurve(true, -0.45, threadLight, 0.55);
  drawThreadCurve(true, 0.8, threadDark, 0.46);
  graphics.lineStyle(Math.max(1, radius * 0.036), threadLight, 0.5);
  graphics.strokeEllipse(centerX, centerY - radius * 0.04, radius * 1.58, radius * 0.58);
  graphics.lineStyle(Math.max(1, radius * 0.034), threadDark, 0.44);
  graphics.strokeEllipse(centerX, centerY + radius * 0.06, radius * 1.42, radius * 0.92);

  graphics.fillStyle(0xffffff, 0.24);
  graphics.fillEllipse(
    centerX - radius * 0.25,
    centerY - radius * 0.35,
    radius * 0.5,
    radius * 0.2,
  );
  graphics.lineStyle(Math.max(1, radius * 0.045), shadowColor, 0.54);
  graphics.strokeCircle(centerX, centerY, radius * 0.97);
};

const drawMarshmallowMaterialOrb = (
  graphics: Phaser.GameObjects.Graphics,
  color: number,
  radius: number,
  seed: number,
  centerX: number,
  centerY: number,
): void => {
  const marshmallowColor = mixRgbColor(
    color,
    MARSHMALLOW_COLORS[seed % MARSHMALLOW_COLORS.length],
    0.8,
  );
  const softEdge = darkenedColor(marshmallowColor, 0.14);
  const blush = mixRgbColor(marshmallowColor, 0xffb8c8, 0.34);

  graphics.fillStyle(softEdge, 0.14);
  graphics.fillEllipse(
    centerX + radius * 0.02,
    centerY + radius * 0.14,
    radius * 2.15,
    radius * 2.02,
  );
  const lobeCount = 10;
  graphics.fillStyle(softEdge, 0.92);
  for (let lobe = 0; lobe < lobeCount; lobe += 1) {
    const angle = lobe / lobeCount * Math.PI * 2 + seed * 0.09;
    graphics.fillCircle(
      centerX + Math.cos(angle) * radius * 0.68,
      centerY + Math.sin(angle) * radius * 0.65,
      radius * 0.32,
    );
  }
  graphics.fillStyle(marshmallowColor, 1);
  for (let lobe = 0; lobe < lobeCount; lobe += 1) {
    const angle = lobe / lobeCount * Math.PI * 2 + seed * 0.09;
    graphics.fillCircle(
      centerX + Math.cos(angle) * radius * 0.64,
      centerY + Math.sin(angle) * radius * 0.61,
      radius * 0.29,
    );
  }
  graphics.fillCircle(centerX, centerY - radius * 0.03, radius * 0.78);

  graphics.fillStyle(blush, 0.22);
  graphics.fillEllipse(
    centerX + radius * 0.17,
    centerY + radius * 0.48,
    radius * 1.18,
    radius * 0.3,
  );
  graphics.lineStyle(Math.max(1, radius * 0.033), softEdge, 0.26);
  graphics.strokeEllipse(
    centerX + radius * 0.35,
    centerY + radius * 0.2,
    radius * 0.28,
    radius * 0.16,
  );
  graphics.fillStyle(0xffffff, 0.56);
  graphics.fillEllipse(
    centerX - radius * 0.27,
    centerY - radius * 0.37,
    radius * 0.62,
    radius * 0.26,
  );
  for (let speck = 0; speck < 7; speck += 1) {
    const angle = speck * 2.31 + seed * 0.57;
    const distance = radius * (0.38 + (speck % 3) * 0.12);
    graphics.fillStyle(0xffffff, 0.38);
    graphics.fillCircle(
      centerX + Math.cos(angle) * distance,
      centerY + Math.sin(angle) * distance,
      Math.max(0.8, radius * 0.025),
    );
  }
};

const drawDandelionMaterialOrb = (
  graphics: Phaser.GameObjects.Graphics,
  color: number,
  radius: number,
  seed: number,
  centerX: number,
  centerY: number,
): void => {
  const dandelionColor = mixRgbColor(
    color,
    DANDELION_COLORS[seed % DANDELION_COLORS.length],
    0.76,
  );
  const coreColor = darkenedColor(dandelionColor, 0.16);
  const fibreColor = lightenedColor(dandelionColor, 0.72);
  const fibreCount = radius < 28 ? 24 : 30;

  graphics.fillStyle(coreColor, 0.12);
  graphics.fillEllipse(
    centerX,
    centerY + radius * 0.15,
    radius * 2.22,
    radius * 2.08,
  );
  for (let pass = 0; pass < 2; pass += 1) {
    graphics.lineStyle(
      Math.max(0.8, radius * (pass === 0 ? 0.032 : 0.02)),
      pass === 0 ? coreColor : 0xffffff,
      pass === 0 ? 0.34 : 0.72,
    );
    graphics.beginPath();
    for (let fibre = 0; fibre < fibreCount; fibre += 1) {
      const angle = fibre / fibreCount * Math.PI * 2
        + seed * 0.12
        + (((fibre * 7 + seed) % 5) - 2) * 0.018;
      const startRadius = radius * (pass === 0 ? 0.38 : 0.49);
      const endRadius = radius * (
        (pass === 0 ? 0.99 : 1.05) + ((fibre * 5 + seed) % 4) * 0.015
      );
      graphics.moveTo(
        centerX + Math.cos(angle) * startRadius,
        centerY + Math.sin(angle) * startRadius,
      );
      graphics.lineTo(
        centerX + Math.cos(angle) * endRadius,
        centerY + Math.sin(angle) * endRadius,
      );
    }
    graphics.strokePath();
  }

  graphics.fillStyle(coreColor, 0.62);
  graphics.fillCircle(centerX, centerY, radius * 0.77);
  graphics.fillStyle(dandelionColor, 0.98);
  graphics.fillCircle(centerX, centerY - radius * 0.025, radius * 0.7);
  const fluffCount = radius < 28 ? 16 : 20;
  for (let fluff = 0; fluff < fluffCount; fluff += 1) {
    const angle = fluff / fluffCount * Math.PI * 2 + seed * 0.16;
    const distance = radius * (0.55 + (fluff % 3) * 0.055);
    const fluffRadius = radius * (0.105 + (fluff % 2) * 0.025);
    graphics.fillStyle(fibreColor, 0.72);
    graphics.fillCircle(
      centerX + Math.cos(angle) * distance,
      centerY + Math.sin(angle) * distance,
      fluffRadius,
    );
  }
  for (let seedTip = 0; seedTip < 12; seedTip += 1) {
    const angle = seedTip / 12 * Math.PI * 2 + seed * 0.31;
    const distance = radius * (0.92 + (seedTip % 3) * 0.045);
    graphics.fillStyle(seedTip % 2 === 0 ? 0xffffff : fibreColor, 0.82);
    graphics.fillCircle(
      centerX + Math.cos(angle) * distance,
      centerY + Math.sin(angle) * distance,
      Math.max(1, radius * 0.04),
    );
  }
  graphics.fillStyle(0xffffff, 0.46);
  graphics.fillEllipse(
    centerX - radius * 0.24,
    centerY - radius * 0.34,
    radius * 0.58,
    radius * 0.22,
  );
};

const drawVineMaterialOrb = (
  graphics: Phaser.GameObjects.Graphics,
  color: number,
  radius: number,
  seed: number,
  centerX: number,
  centerY: number,
): void => {
  const vineColor = mixRgbColor(
    color,
    VINE_COLORS[seed % VINE_COLORS.length],
    0.76,
  );
  const vineDark = darkenedColor(vineColor, 0.43);
  const vineMid = darkenedColor(vineColor, 0.22);
  const vineRidge = lightenedColor(vineColor, 0.3);
  const leafLight = lightenedColor(vineColor, 0.36);
  const mossColor = mixRgbColor(vineColor, 0xb4ce72, 0.38);

  graphics.fillStyle(vineDark, 0.25);
  graphics.fillEllipse(
    centerX + radius * 0.03,
    centerY + radius * 0.13,
    radius * 2.1,
    radius * 2,
  );
  graphics.fillStyle(vineDark, 1);
  graphics.fillCircle(centerX, centerY, radius);
  graphics.fillStyle(darkenedColor(vineColor, 0.08), 1);
  graphics.fillCircle(centerX, centerY - radius * 0.025, radius * 0.91);

  for (let fleck = 0; fleck < 18; fleck += 1) {
    const angle = fleck * 2.37 + seed * 0.61;
    const distance = radius * (0.18 + ((fleck * 7 + seed) % 7) * 0.095);
    const fleckRadius = radius * (0.02 + (fleck % 3) * 0.012);
    graphics.fillStyle(fleck % 3 === 0 ? mossColor : vineMid, fleck % 3 === 0 ? 0.36 : 0.28);
    graphics.fillCircle(
      centerX + Math.cos(angle) * distance,
      centerY + Math.sin(angle) * distance,
      fleckRadius,
    );
  }

  const drawVineCurve = (reverse: boolean, offset: number, phase: number): void => {
    for (let pass = 0; pass < 3; pass += 1) {
      graphics.lineStyle(
        Math.max(1, radius * (pass === 0 ? 0.15 : pass === 1 ? 0.1 : 0.035)),
        pass === 0 ? vineDark : pass === 1 ? vineMid : vineRidge,
        pass === 0 ? 0.76 : pass === 1 ? 0.98 : 0.72,
      );
      graphics.beginPath();
      for (let sample = 0; sample <= 20; sample += 1) {
        const progress = sample / 20;
        const localX = (progress - 0.5) * radius * 1.58;
        const wave = Math.sin(progress * Math.PI * 2.25 + seed * 0.19 + phase)
          * radius * 0.2;
        const slope = (progress - 0.5) * radius * 0.42 * (reverse ? -1 : 1);
        const ridgeShift = pass === 2 ? -radius * 0.025 : 0;
        const localY = wave + slope + offset * radius * 0.2 + ridgeShift;
        if (sample === 0) graphics.moveTo(centerX + localX, centerY + localY);
        else graphics.lineTo(centerX + localX, centerY + localY);
      }
      graphics.strokePath();
    }
  };
  drawVineCurve(false, -0.72, 0.2);
  drawVineCurve(true, -0.22, 1.15);
  drawVineCurve(false, 0.3, 2.1);
  drawVineCurve(true, 0.76, 2.85);

  const drawLeaf = (angle: number, distance: number, size: number, light: boolean): void => {
    const leafX = centerX + Math.cos(angle) * distance;
    const leafY = centerY + Math.sin(angle) * distance;
    const axisX = Math.cos(angle + 0.7);
    const axisY = Math.sin(angle + 0.7);
    const sideX = -axisY;
    const sideY = axisX;
    const points = [
      new Phaser.Geom.Point(leafX + axisX * size, leafY + axisY * size),
      new Phaser.Geom.Point(leafX + sideX * size * 0.48, leafY + sideY * size * 0.48),
      new Phaser.Geom.Point(leafX - axisX * size, leafY - axisY * size),
      new Phaser.Geom.Point(leafX - sideX * size * 0.48, leafY - sideY * size * 0.48),
    ];
    graphics.fillStyle(light ? leafLight : vineDark, light ? 0.86 : 0.68);
    graphics.fillPoints(points, true, true);
    graphics.lineStyle(Math.max(0.7, radius * 0.02), light ? vineMid : vineRidge, 0.64);
    graphics.beginPath();
    graphics.moveTo(leafX - axisX * size * 0.72, leafY - axisY * size * 0.72);
    graphics.lineTo(leafX + axisX * size * 0.72, leafY + axisY * size * 0.72);
    graphics.strokePath();
  };
  for (let leaf = 0; leaf < 10; leaf += 1) {
    const angle = leaf / 10 * Math.PI * 2 + seed * 0.37;
    drawLeaf(
      angle,
      radius * (0.48 + (leaf % 3) * 0.1),
      radius * (0.105 + (leaf % 2) * 0.025),
      leaf % 2 === 0,
    );
  }

  for (let notch = 0; notch < 12; notch += 1) {
    const angle = notch * 1.83 + seed * 0.48;
    const distance = radius * (0.32 + (notch % 4) * 0.12);
    const notchX = centerX + Math.cos(angle) * distance;
    const notchY = centerY + Math.sin(angle) * distance;
    const dashX = Math.cos(angle + 0.8) * radius * 0.055;
    const dashY = Math.sin(angle + 0.8) * radius * 0.055;
    graphics.lineStyle(Math.max(0.8, radius * 0.025), notch % 2 === 0 ? vineRidge : vineDark, 0.58);
    graphics.beginPath();
    graphics.moveTo(notchX - dashX, notchY - dashY);
    graphics.lineTo(notchX + dashX, notchY + dashY);
    graphics.strokePath();
  }

  graphics.lineStyle(Math.max(1, radius * 0.052), vineDark, 0.78);
  graphics.strokeCircle(centerX, centerY, radius * 0.96);
};

const drawCheeseBallMaterialOrb = (
  graphics: Phaser.GameObjects.Graphics,
  color: number,
  radius: number,
  seed: number,
  centerX: number,
  centerY: number,
): void => {
  const cheeseColor = mixRgbColor(
    color,
    CHEESE_BALL_COLORS[seed % CHEESE_BALL_COLORS.length],
    0.78,
  );
  const rindColor = darkenedColor(cheeseColor, 0.24);
  const holeColor = darkenedColor(cheeseColor, 0.3);

  graphics.fillStyle(rindColor, 0.22);
  graphics.fillEllipse(
    centerX + radius * 0.04,
    centerY + radius * 0.14,
    radius * 2.08,
    radius * 1.98,
  );
  graphics.fillStyle(rindColor, 1);
  graphics.fillCircle(centerX, centerY, radius);
  graphics.fillStyle(cheeseColor, 1);
  graphics.fillCircle(centerX, centerY - radius * 0.025, radius * 0.91);

  const holeCount = radius < 28 ? 5 : 7;
  for (let hole = 0; hole < holeCount; hole += 1) {
    const angle = hole * 2.17 + seed * 0.64;
    const distance = radius * (0.42 + ((hole * 3 + seed) % 3) * 0.09);
    const holeRadius = radius * (0.07 + ((hole * 5 + seed) % 3) * 0.018);
    const holeX = centerX + Math.cos(angle) * distance;
    const holeY = centerY + Math.sin(angle) * distance;
    graphics.fillStyle(0xfff3b9, 0.55);
    graphics.fillCircle(
      holeX - holeRadius * 0.24,
      holeY - holeRadius * 0.28,
      holeRadius * 1.1,
    );
    graphics.fillStyle(holeColor, 0.68);
    graphics.fillCircle(holeX, holeY, holeRadius);
    graphics.fillStyle(rindColor, 0.24);
    graphics.fillCircle(
      holeX + holeRadius * 0.15,
      holeY + holeRadius * 0.18,
      holeRadius * 0.62,
    );
  }

  graphics.fillStyle(0xffffff, 0.32);
  graphics.fillEllipse(
    centerX - radius * 0.27,
    centerY - radius * 0.38,
    radius * 0.56,
    radius * 0.21,
  );
  graphics.lineStyle(Math.max(1, radius * 0.048), rindColor, 0.68);
  graphics.strokeCircle(centerX, centerY, radius * 0.96);
};

const drawSprinkleCandyMaterialOrb = (
  graphics: Phaser.GameObjects.Graphics,
  color: number,
  radius: number,
  seed: number,
  centerX: number,
  centerY: number,
): void => {
  const candyColor = mixRgbColor(
    color,
    SPRINKLE_CANDY_COLORS[seed % SPRINKLE_CANDY_COLORS.length],
    0.84,
  );
  const edgeColor = mixRgbColor(candyColor, 0xec6f9a, 0.32);
  const sprinkleColors = [0xffffff, 0x61c9ee, 0xffdc68, 0x8dde73, 0xff8d91] as const;

  graphics.fillStyle(edgeColor, 0.18);
  graphics.fillEllipse(
    centerX + radius * 0.03,
    centerY + radius * 0.13,
    radius * 2.08,
    radius * 1.98,
  );
  graphics.fillStyle(edgeColor, 1);
  graphics.fillCircle(centerX, centerY, radius);
  graphics.fillStyle(candyColor, 1);
  graphics.fillCircle(centerX, centerY - radius * 0.025, radius * 0.92);
  graphics.fillStyle(0xffffff, 0.14);
  graphics.fillEllipse(centerX, centerY - radius * 0.2, radius * 1.55, radius * 1.05);

  const sprinkleCount = radius < 28 ? 7 : 9;
  for (let sprinkle = 0; sprinkle < sprinkleCount; sprinkle += 1) {
    const angle = sprinkle * 2.13 + seed * 0.77;
    const distance = radius * (0.48 + (sprinkle % 3) * 0.1);
    const centerSprinkleX = centerX + Math.cos(angle) * distance;
    const centerSprinkleY = centerY + Math.sin(angle) * distance;
    const dashAngle = angle + Math.PI * 0.45 + (sprinkle % 2) * 0.5;
    const halfLength = radius * (0.075 + (sprinkle % 2) * 0.018);
    const dashX = Math.cos(dashAngle) * halfLength;
    const dashY = Math.sin(dashAngle) * halfLength;
    const sprinkleColor = sprinkleColors[(sprinkle + seed) % sprinkleColors.length];
    const lineWidth = Math.max(1.4, radius * 0.065);
    graphics.lineStyle(lineWidth, sprinkleColor, 0.94);
    graphics.beginPath();
    graphics.moveTo(centerSprinkleX - dashX, centerSprinkleY - dashY);
    graphics.lineTo(centerSprinkleX + dashX, centerSprinkleY + dashY);
    graphics.strokePath();
    graphics.fillStyle(sprinkleColor, 0.94);
    graphics.fillCircle(centerSprinkleX - dashX, centerSprinkleY - dashY, lineWidth * 0.5);
    graphics.fillCircle(centerSprinkleX + dashX, centerSprinkleY + dashY, lineWidth * 0.5);
  }

  graphics.fillStyle(0xffffff, 0.7);
  graphics.fillEllipse(
    centerX - radius * 0.31,
    centerY - radius * 0.38,
    radius * 0.43,
    radius * 0.17,
  );
  graphics.lineStyle(Math.max(1, radius * 0.04), edgeColor, 0.56);
  graphics.strokeCircle(centerX, centerY, radius * 0.97);
};

const drawTerrazzoMaterialOrb = (
  graphics: Phaser.GameObjects.Graphics,
  color: number,
  radius: number,
  seed: number,
  centerX: number,
  centerY: number,
): void => {
  const terrazzoColor = mixRgbColor(
    color,
    TERRAZZO_COLORS[seed % TERRAZZO_COLORS.length],
    0.82,
  );
  const edgeColor = darkenedColor(terrazzoColor, 0.2);
  const chipColors = [0xf28c8c, 0x78b9d5, 0xe5bb65, 0x7fc59e, 0xa58ccc] as const;

  graphics.fillStyle(edgeColor, 0.18);
  graphics.fillEllipse(
    centerX + radius * 0.035,
    centerY + radius * 0.13,
    radius * 2.08,
    radius * 1.98,
  );
  graphics.fillStyle(edgeColor, 1);
  graphics.fillCircle(centerX, centerY, radius);
  graphics.fillStyle(terrazzoColor, 1);
  graphics.fillCircle(centerX, centerY - radius * 0.02, radius * 0.92);

  const chipCount = radius < 22 ? 7 : 10;
  for (let chip = 0; chip < chipCount; chip += 1) {
    const angle = chip * 2.23 + seed * 0.71;
    const distance = radius * (0.26 + ((chip * 5 + seed) % 5) * 0.105);
    const size = radius * (0.06 + (chip % 3) * 0.018);
    const chipX = centerX + Math.cos(angle) * distance;
    const chipY = centerY + Math.sin(angle) * distance;
    const rotation = angle + chip * 0.47;
    const points = Array.from({ length: 5 }, (_, point) => {
      const pointAngle = rotation + point / 5 * Math.PI * 2;
      const pointRadius = size * (0.72 + ((point * 3 + chip + seed) % 4) * 0.11);
      return new Phaser.Geom.Point(
        chipX + Math.cos(pointAngle) * pointRadius,
        chipY + Math.sin(pointAngle) * pointRadius,
      );
    });
    graphics.fillStyle(chipColors[(chip + seed) % chipColors.length], 0.82);
    graphics.fillPoints(points, true, true);
  }

  for (let speck = 0; speck < 8; speck += 1) {
    const angle = speck * 2.51 + seed * 0.36;
    const distance = radius * (0.24 + (speck % 4) * 0.15);
    graphics.fillStyle(edgeColor, 0.2);
    graphics.fillCircle(
      centerX + Math.cos(angle) * distance,
      centerY + Math.sin(angle) * distance,
      Math.max(0.7, radius * 0.018),
    );
  }
  graphics.fillStyle(0xffffff, 0.24);
  graphics.fillEllipse(
    centerX - radius * 0.27,
    centerY - radius * 0.37,
    radius * 0.52,
    radius * 0.19,
  );
  graphics.lineStyle(Math.max(1, radius * 0.043), edgeColor, 0.58);
  graphics.strokeCircle(centerX, centerY, radius * 0.97);
};

const drawMotherOfPearlMaterialOrb = (
  graphics: Phaser.GameObjects.Graphics,
  color: number,
  radius: number,
  seed: number,
  centerX: number,
  centerY: number,
): void => {
  const pearlColor = mixRgbColor(
    color,
    MOTHER_OF_PEARL_COLORS[seed % MOTHER_OF_PEARL_COLORS.length],
    0.84,
  );
  const edgeColor = darkenedColor(pearlColor, 0.16);
  const iridescentColors = [0xffcde3, 0xbfe9ff, 0xcdf5db, 0xe5d2ff, 0xffefbd] as const;

  graphics.fillStyle(edgeColor, 0.17);
  graphics.fillEllipse(
    centerX + radius * 0.035,
    centerY + radius * 0.13,
    radius * 2.08,
    radius * 1.98,
  );
  graphics.fillStyle(edgeColor, 0.9);
  graphics.fillCircle(centerX, centerY, radius);
  graphics.fillStyle(pearlColor, 0.96);
  graphics.fillCircle(centerX, centerY - radius * 0.025, radius * 0.92);

  for (let band = 0; band < 5; band += 1) {
    const bandColor = iridescentColors[(band + seed) % iridescentColors.length];
    graphics.lineStyle(
      Math.max(1, radius * (0.075 - band * 0.006)),
      bandColor,
      0.34 + band * 0.035,
    );
    graphics.strokeEllipse(
      centerX + radius * (band - 2) * 0.055,
      centerY + radius * (band - 2) * 0.045,
      radius * (1.72 - band * 0.19),
      radius * (1.14 - band * 0.12),
    );
  }
  graphics.fillStyle(iridescentColors[(seed + 1) % iridescentColors.length], 0.19);
  graphics.fillEllipse(
    centerX + radius * 0.18,
    centerY + radius * 0.12,
    radius * 1.45,
    radius * 0.92,
  );
  graphics.fillStyle(0xffffff, 0.72);
  graphics.fillEllipse(
    centerX - radius * 0.29,
    centerY - radius * 0.39,
    radius * 0.5,
    radius * 0.19,
  );
  graphics.fillStyle(0xffffff, 0.38);
  graphics.fillCircle(centerX - radius * 0.43, centerY - radius * 0.12, radius * 0.055);
  graphics.lineStyle(Math.max(1, radius * 0.038), 0xffffff, 0.6);
  graphics.strokeCircle(centerX - radius * 0.02, centerY - radius * 0.03, radius * 0.84);
};

const drawSugarCrystalMaterialOrb = (
  graphics: Phaser.GameObjects.Graphics,
  color: number,
  radius: number,
  seed: number,
  centerX: number,
  centerY: number,
): void => {
  const crystalColor = mixRgbColor(
    color,
    SUGAR_CRYSTAL_COLORS[seed % SUGAR_CRYSTAL_COLORS.length],
    0.84,
  );
  const edgeColor = darkenedColor(crystalColor, 0.2);
  const facetColors = [0xffffff, 0xbfe8ff, 0xe0cfff, 0xffdcea, 0xcaf4ec] as const;
  const facetCount = 10;
  const edgePoints = Array.from({ length: facetCount }, (_, point) => {
    const angle = point / facetCount * Math.PI * 2 - Math.PI * 0.5;
    const pointRadius = radius * (0.92 + ((point * 7 + seed) % 4) * 0.025);
    return new Phaser.Geom.Point(
      centerX + Math.cos(angle) * pointRadius,
      centerY + Math.sin(angle) * pointRadius,
    );
  });

  graphics.fillStyle(edgeColor, 0.18);
  graphics.fillEllipse(
    centerX + radius * 0.035,
    centerY + radius * 0.13,
    radius * 2.06,
    radius * 1.96,
  );
  graphics.fillStyle(edgeColor, 0.88);
  graphics.fillPoints(edgePoints, true, true);
  const innerPoints = edgePoints.map((point) => new Phaser.Geom.Point(
    centerX + (point.x - centerX) * 0.91,
    centerY + (point.y - centerY) * 0.91,
  ));
  graphics.fillStyle(crystalColor, 0.98);
  graphics.fillPoints(innerPoints, true, true);

  for (let facet = 0; facet < facetCount; facet += 1) {
    const nextFacet = (facet + 1) % facetCount;
    graphics.fillStyle(facetColors[(facet + seed) % facetColors.length], 0.16 + (facet % 3) * 0.035);
    graphics.fillPoints([
      new Phaser.Geom.Point(centerX, centerY),
      innerPoints[facet]!,
      innerPoints[nextFacet]!,
    ], true, true);
  }

  const grainCount = radius < 18 ? 7 : 11;
  for (let grain = 0; grain < grainCount; grain += 1) {
    const angle = grain * 2.41 + seed * 0.52;
    const distance = radius * (0.3 + (grain % 4) * 0.13);
    const grainX = centerX + Math.cos(angle) * distance;
    const grainY = centerY + Math.sin(angle) * distance;
    const grainSize = Math.max(0.8, radius * (0.026 + (grain % 2) * 0.012));
    graphics.fillStyle(grain % 2 === 0 ? 0xffffff : facetColors[(grain + seed) % facetColors.length], 0.72);
    graphics.fillPoints([
      new Phaser.Geom.Point(grainX, grainY - grainSize),
      new Phaser.Geom.Point(grainX + grainSize, grainY),
      new Phaser.Geom.Point(grainX, grainY + grainSize),
      new Phaser.Geom.Point(grainX - grainSize, grainY),
    ], true, true);
  }

  graphics.lineStyle(Math.max(1, radius * 0.035), 0xffffff, 0.78);
  graphics.beginPath();
  graphics.moveTo(centerX - radius * 0.43, centerY - radius * 0.28);
  graphics.lineTo(centerX - radius * 0.18, centerY - radius * 0.28);
  graphics.moveTo(centerX - radius * 0.305, centerY - radius * 0.405);
  graphics.lineTo(centerX - radius * 0.305, centerY - radius * 0.155);
  graphics.strokePath();
  graphics.lineStyle(Math.max(1, radius * 0.045), edgeColor, 0.46);
  graphics.strokePoints(edgePoints, true, true);
};

const drawMaterialOrb = (
  graphics: Phaser.GameObjects.Graphics,
  material: PuzzleBallMaterial,
  color: number,
  radius: number,
  seed: number,
  centerX = 0,
  centerY = 0,
): void => {
  const light = lightenedColor(color, 0.38);
  const highlight = lightenedColor(color, 0.72);
  const dark = darkenedColor(color, 0.38);
  const deep = darkenedColor(color, 0.62);

  if (isPuzzle2Level12Material(material)) {
    drawPuzzle2Level12MaterialOrb(
      graphics,
      material,
      color,
      radius,
      centerX,
      centerY,
    );
    return;
  }

  if (material === 'cookie') {
    drawCookieMaterialOrb(graphics, color, radius, seed, centerX, centerY);
    return;
  }

  if (material === 'wood') {
    drawWoodMaterialOrb(graphics, color, radius, seed, centerX, centerY);
    return;
  }

  if (material === 'candy') {
    drawCandyMaterialOrb(graphics, color, radius, seed, centerX, centerY);
    return;
  }

  if (material === 'yarn-ball') {
    drawYarnBallMaterialOrb(graphics, color, radius, seed, centerX, centerY);
    return;
  }

  if (material === 'marshmallow') {
    drawMarshmallowMaterialOrb(graphics, color, radius, seed, centerX, centerY);
    return;
  }

  if (material === 'dandelion') {
    drawDandelionMaterialOrb(graphics, color, radius, seed, centerX, centerY);
    return;
  }

  if (material === 'vine') {
    drawVineMaterialOrb(graphics, color, radius, seed, centerX, centerY);
    return;
  }

  if (material === 'cheese-ball') {
    drawCheeseBallMaterialOrb(graphics, color, radius, seed, centerX, centerY);
    return;
  }

  if (material === 'sprinkle-candy') {
    drawSprinkleCandyMaterialOrb(graphics, color, radius, seed, centerX, centerY);
    return;
  }

  if (material === 'terrazzo') {
    drawTerrazzoMaterialOrb(graphics, color, radius, seed, centerX, centerY);
    return;
  }

  if (material === 'mother-of-pearl') {
    drawMotherOfPearlMaterialOrb(graphics, color, radius, seed, centerX, centerY);
    return;
  }

  if (material === 'sugar-crystal') {
    drawSugarCrystalMaterialOrb(graphics, color, radius, seed, centerX, centerY);
    return;
  }

  if (material === 'pom-pom') {
    // A clean short-pile centre surrounded by longer irregular fibres reads as
    // soft plush without bringing back the old muddy patches.
    const idleWool = color === POM_POM_IDLE_COLOR;
    const softWool = lightenedColor(color, idleWool ? 0.34 : 0.08);
    const paleWool = lightenedColor(color, idleWool ? 0.88 : 0.24);
    const furTip = idleWool ? 0xffffff : lightenedColor(color, 0.3);
    const underFur = idleWool
      ? darkenedColor(paleWool, 0.14)
      : darkenedColor(color, 0.08);

    graphics.fillStyle(0x718396, 0.08);
    graphics.fillEllipse(
      centerX,
      centerY + radius * 0.1,
      radius * 2.09,
      radius * 2.03,
    );
    const plushEdge: Phaser.Geom.Point[] = [];
    const plushEdgeCount = radius < 28 ? 40 : 44;
    for (let edge = 0; edge < plushEdgeCount; edge += 1) {
      const angle = (edge / plushEdgeCount) * Math.PI * 2
        + seed * 0.119
        + (((edge * 13 + seed * 5) % 9) - 4) * 0.01;
      const lowerFringe = Math.max(0, Math.sin(angle)) * 0.035;
      const edgeRadius = radius * (
        0.95
        + ((edge * 7 + seed) % 5) * 0.02
        + (edge % 4 === 0 ? 0.1 : 0.025)
        + lowerFringe * 1.5
      );
      plushEdge.push(new Phaser.Geom.Point(
        centerX + Math.cos(angle) * edgeRadius,
        centerY + Math.sin(angle) * edgeRadius,
      ));
    }
    graphics.fillStyle(paleWool, 0.92);
    graphics.fillPoints(plushEdge, true, true);

    graphics.fillStyle(softWool, 0.98);
    graphics.fillCircle(centerX, centerY, radius * 0.78);

    // The idle white ball keeps individual flyaway fibres. Once connected and
    // coloured, the irregular silhouette carries the plush read without a
    // ring of pale stitches around every node.
    if (idleWool) {
      const fiberCount = radius < 28 ? 64 : 72;
      for (const pass of [0, 1]) {
        graphics.lineStyle(
          Math.max(1, radius * (pass === 0 ? 0.045 : 0.025)),
          pass === 0 ? underFur : furTip,
          pass === 0 ? 0.54 : 0.72,
        );
        graphics.beginPath();
        for (let fiber = 0; fiber < fiberCount; fiber += 1) {
          if (pass === 0 && fiber % 2 !== 0) continue;
          const jitter = (((fiber * 17 + seed * 13) % 13) - 6) * 0.012;
          const angle = (fiber / fiberCount) * Math.PI * 2 + seed * 0.137 + jitter;
          const lowerFringe = Math.max(0, Math.sin(angle)) * 0.045;
          const startRadius = radius * (
            (pass === 0 ? 0.91 : 0.96) + ((fiber * 5 + seed) % 4) * 0.009
          );
          const endRadius = radius * (
            (pass === 0 ? 1.08 : 1.11)
            + ((fiber * 7 + seed) % 6) * 0.019
            + lowerFringe
          );
          const bend = (((fiber * 11 + seed * 3) % 7) - 3) * radius * 0.012;
          const middleRadius = (startRadius + endRadius) * 0.5;
          graphics.moveTo(
            centerX + Math.cos(angle) * startRadius,
            centerY + Math.sin(angle) * startRadius,
          );
          graphics.lineTo(
            centerX + Math.cos(angle) * middleRadius - Math.sin(angle) * bend,
            centerY + Math.sin(angle) * middleRadius + Math.cos(angle) * bend,
          );
          graphics.lineTo(
            centerX + Math.cos(angle) * endRadius,
            centerY + Math.sin(angle) * endRadius,
          );
        }
        graphics.strokePath();
      }
    }

    graphics.fillStyle(
      idleWool ? 0xffffff : lightenedColor(color, 0.46),
      idleWool ? 0.38 : 0.14,
    );
    graphics.fillEllipse(
      centerX - radius * 0.26,
      centerY - radius * 0.31,
      radius * 0.5,
      radius * 0.24,
    );
    return;
  }

  if (material === 'water-drop') {
    graphics.fillStyle(deep, 0.12);
    graphics.fillEllipse(
      centerX + radius * 0.04,
      centerY + radius * 0.15,
      radius * 1.95,
      radius * 1.9,
    );
    graphics.fillStyle(lightenedColor(color, 0.18), 0.34);
    graphics.fillCircle(centerX, centerY, radius * 0.96);
    graphics.lineStyle(Math.max(1.5, radius * 0.075), dark, 0.35);
    graphics.strokeCircle(centerX, centerY, radius * 0.94);
    graphics.lineStyle(Math.max(1, radius * 0.045), highlight, 0.76);
    graphics.strokeCircle(centerX - radius * 0.035, centerY - radius * 0.045, radius * 0.84);
    graphics.fillStyle(0xffffff, 0.6);
    graphics.fillEllipse(
      centerX - radius * 0.29,
      centerY - radius * 0.34,
      radius * 0.5,
      radius * 0.26,
    );
    graphics.fillStyle(0xffffff, 0.72);
    graphics.fillCircle(centerX - radius * 0.43, centerY - radius * 0.13, radius * 0.075);
    graphics.fillStyle(dark, 0.16);
    graphics.fillEllipse(
      centerX + radius * 0.17,
      centerY + radius * 0.47,
      radius * 0.92,
      radius * 0.22,
    );
    return;
  }

  if (material === 'glass-bead') {
    graphics.fillStyle(deep, 0.2);
    graphics.fillCircle(centerX + radius * 0.055, centerY + radius * 0.12, radius * 1.01);
    graphics.fillStyle(lightenedColor(color, 0.52), 0.22);
    graphics.fillCircle(centerX, centerY, radius * 0.96);
    graphics.lineStyle(Math.max(2, radius * 0.09), dark, 0.52);
    graphics.strokeCircle(centerX, centerY, radius * 0.95);
    graphics.lineStyle(Math.max(1.2, radius * 0.048), 0xffffff, 0.82);
    graphics.strokeCircle(centerX - radius * 0.025, centerY - radius * 0.035, radius * 0.84);
    graphics.fillStyle(highlight, 0.22);
    graphics.fillEllipse(
      centerX - radius * 0.12,
      centerY - radius * 0.18,
      radius * 1.28,
      radius * 0.82,
    );
    graphics.fillStyle(dark, 0.18);
    graphics.fillEllipse(
      centerX + radius * 0.18,
      centerY + radius * 0.42,
      radius * 1.02,
      radius * 0.27,
    );
    graphics.lineStyle(Math.max(1.2, radius * 0.06), 0xffffff, 0.9);
    graphics.beginPath();
    graphics.moveTo(centerX - radius * 0.5, centerY - radius * 0.23);
    graphics.lineTo(centerX - radius * 0.37, centerY - radius * 0.43);
    graphics.lineTo(centerX - radius * 0.11, centerY - radius * 0.54);
    graphics.strokePath();
    graphics.fillStyle(0xffffff, 0.94);
    graphics.fillCircle(centerX - radius * 0.45, centerY - radius * 0.05, radius * 0.07);
    return;
  }

  graphics.fillStyle(deep, 0.15);
  graphics.fillEllipse(
    centerX + radius * 0.035,
    centerY + radius * 0.15,
    radius * 1.98,
    radius * 1.9,
  );
  graphics.fillStyle(lightenedColor(color, 0.12), 0.38);
  graphics.fillEllipse(centerX, centerY - radius * 0.015, radius * 1.9, radius * 1.84);
  graphics.fillStyle(light, 0.24);
  graphics.fillEllipse(
    centerX - radius * 0.04,
    centerY - radius * 0.22,
    radius * 1.55,
    radius * 1.15,
  );
  graphics.fillStyle(dark, 0.16);
  graphics.fillEllipse(
    centerX + radius * 0.02,
    centerY + radius * 0.53,
    radius * 1.25,
    radius * 0.24,
  );
  graphics.lineStyle(Math.max(1.5, radius * 0.065), dark, 0.34);
  graphics.strokeEllipse(centerX, centerY - radius * 0.015, radius * 1.88, radius * 1.82);
  graphics.fillStyle(0xffffff, 0.57);
  graphics.fillEllipse(
    centerX - radius * 0.27,
    centerY - radius * 0.38,
    radius * 0.64,
    radius * 0.24,
  );
  graphics.fillStyle(0xffffff, 0.24);
  graphics.fillCircle(centerX + radius * 0.37, centerY - radius * 0.16, radius * 0.09);
  graphics.fillCircle(centerX + radius * 0.23, centerY + radius * 0.23, radius * 0.055);
};

const fillMaterialBridgeLayer = (
  graphics: Phaser.GameObjects.Graphics,
  color: number,
  alpha: number,
  fromX: number,
  fromY: number,
  fromRadius: number,
  toX: number,
  toY: number,
  toRadius: number,
  radiusScale = 1,
  offsetX = 0,
  offsetY = 0,
): void => {
  const bridge = metaballBridgePoints(
    fromX + offsetX,
    fromY + offsetY,
    fromRadius * radiusScale,
    toX + offsetX,
    toY + offsetY,
    toRadius * radiusScale,
  );
  if (bridge.length === 0) return;
  graphics.fillStyle(color, alpha);
  graphics.fillPoints(bridge, true, true);
};

const drawMaterialBridge = (
  graphics: Phaser.GameObjects.Graphics,
  material: PuzzleBallMaterial | undefined,
  color: number,
  fromX: number,
  fromY: number,
  fromRadius: number,
  toX: number,
  toY: number,
  toRadius: number,
): void => {
  if (!material || isPuzzle2Level12Material(material)) {
    fillMaterialBridgeLayer(
      graphics,
      color,
      1,
      fromX,
      fromY,
      fromRadius,
      toX,
      toY,
      toRadius,
    );
    return;
  }

  const light = lightenedColor(color, 0.48);
  const highlight = lightenedColor(color, 0.8);
  const dark = darkenedColor(color, 0.48);
  const averageRadius = (fromRadius + toRadius) * 0.5;

  if (material === 'pom-pom') {
    const cleanWool = lightenedColor(color, 0.08);
    const paleWool = lightenedColor(color, 0.24);
    fillMaterialBridgeLayer(
      graphics,
      paleWool,
      0.78,
      fromX,
      fromY,
      fromRadius,
      toX,
      toY,
      toRadius,
      1.035,
    );
    fillMaterialBridgeLayer(
      graphics,
      cleanWool,
      0.96,
      fromX,
      fromY,
      fromRadius,
      toX,
      toY,
      toRadius,
      0.86,
    );
    fillMaterialBridgeLayer(
      graphics,
      lightenedColor(color, 0.2),
      0.12,
      fromX,
      fromY,
      fromRadius,
      toX,
      toY,
      toRadius,
      0.58,
      -averageRadius * 0.05,
      -averageRadius * 0.08,
    );
    // Connected wool uses soft tonal layers only. Individual fringe strokes
    // read as white seams once several balls are joined into a path.
    return;
  }

  if (material === 'cookie' || material === 'wood') {
    const materialColor = mixRgbColor(
      color,
      material === 'cookie' ? COOKIE_COLORS[0] : WOOD_COLORS[0],
      0.66,
    );
    const materialDark = darkenedColor(materialColor, material === 'cookie' ? 0.28 : 0.36);
    fillMaterialBridgeLayer(
      graphics,
      materialDark,
      0.34,
      fromX,
      fromY,
      fromRadius,
      toX,
      toY,
      toRadius,
      1.04,
      0,
      averageRadius * 0.08,
    );
    fillMaterialBridgeLayer(
      graphics,
      materialColor,
      0.98,
      fromX,
      fromY,
      fromRadius,
      toX,
      toY,
      toRadius,
      0.92,
    );
    fillMaterialBridgeLayer(
      graphics,
      lightenedColor(materialColor, 0.28),
      0.2,
      fromX,
      fromY,
      fromRadius,
      toX,
      toY,
      toRadius,
      0.46,
      -averageRadius * 0.06,
      -averageRadius * 0.09,
    );
    return;
  }

  if (material === 'yarn-ball') {
    const yarnColor = mixRgbColor(color, YARN_BALL_COLORS[0], 0.5);
    fillMaterialBridgeLayer(
      graphics,
      darkenedColor(yarnColor, 0.28),
      0.42,
      fromX,
      fromY,
      fromRadius,
      toX,
      toY,
      toRadius,
      1.035,
    );
    fillMaterialBridgeLayer(
      graphics,
      yarnColor,
      0.96,
      fromX,
      fromY,
      fromRadius,
      toX,
      toY,
      toRadius,
      0.88,
    );
    graphics.lineStyle(
      Math.max(1, averageRadius * 0.09),
      lightenedColor(yarnColor, 0.38),
      0.46,
    );
    graphics.beginPath();
    graphics.moveTo(fromX, fromY - averageRadius * 0.08);
    graphics.lineTo(toX, toY - averageRadius * 0.08);
    graphics.strokePath();
    return;
  }

  if (material === 'marshmallow' || material === 'dandelion') {
    const softColor = mixRgbColor(
      color,
      material === 'marshmallow' ? MARSHMALLOW_COLORS[0] : DANDELION_COLORS[0],
      material === 'marshmallow' ? 0.76 : 0.68,
    );
    fillMaterialBridgeLayer(
      graphics,
      darkenedColor(softColor, 0.16),
      0.2,
      fromX,
      fromY,
      fromRadius,
      toX,
      toY,
      toRadius,
      1.055,
      0,
      averageRadius * 0.06,
    );
    fillMaterialBridgeLayer(
      graphics,
      softColor,
      0.94,
      fromX,
      fromY,
      fromRadius,
      toX,
      toY,
      toRadius,
      0.88,
    );
    fillMaterialBridgeLayer(
      graphics,
      0xffffff,
      material === 'marshmallow' ? 0.22 : 0.34,
      fromX,
      fromY,
      fromRadius,
      toX,
      toY,
      toRadius,
      0.48,
      -averageRadius * 0.05,
      -averageRadius * 0.08,
    );
    return;
  }

  if (material === 'vine') {
    const vineColor = mixRgbColor(color, VINE_COLORS[0], 0.7);
    const vineDark = darkenedColor(vineColor, 0.42);
    const vineLight = lightenedColor(vineColor, 0.32);
    fillMaterialBridgeLayer(
      graphics,
      vineDark,
      0.52,
      fromX,
      fromY,
      fromRadius,
      toX,
      toY,
      toRadius,
      0.84,
    );
    fillMaterialBridgeLayer(
      graphics,
      darkenedColor(vineColor, 0.12),
      0.98,
      fromX,
      fromY,
      fromRadius,
      toX,
      toY,
      toRadius,
      0.64,
    );

    const deltaX = toX - fromX;
    const deltaY = toY - fromY;
    const distance = Math.max(1, Math.hypot(deltaX, deltaY));
    const perpendicularX = -deltaY / distance;
    const perpendicularY = deltaX / distance;
    for (const strand of [-1, 1]) {
      graphics.lineStyle(
        Math.max(1, averageRadius * 0.075),
        strand < 0 ? vineDark : vineLight,
        strand < 0 ? 0.78 : 0.72,
      );
      graphics.beginPath();
      for (let sample = 0; sample <= 12; sample += 1) {
        const progress = sample / 12;
        const braid = Math.sin(progress * Math.PI * 3) * averageRadius * 0.09 * strand;
        const pointX = fromX + deltaX * progress + perpendicularX * braid;
        const pointY = fromY + deltaY * progress + perpendicularY * braid;
        if (sample === 0) graphics.moveTo(pointX, pointY);
        else graphics.lineTo(pointX, pointY);
      }
      graphics.strokePath();
    }

    for (let notch = 0; notch < 3; notch += 1) {
      const progress = 0.32 + notch * 0.18;
      const notchX = fromX + deltaX * progress;
      const notchY = fromY + deltaY * progress;
      const halfLength = averageRadius * 0.055;
      graphics.lineStyle(Math.max(0.8, averageRadius * 0.025), vineDark, 0.72);
      graphics.beginPath();
      graphics.moveTo(
        notchX - perpendicularX * halfLength,
        notchY - perpendicularY * halfLength,
      );
      graphics.lineTo(
        notchX + perpendicularX * halfLength,
        notchY + perpendicularY * halfLength,
      );
      graphics.strokePath();
    }
    return;
  }

  if (material === 'cheese-ball' || material === 'sprinkle-candy') {
    const surfaceColor = mixRgbColor(
      color,
      material === 'cheese-ball' ? CHEESE_BALL_COLORS[0] : SPRINKLE_CANDY_COLORS[0],
      material === 'cheese-ball' ? 0.72 : 0.8,
    );
    fillMaterialBridgeLayer(
      graphics,
      darkenedColor(surfaceColor, material === 'cheese-ball' ? 0.26 : 0.17),
      0.3,
      fromX,
      fromY,
      fromRadius,
      toX,
      toY,
      toRadius,
      1.04,
      0,
      averageRadius * 0.07,
    );
    fillMaterialBridgeLayer(
      graphics,
      surfaceColor,
      0.98,
      fromX,
      fromY,
      fromRadius,
      toX,
      toY,
      toRadius,
      0.92,
    );
    fillMaterialBridgeLayer(
      graphics,
      0xffffff,
      0.17,
      fromX,
      fromY,
      fromRadius,
      toX,
      toY,
      toRadius,
      0.48,
      -averageRadius * 0.05,
      -averageRadius * 0.08,
    );
    if (material === 'sprinkle-candy') {
      const deltaX = toX - fromX;
      const deltaY = toY - fromY;
      const distance = Math.max(1, Math.hypot(deltaX, deltaY));
      const perpendicularX = -deltaY / distance;
      const perpendicularY = deltaX / distance;
      const sprinkleColors = [0x61c9ee, 0xffdc68, 0x8dde73] as const;
      for (let sprinkle = 0; sprinkle < 3; sprinkle += 1) {
        const progress = 0.32 + sprinkle * 0.18;
        const sprinkleX = fromX + deltaX * progress;
        const sprinkleY = fromY + deltaY * progress;
        const halfLength = averageRadius * 0.075;
        graphics.lineStyle(
          Math.max(1, averageRadius * 0.055),
          sprinkleColors[sprinkle],
          0.9,
        );
        graphics.beginPath();
        graphics.moveTo(
          sprinkleX - perpendicularX * halfLength,
          sprinkleY - perpendicularY * halfLength,
        );
        graphics.lineTo(
          sprinkleX + perpendicularX * halfLength,
          sprinkleY + perpendicularY * halfLength,
        );
        graphics.strokePath();
      }
    }
    return;
  }

  if (
    material === 'terrazzo'
    || material === 'mother-of-pearl'
    || material === 'sugar-crystal'
  ) {
    const targetColor = material === 'terrazzo'
      ? TERRAZZO_COLORS[0]
      : material === 'mother-of-pearl'
        ? MOTHER_OF_PEARL_COLORS[0]
        : SUGAR_CRYSTAL_COLORS[0];
    const surfaceColor = mixRgbColor(color, targetColor, material === 'terrazzo' ? 0.78 : 0.82);
    fillMaterialBridgeLayer(
      graphics,
      darkenedColor(surfaceColor, material === 'terrazzo' ? 0.2 : 0.16),
      material === 'terrazzo' ? 0.3 : 0.2,
      fromX,
      fromY,
      fromRadius,
      toX,
      toY,
      toRadius,
      1.04,
      0,
      averageRadius * 0.07,
    );
    fillMaterialBridgeLayer(
      graphics,
      surfaceColor,
      material === 'mother-of-pearl' ? 0.78 : 0.96,
      fromX,
      fromY,
      fromRadius,
      toX,
      toY,
      toRadius,
      0.92,
    );
    fillMaterialBridgeLayer(
      graphics,
      material === 'mother-of-pearl' ? 0xffd5e8 : 0xffffff,
      material === 'mother-of-pearl' ? 0.28 : 0.2,
      fromX,
      fromY,
      fromRadius,
      toX,
      toY,
      toRadius,
      0.48,
      -averageRadius * 0.055,
      -averageRadius * 0.085,
    );

    if (material === 'terrazzo') {
      const chipColors = [0xf28c8c, 0x78b9d5, 0xe5bb65] as const;
      for (let chip = 0; chip < 3; chip += 1) {
        const progress = 0.32 + chip * 0.18;
        graphics.fillStyle(chipColors[chip], 0.76);
        graphics.fillCircle(
          fromX + (toX - fromX) * progress,
          fromY + (toY - fromY) * progress,
          Math.max(0.8, averageRadius * 0.035),
        );
      }
    } else if (material === 'sugar-crystal') {
      const deltaX = toX - fromX;
      const deltaY = toY - fromY;
      const distance = Math.max(1, Math.hypot(deltaX, deltaY));
      const perpendicularX = -deltaY / distance;
      const perpendicularY = deltaX / distance;
      graphics.lineStyle(Math.max(0.8, averageRadius * 0.03), 0xffffff, 0.68);
      graphics.beginPath();
      for (let facet = 0; facet < 3; facet += 1) {
        const progress = 0.32 + facet * 0.18;
        const facetX = fromX + deltaX * progress;
        const facetY = fromY + deltaY * progress;
        const halfLength = averageRadius * 0.06;
        graphics.moveTo(
          facetX - perpendicularX * halfLength,
          facetY - perpendicularY * halfLength,
        );
        graphics.lineTo(
          facetX + perpendicularX * halfLength,
          facetY + perpendicularY * halfLength,
        );
      }
      graphics.strokePath();
    }
    return;
  }

  if (material === 'water-drop') {
    fillMaterialBridgeLayer(
      graphics,
      dark,
      0.12,
      fromX,
      fromY,
      fromRadius,
      toX,
      toY,
      toRadius,
      1.04,
      0,
      averageRadius * 0.08,
    );
    fillMaterialBridgeLayer(
      graphics,
      lightenedColor(color, 0.15),
      0.62,
      fromX,
      fromY,
      fromRadius,
      toX,
      toY,
      toRadius,
    );
    fillMaterialBridgeLayer(
      graphics,
      highlight,
      0.28,
      fromX,
      fromY,
      fromRadius,
      toX,
      toY,
      toRadius,
      0.5,
      -averageRadius * 0.08,
      -averageRadius * 0.12,
    );
    return;
  }

  if (material === 'glass-bead') {
    fillMaterialBridgeLayer(
      graphics,
      0xffffff,
      0.34,
      fromX,
      fromY,
      fromRadius,
      toX,
      toY,
      toRadius,
      1.08,
    );
    fillMaterialBridgeLayer(
      graphics,
      dark,
      0.28,
      fromX,
      fromY,
      fromRadius,
      toX,
      toY,
      toRadius,
      0.99,
    );
    fillMaterialBridgeLayer(
      graphics,
      light,
      0.4,
      fromX,
      fromY,
      fromRadius,
      toX,
      toY,
      toRadius,
      0.9,
    );
    fillMaterialBridgeLayer(
      graphics,
      0xffffff,
      0.2,
      fromX,
      fromY,
      fromRadius,
      toX,
      toY,
      toRadius,
      0.43,
      -averageRadius * 0.09,
      -averageRadius * 0.11,
    );
    return;
  }

  fillMaterialBridgeLayer(
    graphics,
    dark,
    0.18,
    fromX,
    fromY,
    fromRadius,
    toX,
    toY,
    toRadius,
    1.06,
    0,
    averageRadius * 0.1,
  );
  fillMaterialBridgeLayer(
    graphics,
    lightenedColor(color, 0.1),
    0.7,
    fromX,
    fromY,
    fromRadius,
    toX,
    toY,
    toRadius,
  );
  fillMaterialBridgeLayer(
    graphics,
    highlight,
    0.3,
    fromX,
    fromY,
    fromRadius,
    toX,
    toY,
    toRadius,
    0.56,
    -averageRadius * 0.06,
    -averageRadius * 0.11,
  );
};

export class BoardScene extends Phaser.Scene {
  private resolveReady?: () => void;
  private readonly readyPromise = new Promise<void>((resolve) => {
    this.resolveReady = resolve;
  });
  private session?: BoardSessionInput;
  private view?: BoardView;
  private connection?: ConnectionProgress;
  private isDrawing = false;
  private drawingPointerId?: number;
  private drawingNativePointerId?: number;
  private wrongFeedbackActive = false;
  private longConnectionChargeValue = 0;
  private longConnectionChargeColor = 0x70d7ff;
  private puzzle2ChargeState: Puzzle2ChargeState = createPuzzle2ChargeState();
  private puzzle3ChargeState: Puzzle3ChargeState = createPuzzle3ChargeState();
  private puzzle2Level12ChargeState: Puzzle2Level12ChargeState = (
    createPuzzle2Level12ChargeState()
  );
  private locked = true;
  private transitioning = false;
  private solutionRevealed = false;
  private hintTween?: Phaser.Tweens.Tween;
  private hintCell?: CellView;
  private puzzle2QuestionHintDelayTimer?: Phaser.Time.TimerEvent;
  private puzzle2QuestionHintActive = false;
  private neighborhoodPreviewIndex?: number;
  private pointerLineTarget?: { x: number; y: number };
  private paused = true;
  private entranceAnimating = false;
  private entranceAnimationToken = 0;
  private entranceTweens: Phaser.Tweens.Tween[] = [];
  private cellSelectionHandler?: (cell: Cell) => void;
  private autoClickTimer?: Phaser.Time.TimerEvent;
  private tutorialTraceTimer?: Phaser.Time.TimerEvent;
  private tutorialTraceTweens: Phaser.Tweens.Tween[] = [];
  private tutorialCompletionIdleHintDelayTimer?: Phaser.Time.TimerEvent;
  private tutorialCompletionIdleHintLoopTimer?: Phaser.Time.TimerEvent;
  private tutorialCompletionIdleHintTweens: Phaser.Tweens.Tween[] = [];
  private passiveTutorialIdleHintDelayTimer?: Phaser.Time.TimerEvent;
  private passiveTutorialIdleHintHideTimer?: Phaser.Time.TimerEvent;
  private passiveTutorialIdleHintTweens: Phaser.Tweens.Tween[] = [];
  private passiveTutorialIdleHintActive = false;
  private stagePraise?: HTMLElement;
  private stagePraiseHideTimer?: number;
  private tutorialTraceCompleted = false;
  private passiveTutorialSegmentCelebrated = false;
  private readonly passiveTutorialMilestonesCelebrated = new Set<number>();
  private tutorialCompletionAnimating = false;
  private tutorialCompletionInstructionShown = false;
  private tutorialCompletionPresentationToken = 0;
  private boardViewportScroll = { x: 0.5, y: 0.5 };
  private readonly triggeredCollectibles = new Set<BoardCollectibleKind>();
  private readonly collectedCollectibles = new Set<BoardCollectibleKind>();
  private readonly pendingCollectibleRewards = new Set<Promise<void>>();
  private pendingCompletionSession?: BoardSessionInput;
  private collectibleRewardToken = 0;

  public constructor() {
    super('board');
  }

  public whenReady(): Promise<void> {
    return this.readyPromise;
  }

  public preload(): void {
    for (let index = 1; index <= 8; index += 1) {
      this.load.audio(`combo-${index}`, `./audio/combo_${index}.mp3`);
    }
    this.load.audio('wrong', './audio/wrong_move.mp3');
    this.load.audio('victory', './audio/victory_bgm.mp3');
    this.load.image('bead-gem', './ui/beads/bead-gem.png');
    this.load.image('level-brush-collectible', './ui/powerups/watercolor-brush.png');
    this.load.image('level-four-rabbit-collectible', './ui/collectibles/forest-rabbit-cutout.png');
    this.load.image('level-four-cottage-collectible', './ui/collectibles/mushroom-cottage-cutout.png');
    this.load.image('level-five-squirrel-collectible', './ui/collectibles/apple-squirrel-cutout.png');
    this.load.image('level-five-basket-collectible', './ui/collectibles/apple-basket-cutout.png');
    this.load.image('level-six-raccoon-collectible', './ui/collectibles/raccoon-leaf-canoe-cutout.png');
    this.load.image('level-six-lantern-collectible', './ui/collectibles/forest-acorn-lantern-cutout.png');
    this.load.image('level-six-water-lily-collectible', './ui/collectibles/twilight-water-lily-cutout.png');
    this.load.image('level-seven-fox-collectible', './ui/collectibles/tropical-fox-cutout.png');
    this.load.image('level-seven-rabbit-collectible', './ui/collectibles/tropical-basket-rabbit-cutout.png');
    this.load.image('level-seven-squirrel-collectible', './ui/collectibles/tropical-squirrel-cutout.png');
    this.load.image('level-eight-chameleon-collectible', './ui/collectibles/tropical-chameleon-cutout.png');
    this.load.image('level-eight-frog-collectible', './ui/collectibles/tropical-frog-cutout.png');
    this.load.image('level-eight-bird-collectible', './ui/collectibles/tropical-white-bird-cutout.png');
    this.load.image('level-eight-rabbit-collectible', './ui/collectibles/tropical-shy-rabbit-cutout.png');
    this.load.svg('bead-jar', './ui/beads/open-glass-jar.svg', { width: 512, height: 512 });
    for (const name of COLLECTION_ARTWORK_NAMES) {
      this.load.image(`background-${name}`, `./level-backgrounds/${name}.png`);
    }
  }

  public create(): void {
    this.sys.game.canvas.addEventListener('pointerdown', this.captureBoardPointer);
    window.addEventListener('pointerup', this.handleNativePointerEnd);
    window.addEventListener('pointercancel', this.handleNativePointerEnd);
    this.input.on('pointermove', this.handlePointerMove, this);
    this.input.on('pointerup', this.handlePointerUp, this);
    this.input.on('gameout', this.handlePointerUp, this);
    this.scale.on('resize', this.handleResize, this);
    this.resolveReady?.();
    this.resolveReady = undefined;
    this.game.events.emit('board-ready');
  }

  private readonly captureBoardPointer = (event: PointerEvent): void => {
    this.stopTutorialCompletionIdleHint();
    this.stopPassiveTutorialIdleHint();
    this.stopPuzzle2QuestionHint(true);
    const canvas = this.sys.game.canvas;
    this.drawingNativePointerId = event.pointerId;
    if (!canvas.hasPointerCapture(event.pointerId)) {
      canvas.setPointerCapture(event.pointerId);
    }
  };

  private readonly handleNativePointerEnd = (event: PointerEvent): void => {
    if (this.drawingNativePointerId === event.pointerId) this.finishPointerInteraction();
  };

  public setBoard(session: BoardSessionInput): void {
    this.tutorialCompletionPresentationToken += 1;
    this.collectibleRewardToken += 1;
    this.pendingCollectibleRewards.clear();
    this.pendingCompletionSession = undefined;
    this.cancelAutoClickSequence();
    this.cancelBoardEntrance();
    this.stopTutorialTraceGuide();
    this.stopTutorialCompletionIdleHint();
    this.stopPassiveTutorialIdleHint();
    this.stopPuzzle2QuestionHint(false);
    this.clearNeighborhoodPreview();
    this.stopHintPulse();
    this.stopTutorialFocusPulse(this.view);
    this.view?.root.destroy(true);
    this.session = session;
    this.syncPuzzle2Level12MaterialDataset();
    this.tutorialTraceCompleted = false;
    this.passiveTutorialIdleHintActive = false;
    this.passiveTutorialSegmentCelebrated = false;
    this.passiveTutorialMilestonesCelebrated.clear();
    this.tutorialCompletionAnimating = false;
    this.tutorialCompletionInstructionShown = false;
    session.onTutorialFocusChange?.(Boolean(
      session.tutorialTrace && !session.tutorialTrace.instructionOnly,
    ));
    this.connection = this.createConnectionProgress(session);
    this.triggeredCollectibles.clear();
    this.collectedCollectibles.clear();
    this.isDrawing = false;
    this.drawingPointerId = undefined;
    this.drawingNativePointerId = undefined;
    this.pointerLineTarget = undefined;
    this.wrongFeedbackActive = false;
    this.cellSelectionHandler = undefined;
    this.transitioning = false;
    this.boardViewportScroll = { x: 0.5, y: 0.5 };
    this.view = this.buildView(session, 0);
    this.resetLongConnectionCharge(session);
    this.applyBoardViewport();
    this.refreshView();
    this.playBoardEntrance(this.view);
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    this.locked = paused
      || this.transitioning
      || this.entranceAnimating
      || this.tutorialCompletionAnimating
      || this.connection?.complete === true;
    if (paused) {
      this.setLongConnectionChargeInteractionActive(false);
      this.stopTutorialTraceGuide();
      this.stopTutorialCompletionIdleHint();
      this.stopPassiveTutorialIdleHint();
      this.stopPuzzle2QuestionHint(false);
      this.cancelAutoClickSequence();
      this.clearNeighborhoodPreview();
      this.isDrawing = false;
      this.drawingPointerId = undefined;
      this.drawingNativePointerId = undefined;
      this.pointerLineTarget = undefined;
      this.connection?.endStroke();
      if (
        this.session
        && this.activeTutorialTrace()
        && this.connection
        && !this.connection.complete
      ) {
        this.connection = this.createConnectionProgress(this.session);
        this.resetLongConnectionCharge(this.session);
        this.session.onProgress(0, this.session.level.solutionPath.length);
      }
      this.wrongFeedbackActive = false;
      this.view?.pointerLine.clear();
      this.stopHintPulse();
      this.hideDragQuestions();
    } else if (!this.entranceAnimating) {
      this.refreshView();
      this.startTutorialTraceGuide();
      this.scheduleTutorialCompletionIdleHint();
      this.schedulePassiveTutorialIdleHint();
    }
  }

  public canUsePowerUp(): boolean {
    return Boolean(
      this.session
      && this.connection
      && !this.locked
      && !this.paused
      && !this.transitioning
      && !this.entranceAnimating
      && !this.autoClickTimer
      && !this.activeTutorialTrace()
      && !this.connection.complete,
    );
  }

  public canUndoStep(): boolean {
    return this.canUsePowerUp() && this.connection?.canUndoStep === true;
  }

  public undoLastStep(): boolean {
    if (!this.session || !this.connection || !this.canUndoStep()) return false;
    this.cancelAutoClickSequence();
    this.finishPointerInteraction();
    const progress = this.connection.undoLastStep();
    if (progress === undefined) return false;

    this.wrongFeedbackActive = false;
    this.stopHintPulse();
    this.hideDragQuestions();
    this.clearNeighborhoodPreview();
    this.refreshView();
    this.session.onProgress(progress, this.session.level.solutionPath.length);
    this.scheduleTutorialCompletionIdleHint();
    this.schedulePassiveTutorialIdleHint();
    return true;
  }

  public quickComplete(): boolean {
    if (
      !this.session
      || !this.view
      || !this.connection
      || this.transitioning
      || this.connection.complete
    ) return false;

    this.collectibleRewardToken += 1;
    this.pendingCollectibleRewards.clear();
    this.pendingCompletionSession = undefined;
    this.cancelAutoClickSequence();
    this.stopTutorialTraceGuide();
    this.stopTutorialCompletionIdleHint();
    this.stopPassiveTutorialIdleHint();
    this.stopPuzzle2QuestionHint(false);
    const entranceWasAnimating = this.entranceAnimating;
    this.cancelBoardEntrance();
    if (entranceWasAnimating) this.finishBoardEntrance(this.view, this.entranceAnimationToken);
    this.finishPointerInteraction();
    this.clearNeighborhoodPreview();
    this.stopHintPulse();
    this.paused = false;
    this.locked = false;
    this.connection = this.createConnectionProgress(this.session);
    this.resetLongConnectionCharge(this.session);
    this.session.onProgress(0, this.session.level.solutionPath.length);
    this.handleConnectionAction(this.connection.begin(0, true), false);
    for (let nextIndex = 1; nextIndex < this.session.level.solutionPath.length; nextIndex += 1) {
      const action = this.connection.extend(nextIndex);
      this.handleConnectionAction(action, false);
      if (
        action.type === 'wrong'
        || action.type === 'ignored'
        || (action.type === 'advanced' && action.complete)
      ) break;
    }
    return true;
  }

  public concealedCellKeys(): Set<string> {
    const concealed = new Set<string>();
    if (!this.session || !this.connection || this.solutionRevealed) return concealed;
    this.session.level.solutionPath.forEach((cell, index) => {
      const key = cellKey(cell);
      if (this.session!.hiddenCells.has(key) && !this.connection!.isVisible(index)) concealed.add(key);
    });
    return concealed;
  }

  public cellClientPosition(cell: Cell): { x: number; y: number } | undefined {
    if (!this.view) return undefined;
    const cellView = this.view.cells.get(cellKey(cell));
    if (!cellView) return undefined;
    const canvasBounds = this.sys.game.canvas.getBoundingClientRect();
    const gameX = this.view.root.x + cellView.x * this.view.root.scaleX;
    const gameY = this.view.root.y + cellView.y * this.view.root.scaleY;
    return {
      x: canvasBounds.left + (gameX / Math.max(1, this.scale.width)) * canvasBounds.width,
      y: canvasBounds.top + (gameY / Math.max(1, this.scale.height)) * canvasBounds.height,
    };
  }

  public setBoardViewportPosition(scrollX: number, scrollY: number): void {
    if (!this.session?.boardZoomEnabled || !this.view) return;
    this.boardViewportScroll = { x: scrollX, y: scrollY };
    this.applyBoardViewport();
    this.emitNeighborhoodPreview(null);
  }

  public setCellSelectionHandler(handler?: (cell: Cell) => void): boolean {
    if (handler && !this.canUsePowerUp()) return false;
    this.finishPointerInteraction();
    this.stopTutorialCompletionIdleHint();
    this.stopPassiveTutorialIdleHint();
    this.cellSelectionHandler = handler;
    this.refreshView();
    if (!handler) {
      this.scheduleTutorialCompletionIdleHint();
      this.schedulePassiveTutorialIdleHint();
    }
    return true;
  }

  public revealCells(cells: ReadonlyArray<Cell>): Cell[] {
    if (!this.session || !this.connection || !this.canUsePowerUp()) return [];
    const concealed = this.concealedCellKeys();
    const revealedIndexes: number[] = [];
    const seen = new Set<string>();
    cells.forEach((cell) => {
      const key = cellKey(cell);
      if (seen.has(key) || !concealed.has(key)) return;
      seen.add(key);
      const view = this.view?.cells.get(key);
      if (view) revealedIndexes.push(view.index);
    });
    if (revealedIndexes.length === 0) return [];

    this.connection.revealIndices(revealedIndexes);
    const revealed = revealedIndexes.map((index) => ({ ...this.session!.level.solutionPath[index] }));
    revealed.forEach((cell) => this.session!.hiddenCells.delete(cellKey(cell)));
    this.stopHintPulse();
    this.refreshView();
    this.playPowerUpReveal(revealedIndexes);
    return revealed;
  }

  public setSolutionReveal(revealed: boolean): void {
    this.solutionRevealed = revealed;
    if (this.entranceAnimating && this.view) {
      const view = this.view;
      this.cancelBoardEntrance();
      this.finishBoardEntrance(view, this.entranceAnimationToken);
    } else {
      this.refreshView();
    }
    if (!this.locked && this.isDrawing && this.neighborhoodPreviewIndex !== undefined) {
      this.emitNeighborhoodPreview(this.neighborhoodPreviewIndex);
    }
  }

  public setRuntimePreferences(
    preferences: Pick<
      BoardSessionInput,
      | 'showNextNumber'
      | 'showDifficultyScore'
      | 'soundEnabled'
      | 'inputMode'
      | 'touchPreviewRingDepth'
      | 'boardZoomEnabled'
    >,
  ): void {
    if (!this.session) return;
    const boardZoomChanged = this.session.boardZoomEnabled !== preferences.boardZoomEnabled;
    if (this.session.inputMode !== preferences.inputMode) {
      this.cancelAutoClickSequence();
      this.finishPointerInteraction();
      this.connection?.endStroke();
      if (usesClickInput(preferences.inputMode)) this.connection?.enableClickMode();
    }
    this.session.showNextNumber = preferences.showNextNumber;
    this.session.showDifficultyScore = preferences.showDifficultyScore;
    this.session.soundEnabled = preferences.soundEnabled;
    this.session.inputMode = preferences.inputMode;
    this.session.touchPreviewRingDepth = preferences.touchPreviewRingDepth;
    this.session.boardZoomEnabled = preferences.boardZoomEnabled;
    if (boardZoomChanged) {
      this.boardViewportScroll = { x: 0.5, y: 0.5 };
      this.applyBoardViewport();
    }
    if (!this.entranceAnimating) this.refreshView();
    if (boardZoomChanged && !this.session.boardZoomEnabled) {
      this.session.onNeighborhoodPreview?.(null);
    }
    if (!this.session.showDifficultyScore) this.hideHeldCellChoiceScore();
    if (!this.locked && this.neighborhoodPreviewIndex !== undefined) {
      this.emitNeighborhoodPreview(this.neighborhoodPreviewIndex);
    }
  }

  public setPuzzle2Level12Material(material: Puzzle2Level12Material): boolean {
    if (!this.session || !this.view || !this.usesPuzzle2Level12Charge(this.session)) return false;
    this.session.puzzleBallMaterial = material;
    this.syncPuzzle2Level12MaterialDataset();
    this.refreshView();
    this.redrawLiquidConnections();
    return true;
  }

  private syncPuzzle2Level12MaterialDataset(): void {
    const material = this.session?.puzzleBallMaterial;
    if (this.usesPuzzle2Level12Charge(this.session) && isPuzzle2Level12Material(material)) {
      this.sys.game.canvas.dataset.level12MaterialTest = material;
      return;
    }
    delete this.sys.game.canvas.dataset.level12MaterialTest;
  }

  private cellBaseEntranceTargets(
    cell: CellView,
  ): Array<CellShape | Phaser.GameObjects.Graphics> {
    return [
      cell.liquidRing,
      cell.depthSurface,
      cell.circle,
      ...(cell.materialSurface ? [cell.materialSurface] : []),
      cell.hollowRing,
      cell.glow,
    ];
  }

  private cellMarkerEntranceTargets(cell: CellView): Phaser.GameObjects.Container[] {
    return [
      cell.paletteMarker,
      cell.boardMarker,
      cell.brushMarker,
      cell.extraMarker,
      cell.bonusMarker,
    ].filter((marker): marker is Phaser.GameObjects.Container => marker !== undefined);
  }

  private prepareBoardEntrance(view: BoardView): void {
    const dropDistance = Math.max(34, Math.min(64, view.radius * 1.28));
    view.cells.forEach((cell) => {
      this.cellBaseEntranceTargets(cell).forEach((target) => {
        target
          .setAlpha(0)
          .setScale(0.92)
          .setY(cell.y - dropDistance);
      });
      cell.label.setVisible(false).setAlpha(0).setScale(0.76);
      this.cellMarkerEntranceTargets(cell).forEach((marker) => {
        marker.setAlpha(0).setScale(0.68);
      });
      cell.questionMark.setVisible(false).setAlpha(0);
    });
  }

  private playBoardEntrance(view: BoardView, prepared = false): void {
    const token = this.entranceAnimationToken;
    const cells = [...view.cells.values()];
    const baseOrder = orderBoardBasesForEntrance(cells);
    const visibleCells = orderBoardNumbersForEntrance(cells
      .filter((cell) => this.solutionRevealed || this.connection?.isVisible(cell.index) === true)
    );

    this.entranceAnimating = true;
    this.locked = true;
    this.stopHintPulse();
    if (!prepared) this.prepareBoardEntrance(view);

    if (cells.length === 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.finishBoardEntrance(view, token);
      return;
    }

    const baseStagger = boardEntranceStagger(
      baseOrder.length,
      BOARD_BASE_DROP_WINDOW_MS,
      BOARD_BASE_DROP_MAX_STAGGER_MS,
    );
    baseOrder.forEach((cell, orderIndex) => {
      const baseTween = this.tweens.add({
        targets: this.cellBaseEntranceTargets(cell),
        alpha: 1,
        y: cell.y,
        scaleX: 1,
        scaleY: 1,
        delay: orderIndex * baseStagger,
        duration: BOARD_BASE_DROP_DURATION_MS,
        ease: 'Back.easeOut',
        easeParams: [1.28],
        onComplete: orderIndex === baseOrder.length - 1
          ? () => this.playNumberEntrance(view, visibleCells, token)
          : undefined,
      });
      this.entranceTweens.push(baseTween);
    });
  }

  private playNumberEntrance(view: BoardView, visibleCells: CellView[], token: number): void {
    if (token !== this.entranceAnimationToken || this.view !== view) return;
    if (visibleCells.length === 0) {
      this.finishBoardEntrance(view, token);
      return;
    }

    visibleCells.forEach((cell) => cell.label.setVisible(true));
    const numberStagger = boardEntranceStagger(
      visibleCells.length,
      BOARD_NUMBER_REVEAL_WINDOW_MS,
      BOARD_NUMBER_REVEAL_MAX_STAGGER_MS,
    );
    const delay = this.tweens.stagger(numberStagger, { start: BOARD_NUMBER_PHASE_GAP_MS });
    const labelTween = this.tweens.add({
      targets: visibleCells.map((cell) => cell.label),
      alpha: 1,
      scaleX: 1,
      scaleY: 1,
      delay,
      duration: BOARD_NUMBER_REVEAL_DURATION_MS,
      ease: 'Back.easeOut',
      easeParams: [1.7],
      onComplete: () => this.finishBoardEntrance(view, token),
    });
    const collectibleMarkers: Phaser.GameObjects.Container[] = [];
    visibleCells.forEach((cell) => {
      if (cell.collectibleMarker && !cell.collectibleFlipEnabled) {
        collectibleMarkers.push(cell.collectibleMarker);
      }
    });
    const markerTween = collectibleMarkers.length > 0
      ? this.tweens.add({
          targets: collectibleMarkers,
          alpha: 1,
          scaleX: 1,
          scaleY: 1,
          delay,
          duration: BOARD_NUMBER_REVEAL_DURATION_MS,
          ease: 'Back.easeOut',
          easeParams: [1.55],
        })
      : undefined;
    this.entranceTweens.push(
      labelTween,
      ...(markerTween ? [markerTween] : []),
    );
  }

  private finishBoardEntrance(view: BoardView, token: number): void {
    if (token !== this.entranceAnimationToken || this.view !== view) return;
    this.entranceTweens = [];
    view.cells.forEach((cell) => {
      this.cellBaseEntranceTargets(cell).forEach((target) => {
        target.setAlpha(1).setScale(1).setY(cell.y);
      });
      cell.label.setAlpha(1).setScale(1);
      this.cellMarkerEntranceTargets(cell).forEach((marker) => marker.setAlpha(1).setScale(1));
    });
    this.entranceAnimating = false;
    this.locked = this.paused
      || this.transitioning
      || this.tutorialCompletionAnimating
      || this.connection?.complete === true;
    this.refreshView();
    if (this.locked) this.stopHintPulse();
    else {
      this.startTutorialTraceGuide(view);
      this.scheduleTutorialCompletionIdleHint(view);
      this.schedulePassiveTutorialIdleHint(view);
    }
  }

  private cancelBoardEntrance(): void {
    this.entranceAnimationToken += 1;
    this.entranceTweens.forEach((tween) => tween.stop());
    this.entranceTweens = [];
    this.entranceAnimating = false;
  }

  public async transitionTo(
    session: BoardSessionInput,
    duration = 720,
  ): Promise<void> {
    if (!this.view) {
      this.setBoard(session);
      return;
    }

    this.tutorialCompletionPresentationToken += 1;
    this.collectibleRewardToken += 1;
    this.pendingCollectibleRewards.clear();
    this.pendingCompletionSession = undefined;
    this.cancelAutoClickSequence();
    this.cancelBoardEntrance();
    this.stopTutorialTraceGuide();
    this.stopTutorialCompletionIdleHint();
    this.stopPassiveTutorialIdleHint();
    this.stopPuzzle2QuestionHint(false);
    this.locked = true;
    this.transitioning = true;
    this.clearNeighborhoodPreview();
    this.stopHintPulse();
    this.disableViewInput(this.view);
    const oldView = this.view;

    this.session = session;
    this.resetLongConnectionCharge(session);
    this.tutorialTraceCompleted = false;
    this.passiveTutorialIdleHintActive = false;
    this.passiveTutorialSegmentCelebrated = false;
    this.passiveTutorialMilestonesCelebrated.clear();
    this.tutorialCompletionAnimating = false;
    this.tutorialCompletionInstructionShown = false;
    session.onTutorialFocusChange?.(Boolean(
      session.tutorialTrace && !session.tutorialTrace.instructionOnly,
    ));
    this.connection = this.createConnectionProgress(session);
    this.triggeredCollectibles.clear();
    this.collectedCollectibles.clear();
    this.boardViewportScroll = { x: 0.5, y: 0.5 };
    this.isDrawing = false;
    this.drawingPointerId = undefined;
    this.drawingNativePointerId = undefined;
    this.pointerLineTarget = undefined;
    this.wrongFeedbackActive = false;
    this.cellSelectionHandler = undefined;

    const distance = (
      Math.max(this.scale.height, 720)
      + oldView.panelHeight * Math.abs(oldView.root.scaleY) * 0.5
      + 100
    );
    const newView = this.buildView(session, distance);
    this.view = newView;
    this.applyBoardViewport(newView, distance);
    this.refreshView();
    this.prepareBoardEntrance(newView);

    await new Promise<void>((resolve) => {
      this.tweens.add({
        targets: [oldView.root, newView.root],
        y: `-=${distance}`,
        duration: Math.max(1, Math.round(duration)),
        ease: 'Sine.easeInOut',
        onComplete: () => resolve(),
      });
    });

    this.stopTutorialFocusPulse(oldView);
    oldView.root.destroy(true);
    this.applyBoardViewport(newView);
    this.transitioning = false;
    this.playBoardEntrance(newView, true);
  }

  private stopStagePraise(): void {
    if (this.stagePraiseHideTimer !== undefined) {
      window.clearTimeout(this.stagePraiseHideTimer);
    }
    this.stagePraiseHideTimer = undefined;
    this.stagePraise?.remove();
    this.stagePraise = undefined;
  }

  private finishStagePraise(praise: HTMLElement): void {
    if (this.stagePraise !== praise) {
      praise.remove();
      return;
    }
    this.stagePraiseHideTimer = undefined;
    praise.remove();
    this.stagePraise = undefined;
  }

  public showStagePraise(
    message: string,
    {
      showSparkles = true,
      placement = 'board-above',
    }: {
      showSparkles?: boolean;
      placement?: 'board-above' | 'progress-board-gap';
    } = {},
  ): void {
    if (!this.view) return;
    this.stopStagePraise();
    const canvasBounds = this.sys.game.canvas.getBoundingClientRect();
    const cellPositions = Array.from(this.view.cells.values(), ({ cell }) => (
      this.cellClientPosition(cell)
    )).filter((position): position is { x: number; y: number } => position !== undefined);
    if (cellPositions.length === 0) return;
    const clientRadius = this.view.radius
      * this.view.root.scaleY
      * canvasBounds.height
      / Math.max(1, this.scale.height);
    const boardTop = Math.min(...cellPositions.map(({ y }) => y)) - clientRadius;
    let praiseY = Phaser.Math.Clamp(
      boardTop - Math.max(40, clientRadius * 0.9),
      canvasBounds.top + Math.max(92, canvasBounds.height * 0.14),
      canvasBounds.top + canvasBounds.height * 0.39,
    );
    if (placement === 'progress-board-gap') {
      const progressBounds = this.sys.game.canvas
        .closest<HTMLElement>('.play-screen')
        ?.querySelector<HTMLElement>('#level-progress-track')
        ?.getBoundingClientRect();
      if (progressBounds && progressBounds.width > 0 && progressBounds.height > 0) {
        const praiseHalfHeight = 34;
        const safeGap = 8;
        const minimumY = progressBounds.bottom + praiseHalfHeight + safeGap;
        const maximumY = boardTop - praiseHalfHeight - safeGap;
        praiseY = minimumY <= maximumY
          ? Phaser.Math.Clamp(
              (progressBounds.bottom + boardTop) * 0.5,
              minimumY,
              maximumY,
            )
          : maximumY;
      }
    }
    const praise = document.createElement('div');
    praise.className = 'board-stage-praise';
    praise.setAttribute('aria-hidden', 'true');
    praise.style.left = `${canvasBounds.left + canvasBounds.width * 0.5}px`;
    praise.style.top = `${praiseY}px`;
    praise.style.setProperty(
      '--stage-praise-width',
      `${Math.min(310, Math.max(200, canvasBounds.width * 0.54))}px`,
    );
    praise.style.setProperty(
      '--stage-praise-font-size',
      `${Math.max(30, Math.min(42, canvasBounds.width * 0.072))}px`,
    );
    const leftSparkle = document.createElement('span');
    leftSparkle.className = 'board-stage-praise__sparkle';
    leftSparkle.textContent = '✦';
    const title = document.createElement('strong');
    title.className = 'board-stage-praise__title';
    title.textContent = message;
    const rightSparkle = document.createElement('span');
    rightSparkle.className = 'board-stage-praise__sparkle';
    rightSparkle.textContent = '✦';
    if (showSparkles) praise.append(leftSparkle, title, rightSparkle);
    else praise.append(title);
    document.body.append(praise);
    this.stagePraise = praise;
    this.stagePraiseHideTimer = window.setTimeout(
      () => this.finishStagePraise(praise),
      1180,
    );
  }


  public async showCompletion({ revealImage = false }: { revealImage?: boolean } = {}): Promise<void> {
    if (!this.view || !this.session) return;
    const view = this.view;
    const session = this.session;
    this.locked = true;
    this.clearNeighborhoodPreview();
    this.stopHintPulse();
    this.playSound('victory');

    if (session.completionGemColors?.length) {
      await this.showGemCompletion(view, session.completionGemColors);
      return;
    }

    if (!revealImage) {
      await this.showSimpleCompletion(view);
      return;
    }

    const resource = backgroundUrl(session.level.backgroundResourcePath);
    const imageName = resource?.split('/').pop()?.replace('.png', '');
    const textureKey = imageName ? `background-${imageName}` : undefined;
    if (!textureKey || !this.textures.exists(textureKey)) {
      await this.showSimpleCompletion(view);
      return;
    }

    const frame = this.textures.getFrame(textureKey);
    if (!frame) return;

    const inset = Math.min(view.panelWidth, view.panelHeight) * 0.06;
    const pictureWidth = view.panelWidth - inset * 2;
    const pictureHeight = view.panelHeight - inset * 2;
    const image = this.add.image(view.centerX, view.centerY, textureKey);
    image.setDisplaySize(pictureWidth, pictureHeight);
    image.setAlpha(0);
    view.root.add(image);

    const rows = Math.max(1, session.level.rows);
    const columns = Math.max(1, session.level.columns);
    const cropWidth = frame.realWidth / columns;
    const cropHeight = frame.realHeight / rows;
    const tileWidth = pictureWidth / columns;
    const tileHeight = pictureHeight / rows;
    const tileScaleX = tileWidth / cropWidth;
    const tileScaleY = tileHeight / cropHeight;
    const stagger = Math.min(48, Math.max(24, 1500 / session.level.solutionPath.length));
    const pieces: Phaser.GameObjects.Image[] = [];

    this.tweens.add({
      targets: [view.solutionLines, view.lines],
      alpha: 0,
      duration: stagger * Math.max(0, session.level.solutionPath.length - 1) + 220,
      ease: 'Sine.easeInOut',
    });

    const flips = session.level.solutionPath.map((cell, index) => {
      const cellView = view.cells.get(cellKey(cell));
      if (!cellView) return Promise.resolve();

      const piece = this.add.image(cellView.x, cellView.y, textureKey);
      piece.setCrop(cell.x * cropWidth, cell.y * cropHeight, cropWidth, cropHeight);
      piece.setOrigin((cell.x + 0.5) / columns, (cell.y + 0.5) / rows);
      piece.setScale(0, tileScaleY);
      piece.setAlpha(0.96);
      view.root.add(piece);
      pieces.push(piece);

      const front = [
        cellView.liquidRing,
        cellView.depthSurface,
        cellView.circle,
        ...(cellView.materialSurface ? [cellView.materialSurface] : []),
        cellView.hollowRing,
        cellView.glow,
        cellView.label,
      ];
      return new Promise<void>((resolve) => {
        this.tweens.add({
          targets: front,
          scaleX: 0,
          delay: index * stagger,
          duration: 90,
          ease: 'Sine.easeIn',
          onComplete: () => {
            front.forEach((object) => object.setAlpha(0));
            this.tweens.add({
              targets: piece,
              scaleX: tileScaleX,
              duration: 130,
              ease: 'Back.easeOut',
              easeParams: [1.05],
              onComplete: () => resolve(),
            });
          },
        });
      });
    });

    await Promise.all(flips);
    this.tweens.add({ targets: pieces, alpha: 0, duration: 280, ease: 'Sine.easeIn' });

    await new Promise<void>((resolve) => {
      this.tweens.add({
        targets: image,
        alpha: 0.94,
        duration: 280,
        ease: 'Sine.easeOut',
        onComplete: () => resolve(),
      });
    });
    pieces.forEach((piece) => piece.destroy());
  }

  private async showSimpleCompletion(view: BoardView): Promise<void> {
    await new Promise<void>((resolve) => {
      this.tweens.add({
        targets: view.root,
        scale: 1.025,
        yoyo: true,
        duration: 220,
        ease: 'Sine.easeOut',
        onComplete: () => resolve(),
      });
    });
  }

  private async showGemCompletion(view: BoardView, gemColors: readonly string[]): Promise<void> {
    if (!this.session) return;
    const path = this.session.level.solutionPath.slice(0, gemColors.length);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stagger = reducedMotion ? 0 : Math.min(44, Math.max(22, 1200 / Math.max(1, path.length)));
    const fallbackColor = gemColors[gemColors.length - 1];
    const gems: Phaser.GameObjects.Container[] = [];

    this.tweens.add({
      targets: [view.solutionLines, view.lines],
      alpha: 0,
      duration: stagger * Math.max(0, path.length - 1) + 180,
      ease: 'Sine.easeInOut',
    });

    const rewardCells = new Set(path.map(cellKey));
    const unusedCellObjects: Phaser.GameObjects.GameObject[] = [];
    view.cells.forEach((cellView, key) => {
      if (!rewardCells.has(key)) {
        unusedCellObjects.push(
          cellView.liquidRing,
          cellView.depthSurface,
          cellView.circle,
          ...(cellView.materialSurface ? [cellView.materialSurface] : []),
          cellView.hollowRing,
          cellView.glow,
          cellView.label,
        );
      }
    });
    if (unusedCellObjects.length > 0) {
      this.tweens.add({
        targets: unusedCellObjects,
        alpha: 0.12,
        duration: reducedMotion ? 1 : 260,
        ease: 'Sine.easeOut',
      });
    }

    const flips = path.map((cell, index) => {
      const cellView = view.cells.get(cellKey(cell));
      if (!cellView) return Promise.resolve();
      const gemColor = gemColors[index] ?? fallbackColor;
      const gem = this.add.container(cellView.x, cellView.y);
      const beadRadius = view.radius * 0.82;
      const textureSize = beadRadius * 2.58;
      const shadow = this.add.image(0, view.radius * 0.1, this.coloredBeadTexture('#07101A'))
        .setDisplaySize(textureSize, textureSize)
        .setAlpha(0.34);
      const body = this.add.image(0, 0, this.coloredBeadTexture(gemColor))
        .setDisplaySize(textureSize, textureSize);
      gem.add([shadow, body]);
      gem.setScale(0, 1);
      view.root.add(gem);
      gems.push(gem);

      return new Promise<void>((resolve) => {
        this.tweens.add({
          targets: [
            cellView.liquidRing,
            cellView.depthSurface,
            cellView.circle,
            ...(cellView.materialSurface ? [cellView.materialSurface] : []),
            cellView.hollowRing,
            cellView.glow,
            cellView.label,
          ],
          scaleX: 0,
          delay: index * stagger,
          duration: reducedMotion ? 1 : 90,
          ease: 'Sine.easeIn',
          onComplete: () => {
            cellView.depthSurface.setAlpha(0);
            cellView.circle.setAlpha(0);
            cellView.materialSurface?.setAlpha(0);
            cellView.hollowRing.setAlpha(0);
            cellView.glow.setAlpha(0);
            cellView.liquidRing.setAlpha(0);
            cellView.label.setAlpha(0);
            this.tweens.add({
              targets: gem,
              scaleX: 1,
              duration: reducedMotion ? 1 : 150,
              ease: 'Back.easeOut',
              easeParams: [1.15],
              onComplete: () => resolve(),
            });
          },
        });
      });
    });

    await Promise.all(flips);
    this.tweens.add({
      targets: view.panel,
      alpha: 0.38,
      duration: reducedMotion ? 1 : 300,
      ease: 'Sine.easeOut',
    });

    const jarSize = Math.max(150, Math.min(230, view.panelWidth * 0.58, view.panelHeight * 0.48));
    const jarX = view.centerX;
    const jarY = view.centerY + Math.min(view.panelHeight * 0.22, jarSize * 0.55);
    const jar = this.add.image(jarX, jarY, 'bead-jar').setDisplaySize(jarSize, jarSize);
    const jarScaleX = jar.scaleX;
    const jarScaleY = jar.scaleY;
    jar.setScale(jarScaleX * 0.24, jarScaleY * 0.24).setAlpha(0);
    view.root.add(jar);

    await new Promise<void>((resolve) => {
      this.tweens.add({
        targets: jar,
        alpha: 1,
        scaleX: jarScaleX,
        scaleY: jarScaleY,
        duration: reducedMotion ? 1 : 300,
        ease: 'Back.easeOut',
        easeParams: [1.25],
        onComplete: () => resolve(),
      });
    });

    const columns = Math.max(5, Math.ceil(Math.sqrt(gems.length * 1.15)));
    const stored = gems.map((gem, index) => {
      const random = (salt: number): number => {
        const raw = Math.sin((index + 1) * 12.9898 + salt * 78.233) * 43758.5453;
        return raw - Math.floor(raw);
      };
      const targetX = jarX + (random(1.7) - 0.5) * jarSize * 0.36;
      const targetY = jarY + jarSize * (0.08 + Math.pow(random(2.9), 0.62) * 0.25);
      const mouthX = jarX + (random(4.1) - 0.5) * jarSize * 0.1;
      const mouthY = jarY - jarSize * 0.255;
      const startX = gem.x;
      const startY = gem.y;
      const startScaleX = gem.scaleX;
      const startScaleY = gem.scaleY;
      const mouthProgress = 0.68;
      const inverseMouthProgress = 1 - mouthProgress;
      const controlWeight = 2 * inverseMouthProgress * mouthProgress;
      const controlX = (
        mouthX
        - inverseMouthProgress * inverseMouthProgress * startX
        - mouthProgress * mouthProgress * targetX
      ) / controlWeight;
      const controlY = (
        mouthY
        - inverseMouthProgress * inverseMouthProgress * startY
        - mouthProgress * mouthProgress * targetY
      ) / controlWeight;
      const storedScale = Math.max(0.22, Math.min(0.39, 2.55 / columns))
        * (0.84 + random(5.3) * 0.28);
      const storedAngle = random(6.7) * 76 - 38;
      return new Promise<void>((resolve) => {
        const flight = { progress: 0 };
        this.tweens.add({
          targets: flight,
          progress: 1,
          delay: reducedMotion ? 0 : index * 11,
          duration: reducedMotion ? 1 : 680,
          ease: 'Sine.easeInOut',
          onUpdate: () => {
            const progress = flight.progress;
            const inverse = 1 - progress;
            gem.setPosition(
              inverse * inverse * startX
                + 2 * inverse * progress * controlX
                + progress * progress * targetX,
              inverse * inverse * startY
                + 2 * inverse * progress * controlY
                + progress * progress * targetY,
            );
            gem.setScale(
              startScaleX + (storedScale - startScaleX) * progress,
              startScaleY + (storedScale - startScaleY) * progress,
            );
            gem.setAngle(storedAngle * progress);
          },
          onComplete: () => resolve(),
        });
      });
    });
    await Promise.all(stored);

    await new Promise<void>((resolve) => {
      this.tweens.add({
        targets: jar,
        scaleX: jarScaleX * 1.035,
        scaleY: jarScaleY * 0.975,
        yoyo: true,
        duration: reducedMotion ? 1 : 180,
        ease: 'Sine.easeOut',
        onComplete: () => resolve(),
      });
    });
    if (!reducedMotion) await new Promise<void>((resolve) => { this.time.delayedCall(360, resolve); });
  }

  private coloredBeadTexture(color: string): string {
    const normalizedColor = color.toUpperCase();
    const textureKey = `bead-gem-${normalizedColor.replace('#', '')}`;
    if (this.textures.exists(textureKey)) return textureKey;

    const texture = this.textures.createCanvas(textureKey, 64, 64);
    if (!texture) return 'bead-gem';
    const source = this.textures.get('bead-gem').getSourceImage() as CanvasImageSource;
    const context = texture.context;
    context.clearRect(0, 0, 64, 64);
    context.drawImage(source, 0, 0, 64, 64);
    context.globalCompositeOperation = 'multiply';
    context.fillStyle = normalizedColor;
    context.fillRect(0, 0, 64, 64);
    context.globalCompositeOperation = 'destination-in';
    context.drawImage(source, 0, 0, 64, 64);
    context.globalCompositeOperation = 'source-over';
    texture.refresh();
    return textureKey;
  }

  private createConnectionProgress(session: BoardSessionInput): ConnectionProgress {
    const lastIndex = session.level.solutionPath.length - 1;
    const visibleIndices = session.level.solutionPath
      .map((cell, index) => ({ index, hidden: session.hiddenCells.has(cellKey(cell)) }))
      .filter(({ index, hidden }) => !hidden || index === 0 || index === lastIndex)
      .map(({ index }) => index);
    const swappableHiddenPairs = findSwappableHiddenPairs(
      session.level.solutionPath,
      session.hiddenCells,
      session.level.boardShape,
    );
    const connection = new ConnectionProgress(
      session.level.solutionPath.length,
      visibleIndices,
      swappableHiddenPairs,
      new PathCompletionSolver(
        session.level.solutionPath,
        session.level.boardShape,
      ),
    );
    if (usesClickInput(session.inputMode)) connection.enableClickMode();
    return connection;
  }

  private boardViewportLayout(view: BoardView) {
    return calculateBoardViewportLayout({
      viewportWidth: Math.max(1, this.scale.width),
      viewportHeight: Math.max(1, this.scale.height),
      contentLeft: view.centerX - view.panelWidth * 0.5,
      contentTop: view.centerY - view.panelHeight * 0.5,
      contentWidth: view.panelWidth,
      contentHeight: view.panelHeight,
      zoom: this.session?.boardZoomEnabled ? BOARD_ZOOM_SCALE : 1,
      scrollX: this.boardViewportScroll.x,
      scrollY: this.boardViewportScroll.y,
      edgeInset: this.session?.boardZoomEnabled ? BOARD_ZOOM_EDGE_INSET : 0,
    });
  }

  private applyBoardViewport(view = this.view, offsetY = 0): void {
    if (!view) return;
    const layout = this.boardViewportLayout(view);
    const zoom = this.session?.boardZoomEnabled ? BOARD_ZOOM_SCALE : 1;
    this.boardViewportScroll = { x: layout.scrollX, y: layout.scrollY };
    view.root.setScale(zoom);
    view.root.setPosition(layout.rootX, layout.rootY + offsetY);
  }

  private createDrawingBoardVisual(size: number): Phaser.GameObjects.Container {
    const board = this.add.container(0, 0);
    const artwork = this.add.graphics();
    const frameWidth = size * 0.82;
    const frameHeight = size * 0.58;
    const frameLeft = -frameWidth * 0.5;
    const frameTop = -frameHeight * 0.58;
    const frameRadius = Math.max(1.5, size * 0.055);
    const frameInset = Math.max(2, size * 0.07);

    artwork.lineStyle(Math.max(1.5, size * 0.055), 0x76502e, 1);
    artwork.beginPath();
    artwork.moveTo(-frameWidth * 0.28, frameTop + frameHeight * 0.88);
    artwork.lineTo(-frameWidth * 0.42, frameTop + frameHeight * 1.24);
    artwork.moveTo(frameWidth * 0.28, frameTop + frameHeight * 0.88);
    artwork.lineTo(frameWidth * 0.42, frameTop + frameHeight * 1.24);
    artwork.strokePath();
    artwork.fillStyle(0x9b6736, 1);
    artwork.fillRoundedRect(frameLeft, frameTop, frameWidth, frameHeight, frameRadius);
    artwork.lineStyle(Math.max(1, size * 0.025), 0xf6d99a, 0.92);
    artwork.strokeRoundedRect(frameLeft, frameTop, frameWidth, frameHeight, frameRadius);

    const canvasLeft = frameLeft + frameInset;
    const canvasTop = frameTop + frameInset;
    const canvasWidth = frameWidth - frameInset * 2;
    const canvasHeight = frameHeight - frameInset * 2;
    artwork.fillStyle(0xfbf6e8, 1);
    artwork.fillRoundedRect(canvasLeft, canvasTop, canvasWidth, canvasHeight, frameRadius * 0.5);
    artwork.fillStyle(0x75c5e8, 0.92);
    artwork.fillCircle(canvasLeft + canvasWidth * 0.75, canvasTop + canvasHeight * 0.28, Math.max(1, size * 0.052));
    artwork.lineStyle(Math.max(1, size * 0.035), 0x6ba77b, 0.95);
    artwork.beginPath();
    artwork.moveTo(canvasLeft + canvasWidth * 0.08, canvasTop + canvasHeight * 0.77);
    artwork.lineTo(canvasLeft + canvasWidth * 0.35, canvasTop + canvasHeight * 0.47);
    artwork.lineTo(canvasLeft + canvasWidth * 0.52, canvasTop + canvasHeight * 0.67);
    artwork.lineTo(canvasLeft + canvasWidth * 0.7, canvasTop + canvasHeight * 0.43);
    artwork.lineTo(canvasLeft + canvasWidth * 0.92, canvasTop + canvasHeight * 0.77);
    artwork.strokePath();
    board.add(artwork);
    return board;
  }

  private createLevelThreeBoardMarker(
    x: number,
    y: number,
    radius: number,
  ): Phaser.GameObjects.Container {
    const backing = this.add.graphics();
    backing.fillStyle(0xffffff, 0.18);
    backing.fillCircle(0, 0, radius * 0.8);
    backing.lineStyle(Math.max(1, radius * 0.055), 0xfff0bf, 0.55);
    backing.strokeCircle(0, 0, radius * 0.8);
    const board = this.createDrawingBoardVisual(radius * 1.55);
    return this.add.container(x, y, [backing, board]).setVisible(false);
  }

  private createLevelThreePaletteMarker(
    x: number,
    y: number,
    radius: number,
  ): Phaser.GameObjects.Container {
    const backing = this.add.graphics();
    backing.fillStyle(0xffffff, 0.18);
    backing.fillCircle(0, 0, radius * 0.8);
    backing.lineStyle(Math.max(1, radius * 0.055), 0xfff0bf, 0.55);
    backing.strokeCircle(0, 0, radius * 0.8);

    const palette = this.add.graphics();
    palette.fillStyle(0xf3d59a, 1);
    palette.lineStyle(Math.max(1, radius * 0.06), 0xa76f37, 0.95);
    palette.fillEllipse(0, 0, radius * 1.36, radius * 1.08);
    palette.strokeEllipse(0, 0, radius * 1.36, radius * 1.08);
    palette.fillStyle(0xffffff, 0.82);
    palette.fillCircle(radius * 0.37, radius * 0.2, radius * 0.18);
    [
      { x: -0.34, y: -0.2, color: 0xf45f72 },
      { x: -0.04, y: -0.34, color: 0xffc84a },
      { x: 0.27, y: -0.24, color: 0x52c981 },
      { x: -0.31, y: 0.18, color: 0x56a9ef },
      { x: 0.02, y: 0.22, color: 0x986eea },
    ].forEach((drop) => {
      palette.fillStyle(drop.color, 1);
      palette.fillCircle(radius * drop.x, radius * drop.y, radius * 0.115);
    });
    palette.setAngle(-10);
    return this.add.container(x, y, [backing, palette]).setVisible(false);
  }

  private createLevelThreeBrushMarker(
    x: number,
    y: number,
    radius: number,
  ): Phaser.GameObjects.Container {
    const backing = this.add.graphics();
    backing.fillStyle(0xffffff, 0.18);
    backing.fillCircle(0, 0, radius * 0.8);
    backing.lineStyle(Math.max(1, radius * 0.055), 0xfff0bf, 0.55);
    backing.strokeCircle(0, 0, radius * 0.8);
    const brush = this.add.image(0, 0, 'level-brush-collectible');
    const scale = Math.min(
      radius * 1.45 / Math.max(1, brush.width),
      radius * 1.45 / Math.max(1, brush.height),
    );
    brush.setScale(scale).setAngle(-10);
    return this.add.container(x, y, [backing, brush]).setVisible(false);
  }

  private createLevelThreeImageMarker(
    x: number,
    y: number,
    radius: number,
    textureKey: string,
  ): Phaser.GameObjects.Container {
    const backing = this.add.graphics();
    backing.fillStyle(0xffffff, 0.18);
    backing.fillCircle(0, 0, radius * 0.8);
    backing.lineStyle(Math.max(1, radius * 0.055), 0xfff0bf, 0.55);
    backing.strokeCircle(0, 0, radius * 0.8);
    const icon = this.add.image(0, 0, textureKey);
    const scale = Math.min(
      radius * 1.5 / Math.max(1, icon.width),
      radius * 1.5 / Math.max(1, icon.height),
    );
    icon.setScale(scale);
    return this.add.container(x, y, [backing, icon]).setVisible(false);
  }

  private createBoardCollectibleMarker(
    x: number,
    y: number,
    radius: number,
  ): Phaser.GameObjects.Container {
    const markerWidth = Math.max(22, radius * 1.02);
    const markerHeight = Math.max(7, radius * 0.3);
    const markerY = y + radius * 0.5;
    const plate = this.add.graphics();
    plate.fillStyle(0xffffff, 0.96);
    plate.fillRoundedRect(
      -markerWidth * 0.5,
      -markerHeight * 0.5,
      markerWidth,
      markerHeight,
      markerHeight * 0.5,
    );
    const board = this.createDrawingBoardVisual(Math.max(12, markerHeight * 1.72));
    board.setPosition(0, -markerHeight * 0.04);
    return this.add.container(x, markerY, [plate, board]);
  }

  private createBrushCollectibleMarker(
    x: number,
    y: number,
    radius: number,
  ): Phaser.GameObjects.Container {
    const markerHeight = Math.max(7, radius * 0.3);
    const markerWidth = Math.max(22, radius * 1.02);
    const markerY = y + radius * 0.5;
    const plate = this.add.graphics();
    plate.fillStyle(0xffffff, 0.96);
    plate.fillRoundedRect(
      -markerWidth * 0.5,
      -markerHeight * 0.5,
      markerWidth,
      markerHeight,
      markerHeight * 0.5,
    );
    const brush = this.add.image(0, 0, 'level-brush-collectible');
    const scale = Math.min(
      markerWidth * 0.68 / Math.max(1, brush.width),
      markerHeight * 1.8 / Math.max(1, brush.height),
    );
    brush.setScale(scale).setAngle(-8);
    return this.add.container(x, markerY, [plate, brush]);
  }

  private createTutorialTraceIcon(size: number): Phaser.GameObjects.Container {
    const halo = this.add.circle(0, 0, size * 0.27, 0xffdc69, 0.2);
    halo.setStrokeStyle(Math.max(2, size * 0.045), 0xffe99b, 0.72);
    const hand = this.add.text(0, -size * 0.08, '👆', {
      fontFamily: 'Segoe UI Emoji, Apple Color Emoji, sans-serif',
      fontSize: `${size}px`,
      align: 'center',
    }).setOrigin(0.5, 0.1);
    hand.setShadow(0, Math.max(2, size * 0.07), 'rgba(20,31,48,.32)', size * 0.12);
    return this.add.container(0, 0, [halo, hand]);
  }

  private createTutorialInstructionCard(
    width: number,
    title: string,
    body: string,
  ): TutorialInstructionView {
    const height = TUTORIAL_INSTRUCTION_CARD_HEIGHT;
    const radius = TUTORIAL_INSTRUCTION_CARD_RADIUS;
    const background = this.add.graphics();
    background.fillStyle(0x456a91, 0.12);
    background.fillRoundedRect(-width * 0.5, -height * 0.5 + 5, width, height, radius);
    background.fillStyle(0xffffff, 0.96);
    background.fillRoundedRect(-width * 0.5, -height * 0.5, width, height, radius);
    background.lineStyle(1.5, 0xbad4ed, 0.88);
    background.strokeRoundedRect(-width * 0.5, -height * 0.5, width, height, radius);

    const titleText = this.add.text(0, -13, title, {
      fontFamily: 'Nunito Sans, sans-serif',
      fontStyle: '900',
      fontSize: '22px',
      color: '#2b659f',
      align: 'center',
    }).setOrigin(0.5);
    const bodyText = this.add.text(0, 19, body, {
      fontFamily: 'Nunito Sans, sans-serif',
      fontStyle: '700',
      fontSize: '14px',
      color: '#63778d',
      align: 'center',
    }).setOrigin(0.5);

    return {
      container: this.add.container(0, 0, [background, titleText, bodyText]),
      title: titleText,
      body: bodyText,
    };
  }

  private createTutorialFocusCircleRing(radius: number): Phaser.GameObjects.Container {
    const ring = this.add.graphics();
    ring.lineStyle(7, 0xffcb3f, 0.14);
    ring.strokeCircle(0, 0, radius);
    ring.lineStyle(4, 0xffd956, 0.32);
    ring.strokeCircle(0, 0, radius);
    ring.lineStyle(2.5, 0xffeb87, 0.96);
    ring.strokeCircle(0, 0, radius);
    return this.add.container(0, 0, [ring]);
  }

  private buildView(session: BoardSessionInput, offsetY: number): BoardView {
    const width = Math.max(this.scale.width, 320);
    const height = Math.max(this.scale.height, 420);
    const viewportCenterX = width * 0.5;
    const centerX = 0;
    const centerY = height * 0.5;
    const ballColor = session.ballColor ?? levelBallColor(session.level.levelId);
    const positions = new Map<string, { x: number; y: number }>();
    const isHex = session.level.boardShape === BoardShape.Hex;
    const raw = session.level.activeCells.map((cell) => ({
      cell,
      ...projectCell(cell, session.level.boardShape),
    }));
    const xs = raw.map((entry) => entry.x);
    const ys = raw.map((entry) => entry.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const rangeX = Math.max(0, maxX - minX);
    const rangeY = Math.max(0, maxY - minY);
    const horizontalStep = maximumStepForExtent(
      rangeX,
      Math.max(1, width - BOARD_HORIZONTAL_PADDING * 2),
      isHex,
    );
    const verticalStep = maximumStepForExtent(
      rangeY,
      Math.max(1, height - BOARD_VERTICAL_PADDING * 2),
      isHex,
    );
    const step = Math.min(horizontalStep, verticalStep) * BOARD_CONTENT_SCALE;
    const baseRadius = baseCellRadiusForStep(step, isHex);
    const radius = baseRadius * CELL_RADIUS_SCALE;
    const numberFontSize = numberFontSizeForBoard(
      baseRadius,
      session.level.solutionPath.length + (session.numberOffset ?? 0),
    );

    raw.forEach((entry) => {
      positions.set(cellKey(entry.cell), {
        x: (entry.x - (minX + maxX) * 0.5) * step,
        y: centerY + (entry.y - (minY + maxY) * 0.5) * step,
      });
    });

    const panelWidth = Math.min(
      Math.max(1, width - BOARD_HORIZONTAL_PADDING * 2),
      rangeX * step + radius * 2,
    );
    const panelHeight = Math.min(
      Math.max(1, height - BOARD_VERTICAL_PADDING * 2),
      rangeY * step + radius * 2,
    );
    const root = this.add.container(viewportCenterX, offsetY);
    const panel = this.add.rectangle(centerX, centerY, panelWidth, panelHeight, 0xffffff, 0);
    const solutionLines = this.add.graphics();
    const lines = this.add.graphics();
    const pointerLine = this.add.graphics();
    root.add([panel, solutionLines, lines, pointerLine]);
    const cells = new Map<string, CellView>();

    session.level.solutionPath.forEach((cell, index) => {
      const position = positions.get(cellKey(cell));
      if (!position) return;
      const createCellShape = (shapeRadius: number, color: number, alpha: number): CellShape => {
        if (isHex) {
          return this.add.polygon(
            position.x,
            position.y,
            hexagonPoints(shapeRadius),
            color,
            alpha,
          );
        }
        return this.add.circle(position.x, position.y, shapeRadius, color, alpha);
      };
      const glowRadius = radius + CELL_GLOW_RADIUS_MARGIN;
      const glow = createCellShape(glowRadius, COLORS.hint, 0);
      glow.setStrokeStyle(CELL_GLOW_STROKE_WIDTH, COLORS.hint, 0);
      const initialCellColor = puzzleIdleCellColor(
        session,
        index,
        ballColor,
      );
      const liquidRingRadius = liquidBallRadius(radius);
      const liquidRing = createCellShape(liquidRingRadius, initialCellColor, 0);
      const depthSurface = this.add.graphics().setPosition(position.x, position.y);
      drawCellDepthSurface(
        depthSurface,
        initialCellColor,
        radius,
        session.puzzleBallMaterial,
      );
      const circle = createCellShape(radius, initialCellColor, 1);
      const materialSurface = this.add.graphics().setPosition(position.x, position.y);
      const hollowRingWidth = Math.max(1, radius * 0.035);
      const hollowRingRadius = Math.max(1, radius * 0.96);
      const hollowRing = createCellShape(hollowRingRadius, initialCellColor, 0);
      hollowRing.setStrokeStyle(
        hollowRingWidth,
        0xd5dee6,
        0,
      );
      hollowRing.setVisible(false);
      if (isHex) {
        circle.setInteractive((circle as Phaser.GameObjects.Polygon).geom, Phaser.Geom.Polygon.Contains);
      } else {
        circle.setInteractive(
          new Phaser.Geom.Circle(radius, radius, radius),
          Phaser.Geom.Circle.Contains,
        );
      }
      const label = this.add.text(
        position.x,
        position.y,
        String(index + 1 + (session.numberOffset ?? 0)),
        {
          fontFamily: 'Nunito Sans, sans-serif',
          fontStyle: '900',
          fontSize: `${numberFontSize}px`,
          color: session.puzzleBallMaterial || (
            session.emphasizeEndpointCells === true
            && (index === 0 || index === session.level.solutionPath.length - 1)
          )
            ? puzzleMaterialTextColor(session.puzzleBallMaterial, initialCellColor)
            : COLORS.text,
          align: 'center',
        },
      ).setOrigin(0.5);
      if (session.puzzleBallMaterial && !isPuzzle2Level12Material(session.puzzleBallMaterial)) {
        label.setShadow(0, Math.max(1, radius * 0.045), 'rgba(8,22,38,.5)', Math.max(1, radius * 0.055));
      } else {
        label.setShadow(0, Math.max(1, radius * 0.04), 'rgba(8,22,38,.3)', Math.max(1, radius * 0.045));
      }
      const levelThreeCollectible = session.collectiblePresentation === 'level-three';
      const paletteMarker = session.paletteCollectibleIndex === index
        ? levelThreeCollectible
          ? this.createLevelThreePaletteMarker(position.x, position.y, radius)
          : undefined
        : undefined;
      const boardMarker = session.boardCollectibleIndex === index
        ? levelThreeCollectible
          ? session.boardCollectibleTextureKey
            ? this.createLevelThreeImageMarker(
                position.x,
                position.y,
                radius,
                session.boardCollectibleTextureKey,
              )
            : this.createLevelThreeBoardMarker(position.x, position.y, radius)
          : this.createBoardCollectibleMarker(position.x, position.y, radius)
        : undefined;
      const brushMarker = session.brushCollectibleIndex === index
        ? levelThreeCollectible
          ? session.brushCollectibleTextureKey
            ? this.createLevelThreeImageMarker(
                position.x,
                position.y,
                radius,
                session.brushCollectibleTextureKey,
              )
            : this.createLevelThreeBrushMarker(position.x, position.y, radius)
          : this.createBrushCollectibleMarker(position.x, position.y, radius)
        : undefined;
      const extraMarker = session.extraCollectibleIndex === index
        ? levelThreeCollectible && session.extraCollectibleTextureKey
          ? this.createLevelThreeImageMarker(
              position.x,
              position.y,
              radius,
              session.extraCollectibleTextureKey,
            )
          : undefined
        : undefined;
      const bonusMarker = session.bonusCollectibleIndex === index
        ? levelThreeCollectible && session.bonusCollectibleTextureKey
          ? this.createLevelThreeImageMarker(
              position.x,
              position.y,
              radius,
              session.bonusCollectibleTextureKey,
            )
          : undefined
        : undefined;
      const collectibleMarker = (
        paletteMarker ?? boardMarker ?? brushMarker ?? extraMarker ?? bonusMarker
      );
      const collectibleKind = this.collectibleKindAtIndex(session, index);
      const collectibleFlipEnabled = levelThreeCollectible && collectibleMarker !== undefined;
      const labelTextHeight = label.height;
      const labelSize = baseRadius * 2;
      label.setFixedSize(labelSize, labelSize);
      label.setPadding(0, Math.max(0, (labelSize - labelTextHeight) * 0.5), 0, 0);
      const questionMark = this.add.text(position.x, position.y, '?', {
        fontFamily: 'Nunito Sans, sans-serif',
        fontStyle: '700',
        fontSize: `${numberFontSize}px`,
        color: colorHex(puzzleMaterialOutlineColor(
          session.puzzleBallMaterial,
          initialCellColor,
        )),
        align: 'center',
      }).setOrigin(0.5);
      const questionTextHeight = questionMark.height;
      questionMark.setFixedSize(labelSize, labelSize);
      questionMark.setPadding(
        0,
        Math.max(0, (labelSize - questionTextHeight) * 0.5),
        0,
        0,
      );
      questionMark
        .setVisible(false)
        .setAlpha(0)
        .setScale(HIDDEN_QUESTION_MIN_SCALE);
      circle.on('pointerdown', (pointer: Phaser.Input.Pointer) => this.handleCellDown(index, pointer));
      root.add([
        glow,
        liquidRing,
        depthSurface,
        circle,
        ...(materialSurface ? [materialSurface] : []),
        hollowRing,
        ...(paletteMarker ? [paletteMarker] : []),
        ...(boardMarker ? [boardMarker] : []),
        ...(brushMarker ? [brushMarker] : []),
        ...(extraMarker ? [extraMarker] : []),
        ...(bonusMarker ? [bonusMarker] : []),
        label,
        questionMark,
      ]);
      cells.set(cellKey(cell), {
        cell,
        index,
        x: position.x,
        y: position.y,
        liquidRing,
        depthSurface,
        circle,
        materialSurface,
        hollowRing,
        glow,
        label,
        paletteMarker,
        boardMarker,
        brushMarker,
        extraMarker,
        bonusMarker,
        collectibleMarker,
        collectibleFlipEnabled,
        collectibleRevealed: false,
        collectibleCollected: collectibleKind !== undefined
          && this.collectedCollectibles.has(collectibleKind),
        collectibleFlipAnimating: false,
        questionMark,
        questionShown: false,
      });
    });

    const choiceScore = this.add.text(0, 0, '', {
      fontFamily: 'Nunito Sans, sans-serif',
      fontStyle: '900',
      fontSize: `${Math.max(11, Math.min(18, numberFontSize * 0.58))}px`,
      color: '#ffffff',
      stroke: '#26374a',
      strokeThickness: Math.max(2, numberFontSize * 0.09),
      align: 'center',
    }).setOrigin(0.5).setVisible(false);
    root.add(choiceScore);

    const sessionTutorialConfig = session.tutorialTrace;
    const tutorialConfig = this.tutorialTraceCompleted ? undefined : sessionTutorialConfig;
    const instructionTitle = tutorialConfig?.instructionTitle ?? (
      this.tutorialCompletionInstructionShown
        ? sessionTutorialConfig?.completionInstructionTitle
        : this.tutorialCompletionAnimating
          ? sessionTutorialConfig?.instructionTitle
          : undefined
    );
    const instructionBody = tutorialConfig?.instructionBody ?? (
      this.tutorialCompletionInstructionShown
        ? sessionTutorialConfig?.completionInstructionBody
        : this.tutorialCompletionAnimating
          ? sessionTutorialConfig?.instructionBody
          : undefined
    );
    let tutorialInstruction: TutorialInstructionView | undefined;
    if (instructionTitle && instructionBody) {
      const instructionWidth = Math.min(320, Math.max(246, width - 54));
      const instructionReferenceStep = Math.min(
        maximumStepForExtent(
          3,
          Math.max(1, width - BOARD_HORIZONTAL_PADDING * 2),
          false,
        ),
        maximumStepForExtent(
          0,
          Math.max(1, height - BOARD_VERTICAL_PADDING * 2),
          false,
        ),
      );
      const instructionReferenceRadius = baseCellRadiusForStep(
        instructionReferenceStep,
        false,
      ) * CELL_RADIUS_SCALE;
      const instructionY = Math.max(
        TUTORIAL_INSTRUCTION_CARD_HEIGHT * 0.5 + 29,
        centerY
          - instructionReferenceRadius
          - instructionReferenceStep
          - TUTORIAL_INSTRUCTION_CARD_HEIGHT * 0.5
          - 24,
      );
      const instructionCard = this.createTutorialInstructionCard(
        instructionWidth,
        instructionTitle,
        instructionBody,
      );
      instructionCard.container.setPosition(centerX, instructionY);
      root.add(instructionCard.container);
      tutorialInstruction = instructionCard;
    }

    const tutorialFocusIndices = tutorialConfig
      ? tutorialConfig.instructionOnly
        ? tutorialConfig.passiveFocusIndices ?? []
        : Array.from(
            {
              length: Math.abs(tutorialConfig.endIndex - tutorialConfig.startIndex) + 1,
            },
            (_, offset) => Math.min(tutorialConfig.startIndex, tutorialConfig.endIndex) + offset,
          )
      : [];
    const delayedPassiveTutorialFocus = Boolean(
      tutorialConfig?.instructionOnly
      && tutorialConfig.passiveHintDelayMs !== undefined,
    );
    const tutorialFocusIndexSet = new Set(tutorialFocusIndices);
    const tutorialFocus = tutorialConfig && tutorialFocusIndexSet.size > 0
      ? (() => {
          const rings = [...cells.values()]
            .filter((cell) => tutorialFocusIndexSet.has(cell.index))
            .map((cell) => (
              this.createTutorialFocusCircleRing(radius + 4).setPosition(cell.x, cell.y)
            ));
          root.add(rings);
          rings.forEach((ring) => {
            ring
              .setAlpha(delayedPassiveTutorialFocus ? 0 : 0.7)
              .setScale(0.985)
              .setVisible(!delayedPassiveTutorialFocus);
          });
          const pulseTween = (
            delayedPassiveTutorialFocus
            || window.matchMedia('(prefers-reduced-motion: reduce)').matches
          )
            ? undefined
            : this.tweens.add({
                targets: rings,
                alpha: 1,
                scaleX: 1.018,
                scaleY: 1.018,
                duration: 1050,
                ease: 'Sine.easeInOut',
                yoyo: true,
                repeat: -1,
              });
          if (!pulseTween && !delayedPassiveTutorialFocus) {
            rings.forEach((ring) => ring.setAlpha(0.92).setScale(1));
          }
          return {
            rings,
            pulseTween,
          };
        })()
      : undefined;
    const tutorialStartCell = tutorialConfig
      ? session.level.solutionPath[tutorialConfig.startIndex]
      : undefined;
    const tutorialEndCell = tutorialConfig
      ? session.level.solutionPath[tutorialConfig.endIndex]
      : undefined;
    const tutorialStartView = tutorialStartCell
      ? cells.get(cellKey(tutorialStartCell))
      : undefined;
    const tutorialEndView = tutorialEndCell
      ? cells.get(cellKey(tutorialEndCell))
      : undefined;
    const tutorialTrace = (
      tutorialConfig
      && !tutorialConfig.instructionOnly
      && tutorialStartView
      && tutorialEndView
    )
      ? (() => {
          const container = this.createTutorialTraceIcon(
            Math.max(36, Math.min(58, radius * 0.92)),
          );
          container
            .setPosition(tutorialStartView.x, tutorialStartView.y)
            .setAlpha(0)
            .setVisible(false);
          root.add(container);
          return {
            container,
            startX: tutorialStartView.x,
            startY: tutorialStartView.y,
            endX: tutorialEndView.x,
            endY: tutorialEndView.y,
          };
        })()
      : undefined;
    const tutorialCompletionIdleHint = (
      sessionTutorialConfig?.nextStepHintDelayMs !== undefined
    )
      ? (() => {
          const container = this.createTutorialTraceIcon(
            Math.max(36, Math.min(58, radius * 0.92)),
          );
          container
            .setPosition(0, 0)
            .setAlpha(0)
            .setVisible(false);
          root.add(container);
          return {
            container,
            startX: 0,
            startY: 0,
            endX: 0,
            endY: 0,
          };
        })()
      : undefined;

    return {
      root,
      panel,
      solutionLines,
      lines,
      pointerLine,
      choiceScore,
      cells,
      radius,
      step,
      numberFontSize,
      centerX,
      centerY,
      panelWidth,
      panelHeight,
      ballColor,
      tutorialTrace,
      tutorialCompletionIdleHint,
      tutorialInstruction,
      tutorialFocus,
    };
  }

  private refreshView(): void {
    if (!this.view || !this.session) return;
    const path = this.session.level.solutionPath;
    const selectingCell = this.cellSelectionHandler !== undefined;
    this.view.solutionLines.clear();
    if (this.solutionRevealed) {
      this.view.solutionLines.lineStyle(Math.max(3, this.view.radius * 0.18), this.view.ballColor, 0.58);
      this.view.solutionLines.beginPath();
      path.forEach((cell, index) => {
        const cellView = this.view!.cells.get(cellKey(cell));
        if (!cellView) return;
        if (index === 0) this.view!.solutionLines.moveTo(cellView.x, cellView.y);
        else this.view!.solutionLines.lineTo(cellView.x, cellView.y);
      });
      this.view.solutionLines.strokePath();
    }

    this.drawConnectedBridges();
    if (!this.isDrawing) this.view.pointerLine.clear();

    const clickInput = usesClickInput(this.session.inputMode);
    const suggestedNextHint = this.session.showNextNumber && !clickInput && !selectingCell
      ? this.connection?.suggestedNextHint()
      : undefined;
    const usesPuzzle2QuestionHints = this.session.ambiguousStepQuestionDelayMs !== undefined;
    const puzzle2QuestionAnchorIndex = usesPuzzle2QuestionHints
      ? this.connection?.suggestedAmbiguousStepAnchor()
      : undefined;
    const showPuzzle2QuestionHints = usesPuzzle2QuestionHints
      && puzzle2QuestionAnchorIndex !== undefined
      && this.isDrawing
      && this.session.showNextNumber
      && !clickInput
      && !selectingCell
      && (
        this.session.ambiguousStepQuestionDelayMs === 0
        || this.puzzle2QuestionHintActive
      )
      && !this.paused
      && !this.locked
      && !this.transitioning
      && !this.entranceAnimating;
    const nextHint = usesPuzzle2QuestionHints && suggestedNextHint?.consecutive === false
      ? undefined
      : suggestedNextHint;
    const currentClickIndex = clickInput && !selectingCell
      ? this.connection?.currentClickIndex
      : undefined;
    const dragQuestionCenter = usesPuzzle2QuestionHints
      ? showPuzzle2QuestionHints && puzzle2QuestionAnchorIndex !== undefined
        ? path[puzzle2QuestionAnchorIndex]
        : undefined
      : this.isDrawing && this.connection?.activeIndex !== undefined
        ? path[this.connection.activeIndex]
        : undefined;
    let activeHintCell: CellView | undefined;

    this.view.cells.forEach((cellView, key) => {
      const selected = this.connection?.isNodeConnected(cellView.index) === true
        || this.connection?.activeIndex === cellView.index;
      const numberVisible = this.solutionRevealed
        || this.connection?.isVisible(cellView.index) === true;
      const revealedHidden = this.solutionRevealed
        && this.connection?.isVisible(cellView.index) !== true
        && this.session!.hiddenCells.has(key);
      const concealed = this.session!.hiddenCells.has(key) && !numberVisible;
      const tutorialEmphasized = concealed
        && this.activeTutorialTrace()?.emphasisIndex === cellView.index;
      const tutorialConfig = this.session!.tutorialTrace;
      const passiveTutorialQuestion = concealed
        && tutorialConfig?.instructionOnly === true
        && tutorialConfig.passiveQuestionIndex === cellView.index
        && (
          tutorialConfig.passiveHintDelayMs === undefined
          || this.passiveTutorialIdleHintActive
        );
      const adjacentConcealedQuestion = shouldShowDragQuestion(
        dragQuestionCenter,
        cellView.cell,
        concealed,
      );
      const puzzle2StepQuestion = showPuzzle2QuestionHints && adjacentConcealedQuestion;
      const showQuestion = passiveTutorialQuestion || (
        usesPuzzle2QuestionHints ? puzzle2StepQuestion : adjacentConcealedQuestion
      );
      const level12MaterialColor = isPuzzle2Level12Material(
        this.session!.puzzleBallMaterial,
      )
        ? puzzle2Level12MaterialColor(cellView.index)
        : undefined;
      const artworkColor = selected && level12MaterialColor === undefined
        ? this.session!.artworkCellColors?.[cellView.index]
        : undefined;
      const idleCellColor = puzzleIdleCellColor(
        this.session!,
        cellView.index,
        this.view!.ballColor,
      );
      const cellColor = level12MaterialColor ?? artworkColor ?? idleCellColor;
      const faceColor = tutorialEmphasized ? COLORS.tutorialEmphasis : cellColor;
      const emphasizedEndpoint = this.session!.emphasizeEndpointCells === true
        && !selected
        && (
          cellView.index === 0
          || cellView.index === path.length - 1
        );
      const outlineColor = puzzleMaterialOutlineColor(
        this.session!.puzzleBallMaterial,
        this.session!.emphasizeEndpointCells === true ? cellColor : idleCellColor,
      );
      cellView.label.setText(String(
        (this.connection?.displayNumber(cellView.index) ?? cellView.index + 1)
        + (this.session?.numberOffset ?? 0),
      ));
      cellView.liquidRing.setFillStyle(
        cellColor,
        selected ? puzzleMaterialRingAlpha(this.session!.puzzleBallMaterial) : 0,
      );
      cellView.circle.setFillStyle(
        faceColor,
        concealed && !tutorialEmphasized
          ? 0
          : puzzleMaterialBaseAlpha(this.session!.puzzleBallMaterial),
      );
      cellView.circle.setStrokeStyle(
        Math.max(1.2, this.view!.radius * 0.055),
        darkenedColor(faceColor, 0.42),
        concealed && !tutorialEmphasized
          ? 0
          : this.session!.puzzleBallMaterial
            ? 0.08
            : 0.24,
      );
      if (concealed && !tutorialEmphasized) {
        drawEmptyCellDepthSurface(cellView.depthSurface, this.view!.radius);
      } else {
        drawCellDepthSurface(
          cellView.depthSurface,
          faceColor,
          this.view!.radius,
          this.session!.puzzleBallMaterial,
        );
      }
      cellView.depthSurface.setVisible(true);
      if (cellView.materialSurface) {
        cellView.materialSurface.clear();
        if (this.session!.puzzleBallMaterial) {
          drawMaterialOrb(
            cellView.materialSurface,
            this.session!.puzzleBallMaterial,
            faceColor,
            this.view!.radius,
            cellView.index,
          );
        } else {
          drawStandardOrbSurface(
            cellView.materialSurface,
            faceColor,
            this.view!.radius,
          );
        }
        cellView.materialSurface.setVisible(!concealed || tutorialEmphasized);
      }
      cellView.hollowRing.setStrokeStyle(
        Math.max(1, this.view!.radius * 0.035),
        0xd5dee6,
        0,
      );
      cellView.hollowRing.setVisible(concealed && !tutorialEmphasized);
      cellView.label.setVisible(numberVisible);
      cellView.label.setAlpha(1);
      cellView.label.setColor(
        selected || emphasizedEndpoint || this.session!.puzzleBallMaterial
          ? puzzleMaterialTextColor(this.session!.puzzleBallMaterial, cellColor)
          : revealedHidden
            ? COLORS.revealedHiddenText
            : COLORS.text,
      );
      cellView.label.setFontStyle(revealedHidden ? 'italic 900' : '900');
      this.updateLevelThreeCollectibleFace(cellView, numberVisible);
      if (passiveTutorialQuestion) {
        this.tweens.killTweensOf(cellView.questionMark);
        cellView.questionShown = true;
        cellView.questionMark
          .setVisible(true)
          .setColor('#d99118')
          .setStroke('#fff8d8', 2)
          .setAlpha(0.9)
          .setScale(1.04);
      } else {
        cellView.questionMark
          .setColor(puzzle2StepQuestion ? '#d99118' : colorHex(outlineColor))
          .setStroke(puzzle2StepQuestion ? '#fff8d8' : '#000000', puzzle2StepQuestion ? 2 : 0);
        this.setQuestionMarkVisible(
          cellView,
          showQuestion,
          puzzle2StepQuestion ? PUZZLE2_QUESTION_HINT_ALPHA : HIDDEN_QUESTION_ALPHA,
        );
      }
      const hint = cellView.index === nextHint?.index;
      const clickCurrent = cellView.index === currentClickIndex;
      const minimumNumberHalo = this.session!.showMinimumNumberHalo === true
        && cellView.index === 0
        && this.connection?.isNodeConnected(cellView.index) !== true;
      const hintColor = nextHint?.consecutive ? COLORS.consecutiveHint : COLORS.hint;
      const glowColor = selectingCell
        ? COLORS.powerUpTarget
        : minimumNumberHalo
          ? COLORS.minimumNumberHalo
          : clickCurrent
            ? cellColor
            : hintColor;
      cellView.glow.setFillStyle(
        glowColor,
        selectingCell
          ? 0.13
          : minimumNumberHalo
            ? 0.12
            : clickCurrent
              ? 0.12
              : hint
                ? 0.2
                : 0,
      );
      cellView.glow.setStrokeStyle(
        CELL_GLOW_STROKE_WIDTH,
        glowColor,
        selectingCell
          ? 0.72
          : minimumNumberHalo
            ? 0.78
            : clickCurrent
              ? 0.92
              : hint
                ? 0.9
                : 0,
      );
      if (hint || clickCurrent) activeHintCell = cellView;
    });

    this.startHintPulse(activeHintCell);
    if (this.session.boardZoomEnabled && this.neighborhoodPreviewIndex === undefined) {
      this.emitNeighborhoodPreview(null);
    }
  }

  private updateLevelThreeCollectibleFace(
    cell: CellView,
    numberVisible: boolean,
  ): void {
    if (!cell.collectibleFlipEnabled || !cell.collectibleMarker) return;
    const marker = cell.collectibleMarker;
    const revealed = cell.collectibleRevealed
      && (!cell.collectibleCollected || cell.collectibleFlipAnimating);
    cell.label.setVisible(numberVisible && !revealed);
    marker.setVisible(revealed);
    if (!cell.collectibleFlipAnimating) marker.setAlpha(1).setScale(1);
  }

  private tweenCollectibleTargets(
    targets: Phaser.GameObjects.GameObject[],
    options: CollectibleTweenOptions,
  ): Promise<void> {
    return new Promise((resolve) => {
      let settled = false;
      const finish = (): void => {
        if (settled) return;
        settled = true;
        window.clearTimeout(fallback);
        resolve();
      };
      const fallback = window.setTimeout(
        finish,
        options.duration * (options.yoyo ? 2 : 1) + 120,
      );
      this.tweens.add({
        targets,
        ...options,
        onUpdate: () => this.redrawLiquidConnections(),
        onComplete: finish,
        onStop: finish,
      });
    });
  }

  private async flipLevelThreeCollectible(
    cell: CellView,
    revealed: boolean,
    numberVisible: boolean,
    token: number,
  ): Promise<void> {
    if (!cell.collectibleFlipEnabled || !cell.collectibleMarker) return;
    const marker = cell.collectibleMarker;
    const frontTargets = [cell.liquidRing, cell.depthSurface, cell.circle, cell.label];
    const backTargets = [cell.liquidRing, cell.depthSurface, cell.circle, marker];
    const allTargets = [...frontTargets, ...backTargets];
    this.tweens.killTweensOf(allTargets);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      cell.collectibleRevealed = revealed;
      cell.collectibleFlipAnimating = false;
      allTargets.forEach((target) => { target.scaleX = 1; });
      this.updateLevelThreeCollectibleFace(cell, numberVisible);
      this.redrawLiquidConnections();
      return;
    }

    cell.collectibleFlipAnimating = true;
    if (revealed) {
      cell.collectibleRevealed = false;
      marker.setVisible(false).setAlpha(1).setScale(1);
      cell.label.setVisible(numberVisible).setScale(1);
      await this.tweenCollectibleTargets(frontTargets, {
        scaleX: COLLECTIBLE_FLIP_SCALE_X,
        duration: 145,
        ease: 'Cubic.easeIn',
      });
      if (token !== this.collectibleRewardToken || !cell.circle.active) return;

      cell.collectibleRevealed = true;
      cell.label.setVisible(false);
      marker.setVisible(true).setAlpha(1);
      marker.scaleX = COLLECTIBLE_FLIP_SCALE_X;
      this.playLevelThreeCollectibleSparkles(cell);
      await this.tweenCollectibleTargets(backTargets, {
        scaleX: 1,
        duration: 190,
        ease: 'Back.easeOut',
        easeParams: [1.7],
      });
      if (token !== this.collectibleRewardToken || !cell.circle.active) return;
      await this.tweenCollectibleTargets([marker], {
        scaleX: 1.14,
        scaleY: 1.14,
        duration: 150,
        ease: 'Sine.easeInOut',
        yoyo: true,
      });
      marker.setScale(1);
    } else {
      cell.collectibleRevealed = true;
      marker.setVisible(true);
      await this.tweenCollectibleTargets(backTargets, {
        scaleX: COLLECTIBLE_FLIP_SCALE_X,
        duration: 145,
        ease: 'Cubic.easeIn',
      });
      if (token !== this.collectibleRewardToken || !cell.circle.active) return;

      cell.collectibleRevealed = false;
      marker.setVisible(false).setAlpha(1).setScale(1);
      cell.label.setVisible(numberVisible);
      frontTargets.forEach((target) => { target.scaleX = COLLECTIBLE_FLIP_SCALE_X; });
      await this.tweenCollectibleTargets(frontTargets, {
        scaleX: 1,
        duration: 190,
        ease: 'Back.easeOut',
        easeParams: [1.7],
      });
    }

    if (token !== this.collectibleRewardToken || !cell.circle.active) return;
    allTargets.forEach((target) => { target.scaleX = 1; });
    marker.setAlpha(1).setScale(1);
    cell.collectibleFlipAnimating = false;
    this.updateLevelThreeCollectibleFace(cell, numberVisible);
    this.redrawLiquidConnections();
  }

  private playLevelThreeCollectibleSparkles(cell: CellView): void {
    if (
      !this.view
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) return;
    const radius = this.view.radius;
    const fragments = [
      { x: -.82, y: -.68, travelX: -.24, travelY: -.4, size: .29, delay: 0, color: 0xffd05c, angle: -14 },
      { x: .84, y: -.72, travelX: .27, travelY: -.36, size: .25, delay: 75, color: 0xfff0a5, angle: 18 },
      { x: .92, y: .52, travelX: .3, travelY: .26, size: .21, delay: 142, color: 0xf2a84e, angle: 42 },
    ];

    fragments.forEach((fragment) => {
      const outerRadius = Math.max(6, radius * fragment.size);
      const sparkle = this.add.star(
        cell.x + radius * fragment.x,
        cell.y + radius * fragment.y,
        4,
        outerRadius * .28,
        outerRadius,
        fragment.color,
        1,
      );
      sparkle
        .setStrokeStyle(Math.max(1, radius * .035), 0x8f5524, .58)
        .setAlpha(.88)
        .setScale(.76)
        .setAngle(fragment.angle);
      this.view!.root.add(sparkle);
      this.tweens.add({
        targets: sparkle,
        alpha: 1,
        scaleX: 1.12,
        scaleY: 1.12,
        delay: fragment.delay,
        duration: 170,
        ease: 'Back.easeOut',
        easeParams: [1.25],
        onComplete: () => {
          this.tweens.add({
            targets: sparkle,
            x: sparkle.x + radius * fragment.travelX,
            y: sparkle.y + radius * fragment.travelY,
            alpha: 0,
            scaleX: .4,
            scaleY: .4,
            angle: sparkle.angle + 28,
            duration: 460,
            ease: 'Sine.easeOut',
            onComplete: () => sparkle.destroy(),
          });
        },
      });
    });
  }

  private setQuestionMarkVisible(
    cell: CellView,
    visible: boolean,
    targetAlpha = HIDDEN_QUESTION_ALPHA,
  ): void {
    if (cell.questionShown === visible) return;
    cell.questionShown = visible;
    this.tweens.killTweensOf(cell.questionMark);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      cell.questionMark
        .setVisible(visible)
        .setAlpha(visible ? targetAlpha : 0)
        .setScale(visible ? 1 : HIDDEN_QUESTION_MIN_SCALE);
      return;
    }

    if (visible) {
      if (!cell.questionMark.visible) {
        cell.questionMark
          .setAlpha(0)
          .setScale(HIDDEN_QUESTION_MIN_SCALE);
      }
      cell.questionMark.setVisible(true);
      this.tweens.add({
        targets: cell.questionMark,
        alpha: targetAlpha,
        scaleX: 1,
        scaleY: 1,
        duration: HIDDEN_QUESTION_SHOW_DURATION_MS,
        ease: 'Back.easeOut',
      });
      return;
    }

    if (!cell.questionMark.visible) {
      cell.questionMark
        .setAlpha(0)
        .setScale(HIDDEN_QUESTION_MIN_SCALE);
      return;
    }
    this.tweens.add({
      targets: cell.questionMark,
      alpha: 0,
      scaleX: HIDDEN_QUESTION_MIN_SCALE,
      scaleY: HIDDEN_QUESTION_MIN_SCALE,
      duration: HIDDEN_QUESTION_HIDE_DURATION_MS,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        if (!cell.questionShown) cell.questionMark.setVisible(false);
      },
    });
  }

  private hideDragQuestions(): void {
    this.view?.cells.forEach((cell) => this.setQuestionMarkVisible(cell, false));
  }

  private drawConnectedBridges(): void {
    if (!this.view || !this.session) return;
    const path = this.session.level.solutionPath;
    const baseRadius = liquidBallRadius(this.view.radius);
    this.view.lines.clear();

    for (const [fromIndex, toIndex] of this.connection?.connectedNodePairs() ?? []) {
      const from = this.view.cells.get(cellKey(path[fromIndex]));
      const to = this.view.cells.get(cellKey(path[toIndex]));
      if (!from || !to) continue;
      const fromScale = Math.max(
        0.01,
        (Math.abs(from.liquidRing.scaleX) + Math.abs(from.liquidRing.scaleY)) * 0.5,
      );
      const toScale = Math.max(
        0.01,
        (Math.abs(to.liquidRing.scaleX) + Math.abs(to.liquidRing.scaleY)) * 0.5,
      );
      // A connection inherits the color of the circle it leaves. The color
      // changes only after reaching the next circle, matching the visual rule
      // "7 -> 8 uses 7's color; the next segment starts with 8's color".
      const segmentColor = isPuzzle2Level12Material(this.session.puzzleBallMaterial)
        ? puzzle2Level12MaterialColor(fromIndex)
        : this.session.artworkCellColors?.[fromIndex]
          ?? puzzleMaterialCellColor(
            this.session.puzzleBallMaterial,
            fromIndex,
            this.view.ballColor,
          );
      drawMaterialBridge(
        this.view.lines,
        this.session.puzzleBallMaterial,
        segmentColor,
        from.x,
        from.y,
        baseRadius * fromScale,
        to.x,
        to.y,
        baseRadius * toScale,
      );
    }
  }

  private redrawLiquidConnections(): void {
    this.drawConnectedBridges();
    if (!this.view) return;
    if (!this.isDrawing || !this.pointerLineTarget) {
      this.view.pointerLine.clear();
      return;
    }
    this.drawPointerLine(this.pointerLineTarget.x, this.pointerLineTarget.y);
  }

  private startHintPulse(cell?: CellView): void {
    if (this.hintCell === cell && this.hintTween?.isPlaying()) return;
    this.stopHintPulse();
    if (!cell) return;

    this.hintCell = cell;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      cell.glow.setScale(1).setAlpha(1);
      return;
    }

    cell.glow.setScale(0.94).setAlpha(0.64);
    this.hintTween = this.tweens.add({
      targets: cell.glow,
      scale: CELL_HINT_MAX_SCALE,
      alpha: 1,
      duration: 880,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
    });
  }

  private stopHintPulse(): void {
    this.hintTween?.stop();
    this.hintTween = undefined;
    this.hintCell?.glow.setScale(1).setAlpha(1);
    this.hintCell = undefined;
  }

  private stopPuzzle2QuestionHint(refresh: boolean): void {
    this.puzzle2QuestionHintDelayTimer?.remove(false);
    this.puzzle2QuestionHintDelayTimer = undefined;
    if (!this.puzzle2QuestionHintActive) return;
    this.puzzle2QuestionHintActive = false;
    if (refresh && !this.entranceAnimating) this.refreshView();
  }

  private canSchedulePuzzle2QuestionHint(): boolean {
    return Boolean(
      this.session
      && (this.session.ambiguousStepQuestionDelayMs ?? 0) > 0
      && this.isDrawing
      && this.session.showNextNumber
      && !usesClickInput(this.session.inputMode)
      && this.connection?.suggestedAmbiguousStepAnchor() !== undefined
      && !this.solutionRevealed
      && !this.paused
      && !this.locked
      && !this.transitioning
      && !this.entranceAnimating
      && !this.cellSelectionHandler,
    );
  }

  private schedulePuzzle2QuestionHint(): void {
    this.stopPuzzle2QuestionHint(true);
    if (!this.canSchedulePuzzle2QuestionHint() || !this.session || !this.view) return;
    const session = this.session;
    const view = this.view;
    const delay = Math.max(0, session.ambiguousStepQuestionDelayMs ?? 0);
    this.puzzle2QuestionHintDelayTimer = this.time.delayedCall(delay, () => {
      this.puzzle2QuestionHintDelayTimer = undefined;
      if (this.session !== session || this.view !== view || !this.canSchedulePuzzle2QuestionHint()) return;
      this.puzzle2QuestionHintActive = true;
      this.refreshView();
    });
  }

  private stopTutorialTraceTweens(): void {
    this.tutorialTraceTweens.forEach((tween) => tween.stop());
    this.tutorialTraceTweens = [];
  }

  private activeTutorialTrace(): BoardSessionInput['tutorialTrace'] {
    const config = this.tutorialTraceCompleted ? undefined : this.session?.tutorialTrace;
    return config?.instructionOnly ? undefined : config;
  }

  private stopTutorialTraceGuide(): void {
    this.tutorialTraceTimer?.remove(false);
    this.tutorialTraceTimer = undefined;
    this.stopTutorialTraceTweens();
    this.view?.tutorialTrace?.container.setAlpha(0).setVisible(false);
  }

  private stopTutorialCompletionIdleHintTweens(): void {
    this.tutorialCompletionIdleHintTweens.forEach((tween) => tween.stop());
    this.tutorialCompletionIdleHintTweens = [];
  }

  private stopTutorialCompletionIdleHint(): void {
    this.tutorialCompletionIdleHintDelayTimer?.remove(false);
    this.tutorialCompletionIdleHintDelayTimer = undefined;
    this.tutorialCompletionIdleHintLoopTimer?.remove(false);
    this.tutorialCompletionIdleHintLoopTimer = undefined;
    this.stopTutorialCompletionIdleHintTweens();
    this.view?.tutorialCompletionIdleHint?.container.setAlpha(0).setVisible(false);
  }

  private stopPassiveTutorialIdleHintTweens(): void {
    this.passiveTutorialIdleHintTweens.forEach((tween) => tween.stop());
    this.passiveTutorialIdleHintTweens = [];
  }

  private passiveTutorialQuestionCell(): CellView | undefined {
    const questionIndex = this.session?.tutorialTrace?.passiveQuestionIndex;
    const questionCell = questionIndex === undefined
      ? undefined
      : this.session?.level.solutionPath[questionIndex];
    return questionCell ? this.view?.cells.get(cellKey(questionCell)) : undefined;
  }

  private stopPassiveTutorialIdleHint(): void {
    this.passiveTutorialIdleHintDelayTimer?.remove(false);
    this.passiveTutorialIdleHintDelayTimer = undefined;
    this.passiveTutorialIdleHintHideTimer?.remove(false);
    this.passiveTutorialIdleHintHideTimer = undefined;
    this.stopPassiveTutorialIdleHintTweens();
    this.passiveTutorialIdleHintActive = false;

    const config = this.session?.tutorialTrace;
    if (config?.passiveHintDelayMs === undefined) return;
    const focus = this.view?.tutorialFocus;
    focus?.pulseTween?.stop();
    if (focus) {
      focus.pulseTween = undefined;
      focus.rings.forEach((ring) => (
        ring.setVisible(false).setAlpha(0).setScale(0.985)
      ));
    }
    const question = this.passiveTutorialQuestionCell();
    if (!question || !this.view) return;
    this.tweens.killTweensOf(question.questionMark);
    question.questionShown = false;
    question.questionMark
      .setVisible(false)
      .setColor(colorHex(this.view.ballColor))
      .setStroke('#000000', 0)
      .setAlpha(0)
      .setScale(HIDDEN_QUESTION_MIN_SCALE);
  }

  private activePassiveTutorialIdleHint(): BoardSessionInput['tutorialTrace'] {
    const config = this.session?.tutorialTrace;
    if (
      config?.instructionOnly !== true
      || config.passiveHintDelayMs === undefined
      || config.nextStepHintDelayMs !== undefined
    ) return undefined;
    return config;
  }

  private canShowPassiveTutorialIdleHint(
    config: NonNullable<BoardSessionInput['tutorialTrace']>,
    view: BoardView,
  ): boolean {
    return Boolean(
      this.activePassiveTutorialIdleHint() === config
      && this.view === view
      && view.tutorialFocus
      && this.passiveTutorialQuestionCell()
      && this.connection?.progress === 0
      && !this.connection.complete
      && !this.solutionRevealed
      && !this.isDrawing
      && !this.paused
      && !this.locked
      && !this.transitioning
      && !this.entranceAnimating
      && !this.cellSelectionHandler,
    );
  }

  private schedulePassiveTutorialIdleHint(view = this.view): void {
    this.stopPassiveTutorialIdleHint();
    const config = this.activePassiveTutorialIdleHint();
    if (!config || !view || !this.canShowPassiveTutorialIdleHint(config, view)) return;
    this.passiveTutorialIdleHintDelayTimer = this.time.delayedCall(
      Math.max(0, config.passiveHintDelayMs ?? 3000),
      () => {
        this.passiveTutorialIdleHintDelayTimer = undefined;
        this.startPassiveTutorialIdleHint(config, view);
      },
    );
  }

  private startPassiveTutorialIdleHint(
    config: NonNullable<BoardSessionInput['tutorialTrace']>,
    view: BoardView,
  ): void {
    const focus = view.tutorialFocus;
    const question = this.passiveTutorialQuestionCell();
    if (!focus || !question || !this.canShowPassiveTutorialIdleHint(config, view)) {
      this.stopPassiveTutorialIdleHint();
      return;
    }

    this.passiveTutorialIdleHintActive = true;
    focus.rings.forEach((ring) => (
      ring.setVisible(true).setAlpha(0.3).setScale(0.985)
    ));
    this.refreshView();
    question.questionMark.setAlpha(0.2).setScale(0.92);

    const flashCount = Math.max(1, Math.min(6, Math.floor(config.passiveHintFlashCount ?? 3)));
    const finishCycle = (): void => {
      this.passiveTutorialIdleHintHideTimer = undefined;
      this.stopPassiveTutorialIdleHint();
      if (this.canShowPassiveTutorialIdleHint(config, view)) {
        this.schedulePassiveTutorialIdleHint(view);
      }
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      focus.rings.forEach((ring) => ring.setAlpha(0.94).setScale(1));
      question.questionMark.setAlpha(0.95).setScale(1.04);
      this.passiveTutorialIdleHintHideTimer = this.time.delayedCall(1100, finishCycle);
      return;
    }

    const pulseHalfDuration = 540;
    const ringTween = this.tweens.add({
      targets: focus.rings,
      alpha: 1,
      scaleX: 1.018,
      scaleY: 1.018,
      duration: pulseHalfDuration,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: flashCount - 1,
    });
    focus.pulseTween = ringTween;
    const questionTween = this.tweens.add({
      targets: question.questionMark,
      alpha: 0.98,
      scaleX: 1.07,
      scaleY: 1.07,
      duration: pulseHalfDuration,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: flashCount - 1,
    });
    this.passiveTutorialIdleHintTweens = [ringTween, questionTween];
    this.passiveTutorialIdleHintHideTimer = this.time.delayedCall(
      flashCount * pulseHalfDuration * 2 + 80,
      finishCycle,
    );
  }

  private activeTutorialCompletionIdleHint(): BoardSessionInput['tutorialTrace'] {
    const config = this.session?.tutorialTrace;
    if (
      config?.instructionOnly !== true
      || config.nextStepHintDelayMs === undefined
    ) return undefined;
    return config;
  }

  private tutorialCompletionIdleHintStep(view: BoardView): TutorialTraceView | undefined {
    const guide = view.tutorialCompletionIdleHint;
    const step = this.connection?.suggestedConnectionStep();
    if (!guide || !step || !this.session) return undefined;
    const startCell = this.session.level.solutionPath[step.fromIndex];
    const endCell = this.session.level.solutionPath[step.toIndex];
    const startView = startCell ? view.cells.get(cellKey(startCell)) : undefined;
    const endView = endCell ? view.cells.get(cellKey(endCell)) : undefined;
    if (!startView || !endView) return undefined;
    return {
      container: guide.container,
      startX: startView.x,
      startY: startView.y,
      endX: endView.x,
      endY: endView.y,
    };
  }

  private canShowTutorialCompletionIdleHint(
    config: NonNullable<BoardSessionInput['tutorialTrace']>,
    view: BoardView,
  ): boolean {
    return Boolean(
      this.activeTutorialCompletionIdleHint() === config
      && this.view === view
      && this.tutorialCompletionIdleHintStep(view)
      && this.connection?.complete === false
      && !this.isDrawing
      && !this.paused
      && !this.locked
      && !this.transitioning
      && !this.entranceAnimating
      && !this.autoClickTimer
      && !this.cellSelectionHandler,
    );
  }

  private scheduleTutorialCompletionIdleHint(view = this.view): void {
    this.stopTutorialCompletionIdleHint();
    const config = this.activeTutorialCompletionIdleHint();
    if (!config || !view || !this.canShowTutorialCompletionIdleHint(config, view)) return;
    const delay = Math.max(0, config.nextStepHintDelayMs ?? 2000);
    this.tutorialCompletionIdleHintDelayTimer = this.time.delayedCall(delay, () => {
      this.tutorialCompletionIdleHintDelayTimer = undefined;
      this.startTutorialCompletionIdleHint(config, view);
    });
  }

  private startTutorialCompletionIdleHint(
    config: NonNullable<BoardSessionInput['tutorialTrace']>,
    view: BoardView,
  ): void {
    if (!this.canShowTutorialCompletionIdleHint(config, view)) {
      this.stopTutorialCompletionIdleHint();
      return;
    }
    const cycleDuration = Math.max(800, config.cycleDurationMs);
    const loopTransition = Math.max(
      120,
      Math.min(cycleDuration * 0.5, config.loopTransitionMs),
    );
    const fadeDuration = loopTransition * 0.5;
    const travelDuration = Math.max(1, cycleDuration - loopTransition);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const playCycle = (): void => {
      const guide = this.tutorialCompletionIdleHintStep(view);
      if (!guide || !this.canShowTutorialCompletionIdleHint(config, view)) {
        this.stopTutorialCompletionIdleHint();
        return;
      }
      this.stopTutorialCompletionIdleHintTweens();
      guide.container
        .setPosition(guide.startX, guide.startY)
        .setAlpha(0)
        .setScale(0.94)
        .setVisible(true);
      if (reducedMotion) {
        guide.container
          .setPosition(guide.endX, guide.endY)
          .setAlpha(1)
          .setScale(1);
        return;
      }
      this.tutorialCompletionIdleHintTweens = [
        this.tweens.add({
          targets: guide.container,
          alpha: 1,
          scaleX: 1,
          scaleY: 1,
          duration: fadeDuration,
          ease: 'Sine.easeOut',
        }),
        this.tweens.add({
          targets: guide.container,
          x: guide.endX,
          y: guide.endY,
          delay: fadeDuration,
          duration: travelDuration,
          ease: 'Sine.easeInOut',
        }),
        this.tweens.add({
          targets: guide.container,
          alpha: 0,
          delay: cycleDuration - fadeDuration,
          duration: fadeDuration,
          ease: 'Sine.easeIn',
        }),
      ];
    };

    playCycle();
    if (!reducedMotion) {
      this.tutorialCompletionIdleHintLoopTimer = this.time.addEvent({
        delay: cycleDuration,
        loop: true,
        callback: playCycle,
      });
    }
  }

  private scheduleTutorialIdleHints(): void {
    this.scheduleTutorialCompletionIdleHint();
    this.schedulePassiveTutorialIdleHint();
    this.schedulePuzzle2QuestionHint();
  }

  private passiveTutorialSegmentIsConnected(
    config: NonNullable<BoardSessionInput['tutorialTrace']>,
  ): boolean {
    if (!this.connection) return false;
    const firstIndex = Math.min(config.startIndex, config.endIndex);
    const lastIndex = Math.max(config.startIndex, config.endIndex);
    if (firstIndex === lastIndex) return false;
    const connectedEdges = new Set(
      this.connection.connectedNodePairs().map(([fromIndex, toIndex]) => (
        `${Math.min(fromIndex, toIndex)}:${Math.max(fromIndex, toIndex)}`
      )),
    );
    for (let index = firstIndex; index < lastIndex; index += 1) {
      if (!connectedEdges.has(`${index}:${index + 1}`)) return false;
    }
    return true;
  }

  private playPassiveTutorialCompletionEmoji(
    index: number,
    emoji: string,
    placement: 'top-right' | 'left' = 'top-right',
  ): void {
    if (!this.view || !this.session) return;
    const cell = this.session.level.solutionPath[index];
    const cellView = cell ? this.view.cells.get(cellKey(cell)) : undefined;
    if (!cellView) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const radius = this.view.radius;
    const xOffset = placement === 'left' ? -radius * 1.08 : radius * 0.82;
    const yOffset = placement === 'left' ? -radius * 0.04 : -radius * 0.86;
    const applause = this.add.text(
      cellView.x + xOffset,
      cellView.y + yOffset,
      emoji,
      {
        fontFamily: 'Apple Color Emoji, Segoe UI Emoji, sans-serif',
        fontSize: `${Math.max(32, Math.min(48, radius * 0.98))}px`,
      },
    ).setOrigin(0.5).setAlpha(0).setScale(0.42).setAngle(-12);
    this.view.root.add(applause);

    if (reducedMotion) {
      applause.setAlpha(1).setScale(1).setAngle(0);
      this.time.delayedCall(360, () => applause.destroy());
      return;
    }

    this.tweens.add({
      targets: applause,
      y: applause.y - radius * 0.12,
      alpha: 1,
      scaleX: 1,
      scaleY: 1,
      angle: 5,
      duration: 130,
      ease: 'Back.easeOut',
      easeParams: [1.7],
      onComplete: () => {
        this.tweens.add({
          targets: applause,
          scaleX: 1.13,
          scaleY: 1.13,
          angle: -7,
          duration: 90,
          ease: 'Sine.easeInOut',
          yoyo: true,
          repeat: 1,
          onComplete: () => {
            this.tweens.add({
              targets: applause,
              y: applause.y - radius * 0.22,
              alpha: 0,
              scaleX: 0.72,
              scaleY: 0.72,
              angle: 9,
              duration: 170,
              ease: 'Cubic.easeIn',
              onComplete: () => applause.destroy(),
            });
          },
        });
      },
    });
  }

  private maybeCelebratePassiveTutorialSegment(): void {
    const config = this.session?.tutorialTrace;
    if (
      this.passiveTutorialSegmentCelebrated
      || config?.instructionOnly !== true
      || !config.completionEmoji
      || !this.passiveTutorialSegmentIsConnected(config)
    ) return;
    this.passiveTutorialSegmentCelebrated = true;
    this.stopTutorialFocusPulse(this.view);
    this.view?.tutorialFocus?.rings.forEach((ring) => ring.setVisible(false));
    this.playPassiveTutorialCompletionEmoji(config.endIndex, config.completionEmoji);
  }

  private maybeCelebratePassiveTutorialMilestones(): void {
    const config = this.session?.tutorialTrace;
    if (config?.instructionOnly !== true || !this.connection) return;
    config.milestoneEmojis?.forEach(({ index, emoji, placement }) => {
      if (
        this.passiveTutorialMilestonesCelebrated.has(index)
        || !this.connection?.isNodeConnected(index)
      ) return;
      this.passiveTutorialMilestonesCelebrated.add(index);
      this.playPassiveTutorialCompletionEmoji(index, emoji, placement);
    });
  }

  private stopTutorialFocusPulse(view?: BoardView): void {
    view?.tutorialFocus?.pulseTween?.stop();
  }

  private completeTutorialTrace(): void {
    const config = this.activeTutorialTrace();
    const session = this.session;
    if (!config || !session) return;
    const hasCompletionPresentation = Boolean(
      config.completionPraiseMessage
      && config.completionInstructionTitle
      && config.completionInstructionBody,
    );
    this.tutorialTraceCompleted = true;
    this.tutorialCompletionAnimating = hasCompletionPresentation;
    this.tutorialCompletionInstructionShown = false;
    this.stopTutorialTraceGuide();
    this.stopTutorialCompletionIdleHint();
    this.stopTutorialFocusPulse(this.view);
    this.view?.tutorialFocus?.rings.forEach((ring) => ring.setVisible(false));
    this.refreshView();

    if (!hasCompletionPresentation) {
      this.view?.tutorialInstruction?.container.setVisible(false);
      session.onTutorialFocusChange?.(false);
      return;
    }

    this.locked = true;
    this.isDrawing = false;
    this.drawingPointerId = undefined;
    this.drawingNativePointerId = undefined;
    this.pointerLineTarget = undefined;
    this.connection?.endStroke();
    this.view?.pointerLine.clear();
    this.hideDragQuestions();
    this.clearNeighborhoodPreview();
    const token = ++this.tutorialCompletionPresentationToken;
    void this.presentTutorialCompletion(
      session,
      token,
      config.completionPraiseMessage!,
      config.completionInstructionTitle!,
      config.completionInstructionBody!,
    );
  }

  private presentTutorialCompletion(
    session: BoardSessionInput,
    token: number,
    praiseMessage: string,
    instructionTitle: string,
    instructionBody: string,
  ): void {
    try {
      this.showStagePraise(praiseMessage);
    } finally {
      if (
        token !== this.tutorialCompletionPresentationToken
        || this.session !== session
      ) return;
      this.tutorialCompletionAnimating = false;
      this.tutorialCompletionInstructionShown = true;
      const instruction = this.view?.tutorialInstruction;
      instruction?.title.setText(instructionTitle);
      instruction?.body.setText(instructionBody);
      instruction?.container.setAlpha(1).setVisible(true);
      session.onTutorialFocusChange?.(false);
      this.locked = this.paused
        || this.transitioning
        || this.entranceAnimating
        || this.connection?.complete === true;
      this.refreshView();
      this.scheduleTutorialCompletionIdleHint();
    }
  }

  private startTutorialTraceGuide(view = this.view): void {
    const config = this.activeTutorialTrace();
    const guide = view?.tutorialTrace;
    if (
      !config
      || !guide
      || this.view !== view
      || this.connection?.progress !== 0
      || this.isDrawing
      || this.paused
      || this.locked
      || this.transitioning
      || this.entranceAnimating
    ) return;

    this.stopTutorialTraceGuide();
    const cycleDuration = Math.max(800, config.cycleDurationMs);
    const loopTransition = Math.max(
      120,
      Math.min(cycleDuration * 0.5, config.loopTransitionMs),
    );
    const fadeDuration = loopTransition * 0.5;
    const travelDuration = Math.max(1, cycleDuration - loopTransition);
    const playCycle = (): void => {
      if (
        this.view !== view
        || this.activeTutorialTrace() !== config
        || this.connection?.progress !== 0
        || this.isDrawing
        || this.paused
        || this.locked
      ) {
        this.stopTutorialTraceGuide();
        return;
      }
      this.stopTutorialTraceTweens();
      guide.container
        .setPosition(guide.startX, guide.startY)
        .setAlpha(0)
        .setScale(0.94)
        .setVisible(true);
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        guide.container.setAlpha(1).setScale(1);
        return;
      }
      this.tutorialTraceTweens = [
        this.tweens.add({
          targets: guide.container,
          alpha: 1,
          scaleX: 1,
          scaleY: 1,
          duration: fadeDuration,
          ease: 'Sine.easeOut',
        }),
        this.tweens.add({
          targets: guide.container,
          x: guide.endX,
          y: guide.endY,
          delay: fadeDuration,
          duration: travelDuration,
          ease: 'Sine.easeInOut',
        }),
        this.tweens.add({
          targets: guide.container,
          alpha: 0,
          delay: cycleDuration - fadeDuration,
          duration: fadeDuration,
          ease: 'Sine.easeIn',
        }),
      ];
    };

    playCycle();
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.tutorialTraceTimer = this.time.addEvent({
        delay: cycleDuration,
        loop: true,
        callback: playCycle,
      });
    }
  }

  private handleCellDown(index: number, pointer: Phaser.Input.Pointer): void {
    if (this.locked || this.transitioning || this.autoClickTimer || !this.connection) return;
    if (this.drawingPointerId !== undefined && this.drawingPointerId !== pointer.id) return;
    this.stopTutorialCompletionIdleHint();
    this.stopPassiveTutorialIdleHint();
    this.stopPuzzle2QuestionHint(true);
    if (this.cellSelectionHandler && this.session) {
      const cell = this.session.level.solutionPath[index];
      if (cell) this.cellSelectionHandler({ ...cell });
      return;
    }
    this.setLongConnectionChargeInteractionActive(true);
    const tutorialTrace = this.activeTutorialTrace();
    if (tutorialTrace) {
      if (index !== tutorialTrace.startIndex || this.connection.progress !== 0) return;
      this.stopTutorialTraceGuide();
      this.isDrawing = true;
      this.drawingPointerId = pointer.id;
      this.wrongFeedbackActive = false;
      this.handleConnectionAction(this.connection.begin(index, false));
      this.emitNeighborhoodPreview(index, pointer);
      if (this.view) {
        this.drawPointerLine(
          (pointer.x - this.view.root.x) / Math.max(0.01, Math.abs(this.view.root.scaleX)),
          (pointer.y - this.view.root.y) / Math.max(0.01, Math.abs(this.view.root.scaleY)),
        );
      }
      return;
    }
    if (this.session && usesClickInput(this.session.inputMode)) {
      this.showHeldCellChoiceScore(index);
      const actions = this.connection.clickForward(index);
      actions.forEach((action, actionIndex) => {
        this.handleConnectionAction(action, actionIndex === actions.length - 1);
      });
      if (
        this.session.inputMode === 'auto-click'
        && actions.some((action) => action.type === 'advanced' && action.index === index)
      ) {
        this.scheduleAutoClickStep();
      }
      return;
    }
    this.isDrawing = true;
    this.drawingPointerId = pointer.id;
    this.wrongFeedbackActive = false;
    this.handleConnectionAction(this.connection.begin(index, this.solutionRevealed));
    this.emitNeighborhoodPreview(index, pointer);
    this.showHeldCellChoiceScore(index);
    if (this.view) {
      this.drawPointerLine(
        (pointer.x - this.view.root.x) / Math.max(0.01, Math.abs(this.view.root.scaleX)),
        (pointer.y - this.view.root.y) / Math.max(0.01, Math.abs(this.view.root.scaleY)),
      );
    }
  }

  private handlePointerMove(pointer: Phaser.Input.Pointer): void {
    if (
      !this.isDrawing
      || this.drawingPointerId !== pointer.id
      || !pointer.isDown
      || this.locked
      || !this.view
      || !this.connection
      || !this.session
    ) return;
    this.stopPuzzle2QuestionHint(true);
    const localX = (
      (pointer.x - this.view.root.x) / Math.max(0.01, Math.abs(this.view.root.scaleX))
    );
    const localY = (
      (pointer.y - this.view.root.y) / Math.max(0.01, Math.abs(this.view.root.scaleY))
    );
    const activeIndex = this.connection.activeIndex;
    const activeCell = activeIndex === undefined
      ? undefined
      : this.session.level.solutionPath[activeIndex];
    let closest: CellView | undefined;
    let bestDistance = this.view.radius ** 2;
    this.view.cells.forEach((candidate) => {
      if (!activeCell) return;
      const judgmentMode = dragJudgmentMode(
        activeCell,
        candidate.cell,
        !this.solutionRevealed && !this.connection!.isVisible(candidate.index),
      );
      if (judgmentMode === 'ignore') return;
      const distance = (candidate.x - localX) ** 2 + (candidate.y - localY) ** 2;
      if (distance <= bestDistance) {
        bestDistance = distance;
        closest = candidate;
      }
    });
    const tutorialTrace = this.activeTutorialTrace();
    const expectedTutorialIndex = tutorialTrace && activeIndex !== undefined
      ? activeIndex + 1
      : undefined;
    const responsiveClosest = (
      tutorialTrace
      && closest
      && closest.index !== expectedTutorialIndex
    )
      ? undefined
      : closest;
    if (responsiveClosest && activeCell) {
      const closestJudgmentMode = dragJudgmentMode(
        activeCell,
        responsiveClosest.cell,
        !this.solutionRevealed && !this.connection.isVisible(responsiveClosest.index),
      );
      const action = this.connection.extend(responsiveClosest.index);
      if (shouldHandleDragAction(closestJudgmentMode, action.type === 'wrong')) {
        this.handleConnectionAction(action);
      }
    }
    const previewIndex = responsiveClosest?.index ?? this.neighborhoodPreviewIndex;
    if (!this.locked && previewIndex !== undefined) {
      this.emitNeighborhoodPreview(previewIndex, pointer);
      this.showHeldCellChoiceScore(previewIndex);
    }
    this.drawPointerLine(localX, localY);
    this.schedulePuzzle2QuestionHint();
  }

  private handlePointerUp(pointer: Phaser.Input.Pointer): void {
    if (this.drawingPointerId !== undefined && this.drawingPointerId !== pointer.id) return;
    this.finishPointerInteraction();
  }

  private finishPointerInteraction(): void {
    const wasDrawing = this.isDrawing;
    const resetTutorialTrace = Boolean(
      wasDrawing
      && this.activeTutorialTrace()
      && this.connection
      && !this.connection.complete
    );
    this.stopPuzzle2QuestionHint(false);
    this.isDrawing = false;
    this.drawingPointerId = undefined;
    this.drawingNativePointerId = undefined;
    this.pointerLineTarget = undefined;
    this.wrongFeedbackActive = false;
    this.setLongConnectionChargeInteractionActive(false);
    if (!this.session || !usesClickInput(this.session.inputMode)) this.connection?.endStroke();
    this.view?.pointerLine.clear();
    if (wasDrawing) this.refreshView();
    this.clearNeighborhoodPreview();
    if (resetTutorialTrace && this.session) {
      this.connection = this.createConnectionProgress(this.session);
      this.resetLongConnectionCharge(this.session);
      this.session.onProgress(0, this.session.level.solutionPath.length);
      this.refreshView();
      this.startTutorialTraceGuide();
    }
    this.scheduleTutorialCompletionIdleHint();
    this.schedulePassiveTutorialIdleHint();
  }

  private scheduleAutoClickStep(): void {
    if (
      !this.session
      || this.session.inputMode !== 'auto-click'
      || !this.connection
      || this.connection.complete
      || this.locked
      || this.paused
      || this.transitioning
      || this.entranceAnimating
    ) return;
    const nextIndex = this.connection.nextVisibleClickIndex();
    if (nextIndex === undefined) return;

    this.cancelAutoClickSequence();
    this.autoClickTimer = this.time.delayedCall(AUTO_CLICK_STEP_DELAY_MS, () => {
      this.autoClickTimer = undefined;
      if (
        !this.session
        || this.session.inputMode !== 'auto-click'
        || !this.connection
        || this.connection.complete
        || this.locked
        || this.paused
        || this.transitioning
        || this.entranceAnimating
      ) return;

      const actions = this.connection.clickForward(nextIndex);
      actions.forEach((action, actionIndex) => {
        this.handleConnectionAction(action, actionIndex === actions.length - 1);
      });
      if (actions.some((action) => action.type === 'advanced' && action.index === nextIndex)) {
        this.scheduleAutoClickStep();
      }
    });
  }

  private cancelAutoClickSequence(): void {
    this.autoClickTimer?.remove(false);
    this.autoClickTimer = undefined;
  }

  private emitNeighborhoodPreview(
    index: number | null = null,
    pointer?: Phaser.Input.Pointer,
  ): void {
    if (!this.session || !this.connection || !this.view) return;
    const centerCell = index === null ? undefined : this.session.level.solutionPath[index];
    const centerView = centerCell ? this.view.cells.get(cellKey(centerCell)) : undefined;
    const rootScaleX = Math.max(0.01, Math.abs(this.view.root.scaleX));
    const rootScaleY = Math.max(0.01, Math.abs(this.view.root.scaleY));
    const localX = pointer ? (pointer.x - this.view.root.x) / rootScaleX : 0;
    const localY = pointer ? (pointer.y - this.view.root.y) / rootScaleY : 0;
    const canvasBounds = pointer ? this.sys.game.canvas.getBoundingClientRect() : undefined;
    const clientX = pointer && canvasBounds
      ? canvasBounds.left + (pointer.x / Math.max(1, this.scale.width)) * canvasBounds.width
      : 0;
    const clientY = pointer && canvasBounds
      ? canvasBounds.top + (pointer.y / Math.max(1, this.scale.height)) * canvasBounds.height
      : 0;
    const originGameX = centerView
      ? this.view.root.x + centerView.x * rootScaleX
      : pointer?.x ?? 0;
    const originGameY = centerView
      ? this.view.root.y + centerView.y * rootScaleY
      : pointer?.y ?? 0;
    const originClientX = canvasBounds
      ? canvasBounds.left + (originGameX / Math.max(1, this.scale.width)) * canvasBounds.width
      : clientX;
    const originClientY = canvasBounds
      ? canvasBounds.top + (originGameY / Math.max(1, this.scale.height)) * canvasBounds.height
      : clientY;
    const basePreview = buildBoardNeighborhoodPreview(
      this.session.level,
      index,
      (candidateIndex) => this.solutionRevealed || this.connection?.isVisible(candidateIndex) === true,
      (candidateIndex) => (
        (this.connection?.displayNumber(candidateIndex) ?? candidateIndex + 1)
        + (this.session?.numberOffset ?? 0)
      ),
      clientX,
      clientY,
      {
        connectedNodePairs: this.connection.connectedNodePairs(),
        focusRingDepth: this.session.touchPreviewRingDepth,
        originClientX,
        originClientY,
        pointer: index !== null && centerView && pointer ? {
          fromIndex: this.connection.activeIndex ?? index,
          offsetX: (localX - centerView.x) / this.view.step,
          offsetY: (localY - centerView.y) / this.view.step,
        } : null,
      },
    );
    if (!basePreview) return;
    const viewportLayout = this.session.boardZoomEnabled
      ? this.boardViewportLayout(this.view)
      : undefined;
    const preview = viewportLayout
      ? {
          ...basePreview,
          viewport: {
            zoom: BOARD_ZOOM_SCALE,
            scrollX: viewportLayout.scrollX,
            scrollY: viewportLayout.scrollY,
            viewportWidthRatio: viewportLayout.viewportWidthRatio,
            viewportHeightRatio: viewportLayout.viewportHeightRatio,
            cellDiameterToStep: (this.view.radius * 2) / Math.max(0.01, this.view.step),
            numberFontToCellDiameter: this.view.numberFontSize / Math.max(1, this.view.radius * 2),
          },
        }
      : basePreview;
    this.neighborhoodPreviewIndex = index ?? undefined;
    this.session.onNeighborhoodPreview?.(preview);
  }

  private clearNeighborhoodPreview(): void {
    this.neighborhoodPreviewIndex = undefined;
    this.hideHeldCellChoiceScore();
    if (this.session?.boardZoomEnabled && this.connection && this.view) {
      this.emitNeighborhoodPreview(null);
    } else {
      this.session?.onNeighborhoodPreview?.(null);
    }
  }

  private showHeldCellChoiceScore(index: number): void {
    if (!this.session || !this.connection || !this.view) return;
    if (!this.session.showDifficultyScore) {
      this.hideHeldCellChoiceScore();
      return;
    }
    const heldCell = this.session.level.solutionPath[index];
    const heldCellView = heldCell
      ? this.view.cells.get(cellKey(heldCell))
      : undefined;
    if (!heldCellView) {
      this.hideHeldCellChoiceScore();
      return;
    }

    const score = calculateHeldCellScore(
      this.session.level,
      index,
      (candidateIndex) => {
        const candidate = this.session?.level.solutionPath[candidateIndex];
        return Boolean(
          candidate
          && !this.solutionRevealed
          && this.session?.hiddenCells.has(cellKey(candidate))
          && this.connection?.isNodeConnected(candidateIndex) !== true
        );
      },
      (candidateIndex) => (
        this.solutionRevealed
        || this.connection?.isVisible(candidateIndex) === true
      ),
      (candidateIndex) => (
        (this.connection?.displayNumber(candidateIndex) ?? candidateIndex + 1)
        + (this.session?.numberOffset ?? 0)
      ),
      (candidateIndex) => (
        this.connection?.canCompleteAfterStep(index, candidateIndex) !== true
      ),
    );
    this.view.choiceScore
      .setText(String(score.badgeScore))
      .setPosition(
        heldCellView.x - this.view.radius * 0.72,
        heldCellView.y - this.view.radius * 0.72,
      )
      .setVisible(true);
    this.session.onHoldScore?.(score);
  }

  private hideHeldCellChoiceScore(): void {
    this.view?.choiceScore.setVisible(false);
    this.session?.onHoldScore?.(null);
  }

  private drawPointerLine(localX: number, localY: number): void {
    if (!this.view) return;
    const pointerLine = this.view.pointerLine;
    pointerLine.clear();
    if (!this.isDrawing || this.locked || !this.connection || !this.session) return;
    this.pointerLineTarget = { x: localX, y: localY };

    const activeIndex = this.connection.activeIndex;
    if (activeIndex === undefined) return;
    const activeCell = this.session.level.solutionPath[activeIndex];
    const from = activeCell ? this.view.cells.get(cellKey(activeCell)) : undefined;
    if (!from) return;

    const pointerRadius = Math.max(4, this.view.radius * 0.38);
    const activeScale = Math.max(
      0.01,
      (Math.abs(from.liquidRing.scaleX) + Math.abs(from.liquidRing.scaleY)) * 0.5,
    );
    const pointerColor = isPuzzle2Level12Material(this.session.puzzleBallMaterial)
      ? puzzle2Level12MaterialColor(activeIndex)
      : this.session.artworkCellColors?.[activeIndex]
        ?? puzzleMaterialCellColor(
          this.session.puzzleBallMaterial,
          activeIndex,
          this.view.ballColor,
        );
    drawMaterialBridge(
      pointerLine,
      this.session.puzzleBallMaterial,
      pointerColor,
      from.x,
      from.y,
      liquidBallRadius(this.view.radius) * activeScale,
      localX,
      localY,
      pointerRadius,
    );
    if (this.session.puzzleBallMaterial) {
      drawMaterialOrb(
        pointerLine,
        this.session.puzzleBallMaterial,
        pointerColor,
        pointerRadius,
        activeIndex + 37,
        localX,
        localY,
      );
    } else {
      drawStandardOrbSurface(
        pointerLine,
        pointerColor,
        pointerRadius,
        localX,
        localY,
      );
    }
  }

  private collectibleKindAtIndex(
    session: BoardSessionInput,
    index: number,
  ): BoardCollectibleKind | undefined {
    const candidates: ReadonlyArray<readonly [BoardCollectibleKind, number | undefined]> = [
      ['palette', session.paletteCollectibleIndex],
      ['board', session.boardCollectibleIndex],
      ['brush', session.brushCollectibleIndex],
      ['extra', session.extraCollectibleIndex],
      ['bonus', session.bonusCollectibleIndex],
    ];
    return candidates.find(([, candidateIndex]) => candidateIndex === index)?.[0];
  }

  private takeConnectedCollectibleRewards(
    action: ConnectionAction,
  ): ConnectedCollectibleReward[] {
    if (
      !this.session
      || !this.view
      || !this.connection
      || action.type !== 'advanced'
      || !action.added
    ) return [];
    const kind = this.collectibleKindAtIndex(this.session, action.index);
    if (
      !kind
      || this.triggeredCollectibles.has(kind)
      || !this.connection.isNodeConnected(action.index)
    ) return [];
    const cell = this.session.level.solutionPath[action.index];
    const cellView = cell ? this.view.cells.get(cellKey(cell)) : undefined;
    if (!cell || !cellView) return [];
    this.triggeredCollectibles.add(kind);
    return [{ kind, cell: { ...cell }, view: cellView }];
  }

  private resetLongConnectionCharge(session: BoardSessionInput): void {
    this.longConnectionChargeValue = 0;
    this.longConnectionChargeColor = session.ballColor ?? levelBallColor(session.level.levelId);
    this.puzzle2ChargeState = createPuzzle2ChargeState();
    this.puzzle3ChargeState = createPuzzle3ChargeState();
    this.puzzle2Level12ChargeState = createPuzzle2Level12ChargeState();
    this.emitLongConnectionCharge(session, false);
  }

  private usesPuzzle2Charge(session = this.session): boolean {
    return session?.longConnectionChargeBehavior === 'puzzle2-stage-capacity';
  }

  private usesPuzzle3Charge(session = this.session): boolean {
    return session?.longConnectionChargeBehavior === 'puzzle3-stage-final';
  }

  private usesPuzzleStageCharge(session = this.session): boolean {
    return this.usesPuzzle2Charge(session) || this.usesPuzzle3Charge(session);
  }

  private usesPuzzle2Level12Charge(session = this.session): boolean {
    return this.usesPuzzle2Charge(session) && session?.level.levelId === PUZZLE2_LEVEL_TWELVE_ID;
  }

  private emitLongConnectionCharge(
    session = this.session,
    rolledBack = false,
    level12Pulse: Puzzle2Level12ChargePulse = 'none',
  ): void {
    if (!session) return;
    const usesLevel12Charge = this.usesPuzzle2Level12Charge(session);
    const usesPuzzle3Charge = this.usesPuzzle3Charge(session);
    const puzzleChargeState = usesPuzzle3Charge
      ? this.puzzle3ChargeState
      : this.puzzle2ChargeState;
    session.onLongConnectionCharge?.({
      value: this.longConnectionChargeValue,
      color: this.longConnectionChargeColor,
      rolledBack,
      visible: usesLevel12Charge
        ? true
        : usesPuzzle3Charge
        ? isPuzzle3ChargeVisible(this.puzzle3ChargeState)
        : this.usesPuzzle2Charge(session)
        ? isPuzzle2ChargeVisible(this.puzzle2ChargeState)
        : undefined,
      justFilled: usesLevel12Charge
        ? this.puzzle2Level12ChargeState.justPoweredOn
        : this.usesPuzzleStageCharge(session)
        ? puzzleChargeState.justFilled
        : undefined,
      cycleCompleted: usesLevel12Charge
        ? false
        : this.usesPuzzleStageCharge(session)
        ? puzzleChargeState.cycleCompleted
        : undefined,
      completedFills: usesPuzzle3Charge
        ? this.puzzle3ChargeState.completedFills
        : undefined,
      fullWidth: usesLevel12Charge
        ? this.puzzle2Level12ChargeState.powerOn
        : this.usesPuzzleStageCharge(session)
        ? puzzleChargeState.value >= LONG_CONNECTION_MAX_STEPS
        : undefined,
      level12Visual: usesLevel12Charge
        ? {
            ...this.puzzle2Level12ChargeState,
            pulse: level12Pulse,
          }
        : undefined,
    });
  }

  private setLongConnectionChargeInteractionActive(active: boolean): void {
    if (!this.usesPuzzleStageCharge()) return;
    if (this.usesPuzzle2Level12Charge()) {
      this.puzzle2Level12ChargeState = updatePuzzle2Level12Charge(
        this.puzzle2Level12ChargeState,
        { type: active ? 'interaction-start' : 'interaction-stop' },
      );
      this.longConnectionChargeValue = (
        this.puzzle2Level12ChargeState.chargeVisualProgress
        * LONG_CONNECTION_MAX_STEPS
      );
      this.emitLongConnectionCharge(this.session, false);
      return;
    }
    if (this.usesPuzzle3Charge()) {
      this.puzzle3ChargeState = updatePuzzle3Charge(this.puzzle3ChargeState, {
        type: active ? 'interaction-start' : 'interaction-stop',
      });
      this.longConnectionChargeValue = this.puzzle3ChargeState.value;
      this.emitLongConnectionCharge(this.session, false);
      return;
    }
    this.puzzle2ChargeState = updatePuzzle2Charge(this.puzzle2ChargeState, {
      type: active ? 'interaction-start' : 'interaction-stop',
    });
    this.longConnectionChargeValue = this.puzzle2ChargeState.value;
    this.emitLongConnectionCharge(this.session, false);
  }

  private connectionColorAt(index: number): number {
    if (!this.session) return this.longConnectionChargeColor;
    const baseColor = this.view?.ballColor
      ?? this.session.ballColor
      ?? levelBallColor(this.session.level.levelId);
    return this.session.artworkCellColors?.[index]
      ?? puzzleMaterialCellColor(this.session.puzzleBallMaterial, index, baseColor);
  }

  private advanceLongConnectionChargeAt(index: number): void {
    if (!this.session) return;
    if (this.usesPuzzle3Charge(this.session)) {
      this.puzzle3ChargeState = updatePuzzle3Charge(this.puzzle3ChargeState, {
        type: 'connection',
        levelId: this.session.level.levelId,
        totalNumbers: this.session.level.solutionPath.length,
      });
      this.longConnectionChargeValue = this.puzzle3ChargeState.value;
    } else if (this.usesPuzzle2Level12Charge(this.session)) {
      this.puzzle2Level12ChargeState = updatePuzzle2Level12Charge(
        this.puzzle2Level12ChargeState,
        { type: 'correct' },
      );
      this.longConnectionChargeValue = (
        this.puzzle2Level12ChargeState.chargeVisualProgress
        * LONG_CONNECTION_MAX_STEPS
      );
    } else if (this.usesPuzzle2Charge(this.session)) {
      this.puzzle2ChargeState = updatePuzzle2Charge(this.puzzle2ChargeState, {
        type: 'connection',
        levelId: this.session.level.levelId,
        totalNumbers: this.session.level.solutionPath.length,
      });
      this.longConnectionChargeValue = this.puzzle2ChargeState.value;
    } else {
      this.longConnectionChargeValue = advanceLongConnectionCharge(this.longConnectionChargeValue);
    }
    this.longConnectionChargeColor = this.connectionColorAt(index);
    this.emitLongConnectionCharge(
      this.session,
      false,
      this.usesPuzzle2Level12Charge(this.session) ? 'correct' : 'none',
    );
  }

  private rollbackLongConnectionCharge(): void {
    if (!this.session) return;
    if (this.usesPuzzle3Charge(this.session)) {
      if (this.longConnectionChargeValue <= 0) return;
      this.puzzle3ChargeState = updatePuzzle3Charge(this.puzzle3ChargeState, { type: 'wrong' });
      this.longConnectionChargeValue = this.puzzle3ChargeState.value;
      this.emitLongConnectionCharge(this.session, false);
      return;
    }
    if (this.usesPuzzle2Level12Charge(this.session)) {
      this.puzzle2Level12ChargeState = updatePuzzle2Level12Charge(
        this.puzzle2Level12ChargeState,
        { type: 'wrong' },
      );
      this.longConnectionChargeValue = (
        this.puzzle2Level12ChargeState.chargeVisualProgress
        * LONG_CONNECTION_MAX_STEPS
      );
      this.emitLongConnectionCharge(this.session, true, 'wrong');
      return;
    }
    if (this.longConnectionChargeValue <= 0) return;
    if (this.usesPuzzle2Charge(this.session)) {
      this.puzzle2ChargeState = updatePuzzle2Charge(this.puzzle2ChargeState, { type: 'wrong' });
      this.longConnectionChargeValue = this.puzzle2ChargeState.value;
      this.emitLongConnectionCharge(this.session, true);
      return;
    }
    this.longConnectionChargeValue = rollbackLongConnectionCharge(this.longConnectionChargeValue);
    this.emitLongConnectionCharge(this.session, true);
  }

  private handleConnectionAction(action: ConnectionAction, playFeedback = true): void {
    if (!this.session || !this.view) return;
    if (action.type === 'ignored') {
      this.scheduleTutorialIdleHints();
      return;
    }
    if (action.type === 'wrong') {
      if (this.wrongFeedbackActive) {
        this.scheduleTutorialIdleHints();
        return;
      }
      this.wrongFeedbackActive = true;
      this.flashWrong(action.index);
      this.playSound('wrong');
      if (this.connection?.claimWrongCellPenalty(action.index) !== false) {
        this.rollbackLongConnectionCharge();
        this.session.onWrong(this.connectionFailureMessage(action.reason));
      }
      this.scheduleTutorialIdleHints();
      return;
    }

    this.wrongFeedbackActive = false;
    const session = this.session;
    const rewards = this.takeConnectedCollectibleRewards(action);
    const animateRewards = (
      playFeedback
      && session.collectiblePresentation === 'level-three'
      && rewards.some(({ view }) => view.collectibleMarker && view.collectibleFlipEnabled)
    );

    this.refreshView();
    if (action.type === 'started') {
      this.scheduleTutorialIdleHints();
      return;
    }
    if (!action.added) {
      this.scheduleTutorialIdleHints();
      return;
    }

    this.advanceLongConnectionChargeAt(action.index);

    if (playFeedback) {
      if (!animateRewards) this.playConnectedCellBounce(action.index);
      this.playSound(`combo-${Math.min(8, action.progress - 1)}`);
    }
    session.onProgress(action.progress, session.level.solutionPath.length);
    this.maybeCelebratePassiveTutorialSegment();
    this.maybeCelebratePassiveTutorialMilestones();
    this.scheduleTutorialIdleHints();
    const tutorialTrace = this.activeTutorialTrace();
    if (tutorialTrace && action.index === tutorialTrace.endIndex) {
      this.completeTutorialTrace();
    }

    if (animateRewards) {
      const token = this.collectibleRewardToken;
      const animation = this.playConnectedCollectibleRewards(rewards, session, token);
      this.trackConnectedCollectibleReward(animation, session);
      if (action.complete) this.requestConnectedPathCompletion(session);
      return;
    }

    this.collectConnectedRewardsImmediately(rewards, playFeedback, session);
    if (action.complete) this.requestConnectedPathCompletion(session);
  }

  private collectConnectedRewardsImmediately(
    rewards: readonly ConnectedCollectibleReward[],
    playReward: boolean,
    session: BoardSessionInput,
  ): void {
    rewards.forEach(({ kind, cell, view }) => {
      this.collectedCollectibles.add(kind);
      view.collectibleCollected = true;
      view.collectibleRevealed = false;
      const reward: BoardCollectibleReward = { kind, cell, playReward };
      try {
        void Promise.resolve(session.onCollectible?.(reward)).catch(() => undefined);
      } catch {
        // Collection state remains valid even if optional presentation work fails.
      }
    });
    if (rewards.length > 0) this.refreshView();
  }

  private async playConnectedCollectibleRewards(
    rewards: readonly ConnectedCollectibleReward[],
    session: BoardSessionInput,
    token: number,
  ): Promise<void> {
    try {
      for (const reward of rewards) {
        if (token !== this.collectibleRewardToken || this.session !== session) return;
        const index = reward.view.index;
        let cellView = this.view?.cells.get(cellKey(reward.cell)) ?? reward.view;
        const numberVisible = this.solutionRevealed
          || this.connection?.isVisible(index) === true;
        await this.flipLevelThreeCollectible(cellView, true, numberVisible, token);
        if (token !== this.collectibleRewardToken || this.session !== session) return;

        cellView = this.view?.cells.get(cellKey(reward.cell)) ?? cellView;
        if (cellView.collectibleMarker && cellView.collectibleFlipEnabled) {
          cellView.collectibleRevealed = true;
          cellView.collectibleCollected = false;
          cellView.collectibleFlipAnimating = false;
          this.updateLevelThreeCollectibleFace(cellView, numberVisible);
          cellView.collectibleFlipAnimating = true;
        }

        const event: BoardCollectibleReward = {
          kind: reward.kind,
          cell: { ...reward.cell },
          playReward: true,
        };
        let targetFlight = Promise.resolve();
        try {
          targetFlight = Promise.resolve(session.onCollectible?.(event));
        } catch {
          // The circle still returns to its number face if a DOM effect cannot start.
        }
        const sourceFade = (
          cellView.collectibleMarker
          && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
        )
          ? this.tweenCollectibleTargets([cellView.collectibleMarker], {
              alpha: 0,
              scaleX: .72,
              scaleY: .72,
              duration: 120,
              ease: 'Cubic.easeIn',
            })
          : Promise.resolve();
        await sourceFade;
        if (token !== this.collectibleRewardToken || this.session !== session) return;

        this.collectedCollectibles.add(reward.kind);
        cellView = this.view?.cells.get(cellKey(reward.cell)) ?? cellView;
        cellView.collectibleCollected = true;
        cellView.collectibleRevealed = true;
        const flipBack = this.flipLevelThreeCollectible(
          cellView,
          false,
          numberVisible,
          token,
        );
        await Promise.all([
          flipBack,
          targetFlight.catch(() => undefined),
        ]);
      }
    } finally {
      if (token !== this.collectibleRewardToken || this.session !== session) return;
      this.refreshView();
    }
  }

  private trackConnectedCollectibleReward(
    animation: Promise<void>,
    session: BoardSessionInput,
  ): void {
    this.pendingCollectibleRewards.add(animation);
    const settle = (): void => {
      this.pendingCollectibleRewards.delete(animation);
      this.finishPendingConnectedPathCompletion(session);
    };
    void animation.then(settle, settle);
  }

  private requestConnectedPathCompletion(session: BoardSessionInput): void {
    if (this.session !== session) return;
    this.stopTutorialCompletionIdleHint();
    this.stopPuzzle2QuestionHint(false);
    this.locked = true;
    this.isDrawing = false;
    this.connection?.endStroke();
    this.hideDragQuestions();
    this.clearNeighborhoodPreview();
    this.pendingCompletionSession = session;
    this.finishPendingConnectedPathCompletion(session);
  }

  private finishPendingConnectedPathCompletion(session: BoardSessionInput): void {
    if (
      this.session !== session
      || this.pendingCompletionSession !== session
      || this.pendingCollectibleRewards.size > 0
    ) return;
    this.pendingCompletionSession = undefined;
    this.completeConnectedPath(session);
  }

  private completeConnectedPath(session: BoardSessionInput): void {
    if (this.session !== session) return;
    this.locked = true;
    this.isDrawing = false;
    this.connection?.endStroke();
    this.stopPuzzle2QuestionHint(false);
    this.hideDragQuestions();
    this.clearNeighborhoodPreview();
    session.onComplete();
  }

  private playConnectedCellBounce(index: number): void {
    if (
      !this.view
      || !this.session
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) return;
    const pathCell = this.session.level.solutionPath[index];
    const cell = pathCell ? this.view.cells.get(cellKey(pathCell)) : undefined;
    if (!cell) return;

    const targets = [
      cell.liquidRing,
      cell.depthSurface,
      cell.circle,
      ...(cell.materialSurface ? [cell.materialSurface] : []),
      cell.hollowRing,
      cell.label,
      ...(cell.paletteMarker ? [cell.paletteMarker] : []),
      ...(cell.boardMarker ? [cell.boardMarker] : []),
      ...(cell.brushMarker ? [cell.brushMarker] : []),
      ...(cell.extraMarker ? [cell.extraMarker] : []),
    ];
    this.tweens.killTweensOf(targets);
    targets.forEach((target) => target.setScale(0.84));
    this.redrawLiquidConnections();
    this.tweens.add({
      targets,
      scaleX: 1,
      scaleY: 1,
      duration: 240,
      ease: 'Back.easeInOut',
      onUpdate: () => this.redrawLiquidConnections(),
      onComplete: () => this.redrawLiquidConnections(),
    });

    const artworkColor = this.session.artworkCellColors?.[index];
    if (artworkColor !== undefined) {
      this.tweens.killTweensOf(cell.glow);
      cell.glow
        .setFillStyle(artworkColor, 0.3)
        .setStrokeStyle(CELL_GLOW_STROKE_WIDTH, artworkColor, 0.82)
        .setAlpha(1)
        .setScale(0.76);
      this.tweens.add({
        targets: cell.glow,
        alpha: 0,
        scaleX: 1.34,
        scaleY: 1.34,
        duration: 320,
        ease: 'Cubic.easeOut',
        onComplete: () => {
          cell.glow.setAlpha(1).setScale(1);
          this.refreshView();
        },
      });
    }
  }

  private playPowerUpReveal(indexes: ReadonlyArray<number>): void {
    if (!this.view || !this.session || indexes.length === 0) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const revealed = indexes
      .map((index) => this.view!.cells.get(cellKey(this.session!.level.solutionPath[index])))
      .filter((cell): cell is CellView => cell !== undefined);
    const targets = revealed.flatMap((cell) => [
      cell.depthSurface,
      cell.circle,
      ...(cell.materialSurface ? [cell.materialSurface] : []),
      cell.label,
    ]);
    this.tweens.killTweensOf(targets);
    targets.forEach((target) => target.setAlpha(0.2).setScale(0.68));
    revealed.forEach((cell, index) => {
      cell.glow.setFillStyle(COLORS.powerUpReveal, 0.34);
      cell.glow.setStrokeStyle(4, COLORS.powerUpReveal, 0.92);
      cell.glow.setScale(0.82);
      this.tweens.add({
        targets: [
          cell.depthSurface,
          cell.circle,
          ...(cell.materialSurface ? [cell.materialSurface] : []),
          cell.label,
        ],
        alpha: 1,
        scaleX: 1,
        scaleY: 1,
        delay: index * 45,
        duration: 230,
        ease: 'Back.easeOut',
      });
      this.tweens.add({
        targets: cell.glow,
        alpha: 0,
        scaleX: 1.32,
        scaleY: 1.32,
        delay: index * 45,
        duration: 420,
        ease: 'Sine.easeOut',
        onComplete: () => {
          cell.glow.setAlpha(1).setScale(1);
          if (index === revealed.length - 1) this.refreshView();
        },
      });
    });
  }

  private connectionFailureMessage(reason: ConnectionFailure): string {
    if (reason === 'hidden-start') return '请从显示数字开始。';
    if (reason === 'click-order') return '请按从小到大的顺序点击数字。';
    if (reason === 'no-completion') return '这样连接后，剩余格子无法完成一笔连。';
    if (reason === 'direction-change') return '一次连线请保持同一数字方向。';
    return '请连接相邻的连续数字。';
  }

  private flashWrong(index: number): void {
    if (!this.view || !this.session) return;
    const cell = this.view.cells.get(cellKey(this.session.level.solutionPath[index]));
    if (!cell) return;
    cell.circle.setFillStyle(COLORS.wrong, 1);
    drawCellDepthSurface(
      cell.depthSurface,
      COLORS.wrong,
      this.view.radius,
      this.session.puzzleBallMaterial,
    );
    if (cell.materialSurface) {
      cell.materialSurface.clear();
      if (this.session.puzzleBallMaterial) {
        drawMaterialOrb(
          cell.materialSurface,
          this.session.puzzleBallMaterial,
          COLORS.wrong,
          this.view.radius,
          cell.index,
        );
      } else {
        drawStandardOrbSurface(
          cell.materialSurface,
          COLORS.wrong,
          this.view.radius,
        );
      }
    }

    const finish = (): void => {
      this.refreshView();
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.time.delayedCall(WRONG_CELL_FEEDBACK_DURATION_MS, finish);
      return;
    }

    const targets: Array<
      CellShape
      | Phaser.GameObjects.Graphics
      | Phaser.GameObjects.Text
      | Phaser.GameObjects.Container
    > = [
      cell.liquidRing,
      cell.depthSurface,
      cell.circle,
      ...(cell.materialSurface ? [cell.materialSurface] : []),
      cell.hollowRing,
      cell.glow,
      cell.label,
      cell.questionMark,
      ...(cell.collectibleMarker ? [cell.collectibleMarker] : []),
    ];
    const startPositions = targets.map((target) => target.x);
    const amplitude = Math.max(1.5, Math.min(3, this.view.radius * .1));
    this.tweens.addCounter({
      from: 0,
      to: 1,
      duration: WRONG_CELL_FEEDBACK_DURATION_MS,
      ease: 'Sine.easeOut',
      onUpdate: (tween) => {
        const progress = tween.getValue() ?? 1;
        const decay = 1 - progress * .38;
        const offset = Math.sin(
          progress * Math.PI * 2 * WRONG_CELL_SHAKE_CYCLES,
        ) * amplitude * decay;
        targets.forEach((target, targetIndex) => {
          if (target.active) target.x = startPositions[targetIndex] + offset;
        });
      },
      onComplete: () => {
        targets.forEach((target, targetIndex) => {
          if (target.active) target.x = startPositions[targetIndex];
        });
        finish();
      },
    });
  }

  private playSound(key: string): void {
    if (!this.session?.soundEnabled || !this.cache.audio.exists(key)) return;
    try {
      this.sound.play(key, { volume: key === 'victory' ? 0.55 : 0.72 });
    } catch {
      // Browsers may keep WebAudio locked until the first explicit pointer gesture.
    }
  }

  private disableViewInput(view: BoardView): void {
    view.cells.forEach((cell) => cell.circle.disableInteractive());
  }

  private handleResize(): void {
    if (!this.session || this.transitioning) return;
    this.cancelBoardEntrance();
    this.stopTutorialTraceGuide();
    this.stopTutorialCompletionIdleHint();
    this.stopPassiveTutorialIdleHint();
    this.stopPuzzle2QuestionHint(false);
    this.stopHintPulse();
    this.stopTutorialFocusPulse(this.view);
    this.view?.root.destroy(true);
    this.view = this.buildView(this.session, 0);
    this.applyBoardViewport();
    this.refreshView();
    if (this.neighborhoodPreviewIndex !== undefined) {
      this.showHeldCellChoiceScore(this.neighborhoodPreviewIndex);
    }
    this.locked = this.paused
      || this.tutorialCompletionAnimating
      || this.connection?.complete === true;
    if (!this.locked) {
      this.startTutorialTraceGuide();
      this.scheduleTutorialCompletionIdleHint();
      this.schedulePassiveTutorialIdleHint();
    }
  }
}
