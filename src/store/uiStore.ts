/**
 * UI Store
 * State management for UI-related state using Zustand
 */

import { create } from 'zustand';
import type { Theme } from '../types/user';
import type { BackdropId, BackdropMode } from '../lib/backdrops';

const BACKDROP_STORAGE_KEY = 'habitify_backdrop_id';
const BACKDROP_MODE_STORAGE_KEY = 'habitify_backdrop_mode';
const CUSTOM_BACKDROP_STORAGE_KEY = 'habitify_custom_backdrop_url';
const CUSTOM_VIDEO_STORAGE_KEY = 'habitify_custom_video_url';

const readStoredBackdrop = (): BackdropId => {
  if (typeof window === 'undefined') return 'aurora';
  const stored = window.localStorage.getItem(BACKDROP_STORAGE_KEY) as BackdropId | null;
  return stored || 'aurora';
};

const readStoredBackdropMode = (): BackdropMode => {
  if (typeof window === 'undefined') return 'animated';
  const stored = window.localStorage.getItem(BACKDROP_MODE_STORAGE_KEY) as BackdropMode | null;
  return stored || 'animated';
};

const readStoredCustomUrl = (): string => {
  if (typeof window === 'undefined') return '';
  return window.localStorage.getItem(CUSTOM_BACKDROP_STORAGE_KEY) || '';
};

const readStoredCustomVideoUrl = (): string => {
  if (typeof window === 'undefined') return '';
  return window.localStorage.getItem(CUSTOM_VIDEO_STORAGE_KEY) || '';
};

export interface UIState {
  // Theme & Backdrop
  theme: Theme;
  backdrop: BackdropId;
  backdropMode: BackdropMode;
  customBackdropUrl: string;
  customVideoUrl: string;

  // Focus Timer launch state
  focusTargetHabitId: string | null;
  focusAutoStart: boolean;
  
  // Sidebar
  sidebarOpen: boolean;
  
  // Modals
  activeModal: string | null;
  modalData: any;
  
  // Notifications
  notifications: Array<{
    id: string;
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
    duration?: number;
  }>;
  
  // Loading states
  globalLoading: boolean;
  
  // Current page/route
  currentPage: string;
  
  // Actions
  setTheme: (theme: Theme) => void;
  setBackdrop: (backdrop: BackdropId) => void;
  setBackdropMode: (mode: BackdropMode) => void;
  setCustomBackdropUrl: (url: string) => void;
  setCustomVideoUrl: (url: string) => void;
  startHabitFocus: (habitId: string) => void;
  clearFocusAutoStart: () => void;
  toggleSidebar: () => void;
  openModal: (modalName: string, data?: any) => void;
  closeModal: () => void;
  addNotification: (message: string, type: 'success' | 'error' | 'warning' | 'info', duration?: number) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
  setGlobalLoading: (loading: boolean) => void;
  setCurrentPage: (page: string) => void;
}

export const useUIStore = create<UIState>((set, get) => ({
  // Initial state
  theme: 'light',
  backdrop: readStoredBackdrop(),
  backdropMode: readStoredBackdropMode(),
  customBackdropUrl: readStoredCustomUrl(),
  customVideoUrl: readStoredCustomVideoUrl(),
  focusTargetHabitId: null,
  focusAutoStart: false,
  sidebarOpen: typeof window !== 'undefined' && window.innerWidth >= 1024,
  activeModal: null,
  modalData: null,
  notifications: [],
  globalLoading: false,
  currentPage: 'dashboard',

  // Set theme
  setTheme: (theme: Theme) => {
    // Apply theme to document
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    
    set({ theme });
  },

  setBackdrop: (backdrop: BackdropId) => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(BACKDROP_STORAGE_KEY, backdrop);
    }
    set({ backdrop });
  },

  setBackdropMode: (backdropMode: BackdropMode) => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(BACKDROP_MODE_STORAGE_KEY, backdropMode);
    }
    set({ backdropMode });
  },

  setCustomBackdropUrl: (url: string) => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(CUSTOM_BACKDROP_STORAGE_KEY, url);
    }
    set({ customBackdropUrl: url, backdrop: url.trim() ? 'custom' : get().backdrop });
  },

  setCustomVideoUrl: (url: string) => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(CUSTOM_VIDEO_STORAGE_KEY, url);
    }
    set({ customVideoUrl: url, backdropMode: url.trim() ? 'video' : get().backdropMode });
  },

  startHabitFocus: (habitId: string) => {
    set({ focusTargetHabitId: habitId, focusAutoStart: true });
  },

  clearFocusAutoStart: () => {
    set({ focusAutoStart: false });
  },

  // Toggle sidebar
  toggleSidebar: () => {
    set(state => ({ sidebarOpen: !state.sidebarOpen }));
  },

  // Open modal
  openModal: (modalName: string, data?: any) => {
    set({ 
      activeModal: modalName,
      modalData: data
    });
  },

  // Close modal
  closeModal: () => {
    set({ 
      activeModal: null,
      modalData: null
    });
  },

  // Add notification
  addNotification: (message: string, type: 'success' | 'error' | 'warning' | 'info', duration: number = 3000) => {
    const id = Date.now().toString();
    const notification = {
      id,
      message,
      type,
      duration
    };

    set(state => ({
      notifications: [...state.notifications, notification]
    }));

    // Auto-remove notification after duration
    if (duration > 0) {
      setTimeout(() => {
        get().removeNotification(id);
      }, duration);
    }
  },

  // Remove notification
  removeNotification: (id: string) => {
    set(state => ({
      notifications: state.notifications.filter(n => n.id !== id)
    }));
  },

  // Clear all notifications
  clearNotifications: () => {
    set({ notifications: [] });
  },

  // Set global loading state
  setGlobalLoading: (loading: boolean) => {
    set({ globalLoading: loading });
  },

  // Set current page
  setCurrentPage: (page: string) => {
    set({ currentPage: page });
  }
}));

// Initialize theme on store creation
if (typeof window !== 'undefined') {
  const theme = useUIStore.getState().theme;
  if (theme === 'dark') {
    document.documentElement.classList.add('dark');
  }
}
