/**
 * User Store
 * State management for user data using Zustand
 */

import { create } from 'zustand';
import {
  createUserWithEmailAndPassword,
  reload,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User as FirebaseAuthUser,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../lib/db';
import { firebaseAuth, firestore } from '../lib/firebase';
import { setNotificationsEnabled } from '../lib/utils/notifications';
import { localStorage } from '../lib/constants';
import type { User, UserFormData, UserPreferences, UserProfile } from '../types/user';

const verificationActionSettings = () => ({
  url: `${window.location.origin}/?emailVerified=1`,
  handleCodeInApp: false,
});

async function sendVerificationSafely(firebaseUser: FirebaseAuthUser): Promise<void> {
  try {
    await sendEmailVerification(firebaseUser, verificationActionSettings());
  } catch (err: unknown) {
    const code = typeof err === 'object' && err !== null && 'code' in err ? String(err.code) : '';
    if (code === 'auth/unauthorized-continue-uri' || code === 'auth/invalid-continue-uri') {
      await sendEmailVerification(firebaseUser);
      return;
    }
    throw err;
  }
}

export interface UserState {
  // State
  user: User | null;
  userProfile: UserProfile | null;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;

  // Actions
  loadUser: () => Promise<void>;
  createUser: (userData: UserFormData, password: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  resetAuthState: () => void;
  updateUser: (userData: Partial<UserFormData>) => Promise<void>;
  updateUserPreferences: (preferences: Partial<UserPreferences>) => Promise<void>;
  deleteUser: () => Promise<void>;
  logout: () => Promise<void>;
  calculateUserProfile: () => void;
  clearError: () => void;
}

export const useUserStore = create<UserState>((set, get) => ({
  // Initial state
  user: null,
  userProfile: null,
  isLoading: false,
  error: null,
  isAuthenticated: false,

  // Load the profile associated with the signed-in Firebase account.
  loadUser: async () => {
    set({ isLoading: true, error: null });
    try {
      const firebaseUser = firebaseAuth.currentUser;
      if (!firebaseUser) {
        get().resetAuthState();
        return;
      }

      const profileRef = doc(firestore, 'users', firebaseUser.uid);
      let cloudProfile: Record<string, any> | null = null;
      try {
        const profileSnapshot = await getDoc(profileRef);
        cloudProfile = profileSnapshot.exists() ? profileSnapshot.data() : null;
      } catch {
        // Offline or unreachable Firestore: fall back to local Dexie user record
      }
      const storedUser = await db.users.get(firebaseUser.uid);
      const now = new Date();
      const cloudCreatedAt = cloudProfile?.createdAt;
      const createdAt = cloudCreatedAt && typeof cloudCreatedAt.toDate === 'function'
        ? cloudCreatedAt.toDate()
        : storedUser?.createdAt || now;
      const user: User = {
        id: firebaseUser.uid,
        name: firebaseUser.displayName || cloudProfile?.name || storedUser?.name || firebaseUser.email?.split('@')[0] || 'User',
        email: firebaseUser.email || cloudProfile?.email || storedUser?.email || '',
        avatar: firebaseUser.photoURL || cloudProfile?.avatar || storedUser?.avatar || '',
        preferences: {
          theme: 'light',
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          weekStart: 'monday',
          language: 'en',
          notificationsEnabled: true,
          reminderSound: true,
          ...storedUser?.preferences,
          ...cloudProfile?.preferences,
        },
        createdAt,
        updatedAt: now,
        onboardingCompleted: cloudProfile?.onboardingCompleted ?? storedUser?.onboardingCompleted ?? false,
      };

      void setDoc(profileRef, user, { merge: true }).catch(() => undefined);
      await db.users.put(user);
      setNotificationsEnabled(user.preferences.notificationsEnabled);
      set({ user, isAuthenticated: true, isLoading: false });
      get().calculateUserProfile();
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to load user',
        isLoading: false
      });
      console.error('Error loading user:', error);
    }
  },

  createUser: async (userData: UserFormData, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const credential = await createUserWithEmailAndPassword(firebaseAuth, userData.email, password);
      await updateProfile(credential.user, { displayName: userData.name });
      await sendVerificationSafely(credential.user);
      get().resetAuthState();
    } catch (error) {
      const errorCode = typeof error === 'object' && error !== null && 'code' in error
        ? String(error.code)
        : '';
      set({
        error: errorCode === 'auth/email-already-in-use'
          ? 'An account already exists with this email. Switch to Sign in; if it is unverified, we will send a fresh verification link.'
          : error instanceof Error ? error.message : 'Failed to create account',
        isLoading: false
      });
      console.error('Error creating Firebase account:', error);
      throw error;
    }
  },

  signIn: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const credential = await signInWithEmailAndPassword(firebaseAuth, email, password);
      await reload(credential.user).catch(() => undefined);
      if (!credential.user.emailVerified) {
        try {
          await sendVerificationSafely(credential.user);
          throw new Error('Email not verified yet. We sent a fresh link — check your Inbox and Spam/Junk folder.');
        } catch (verifyErr: unknown) {
          const vCode = typeof verifyErr === 'object' && verifyErr !== null && 'code' in verifyErr ? String(verifyErr.code) : '';
          if (vCode === 'auth/too-many-requests') {
            throw new Error('A verification email was already sent recently. Please check your Inbox and Spam/Junk folder.');
          }
          throw verifyErr;
        }
      }
      await get().loadUser();
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to sign in',
        isLoading: false
      });
      throw error;
    }
  },

  resetAuthState: () => {
    set({ user: null, userProfile: null, isAuthenticated: false, isLoading: false });
  },

  // Update user data
  updateUser: async (userData: Partial<UserFormData>) => {
    set({ isLoading: true, error: null });
    try {
      const currentUser = get().user;
      if (!currentUser) {
        throw new Error('No user logged in');
      }

      const updatedUser: User = {
        ...currentUser,
        ...userData,
        preferences: {
          ...currentUser.preferences,
          ...userData.preferences,
        },
        updatedAt: new Date()
      };

      if (userData.name && firebaseAuth.currentUser) {
        await updateProfile(firebaseAuth.currentUser, { displayName: userData.name });
      }
      await setDoc(doc(firestore, 'users', currentUser.id), updatedUser, { merge: true });
      await db.users.put(updatedUser);

      set({ 
        user: updatedUser,
        isLoading: false 
      });
      get().calculateUserProfile();
    } catch (error) {
      set({
        error: 'Failed to update user',
        isLoading: false
      });
      console.error('Error updating user:', error);
      throw error;
    }
  },

  // Update user preferences
  updateUserPreferences: async (preferences: Partial<UserPreferences>) => {
    set({ isLoading: true, error: null });
    try {
      const currentUser = get().user;
      if (!currentUser) {
        throw new Error('No user logged in');
      }

      const updatedPreferences: UserPreferences = {
        ...currentUser.preferences,
        ...preferences,
        theme: preferences.theme || currentUser.preferences.theme // Ensure theme is always set
      };

      const updatedUser: User = {
        ...currentUser,
        preferences: updatedPreferences,
        updatedAt: new Date()
      };

      await setDoc(doc(firestore, 'users', currentUser.id), updatedUser, { merge: true });
      await db.users.put(updatedUser);
      if (typeof preferences.notificationsEnabled === 'boolean') {
        setNotificationsEnabled(preferences.notificationsEnabled);
      }

      set({ 
        user: updatedUser,
        isLoading: false 
      });
    } catch (error) {
      set({
        error: 'Failed to update preferences',
        isLoading: false
      });
      console.error('Error updating preferences:', error);
      throw error;
    }
  },

  // Delete user account
  deleteUser: async () => {
    set({ isLoading: true, error: null });
    try {
      const currentUser = get().user;
      if (!currentUser) {
        throw new Error('No user logged in');
      }

      // Delete user from database
      await db.users.delete(currentUser.id);

      // Clear all user data (habits, logs, etc.)
      await db.transaction('rw', db.habits, db.habitLogs, db.aiInsights, async () => {
        await db.habits.clear();
        await db.habitLogs.clear();
        await db.aiInsights.clear();
      });

      // Clear localStorage
      localStorage.remove('habitify_user_preferences');
      localStorage.remove('habitify_onboarding_completed');

      set({ 
        user: null, 
        userProfile: null,
        isAuthenticated: false,
        isLoading: false 
      });
    } catch (error) {
      set({
        error: 'Failed to delete user',
        isLoading: false
      });
      console.error('Error deleting user:', error);
      throw error;
    }
  },

  // Logout user
  logout: async () => {
    set({ isLoading: true, error: null });
    try {
      await signOut(firebaseAuth);
      get().resetAuthState();
    } catch (error) {
      set({
        error: 'Failed to logout',
        isLoading: false
      });
      console.error('Error logging out:', error);
      throw error;
    }
  },

  // Calculate user profile statistics
  calculateUserProfile: () => {
    const user = get().user;
    if (!user) return;

    // This would typically integrate with habit store data
    // For now, we'll create a basic profile
    const userProfile: UserProfile = {
      ...user,
      totalHabits: 0,
      completedHabits: 0,
      currentStreak: 0,
      bestStreak: 0,
      level: 1,
      experiencePoints: 0,
      achievements: []
    };

    set({ userProfile });
  },

  // Clear error state
  clearError: () => {
    set({ error: null });
  }
}));
