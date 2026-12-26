/**
 * Database Migrations
 * Handles database schema migrations and version upgrades
 */

import { db } from './schema';

/**
 * Migration handlers for different database versions
 */
export const migrations = {
  // Version 1 -> Version 2
  // Added compound indexes for better query performance
  async migrateToVersion2(): Promise<void> {
    console.log('Migrating to version 2...');
    // The schema changes are handled in the schema.ts file
    // This function can include data transformations if needed
    console.log('Migration to version 2 complete');
  },

  // Future migrations would be added here
  // async migrateToVersion3(): Promise<void> { ... }
};

/**
 * Run pending migrations
 * Checks the current database version and runs necessary migrations
 */
export async function runMigrations(): Promise<void> {
  const currentVersion = db.verno;
  console.log(`Current database version: ${currentVersion}`);

  // Migrations are automatically handled by Dexie when the database is opened
  // This function can be used for additional data transformations
  // that need to happen after schema changes

  switch (currentVersion) {
    case 2:
      // Already at latest version
      break;
    case 1:
      await migrations.migrateToVersion2();
      break;
    default:
      console.log('Database is up to date');
  }
}

/**
 * Migration helper functions
 */

/**
 * Safely rename a field in all records of a table
 */
export async function renameField<T extends { id: string }>(
  tableName: keyof HabitifyDatabase,
  oldFieldName: keyof T,
  newFieldName: keyof T
): Promise<void> {
  const table = db.table(tableName as string);
  const records = await table.toArray();

  await db.transaction('rw', table, async () => {
    for (const record of records as T[]) {
      const value = record[oldFieldName];
      if (value !== undefined) {
        (record as any)[newFieldName] = value;
        delete (record as any)[oldFieldName];
        await table.put(record);
      }
    }
  });
}

/**
 * Add a default value to existing records
 */
export async function addDefaultValue<T extends { id: string }>(
  tableName: keyof HabitifyDatabase,
  fieldName: keyof T,
  defaultValue: any
): Promise<void> {
  const table = db.table(tableName as string);
  const records = await table.toArray();

  await db.transaction('rw', table, async () => {
    for (const record of records as T[]) {
      if ((record as any)[fieldName] === undefined) {
        (record as any)[fieldName] = defaultValue;
        await table.put(record);
      }
    }
  });
}

/**
 * Transform field values using a transformation function
 */
export async function transformField<T extends { id: string }>(
  tableName: keyof HabitifyDatabase,
  fieldName: keyof T,
  transformFn: (value: any) => any
): Promise<void> {
  const table = db.table(tableName as string);
  const records = await table.toArray();

  await db.transaction('rw', table, async () => {
    for (const record of records as T[]) {
      const currentValue = (record as any)[fieldName];
      if (currentValue !== undefined) {
        (record as any)[fieldName] = transformFn(currentValue);
        await table.put(record);
      }
    }
  });
}

/**
 * Delete records that match a filter condition
 */
export async function deleteFilteredRecords<T extends { id: string }>(
  tableName: keyof HabitifyDatabase,
  filterFn: (record: T) => boolean
): Promise<number> {
  const table = db.table(tableName as string);
  const records = await table.toArray();
  const toDelete = records.filter(filterFn);

  await db.transaction('rw', table, async () => {
    for (const record of toDelete as T[]) {
      await table.delete(record.id);
    }
  });

  return toDelete.length;
}

// Import HabitifyDatabase type
import type { HabitifyDatabase } from './schema';
