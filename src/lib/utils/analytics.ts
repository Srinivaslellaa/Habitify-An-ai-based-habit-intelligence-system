/**
 * Analytics Utility Functions
 * Helper functions for calculating habit analytics and generating insights
 */

import type {
  HabitLog,
  CompletionData,
  StreakData,
  CategoryAnalytics,
  WeeklyAnalytics,
  MonthlyAnalytics,
  ProductivityScore,
  HabitPattern,
  MissingHabitAlert,
  HeatmapData
} from '../../types/analytics';
import type { Category } from '../../types/category';
import type { Habit as HabitType } from '../../types/habit';

/**
 * Calculate completion rate for a specific date range
 */
export function calculateCompletionRate(
  logs: HabitLog[],
  habits: HabitType[],
  startDate: Date,
  endDate: Date
): number {
  const relevantLogs = logs.filter(log => {
    const logDate = new Date(log.date);
    return logDate >= startDate && logDate <= endDate;
  });

  const totalPossible = habits.length * getDaysInRange(startDate, endDate);
  const completed = relevantLogs.length;

  return totalPossible > 0 ? (completed / totalPossible) * 100 : 0;
}

/**
 * Calculate current streak for a habit
 */
export function calculateCurrentStreak(habitId: string, logs: HabitLog[]): number {
  const habitLogs = logs
    .filter(log => log.habitId === habitId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (habitLogs.length === 0) return 0;

  let streak = 0;
  let currentDate = new Date();
  currentDate.setHours(0, 0, 0, 0);

  for (const log of habitLogs) {
    const logDate = new Date(log.date);
    logDate.setHours(0, 0, 0, 0);

    const diffDays = Math.floor((currentDate.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === streak) {
      streak++;
      currentDate = logDate;
    } else if (diffDays > streak) {
      break;
    }
  }

  return streak;
}

/**
 * Calculate best streak for a habit
 */
export function calculateBestStreak(habitId: string, logs: HabitLog[]): number {
  const habitLogs = logs
    .filter(log => log.habitId === habitId)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  if (habitLogs.length === 0) return 0;

  let bestStreak = 0;
  let currentStreak = 0;
  let previousDate: Date | null = null;

  for (const log of habitLogs) {
    const logDate = new Date(log.date);
    logDate.setHours(0, 0, 0, 0);

    if (previousDate) {
      const diffDays = Math.floor((logDate.getTime() - previousDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        currentStreak++;
      } else {
        bestStreak = Math.max(bestStreak, currentStreak);
        currentStreak = 1;
      }
    } else {
      currentStreak = 1;
    }

    previousDate = logDate;
  }

  return Math.max(bestStreak, currentStreak);
}

/**
 * Generate completion data for charts
 */
export function generateCompletionData(
  logs: HabitLog[],
  habits: HabitType[],
  startDate: Date,
  endDate: Date
): CompletionData[] {
  const data: CompletionData[] = [];
  const currentDate = new Date(startDate);

  while (currentDate <= endDate) {
    const dayStart = new Date(currentDate);
    const dayEnd = new Date(currentDate);
    dayEnd.setHours(23, 59, 59, 999);

    const dayLogs = logs.filter(log => {
      const logDate = new Date(log.date);
      return logDate >= dayStart && logDate <= dayEnd;
    });

    const completed = dayLogs.length;
    const total = habits.length;
    const rate = total > 0 ? (completed / total) * 100 : 0;

    data.push({
      date: new Date(currentDate),
      completed,
      total,
      rate
    });

    currentDate.setDate(currentDate.getDate() + 1);
  }

  return data;
}

/**
 * Generate streak data for all habits
 */
export function generateStreakData(habits: HabitType[], logs: HabitLog[]): StreakData[] {
  return habits.map(habit => ({
    habitId: habit.id,
    habitName: habit.name,
    currentStreak: calculateCurrentStreak(habit.id, logs),
    bestStreak: calculateBestStreak(habit.id, logs),
    lastCompletedDate: getLastCompletionDate(habit.id, logs)
  }));
}

/**
 * Generate category analytics
 */
export function generateCategoryAnalytics(
  categories: Category[],
  habits: HabitType[],
  logs: HabitLog[],
  startDate: Date,
  endDate: Date
): CategoryAnalytics[] {
  return categories.map(category => {
    const categoryHabits = habits.filter(h => h.categoryId === category.id);
    const categoryHabitIds = categoryHabits.map(h => h.id);
    
    const categoryLogs = logs.filter(log => categoryHabitIds.includes(log.habitId));
    
    const weeklyRate = calculateCompletionRate(
      categoryLogs,
      categoryHabits,
      new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      new Date()
    );

    const monthlyRate = calculateCompletionRate(
      categoryLogs,
      categoryHabits,
      new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      new Date()
    );

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const completedToday = categoryLogs.filter(log => {
      const logDate = new Date(log.date);
      return logDate >= today && logDate < tomorrow;
    }).length;

    // Determine trend
    const trend = weeklyRate > monthlyRate ? 'improving' : 
                  weeklyRate < monthlyRate ? 'declining' : 'stable';

    return {
      categoryId: category.id,
      categoryName: category.name,
      totalHabits: categoryHabits.length,
      completedToday,
      weeklyCompletionRate: weeklyRate,
      monthlyCompletionRate: monthlyRate,
      trend
    };
  });
}

/**
 * Generate weekly analytics
 */
export function generateWeeklyAnalytics(
  logs: HabitLog[],
  habits: HabitType[],
  weekStart: Date
): WeeklyAnalytics {
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);

  const weekLogs = logs.filter(log => {
    const logDate = new Date(log.date);
    return logDate >= weekStart && logDate <= weekEnd;
  });

  const totalCompletions = weekLogs.length;
  const averageDailyRate = totalCompletions / 7;

  // Day breakdown
  const dayBreakdown = [];
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  
  for (let i = 0; i < 7; i++) {
    const dayDate = new Date(weekStart);
    dayDate.setDate(dayDate.getDate() + i);
    
    const dayStart = new Date(dayDate);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(dayDate);
    dayEnd.setHours(23, 59, 59, 999);

    const dayLogs = logs.filter(log => {
      const logDate = new Date(log.date);
      return logDate >= dayStart && logDate <= dayEnd;
    });

    dayBreakdown.push({
      day: dayNames[i],
      date: dayDate,
      completions: dayLogs.length,
      total: habits.length,
      rate: habits.length > 0 ? (dayLogs.length / habits.length) * 100 : 0
    });
  }

  const bestDay = dayBreakdown.reduce((best, current) => 
    current.rate > best.rate ? current : best
  );

  const worstDay = dayBreakdown.reduce((worst, current) => 
    current.rate < worst.rate ? current : worst
  );

  return {
    weekStart,
    weekEnd,
    totalCompletions,
    averageDailyRate,
    bestDay: bestDay.day,
    worstDay: worstDay.day,
    dayBreakdown
  };
}

/**
 * Calculate productivity score
 */
export function calculateProductivityScore(
  habits: HabitType[],
  logs: HabitLog[],
  daysToConsider: number = 30
): ProductivityScore {
  const startDate = new Date(Date.now() - daysToConsider * 24 * 60 * 60 * 1000);
  const endDate = new Date();

  const completionRate = calculateCompletionRate(logs, habits, startDate, endDate);
  const streakData = generateStreakData(habits, logs);
  const categoryAnalytics = generateCategoryAnalytics(
    // Would need categories passed in
    [] as Category[],
    habits,
    logs,
    startDate,
    endDate
  );

  // Consistency score (based on streak variation)
  const avgStreak = streakData.reduce((sum, s) => sum + s.currentStreak, 0) / streakData.length;
  const consistency = Math.min(100, (avgStreak / 7) * 100);

  // Category balance (how evenly distributed completions are across categories)
  const categoryRates = categoryAnalytics.map(c => c.weeklyCompletionRate);
  const avgCategoryRate = categoryRates.reduce((sum, r) => sum + r, 0) / categoryRates.length;
  const variance = categoryRates.reduce((sum, r) => sum + Math.pow(r - avgCategoryRate, 2), 0) / categoryRates.length;
  const categoryBalance = Math.max(0, 100 - Math.sqrt(variance));

  // Streak strength
  const streakStrength = Math.min(100, (streakData[0]?.currentStreak || 0) / 21 * 100);

  // Overall score (weighted average)
  const overall = (completionRate * 0.4) + (consistency * 0.25) + 
                 (categoryBalance * 0.2) + (streakStrength * 0.15);

  // Determine trend
  const recentRate = calculateCompletionRate(logs, habits, 
    new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), new Date());
  const previousRate = calculateCompletionRate(logs, habits,
    new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    new Date(Date.now() - 7 * 24 * 60 * 60 * 1000));
  
  const trend = recentRate > previousRate ? 'up' : 
                recentRate < previousRate ? 'down' : 'stable';

  return {
    overall: Math.round(overall),
    consistency: Math.round(consistency),
    categoryBalance: Math.round(categoryBalance),
    streakStrength: Math.round(streakStrength),
    trend,
    calculationDate: new Date()
  };
}

/**
 * Identify habit patterns
 */
export function identifyHabitPatterns(
  habits: HabitType[],
  logs: HabitLog[]
): HabitPattern[] {
  return habits.map(habit => {
    const habitLogs = logs.filter(log => log.habitId === habit.id);
    
    // Analyze completion by day of week
    const dayCompletions = [0, 0, 0, 0, 0, 0, 0];
    habitLogs.forEach(log => {
      const dayOfWeek = new Date(log.date).getDay();
      dayCompletions[dayOfWeek]++;
    });

    const bestDays = dayCompletions
      .map((count, day) => ({ day, count }))
      .filter(item => item.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 3)
      .map(item => item.day);

    // Determine pattern
    const completionRate = habitLogs.length > 0 ? 
      (habitLogs.length / 30) * 100 : 0; // Assuming 30-day window
    
    const recentRate = calculateCompletionRate(
      habitLogs,
      [habit],
      new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      new Date()
    );

    const olderRate = calculateCompletionRate(
      habitLogs,
      [habit],
      new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
      new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    );

    let pattern: 'consistent' | 'inconsistent' | 'declining' | 'improving';
    if (completionRate > 70) {
      pattern = 'consistent';
    } else if (recentRate > olderRate + 10) {
      pattern = 'improving';
    } else if (recentRate < olderRate - 10) {
      pattern = 'declining';
    } else {
      pattern = 'inconsistent';
    }

    // Generate suggestion
    const suggestions: Record<string, string> = {
      consistent: 'Great job! Consider increasing difficulty or adding related habits.',
      inconsistent: 'Try habit stacking or setting specific reminders to improve consistency.',
      declining: 'Review obstacles and consider reducing difficulty or changing timing.',
      improving: 'Keep up the momentum! Consider celebrating milestones to maintain motivation.'
    };

    return {
      habitId: habit.id,
      habitName: habit.name,
      pattern,
      bestDays,
      skipReasons: [], // Would need more sophisticated analysis
      suggestion: suggestions[pattern]
    };
  });
}

/**
 * Generate missing habit alerts
 */
export function generateMissingHabitAlerts(
  habits: HabitType[],
  logs: HabitLog[]
): MissingHabitAlert[] {
  const alerts: MissingHabitAlert[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  habits.forEach(habit => {
    const lastCompletion = getLastCompletionDate(habit.id, logs);
    const daysSinceCompletion = lastCompletion 
      ? Math.floor((today.getTime() - lastCompletion.getTime()) / (1000 * 60 * 60 * 24))
      : Infinity;

    if (daysSinceCompletion > 0) {
      let severity: 'low' | 'medium' | 'high';
      if (daysSinceCompletion >= 7) severity = 'high';
      else if (daysSinceCompletion >= 3) severity = 'medium';
      else severity = 'low';

      alerts.push({
        habitId: habit.id,
        habitName: habit.name,
        category: habit.categoryId, // Would need to look up category name
        missedDays: daysSinceCompletion,
        lastCompleted: lastCompletion || today,
        severity,
        suggestedAction: severity === 'high' ? 
          'Consider reviewing if this habit is still relevant or adjust the difficulty.' :
          severity === 'medium' ?
          'Try to complete this habit today to get back on track.' :
          'You\'re doing great! Keep up the consistency.'
      });
    }
  });

  return alerts.sort((a, b) => b.missedDays - a.missedDays);
}

/**
 * Generate heatmap data for activity visualization
 */
export function generateHeatmapData(
  logs: HabitLog[],
  startDate: Date,
  endDate: Date
): HeatmapData[] {
  const data: HeatmapData[] = [];
  const currentDate = new Date(startDate);

  while (currentDate <= endDate) {
    const dayStart = new Date(currentDate);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(currentDate);
    dayEnd.setHours(23, 59, 59, 999);

    const dayLogs = logs.filter(log => {
      const logDate = new Date(log.date);
      return logDate >= dayStart && logDate <= dayEnd;
    });

    const value = dayLogs.length;
    const intensity = Math.min(1, value / 10); // Normalize to 0-1, assuming 10 is max

    data.push({
      date: currentDate.toISOString().split('T')[0],
      value,
      intensity
    });

    currentDate.setDate(currentDate.getDate() + 1);
  }

  return data;
}

// Helper functions
function getDaysInRange(startDate: Date, endDate: Date): number {
  const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
}

function getLastCompletionDate(habitId: string, logs: HabitLog[]): Date | null {
  const habitLogs = logs
    .filter(log => log.habitId === habitId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return habitLogs.length > 0 ? new Date(habitLogs[0].date) : null;
}
