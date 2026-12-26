/**
 * AI-specific type definitions
 * Additional types used specifically for AI functionality
 */

import type { 
  AISuggestion, 
  PatternAnalysis, 
  MotivationMessage, 
  OptimizationTip, 
  GoalAnalysis,
  AIChatMessage,
  AIResponse,
  AIPromptContext
} from '../../types/ai';

// Re-export types for convenience
export type {
  AISuggestion,
  PatternAnalysis,
  MotivationMessage,
  OptimizationTip,
  GoalAnalysis,
  AIChatMessage,
  AIResponse,
  AIPromptContext
};

/**
 * AI Service Configuration
 */
export interface AIServiceConfig {
  apiKey: string;
  model?: 'gpt-3.5-turbo' | 'gpt-4' | 'gpt-4-turbo';
  temperature?: number;
  maxTokens?: number;
  enableCache?: boolean;
}

/**
 * AI Request/Response Types
 */
export interface AIRequest {
  type: 'suggestion' | 'analysis' | 'motivation' | 'optimization' | 'goal' | 'chat';
  context: AIPromptContext;
  data?: any;
}

export interface AIErrorResponse {
  error: string;
  type: 'api_error' | 'rate_limit' | 'invalid_request' | 'timeout';
  retryable: boolean;
}

/**
 * Caching Types
 */
export interface AICacheEntry {
  key: string;
  response: any;
  timestamp: Date;
  ttl: number;
}

/**
 * Rate Limiting Types
 */
export interface RateLimitInfo {
  remaining: number;
  reset: Date;
  limit: number;
}

/**
 * AI Feature Flags
 */
export interface AIFeatureFlags {
  habitSuggestions: boolean;
  patternAnalysis: boolean;
  motivation: boolean;
  optimization: boolean;
  goalAnalysis: boolean;
  chat: boolean;
}
