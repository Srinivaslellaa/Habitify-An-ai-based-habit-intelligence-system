/**
 * Custom Hooks for AI Features
 * Reusable hooks for AI-powered functionality
 */

import { useState, useCallback, useEffect } from 'react';
import { AIService, getAIQuotaPauseUntil } from '../lib/ai';
import { useHabitStore } from '../store';
import { useUserStore } from '../store';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { firestore } from '../lib/firebase';
import type {
  AISuggestion,
  PatternAnalysis,
  MotivationMessage,
  OptimizationTip,
  GoalAnalysis,
  AIChatMessage,
  AIPromptContext,
  WeeklyInsights,
} from '../types/ai';

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const toDate = (value: any): Date | null => {
  const date = value && typeof value.toDate === 'function'
    ? value.toDate()
    : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export function useWeeklyInsights() {
  const { habits, habitLogs } = useHabitStore();
  const { user } = useUserStore();
  const userId = user?.id;
  const [analysis, setAnalysis] = useState<PatternAnalysis | null>(null);
  const [tips, setTips] = useState<OptimizationTip[]>([]);
  const [generatedAt, setGeneratedAt] = useState<Date | null>(null);
  const [nextRefreshAt, setNextRefreshAt] = useState<Date | null>(null);
  const [isChecking, setIsChecking] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());
  const [quotaPauseUntil, setQuotaPauseUntil] = useState<number | null>(() => getAIQuotaPauseUntil() || null);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setNow(new Date());
      setQuotaPauseUntil(getAIQuotaPauseUntil() || null);
    }, 60_000);
    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    let active = true;
    const loadCachedInsights = async () => {
      setIsChecking(true);
      setError(null);
      setAnalysis(null);
      setTips([]);
      setGeneratedAt(null);
      setNextRefreshAt(null);

      if (!userId) {
        if (active) setIsChecking(false);
        return;
      }

      try {
        const insightRef = doc(firestore, 'users', userId, 'aiInsights', 'weekly');
        const snapshot = await getDoc(insightRef);
        if (active && snapshot.exists()) {
          const data = snapshot.data();
          const savedAt = toDate(data.generatedAt);
          if (savedAt && data.analysis) {
            setAnalysis(data.analysis as PatternAnalysis);
            setTips(Array.isArray(data.tips) ? data.tips as OptimizationTip[] : []);
            setGeneratedAt(savedAt);
            setNextRefreshAt(new Date(savedAt.getTime() + WEEK_MS));
          }
        }
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Could not load saved insights.');
      } finally {
        if (active) setIsChecking(false);
      }
    };

    void loadCachedInsights();
    return () => { active = false; };
  }, [userId]);

  const weeklyBlocked = Boolean(nextRefreshAt && now.getTime() < nextRefreshAt.getTime());
  const quotaBlocked = Boolean(quotaPauseUntil && now.getTime() < quotaPauseUntil);
  const refreshAvailableAt = [
    weeklyBlocked ? nextRefreshAt?.getTime() || 0 : 0,
    quotaBlocked ? quotaPauseUntil || 0 : 0,
  ].reduce((latest, timestamp) => Math.max(latest, timestamp), 0);
  const canRefresh = refreshAvailableAt === 0;
  const availabilityMessage = quotaBlocked
    ? `AI insights are paused until ${new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' }).format(new Date(quotaPauseUntil!))} IST. ${generatedAt ? 'Your saved report remains available.' : 'You can generate insights after that time.'}`
    : weeklyBlocked
      ? `Your weekly report is up to date. Refresh becomes available ${nextRefreshAt?.toLocaleDateString('en-IN')}.`
      : null;

  const refreshInsights = async () => {
    if (isLoading || isChecking) return;
    if (!userId) {
      setError('Sign in to save your weekly insights.');
      return;
    }
    if (!canRefresh && nextRefreshAt) {
      return;
    }
    if (!canRefresh) {
      return;
    }
    if (habits.length === 0 || habitLogs.length === 0) {
      setError('Track some habits first, then generate your weekly insights.');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const result: WeeklyInsights = await AIService.generateWeeklyInsights(habitLogs, habits);
      const createdAt = new Date();
      await setDoc(doc(firestore, 'users', userId, 'aiInsights', 'weekly'), {
        analysis: result.analysis,
        tips: result.tips,
        generatedAt: createdAt,
      });
      setAnalysis(result.analysis);
      setTips(result.tips);
      setGeneratedAt(createdAt);
      setNextRefreshAt(new Date(createdAt.getTime() + WEEK_MS));
    } catch (refreshError) {
      const pauseUntil = getAIQuotaPauseUntil();
      if (pauseUntil > Date.now()) {
        setQuotaPauseUntil(pauseUntil);
        setError(null);
      } else {
        setError(refreshError instanceof Error ? refreshError.message : 'Could not refresh weekly insights.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return {
    analysis,
    tips,
    generatedAt,
    nextRefreshAt,
    refreshAvailableAt: refreshAvailableAt ? new Date(refreshAvailableAt) : null,
    availabilityMessage,
    isChecking,
    isLoading,
    canRefresh,
    error,
    refreshInsights,
  };
}

/**
 * Hook for AI-powered habit suggestions
 */
export function useAISuggestions() {
  const [suggestions, setSuggestions] = useState<AISuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { habits } = useHabitStore();
  const { user } = useUserStore();

  const generateSuggestions = useCallback(async (userGoals: string[] = []) => {
    setIsLoading(true);
    setError(null);

    try {
      const context: AIPromptContext = {
        userGoals,
        currentHabits: habits.map(h => h.name),
        recentPerformance: 70, // This would be calculated from actual data
        weakAreas: [],
        strongAreas: [],
        timeContext: new Date().getHours() < 12 ? 'morning' :
                     new Date().getHours() < 18 ? 'afternoon' : 'evening',
        dayOfWeek: new Date().toLocaleDateString('en-US', { weekday: 'long' })
      };

      let result: any[] = [];
      try {
        result = await AIService.generateHabitSuggestions(userGoals, habits.map(h => h.name), context);
      } catch (innerErr) {
        console.error('AIService.generateHabitSuggestions error:', innerErr);
        setError(innerErr instanceof Error ? innerErr.message : 'AI service unavailable. Try again later.');
      }

      if (Array.isArray(result)) setSuggestions(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate suggestions');
      console.error('Error generating AI suggestions:', err);
    } finally {
      setIsLoading(false);
    }
  }, [habits]);

  return {
    suggestions,
    isLoading,
    error,
    generateSuggestions
  };
}

/**
 * Hook to check AI provider availability and feature flag
 */
export function useAIAvailability() {
  const [status, setStatus] = useState<'checking' | 'available' | 'unreachable' | 'not-configured'>('checking');

  useEffect(() => {
    let active = true;
    let isAvailable = false;
    const checkAvailability = async () => {
      try {
        const proxyBase = import.meta.env.DEV
          ? ''
          : (import.meta.env.VITE_GEMINI_PROXY_URL || '').replace(/\/$/, '');
        const response = await fetch(`${proxyBase}/api/gemini/health`, { cache: 'no-store' });
        if (!response.ok) {
          isAvailable = false;
          if (active) setStatus('unreachable');
          return;
        }
        const data = await response.json();
        isAvailable = data.configured === true;
        if (active) setStatus(isAvailable ? 'available' : 'not-configured');
      } catch {
        isAvailable = false;
        if (active) setStatus('unreachable');
      }
    };
    void checkAvailability();
    const intervalId = window.setInterval(() => {
      if (!isAvailable) void checkAvailability();
    }, 5000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, []);

  return {
    isAvailable: status === 'available',
    isLoading: status === 'checking',
    status,
  };
}

/**
 * Hook for AI pattern analysis
 */
export function usePatternAnalysis() {
  const [analysis, setAnalysis] = useState<PatternAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { habits, habitLogs } = useHabitStore();

  const analyzePatterns = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      if (habits.length === 0 || habitLogs.length === 0) {
        setAnalysis(null);
        setError('Complete a few habits first so Gemini has activity to analyze.');
        return;
      }

      const result = await AIService.analyzeHabitPatterns(habitLogs, habits);
      setAnalysis(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze patterns');
      console.error('Error analyzing patterns:', err);
    } finally {
      setIsLoading(false);
    }
  }, [habits, habitLogs]);

  return {
    analysis,
    isLoading,
    error,
    analyzePatterns
  };
}

/**
 * Hook for AI motivational messages
 */
export function useMotivation() {
  const [message, setMessage] = useState<MotivationMessage | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const { habits, habitLogs } = useHabitStore();

  const generateMotivation = useCallback(async () => {
    setIsLoading(true);

    try {
      const context: AIPromptContext = {
        userGoals: [],
        currentHabits: habits.map(h => h.name),
        recentPerformance: 70,
        weakAreas: [],
        strongAreas: [],
        timeContext: new Date().getHours() < 12 ? 'morning' :
                     new Date().getHours() < 18 ? 'afternoon' : 'evening',
        dayOfWeek: new Date().toLocaleDateString('en-US', { weekday: 'long' })
      };

      const userProgress = {
        completionRate: 70,
        currentStreak: 5
      };

      try {
        const result = await AIService.generateMotivation(userProgress, context);
        setMessage(result);
      } catch (innerErr) {
        console.error('AIService.generateMotivation error:', innerErr);
        setMessage({
          message: 'Every small step counts. Keep going!',
          tone: 'encouraging',
          context: 'general',
          personalizedElements: []
        });
      }
    } catch (err) {
      console.error('Error generating motivation:', err);
    } finally {
      setIsLoading(false);
    }
  }, [habits]);

  return {
    message,
    isLoading,
    generateMotivation
  };
}

/**
 * Hook for AI optimization tips
 */
export function useOptimizationTips() {
  const [tips, setTips] = useState<OptimizationTip[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { habits, habitLogs } = useHabitStore();

  const generateTips = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      if (habits.length === 0 || habitLogs.length === 0) {
        setTips([]);
        setError('Complete a few habits first so Gemini can suggest improvements.');
        return;
      }

      const result = await AIService.provideOptimizationTips(habits, habitLogs);
      setTips(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate optimization tips');
      console.error('Error generating optimization tips:', err);
    } finally {
      setIsLoading(false);
    }
  }, [habits, habitLogs]);

  return {
    tips,
    isLoading,
    error,
    generateTips
  };
}

/**
 * Hook for AI goal analysis
 */
export function useGoalAnalysis() {
  const [analysis, setAnalysis] = useState<GoalAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { habits } = useHabitStore();

  const analyzeGoals = useCallback(async (goals: string[]) => {
    setIsLoading(true);
    setError(null);

    try {
      let result: any = null;
      try {
        result = await AIService.analyzeGoals(goals, habits.map(h => h.name));
      } catch (innerErr) {
        console.error('AIService.analyzeGoals error:', innerErr);
        setError(innerErr instanceof Error ? innerErr.message : 'AI service unavailable. Try again later.');
      }

      if (result) setAnalysis(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze goals');
      console.error('Error analyzing goals:', err);
    } finally {
      setIsLoading(false);
    }
  }, [habits]);

  return {
    analysis,
    isLoading,
    error,
    analyzeGoals
  };
}

/**
 * Hook for AI chat interface
 */
export function useAIChat() {
  const [messages, setMessages] = useState<AIChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { habits } = useHabitStore();
  const { user } = useUserStore();

  const sendMessage = useCallback(async (content: string) => {
    const userMessage: AIChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    try {
      const context: AIPromptContext = {
        userGoals: [],
        currentHabits: habits.map(h => h.name),
        recentPerformance: 70,
        weakAreas: [],
        strongAreas: [],
        timeContext: new Date().getHours() < 12 ? 'morning' :
                     new Date().getHours() < 18 ? 'afternoon' : 'evening',
        dayOfWeek: new Date().toLocaleDateString('en-US', { weekday: 'long' })
      };

      const response = await AIService.chatResponse([...messages, userMessage], context);
      const assistantContent = response?.content || response?.message || response?.raw || response?.text || null;

      const assistantMessage: AIChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: assistantContent || 'I apologize, but I\'m having trouble connecting right now. Please try again later.',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get AI response');
      console.error('Error in AI chat:', err);
    } finally {
      setIsLoading(false);
    }
  }, [messages, habits]);

  const clearChat = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearChat
  };
}
