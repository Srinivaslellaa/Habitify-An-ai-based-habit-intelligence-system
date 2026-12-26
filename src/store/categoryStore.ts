/**
 * Category Store
 * State management for categories using Zustand
 */

import { create } from 'zustand';
import { db } from '../lib/db';
import { deleteUserData, saveUserData, saveUserDataBatch } from '../lib/firestoreSync';
import type { Category, CategoryFormData } from '../types/category';
import { generateId } from '../lib/utils';
import { DEFAULT_CATEGORIES } from '../types/category';

export interface CategoryState {
  // State
  categories: Category[];
  selectedCategory: Category | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  loadCategories: () => Promise<void>;
  addCategory: (category: CategoryFormData) => Promise<Category>;
  updateCategory: (id: string, category: Partial<CategoryFormData>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  selectCategory: (category: Category | null) => void;
  getCategoryById: (id: string) => Category | undefined;
  getDefaultCategories: () => Category[];
  clearError: () => void;
}

export const useCategoryStore = create<CategoryState>((set, get) => ({
  // Initial state
  categories: [],
  selectedCategory: null,
  isLoading: false,
  error: null,

  // Load all categories from database
  loadCategories: async () => {
    set({ isLoading: true, error: null });
    try {
      const categories = await db.categories.toArray();
      
      // If no categories exist, seed default ones
      if (categories.length === 0) {
        const defaultCategories: Category[] = DEFAULT_CATEGORIES.map((category, index) => ({
          ...category,
          id: `cat-${index + 1}`,
          habits: [],
          createdAt: new Date()
        }));
        await saveUserDataBatch(defaultCategories.map(data => ({ collection: 'categories' as const, data })));
        await db.categories.bulkAdd(defaultCategories);
        set({ categories: defaultCategories, isLoading: false });
      } else {
        set({ categories, isLoading: false });
      }
    } catch (error) {
      set({
        error: 'Failed to load categories',
        isLoading: false
      });
      console.error('Error loading categories:', error);
    }
  },

  // Add a new category
  addCategory: async (categoryData: CategoryFormData) => {
    set({ isLoading: true, error: null });
    try {
      const newCategory: Category = {
        id: generateId(),
        ...categoryData,
        isDefault: false,
        habits: [],
        createdAt: new Date()
      };

      await saveUserData('categories', newCategory.id, newCategory);
      await db.categories.add(newCategory);

      set(state => ({
        categories: [...state.categories, newCategory],
        isLoading: false
      }));
      
      return newCategory;
    } catch (error) {
      set({
        error: 'Failed to add category',
        isLoading: false
      });
      console.error('Error adding category:', error);
      throw error;
    }
  },

  // Update an existing category
  updateCategory: async (id: string, categoryData: Partial<CategoryFormData>) => {
    set({ isLoading: true, error: null });
    try {
      const existingCategory = await db.categories.get(id);
      if (!existingCategory) {
        throw new Error('Category not found');
      }

      const updatedCategory: Category = {
        ...existingCategory,
        ...categoryData
      };

      await saveUserData('categories', id, updatedCategory);
      await db.categories.put(updatedCategory);

      set(state => ({
        categories: state.categories.map(c => 
          c.id === id ? updatedCategory : c
        ),
        isLoading: false
      }));
    } catch (error) {
      set({
        error: 'Failed to update category',
        isLoading: false
      });
      console.error('Error updating category:', error);
      throw error;
    }
  },

  // Delete a category
  deleteCategory: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const category = get().categories.find(c => c.id === id);
      
      // Prevent deletion of default categories with habits
      if (category?.isDefault && category.habits.length > 0) {
        throw new Error('Cannot delete default category with existing habits');
      }

      await deleteUserData('categories', id);
      // Remove category from database
      await db.categories.delete(id);

      set(state => ({
        categories: state.categories.filter(c => c.id !== id),
        selectedCategory: state.selectedCategory?.id === id ? null : state.selectedCategory,
        isLoading: false
      }));
    } catch (error) {
      set({
        error: 'Failed to delete category',
        isLoading: false
      });
      console.error('Error deleting category:', error);
      throw error;
    }
  },

  // Select a category
  selectCategory: (category: Category | null) => {
    set({ selectedCategory: category });
  },

  // Get category by ID
  getCategoryById: (id: string) => {
    return get().categories.find(c => c.id === id);
  },

  // Get default categories
  getDefaultCategories: () => {
    return get().categories.filter(c => c.isDefault);
  },

  // Clear error state
  clearError: () => {
    set({ error: null });
  }
}));
