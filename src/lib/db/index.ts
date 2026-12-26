/**
 * Database Module Entry Point
 * Exports all database-related functionality
 */

export {
  db,
  initializeDatabase,
  migrateDatabase,
  cleanupDatabase,
  exportDatabase,
  importDatabase,
  getDatabaseStats
} from './schema';

export { HabitifyDatabase } from './schema';
