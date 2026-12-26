/**
 * ConsistencyHeatmap Component
 * 90-day GitHub-style habit completion heatmap
 */

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Flame } from 'lucide-react';
import { clsx } from 'clsx';
import Card from '../common/Card';
import { useHabits } from '../../hooks';

const DAYS_TO_SHOW = 91; // 13 weeks

const ConsistencyHeatmap = () => {
  const { habits, habitLogs } = useHabits();
  const activeCount = Math.max(1, habits.filter(h => h.isActive).length);

  const cells = useMemo(() => {
    const countsByDate = new Map<string, number>();
    habitLogs.forEach(log => {
      if (!log.completedAt) return;
      const d = new Date(log.date);
      if (Number.isNaN(d.getTime())) return;
      const key = d.toISOString().split('T')[0];
      countsByDate.set(key, (countsByDate.get(key) || 0) + 1);
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return Array.from({ length: DAYS_TO_SHOW }, (_, idx) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (DAYS_TO_SHOW - 1 - idx));
      const key = d.toISOString().split('T')[0];
      const count = countsByDate.get(key) || 0;
      const ratio = count / activeCount;
      const level =
        count === 0 ? 0 : ratio >= 0.85 ? 4 : ratio >= 0.55 ? 3 : ratio >= 0.25 ? 2 : 1;

      return {
        key,
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        count,
        level,
      };
    });
  }, [habitLogs, activeCount]);

  const levelClasses = [
    'bg-slate-100 dark:bg-slate-800',
    'bg-emerald-200 dark:bg-emerald-900/60',
    'bg-emerald-400 dark:bg-emerald-700',
    'bg-emerald-500 dark:bg-emerald-500',
    'bg-emerald-600 dark:bg-emerald-400',
  ];

  return (
    <Card variant="default" padding="md">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Flame className="h-5 w-5 text-emerald-500" />
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            90-Day Consistency Heatmap
          </h3>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <span>Less</span>
          {levelClasses.map((cls, i) => (
            <span key={i} className={clsx('h-3 w-3 rounded-sm', cls)} />
          ))}
          <span>More</span>
        </div>
      </div>

      <div className="grid grid-flow-col grid-rows-7 gap-1.5 overflow-x-auto pb-1">
        {cells.map((cell, index) => (
          <motion.div
            key={cell.key}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: Math.min(index * 0.004, 0.35) }}
            title={`${cell.label}: ${cell.count} completion${cell.count === 1 ? '' : 's'}`}
            className={clsx(
              'h-3.5 w-3.5 rounded-sm transition-transform hover:scale-125',
              levelClasses[cell.level]
            )}
          />
        ))}
      </div>
    </Card>
  );
};

export default ConsistencyHeatmap;
