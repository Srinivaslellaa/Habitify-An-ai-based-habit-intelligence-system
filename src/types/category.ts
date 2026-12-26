/**
 * Category type definitions
 * Defines the structure and interfaces for habit categories
 */

export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  isDefault: boolean;
  habits: string[];                 // Habit IDs in this category
  createdAt: Date;
}

export interface CategoryFormData {
  name: string;
  description: string;
  icon: string;
  color: string;
}

export interface CategoryWithStats extends Category {
  habitCount: number;
  completionRate: number;
  totalCompletions: number;
}

// Default categories for the application
export const DEFAULT_CATEGORIES: Omit<Category, 'id' | 'habits' | 'createdAt'>[] = [
  {
    name: 'Diet & Nutrition',
    description: 'Track eating habits, water intake, and nutrition goals',
    icon: '🥗',
    color: '#10B981',
    isDefault: true
  },
  {
    name: 'Exercise & Fitness',
    description: 'Monitor workout routines, steps, and physical activities',
    icon: '💪',
    color: '#EF4444',
    isDefault: true
  },
  {
    name: 'Study & Learning',
    description: 'Track reading, courses, and skill development',
    icon: '📚',
    color: '#3B82F6',
    isDefault: true
  },
  {
    name: 'Gardening',
    description: 'Monitor plant care, watering schedules, and garden tasks',
    icon: '🌱',
    color: '#22C55E',
    isDefault: true
  },
  {
    name: 'Sleep & Rest',
    description: 'Track sleep patterns and rest habits',
    icon: '😴',
    color: '#8B5CF6',
    isDefault: true
  },
  {
    name: 'Meditation & Mindfulness',
    description: 'Monitor meditation sessions and mental wellness practices',
    icon: '🧘',
    color: '#EC4899',
    isDefault: true
  },
  {
    name: 'Productivity',
    description: 'Track work habits, time management, and productivity goals',
    icon: '⚡',
    color: '#F59E0B',
    isDefault: true
  },
  {
    name: 'Health & Wellness',
    description: 'Monitor health checkups, medications, and wellness routines',
    icon: '❤️',
    color: '#DC2626',
    isDefault: true
  },
  {
    name: 'Social & Relationships',
    description: 'Track social activities, family time, and relationship habits',
    icon: '👥',
    color: '#06B6D4',
    isDefault: true
  },
  {
    name: 'Finance & Budgeting',
    description: 'Monitor savings, spending habits, and financial goals',
    icon: '💰',
    color: '#84CC16',
    isDefault: true
  },
  {
    name: 'Creative & Hobbies',
    description: 'Track creative projects, art, music, and hobby activities',
    icon: '🎨',
    color: '#F97316',
    isDefault: true
  },
  {
    name: 'Self-Care',
    description: 'Monitor personal care routines and self-improvement habits',
    icon: '✨',
    color: '#A855F7',
    isDefault: true
  }
];
