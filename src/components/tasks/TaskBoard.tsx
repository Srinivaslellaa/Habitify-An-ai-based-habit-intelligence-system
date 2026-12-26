/**
 * TaskBoard Component
 * Interactive to-do tasks & quick notes board
 */

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Plus, Trash2, StickyNote, ListTodo, Sparkles } from 'lucide-react';
import { clsx } from 'clsx';
import toast from 'react-hot-toast';
import { useTaskStore, type TaskBucket, type TaskPriority } from '../../store/taskStore';
import Button from '../common/Button';

interface TaskBoardProps {
  compact?: boolean;
  onOpenFull?: () => void;
}

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  high: 'bg-rose-500/15 text-rose-600 border-rose-500/30 dark:text-rose-300',
  medium: 'bg-amber-500/15 text-amber-600 border-amber-500/30 dark:text-amber-300',
  low: 'bg-cyan-500/15 text-cyan-600 border-cyan-500/30 dark:text-cyan-300',
};

const BUCKET_LABELS: Record<TaskBucket, string> = {
  today: 'Today',
  week: 'This Week',
  later: 'Later',
};

const TaskBoard = ({ compact = false, onOpenFull }: TaskBoardProps) => {
  const { tasks, addTask, toggleTask, deleteTask, clearCompleted } = useTaskStore();
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [bucket, setBucket] = useState<TaskBucket>('today');
  const [filter, setFilter] = useState<'all' | 'active' | 'done'>('all');

  const completedCount = useMemo(() => tasks.filter(t => t.completed).length, [tasks]);
  const progress = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const visibleTasks = useMemo(() => {
    const filtered = tasks.filter(task => {
      if (filter === 'active') return !task.completed;
      if (filter === 'done') return task.completed;
      return true;
    });
    return compact ? filtered.slice(0, 6) : filtered;
  }, [tasks, filter, compact]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask({ title, note, priority, bucket });
    toast.success('Task added');
    setTitle('');
    setNote('');
    setShowNoteInput(false);
  };

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white/80 p-5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/20 to-violet-500/20 text-cyan-600 dark:text-cyan-300">
            <ListTodo className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Tasks & Quick Notes
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {completedCount} of {tasks.length} completed ({progress}%)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {completedCount > 0 && (
            <button
              type="button"
              onClick={() => {
                clearCompleted();
                toast.success('Cleared completed tasks');
              }}
              className="rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              Clear Done
            </button>
          )}
          {compact && onOpenFull && (
            <Button variant="secondary" size="sm" onClick={onOpenFull}>
              View All
            </Button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-violet-500"
        />
      </div>

      {/* Quick Add Form */}
      <form onSubmit={handleAdd} className="mb-4 space-y-2.5">
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Write a task or quick note to complete..."
            className="min-w-[200px] flex-1 rounded-xl border border-slate-200 bg-slate-50/90 px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-cyan-500 dark:border-slate-700 dark:bg-slate-800/80 dark:text-white"
          />
          <button
            type="button"
            onClick={() => setShowNoteInput(s => !s)}
            title="Add note"
            className={clsx(
              'rounded-xl border px-3 py-2 text-xs font-medium transition-colors',
              showNoteInput
                ? 'border-cyan-500 bg-cyan-500/10 text-cyan-600 dark:text-cyan-300'
                : 'border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400'
            )}
          >
            <StickyNote className="h-4 w-4" />
          </button>
          <select
            aria-label="Task priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          {!compact && (
            <select
              aria-label="Task schedule"
              value={bucket}
              onChange={(e) => setBucket(e.target.value as TaskBucket)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="later">Later</option>
            </select>
          )}
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={!title.trim()}
            className="flex items-center gap-1 bg-gradient-to-r from-cyan-500 to-violet-600 text-white"
          >
            <Plus className="h-4 w-4" />
            <span>Add</span>
          </Button>
        </div>

        {showNoteInput && (
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional note or checklist detail..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/90 px-3.5 py-2 text-xs text-slate-700 placeholder-slate-400 outline-none focus:border-cyan-500 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200"
          />
        )}
      </form>

      {/* Filters */}
      <div className="mb-3 flex items-center gap-1.5">
        {(['all', 'active', 'done'] as const).map(f => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={clsx(
              'rounded-lg px-3 py-1 text-xs font-semibold capitalize transition-all',
              filter === f
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
            )}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Task List */}
      {visibleTasks.length === 0 ? (
        <div className="py-8 text-center">
          <Sparkles className="mx-auto mb-2 h-7 w-7 text-cyan-500/70" />
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {tasks.length === 0 ? 'No tasks yet. Add your first to-do above!' : 'No tasks in this view.'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <AnimatePresence initial={false}>
            {visibleTasks.map(task => (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -16 }}
                className={clsx(
                  'group flex items-start justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-all',
                  task.completed
                    ? 'border-emerald-500/25 bg-emerald-500/5'
                    : 'border-slate-200/80 bg-white/70 hover:border-cyan-400/50 dark:border-slate-800 dark:bg-slate-800/50'
                )}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    aria-label={task.completed ? `Mark "${task.title}" active` : `Mark "${task.title}" done`}
                    className={clsx(
                      'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all',
                      task.completed
                        ? 'border-emerald-500 bg-emerald-500 text-white'
                        : 'border-slate-300 hover:border-cyan-500 dark:border-slate-600'
                    )}
                  >
                    {task.completed && <Check className="h-3 w-3" />}
                  </button>
                  <div className="min-w-0">
                    <p
                      className={clsx(
                        'text-sm font-medium',
                        task.completed ? 'text-slate-400 line-through' : 'text-slate-900 dark:text-white'
                      )}
                    >
                      {task.title}
                    </p>
                    {task.note && (
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {task.note}
                      </p>
                    )}
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <span className={clsx('rounded-md border px-1.5 py-0.5 text-[10px] font-semibold uppercase', PRIORITY_STYLES[task.priority])}>
                        {task.priority}
                      </span>
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                        {BUCKET_LABELS[task.bucket]}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => deleteTask(task.id)}
                  aria-label={`Delete "${task.title}"`}
                  className="rounded-lg p-1.5 text-slate-400 opacity-70 transition-all hover:bg-rose-500/10 hover:text-rose-500 group-hover:opacity-100"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
};

export default TaskBoard;
