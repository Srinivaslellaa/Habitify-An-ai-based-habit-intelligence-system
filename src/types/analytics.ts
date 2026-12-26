/**
 * Analytics type definitions
 * Defines the structure and interfaces for analytics and visualization data
 */

import type { HabitLog } from './habit';

export type MoodType = 'great' | 'good' | 'okay' | 'bad';

export { HabitLog };

export interface CompletionData {
  date: Date;
  completed: number;
  total: number;
  rate: number;
}

export interface StreakData {
  habitId: string;
  habitName: string;
  currentStreak: number;
  bestStreak: number;
  lastCompletedDate: Date;
}

export interface CategoryAnalytics {
  categoryId: string;
  categoryName: string;
  totalHabits: number;
  completedToday: number;
  weeklyCompletionRate: number;
  monthlyCompletionRate: number;
  trend: 'improving' | 'declining' | 'stable';
}

export interface WeeklyAnalytics {
  weekStart: Date;
  weekEnd: Date;
  totalCompletions: number;
  averageDailyRate: number;
  bestDay: string;
  worstDay: string;
  dayBreakdown: DayBreakdown[];
}

export interface DayBreakdown {
  day: string;                      // 'Monday', 'Tuesday', etc.
  date: Date;
  completions: number;
  total: number;
  rate: number;
}

export interface MonthlyAnalytics {
  month: Date;
  totalCompletions: number;
  averageDailyRate: number;
  totalActiveDays: number;
  bestWeek: WeekAnalytics;
  categoryBreakdown: CategoryAnalytics[];
}

export interface WeekAnalytics {
  weekStart: Date;
  weekEnd: Date;
  completions: number;
  rate: number;
}

export interface ProductivityScore {
  overall: number;                   // 0-100
  consistency: number;              // 0-100
  categoryBalance: number;          // 0-100
  streakStrength: number;           // 0-100
  trend: 'up' | 'down' | 'stable';
  calculationDate: Date;
}

export interface HabitPattern {
  habitId: string;
  habitName: string;
  pattern: 'consistent' | 'inconsistent' | 'declining' | 'improving';
  bestDays: number[];               // Days of week when most likely to complete
  skipReasons: string[];
  suggestion: string;
}

export interface MissingHabitAlert {
  habitId: string;
  habitName: string;
  category: string;
  missedDays: number;
  lastCompleted: Date;
  severity: 'low' | 'medium' | 'high';
  suggestedAction: string;
}

export interface ProgressChart {
  labels: string[];
  datasets: ChartDataset[];
}

export interface ChartDataset {
  label: string;
  data: number[];
  backgroundColor?: string;
  borderColor?: string;
  tension?: number;
}

export interface HeatmapData {
  date: string;
  value: number;
  intensity: number;                // 0-1 for coloring
}
