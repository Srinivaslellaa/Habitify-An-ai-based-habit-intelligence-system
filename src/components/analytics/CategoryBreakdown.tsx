/**
 * CategoryBreakdown Component
 * Visualizes habit distribution and completion mastery across categories
 */

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Layers } from 'lucide-react';
import Card from '../common/Card';
import { useHabits } from '../../hooks';
import { useCategoryStore } from '../../store';

const CategoryBreakdown = () => {
  const { habits, habitLogs } = useHabits();
  const { categories } = useCategoryStore();

  const rows = useMemo(() => {
    const completionsByHabit = new Map<string, number>();
    habitLogs.forEach(log => {
      if (log.completedAt) {
        completionsByHabit.set(log.habitId, (completionsByHabit.get(log.habitId) || 0) + 1);
      }
    });

    const catStats = new Map<string, { name: string; icon: string; color: string; habitsCount: number; completions: number }>();

    habits.forEach(habit => {
      const cat = categories.find(c => c.id === habit.categoryId);
      const key = cat?.id || 'uncategorized';
      const existing = catStats.get(key) || {
        name: cat?.name || 'General',
        icon: cat?.icon || '✨',
        color: cat?.color || habit.color || '#06b6d4',
        habitsCount: 0,
        completions: 0,
      };
      existing.habitsCount += 1;
      existing.completions += completionsByHabit.get(habit.id) || 0;
      catStats.set(key, existing);
    });

    const list = Array.from(catStats.values()).sort((a, b) => b.completions - a.completions);
    const maxCompletions = Math.max(1, ...list.map(i => i.completions));
    return list.map(item => ({
      ...item,
      percent: Math.round((item.completions / maxCompletions) * 100),
    }));
  }, [habits, habitLogs, categories]);

  return (
    <Card variant="default" padding="md">
      <div className="mb-4 flex items-center gap-2">
        <Layers className="h-5 w-5 text-cyan-500" />
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
          Category Mastery
        </h3>
      </div>

      {rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
          Add habits to see category mastery breakdown.
        </p>
      ) : (
        <div className="space-y-4">
          {rows.map((row, idx) => (
            <div key={row.name} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200">
                  <span>{row.icon}</span>
                  <span>{row.name}</span>
                  <span className="text-xs text-slate-400">({row.habitsCount})</span>
                </span>
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {row.completions} check-ins
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(row.percent, row.completions > 0 ? 8 : 0)}%` }}
                  transition={{ duration: 0.5, delay: idx * 0.06 }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: row.color }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

export default CategoryBreakdown;
