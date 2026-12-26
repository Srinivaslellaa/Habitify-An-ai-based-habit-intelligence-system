/**
 * Habit type definitions
 * Defines the structure and interfaces for habit-related data
 */

export type HabitFrequency = 'daily' | 'weekly' | 'custom';
export type HabitDifficulty = 'easy' | 'medium' | 'hard';

export interface HabitLog {
  id: string;
  habitId: string;
  date: Date;
  completedAt: Date;
  note?: string;
  mood?: 'great' | 'good' | 'okay' | 'bad';
  value?: number;
}

export interface Habit {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  frequency: HabitFrequency;
  targetDays: number[];              // Days of week (0-6, 0=Sunday) for weekly habits
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
  color: string;
  icon: string;
  reminderTime?: string;             // HH:MM format
  difficulty: HabitDifficulty;
  targetCount?: number;              // For habits with multiple daily targets
  unit?: string;                     // e.g., "minutes", "pages", "glasses"
}

export interface HabitFormData {
  name: string;
  description: string;
  categoryId: string;
  frequency: HabitFrequency;
  targetDays: number[];
  color: string;
  icon: string;
  reminderTime?: string;
  difficulty: HabitDifficulty;
  targetCount?: number;
  unit?: string;
}

export interface HabitWithLogs extends Habit {
  logs: HabitLog[];
  currentStreak: number;
  bestStreak: number;
  completionRate: number;
}

export interface HabitStats {
  totalHabits: number;
  activeHabits: number;
  completedToday: number;
  totalCompletions: number;
  averageCompletionRate: number;
  longestStreak: number;
}

export interface HabitSuggestion {
  name: string;
  description: string;
  categoryId: string;
  reason: string;
  difficulty: HabitDifficulty;
  frequency: HabitFrequency;
}
