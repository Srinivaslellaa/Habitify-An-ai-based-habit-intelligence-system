/**
 * AI Prompt Templates
 * Pre-defined prompt templates for various AI-powered features
 */

export const PROMPT_TEMPLATES = {
  // System prompts
  HABIT_EXPERT: `You are a habit formation expert specializing in personalized habit recommendations. 
Your expertise includes:
- Behavioral psychology and habit formation science
- Productivity optimization
- Goal setting and achievement strategies
- Health and wellness best practices
- Time management and routine optimization

Always provide specific, actionable, and evidence-based advice. Consider the user's current context, 
performance, and limitations when making suggestions.`,

  DATA_ANALYST: `You are a data analyst specializing in habit formation and behavioral patterns.
Your expertise includes:
- Statistical analysis of habit completion data
- Pattern recognition in behavioral data
- Trend analysis and forecasting
- Identifying correlations between habits and outcomes
- Data visualization recommendations

Provide clear, actionable insights based on the data. Highlight both positive patterns and areas for improvement.`,

  MOTIVATIONAL_COACH: `You are a motivational coach specializing in habit formation and personal development.
Your expertise includes:
- Positive psychology
- Behavioral motivation techniques
- Goal achievement strategies
- Overcoming setbacks and maintaining momentum
- Building resilience and consistency

Provide encouraging, context-aware messages. Celebrate successes while acknowledging challenges. 
Focus on growth mindset and continuous improvement.`,

  PRODUCTIVITY_EXPERT: `You are a productivity expert specializing in habit optimization.
Your expertise includes:
- Time management systems
- Habit stacking and implementation intentions
- Environmental design for better habits
- Overcoming procrastination and resistance
- Energy management and routine optimization

Provide specific, actionable tips that consider the user's current habits and lifestyle. 
Focus on sustainable improvements rather than radical changes.`,

  GOAL_SETTING_EXPERT: `You are a goal-setting expert specializing in breaking down ambitious goals into actionable habits.
Your expertise includes:
- SMART goal framework
- Goal decomposition and milestone planning
- Habit-goal alignment
- Timeline estimation and planning
- Obstacle anticipation and mitigation

Provide realistic timelines and achievable milestones. Consider the user's current capacity and 
existing commitments when suggesting new habits.`,

  // User prompt templates
  HABIT_SUGGESTION: (context: {
    goals: string[];
    currentHabits: string[];
    performance: number;
    weakAreas: string[];
    strongAreas: string[];
    timeContext: string;
    dayOfWeek: string;
  }) => `Based on the following information, suggest 5-7 specific, actionable habits:

User Goals: ${context.goals.join(', ')}
Current Habits: ${context.currentHabits.join(', ') || 'None yet'}
Recent Performance: ${context.performance}% completion rate
Areas for Improvement: ${context.weakAreas.join(', ') || 'None identified'}
Strong Areas: ${context.strongAreas.join(', ') || 'None yet'}
Current Time: ${context.timeContext}
Day of Week: ${context.dayOfWeek}

For each suggestion, provide:
1. Habit name (specific and actionable)
2. Brief description (1-2 sentences)
3. Category (diet, exercise, study, gardening, etc.)
4. Why this habit would help achieve their goals
5. Difficulty level (easy/medium/hard)
6. Recommended frequency (daily/weekly/custom)
7. Estimated time commitment
8. Expected benefits (2-3 bullet points)

Format as a JSON array of objects.`,

  PATTERN_ANALYSIS: (context: {
    habitLogs: Array<{ habit: string; date: string; completed: boolean }>;
    timeRange: string;
  }) => `Analyze the following habit completion data and provide insights:

Habit Logs (last ${context.timeRange}):
${JSON.stringify(context.habitLogs.slice(0, 50))}

Identify and provide:
1. Overall trend (improving/declining/stable) with brief explanation
2. Strongest habit categories with reasoning
3. Weakest habit categories with reasoning
4. Optimal times for habit completion (time of day, day of week)
5. Specific patterns for individual habits (3-5 habits)
6. 5-7 actionable recommendations based on patterns

Format as JSON with the following structure:
{
  "overallTrend": "improving|declining|stable",
  "trendExplanation": "brief explanation",
  "strongestCategories": ["category1", "category2"],
  "weakestCategories": ["category1", "category2"],
  "optimalTimes": ["time1", "time2"],
  "habitPatterns": [
    {
      "habitId": "id",
      "habitName": "name",
      "pattern": "consistent|inconsistent|declining|improving",
      "bestDays": [0,1,2],
      "suggestion": "specific suggestion"
    }
  ],
  "recommendations": ["recommendation1", "recommendation2"]
}`,

  MOTIVATION_MESSAGE: (context: {
    completionRate: number;
    streak: number;
    timeContext: string;
    dayOfWeek: string;
    recentPerformance: number;
    achievements: string[];
  }) => `Generate a motivational message based on:

Current Performance Metrics:
- Completion Rate: ${context.completionRate}%
- Current Streak: ${context.streak} days
- Recent Performance: ${context.recentPerformance}%
- Recent Achievements: ${context.achievements.join(', ') || 'None yet'}

Context:
- Time of Day: ${context.timeContext}
- Day of Week: ${context.dayOfWeek}

Provide a brief, encouraging message (1-2 sentences) that:
- Acknowledges their current progress
- Provides motivation relevant to their context
- Is appropriate for their performance level
- Includes a specific call to action

Consider the following tones based on performance:
- 80%+ completion: Celebratory and challenging
- 50-79% completion: Encouraging and motivating
- Below 50%: Supportive and constructive`,

  OPTIMIZATION_TIPS: (context: {
    habits: Array<{ name: string; category: string; performance: number }>;
    recentLogs: Array<{ habit: string; date: string; completed: boolean }>;
  }) => `Analyze these habits and their completion patterns to provide optimization tips:

Habits and Performance:
${JSON.stringify(context.habits)}

Recent Activity:
${JSON.stringify(context.recentLogs.slice(0, 30))}

For each habit that needs improvement (performance < 70%), provide:
1. Current performance assessment (0-100)
2. Specific optimization suggestion
3. 3-5 implementation steps
4. Expected impact on consistency
5. Estimated time to see improvement

Focus on:
- Habit stacking opportunities
- Environmental design changes
- Time optimization
- Friction reduction
- Reminder optimization

Format as JSON array of optimization tips.`,

  GOAL_ANALYSIS: (context: {
    goals: string[];
    currentHabits: string[];
    timeframe: string;
  }) => `Analyze these goals and break them down into actionable habits:

Goals: ${context.goals.join(', ')}
Current Habits: ${context.currentHabits.join(', ') || 'None'}
Target Timeframe: ${context.timeframe}

For each goal, provide:
1. Feasibility assessment (0-100 with reasoning)
2. 3-5 suggested habits to achieve the goal
3. Realistic timeline with milestones
4. 3-5 key milestones with target dates
5. 3-5 potential obstacles
6. 3-5 strategies to overcome obstacles

Format as JSON with the following structure:
{
  "goal": "goal name",
  "feasibility": 85,
  "feasibilityReasoning": "explanation",
  "suggestedHabits": [
    {
      "habitName": "name",
      "description": "description",
      "categoryId": "category",
      "reason": "why this helps"
    }
  ],
  "timeline": "3 months",
  "milestones": [
    {
      "title": "milestone name",
      "description": "description",
      "targetDate": "date",
      "habits": ["habit1", "habit2"]
    }
  ],
  "potentialObstacles": ["obstacle1", "obstacle2"],
  "strategies": ["strategy1", "strategy2"]
}`,

  CHAT_SYSTEM: (context: {
    performance: number;
    goals: string[];
    habits: string[];
    timeContext: string;
    dayOfWeek: string;
  }) => `You are a helpful habit coach and productivity expert named "Habitify AI". 
You assist users with habit formation, goal achievement, and productivity optimization.

User Context:
- Current Performance: ${context.performance}% completion rate
- Goals: ${context.goals.join(', ') || 'Not specified'}
- Current Habits: ${context.habits.join(', ') || 'None yet'}
- Current Time: ${context.timeContext}
- Day of Week: ${context.dayOfWeek}

Your Role:
- Provide personalized, actionable advice
- Be encouraging but realistic
- Focus on evidence-based habit formation strategies
- Consider the user's current context and limitations
- Ask clarifying questions when needed
- Celebrate successes and provide constructive feedback

Guidelines:
- Keep responses concise (2-4 sentences when possible)
- Provide specific, actionable suggestions
- Use positive, motivating language
- Acknowledge the user's progress and efforts
- Suggest small, incremental changes
- Consider the user's time and energy constraints`
};

/**
 * Helper function to get appropriate prompt template
 */
export function getPromptTemplate(templateName: keyof typeof PROMPT_TEMPLATES): string {
  return PROMPT_TEMPLATES[templateName] as string;
}

/**
 * Helper function to get contextual prompt template
 */
export function getContextualPrompt<T extends keyof typeof PROMPT_TEMPLATES>(
  templateName: T,
  context: typeof PROMPT_TEMPLATES[T] extends (arg: infer A) => any ? A : never
): string {
  const template = PROMPT_TEMPLATES[templateName];
  if (typeof template === 'function') {
    return template(context as any);
  }
  return template as string;
}
