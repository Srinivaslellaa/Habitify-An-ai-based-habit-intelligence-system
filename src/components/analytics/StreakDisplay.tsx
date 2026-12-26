/**
 * StreakDisplay Component
 * Displays current and best streaks for habits
 */

import { motion } from 'framer-motion';
import { Flame, Trophy, TrendingUp } from 'lucide-react';
import Card from '../common/Card';
import { useHabitStats } from '../../hooks';

const StreakDisplay = () => {
  const stats = useHabitStats();

  if (!stats || stats.totalHabits === 0) {
    return (
      <Card variant="default" padding="md">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
          Streak Information
        </h3>
        <div className="flex items-center justify-center py-8 text-slate-600 dark:text-slate-400">
          <p>No habits tracked yet. Add your first habit to start tracking streaks!</p>
        </div>
      </Card>
    );
  }

  const streakData = [
    {
      label: 'Current Streak',
      value: stats.currentStreak || 0,
      unit: 'days',
      icon: Flame,
      color: 'text-orange-600 dark:text-orange-400',
      bg: 'bg-orange-100 dark:bg-orange-900/30'
    },
    {
      label: 'Best Streak',
      value: stats.bestStreak || 0,
      unit: 'days',
      icon: Trophy,
      color: 'text-yellow-600 dark:text-yellow-400',
      bg: 'bg-yellow-100 dark:bg-yellow-900/30'
    },
    {
      label: 'Total Completions',
      value: stats.totalCompletions || 0,
      unit: '',
      icon: TrendingUp,
      color: 'text-green-600 dark:text-green-400',
      bg: 'bg-green-100 dark:bg-green-900/30'
    }
  ];

  return (
    <Card variant="default" padding="md">
      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
        Streak Information
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {streakData.map((item, index) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className={`p-4 rounded-lg ${item.bg}`}
            >
              <div className="flex items-center space-x-3">
                <Icon className={`w-6 h-6 ${item.color}`} />
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {item.label}
                  </p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">
                    {item.value} {item.unit}
                  </p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </Card>
  );
};

export default StreakDisplay;
