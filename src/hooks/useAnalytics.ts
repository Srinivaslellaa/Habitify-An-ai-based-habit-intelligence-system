/**
 * Custom Hooks for Analytics
 * Reusable hooks for analytics and data visualization
 */

import { useMemo, useCallback } from 'react';
import { useHabitStore } from '../store';
import { useCategoryStore } from '../store';
import {
  calculateCompletionRate,
  generateCompletionData,
  generateStreakData,
  generateCategoryAnalytics,
  generateWeeklyAnalytics,
  calculateProductivityScore,
  identifyHabitPatterns,
  generateMissingHabitAlerts,
  generateHeatmapData
} from '../lib/utils/analytics';
import { getDateRange } from '../lib/utils/dateHelpers';
import type {
  CompletionData,
  StreakData,
  CategoryAnalytics,
  WeeklyAnalytics,
  ProductivityScore,
  HabitPattern,
  MissingHabitAlert,
  HeatmapData
} from '../types/analytics';

/**
 * Hook for overall analytics data
 */
export function useAnalytics(timeRange: 'week' | 'month' | 'quarter' | 'year' = 'month') {
  const { habits, habitLogs } = useHabitStore();
  const { categories } = useCategoryStore();

  const analytics = useMemo(() => {
    const { start, end } = getDateRange(timeRange);

    const completionData = generateCompletionData(habitLogs, habits, start, end);
    const streakData = generateStreakData(habits, habitLogs);
    const categoryAnalytics = generateCategoryAnalytics(categories, habits, habitLogs, start, end);
    const productivityScore = calculateProductivityScore(habits, habitLogs);

    return {
      completionData,
      streakData,
      categoryAnalytics,
      productivityScore,
      timeRange: { start, end }
    };
  }, [habits, habitLogs, categories, timeRange]);

  return analytics;
}

/**
 * Hook for weekly analytics
 */
export function useWeeklyAnalytics(weekStart?: Date) {
  const { habits, habitLogs } = useHabitStore();

  const weeklyData = useMemo(() => {
    const start = weekStart || new Date();
    const adjustedStart = new Date(start);
    adjustedStart.setDate(adjustedStart.getDate() - adjustedStart.getDay()); // Start of week

    return generateWeeklyAnalytics(habitLogs, habits, adjustedStart);
  }, [habits, habitLogs, weekStart]);

  return weeklyData;
}

/**
 * Hook for category-specific analytics
 */
export function useCategoryAnalytics(categoryId: string) {
  const { habits, habitLogs } = useHabitStore();
  const { getCategoryById } = useCategoryStore();

  const categoryAnalytics = useMemo(() => {
    const category = getCategoryById(categoryId);
    if (!category) return null;

    const categoryHabits = habits.filter(h => h.categoryId === categoryId);
    const categoryHabitIds = categoryHabits.map(h => h.id);
    const categoryLogs = habitLogs.filter(log => categoryHabitIds.includes(log.habitId));

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const completionRate = calculateCompletionRate(
      categoryLogs,
      categoryHabits,
      thirtyDaysAgo,
      new Date()
    );

    const totalCompletions = categoryLogs.length;
    const activeHabits = categoryHabits.filter(h => h.isActive).length;

    return {
      category,
      habits: categoryHabits,
      totalHabits: categoryHabits.length,
      activeHabits,
      totalCompletions,
      completionRate,
      logs: categoryLogs
    };
  }, [categoryId, habits, habitLogs, getCategoryById]);

  return categoryAnalytics;
}

/**
 * Hook for productivity score
 */
export function useProductivityScore(daysToConsider: number = 30) {
  const { habits, habitLogs } = useHabitStore();

  const productivityScore = useMemo(() => {
    return calculateProductivityScore(habits, habitLogs, daysToConsider);
  }, [habits, habitLogs, daysToConsider]);

  return productivityScore;
}

/**
 * Hook for habit patterns
 */
export function useHabitPatterns() {
  const { habits, habitLogs } = useHabitStore();

  const patterns = useMemo(() => {
    return identifyHabitPatterns(habits, habitLogs);
  }, [habits, habitLogs]);

  return patterns;
}

/**
 * Hook for missing habit alerts
 */
export function useMissingHabitAlerts() {
  const { habits, habitLogs } = useHabitStore();

  const alerts = useMemo(() => {
    return generateMissingHabitAlerts(habits, habitLogs);
  }, [habits, habitLogs]);

  const highPriorityAlerts = alerts.filter(a => a.severity === 'high');
  const mediumPriorityAlerts = alerts.filter(a => a.severity === 'medium');
  const lowPriorityAlerts = alerts.filter(a => a.severity === 'low');

  return {
    all: alerts,
    high: highPriorityAlerts,
    medium: mediumPriorityAlerts,
    low: lowPriorityAlerts,
    total: alerts.length
  };
}

/**
 * Hook for heatmap data
 */
export function useHeatmap(days: number = 365) {
  const { habitLogs } = useHabitStore();

  const heatmapData = useMemo(() => {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    return generateHeatmapData(habitLogs, startDate, endDate);
  }, [habitLogs, days]);

  return heatmapData;
}

/**
 * Hook for completion trends
 */
export function useCompletionTrends(days: number = 30) {
  const { habits, habitLogs } = useHabitStore();

  const trends = useMemo(() => {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const completionData = generateCompletionData(habitLogs, habits, startDate, endDate);

    // Calculate trend direction
    const firstHalf = completionData.slice(0, Math.floor(completionData.length / 2));
    const secondHalf = completionData.slice(Math.floor(completionData.length / 2));

    const firstHalfAvg = firstHalf.reduce((sum, d) => sum + d.rate, 0) / firstHalf.length;
    const secondHalfAvg = secondHalf.reduce((sum, d) => sum + d.rate, 0) / secondHalf.length;

    const trend = secondHalfAvg > firstHalfAvg + 5 ? 'improving' :
                  secondHalfAvg < firstHalfAvg - 5 ? 'declining' : 'stable';

    const trendPercentage = firstHalfAvg > 0 ? 
      ((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100 : 0;

    return {
      data: completionData,
      trend,
      trendPercentage,
      currentRate: secondHalfAvg,
      previousRate: firstHalfAvg
    };
  }, [habits, habitLogs, days]);

  return trends;
}

/**
 * Hook for habit comparison
 */
export function useHabitComparison(habitIds: string[]) {
  const { habits, habitLogs } = useHabitStore();

  const comparison = useMemo(() => {
    const selectedHabits = habits.filter(h => habitIds.includes(h.id));

    return selectedHabits.map(habit => {
      const habitLogsFiltered = habitLogs.filter(log => log.habitId === habit.id);
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const completionRate = calculateCompletionRate(
        habitLogsFiltered,
        [habit],
        thirtyDaysAgo,
        new Date()
      );

      const currentStreak = habitLogsFiltered.reduce((streak, log) => {
        const logDate = new Date(log.date);
        const daysDiff = Math.floor((new Date().getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24));
        return daysDiff <= streak ? streak + 1 : 1;
      }, 0);

      return {
        habit,
        completionRate,
        currentStreak,
        totalCompletions: habitLogsFiltered.length
      };
    });
  }, [habits, habitLogs, habitIds]);

  return comparison;
}

/**
 * Hook for best and worst performing habits
 */
export function usePerformanceExtremes(limit: number = 5) {
  const { habits } = useHabitStore();
  const { getHabitWithLogs } = useHabitStore();

  const extremes = useMemo(() => {
    const habitsWithStats = habits.map(habit => {
      const habitWithLogs = getHabitWithLogs(habit.id);
      return {
        habit,
        completionRate: habitWithLogs?.completionRate || 0,
        currentStreak: habitWithLogs?.currentStreak || 0
      };
    });

    const bestPerforming = [...habitsWithStats]
      .sort((a, b) => b.completionRate - a.completionRate)
      .slice(0, limit);

    const worstPerforming = [...habitsWithStats]
      .sort((a, b) => a.completionRate - b.completionRate)
      .slice(0, limit);

    const longestStreaks = [...habitsWithStats]
      .sort((a, b) => b.currentStreak - a.currentStreak)
      .slice(0, limit);

    return {
      bestPerforming,
      worstPerforming,
      longestStreaks
    };
  }, [habits, getHabitWithLogs, limit]);

  return extremes;
}

/**
 * Hook for analytics data export
 */
export function useAnalyticsExport() {
  const { habits, habitLogs } = useHabitStore();
  const { categories } = useCategoryStore();

  const exportData = useCallback(() => {
    const exportObject = {
      exportedAt: new Date().toISOString(),
      habits: habits,
      habitLogs: habitLogs,
      categories: categories,
      summary: {
        totalHabits: habits.length,
        totalLogs: habitLogs.length,
        totalCategories: categories.length
      }
    };

    const dataStr = JSON.stringify(exportObject, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `habitify-analytics-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [habits, habitLogs, categories]);

  return { exportData };
}
