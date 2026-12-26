/**
 * AI type definitions
 * Defines the structure and interfaces for AI-powered features
 */

export type InsightType = 'suggestion' | 'insight' | 'motivation' | 'warning' | 'optimization';

export interface AIInsight {
  id: string;
  type: InsightType;
  content: string;
  habitIds: string[];
  categoryId?: string;
  createdAt: Date;
  isRead: boolean;
  priority: 'low' | 'medium' | 'high';
  actionable: boolean;
}

export interface AISuggestion {
  habitName: string;
  description: string;
  categoryId: string;
  reason: string;
  difficulty: 'easy' | 'medium' | 'hard';
  frequency: 'daily' | 'weekly' | 'custom';
  estimatedTime?: string;
  benefits: string[];
}

export interface PatternAnalysis {
  patterns: HabitPattern[];
  overallTrend: 'improving' | 'declining' | 'stable';
  strongestCategories: string[];
  weakestCategories: string[];
  optimalTimes: string[];
  recommendations: string[];
}

export interface WeeklyInsights {
  analysis: PatternAnalysis;
  tips: OptimizationTip[];
}

export interface HabitPattern {
  habitId: string;
  habitName: string;
  pattern: 'improving' | 'declining' | 'stable' | 'inconsistent';
  bestDays: number[];
  suggestion: string;
}

export interface OptimizationTip {
  habitId: string;
  habitName: string;
  currentPerformance: number;
  potentialImprovement: number;
  suggestion: string;
  implementationSteps: string[];
  expectedImpact: string;
}

export interface MotivationMessage {
  message: string;
  tone: 'encouraging' | 'challenging' | 'celebratory' | 'sympathetic';
  context: string;
  personalizedElements: string[];
}

export interface GoalAnalysis {
  goal: string;
  feasibility: number;              // 0-100
  suggestedHabits: AISuggestion[];
  timeline: string;
  milestones: Milestone[];
  potentialObstacles: string[];
  strategies: string[];
}

export interface Milestone {
  title: string;
  description: string;
  targetDate: Date;
  habits: string[];
}

export interface AIChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  context?: {
    habitIds?: string[];
    categoryIds?: string[];
    timeRange?: string;
  };
}

export interface AIChatSession {
  id: string;
  userId: string;
  messages: AIChatMessage[];
  createdAt: Date;
  updatedAt: Date;
  context: string;
}

export interface AIPromptContext {
  userGoals: string[];
  currentHabits: string[];
  recentPerformance: number;
  weakAreas: string[];
  strongAreas: string[];
  timeContext: 'morning' | 'afternoon' | 'evening' | 'night';
  dayOfWeek: string;
}

export interface AIResponse {
  content: string;
  insights: AIInsight[];
  suggestions: AISuggestion[];
  followUpQuestions: string[];
}
