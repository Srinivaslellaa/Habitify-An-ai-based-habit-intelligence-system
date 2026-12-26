/**
 * Habit Store
 * State management for habits using Zustand
 */

import { create } from 'zustand';
import { db } from '../lib/db';
import { deleteUserData, deleteUserDataBatch, saveUserData, saveUserDataBatch } from '../lib/firestoreSync';
import type { Habit, HabitFormData, HabitWithLogs, HabitLog } from '../types/habit';
import { generateId } from '../lib/utils';
import type { ReminderHandle } from '../lib/utils/notifications';
import { scheduleReminder, clearReminder } from '../lib/utils/notifications';

export interface HabitState {
  // State
  habits: Habit[];
  habitLogs: HabitLog[];
  selectedHabit: Habit | null;
  isLoading: boolean;
  error: string | null;
  reminderTimeouts: Map<string, ReminderHandle>;

  // Actions
  loadHabits: () => Promise<void>;
  loadHabitLogs: () => Promise<void>;
  addHabit: (habit: HabitFormData) => Promise<void>;
  updateHabit: (id: string, habit: Partial<HabitFormData>) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  toggleHabitActive: (id: string) => Promise<void>;
  selectHabit: (habit: Habit | null) => void;
  completeHabit: (habitId: string, date?: Date) => Promise<void>;
  uncompleteHabit: (habitId: string, date: Date) => Promise<void>;
  getHabitWithLogs: (habitId: string) => HabitWithLogs | undefined;
  clearError: () => void;
  setupReminders: () => void;
  clearAllReminders: () => void;
}

export const useHabitStore = create<HabitState>((set, get) => ({
  // Initial state
  habits: [],
  habitLogs: [],
  selectedHabit: null,
  isLoading: false,
  error: null,
  reminderTimeouts: new Map(),

  // Load all habits from database
  loadHabits: async () => {
    set({ isLoading: true, error: null });
    try {
      const habits = await db.habits.toArray();
      set({ habits, isLoading: false });
      // Setup reminders after loading habits
      get().setupReminders();
    } catch (error) {
      set({
        error: 'Failed to load habits',
        isLoading: false
      });
      console.error('Error loading habits:', error);
    }
  },

  // Load all habit logs from database
  loadHabitLogs: async () => {
    set({ isLoading: true, error: null });
    try {
      const habitLogs = await db.habitLogs.toArray();
      set({ habitLogs, isLoading: false });
    } catch (error) {
      set({
        error: 'Failed to load habit logs',
        isLoading: false
      });
      console.error('Error loading habit logs:', error);
    }
  },

  // Add a new habit
  addHabit: async (habitData: HabitFormData) => {
    set({ isLoading: true, error: null });
    try {
      const newHabit: Habit = {
        id: generateId(),
        ...habitData,
        createdAt: new Date(),
        updatedAt: new Date(),
        isActive: true
      };

      // Update category to include this habit
      const category = await db.categories.get(habitData.categoryId);
      let updatedCategory = category;
      if (category) {
        if (!category.habits.includes(newHabit.id)) {
          updatedCategory = { ...category, habits: [...category.habits, newHabit.id] };
        }
      }

      await saveUserDataBatch([
        { collection: 'habits', data: newHabit },
        ...(updatedCategory && updatedCategory !== category
          ? [{ collection: 'categories' as const, data: updatedCategory }]
          : [])
      ]);
      await db.habits.add(newHabit);
      if (updatedCategory && updatedCategory !== category) {
        await db.categories.put(updatedCategory);
      }

      set(state => ({
        habits: [...state.habits, newHabit],
        isLoading: false
      }));
      
      // Setup reminder if habit has one
      if (newHabit.reminderTime) {
        const timeoutId = scheduleReminder(
          newHabit.name,
          newHabit.reminderTime,
          () => {
            console.log(`Reminder triggered for ${newHabit.name}`);
          }
        );
        
        if (timeoutId) {
          const reminderTimeouts = get().reminderTimeouts;
          reminderTimeouts.set(newHabit.id, timeoutId);
          set({ reminderTimeouts });
        }
      }
    } catch (error) {
      set({
        error: 'Failed to add habit',
        isLoading: false
      });
      console.error('Error adding habit:', error);
      throw error;
    }
  },

  // Update an existing habit
  updateHabit: async (id: string, habitData: Partial<HabitFormData>) => {
    set({ isLoading: true, error: null });
    try {
      const existingHabit = await db.habits.get(id);
      if (!existingHabit) {
        throw new Error('Habit not found');
      }

      const updatedHabit: Habit = {
        ...existingHabit,
        ...habitData,
        updatedAt: new Date()
      };

      await saveUserData('habits', id, updatedHabit);
      await db.habits.put(updatedHabit);

      const reminderTimeouts = new Map(get().reminderTimeouts);
      const currentReminder = reminderTimeouts.get(id);
      if (currentReminder) clearReminder(currentReminder);
      reminderTimeouts.delete(id);
      if (updatedHabit.reminderTime && updatedHabit.isActive) {
        const reminder = scheduleReminder(updatedHabit.name, updatedHabit.reminderTime, () => {
          console.log(`Reminder triggered for ${updatedHabit.name}`);
        });
        if (reminder) reminderTimeouts.set(id, reminder);
      }

      set(state => ({
        habits: state.habits.map(h => 
          h.id === id ? updatedHabit : h
        ),
        reminderTimeouts,
        isLoading: false
      }));
    } catch (error) {
      set({
        error: 'Failed to update habit',
        isLoading: false
      });
      console.error('Error updating habit:', error);
      throw error;
    }
  },

  // Delete a habit
  deleteHabit: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const habit = get().habits.find(h => h.id === id);
      const logs = await db.habitLogs.where('habitId').equals(id).toArray();
      const category = habit ? await db.categories.get(habit.categoryId) : undefined;
      const updatedCategory = category
        ? { ...category, habits: category.habits.filter(habitId => habitId !== id) }
        : undefined;

      await deleteUserData('habits', id);
      await deleteUserDataBatch(logs.map(log => ({ collection: 'habitLogs' as const, id: log.id })));
      if (updatedCategory) await saveUserData('categories', updatedCategory.id, updatedCategory);

      // Remove habit from database
      await db.habits.delete(id);
      
      // Remove associated logs
      await db.habitLogs.where('habitId').equals(id).delete();

      // Update category to remove this habit
      if (updatedCategory) await db.categories.put(updatedCategory);

      const reminderTimeouts = new Map(get().reminderTimeouts);
      const reminder = reminderTimeouts.get(id);
      if (reminder) clearReminder(reminder);
      reminderTimeouts.delete(id);

      set(state => ({
        habits: state.habits.filter(h => h.id !== id),
        habitLogs: state.habitLogs.filter(log => log.habitId !== id),
        selectedHabit: state.selectedHabit?.id === id ? null : state.selectedHabit,
        reminderTimeouts,
        isLoading: false
      }));
    } catch (error) {
      set({
        error: 'Failed to delete habit',
        isLoading: false
      });
      console.error('Error deleting habit:', error);
      throw error;
    }
  },

  // Toggle habit active status
  toggleHabitActive: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const habit = await db.habits.get(id);
      if (!habit) {
        throw new Error('Habit not found');
      }

      const updatedHabit = {
        ...habit,
        isActive: !habit.isActive,
        updatedAt: new Date()
      };

      await saveUserData('habits', id, updatedHabit);
      await db.habits.put(updatedHabit);

      const reminderTimeouts = new Map(get().reminderTimeouts);
      const currentReminder = reminderTimeouts.get(id);
      if (currentReminder) clearReminder(currentReminder);
      reminderTimeouts.delete(id);
      if (updatedHabit.isActive && updatedHabit.reminderTime) {
        const reminder = scheduleReminder(updatedHabit.name, updatedHabit.reminderTime, () => {
          console.log(`Reminder triggered for ${updatedHabit.name}`);
        });
        if (reminder) reminderTimeouts.set(id, reminder);
      }

      set(state => ({
        habits: state.habits.map(h => 
          h.id === id ? updatedHabit : h
        ),
        reminderTimeouts,
        isLoading: false
      }));
    } catch (error) {
      set({
        error: 'Failed to toggle habit status',
        isLoading: false
      });
      console.error('Error toggling habit status:', error);
      throw error;
    }
  },

  // Select a habit for detailed view
  selectHabit: (habit: Habit | null) => {
    set({ selectedHabit: habit });
  },

  // Complete a habit for a specific date
  completeHabit: async (habitId: string, date: Date = new Date()) => {
    set({ isLoading: true, error: null });
    try {
      const dateStr = date.toISOString().split('T')[0];
      const dateObj = new Date(dateStr);

      console.log('=== Complete Habit Started ===');
      console.log('Habit ID:', habitId);
      console.log('Date:', dateStr);
      console.log('Date Object:', dateObj);

      // Check if already completed for this date using manual filtering
      const allLogs = await db.habitLogs.where('habitId').equals(habitId).toArray();
      const existingLog = allLogs.find(log => {
        const logDateStr = log.date.toISOString().split('T')[0];
        return logDateStr === dateStr;
      });

      console.log('Existing log:', existingLog);

      if (existingLog) {
        console.log('Habit already completed for this date');
        set({ isLoading: false });
        return; // Already completed
      }

      const newLog: HabitLog = {
        id: generateId(),
        habitId,
        date: dateObj,
        completedAt: new Date()
      };

      console.log('Creating new log:', newLog);

      await saveUserData('habitLogs', newLog.id, newLog);
      await db.habitLogs.add(newLog);
      console.log('Log added to database');

      set(state => ({
        habitLogs: [...state.habitLogs, newLog],
        isLoading: false
      }));
      console.log('State updated');
      console.log('=== Complete Habit Ended ===');
    } catch (error) {
      console.error('Error in completeHabit:', error);
      set({
        error: 'Failed to complete habit',
        isLoading: false
      });
      console.error('Error completing habit:', error);
      throw error;
    }
  },

  // Uncomplete a habit for a specific date
  uncompleteHabit: async (habitId: string, date: Date) => {
    set({ isLoading: true, error: null });
    try {
      const dateStr = date.toISOString().split('T')[0];
      const dateObj = new Date(dateStr);

      console.log('=== Uncomplete Habit Started ===');
      console.log('Habit ID:', habitId);
      console.log('Date:', dateStr);

      // Find log using manual filtering
      const allLogs = await db.habitLogs.where('habitId').equals(habitId).toArray();
      const log = allLogs.find(l => {
        const logDateStr = l.date.toISOString().split('T')[0];
        return logDateStr === dateStr;
      });

      console.log('Found log:', log);

      if (log) {
        await deleteUserData('habitLogs', log.id);
        await db.habitLogs.delete(log.id);
        console.log('Log deleted from database');

        set(state => ({
          habitLogs: state.habitLogs.filter(l => l.id !== log.id),
          isLoading: false
        }));
        console.log('State updated');
      } else {
        console.log('No log found for this date');
        set({ isLoading: false });
      }
      console.log('=== Uncomplete Habit Ended ===');
    } catch (error) {
      console.error('Error in uncompleteHabit:', error);
      set({
        error: 'Failed to uncomplete habit',
        isLoading: false
      });
      console.error('Error uncompleting habit:', error);
      throw error;
    }
  },

  // Get habit with its logs
  getHabitWithLogs: (habitId: string) => {
    const habit = get().habits.find(h => h.id === habitId);
    if (!habit) return undefined;

    const logs = get().habitLogs.filter(log => log.habitId === habitId);
    
    // Calculate streaks
    const sortedLogs = logs.sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    let currentStreak = 0;
    let bestStreak = 0;
    let tempStreak = 0;
    let previousDate: Date | null = null;

    for (const log of sortedLogs) {
      const logDate = new Date(log.date);
      logDate.setHours(0, 0, 0, 0);

      if (previousDate) {
        const diffDays = Math.floor(
          (previousDate.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24)
        );

        if (diffDays === 1) {
          tempStreak++;
        } else {
          bestStreak = Math.max(bestStreak, tempStreak);
          tempStreak = 1;
        }
      } else {
        tempStreak = 1;
      }

      previousDate = logDate;
    }

    bestStreak = Math.max(bestStreak, tempStreak);

    // Calculate current streak
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const latestLog = sortedLogs[0];
    if (latestLog) {
      const latestDate = new Date(latestLog.date);
      latestDate.setHours(0, 0, 0, 0);

      if (latestDate.getTime() === today.getTime()) {
        currentStreak = 1;
        const yesterdayLog = sortedLogs.find(log => {
          const logDate = new Date(log.date);
          logDate.setHours(0, 0, 0, 0);
          return logDate.getTime() === yesterday.getTime();
        });

        if (yesterdayLog) {
          currentStreak = tempStreak;
        }
      } else if (latestDate.getTime() === yesterday.getTime()) {
        currentStreak = tempStreak;
      }
    }

    // Calculate completion rate (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentLogs = logs.filter(log => 
      new Date(log.date) >= thirtyDaysAgo
    );
    const completionRate = (recentLogs.length / 30) * 100;

    return {
      ...habit,
      logs,
      currentStreak,
      bestStreak,
      completionRate
    };
  },

  // Clear error state
  clearError: () => {
    set({ error: null });
  },

  // Setup reminders for all habits with reminder times
  setupReminders: () => {
    const { habits } = get();
    // Clear existing reminders
    get().clearAllReminders();
    const reminderTimeouts = new Map<string, ReminderHandle>();
    
    // Setup new reminders
    habits.forEach(habit => {
      if (habit.reminderTime && habit.isActive) {
        const reminder = scheduleReminder(
          habit.name,
          habit.reminderTime,
          () => {
            console.log(`Reminder triggered for ${habit.name}`);
          }
        );
        
        if (reminder) {
          reminderTimeouts.set(habit.id, reminder);
        }
      }
    });
    
    set({ reminderTimeouts });
  },

  // Clear all reminder timeouts
  clearAllReminders: () => {
    const reminderTimeouts = get().reminderTimeouts;
    reminderTimeouts.forEach((reminder) => {
      clearReminder(reminder);
    });
    set({ reminderTimeouts: new Map<string, ReminderHandle>() });
  }
}));
