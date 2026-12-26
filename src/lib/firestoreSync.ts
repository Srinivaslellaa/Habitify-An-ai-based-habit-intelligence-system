import {
  collection,
  deleteDoc,
  doc,
  DocumentData,
  getDocs,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from './db';
import { localStorage } from './constants';
import { firebaseAuth, firestore } from './firebase';
import type { Category } from '../types/category';
import type { Habit, HabitLog } from '../types/habit';

export type UserDataCollection = 'categories' | 'habits' | 'habitLogs' | 'tasks';

type IdentifiedRecord = { id: string };

const CACHE_OWNER_KEY = 'habitify_firestore_cache_owner';
const LEGACY_MIGRATION_KEY = 'habitify_firestore_legacy_migrated';
const BATCH_SIZE = 450;

function requireUserId(): string {
  const user = firebaseAuth.currentUser;
  if (!user || !user.emailVerified) {
    throw new Error('Sign in with a verified email before syncing data.');
  }
  return user.uid;
}

function userDataDocument(userId: string, name: UserDataCollection, recordId: string) {
  return doc(firestore, 'users', userId, name, recordId);
}

function withoutUndefined(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(withoutUndefined);
  if (value instanceof Date || value === null || typeof value !== 'object') return value;
  return Object.fromEntries(
    Object.entries(value).filter(([, field]) => field !== undefined).map(([key, field]) => [key, withoutUndefined(field)])
  );
}

export async function saveUserData(
  name: UserDataCollection,
  recordId: string,
  data: IdentifiedRecord
): Promise<void> {
  await setDoc(userDataDocument(requireUserId(), name, recordId), withoutUndefined(data) as DocumentData);
}

export async function saveUserDataBatch(
  writes: Array<{ collection: UserDataCollection; data: IdentifiedRecord }>
): Promise<void> {
  const userId = requireUserId();
  for (let offset = 0; offset < writes.length; offset += BATCH_SIZE) {
    const batch = writeBatch(firestore);
    writes.slice(offset, offset + BATCH_SIZE).forEach(({ collection: name, data }) => {
      batch.set(userDataDocument(userId, name, data.id), withoutUndefined(data) as DocumentData);
    });
    await batch.commit();
  }
}

export async function deleteUserData(name: UserDataCollection, recordId: string): Promise<void> {
  await deleteDoc(userDataDocument(requireUserId(), name, recordId));
}

export async function deleteUserDataBatch(
  deletes: Array<{ collection: UserDataCollection; id: string }>
): Promise<void> {
  const userId = requireUserId();
  for (let offset = 0; offset < deletes.length; offset += BATCH_SIZE) {
    const batch = writeBatch(firestore);
    deletes.slice(offset, offset + BATCH_SIZE).forEach(({ collection: name, id }) => {
      batch.delete(userDataDocument(userId, name, id));
    });
    await batch.commit();
  }
}

async function readUserCollection<T extends IdentifiedRecord>(
  userId: string,
  name: UserDataCollection
): Promise<T[]> {
  const snapshot = await getDocs(collection(firestore, 'users', userId, name));
  return snapshot.docs.map(document => {
    const record = Object.fromEntries(
      Object.entries(document.data()).map(([key, value]) => {
        const timestamp = value as { toDate?: () => Date } | null;
        return [key, timestamp && typeof timestamp.toDate === 'function' ? timestamp.toDate() : value];
      })
    );
    return { ...record, id: document.id } as T;
  });
}

async function replaceLocalData(
  categories: Category[],
  habits: Habit[],
  habitLogs: HabitLog[]
): Promise<void> {
  await db.transaction('rw', db.categories, db.habits, db.habitLogs, async () => {
    await db.categories.clear();
    await db.habits.clear();
    await db.habitLogs.clear();
    if (categories.length) await db.categories.bulkPut(categories);
    if (habits.length) await db.habits.bulkPut(habits);
    if (habitLogs.length) await db.habitLogs.bulkPut(habitLogs);
  });
}

export async function syncUserData(userId: string): Promise<void> {
  if (requireUserId() !== userId) throw new Error('The signed-in account changed during sync.');

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    // Offline: keep existing local Dexie cache so the user can continue working seamlessly.
    return;
  }

  let [remoteCategories, remoteHabits, remoteLogs] = await Promise.all([
    readUserCollection<Category>(userId, 'categories'),
    readUserCollection<Habit>(userId, 'habits'),
    readUserCollection<HabitLog>(userId, 'habitLogs'),
  ]);

  const cacheOwner = localStorage.get<string | null>(CACHE_OWNER_KEY, null);
  const legacyMigrated = localStorage.get<boolean>(LEGACY_MIGRATION_KEY, false);
  const canImportLegacyData = cacheOwner === null && !legacyMigrated;

  if (canImportLegacyData) {
    const [localCategories, localHabits, localLogs] = await Promise.all([
      db.categories.toArray(),
      db.habits.toArray(),
      db.habitLogs.toArray(),
    ]);
    const writes: Array<{ collection: UserDataCollection; data: IdentifiedRecord }> = [];
    const existingIds = {
      categories: new Set(remoteCategories.map(record => record.id)),
      habits: new Set(remoteHabits.map(record => record.id)),
      habitLogs: new Set(remoteLogs.map(record => record.id)),
    };

    localCategories.forEach(data => {
      if (!existingIds.categories.has(data.id)) writes.push({ collection: 'categories', data });
    });
    localHabits.forEach(data => {
      if (!existingIds.habits.has(data.id)) writes.push({ collection: 'habits', data });
    });
    localLogs.forEach(data => {
      if (!existingIds.habitLogs.has(data.id)) writes.push({ collection: 'habitLogs', data });
    });
    await saveUserDataBatch(writes);
  }

  if ((cacheOwner !== null && cacheOwner !== userId) || (cacheOwner === null && legacyMigrated)) {
    await replaceLocalData([], [], []);
  }

  [remoteCategories, remoteHabits, remoteLogs] = await Promise.all([
    readUserCollection<Category>(userId, 'categories'),
    readUserCollection<Habit>(userId, 'habits'),
    readUserCollection<HabitLog>(userId, 'habitLogs'),
  ]);

  await replaceLocalData(remoteCategories, remoteHabits, remoteLogs);
  localStorage.set(CACHE_OWNER_KEY, userId);
  localStorage.set(LEGACY_MIGRATION_KEY, true);
}