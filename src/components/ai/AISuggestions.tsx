/**
 * AISuggestions Component
 * Displays AI-powered habit suggestions and insights
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Lightbulb, RefreshCw, X, Check } from 'lucide-react';
import { clsx } from 'clsx';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Button from '../common/Button';
import OrbitLoader from '../common/OrbitLoader';
import { useAISuggestions, useAIAvailability } from '../../hooks/useAI';
import type { AISuggestion } from '../../types/ai';

interface AISuggestionsProps {
  onAdoptSuggestion?: (suggestion: AISuggestion) => void;
}

const AISuggestions = ({ onAdoptSuggestion }: AISuggestionsProps) => {
  const { suggestions, isLoading, error, generateSuggestions } = useAISuggestions();
  const { isAvailable, isLoading: checkingAvailability } = useAIAvailability();
  const [userGoals, setUserGoals] = useState('');
  const [dismissedSuggestions, setDismissedSuggestions] = useState<Set<string>>(new Set());

  const handleGenerate = async () => {
    const goals = userGoals.split(',').map(g => g.trim()).filter(g => g.length > 0);
    await generateSuggestions(goals);
  };

  const handleDismiss = (suggestionId: string) => {
    setDismissedSuggestions(prev => new Set([...prev, suggestionId]));
  };

  const handleAdopt = (suggestion: AISuggestion) => {
    onAdoptSuggestion?.(suggestion);
    handleDismiss(suggestion.habitName);
  };

  const visibleSuggestions = suggestions.filter(s => !dismissedSuggestions.has(s.habitName));

  if (checkingAvailability) {
    return (
      <Card variant="default" padding="md">
        <div className="flex items-center justify-center py-6">
          <OrbitLoader size="sm" label="Connecting to Gemini..." />
        </div>
      </Card>
    );
  }

  if (!isAvailable) {
    return (
      <Card variant="default" padding="md">
        <div className="text-center py-6">
          <Sparkles className="w-8 h-8 mx-auto text-slate-400 mb-2" />
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
            AI Features Unavailable
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Add your Gemini API key to enable AI-powered suggestions
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card variant="default" padding="md">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-5 h-5 text-purple-500" />
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            AI Suggestions
          </h3>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleGenerate}
          isLoading={isLoading}
          disabled={!userGoals.trim()}
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Generate
        </Button>
      </div>

      {/* Goals Input */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          What are your goals? (comma-separated)
        </label>
        <input
          type="text"
          value={userGoals}
          onChange={(e) => setUserGoals(e.target.value)}
          placeholder="e.g., lose weight, read more, exercise daily"
          className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-white"
        />
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {/* Suggestions List */}
      <AnimatePresence>
        {visibleSuggestions.length === 0 && !isLoading && suggestions.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-6"
          >
            <Lightbulb className="w-8 h-8 mx-auto text-slate-400 mb-2" />
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Enter your goals and click generate to get personalized habit suggestions
            </p>
          </motion.div>
        )}

        {visibleSuggestions.length === 0 && !isLoading && suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-6"
          >
            <Check className="w-8 h-8 mx-auto text-green-500 mb-2" />
            <p className="text-sm text-slate-600 dark:text-slate-400">
              All suggestions have been reviewed. Generate more for new ideas!
            </p>
          </motion.div>
        )}

        <div className="space-y-3">
          {visibleSuggestions.map((suggestion, index) => (
            <motion.div
              key={suggestion.habitName}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ delay: index * 0.1 }}
              className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-lg border border-purple-200 dark:border-purple-800"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <h4 className="font-semibold text-slate-900 dark:text-white mb-1">
                    {suggestion.habitName}
                  </h4>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                    {suggestion.description}
                  </p>
                  <div className="flex items-center space-x-2 mb-2">
                    <Badge variant="primary" size="sm">
                      {suggestion.difficulty}
                    </Badge>
                    <Badge variant="default" size="sm">
                      {suggestion.frequency}
                    </Badge>
                    {suggestion.estimatedTime && (
                      <Badge variant="info" size="sm">
                        {suggestion.estimatedTime}
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                    💡 {suggestion.reason}
                  </p>
                </div>
                <button
                  onClick={() => handleDismiss(suggestion.habitName)}
                  className="ml-2 p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition-colors"
                >
                  <X className="w-4 h-4 text-slate-400" />
                </button>
              </div>

              {suggestion.benefits && suggestion.benefits.length > 0 && (
                <div className="mt-2 pt-2 border-t border-purple-200 dark:border-purple-800">
                  <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Benefits:
                  </p>
                  <ul className="text-xs text-slate-600 dark:text-slate-400 list-disc list-inside">
                    {suggestion.benefits.map((benefit, idx) => (
                      <li key={idx}>{benefit}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-3 flex justify-end">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleAdopt(suggestion)}
                >
                  Adopt This Habit
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      </AnimatePresence>
    </Card>
  );
};

export default AISuggestions;
