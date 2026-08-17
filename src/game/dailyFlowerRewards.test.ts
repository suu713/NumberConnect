import { describe, expect, it } from 'vitest';
import {
  DAILY_FLOWER_THEMES,
  dailyFlowerForMonth,
  flowerCartProgressForCompleted,
  julyGrowthProgressForCompleted,
} from './dailyFlowerRewards';

describe('daily challenge monthly flower rewards', () => {
  it('assigns a named flower theme to every month', () => {
    expect(DAILY_FLOWER_THEMES).toHaveLength(12);
    expect(new Set(DAILY_FLOWER_THEMES.map(({ name }) => name)).size).toBe(12);
  });

  it('uses the expected seasonal flowers for representative months', () => {
    expect(dailyFlowerForMonth(0).name).toBe('梅花');
    expect(dailyFlowerForMonth(3).name).toBe('郁金香');
    expect(dailyFlowerForMonth(7).name).toBe('向日葵');
    expect(dailyFlowerForMonth(11).name).toBe('一品红');
  });

  it('uses recognizable reward symbols for lotus and sunflower months', () => {
    expect(dailyFlowerForMonth(6).symbol).toBe('🪷');
    expect(dailyFlowerForMonth(7).symbol).toBe('🌻');
  });

  it('normalizes out-of-range month indexes', () => {
    expect(dailyFlowerForMonth(12)).toBe(dailyFlowerForMonth(0));
    expect(dailyFlowerForMonth(-1)).toBe(dailyFlowerForMonth(11));
  });

  it.each([
    [0, 'pot', 0],
    [1, 'seed', 1],
    [4, 'seed', 1],
    [5, 'seedling', 2],
    [9, 'seedling', 2],
    [10, 'bud', 3],
    [19, 'bud', 3],
    [20, 'flower', 4],
    [30, 'flower', 4],
    [31, 'basket', 5],
  ] as const)('maps %i completed July days to the %s growth stage', (days, stage, unlockedMilestones) => {
    expect(julyGrowthProgressForCompleted(days)).toMatchObject({ stage, unlockedMilestones });
  });

  it('returns the next July milestone for one-tap stage completion', () => {
    expect(julyGrowthProgressForCompleted(0).nextMilestone).toMatchObject({ stage: 'seed', days: 1 });
    expect(julyGrowthProgressForCompleted(4).nextMilestone).toMatchObject({ stage: 'seedling', days: 5 });
    expect(julyGrowthProgressForCompleted(30).nextMilestone).toMatchObject({ stage: 'basket', days: 31 });
    expect(julyGrowthProgressForCompleted(31).nextMilestone).toBeUndefined();
  });

  it.each([
    [0, 31, 'empty', 0],
    [1, 31, 'one', 1],
    [5, 31, 'few', 3],
    [10, 31, 'half', 5],
    [20, 31, 'many', 7],
    [30, 31, 'many', 7],
    [31, 31, 'full', 9],
    [28, 28, 'full', 9],
  ] as const)('maps %i of %i monthly days to the %s cart stage', (completed, total, stage, visibleFlowers) => {
    expect(flowerCartProgressForCompleted(completed, total)).toMatchObject({ stage, visibleFlowers });
  });

  it('returns each next flower-cart milestone for monthly quick completion', () => {
    expect(flowerCartProgressForCompleted(0, 30).nextMilestone).toMatchObject({ stage: 'one', days: 1 });
    expect(flowerCartProgressForCompleted(4, 30).nextMilestone).toMatchObject({ stage: 'few', days: 5 });
    expect(flowerCartProgressForCompleted(20, 30).nextMilestone).toMatchObject({ stage: 'full', days: 30 });
    expect(flowerCartProgressForCompleted(30, 30).nextMilestone).toBeUndefined();
  });
});
