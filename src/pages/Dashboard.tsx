/**
 * Dashboard Page
 * Main dashboard page with habit overview
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Flame, Check, Sparkles, Award, Brain, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { useHabits, useHabitStats, useAIAvailability } from '../hooks';
import { HABIT_CONFIG } from '../lib/constants';
import Button from '../components/common/Button';
import DailyQuote from '../components/dashboard/DailyQuote';
import FocusTimer from '../components/dashboard/FocusTimer';
import EnergyCheckIn from '../components/dashboard/EnergyCheckIn';
import TaskBoard from '../components/tasks/TaskBoard';
import HabitForm from '../components/habits/HabitForm';
import HabitList from '../components/habits/HabitList';

const DashboardPage = () => {
  const navigate = useNavigate();
  const { createHabit, habits } = useHabits();
  const stats = useHabitStats();
  const { isAvailable: aiAvailable } = useAIAvailability();
  const [showHabitForm, setShowHabitForm] = useState(false);
  const completedToday = stats?.completedToday || 0;
  const activeHabits = habits.filter(habit => habit.isActive).length;
  const totalXp = (stats?.totalCompletions || 0) * HABIT_CONFIG.xpRewards.dailyCompletion
    + (stats?.bestStreak || 0) * HABIT_CONFIG.xpRewards.streakBonus;
  const level = Math.floor(totalXp / 100) + 1;
  const levelProgress = totalXp % 100;
  const completionPercent = activeHabits > 0
    ? Math.min(100, Math.round((completedToday / activeHabits) * 100))
    : 0;
  const todayLabel = new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'Asia/Kolkata',
  }).format(new Date());

  const handleCreateHabit = async (data: any) => {
    const result = await createHabit(data);
    if (result.success) {
      setShowHabitForm(false);
      toast.success('Habit created!');
    } else {
      console.error('Failed to create habit:', result.error);
      toast.error(result.error || 'Failed to create habit');
    }
  };

  return (
    <div className="min-h-screen w-full transition-all">
      <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 lg:px-8 lg:py-10">
        {/* Futuristic Command Hero */}
        <motion.header
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative mb-7 overflow-hidden rounded-3xl border border-slate-200/80 bg-white/80 p-6 shadow-xl shadow-slate-900/5 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70 sm:p-8"
        >
          <div className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full bg-cyan-500/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 -right-16 h-48 w-48 rounded-full bg-violet-500/10 blur-3xl" />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
                <Sparkles className="h-3.5 w-3.5" />
                {todayLabel}
              </p>
              <h1 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
                Command Your Day.
              </h1>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 sm:text-base">
                Small actions compounded daily into lasting momentum.
              </p>
              <div className="mt-4 flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                  <Award className="h-4 w-4" />
                  Level {level}
                </span>
                <div className="h-2 w-36 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${levelProgress}%` }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-violet-500"
                  />
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400">{levelProgress}/100 XP</span>
              </div>
            </div>

            <div className="flex items-center gap-5">
              <div
                role="img"
                aria-label={`${completionPercent}% of active habits completed today`}
                className="grid h-16 w-16 shrink-0 place-items-center rounded-full p-[3px] shadow-lg shadow-cyan-500/15"
                style={{ background: `conic-gradient(#06b6d4 ${completionPercent}%, #8b5cf6 ${completionPercent}%, rgba(148,163,184,0.2) ${completionPercent}% 100%)` }}
              >
                <div className="grid h-full w-full place-items-center rounded-full bg-white text-sm font-bold text-slate-900 dark:bg-slate-950 dark:text-white">
                  {completionPercent}%
                </div>
              </div>
              <Button
                variant="primary"
                onClick={() => setShowHabitForm(true)}
                className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-violet-600 text-white shadow-lg shadow-cyan-500/20 hover:from-cyan-600 hover:to-violet-700"
              >
                <Plus className="h-5 w-5" />
                <span>Add habit</span>
              </Button>
            </div>
          </div>
        </motion.header>

        {/* Bento Metrics Grid */}
        <motion.dl
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="mb-7 grid grid-cols-2 gap-4 sm:grid-cols-4"
        >
          <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/70">
            <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">Completed Today</dt>
            <dd className="mt-1.5 flex items-center gap-2 text-2xl font-bold text-slate-950 dark:text-white">
              <Check className="h-5 w-5 text-emerald-500" />
              {completedToday}<span className="text-sm font-normal text-slate-500">/ {activeHabits}</span>
            </dd>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/70">
            <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">Active Habits</dt>
            <dd className="mt-1.5 text-2xl font-bold text-slate-950 dark:text-white">{activeHabits}</dd>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/70">
            <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">Best Streak</dt>
            <dd className="mt-1.5 flex items-center gap-2 text-2xl font-bold text-slate-950 dark:text-white">
              <Flame className="h-5 w-5 text-orange-500" />
              {stats?.bestStreak || 0}<span className="text-sm font-normal text-slate-500">days</span>
            </dd>
          </div>
          <button
            type="button"
            onClick={() => navigate('/ai')}
            className="group rounded-2xl border border-violet-500/30 bg-gradient-to-br from-violet-500/10 to-cyan-500/10 p-4 text-left backdrop-blur-md transition-all hover:border-violet-400/60"
          >
            <dt className="flex items-center justify-between text-xs font-semibold text-violet-600 dark:text-violet-300">
              <span className="flex items-center gap-1.5">
                <Brain className="h-4 w-4" />
                Gemini AI
              </span>
              <span className={`h-2 w-2 rounded-full ${aiAvailable ? 'bg-emerald-500' : 'bg-slate-400'}`} />
            </dt>
            <dd className="mt-2 flex items-center justify-between text-sm font-semibold text-slate-900 dark:text-white">
              <span>{aiAvailable ? 'Open AI Coach' : 'Check AI Setup'}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </dd>
          </button>
        </motion.dl>

        <DailyQuote />

        <EnergyCheckIn />

        <div className="mb-8">
          <FocusTimer />
        </div>

        <div className="grid grid-cols-1 gap-7 xl:grid-cols-3">
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16 }}
            className="xl:col-span-2"
          >
            <div className="mb-5 flex items-baseline justify-between gap-3">
              <h2 className="text-xl font-semibold text-slate-950 dark:text-white">Your habits</h2>
              <span className="text-sm text-slate-500 dark:text-slate-400">
                {habits.length} {habits.length === 1 ? 'habit' : 'habits'}
              </span>
            </div>

            {habits.length === 0 ? (
              <div className="flex flex-col items-start rounded-2xl border border-slate-200/80 bg-white/70 p-8 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/60 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                <div>
                  <p className="text-lg font-medium text-slate-900 dark:text-white">Start with one small habit.</p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Add it here, then check it off as you go.</p>
                </div>
                <Button
                  variant="secondary"
                  onClick={() => setShowHabitForm(true)}
                  className="mt-5 flex items-center gap-2 sm:mt-0"
                >
                  <Plus className="h-4 w-4" />
                  Add your first habit
                </Button>
              </div>
            ) : (
              <HabitList compact showFilters={false} showRemoveActions />
            )}
          </motion.section>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="xl:col-span-1"
          >
            <TaskBoard compact onOpenFull={() => navigate('/tasks')} />
          </motion.div>
        </div>
      </div>

      {/* Habit Form Modal */}
      <HabitForm
        isOpen={showHabitForm}
        onClose={() => setShowHabitForm(false)}
        onSubmit={handleCreateHabit}
      />
    </div>
  );
};

export default DashboardPage;
