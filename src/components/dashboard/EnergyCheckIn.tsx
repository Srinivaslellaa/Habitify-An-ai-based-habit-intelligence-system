/**
 * EnergyCheckIn Component
 * Daily mood & energy check-in that recommends the best next habit (2-Minute Rule)
 */

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { BatteryLow, Zap, Flame, Rocket, Play, Check } from 'lucide-react';
import { clsx } from 'clsx';
import toast from 'react-hot-toast';
import { useHabitStore, useUIStore } from '../../store';
import { isToday } from '../../lib/utils/dateHelpers';

type EnergyLevel = 'low' | 'steady' | 'high' | 'peak';

const ENERGY_OPTIONS: Array<{
  id: EnergyLevel;
  label: string;
  tip: string;
  icon: React.ElementType;
  targetDifficulty: 'easy' | 'medium' | 'hard';
  color: string;
}> = [
  {
    id: 'low',
    label: 'Low Battery',
    tip: 'Use the 2-minute rule: pick one easy win.',
    icon: BatteryLow,
    targetDifficulty: 'easy',
    color: 'from-amber-500/20 to-orange-500/10 border-amber-500/40 text-amber-700 dark:text-amber-300',
  },
  {
    id: 'steady',
    label: 'Steady',
    tip: 'Great pace for consistent daily habits.',
    icon: Zap,
    targetDifficulty: 'medium',
    color: 'from-cyan-500/20 to-blue-500/10 border-cyan-500/40 text-cyan-700 dark:text-cyan-300',
  },
  {
    id: 'high',
    label: 'Energized',
    tip: 'Tackle a challenging habit while momentum is high.',
    icon: Flame,
    targetDifficulty: 'hard',
    color: 'from-violet-500/20 to-purple-500/10 border-violet-500/40 text-violet-700 dark:text-violet-300',
  },
  {
    id: 'peak',
    label: 'Peak Flow',
    tip: 'Ideal window for deep work & hardest goals.',
    icon: Rocket,
    targetDifficulty: 'hard',
    color: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/40 text-emerald-700 dark:text-emerald-300',
  },
];

const EnergyCheckIn = () => {
  const todayKey = `habitify_energy_${new Date().toISOString().split('T')[0]}`;
  const [energy, setEnergy] = useState<EnergyLevel>(() => {
    if (typeof window === 'undefined') return 'steady';
    return (window.localStorage.getItem(todayKey) as EnergyLevel) || 'steady';
  });

  const { habits, habitLogs, completeHabit } = useHabitStore();
  const startHabitFocus = useUIStore(state => state.startHabitFocus);

  const selectEnergy = (level: EnergyLevel) => {
    setEnergy(level);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(todayKey, level);
    }
  };

  const completedTodayIds = useMemo(
    () =>
      new Set(
        habitLogs
          .filter(log => log.completedAt && isToday(new Date(log.date)))
          .map(log => log.habitId)
      ),
    [habitLogs]
  );

  const activeOption = ENERGY_OPTIONS.find(o => o.id === energy) || ENERGY_OPTIONS[1];

  const recommendedHabit = useMemo(() => {
    const remaining = habits.filter(h => h.isActive && !completedTodayIds.has(h.id));
    if (remaining.length === 0) return null;
    return (
      remaining.find(h => h.difficulty === activeOption.targetDifficulty) ||
      remaining[0]
    );
  }, [habits, completedTodayIds, activeOption.targetDifficulty]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.14 }}
      className="mb-7 rounded-2xl border border-slate-200/80 bg-white/80 p-5 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Daily Energy Check-In
          </p>
          <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{activeOption.tip}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {ENERGY_OPTIONS.map(option => {
              const Icon = option.icon;
              const selected = energy === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => selectEnergy(option.id)}
                  className={clsx(
                    'inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all',
                    selected
                      ? `bg-gradient-to-r ${option.color}`
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {recommendedHabit && (
          <div className="flex items-center justify-between gap-4 rounded-xl border border-cyan-500/25 bg-gradient-to-r from-cyan-500/10 to-violet-500/10 px-4 py-3 lg:min-w-[300px]">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-cyan-700 dark:text-cyan-300">
                Suggested Next
              </p>
              <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                {recommendedHabit.name}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  startHabitFocus(recommendedHabit.id);
                  toast.success(`Timer started for "${recommendedHabit.name}"`);
                }}
                title="Start timer for this habit"
                className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 shadow-sm transition-colors hover:bg-slate-100 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
              >
                <Play className="h-3.5 w-3.5 text-cyan-500" />
                <span>Start</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  void completeHabit(recommendedHabit.id, new Date()).then(() =>
                    toast.success(`Completed "${recommendedHabit.name}"!`)
                  );
                }}
                title="Complete now"
                className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-500 text-white shadow-sm transition-colors hover:bg-emerald-600"
              >
                <Check className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </motion.section>
  );
};

export default EnergyCheckIn;
