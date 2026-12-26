/**
 * HabitForm Component
 * Form for creating and editing habits
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Trash2 } from 'lucide-react';
import { clsx } from 'clsx';
import Button from '../common/Button';
import Input from '../common/Input';
import Select from '../common/Select';
import Modal from '../common/Modal';
import { useCategoryStore } from '../../store';
import { HABIT_CONFIG } from '../../lib/constants';
import type { HabitFormData, Habit } from '../../types/habit';
import { validateHabit } from '../../lib/utils';
import { requestNotificationPermission } from '../../lib/utils/notifications';

const parseReminderTime = (time: string) => {
  const match = /^(\d{2}):(\d{2})$/.exec(time);
  if (!match) return { hour: '9', minute: '00', period: 'AM' as const };

  const hour24 = Number(match[1]);
  return {
    hour: String(hour24 % 12 || 12),
    minute: match[2],
    period: (hour24 < 12 ? 'AM' : 'PM') as 'AM' | 'PM',
  };
};

const toStoredReminderTime = (hour: string, minute: string, period: 'AM' | 'PM') => {
  const hour12 = Number(hour) % 12;
  const hour24 = hour12 + (period === 'PM' ? 12 : 0);
  return `${String(hour24).padStart(2, '0')}:${minute}`;
};

interface HabitFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: HabitFormData) => Promise<void>;
  habit?: Habit; // If provided, form is in edit mode
}

const HabitForm = ({ isOpen, onClose, onSubmit, habit }: HabitFormProps) => {
  const { categories, addCategory } = useCategoryStore();
  
  const [formData, setFormData] = useState<HabitFormData>({
    name: '',
    description: '',
    categoryId: '',
    frequency: 'daily',
    targetDays: [],
    color: HABIT_CONFIG.colors[0],
    icon: '🎯',
    reminderTime: '',
    difficulty: 'medium',
    targetCount: undefined,
    unit: undefined
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryIcon, setNewCategoryIcon] = useState('📁');
  const [notificationWarning, setNotificationWarning] = useState('');

  // Reset form when opening/closing or changing habit
  useEffect(() => {
    if (isOpen) {
      if (habit) {
        setFormData({
          name: habit.name,
          description: habit.description,
          categoryId: habit.categoryId,
          frequency: habit.frequency,
          targetDays: habit.targetDays,
          color: habit.color,
          icon: habit.icon,
          reminderTime: habit.reminderTime || '',
          difficulty: habit.difficulty,
          targetCount: habit.targetCount,
          unit: habit.unit
        });
      } else {
        setFormData({
          name: '',
          description: '',
          categoryId: categories[0]?.id || '',
          frequency: 'daily',
          targetDays: [],
          color: HABIT_CONFIG.colors[0],
          icon: '🎯',
          reminderTime: '',
          difficulty: 'medium',
          targetCount: undefined,
          unit: undefined
        });
      }
      setErrors({});
      setNotificationWarning('');
    }
  }, [isOpen, habit, categories]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form
    const validation = validateHabit(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setIsSubmitting(true);
    try {
      if (formData.reminderTime) {
        const permissionGranted = await requestNotificationPermission();
        setNotificationWarning(permissionGranted
          ? ''
          : 'The reminder will be saved, but browser notifications are blocked or unsupported.');
      }
      await onSubmit(formData);
      onClose();
    } catch (error) {
      console.error('Error submitting habit:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFieldChange = <K extends keyof HabitFormData>(
    field: K,
    value: HabitFormData[K]
  ) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleDayToggle = (day: number) => {
    setFormData(prev => ({
      ...prev,
      targetDays: prev.targetDays.includes(day)
        ? prev.targetDays.filter(d => d !== day)
        : [...prev.targetDays, day].sort()
    }));
  };

  const handleCategoryChange = (value: string) => {
    if (value === '__new__') {
      setShowNewCategory(true);
      // Reset the category selection
      handleFieldChange('categoryId', '');
    } else {
      handleFieldChange('categoryId', value);
    }
  };

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) return;
    
    try {
      const newCategory = await addCategory({
        name: newCategoryName,
        description: '',
        icon: newCategoryIcon,
        color: HABIT_CONFIG.colors[0]
      });
      
      console.log('Created category:', newCategory);
      handleFieldChange('categoryId', newCategory.id);
      setShowNewCategory(false);
      setNewCategoryName('');
      setNewCategoryIcon('📁');
    } catch (error) {
      console.error('Failed to create category:', error);
      alert('Failed to create category');
    }
  };

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const categoryOptions = [
    { value: '', label: 'Select a category' },
    ...categories.map(cat => ({
      value: cat.id,
      label: `${cat.icon} ${cat.name}`
    })),
    { value: '__new__', label: '+ Create New Category' }
  ];

  const frequencyOptions = [
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
    { value: 'custom', label: 'Custom' }
  ];

  const difficultyOptions = [
    { value: 'easy', label: 'Easy' },
    { value: 'medium', label: 'Medium' },
    { value: 'hard', label: 'Hard' }
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={habit ? 'Edit Habit' : 'Create New Habit'}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Name */}
        <Input
          label="Habit Name"
          value={formData.name}
          onChange={(e) => handleFieldChange('name', e.target.value)}
          placeholder="e.g., Morning Exercise"
          error={errors.name}
          fullWidth
          required
        />

        {/* Description */}
        <Input
          label="Description (optional)"
          value={formData.description}
          onChange={(e) => handleFieldChange('description', e.target.value)}
          placeholder="Brief description of your habit"
          error={errors.description}
          fullWidth
        />

        {/* Category and Frequency */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Select
              label="Category"
              value={formData.categoryId}
              onChange={(e) => handleCategoryChange(e.target.value)}
              options={categoryOptions}
              error={errors.categoryId}
              fullWidth
              required
            />
            
            {/* New Category Form */}
            <AnimatePresence>
              {showNewCategory && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-3 p-4 bg-slate-50 dark:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-600 space-y-3"
                >
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Category Name
                    </label>
                    <Input
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      placeholder="e.g., Fitness"
                      fullWidth
                      size="sm"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Choose Icon
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {['📁', '💪', '📚', '🎨', '🧘', '🎵', '🏃', '💤', '🍎', '💰', '🎯', '✨'].map((icon) => (
                        <button
                          key={icon}
                          type="button"
                          onClick={() => setNewCategoryIcon(icon)}
                          className={clsx(
                            'w-10 h-10 rounded-lg text-xl transition-all',
                            newCategoryIcon === icon 
                              ? 'bg-blue-500 text-white ring-2 ring-blue-300' 
                              : 'bg-slate-100 dark:bg-slate-600 hover:bg-slate-200 dark:hover:bg-slate-500'
                          )}
                        >
                          {icon}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex space-x-2 pt-2">
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={handleCreateCategory}
                      disabled={!newCategoryName.trim()}
                    >
                      Create Category
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setShowNewCategory(false);
                        setNewCategoryName('');
                        setNewCategoryIcon('📁');
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Select
            label="Frequency"
            value={formData.frequency}
            onChange={(e) => handleFieldChange('frequency', e.target.value as any)}
            options={frequencyOptions}
            error={errors.frequency}
            fullWidth
            required
          />
        </div>

        {/* Target Days (for weekly/custom habits) */}
        <AnimatePresence>
          {(formData.frequency === 'weekly' || formData.frequency === 'custom') && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Target Days
              </label>
              <div className="flex space-x-2">
                {daysOfWeek.map((day, index) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => handleDayToggle(index)}
                    className={clsx(
                      'w-10 h-10 rounded-lg font-medium transition-all',
                      formData.targetDays.includes(index)
                        ? 'bg-blue-500 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600'
                    )}
                  >
                    {day}
                  </button>
                ))}
              </div>
              {errors.targetDays && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.targetDays}</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Color and Icon */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Color
            </label>
            <div className="flex space-x-2">
              {HABIT_CONFIG.colors.slice(0, 8).map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => handleFieldChange('color', color)}
                  className={clsx(
                    'w-8 h-8 rounded-full transition-all',
                    formData.color === color ? 'ring-2 ring-offset-2 ring-blue-500' : ''
                  )}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Difficulty
            </label>
            <Select
              value={formData.difficulty}
              onChange={(e) => handleFieldChange('difficulty', e.target.value as any)}
              options={difficultyOptions}
              fullWidth
            />
          </div>
        </div>

        {/* Reminder Time */}
        <fieldset className="space-y-3">
          <legend className="text-sm font-medium text-slate-700 dark:text-slate-300">Daily reminder</legend>
          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={Boolean(formData.reminderTime)}
              onChange={(event) => {
                setNotificationWarning('');
                handleFieldChange('reminderTime', event.target.checked ? '09:00' : '');
              }}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            Enable a daily reminder
          </label>
          {formData.reminderTime && (() => {
            const timeParts = parseReminderTime(formData.reminderTime);
            const updateTimePart = (part: 'hour' | 'minute' | 'period', value: string) => {
              const nextParts = { ...timeParts, [part]: value };
              handleFieldChange('reminderTime', toStoredReminderTime(
                nextParts.hour,
                nextParts.minute,
                nextParts.period as 'AM' | 'PM'
              ));
            };

            return (
              <div className="space-y-2">
                <div className="grid grid-cols-[1fr_1fr_1fr_auto] items-end gap-2">
                  <label className="text-xs text-slate-600 dark:text-slate-400">
                    Hour
                    <select
                      aria-label="Reminder hour"
                      value={timeParts.hour}
                      onChange={event => updateTimePart('hour', event.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                    >
                      {Array.from({ length: 12 }, (_, index) => String(index + 1)).map(hour => (
                        <option key={hour} value={hour}>{hour}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs text-slate-600 dark:text-slate-400">
                    Minute
                    <select
                      aria-label="Reminder minute"
                      value={timeParts.minute}
                      onChange={event => updateTimePart('minute', event.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                    >
                      {Array.from({ length: 60 }, (_, minute) => String(minute).padStart(2, '0')).map(minute => (
                        <option key={minute} value={minute}>{minute}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs text-slate-600 dark:text-slate-400">
                    Period
                    <select
                      aria-label="Reminder AM or PM"
                      value={timeParts.period}
                      onChange={event => updateTimePart('period', event.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                    >
                      <option value="AM">AM</option>
                      <option value="PM">PM</option>
                    </select>
                  </label>
                  <span className="pb-2 text-sm font-medium text-slate-600 dark:text-slate-400">IST</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Uses India Standard Time (UTC+05:30). Keep Habitify open for browser reminders.
                </p>
              </div>
            );
          })()}
          {notificationWarning && (
            <p role="status" className="text-sm text-amber-700 dark:text-amber-300">{notificationWarning}</p>
          )}
        </fieldset>

        {/* Target Count and Unit (for measurable habits) */}
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Target Count (optional)"
            type="number"
            value={formData.targetCount || ''}
            onChange={(e) => handleFieldChange('targetCount', e.target.value ? parseInt(e.target.value) : undefined)}
            placeholder="e.g., 30"
            min="1"
            fullWidth
          />

          <Input
            label="Unit (optional)"
            value={formData.unit || ''}
            onChange={(e) => handleFieldChange('unit', e.target.value || undefined)}
            placeholder="e.g., minutes, pages"
            fullWidth
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-3 pt-4 border-t border-slate-200 dark:border-slate-700">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isSubmitting}
          >
            {habit ? 'Update Habit' : 'Create Habit'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default HabitForm;
