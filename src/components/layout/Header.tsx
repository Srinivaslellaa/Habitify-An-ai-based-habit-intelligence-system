/**
 * Header Component
 * Main application header with navigation and theme toggle
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Menu, X, Sun, Moon, User, Settings, LogOut, Search, Sparkles } from 'lucide-react';
import { clsx } from 'clsx';
import { useUIStore, useUserStore } from '../../store';
import { BACKDROP_OPTIONS } from '../../lib/backdrops';
import Button from '../common/Button';

interface HeaderProps {
  onOpenCommandPalette?: () => void;
}

const Header = ({ onOpenCommandPalette }: HeaderProps) => {
  const navigate = useNavigate();
  const { theme, setTheme, sidebarOpen, toggleSidebar, backdrop, setBackdrop } = useUIStore();
  const { user, logout } = useUserStore();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const cycleBackdrop = () => {
    const idx = BACKDROP_OPTIONS.findIndex(b => b.id === backdrop);
    const next = BACKDROP_OPTIONS[(idx + 1) % BACKDROP_OPTIONS.length];
    setBackdrop(next.id);
  };

  // Apply theme on mount and when theme changes
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Apply initial theme on mount
  useEffect(() => {
    const initialTheme = useUIStore.getState().theme;
    if (initialTheme === 'dark') {
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
  };

  const openSettingsTab = (tab: 'profile' | 'appearance') => {
    setShowUserMenu(false);
    navigate(`/settings?tab=${tab}`);
  };

  const handleSignOut = () => {
    setShowUserMenu(false);
    void logout().catch(error => console.error('Failed to sign out:', error));
  };

  return (
    <header
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
      className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/80 backdrop-blur-md dark:border-slate-700/80 dark:bg-slate-800/80"
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Left side - Logo and menu toggle */}
          <div className="flex items-center space-x-4">
            <button
              onClick={toggleSidebar}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              {sidebarOpen ? (
                <X className="w-5 h-5 text-slate-600 dark:text-slate-400" />
              ) : (
                <Menu className="w-5 h-5 text-slate-600 dark:text-slate-400" />
              )}
            </button>
            
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center space-x-2"
            >
              <img 
                src="/logo.jpg" 
                alt="Habitify Logo" 
                className="w-8 h-8 rounded-lg object-contain"
              />
              <span className="text-xl font-bold text-slate-900 dark:text-white hidden sm:block">
                Habitify
              </span>
            </motion.div>
          </div>

          {/* Right side - Actions */}
          <div className="flex items-center space-x-2">
            {onOpenCommandPalette && (
              <button
                type="button"
                onClick={onOpenCommandPalette}
                aria-label="Quick Search"
                className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2 text-xs font-medium text-slate-500 transition-colors hover:border-slate-300 hover:text-slate-800 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-400 dark:hover:text-slate-200 sm:px-3 sm:py-1.5"
              >
                <Search className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                <span className="hidden sm:inline">Quick Search</span>
                <kbd className="hidden rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] dark:bg-slate-800 sm:inline">Ctrl K</kbd>
              </button>
            )}
            {/* Environment Backdrop Cycler */}
            <Button
              variant="ghost"
              size="sm"
              onClick={cycleBackdrop}
              title={`Environment: ${BACKDROP_OPTIONS.find(b => b.id === backdrop)?.name || 'Custom'} (click to switch)`}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300"
            >
              <Sparkles className="h-4 w-4 text-cyan-500" />
              <span className="hidden md:inline">{BACKDROP_OPTIONS.find(b => b.id === backdrop)?.name || 'Custom'}</span>
            </Button>

            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleTheme}
              className="relative"
            >
              {theme === 'dark' ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </Button>

            {/* User Menu */}
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center space-x-2"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 font-medium text-white dark:bg-slate-600">
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </div>
                <span className="hidden sm:block text-slate-900 dark:text-white">
                  {user?.name || 'User'}
                </span>
              </Button>

              {/* User Dropdown */}
              {showUserMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 py-2 z-50"
                >
                  <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-700">
                    <p className="font-medium text-slate-900 dark:text-white">
                      {user?.name || 'User'}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {user?.email || 'user@example.com'}
                    </p>
                  </div>
                  <button
                    onClick={() => openSettingsTab('profile')}
                    className="w-full px-4 py-2 text-left text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center space-x-2"
                  >
                    <User className="w-4 h-4" />
                    <span>Profile</span>
                  </button>
                  <button
                    onClick={() => openSettingsTab('appearance')}
                    className="w-full px-4 py-2 text-left text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center space-x-2"
                  >
                    <Settings className="w-4 h-4" />
                    <span>Settings</span>
                  </button>
                  <div className="my-1 border-t border-slate-200 dark:border-slate-700" />
                  <button
                    onClick={handleSignOut}
                    className="w-full px-4 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center space-x-2"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign out</span>
                  </button>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
