/**
 * Task Store
 * Persistent state management for daily to-do tasks and quick notes (local + Firestore user-doc sync)
 */

import { create } from 'zustand';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { firebaseAuth, firestore } from '../lib/firebase';

export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskBucket = 'today' | 'week' | 'later';

export interface TodoTask {
  id: string;
  title: string;
  note: string;
  priority: TaskPriority;
  bucket: TaskBucket;
  completed: boolean;
  createdAt: string;
  completedAt?: string;
}

const LEGACY_STORAGE_KEY = 'habitify_todo_tasks_v1';

const storageKeyForUser = (userId?: string | null) =>
  userId ? `habitify_todo_tasks_${userId}` : LEGACY_STORAGE_KEY;

const loadTasksFromStorage = (key: string): TodoTask[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveTasksToStorage = (tasks: TodoTask[], userId?: string | null) => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(storageKeyForUser(userId), JSON.stringify(tasks));
  } catch {
    // Ignore storage quota errors
  }
};

async function syncTasksToCloud(uid: string, tasks: TodoTask[]): Promise<void> {
  const userRef = doc(firestore, 'users', uid);
  await setDoc(userRef, { todoTasks: tasks }, { merge: true });
}

function mergeTasks(local: TodoTask[], remote: TodoTask[]): TodoTask[] {
  const byId = new Map<string, TodoTask>();
  remote.forEach(t => byId.set(t.id, t));
  local.forEach(t => {
    if (!byId.has(t.id)) byId.set(t.id, t);
  });
  return Array.from(byId.values()).sort((a, b) =>
    (b.createdAt || '').localeCompare(a.createdAt || '')
  );
}

interface TaskState {
  tasks: TodoTask[];
  activeUserId: string | null;
  loadTasks: (userId?: string | null) => Promise<void>;
  resetTasks: () => void;
  addTask: (input: { title: string; note?: string; priority?: TaskPriority; bucket?: TaskBucket }) => void;
  toggleTask: (id: string) => void;
  updateTask: (id: string, patch: Partial<Pick<TodoTask, 'title' | 'note' | 'priority' | 'bucket'>>) => void;
  deleteTask: (id: string) => void;
  clearCompleted: () => void;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: loadTasksFromStorage(LEGACY_STORAGE_KEY),
  activeUserId: null,

  loadTasks: async (userId) => {
    const uid = userId || firebaseAuth.currentUser?.uid || null;
    if (!uid) {
      set({ tasks: loadTasksFromStorage(LEGACY_STORAGE_KEY), activeUserId: null });
      return;
    }

    // Migrate any pre-auth / legacy tasks into this user's local list once
    const legacyTasks = loadTasksFromStorage(LEGACY_STORAGE_KEY);
    const userLocalTasks = loadTasksFromStorage(storageKeyForUser(uid));
    let localTasks = mergeTasks(legacyTasks, userLocalTasks);
    if (legacyTasks.length > 0 && typeof window !== 'undefined') {
      saveTasksToStorage(localTasks, uid);
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    }

    set({ tasks: localTasks, activeUserId: uid });

    if (typeof navigator !== 'undefined' && !navigator.onLine) return;

    try {
      const snapshot = await getDoc(doc(firestore, 'users', uid));
      const data = snapshot.exists() ? snapshot.data() : null;
      const remoteTasks = Array.isArray(data?.todoTasks) ? (data.todoTasks as TodoTask[]) : [];
      const merged = mergeTasks(localTasks, remoteTasks);
      saveTasksToStorage(merged, uid);
      set({ tasks: merged });

      if (merged.length !== remoteTasks.length) {
        await syncTasksToCloud(uid, merged);
      }
    } catch (err) {
      console.warn('Could not sync tasks from Firestore, using local cache:', err);
    }
  },

  resetTasks: () => {
    set({ tasks: [], activeUserId: null });
  },

  addTask: ({ title, note = '', priority = 'medium', bucket = 'today' }) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const uid = get().activeUserId || firebaseAuth.currentUser?.uid || null;
    const newTask: TodoTask = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: trimmed,
      note: note.trim(),
      priority,
      bucket,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    const next = [newTask, ...get().tasks];
    saveTasksToStorage(next, uid);
    set({ tasks: next });
    if (uid) void syncTasksToCloud(uid, next).catch(err => console.warn('Task cloud save failed:', err));
  },

  toggleTask: (id) => {
    const uid = get().activeUserId || firebaseAuth.currentUser?.uid || null;
    const next = get().tasks.map(task =>
      task.id === id
        ? {
            ...task,
            completed: !task.completed,
            completedAt: !task.completed ? new Date().toISOString() : undefined,
          }
        : task
    );
    saveTasksToStorage(next, uid);
    set({ tasks: next });
    if (uid) void syncTasksToCloud(uid, next).catch(err => console.warn('Task cloud save failed:', err));
  },

  updateTask: (id, patch) => {
    const uid = get().activeUserId || firebaseAuth.currentUser?.uid || null;
    const next = get().tasks.map(task =>
      task.id === id ? { ...task, ...patch } : task
    );
    saveTasksToStorage(next, uid);
    set({ tasks: next });
    if (uid) void syncTasksToCloud(uid, next).catch(err => console.warn('Task cloud save failed:', err));
  },

  deleteTask: (id) => {
    const uid = get().activeUserId || firebaseAuth.currentUser?.uid || null;
    const next = get().tasks.filter(task => task.id !== id);
    saveTasksToStorage(next, uid);
    set({ tasks: next });
    if (uid) void syncTasksToCloud(uid, next).catch(err => console.warn('Task cloud save failed:', err));
  },

  clearCompleted: () => {
    const uid = get().activeUserId || firebaseAuth.currentUser?.uid || null;
    const next = get().tasks.filter(task => !task.completed);
    saveTasksToStorage(next, uid);
    set({ tasks: next });
    if (uid) void syncTasksToCloud(uid, next).catch(err => console.warn('Task cloud save failed:', err));
  },
}));
