/**
 * Sidebar Component
 * Main navigation sidebar with menu items
 */

import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, CheckSquare, BarChart3, Brain, Settings, LogOut, ListTodo } from 'lucide-react';
import { clsx } from 'clsx';
import { useUIStore, useUserStore } from '../../store';

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  path: string;
  disabled?: boolean;
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: Home, path: '/dashboard' },
  { id: 'habits', label: 'Habits', icon: CheckSquare, path: '/habits' },
  { id: 'tasks', label: 'Tasks', icon: ListTodo, path: '/tasks' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, path: '/analytics' },
  { id: 'ai', label: 'AI Coach', icon: Brain, path: '/ai' },
  { id: 'settings', label: 'Settings', icon: Settings, path: '/settings' },
];

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { sidebarOpen } = useUIStore();
  const { logout } = useUserStore();

  useEffect(() => {
    const mobileQuery = window.matchMedia('(max-width: 1023px)');
    const closeSidebarOnMobile = (event: MediaQueryListEvent) => {
      if (event.matches && useUIStore.getState().sidebarOpen) {
        useUIStore.getState().toggleSidebar();
      }
    };

    mobileQuery.addEventListener('change', closeSidebarOnMobile);
    return () => mobileQuery.removeEventListener('change', closeSidebarOnMobile);
  }, []);

  const handleNavClick = (path: string) => {
    navigate(path);
    // Close sidebar on mobile after navigation
    if (window.innerWidth < 1024) {
      useUIStore.getState().toggleSidebar();
    }
  };

  return (
    <AnimatePresence>
      {sidebarOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => useUIStore.getState().toggleSidebar()}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          />

          {/* Sidebar */}
          <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed left-0 top-0 bottom-0 w-64 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 z-50 lg:static lg:z-30 lg:shrink-0"
          >
            <div className="flex flex-col h-full">
              {/* Logo */}
              <div className="flex items-center space-x-3 p-6 border-b border-slate-200 dark:border-slate-700">
                <img 
                  src="/logo.jpg" 
                  alt="Habitify Logo" 
                  className="w-10 h-10 rounded-lg object-contain"
                />
                <div>
                  <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                    Habitify
                  </h1>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    AI-Powered Tracker
                  </p>
                </div>
              </div>

              {/* Navigation */}
              <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path || (item.path === '/dashboard' && location.pathname === '/');

                  return (
                    <button
                      key={item.id}
                      onClick={() => !item.disabled && handleNavClick(item.path)}
                      disabled={item.disabled}
                      className={clsx(
                        'relative w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all',
                        item.disabled
                          ? 'text-slate-400 cursor-not-allowed'
                          : isActive
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                      )}
                    >
                      {isActive && !item.disabled && (
                        <motion.span
                          layoutId="sidebar-active-pill"
                          transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                          className="absolute inset-0 rounded-xl border border-cyan-500/25 bg-gradient-to-r from-cyan-500/15 to-violet-500/15 dark:border-cyan-400/25"
                        />
                      )}
                      <Icon className={clsx('relative z-10 w-5 h-5', isActive && !item.disabled ? 'text-cyan-600 dark:text-cyan-400' : '')} />
                      <span className={clsx('relative z-10 font-medium', isActive && !item.disabled ? 'text-cyan-700 dark:text-cyan-300' : '')}>{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              {/* User Section */}
              <div className="p-4 border-t border-slate-200 dark:border-slate-700">
                <button
                  onClick={logout}
                  className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 transition-all"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="font-medium">Logout</span>
                </button>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

export default Sidebar;
