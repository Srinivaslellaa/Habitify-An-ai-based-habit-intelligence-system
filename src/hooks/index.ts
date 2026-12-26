/**
 * Custom Hooks Module Entry Point
 * Exports all custom React hooks
 */

export * from './useHabits';
export * from './useAnalytics';
export * from './useAI';

// Export overall stats as useHabitStats for components
export { useOverallHabitStats as useHabitStats } from './useHabits';
