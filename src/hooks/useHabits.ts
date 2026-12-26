/**
 * Custom Hooks for Habit Management
 * Reusable hooks for habit-related operations
 */

import { useCallback, useEffect, useMemo } from 'react';
import { useHabitStore } from '../store';
import { useCategoryStore } from '../store';
import type { Habit, HabitFormData, HabitWithLogs } from '../types/habit';
import { calculateCompletionRate, calculateCurrentStreak, calculateBestStreak } from '../lib/utils/analytics';
import { getStartOfDay, getEndOfDay, isToday } from '../lib/utils/dateHelpers';

/**
 * Hook for managing habits with loading states and error handling
 */
export function useHabits() {
  const {
    habits,
    habitLogs,
    isLoading,
    error,
    loadHabits,
    loadHabitLogs,
    addHabit,
    updateHabit,
    deleteHabit,
    toggleHabitActive,
    completeHabit,
    uncompleteHabit,
    getHabitWithLogs,
    clearError
  } = useHabitStore();

  // Load habits on mount
  useEffect(() => {
    loadHabits();
    loadHabitLogs();
  }, [loadHabits, loadHabitLogs]);

  // Add a new habit
  const createHabit = useCallback(async (habitData: HabitFormData) => {
    try {
      await addHabit(habitData);
      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Failed to create habit' };
    }
  }, [addHabit]);

  // Update an existing habit
  const modifyHabit = useCallback(async (id: string, habitData: Partial<HabitFormData>) => {
    try {
      await updateHabit(id, habitData);
      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Failed to update habit' };
    }
  }, [updateHabit]);

  // Remove a habit
  const removeHabit = useCallback(async (id: string) => {
    try {
      await deleteHabit(id);
      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Failed to delete habit' };
    }
  }, [deleteHabit]);

  // Toggle habit completion for today
  const toggleHabitCompletion = useCallback(async (habitId: string) => {
    const habitWithLogs = getHabitWithLogs(habitId);
    const today = new Date();
    const isCompletedToday = habitWithLogs?.logs.some(log => isToday(log.date));

    try {
      if (isCompletedToday) {
        await uncompleteHabit(habitId, today);
      } else {
        await completeHabit(habitId, today);
      }
      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Failed to toggle habit' };
    }
  }, [completeHabit, uncompleteHabit, getHabitWithLogs]);

  return {
    habits,
    habitLogs,
    isLoading,
    error,
    createHabit,
    modifyHabit,
    removeHabit,
    toggleHabitActive,
    toggleHabitCompletion,
    getHabitWithLogs,
    clearError
  };
}

/**
 * Hook for habit statistics and analytics
 */
export function useHabitStats(habitId?: string) {
  const { habits, habitLogs } = useHabitStore();

  const stats = useMemo(() => {
    if (habitId) {
      // Single habit stats
      const habit = habits.find(h => h.id === habitId);
      if (!habit) return null;

      const habitLogsFiltered = habitLogs.filter(log => log.habitId === habitId);
      const currentStreak = calculateCurrentStreak(habitId, habitLogsFiltered);
      const bestStreak = calculateBestStreak(habitId, habitLogsFiltered);
      
      const today = new Date();
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const completionRate = calculateCompletionRate(
        habitLogsFiltered,
        [habit],
        thirtyDaysAgo,
        today
      );

      return {
        currentStreak,
        bestStreak,
        completionRate,
        totalCompletions: habitLogsFiltered.length
      };
    } else {
      // Overall stats
      const totalHabits = habits.length;
      const activeHabits = habits.filter(h => h.isActive).length;
      const today = new Date();
      const todayStart = getStartOfDay(today);
      const todayEnd = getEndOfDay(today);
      
      const completedToday = habitLogs.filter(log => {
        const logDate = new Date(log.date);
        return logDate >= todayStart && logDate <= todayEnd;
      }).length;

      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const overallCompletionRate = calculateCompletionRate(
        habitLogs,
        habits,
        thirtyDaysAgo,
        today
      );

      // Calculate best streak across all habits
      let bestStreak = 0;
      habits.forEach(habit => {
        const habitStreak = calculateBestStreak(habit.id, habitLogs);
        if (habitStreak > bestStreak) {
          bestStreak = habitStreak;
        }
      });

      return {
        totalHabits,
        activeHabits,
        completedToday,
        totalCompletions: habitLogs.length,
        completionRate: overallCompletionRate,
        bestStreak
      };
    }
  }, [habits, habitLogs, habitId]);

  return stats;
}

/**
 * Hook for filtering and sorting habits
 */
export function useFilteredHabits(filters: {
  categoryId?: string;
  isActive?: boolean;
  searchQuery?: string;
  sortBy?: 'name' | 'created' | 'streak' | 'completion';
}) {
  const { habits } = useHabitStore();
  const { getHabitWithLogs } = useHabitStore();

  const filteredHabits = useMemo(() => {
    let filtered = [...habits];

    // Filter by category
    if (filters.categoryId) {
      filtered = filtered.filter(h => h.categoryId === filters.categoryId);
    }

    // Filter by active status
    if (filters.isActive !== undefined) {
      filtered = filtered.filter(h => h.isActive === filters.isActive);
    }

    // Filter by search query
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      filtered = filtered.filter(h => 
        h.name.toLowerCase().includes(query) ||
        h.description.toLowerCase().includes(query)
      );
    }

    // Sort habits
    if (filters.sortBy) {
      filtered.sort((a, b) => {
        switch (filters.sortBy) {
          case 'name':
            return a.name.localeCompare(b.name);
          case 'created':
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
          case 'streak':
            const aStreak = getHabitWithLogs(a.id)?.currentStreak || 0;
            const bStreak = getHabitWithLogs(b.id)?.currentStreak || 0;
            return bStreak - aStreak;
          case 'completion':
            const aRate = getHabitWithLogs(a.id)?.completionRate || 0;
            const bRate = getHabitWithLogs(b.id)?.completionRate || 0;
            return bRate - aRate;
          default:
            return 0;
        }
      });
    }

    return filtered;
  }, [habits, filters, getHabitWithLogs]);

  return filteredHabits;
}

/**
 * Hook for habit completion status
 */
export function useHabitCompletion(habitId: string, date: Date = new Date()) {
  const { habitLogs } = useHabitStore();
  const { completeHabit, uncompleteHabit } = useHabitStore();

  const isCompleted = useMemo(() => {
    const dateStr = date.toISOString().split('T')[0];
    const completed = habitLogs.some(log => {
      const logDateStr = log.date.toISOString().split('T')[0];
      const matches = log.habitId === habitId && logDateStr === dateStr && log.completedAt;
      return matches;
    });
    console.log(`[useHabitCompletion] habitId: ${habitId}, date: ${dateStr}, isCompleted: ${completed}`);
    return completed;
  }, [habitLogs, habitId, date]);

  const toggleCompletion = useCallback(async () => {
    console.log(`[toggleCompletion] Starting toggle for habitId: ${habitId}, isCompleted: ${isCompleted}`);
    try {
      if (isCompleted) {
        console.log('[toggleCompletion] Calling uncompleteHabit');
        await uncompleteHabit(habitId, date);
      } else {
        console.log('[toggleCompletion] Calling completeHabit');
        await completeHabit(habitId, date);
      }
      console.log('[toggleCompletion] Toggle completed successfully');
      return { success: true };
    } catch (error) {
      console.error('[toggleCompletion] Error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Failed to toggle completion' };
    }
  }, [isCompleted, completeHabit, uncompleteHabit, habitId, date]);

  return {
    isCompleted,
    toggleCompletion
  };
}

/**
 * Hook for habit streak information
 */
export function useHabitStreak(habitId: string) {
  const { habitLogs } = useHabitStore();

  const streakInfo = useMemo(() => {
    const currentStreak = calculateCurrentStreak(habitId, habitLogs);
    const bestStreak = calculateBestStreak(habitId, habitLogs);

    // Calculate streak percentage (current vs best)
    const streakPercentage = bestStreak > 0 ? (currentStreak / bestStreak) * 100 : 0;

    return {
      currentStreak,
      bestStreak,
      streakPercentage,
      isPersonalBest: currentStreak >= bestStreak && currentStreak > 0
    };
  }, [habitId, habitLogs]);

  return streakInfo;
}

/**
 * Hook for habit calendar data
 */
export function useHabitCalendar(habitId: string, month: Date = new Date()) {
  const { habitLogs } = useHabitStore();

  const calendarData = useMemo(() => {
    const year = month.getFullYear();
    const monthIndex = month.getMonth();
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const firstDayOfMonth = new Date(year, monthIndex, 1).getDay();

    const calendar = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDayOfMonth; i++) {
      calendar.push({ day: null, completed: false, date: null });
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, monthIndex, day);
      const dateStr = date.toISOString().split('T')[0];
      const completed = habitLogs.some(log => 
        log.habitId === habitId && 
        log.date.toISOString().split('T')[0] === dateStr
      );

      calendar.push({
        day,
        completed,
        date
      });
    }

    return calendar;
  }, [habitId, habitLogs, month]);

  return calendarData;
}

/**
 * Hook for overall habit statistics
 */
export function useOverallHabitStats() {
  const { habits, habitLogs } = useHabitStore();

  const stats = useMemo(() => {
    const totalHabits = habits.length;
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    
    const completedToday = habitLogs.filter(log => 
      log.date.toISOString().split('T')[0] === todayStr && 
      log.completedAt
    ).length;
    
    const completionRate = totalHabits > 0 
      ? (completedToday / totalHabits) * 100 
      : 0;
    
    // Calculate best streak across all habits
    let bestStreak = 0;
    habits.forEach(habit => {
      const habitLogsFiltered = habitLogs.filter(log => log.habitId === habit.id);
      const streak = calculateBestStreak(habit.id, habitLogsFiltered);
      if (streak > bestStreak) bestStreak = streak;
    });
    
    // Calculate current streak
    let currentStreak = 0;
    if (habits.length > 0) {
      const allHabitStreaks = habits.map(habit => 
        calculateCurrentStreak(habit.id, habitLogs.filter(log => log.habitId === habit.id))
      );
      currentStreak = Math.min(...allHabitStreaks);
    }
    
    const totalCompletions = habitLogs.filter(log => log.completedAt).length;

    return {
      totalHabits,
      completedToday,
      completionRate,
      bestStreak,
      currentStreak,
      totalCompletions
    };
  }, [habits, habitLogs]);

  return stats;
}

/**
 * Hook for habit recommendations based on completion patterns
 */
export function useHabitRecommendations() {
  const { habits, habitLogs } = useHabitStore();

  const recommendations = useMemo(() => {
    const recommendations = [];

    habits.forEach(habit => {
      const habitLogsFiltered = habitLogs.filter(log => log.habitId === habit.id);
      const completionRate = calculateCompletionRate(
        habitLogsFiltered,
        [habit],
        new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        new Date()
      );

      // Generate recommendations based on performance
      if (completionRate < 50) {
        recommendations.push({
          habitId: habit.id,
          habitName: habit.name,
          type: 'improvement_needed',
          message: `${habit.name} needs attention - only ${Math.round(completionRate)}% completion rate this week`,
          priority: 'high'
        });
      } else if (completionRate > 90) {
        recommendations.push({
          habitId: habit.id,
          habitName: habit.name,
          type: 'excellent',
          message: `Great job on ${habit.name} - ${Math.round(completionRate)}% completion rate!`,
          priority: 'low'
        });
      }

      // Check for missed days
      const currentStreak = calculateCurrentStreak(habit.id, habitLogsFiltered);
      if (currentStreak === 0 && habitLogsFiltered.length > 0) {
        recommendations.push({
          habitId: habit.id,
          habitName: habit.name,
          type: 'streak_broken',
          message: `Your streak for ${habit.name} was broken. Start again today!`,
          priority: 'medium'
        });
      }
    });

    // Sort by priority
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    recommendations.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

    return recommendations;
  }, [habits, habitLogs]);

  return recommendations;
}
