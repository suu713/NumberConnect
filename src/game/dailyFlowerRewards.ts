export type DailyFlowerShape =
  | 'blossom'
  | 'layered'
  | 'heart'
  | 'cup'
  | 'bell'
  | 'cluster'
  | 'lotus'
  | 'ray'
  | 'star';

export interface DailyFlowerTheme {
  name: string;
  symbol: string;
  petal: string;
  accent: string;
  center: string;
  leaf: string;
  shape: DailyFlowerShape;
}

export type JulyGrowthStage = 'pot' | 'seed' | 'seedling' | 'bud' | 'flower' | 'basket';

export interface JulyGrowthMilestone {
  stage: Exclude<JulyGrowthStage, 'pot'>;
  label: string;
  days: number;
}

export interface JulyGrowthProgress {
  stage: JulyGrowthStage;
  label: string;
  unlockedMilestones: number;
  nextMilestone: JulyGrowthMilestone | undefined;
}

export type FlowerCartFillStage = 'empty' | 'one' | 'few' | 'half' | 'many' | 'full';

export interface FlowerCartMilestone {
  stage: Exclude<FlowerCartFillStage, 'empty'>;
  days: number;
  visibleFlowers: number;
  label: string;
}

export interface FlowerCartProgress {
  stage: FlowerCartFillStage;
  visibleFlowers: number;
  label: string;
  unlockedMilestones: number;
  nextMilestone: FlowerCartMilestone | undefined;
}

export const JULY_GROWTH_MILESTONES: readonly JulyGrowthMilestone[] = [
  { stage: 'seed', label: '种子', days: 1 },
  { stage: 'seedling', label: '幼苗', days: 5 },
  { stage: 'bud', label: '花苞', days: 10 },
  { stage: 'flower', label: '鲜花', days: 20 },
  { stage: 'basket', label: '花篮', days: 31 },
] as const;

export const DAILY_FLOWER_THEMES: readonly DailyFlowerTheme[] = [
  { name: '梅花', symbol: '🌸', petal: '#e96f91', accent: '#ffc3d1', center: '#ffd56a', leaf: '#6aa477', shape: 'blossom' },
  { name: '山茶花', symbol: '🌺', petal: '#dc526f', accent: '#ff93a9', center: '#ffd76d', leaf: '#548d68', shape: 'layered' },
  { name: '樱花', symbol: '🌸', petal: '#f2a4bd', accent: '#ffe0ea', center: '#f7d875', leaf: '#79a979', shape: 'heart' },
  { name: '郁金香', symbol: '🌷', petal: '#9367dd', accent: '#c8aff4', center: '#f5cc65', leaf: '#5f9b70', shape: 'cup' },
  { name: '铃兰', symbol: '🪻', petal: '#fffdf3', accent: '#e2eadf', center: '#f4d26d', leaf: '#5da478', shape: 'bell' },
  { name: '绣球花', symbol: '💠', petal: '#6f91e7', accent: '#b2c7ff', center: '#f8dc73', leaf: '#568e79', shape: 'cluster' },
  { name: '荷花', symbol: '🪷', petal: '#e77fa9', accent: '#ffc1d9', center: '#f7d06a', leaf: '#559b78', shape: 'lotus' },
  { name: '向日葵', symbol: '🌻', petal: '#f3b727', accent: '#ffdc61', center: '#825634', leaf: '#5a9567', shape: 'ray' },
  { name: '桂花', symbol: '🌼', petal: '#efa33a', accent: '#ffd37e', center: '#c8772b', leaf: '#5f966a', shape: 'star' },
  { name: '菊花', symbol: '🌼', petal: '#d99a35', accent: '#f6cf61', center: '#98652f', leaf: '#638f67', shape: 'ray' },
  { name: '紫罗兰', symbol: '🪻', petal: '#8061c8', accent: '#b5a0e4', center: '#ffdb6f', leaf: '#558a6f', shape: 'heart' },
  { name: '一品红', symbol: '🌺', petal: '#d94d56', accent: '#f17d82', center: '#f6cf55', leaf: '#4f8c66', shape: 'star' },
] as const;

export const dailyFlowerForMonth = (monthIndexValue: number): DailyFlowerTheme => {
  const integer = Number.isFinite(monthIndexValue) ? Math.trunc(monthIndexValue) : 0;
  const monthIndex = ((integer % DAILY_FLOWER_THEMES.length) + DAILY_FLOWER_THEMES.length)
    % DAILY_FLOWER_THEMES.length;
  return DAILY_FLOWER_THEMES[monthIndex];
};

export const julyGrowthProgressForCompleted = (completedDaysValue: number): JulyGrowthProgress => {
  const completedDays = Number.isFinite(completedDaysValue)
    ? Math.max(0, Math.min(31, Math.trunc(completedDaysValue)))
    : 0;
  const unlocked = JULY_GROWTH_MILESTONES.filter(({ days }) => completedDays >= days);
  const current = unlocked.at(-1);
  return {
    stage: current?.stage ?? 'pot',
    label: current?.label ?? '花盆',
    unlockedMilestones: unlocked.length,
    nextMilestone: JULY_GROWTH_MILESTONES[unlocked.length],
  };
};

export const flowerCartProgressForCompleted = (
  completedDaysValue: number,
  totalDaysValue: number,
): FlowerCartProgress => {
  const totalDays = Number.isFinite(totalDaysValue) ? Math.max(1, Math.trunc(totalDaysValue)) : 31;
  const completedDays = Number.isFinite(completedDaysValue)
    ? Math.max(0, Math.min(totalDays, Math.trunc(completedDaysValue)))
    : 0;
  const milestones: readonly FlowerCartMilestone[] = [
    { stage: 'one', days: 1, visibleFlowers: 1, label: '推车里有1朵花' },
    { stage: 'few', days: 5, visibleFlowers: 3, label: '推车里有3朵花' },
    { stage: 'half', days: 10, visibleFlowers: 5, label: '推车里有5朵花' },
    { stage: 'many', days: 20, visibleFlowers: 7, label: '推车里有7朵花' },
    { stage: 'full', days: totalDays, visibleFlowers: 9, label: '装满的鲜花推车' },
  ];
  const unlocked = milestones.filter(({ days }) => completedDays >= days);
  const current = unlocked.at(-1);
  return {
    stage: current?.stage ?? 'empty',
    visibleFlowers: current?.visibleFlowers ?? 0,
    label: current?.label ?? '空鲜花推车',
    unlockedMilestones: unlocked.length,
    nextMilestone: milestones[unlocked.length],
  };
};
