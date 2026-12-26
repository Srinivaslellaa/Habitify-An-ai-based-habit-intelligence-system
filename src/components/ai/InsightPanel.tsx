/**
 * InsightPanel Component
 * Displays AI-generated insights and pattern analysis
 */

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Brain, TrendingUp, AlertTriangle, Lightbulb, X, RefreshCw } from 'lucide-react';
import { clsx } from 'clsx';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { useAIAvailability, useWeeklyInsights } from '../../hooks/useAI';

const InsightPanel = () => {
  const {
    analysis,
    tips,
    generatedAt,
    refreshAvailableAt,
    availabilityMessage,
    isChecking,
    isLoading,
    canRefresh,
    error,
    refreshInsights,
  } = useWeeklyInsights();
  const { isAvailable } = useAIAvailability();
  const [dismissedInsights, setDismissedInsights] = useState<Set<string>>(new Set());

  const handleDismiss = (insightId: string) => {
    setDismissedInsights(prev => new Set([...prev, insightId]));
  };

  const refreshLabel = isChecking
    ? 'Loading saved insights'
    : isLoading
      ? 'Generating weekly insights'
      : refreshAvailableAt && !canRefresh
        ? `Available ${refreshAvailableAt.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}`
        : analysis ? 'Refresh weekly insights' : 'Generate weekly insights';

  if (!isAvailable) {
    return null;
  }

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'improving':
        return TrendingUp;
      case 'declining':
        return AlertTriangle;
      case 'stable':
        return Brain;
      default:
        return Lightbulb;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'improving':
        return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30';
      case 'declining':
        return 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30';
      case 'stable':
        return 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30';
      default:
        return 'text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/30';
    }
  };

  return (
    <Card variant="default" padding="md">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Brain className="w-5 h-5 text-purple-500" />
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            AI Insights
          </h3>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => void refreshInsights()}
          isLoading={isChecking || isLoading}
          disabled={!canRefresh || !isAvailable}
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          {refreshLabel}
        </Button>
      </div>

      {generatedAt && (
        <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
          Last generated {generatedAt.toLocaleDateString('en-IN')}. Insights refresh once every 7 days.
        </p>
      )}

      {availabilityMessage && (
        <div role="status" className="mb-4 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
          {availabilityMessage}
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-900/50 dark:bg-amber-900/20 dark:text-amber-200">
          {error}
        </div>
      )}

      {/* Overall Trend */}
      {analysis && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 p-4 rounded-lg border"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Overall Trend
            </span>
            <Badge
              variant={analysis.overallTrend === 'improving' ? 'success' : analysis.overallTrend === 'declining' ? 'danger' : 'info'}
              size="sm"
            >
              {analysis.overallTrend}
            </Badge>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {analysis.recommendations[0] || 'Keep tracking your habits to see insights!'}
          </p>
        </motion.div>
      )}

      {/* Pattern Analysis */}
      {analysis?.patterns && analysis.patterns.length > 0 && (
        <div className="space-y-3 mb-4">
          <h4 className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Habit Patterns
          </h4>
          {analysis.patterns.slice(0, 3).map((pattern) => {
            const Icon = getInsightIcon(pattern.pattern);
            const colorClass = getInsightColor(pattern.pattern);
            const isDismissed = dismissedInsights.has(pattern.habitId);

            if (isDismissed) return null;

            return (
              <motion.div
                key={pattern.habitId}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-start space-x-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg"
              >
                <div className={clsx('p-2 rounded-lg', colorClass)}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-900 dark:text-white text-sm">
                    {pattern.habitName}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    {pattern.suggestion}
                  </p>
                </div>
                <button
                  onClick={() => handleDismiss(pattern.habitId)}
                  className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition-colors"
                >
                  <X className="w-3 h-3 text-slate-400" />
                </button>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Optimization Tips */}
      {tips && tips.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Optimization Tips
          </h4>
          {tips.slice(0, 2).map((tip) => {
            const isDismissed = dismissedInsights.has(tip.habitId);

            if (isDismissed) return null;

            return (
              <motion.div
                key={tip.habitId}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="p-3 bg-gradient-to-r from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20 rounded-lg border border-orange-200 dark:border-orange-800"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white text-sm">
                      {tip.habitName}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                      Current: {Math.round(tip.currentPerformance)}% → Potential: {Math.round(tip.potentialImprovement)}%
                    </p>
                  </div>
                  <button
                    onClick={() => handleDismiss(tip.habitId)}
                    className="p-1 hover:bg-orange-200 dark:hover:bg-orange-800 rounded transition-colors"
                  >
                    <X className="w-3 h-3 text-slate-400" />
                  </button>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300">
                  💡 {tip.suggestion}
                </p>
              </motion.div>
            );
          })}
        </div>
      )}

      {!analysis && !tips && !isChecking && !isLoading && (
        <div className="text-center py-6">
          <Brain className="w-8 h-8 mx-auto text-slate-400 mb-2" />
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Start tracking habits to generate this week’s insights.
          </p>
        </div>
      )}
    </Card>
  );
};

export default InsightPanel;
