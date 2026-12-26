/**
 * User type definitions
 * Defines the structure and interfaces for user-related data
 */

export type Theme = 'light' | 'dark' | 'system';
export type WeekStart = 'sunday' | 'monday';

export interface UserPreferences {
  theme: Theme;
  timezone: string;
  weekStart: WeekStart;
  language: string;
  notificationsEnabled: boolean;
  reminderSound: boolean;
  defaultReminderTime?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  preferences: UserPreferences;
  createdAt: Date;
  updatedAt: Date;
  onboardingCompleted: boolean;
}

export interface UserFormData {
  name: string;
  email: string;
  avatar?: string;
  preferences: Partial<UserPreferences>;
}

export interface UserProfile extends User {
  totalHabits: number;
  completedHabits: number;
  currentStreak: number;
  bestStreak: number;
  level: number;
  experiencePoints: number;
  achievements: Achievement[];
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt: Date;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface UserStats {
  totalActiveDays: number;
  totalCompletions: number;
  averageDailyCompletion: number;
  bestDay: Date;
  mostProductiveCategory: string;
  longestStreak: number;
  currentLevel: number;
  nextLevelProgress: number;
}
