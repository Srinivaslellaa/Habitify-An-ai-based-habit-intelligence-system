/**
 * Gemini client for Habitify's AI features.
 * The browser only talks to the local proxy; the API key remains server-side.
 */

const PROXY_BASE = import.meta.env.DEV
  ? ''
  : (import.meta.env.VITE_GEMINI_PROXY_URL || '').replace(/\/$/, '');
const GEMINI_API_URL = `${PROXY_BASE}/api/gemini/generate`;

import type { WeeklyInsights } from '../../types/ai';

type GeminiPart = { text?: string };
type GeminiResponse = {
  candidates?: Array<{ content?: { parts?: GeminiPart[] }; finishReason?: string }>;
  error?: { message?: string; code?: string; retryAfterMs?: number };
};

const AI_PAUSE_KEY = 'habitify_gemini_pause_until';
const RESPONSE_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const responseCache = new Map<string, { text: string; expiresAt: number }>();
const inFlightRequests = new Map<string, Promise<string>>();

const getAiPauseUntil = () => {
  if (typeof window === 'undefined') return 0;
  try {
    const pauseUntil = Number(window.localStorage.getItem(AI_PAUSE_KEY));
    if (Number.isFinite(pauseUntil) && pauseUntil > Date.now()) return pauseUntil;
    window.localStorage.removeItem(AI_PAUSE_KEY);
  } catch {
    // Storage may be unavailable; server-side 429 handling still prevents repeated retries.
  }
  return 0;
};

export const getAIQuotaPauseUntil = getAiPauseUntil;

const setAiPauseUntil = (pauseUntil: number) => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AI_PAUSE_KEY, String(pauseUntil));
  } catch {
    // Storage may be unavailable; keep this request's friendly error regardless.
  }
};

const formatPauseTime = (pauseUntil: number) =>
  new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(pauseUntil));

const asString = (value: unknown, fallback = '') =>
  typeof value === 'string' && value.trim() ? value.trim() : fallback;

const asStringArray = (value: unknown) =>
  Array.isArray(value) ? value.map(item => asString(item)).filter(Boolean) : [];

export class AIService {
  private static async generate(
    prompt: string,
    maxOutputTokens: number,
    responseMimeType?: 'application/json'
  ): Promise<string> {
    const requestBody = {
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens,
          ...(responseMimeType ? { responseMimeType } : {}),
        },
      };
    const cacheKey = JSON.stringify(requestBody);
    const cachedResponse = responseCache.get(cacheKey);
    if (cachedResponse && cachedResponse.expiresAt > Date.now()) return cachedResponse.text;
    if (cachedResponse) responseCache.delete(cacheKey);

    const pendingRequest = inFlightRequests.get(cacheKey);
    if (pendingRequest) return pendingRequest;

    const pausedUntil = getAiPauseUntil();
    if (pausedUntil > Date.now()) {
      throw new Error(`AI requests are paused because Gemini's free quota was reached. Try again after ${formatPauseTime(pausedUntil)} IST.`);
    }

    const request = (async () => {
      const response = await fetch(GEMINI_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });

      const data = (await response.json().catch(() => ({}))) as GeminiResponse;
      if (!response.ok) {
        if (data.error?.code === 'DAILY_QUOTA_EXCEEDED' || data.error?.code === 'RATE_LIMITED') {
          const fallbackDelay = data.error.code === 'DAILY_QUOTA_EXCEEDED'
            ? 24 * 60 * 60 * 1000
            : 60 * 1000;
          const retryAfterMs = Math.max(60 * 1000, data.error.retryAfterMs || fallbackDelay);
          const retryAt = Date.now() + retryAfterMs;
          setAiPauseUntil(retryAt);
          throw new Error(data.error.code === 'DAILY_QUOTA_EXCEEDED'
            ? `Gemini's daily free quota has been reached. Habitify paused AI requests until about ${formatPauseTime(retryAt)} IST.`
            : `Gemini is rate-limiting requests. Habitify paused AI requests until about ${formatPauseTime(retryAt)} IST.`);
        }
        throw new Error(data.error?.message || `Gemini API error ${response.status}`);
      }

      const content = data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || '')
        .join('')
        .trim();

      if (!content) {
        throw new Error('Gemini returned no usable response. Please try again.');
      }

      return content;
    })();

    inFlightRequests.set(cacheKey, request);
    try {
      const content = await request;
      responseCache.set(cacheKey, { text: content, expiresAt: Date.now() + RESPONSE_CACHE_TTL_MS });
      if (responseCache.size > 24) {
        const oldestKey = responseCache.keys().next().value;
        if (oldestKey) responseCache.delete(oldestKey);
      }
      return content;
    } finally {
      inFlightRequests.delete(cacheKey);
    }
  }

  private static async generateJson<T>(prompt: string, maxOutputTokens: number): Promise<T> {
    const content = await this.generate(prompt, maxOutputTokens, 'application/json');
    try {
      return JSON.parse(content) as T;
    } catch {
      throw new Error('Gemini returned an invalid structured response. Please try again.');
    }
  }

  static async generateHabitSuggestions(
    userGoals: string[],
    currentHabits: string[],
    context: any
  ): Promise<any[]> {
    const prompt = `You are a practical habit coach. Suggest 4 to 6 small, distinct habits that help the user's goals. Avoid duplicates of current habits and avoid medical, financial, or mental-health claims.

User goals: ${userGoals.join(', ') || 'Build a sustainable routine'}
Current habits: ${currentHabits.join(', ') || 'None'}
Recent completion rate: ${context.recentPerformance}%
Time context: ${context.timeContext}, ${context.dayOfWeek}

Return a JSON array only. Every object must have exactly these fields:
{
  "habitName": "specific action",
  "description": "one clear sentence",
  "categoryId": "diet|exercise|study|gardening|sleep|meditation|productivity|social|health|finance|creative|mindfulness",
  "reason": "why it supports the stated goal",
  "difficulty": "easy|medium|hard",
  "frequency": "daily|weekly|custom",
  "estimatedTime": "short time estimate",
  "benefits": ["benefit", "benefit"]
}`;

    const raw = await this.generateJson<unknown[]>(prompt, 2200);
    if (!Array.isArray(raw)) throw new Error('Gemini did not return a suggestion list.');

    return raw
      .map(item => {
        const suggestion = item as Record<string, unknown>;
        const difficulty = asString(suggestion.difficulty, 'easy').toLowerCase();
        const frequency = asString(suggestion.frequency, 'daily').toLowerCase();
        return {
          habitName: asString(suggestion.habitName || suggestion.name),
          description: asString(suggestion.description),
          categoryId: asString(suggestion.categoryId || suggestion.category, 'productivity').toLowerCase(),
          reason: asString(suggestion.reason),
          difficulty: ['easy', 'medium', 'hard'].includes(difficulty) ? difficulty : 'easy',
          frequency: ['daily', 'weekly', 'custom'].includes(frequency) ? frequency : 'daily',
          estimatedTime: asString(suggestion.estimatedTime),
          benefits: asStringArray(suggestion.benefits),
        };
      })
      .filter(suggestion => suggestion.habitName && suggestion.description && suggestion.reason);
  }

  static async analyzeHabitPatterns(habitLogs: any[], habits: any[]): Promise<any> {
    const habitSummary = habits.map(habit => ({ id: habit.id, name: habit.name, category: habit.categoryId }));
    const logSummary = habitLogs.slice(0, 120).map(log => ({
      habitId: log.habitId,
      date: typeof log.date === 'string' ? log.date : new Date(log.date).toISOString().slice(0, 10),
      completed: Boolean(log.completedAt),
    }));

    const prompt = `You are a careful habit-data analyst. Use only the provided data. If the data is limited, say so in the recommendations without inventing patterns.

Habits: ${JSON.stringify(habitSummary)}
Completion logs: ${JSON.stringify(logSummary)}

Return a JSON object only with this exact shape:
{
  "overallTrend": "improving|declining|stable",
  "strongestCategories": ["category"],
  "weakestCategories": ["category"],
  "optimalTimes": ["day or time observation"],
  "patterns": [{"habitId":"existing id","habitName":"existing name","pattern":"improving|declining|stable|inconsistent","bestDays":[0],"suggestion":"specific next step"}],
  "recommendations": ["specific recommendation"]
}`;

    const raw = await this.generateJson<Record<string, unknown>>(prompt, 2200);
    const rawTrend = asString(raw.overallTrend, 'stable').toLowerCase();
    const trend = rawTrend.includes('improv') || rawTrend.includes('positive') || rawTrend.includes('increase')
      ? 'improving'
      : rawTrend.includes('declin') || rawTrend.includes('negative') || rawTrend.includes('decrease')
        ? 'declining'
        : 'stable';
    const knownHabits = new Map(habits.map(habit => [habit.id, habit]));

    return {
      overallTrend: trend,
      strongestCategories: asStringArray(raw.strongestCategories),
      weakestCategories: asStringArray(raw.weakestCategories),
      optimalTimes: asStringArray(raw.optimalTimes),
      patterns: (Array.isArray(raw.patterns) ? raw.patterns : [])
        .map(item => {
          const pattern = item as Record<string, unknown>;
          const habit = knownHabits.get(asString(pattern.habitId));
          const status = asString(pattern.pattern, 'stable').toLowerCase();
          return {
            habitId: habit?.id || asString(pattern.habitId),
            habitName: habit?.name || asString(pattern.habitName),
            pattern: ['improving', 'declining', 'stable', 'inconsistent'].includes(status) ? status : 'stable',
            bestDays: Array.isArray(pattern.bestDays)
              ? pattern.bestDays.filter(day => Number.isInteger(day) && day >= 0 && day <= 6)
              : [],
            suggestion: asString(pattern.suggestion),
          };
        })
        .filter(pattern => pattern.habitId && pattern.habitName && pattern.suggestion),
      recommendations: asStringArray(raw.recommendations),
    };
  }

  static async generateWeeklyInsights(habitLogs: any[], habits: any[]): Promise<WeeklyInsights> {
    const habitSummary = habits.map(habit => ({ id: habit.id, name: habit.name, category: habit.categoryId }));
    const logSummary = habitLogs.slice(0, 120).map(log => ({
      habitId: log.habitId,
      date: typeof log.date === 'string' ? log.date : new Date(log.date).toISOString().slice(0, 10),
      completed: Boolean(log.completedAt),
    }));
    const prompt = `You are a careful habit coach and data analyst. Use only the supplied data. If history is short, clearly state that trends are preliminary.

Habits: ${JSON.stringify(habitSummary)}
Completion logs: ${JSON.stringify(logSummary)}

Return one JSON object only with this exact shape:
{
  "analysis": {
    "overallTrend": "improving|declining|stable",
    "strongestCategories": ["category"],
    "weakestCategories": ["category"],
    "optimalTimes": ["day or time observation"],
    "patterns": [{"habitId":"existing id","habitName":"existing name","pattern":"improving|declining|stable|inconsistent","bestDays":[0],"suggestion":"specific next step"}],
    "recommendations": ["specific recommendation"]
  },
  "tips": [{"habitId":"existing id","habitName":"existing name","currentPerformance":0,"potentialImprovement":0,"suggestion":"one focused improvement","implementationSteps":["step"],"expectedImpact":"brief expected outcome"}]
}`;

    const raw = await this.generateJson<Record<string, unknown>>(prompt, 3000);
    const rawAnalysis = (raw.analysis && typeof raw.analysis === 'object' ? raw.analysis : {}) as Record<string, unknown>;
    const rawTrend = asString(rawAnalysis.overallTrend, 'stable').toLowerCase();
    const overallTrend = rawTrend.includes('improv') || rawTrend.includes('positive') || rawTrend.includes('increase')
      ? 'improving'
      : rawTrend.includes('declin') || rawTrend.includes('negative') || rawTrend.includes('decrease')
        ? 'declining'
        : 'stable';
    const knownHabits = new Map(habits.map(habit => [habit.id, habit]));
    const analysis: WeeklyInsights['analysis'] = {
      overallTrend,
      strongestCategories: asStringArray(rawAnalysis.strongestCategories),
      weakestCategories: asStringArray(rawAnalysis.weakestCategories),
      optimalTimes: asStringArray(rawAnalysis.optimalTimes),
      recommendations: asStringArray(rawAnalysis.recommendations),
      patterns: (Array.isArray(rawAnalysis.patterns) ? rawAnalysis.patterns : [])
        .map(item => {
          const pattern = item as Record<string, unknown>;
          const habit = knownHabits.get(asString(pattern.habitId));
          const status = asString(pattern.pattern, 'stable').toLowerCase();
          return {
            habitId: habit?.id || asString(pattern.habitId),
            habitName: habit?.name || asString(pattern.habitName),
            pattern: ['improving', 'declining', 'stable', 'inconsistent'].includes(status)
              ? status as WeeklyInsights['analysis']['patterns'][number]['pattern']
              : 'stable' as const,
            bestDays: Array.isArray(pattern.bestDays)
              ? pattern.bestDays.filter(day => Number.isInteger(day) && Number(day) >= 0 && Number(day) <= 6) as number[]
              : [],
            suggestion: asString(pattern.suggestion),
          };
        })
        .filter(pattern => pattern.habitId && pattern.habitName && pattern.suggestion),
    };
    const tips = (Array.isArray(raw.tips) ? raw.tips : [])
      .map(item => {
        const tip = item as Record<string, unknown>;
        const habit = knownHabits.get(asString(tip.habitId));
        const currentPerformance = Number(tip.currentPerformance);
        const potentialImprovement = Number(tip.potentialImprovement);
        return {
          habitId: habit?.id || asString(tip.habitId),
          habitName: habit?.name || asString(tip.habitName),
          currentPerformance: Number.isFinite(currentPerformance) ? Math.max(0, Math.min(100, currentPerformance)) : 0,
          potentialImprovement: Number.isFinite(potentialImprovement) ? Math.max(0, Math.min(100, potentialImprovement)) : 0,
          suggestion: asString(tip.suggestion),
          implementationSteps: asStringArray(tip.implementationSteps),
          expectedImpact: asString(tip.expectedImpact),
        };
      })
      .filter(tip => tip.habitId && tip.habitName && tip.suggestion);

    return { analysis, tips };
  }

  static async generateMotivation(userProgress: any, context: any): Promise<any> {
    const prompt = `Write a concise, encouraging habit-coaching message in two sentences or fewer.
Completion rate: ${userProgress.completionRate}%
Current streak: ${userProgress.currentStreak} days
Time: ${context.timeContext}, ${context.dayOfWeek}`;
    const message = await this.generate(prompt, 600);
    return { message, tone: 'encouraging', context: context.timeContext, personalizedElements: [] };
  }

  static async provideOptimizationTips(habits: any[], logs: any[]): Promise<any[]> {
    const habitSummary = habits.map(habit => ({ id: habit.id, name: habit.name, category: habit.categoryId }));
    const logSummary = logs.slice(0, 120).map(log => ({ habitId: log.habitId, date: log.date, completed: Boolean(log.completedAt) }));
    const prompt = `You are a habit coach. Identify up to three concrete ways to reduce friction for the user's existing habits. Use only the supplied habit and completion data.

Habits: ${JSON.stringify(habitSummary)}
Completion logs: ${JSON.stringify(logSummary)}

Return a JSON array only. Every object must have this exact shape:
{
  "habitId": "existing habit id",
  "habitName": "existing habit name",
  "currentPerformance": 0,
  "potentialImprovement": 0,
  "suggestion": "one focused improvement",
  "implementationSteps": ["step"],
  "expectedImpact": "brief expected outcome"
}`;

    const raw = await this.generateJson<unknown[]>(prompt, 1800);
    if (!Array.isArray(raw)) throw new Error('Gemini did not return optimization tips.');
    const knownHabits = new Map(habits.map(habit => [habit.id, habit]));

    return raw
      .map(item => {
        const tip = item as Record<string, unknown>;
        const habit = knownHabits.get(asString(tip.habitId));
        const currentPerformance = Number(tip.currentPerformance);
        const potentialImprovement = Number(tip.potentialImprovement);
        return {
          habitId: habit?.id || asString(tip.habitId),
          habitName: habit?.name || asString(tip.habitName),
          currentPerformance: Number.isFinite(currentPerformance) ? Math.max(0, Math.min(100, currentPerformance)) : 0,
          potentialImprovement: Number.isFinite(potentialImprovement) ? Math.max(0, Math.min(100, potentialImprovement)) : 0,
          suggestion: asString(tip.suggestion),
          implementationSteps: asStringArray(tip.implementationSteps),
          expectedImpact: asString(tip.expectedImpact),
        };
      })
      .filter(tip => tip.habitId && tip.habitName && tip.suggestion);
  }

  static async analyzeGoals(goals: string[], currentHabits: any[]): Promise<any> {
    const prompt = `Break this goal into practical habits: ${goals.join(', ')}. Current habits: ${currentHabits.map(habit => habit.name || habit).join(', ') || 'None'}.
Return JSON only with goal, feasibility, suggestedHabits, timeline, milestones, potentialObstacles, and strategies.`;
    return this.generateJson(prompt, 1800);
  }

  static async chatResponse(messages: any[], context: any): Promise<any> {
    const history = messages.map(message => `${message.role === 'assistant' ? 'Coach' : 'User'}: ${message.content}`).join('\n');
    const prompt = `You are Habitify AI, a concise and supportive habit coach. Give actionable advice, not medical or financial advice.
Current habits: ${context.currentHabits.join(', ') || 'None'}
Completion rate: ${context.recentPerformance}%
Time: ${context.timeContext}, ${context.dayOfWeek}

Conversation:\n${history}`;
    const content = await this.generate(prompt, 1200);
    return { content, insights: [], suggestions: [], followUpQuestions: [] };
  }
}
