/**
 * AI Page
 * AI features and tools page
 */

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Brain, Sparkles, MessageSquare, Target, TrendingUp } from 'lucide-react';
import { clsx } from 'clsx';
import toast from 'react-hot-toast';
import { useHabitStore } from '../store';
import { useCategoryStore } from '../store/categoryStore';
import { useAIAvailability } from '../hooks';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import { AISuggestions, ChatInterface, InsightPanel } from '../components/ai';
import type { AISuggestion } from '../types/ai';

const AIPage = () => {
  const { addHabit } = useHabitStore();
  const { categories } = useCategoryStore();
  const { isAvailable, status: aiStatus } = useAIAvailability();
  const [showChat, setShowChat] = useState(false);
  const [activeTab, setActiveTab] = useState('suggestions');

  const tabs = [
    { id: 'suggestions', label: 'Suggestions', icon: Sparkles },
    { id: 'insights', label: 'Insights', icon: Brain },
    { id: 'chat', label: 'AI Coach', icon: MessageSquare },
  ];

  const handleAdoptSuggestion = async (suggestion: AISuggestion) => {
    const requestedCategory = suggestion.categoryId.toLowerCase();
    const category = categories.find(item =>
      item.id === suggestion.categoryId || item.name.toLowerCase().includes(requestedCategory)
    ) || categories[0];

    if (!category) {
      toast.error('Categories are still loading. Please try again.');
      return;
    }

    try {
      await addHabit({
        name: suggestion.habitName,
        description: suggestion.description,
        categoryId: category.id,
        frequency: suggestion.frequency,
        targetDays: [],
        color: category.color || '#3b82f6',
        icon: category.icon || 'Sparkles',
        difficulty: suggestion.difficulty,
      });
      toast.success(`${suggestion.habitName} added to your habits`);
    } catch {
      toast.error('Could not add this habit. Please try again.');
    }
  };

  if (!isAvailable) {
    return (
      <div className="min-h-screen w-full bg-slate-50 transition-all dark:bg-slate-900">
        <div className="container mx-auto px-4 py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl mx-auto text-center"
          >
            <div className="w-20 h-20 bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-6">
              <Brain className="w-10 h-10 text-slate-400" />
            </div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">
              AI Features Unavailable
            </h1>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              {aiStatus === 'checking'
                ? 'Checking the Gemini connection...'
                : aiStatus === 'not-configured'
                  ? 'The Gemini proxy is running, but GEMINI_API_KEY is not configured in the server environment.'
                  : 'The Gemini proxy is not reachable. Start the app and AI proxy together to enable AI features.'}
            </p>
            <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-4 text-left">
              <p className="text-sm font-medium text-slate-900 dark:text-white mb-2">
                Enable the assistant:
              </p>
              <ol className="text-sm text-slate-600 dark:text-slate-400 list-decimal list-inside space-y-1">
                <li>Set GEMINI_API_KEY in the project-root .env.local file.</li>
                <li>From the project root, run <code>npm run dev:ai</code>.</li>
                <li>This page retries the connection automatically.</li>
              </ol>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full transition-all">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center space-x-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-500 rounded-xl flex items-center justify-center">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                AI Features
              </h1>
              <p className="text-slate-600 dark:text-slate-400">
                Get personalized insights and suggestions powered by AI
              </p>
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <div className="flex space-x-2 overflow-x-auto border-b border-slate-200 dark:border-slate-700">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={clsx(
                    'flex items-center space-x-2 px-4 py-3 border-b-2 transition-all',
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span className="font-medium">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {activeTab === 'suggestions' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <AISuggestions onAdoptSuggestion={handleAdoptSuggestion} />
              </motion.div>
            )}

            {activeTab === 'insights' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <InsightPanel />
              </motion.div>
            )}

            {activeTab === 'chat' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <ChatInterface embedded isOpen />
              </motion.div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* AI Capabilities */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card variant="default" padding="md">
                <h3 className="font-semibold text-slate-900 dark:text-white mb-4">
                  AI Capabilities
                </h3>
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <Target className="w-5 h-5 text-blue-500 mt-0.5" />
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white text-sm">
                        Smart Suggestions
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        Get personalized habit recommendations
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <TrendingUp className="w-5 h-5 text-green-500 mt-0.5" />
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white text-sm">
                        Pattern Analysis
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        Understand your habit patterns
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Brain className="w-5 h-5 text-purple-500 mt-0.5" />
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white text-sm">
                        24/7 Coaching
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        Get help anytime with AI chat
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>

            {/* Quick Tips */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card variant="default" padding="md" className="bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20">
                <h3 className="font-semibold text-slate-900 dark:text-white mb-3">
                  💡 Pro Tips
                </h3>
                <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                  <li>• Be specific with your goals</li>
                  <li>• Regular tracking improves AI accuracy</li>
                  <li>• Use chat for personalized advice</li>
                  <li>• Review insights weekly</li>
                </ul>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Chat Interface */}
      <ChatInterface
        isOpen={showChat}
        onClose={() => setShowChat(false)}
      />
    </div>
  );
};

export default AIPage;
