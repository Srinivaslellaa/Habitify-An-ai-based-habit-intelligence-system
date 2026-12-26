/**
 * RoutineTimeline Component
 * Organizes habits into Morning, Afternoon, and Evening energy blocks
 */

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Sunrise, Sun, Moon, Check, Flame, Sparkles } from 'lucide-react';
import { clsx } from 'clsx';
import toast from 'react-hot-toast';
import { useHabitStore } from '../../store';
import { isToday } from '../../lib/utils/dateHelpers';
import type { Habit } from '../../types/habit';

type TimeBlock = 'morning' | 'afternoon' | 'evening';

const BLOCK_META: Record<TimeBlock, { label: string; time: string; icon: React.ElementType; gradient: string }> = {
  morning: {
    label: 'Morning Launch',
    time: '05:00 – 12:00',
    icon: Sunrise,
    gradient: 'from-amber-500/15 to-orange-500/10 border-amber-500/30',
  },
  afternoon: {
    label: 'Afternoon Flow',
    time: '12:00 – 17:00',
    icon: Sun,
    gradient: 'from-cyan-500/15 to-blue-500/10 border-cyan-500/30',
  },
  evening: {
    label: 'Evening Wind-Down',
    time: '17:00 – 23:59',
    icon: Moon,
    gradient: 'from-violet-500/15 to-fuchsia-500/10 border-violet-500/30',
  },
};

function getTimeBlock(habit: Habit): TimeBlock {
  const reminder = habit.reminderTime || '';
  const hour = Number(reminder.split(':')[0]);
  if (reminder && Number.isFinite(hour)) {
    if (hour < 12) return 'morning';
    if (hour < 17) return 'afternoon';
    return 'evening';
  }
  const lower = `${habit.name} ${habit.description}`.toLowerCase();
  if (/sleep|journal|read|meditat|night|evening|skin|stretch/.test(lower)) return 'evening';
  if (/walk|lunch|water|focus|study|code|work/.test(lower)) return 'afternoon';
  return 'morning';
}

const RoutineTimeline = () => {
  const { habits, habitLogs, completeHabit, uncompleteHabit } = useHabitStore();
  const activeHabits = habits.filter(h => h.isActive);

  const completedTodayIds = useMemo(
    () =>
      new Set(
        habitLogs
          .filter(log => log.completedAt && isToday(new Date(log.date)))
          .map(log => log.habitId)
      ),
    [habitLogs]
  );

  const grouped = useMemo(() => {
    const map: Record<TimeBlock, Habit[]> = { morning: [], afternoon: [], evening: [] };
    activeHabits.forEach(h => map[getTimeBlock(h)].push(h));
    return map;
  }, [activeHabits]);

  const handleToggle = async (habit: Habit) => {
    const done = completedTodayIds.has(habit.id);
    try {
      if (done) {
        await uncompleteHabit(habit.id, new Date());
        toast.success(`Unchecked ${habit.name}`);
      } else {
        await completeHabit(habit.id, new Date());
        toast.success(`Completed ${habit.name}!`);
      }
    } catch {
      toast.error('Failed to update habit');
    }
  };

  if (activeHabits.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white/70 p-10 text-center backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/60">
        <Sparkles className="mx-auto mb-3 h-8 w-8 text-cyan-500" />
        <p className="text-base font-medium text-slate-900 dark:text-white">No active habits yet</p>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Create habits to see them organized into Morning, Afternoon, and Evening routines.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      {(['morning', 'afternoon', 'evening'] as TimeBlock[]).map((block, blockIdx) => {
        const meta = BLOCK_META[block];
        const Icon = meta.icon;
        const list = grouped[block];
        const doneCount = list.filter(h => completedTodayIds.has(h.id)).length;

        return (
          <motion.div
            key={block}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: blockIdx * 0.08 }}
            className={clsx(
              'rounded-2xl border bg-gradient-to-br p-5 backdrop-blur-md',
              meta.gradient,
              'bg-white/70 dark:bg-slate-900/60'
            )}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/80 shadow-sm dark:bg-slate-800/90">
                  <Icon className="h-5 w-5 text-slate-800 dark:text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{meta.label}</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{meta.time}</p>
                </div>
              </div>
              <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                {doneCount}/{list.length}
              </span>
            </div>

            <div className="space-y-2.5">
              {list.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                  No habits scheduled for this block
                </p>
              ) : (
                list.map(habit => {
                  const done = completedTodayIds.has(habit.id);
                  return (
                    <motion.button
                      key={habit.id}
                      type="button"
                      whileTap={{ scale: 0.98 }}
                      onClick={() => void handleToggle(habit)}
                      className={clsx(
                        'flex w-full items-center justify-between rounded-xl border px-3.5 py-3 text-left transition-all',
                        done
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200'
                          : 'border-slate-200/80 bg-white/80 hover:border-cyan-400/50 dark:border-slate-700/70 dark:bg-slate-800/70'
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={clsx(
                            'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all',
                            done
                              ? 'border-emerald-500 bg-emerald-500 text-white'
                              : 'border-slate-300 dark:border-slate-600'
                          )}
                        >
                          {done && <Check className="h-3.5 w-3.5" />}
                        </span>
                        <div className="min-w-0">
                          <p className={clsx('truncate text-sm font-medium', done && 'line-through opacity-75')}>
                            {habit.name}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {habit.difficulty} · {habit.frequency}
                          </p>
                        </div>
                      </div>
                      <span className="ml-2 flex items-center gap-1 text-xs font-medium text-orange-500">
                        <Flame className="h-3.5 w-3.5" />
                      </span>
                    </motion.button>
                  );
                })
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default RoutineTimeline;
