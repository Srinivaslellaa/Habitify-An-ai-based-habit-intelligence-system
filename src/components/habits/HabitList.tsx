/**
 * HabitList Component
 * Displays a list of habits with filtering and sorting options
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Grid, List } from 'lucide-react';
import { clsx } from 'clsx';
import toast from 'react-hot-toast';
import Button from '../common/Button';
import Input from '../common/Input';
import Select from '../common/Select';
import HabitCard from './HabitCard';
import HabitForm from './HabitForm';
import { useHabits } from '../../hooks';
import { useCategoryStore } from '../../store';
import type { Habit, HabitFormData } from '../../types/habit';

interface HabitListProps {
  onHabitClick?: (habitId: string) => void;
  showCompleted?: boolean;
  compact?: boolean;
  showFilters?: boolean;
  showRemoveActions?: boolean;
}

const HabitList = ({
  onHabitClick,
  showCompleted = true,
  compact = false,
  showFilters = true,
  showRemoveActions = false,
}: HabitListProps) => {
  const { habits, isLoading, modifyHabit, removeHabit } = useHabits();
  const { categories } = useCategoryStore();
  
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [sortBy, setSortBy] = useState<'name' | 'created' | 'streak' | 'completion'>('name');
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  // Simple filtering
  const filteredHabits = habits.filter(habit => {
    const matchesSearch = habit.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || habit.categoryId === selectedCategory;
    return matchesSearch && matchesCategory;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'name':
        return a.name.localeCompare(b.name);
      case 'created':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'streak':
        return 0; // Simplified
      case 'completion':
        return 0; // Simplified
      default:
        return 0;
    }
  });

  const categoryOptions = [
    { value: '', label: 'All Categories' },
    ...categories.map(cat => ({
      value: cat.id,
      label: `${cat.icon} ${cat.name}`
    }))
  ];

  const sortOptions = [
    { value: 'name', label: 'Name' },
    { value: 'created', label: 'Recently Created' },
    { value: 'streak', label: 'Current Streak' },
    { value: 'completion', label: 'Completion Rate' }
  ];

  const handleRemoveHabit = async (habitId: string, habitName: string) => {
    if (!window.confirm(`Remove "${habitName}" and its completion history?`)) return;
    const result = await removeHabit(habitId);
    if (!result.success) toast.error(result.error || 'Failed to remove habit.');
    else toast.success(`Removed "${habitName}"`);
  };

  const handleEditSubmit = async (data: HabitFormData) => {
    if (!editingHabit) return;
    const result = await modifyHabit(editingHabit.id, data);
    if (result.success) {
      toast.success(`Updated "${data.name}"`);
      setEditingHabit(null);
    } else {
      toast.error(result.error || 'Failed to update habit');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {showFilters && <div className="flex flex-wrap gap-4 items-center">
        <div className="flex-1 min-w-[200px]">
          <Input
            placeholder="Search habits..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full"
          />
        </div>
        
        <Select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          options={categoryOptions}
          className="w-48"
        />
        
        <Select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          options={sortOptions}
          className="w-40"
        />
        
        <div className="flex space-x-2">
          <Button
            variant={viewMode === 'grid' ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('grid')}
          >
            <Grid className="w-4 h-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('list')}
          >
            <List className="w-4 h-4" />
          </Button>
        </div>
      </div>}

      {/* Habits Grid/List */}
      {filteredHabits.length === 0 ? (
        <div className="text-center py-12 bg-slate-50 dark:bg-slate-800 rounded-lg">
          <p className="text-slate-600 dark:text-slate-400">
            {habits.length === 0 ? 'No habits yet. Create your first habit!' : 'No habits match your filters.'}
          </p>
        </div>
      ) : (
        <motion.div
          layout
          className={clsx(
            compact
              ? 'divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800'
              : viewMode === 'grid'
                ? 'grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'
                : 'space-y-3'
          )}
        >
          <AnimatePresence>
            {filteredHabits.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                onClick={() => onHabitClick?.(habit.id)}
                compact={compact}
                onEdit={() => setEditingHabit(habit)}
                onRemove={showRemoveActions ? () => handleRemoveHabit(habit.id, habit.name) : undefined}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <HabitForm
        isOpen={Boolean(editingHabit)}
        onClose={() => setEditingHabit(null)}
        onSubmit={handleEditSubmit}
        habit={editingHabit || undefined}
      />
    </div>
  );
};

export default HabitList;
