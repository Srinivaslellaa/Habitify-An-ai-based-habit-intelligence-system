/**
 * CommandPalette Component
 * Global Ctrl+K / Cmd+K quick navigation and habit action palette
 */

import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  Home,
  CheckSquare,
  BarChart3,
  Brain,
  Settings,
  Sun,
  Moon,
  Check,
  Sparkles,
  Command,
  ListTodo,
} from 'lucide-react';
import { clsx } from 'clsx';
import toast from 'react-hot-toast';
import { useHabitStore, useUIStore } from '../../store';
import { isToday } from '../../lib/utils/dateHelpers';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

interface PaletteItem {
  id: string;
  group: 'Navigation' | 'Quick Habits' | 'Actions';
  label: string;
  subtitle?: string;
  icon: React.ElementType;
  active?: boolean;
  onSelect: () => void | Promise<void>;
}

const CommandPalette = ({ isOpen, onClose }: CommandPaletteProps) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const { habits, habitLogs, completeHabit, uncompleteHabit } = useHabitStore();
  const { theme, setTheme } = useUIStore();

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  const completedTodayIds = useMemo(() => {
    return new Set(
      habitLogs
        .filter(log => log.completedAt && isToday(new Date(log.date)))
        .map(log => log.habitId)
    );
  }, [habitLogs]);

  const items = useMemo<PaletteItem[]>(() => {
    const navItems: PaletteItem[] = [
      { id: 'nav-dashboard', group: 'Navigation', label: 'Go to Dashboard', subtitle: 'Daily overview & focus timer', icon: Home, onSelect: () => navigate('/dashboard') },
      { id: 'nav-habits', group: 'Navigation', label: 'Go to My Habits', subtitle: 'Create, filter, and manage habits', icon: CheckSquare, onSelect: () => navigate('/habits') },
      { id: 'nav-tasks', group: 'Navigation', label: 'Go to Tasks & Notes', subtitle: 'Daily to-dos and quick notes', icon: ListTodo, onSelect: () => navigate('/tasks') },
      { id: 'nav-analytics', group: 'Navigation', label: 'Go to Analytics', subtitle: 'Charts, heatmap & streaks', icon: BarChart3, onSelect: () => navigate('/analytics') },
      { id: 'nav-ai', group: 'Navigation', label: 'Go to AI Coach', subtitle: 'Gemini suggestions, insights & chat', icon: Brain, onSelect: () => navigate('/ai') },
      { id: 'nav-settings', group: 'Navigation', label: 'Go to Settings', subtitle: 'Profile, notifications & backup', icon: Settings, onSelect: () => navigate('/settings') },
    ];

    const habitItems: PaletteItem[] = habits
      .filter(h => h.isActive)
      .slice(0, 8)
      .map(habit => {
        const done = completedTodayIds.has(habit.id);
        return {
          id: `habit-${habit.id}`,
          group: 'Quick Habits',
          label: done ? `Uncheck "${habit.name}"` : `Complete "${habit.name}"`,
          subtitle: done ? 'Completed today' : `${habit.frequency} · ${habit.difficulty}`,
          icon: Check,
          active: done,
          onSelect: async () => {
            if (done) {
              await uncompleteHabit(habit.id, new Date());
              toast.success(`Unchecked ${habit.name}`);
            } else {
              await completeHabit(habit.id, new Date());
              toast.success(`Completed ${habit.name}!`);
            }
          },
        };
      });

    const actionItems: PaletteItem[] = [
      {
        id: 'action-theme',
        group: 'Actions',
        label: `Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`,
        subtitle: 'Toggle application appearance',
        icon: theme === 'dark' ? Sun : Moon,
        onSelect: () => setTheme(theme === 'dark' ? 'light' : 'dark'),
      },
      {
        id: 'action-ai-chat',
        group: 'Actions',
        label: 'Open AI Suggestions',
        subtitle: 'Get personalized habits from Gemini',
        icon: Sparkles,
        onSelect: () => navigate('/ai'),
      },
    ];

    const all = [...habitItems, ...navItems, ...actionItems];
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      item =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        (item.subtitle && item.subtitle.toLowerCase().includes(q))
    );
  }, [habits, completedTodayIds, theme, query, navigate, setTheme, completeHabit, uncompleteHabit]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(i => (items.length > 0 ? (i + 1) % items.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(i => (items.length > 0 ? (i - 1 + items.length) % items.length : 0));
      } else if (e.key === 'Enter' && items[selectedIndex]) {
        e.preventDefault();
        void Promise.resolve(items[selectedIndex].onSelect()).finally(onClose);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, items, selectedIndex, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/50 px-4 pt-[12vh] backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ type: 'spring', damping: 25, stiffness: 320 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
              <Search className="h-5 w-5 text-slate-400" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search pages, toggle habits, or run actions..."
                className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 outline-none dark:text-white"
              />
              <kbd className="hidden rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 sm:inline-block">
                ESC
              </kbd>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {items.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  No matching commands found.
                </div>
              ) : (
                items.map((item, idx) => {
                  const Icon = item.icon;
                  const isSelected = idx === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => void Promise.resolve(item.onSelect()).finally(onClose)}
                      className={clsx(
                        'flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors',
                        isSelected
                          ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                          : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/60'
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={clsx(
                            'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                            item.active
                              ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400'
                              : isSelected
                                ? 'bg-blue-100 text-blue-600 dark:bg-blue-800/50 dark:text-blue-300'
                                : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                          )}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{item.label}</p>
                          {item.subtitle && (
                            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                              {item.subtitle}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="ml-3 shrink-0 text-[11px] font-medium text-slate-400">
                        {item.group}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-2 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
              <span className="flex items-center gap-1">
                <Command className="h-3 w-3" /> Quick Command Palette
              </span>
              <span>↑↓ Navigate · ↵ Select</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CommandPalette;
