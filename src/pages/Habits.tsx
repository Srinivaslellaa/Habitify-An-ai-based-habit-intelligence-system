/**
 * Habits Page
 * Main habits management page
 */

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, LayoutList, Clock } from 'lucide-react';
import { clsx } from 'clsx';
import toast from 'react-hot-toast';
import { useHabits } from '../hooks';
import Button from '../components/common/Button';
import HabitForm from '../components/habits/HabitForm';
import HabitList from '../components/habits/HabitList';
import RoutineTimeline from '../components/habits/RoutineTimeline';

const HabitsPage = () => {
  const { createHabit } = useHabits();
  const [showHabitForm, setShowHabitForm] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'timeline'>('list');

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
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex flex-wrap items-center justify-between gap-4"
        >
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-1">
              My Habits
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              Manage and track your daily habits & energy routines
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="inline-flex rounded-xl border border-slate-200 bg-white/80 p-1 backdrop-blur-md dark:border-slate-700 dark:bg-slate-800/80">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={clsx(
                  'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all',
                  viewMode === 'list'
                    ? 'bg-gradient-to-r from-cyan-500 to-violet-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                )}
              >
                <LayoutList className="h-3.5 w-3.5" />
                <span>List</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('timeline')}
                className={clsx(
                  'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all',
                  viewMode === 'timeline'
                    ? 'bg-gradient-to-r from-cyan-500 to-violet-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                )}
              >
                <Clock className="h-3.5 w-3.5" />
                <span>Routine Timeline</span>
              </button>
            </div>
            <Button
              variant="primary"
              onClick={() => setShowHabitForm(true)}
              className="flex items-center space-x-2 bg-gradient-to-r from-cyan-500 to-violet-600 shadow-md shadow-cyan-500/20"
            >
              <Plus className="w-5 h-5" />
              <span>New Habit</span>
            </Button>
          </div>
        </motion.div>

        {/* Habits Content */}
        <motion.div
          key={viewMode}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {viewMode === 'list' ? <HabitList showRemoveActions /> : <RoutineTimeline />}
        </motion.div>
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

export default HabitsPage;
