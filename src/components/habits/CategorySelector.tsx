/**
 * CategorySelector Component
 * Allows users to select and filter by habit categories
 */

import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import { useCategoryStore } from '../../store';
import type { Category } from '../../types/category';

interface CategorySelectorProps {
  selectedCategoryId?: string;
  onSelectCategory: (categoryId: string) => void;
  showAll?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const CategorySelector = ({ 
  selectedCategoryId, 
  onSelectCategory, 
  showAll = true,
  size = 'md' 
}: CategorySelectorProps) => {
  const { categories } = useCategoryStore();

  const sizes = {
    sm: 'text-sm p-2',
    md: 'text-base p-3',
    lg: 'text-lg p-4'
  };

  const categoriesToShow = showAll 
    ? [{ id: '', name: 'All', icon: '🎯', color: '#64748b', isDefault: true }, ...categories]
    : categories;

  return (
    <div className="flex flex-wrap gap-2">
      {categoriesToShow.map((category) => (
        <motion.button
          key={category.id}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onSelectCategory(category.id)}
          className={clsx(
            'flex items-center space-x-2 rounded-lg border-2 transition-all',
            sizes[size],
            selectedCategoryId === category.id
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
              : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:hover:border-slate-600'
          )}
          style={
            selectedCategoryId === category.id 
              ? { borderColor: category.color }
              : undefined
          }
        >
          <span className="text-xl">{category.icon}</span>
          <span className="font-medium text-slate-900 dark:text-white">
            {category.name}
          </span>
        </motion.button>
      ))}
    </div>
  );
};

export default CategorySelector;
