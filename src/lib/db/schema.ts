/**
 * Database Schema Definition
 * Defines the structure for IndexedDB using Dexie.js
 */

import Dexie, { Table } from 'dexie';
import type { Habit } from '../../types/habit';
import type { Category } from '../../types/category';
import type { User } from '../../types/user';
import type { HabitLog } from '../../types/analytics';
import type { AIInsight } from '../../types/ai';

/**
 * Habitify Database Class
 * Extends Dexie to define the database schema
 */
export class HabitifyDatabase extends Dexie {
  // Tables
  habits!: Table<Habit, string>;
  categories!: Table<Category, string>;
  users!: Table<User, string>;
  habitLogs!: Table<HabitLog, string>;
  aiInsights!: Table<AIInsight, string>;

  constructor() {
    super('HabitifyDB');
    
    // Define database schema
    this.version(1).stores({
      habits: 'id, categoryId, createdAt, updatedAt, isActive, name',
      categories: 'id, name, isDefault, createdAt',
      users: 'id, email, createdAt',
      habitLogs: 'id, habitId, date, completedAt',
      aiInsights: 'id, type, habitIds, createdAt, isRead'
    });

    // Add indexes for better query performance
    this.version(2).stores({
      habits: 'id, categoryId, createdAt, updatedAt, isActive, name, frequency',
      categories: 'id, name, isDefault, createdAt',
      users: 'id, email, createdAt',
      habitLogs: 'id, habitId, date, completedAt, [habitId+date]',
      aiInsights: 'id, type, habitIds, createdAt, isRead, priority'
    });
  }
}

/**
 * Database instance
 * Single instance of the database to be used throughout the application
 */
export const db = new HabitifyDatabase();

/**
 * Database initialization helper
 * Ensures the database is ready before use
 */
export async function initializeDatabase(): Promise<void> {
  try {
    await db.open();
    console.log('Database initialized successfully');
    
    // Check if we need to seed default categories
    const categoryCount = await db.categories.count();
    if (categoryCount === 0) {
      await seedDefaultCategories();
    }
  } catch (error) {
    console.error('Failed to initialize database:', error);
    throw error;
  }
}

/**
 * Seed default categories
 * Adds the default categories to the database if they don't exist
 */
async function seedDefaultCategories(): Promise<void> {
  const { DEFAULT_CATEGORIES } = await import('../../types/category');
  
  const categories = DEFAULT_CATEGORIES.map((cat, index) => ({
    ...cat,
    id: `category-${index + 1}`,
    habits: [],
    createdAt: new Date()
  }));

  await db.categories.bulkAdd(categories);
  console.log('Default categories seeded successfully');
}

/**
 * Database migration helper
 * Handles database schema migrations when needed
 */
export async function migrateDatabase(): Promise<void> {
  // Future migration logic would go here
  // For now, the database schema is version 2
  console.log('Database migration check complete');
}

/**
 * Database cleanup helper
 * Clears old data to prevent database bloat
 */
export async function cleanupDatabase(): Promise<void> {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  // Clean up old AI insights (keep only last 30 days)
  await db.aiInsights
    .where('createdAt')
    .below(thirtyDaysAgo)
    .delete();

  console.log('Database cleanup complete');
}

/**
 * Database export helper
 * Exports all data for backup purposes
 */
export async function exportDatabase(): Promise<string> {
  const habits = await db.habits.toArray();
  const categories = await db.categories.toArray();
  const users = await db.users.toArray();
  const habitLogs = await db.habitLogs.toArray();
  const aiInsights = await db.aiInsights.toArray();

  const exportData = {
    version: 1,
    exportedAt: new Date().toISOString(),
    data: {
      habits,
      categories,
      users,
      habitLogs,
      aiInsights
    }
  };

  return JSON.stringify(exportData, null, 2);
}

/**
 * Database import helper
 * Imports data from a backup file
 */
export async function importDatabase(jsonData: string): Promise<void> {
  try {
    const importData = JSON.parse(jsonData);
    
    // Validate import data structure
    if (!importData.data) {
      throw new Error('Invalid import data format');
    }

    // Clear existing data
    await db.transaction('rw', db.habits, db.categories, db.users, db.habitLogs, db.aiInsights, async () => {
      await db.habits.clear();
      await db.categories.clear();
      await db.users.clear();
      await db.habitLogs.clear();
      await db.aiInsights.clear();

      // Import new data (only valid arrays)
      if (Array.isArray(importData.data.habits)) await db.habits.bulkAdd(importData.data.habits);
      if (Array.isArray(importData.data.categories)) await db.categories.bulkAdd(importData.data.categories);
      if (Array.isArray(importData.data.users)) await db.users.bulkAdd(importData.data.users);
      if (Array.isArray(importData.data.habitLogs)) await db.habitLogs.bulkAdd(importData.data.habitLogs);
      if (Array.isArray(importData.data.aiInsights)) await db.aiInsights.bulkAdd(importData.data.aiInsights);
    });

    console.log('Database import successful');
  } catch (error) {
    console.error('Database import failed:', error);
    throw error;
  }
}

/**
 * Database statistics helper
 * Returns statistics about the database
 */
export async function getDatabaseStats(): Promise<{
  habits: number;
  categories: number;
  users: number;
  habitLogs: number;
  aiInsights: number;
  totalSize: number;
}> {
  const [habits, categories, users, habitLogs, aiInsights] = await Promise.all([
    db.habits.count(),
    db.categories.count(),
    db.users.count(),
    db.habitLogs.count(),
    db.aiInsights.count()
  ]);

  // Estimate total size (rough calculation)
  const totalSize = habits * 1000 + categories * 500 + users * 2000 + 
                   habitLogs * 500 + aiInsights * 1000;

  return {
    habits,
    categories,
    users,
    habitLogs,
    aiInsights,
    totalSize
  };
}
