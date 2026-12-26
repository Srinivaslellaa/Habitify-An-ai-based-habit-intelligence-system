/**
 * Analytics Page
 * Detailed analytics and insights page
 */

import { useMemo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, TrendingUp, Target, Download } from 'lucide-react';
import { clsx } from 'clsx';
import toast from 'react-hot-toast';
import Button from '../components/common/Button';
import Select from '../components/common/Select';
import { ProgressChart, StreakDisplay, CalendarView, ConsistencyHeatmap, CategoryBreakdown } from '../components/analytics';
import { useHabits } from '../hooks';
import { exportDatabase } from '../lib/db';
import { calculateCompletionRate, calculateProductivityScore } from '../lib/utils/analytics';

const RANGE_DAYS: Record<'week' | 'month' | 'quarter' | 'year', number> = {
  week: 7,
  month: 30,
  quarter: 90,
  year: 365,
};

const AnalyticsPage = () => {
  const { habits, habitLogs } = useHabits();
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'quarter' | 'year'>('month');
  const [selectedHabitId, setSelectedHabitId] = useState<string>('');

  useEffect(() => {
    if (!selectedHabitId && habits.length > 0) {
      setSelectedHabitId(habits[0].id);
    } else if (selectedHabitId && !habits.some(h => h.id === selectedHabitId)) {
      setSelectedHabitId(habits[0]?.id || '');
    }
  }, [habits, selectedHabitId]);

  const { completionRate, productivityScore, activeDays } = useMemo(() => {
    const days = RANGE_DAYS[timeRange];
    const endDate = new Date();
    const startDate = new Date();
    startDate.setHours(0, 0, 0, 0);
    startDate.setDate(startDate.getDate() - days);

    const rate = Math.round(calculateCompletionRate(habitLogs, habits, startDate, endDate));
    const score = habits.length > 0 ? calculateProductivityScore(habits, habitLogs, days).overall : 0;
    const uniqueDays = new Set(
      habitLogs
        .filter(log => {
          const d = new Date(log.date);
          return !Number.isNaN(d.getTime()) && d >= startDate && d <= endDate && Boolean(log.completedAt);
        })
        .map(log => new Date(log.date).toISOString().split('T')[0])
    );

    return {
      completionRate: rate,
      productivityScore: score,
      activeDays: uniqueDays.size,
    };
  }, [habits, habitLogs, timeRange]);

  const handleExport = async () => {
    try {
      const json = await exportDatabase();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `habitify-analytics-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success('Analytics data exported');
    } catch {
      toast.error('Failed to export data');
    }
  };

  return (
    <div className="min-h-screen w-full transition-all">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex flex-wrap items-center justify-between gap-4"
        >
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
              Analytics
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              Detailed insights into your habit performance
            </p>
          </div>
          <Button
            variant="secondary"
            onClick={handleExport}
            className="flex items-center space-x-2"
          >
            <Download className="w-5 h-5" />
            <span>Export Data</span>
          </Button>
        </motion.div>

        {/* Time Range Selector */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <div className="flex flex-wrap gap-2">
            {(['week', 'month', 'quarter', 'year'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={clsx(
                  'px-4 py-2 rounded-lg font-medium transition-all',
                  timeRange === range
                    ? 'bg-blue-500 text-white'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                )}
              >
                {range.charAt(0).toUpperCase() + range.slice(1)}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Analytics Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Progress Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2"
          >
            <ProgressChart timeRange={timeRange} height={350} />
          </motion.div>

          {/* 90-Day Consistency Heatmap */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="lg:col-span-2"
          >
            <ConsistencyHeatmap />
          </motion.div>

          {/* Streak Display */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-6"
          >
            <StreakDisplay />
            <CategoryBreakdown />
          </motion.div>

          {/* Calendar View */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="space-y-3"
          >
            {habits.length > 0 && (
              <Select
                label="Habit Calendar"
                value={selectedHabitId}
                onChange={(e) => setSelectedHabitId(e.target.value)}
                options={habits.map(h => ({ value: h.id, label: h.name }))}
                fullWidth
              />
            )}
            {selectedHabitId ? (
              <CalendarView habitId={selectedHabitId} />
            ) : (
              <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
                <div className="text-center py-8">
                  <Calendar className="w-12 h-12 mx-auto text-slate-400 mb-3" />
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                    No Habits Yet
                  </h3>
                  <p className="text-slate-600 dark:text-slate-400">
                    Create a habit to view its calendar completion history
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        </div>

        {/* Additional Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center space-x-3 mb-2">
              <Target className="w-5 h-5 text-blue-500" />
              <h3 className="font-semibold text-slate-900 dark:text-white">Completion Rate</h3>
            </div>
            <p className="text-3xl font-bold text-slate-900 dark:text-white">{completionRate}%</p>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Last {RANGE_DAYS[timeRange]} days</p>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center space-x-3 mb-2">
              <TrendingUp className="w-5 h-5 text-green-500" />
              <h3 className="font-semibold text-slate-900 dark:text-white">Productivity Score</h3>
            </div>
            <p className="text-3xl font-bold text-slate-900 dark:text-white">{productivityScore}</p>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Out of 100</p>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center space-x-3 mb-2">
              <Calendar className="w-5 h-5 text-purple-500" />
              <h3 className="font-semibold text-slate-900 dark:text-white">Active Days</h3>
            </div>
            <p className="text-3xl font-bold text-slate-900 dark:text-white">{activeDays}</p>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">In selected {timeRange}</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
