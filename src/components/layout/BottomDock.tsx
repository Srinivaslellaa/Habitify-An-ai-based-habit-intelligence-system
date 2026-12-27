/**
 * BottomDock Component
 * MacBook-style floating Dock with smooth cursor-proximity magnification and vertical lift
 */

import { useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { Home, CheckSquare, BarChart3, Brain, Settings, ListTodo } from 'lucide-react';
import { clsx } from 'clsx';

const DOCK_ITEMS = [
  { label: 'Home', icon: Home, path: '/dashboard' },
  { label: 'Habits', icon: CheckSquare, path: '/habits' },
  { label: 'Tasks', icon: ListTodo, path: '/tasks' },
  { label: 'Analytics', icon: BarChart3, path: '/analytics' },
  { label: 'AI Coach', icon: Brain, path: '/ai' },
  { label: 'Settings', icon: Settings, path: '/settings' },
];

interface DockIconProps {
  item: (typeof DOCK_ITEMS)[number];
  isActive: boolean;
  mouseX: MotionValue<number>;
  onSelect: () => void;
}

const DockIcon = ({ item, isActive, mouseX, onSelect }: DockIconProps) => {
  const ref = useRef<HTMLButtonElement>(null);
  const [hovered, setHovered] = useState(false);
  const Icon = item.icon;

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const widthSync = useTransform(distance, [-100, 0, 100], [44, 78, 44]);
  const width = useSpring(widthSync, { mass: 0.1, stiffness: 200, damping: 14 });

  const iconSync = useTransform(distance, [-100, 0, 100], [20, 38, 20]);
  const iconSize = useSpring(iconSync, { mass: 0.1, stiffness: 200, damping: 14 });

  const liftSync = useTransform(distance, [-100, 0, 100], [0, -10, 0]);
  const y = useSpring(liftSync, { mass: 0.1, stiffness: 200, damping: 14 });

  return (
    <div className="relative flex flex-col items-center">
      <AnimatePresence>
        {hovered && (
          <motion.span
            initial={{ opacity: 0, y: 6, scale: 0.9 }}
            animate={{ opacity: 1, y: -6, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.9 }}
            transition={{ duration: 0.12 }}
            className="pointer-events-none absolute -top-11 whitespace-nowrap rounded-lg border border-slate-200/80 bg-slate-900/90 px-2.5 py-1 text-[11px] font-medium text-white shadow-lg backdrop-blur-md dark:border-white/15 dark:bg-slate-800/95"
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>

      <motion.button
        ref={ref}
        type="button"
        aria-label={item.label}
        onClick={onSelect}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{ width, height: width, y }}
        whileTap={{ scale: 0.9 }}
        className={clsx(
          'relative flex items-center justify-center rounded-2xl border transition-colors',
          isActive
            ? 'border-cyan-400/60 bg-gradient-to-br from-cyan-500/30 to-violet-500/30 text-cyan-600 shadow-lg shadow-cyan-500/25 dark:text-cyan-300'
            : 'border-slate-200/80 bg-white/85 text-slate-600 hover:border-cyan-400/50 hover:text-slate-900 hover:shadow-lg hover:shadow-cyan-500/15 dark:border-white/10 dark:bg-slate-800/85 dark:text-slate-300 dark:hover:text-white'
        )}
      >
        <motion.span
          style={{ width: iconSize, height: iconSize }}
          className="flex items-center justify-center"
        >
          <Icon className="h-full w-full" />
        </motion.span>
      </motion.button>

      <span
        className={clsx(
          'mt-1 h-1 w-1 rounded-full transition-opacity duration-200',
          isActive ? 'bg-cyan-500 opacity-100' : 'opacity-0'
        )}
      />
    </div>
  );
};

const BottomDock = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const mouseX = useMotionValue(Infinity);

  return (
    <nav
      aria-label="Application Dock"
      onMouseMove={(e) => mouseX.set(e.clientX)}
      onMouseLeave={() => mouseX.set(Infinity)}
      style={{ paddingBottom: 'max(0.45rem, env(safe-area-inset-bottom))' }}
      className="fixed bottom-3 left-1/2 z-40 flex h-[70px] max-w-[calc(100vw-1rem)] -translate-x-1/2 items-end gap-2.5 overflow-visible rounded-3xl border border-slate-200/80 bg-white/75 px-3.5 pt-2 shadow-2xl shadow-slate-900/10 backdrop-blur-2xl dark:border-white/15 dark:bg-slate-900/75 dark:shadow-black/40 sm:gap-3.5 sm:px-4"
    >
      {DOCK_ITEMS.map((item) => (
        <DockIcon
          key={item.path}
          item={item}
          isActive={location.pathname === item.path}
          mouseX={mouseX}
          onSelect={() => navigate(item.path)}
        />
      ))}
    </nav>
  );
};

export default BottomDock;
