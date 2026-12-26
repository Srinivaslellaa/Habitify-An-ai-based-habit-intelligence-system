/**
 * Application Constants
 * Central location for all application-wide constants
 */

/**
 * Application Information
 */
export const APP_CONFIG = {
  name: 'Habitify',
  version: '1.0.0',
  description: 'AI-Powered Habit Tracker',
  author: 'Your Name',
  website: 'https://habitify.com'
} as const;

/**
 * Feature Flags
 */
export const FEATURE_FLAGS = {
  enableAIFeatures: import.meta.env.VITE_ENABLE_AI_FEATURES === 'true',
  enableAnalytics: import.meta.env.VITE_ENABLE_ANALYTICS !== 'false',
  enableOfflineMode: import.meta.env.VITE_ENABLE_OFFLINE_MODE !== 'false',
  devMode: import.meta.env.VITE_DEV_MODE === 'true'
} as const;

/**
 * API Configuration
 */
export const API_CONFIG = {
  openAI: {
    apiKey: '',
    model: 'gpt-4',
    maxTokens: 1500,
    temperature: 0.7
  }
} as const;

/**
 * Date/Time Constants
 */
export const DATE_CONFIG = {
  // Week day names
  weekDays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  weekDaysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  
  // Month names
  months: [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ],
  monthsShort: [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ],
  
  // Date formats
  dateFormats: {
    full: 'EEEE, MMMM d, yyyy',
    long: 'MMMM d, yyyy',
    medium: 'MMM d, yyyy',
    short: 'MM/dd/yyyy',
    time: 'h:mm a',
    dateTime: 'MMM d, yyyy h:mm a'
  }
} as const;

/**
 * Habit Configuration
 */
export const HABIT_CONFIG = {
  // Habit difficulties
  difficulties: ['easy', 'medium', 'hard'] as const,
  
  // Habit frequencies
  frequencies: ['daily', 'weekly', 'custom'] as const,
  
  // Default habit colors
  colors: [
    '#EF4444', // Red
    '#F97316', // Orange
    '#F59E0B', // Amber
    '#EAB308', // Yellow
    '#84CC16', // Lime
    '#22C55E', // Green
    '#10B981', // Emerald
    '#14B8A6', // Teal
    '#06B6D4', // Cyan
    '#0EA5E9', // Sky
    '#3B82F6', // Blue
    '#6366F1', // Indigo
    '#8B5CF6', // Violet
    '#A855F7', // Purple
    '#D946EF', // Fuchsia
    '#EC4899', // Pink
    '#F43F5E'  // Rose
  ],
  
  // Streak milestones
  streakMilestones: [3, 7, 14, 21, 30, 60, 90, 100, 365],
  
  // XP rewards
  xpRewards: {
    dailyCompletion: 10,
    streakBonus: 5,
    categoryCompletion: 15,
    perfectWeek: 50,
    newHabit: 20
  }
} as const;

/**
 * Analytics Configuration
 */
export const ANALYTICS_CONFIG = {
  // Chart colors
  chartColors: {
    primary: '#0EA5E9',
    secondary: '#8B5CF6',
    success: '#22C55E',
    warning: '#F59E0B',
    danger: '#EF4444',
    info: '#06B6D4'
  },
  
  // Time ranges for analytics
  timeRanges: {
    week: 7,
    month: 30,
    quarter: 90,
    year: 365
  },
  
  // Productivity score thresholds
  productivityThresholds: {
    excellent: 80,
    good: 60,
    fair: 40,
    poor: 0
  }
} as const;

/**
 * UI Configuration
 */
export const UI_CONFIG = {
  // Animation durations
  animations: {
    fast: 150,
    normal: 300,
    slow: 500
  },
  
  // Breakpoints
  breakpoints: {
    mobile: 640,
    tablet: 768,
    desktop: 1024,
    wide: 1280
  },
  
  // Pagination
  pagination: {
    defaultPageSize: 10,
    pageSizeOptions: [10, 25, 50, 100]
  },
  
  // Toast notifications
  toast: {
    duration: 3000,
    position: 'top-right'
  }
} as const;

/**
 * Storage Keys
 */
export const STORAGE_KEYS = {
  // User preferences
  userPreferences: 'habitify_user_preferences',
  
  // Theme
  theme: 'habitify_theme',
  
  // Onboarding
  onboardingCompleted: 'habitify_onboarding_completed',
  
  // Last sync
  lastSync: 'habitify_last_sync',
  
  // Cache
  aiCache: 'habitify_ai_cache',
  analyticsCache: 'habitify_analytics_cache'
} as const;

/**
 * Error Messages
 */
export const ERROR_MESSAGES = {
  // Database errors
  database: {
    initFailed: 'Failed to initialize database',
    migrationFailed: 'Database migration failed',
    exportFailed: 'Failed to export data',
    importFailed: 'Failed to import data'
  },
  
  // API errors
  api: {
    geminiError: 'Failed to connect to Gemini AI service',
    rateLimit: 'API rate limit exceeded',
    invalidKey: 'Invalid API key'
  },
  
  // Validation errors
  validation: {
    required: 'This field is required',
    invalidEmail: 'Please enter a valid email address',
    minLength: 'Minimum length is {min} characters',
    maxLength: 'Maximum length is {max} characters'
  },
  
  // General errors
  general: {
    unknown: 'An unexpected error occurred',
    network: 'Network connection failed',
    timeout: 'Request timed out'
  }
} as const;

/**
 * Success Messages
 */
export const SUCCESS_MESSAGES = {
  habit: {
    created: 'Habit created successfully',
    updated: 'Habit updated successfully',
    deleted: 'Habit deleted successfully',
    completed: 'Great job! Habit completed'
  },
  category: {
    created: 'Category created successfully',
    updated: 'Category updated successfully',
    deleted: 'Category deleted successfully'
  },
  data: {
    exported: 'Data exported successfully',
    imported: 'Data imported successfully',
    synced: 'Data synced successfully'
  }
} as const;

/**
 * Local Storage Helpers
 */
export const localStorage = {
  get: <T>(key: string, defaultValue: T): T => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error(`Error reading from localStorage (${key}):`, error);
      return defaultValue;
    }
  },
  
  set: <T>(key: string, value: T): void => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error writing to localStorage (${key}):`, error);
    }
  },
  
  remove: (key: string): void => {
    try {
      window.localStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing from localStorage (${key}):`, error);
    }
  },
  
  clear: (): void => {
    try {
      window.localStorage.clear();
    } catch (error) {
      console.error('Error clearing localStorage:', error);
    }
  }
};

/**
 * Session Storage Helpers
 */
export const sessionStorage = {
  get: <T>(key: string, defaultValue: T): T => {
    try {
      const item = window.sessionStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error(`Error reading from sessionStorage (${key}):`, error);
      return defaultValue;
    }
  },
  
  set: <T>(key: string, value: T): void => {
    try {
      window.sessionStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error writing to sessionStorage (${key}):`, error);
    }
  },
  
  remove: (key: string): void => {
    try {
      window.sessionStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing from sessionStorage (${key}):`, error);
    }
  },
  
  clear: (): void => {
    try {
      window.sessionStorage.clear();
    } catch (error) {
      console.error('Error clearing sessionStorage:', error);
    }
  }
};
