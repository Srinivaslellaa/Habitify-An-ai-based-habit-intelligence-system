/**
 * HabitCard Component
 * Displays a single habit with completion status and quick actions
 */

import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, X, Calendar, Flame, TrendingUp, MoreHorizontal, Trash2, Timer, Pencil } from 'lucide-react';
import { clsx } from 'clsx';
import toast from 'react-hot-toast';
import Card from '../common/Card';
import Badge from '../common/Badge';
import { useHabitCompletion, useHabitStreak } from '../../hooks';
import { useUIStore } from '../../store';
import type { Habit } from '../../types/habit';

interface HabitCardProps {
  habit: Habit;
  onClick?: () => void;
  onEdit?: () => void;
  onRemove?: () => void;
  showActions?: boolean;
  compact?: boolean;
}

const HabitCard = ({ habit, onClick, onEdit, onRemove, showActions = true, compact = false }: HabitCardProps) => {
  const navigate = useNavigate();
  const startHabitFocus = useUIStore(state => state.startHabitFocus);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { isCompleted, toggleCompletion } = useHabitCompletion(habit.id);
  const { currentStreak, bestStreak, isPersonalBest } = useHabitStreak(habit.id);

  const handleStartTimer = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    startHabitFocus(habit.id);
    navigate('/dashboard');
    toast.success(`Timer started for "${habit.name}"`);
  };

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', closeOnOutsideClick);
    return () => document.removeEventListener('mousedown', closeOnOutsideClick);
  }, [menuOpen]);

  const handleToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('=== Habit Toggle Started ===');
    console.log('Habit ID:', habit.id);
    console.log('Habit Name:', habit.name);
    console.log('Current isCompleted:', isCompleted);
    
    try {
      const result = await toggleCompletion();
      console.log('Toggle result:', result);
      if (!result.success) {
        console.error('Toggle failed:', result.error);
        alert(`Failed to toggle habit: ${result.error}`);
      } else {
        console.log('Toggle successful!');
      }
    } catch (error) {
      console.error('Toggle error:', error);
      alert(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
    console.log('=== Habit Toggle Ended ===');
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'hard':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      default:
        return 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-300';
    }
  };

  const removeMenu = (onEdit || onRemove) && (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        aria-label={`More actions for ${habit.name}`}
        aria-expanded={menuOpen}
        title="More actions"
        onClick={event => {
          event.stopPropagation();
          setMenuOpen(open => !open);
        }}
        className="rounded-md p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
      >
        <MoreHorizontal className="h-5 w-5" />
      </button>
      {menuOpen && (
        <div className="absolute right-0 top-full z-30 mt-1 w-44 rounded-md border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-slate-800">
          {onEdit && (
            <button
              type="button"
              onClick={event => {
                event.stopPropagation();
                setMenuOpen(false);
                onEdit();
              }}
              className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Pencil className="h-4 w-4" />
              Edit habit
            </button>
          )}
          {onRemove && (
            <button
              type="button"
              onClick={event => {
                event.stopPropagation();
                setMenuOpen(false);
                onRemove();
              }}
              className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
            >
              <Trash2 className="h-4 w-4" />
              Remove habit
            </button>
          )}
        </div>
      )}
    </div>
  );

  if (compact) {
    return (
      <motion.div
        layout
        className={clsx(
          'group flex items-center gap-3 px-2 py-3 transition-colors hover:bg-white dark:hover:bg-white/[0.03] sm:gap-4 sm:py-4',
          onClick && 'cursor-pointer',
          isCompleted && 'bg-[#eaf5f1] dark:bg-teal-950/20'
        )}
        onClick={onClick}
      >
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-white text-lg shadow-sm dark:bg-slate-800">
          {habit.icon || '•'}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className={clsx(
              'truncate font-medium text-slate-900 dark:text-white',
              isCompleted && 'text-teal-800 line-through dark:text-teal-200'
            )}>
              {habit.name}
            </h3>
            {isCompleted && <span className="rounded-full bg-[#dcefe9] px-2 py-0.5 text-xs font-medium text-teal-800 dark:bg-teal-950/60 dark:text-teal-200">Done today</span>}
          </div>
          <p className="mt-0.5 truncate text-xs capitalize text-slate-500 dark:text-slate-400">
            {habit.description || habit.frequency}
          </p>
        </div>
        {currentStreak > 0 && (
          <div className="hidden items-center gap-1 text-sm tabular-nums text-[#b45b30] dark:text-[#f4a77d] sm:flex">
            <Flame className="h-4 w-4" />
            <span>{currentStreak} day streak</span>
          </div>
        )}
        <div className="flex shrink-0 items-center gap-1.5">
          {!isCompleted && (
            <button
              type="button"
              onClick={handleStartTimer}
              title={`Start focus timer for ${habit.name}`}
              aria-label={`Start focus timer for ${habit.name}`}
              className="grid h-9 w-9 place-items-center rounded-full border border-slate-200 text-slate-500 transition-all hover:border-cyan-500 hover:bg-cyan-500/10 hover:text-cyan-600 dark:border-slate-700 dark:text-slate-400 dark:hover:text-cyan-300"
            >
              <Timer className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={handleToggle}
            aria-label={isCompleted ? `Mark ${habit.name} incomplete` : `Mark ${habit.name} complete`}
            className={clsx(
              'grid h-9 w-9 place-items-center rounded-full border transition-all',
              isCompleted
                ? 'border-teal-700 bg-teal-700 text-white hover:bg-teal-800'
                : 'border-slate-300 text-slate-500 hover:border-[#d95e45] hover:text-[#c44b35] dark:border-slate-600 dark:text-slate-300 dark:hover:border-[#ff9a80] dark:hover:text-[#ffb29e]'
            )}
          >
            {isCompleted ? <Check className="h-4 w-4" /> : <Check className="h-4 w-4 opacity-0 group-hover:opacity-100" />}
          </button>
          {removeMenu}
        </div>
      </motion.div>
    );
  }

  return (
    <Card
      variant="default"
      padding="md"
      hoverable={!!onClick}
      onClick={onClick}
      className="relative"
    >
      {/* Color accent bar */}
      <div 
        className="absolute left-0 top-0 bottom-0 w-1"
        style={{ backgroundColor: habit.color }}
      />

      <div className="flex items-start justify-between pl-4">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <h3 className={clsx(
              'text-lg font-semibold',
              isCompleted ? 'text-green-700 dark:text-green-300 line-through' : 'text-slate-900 dark:text-white'
            )}>
              {habit.name}
            </h3>
            <Badge variant="default" size="sm" className={getDifficultyColor(habit.difficulty)}>
              {habit.difficulty}
            </Badge>
            {isCompleted && <Badge variant="success" size="sm">Done today</Badge>}
          </div>
          
          {habit.description && (
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
              {habit.description}
            </p>
          )}

          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-1 text-slate-500 dark:text-slate-400">
              <Calendar className="w-4 h-4" />
              <span>{habit.frequency}</span>
            </div>
            
            {currentStreak > 0 && (
              <div className={clsx(
                'flex items-center space-x-1',
                isPersonalBest ? 'text-orange-600 dark:text-orange-400' : 'text-slate-500 dark:text-slate-400'
              )}>
                <Flame className="w-4 h-4" />
                <span>{currentStreak} day streak</span>
                {isPersonalBest && <span className="text-xs">🏆 PB</span>}
              </div>
            )}

            {bestStreak > 0 && currentStreak !== bestStreak && (
              <div className="flex items-center space-x-1 text-slate-500 dark:text-slate-400">
                <TrendingUp className="w-4 h-4" />
                <span>Best: {bestStreak}</span>
              </div>
            )}
          </div>
        </div>

        {showActions && (
          <div className="flex items-center space-x-2">
            {!isCompleted && (
              <button
                type="button"
                onClick={handleStartTimer}
                title={`Start focus timer for ${habit.name}`}
                className="p-2.5 rounded-full border border-slate-200 text-slate-500 transition-all hover:border-cyan-500 hover:bg-cyan-500/10 hover:text-cyan-600 dark:border-slate-700 dark:text-slate-300"
              >
                <Timer className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={handleToggle}
              className={clsx(
                'p-3 rounded-full transition-all',
                isCompleted
                  ? 'bg-green-500 text-white hover:bg-green-600'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600'
              )}
              title={isCompleted ? 'Mark incomplete' : 'Mark complete'}
            >
              {isCompleted ? <X className="w-5 h-5" /> : <Check className="w-5 h-5" />}
            </button>
            {removeMenu}
          </div>
        )}
      </div>
    </Card>
  );
};

export default HabitCard;
