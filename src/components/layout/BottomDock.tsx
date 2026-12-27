/**
 * BottomDock Component
 * Glassmorphic bottom navigation dock with macOS-style spring magnification
 */

import { useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { Home, CheckSquare, BarChart3, Brain, Settings, ListTodo } from 'lucide-react';
import { clsx } from 'clsx';

const DOCK_ITEMS = [
  { label: 'Home', icon: Home, path: '/dashboard' },
  { label: 'Habits', icon: CheckSquare, path: '/habits' },
  { label: 'Tasks', icon: ListTodo, path: '/tasks' },
  { label: 'Analytics', icon: BarChart3, path: '/analytics' },
  { label: 'AI', icon: Brain, path: '/ai' },
  { label: 'Settings', icon: Settings, path: '/settings' },
];

interface DockButtonProps {
  item: (typeof DOCK_ITEMS)[number];
  isActive: boolean;
  mouseX: MotionValue<number>;
  onSelect: () => void;
}

const DockButton = ({ item, isActive, mouseX, onSelect }: DockButtonProps) => {
  const ref = useRef<HTMLButtonElement>(null);
  const Icon = item.icon;

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const rawScale = useTransform(distance, [-110, 0, 110], [1, 1.38, 1]);
  const rawY = useTransform(distance, [-110, 0, 110], [0, -8, 0]);
  const scale = useSpring(rawScale, { mass: 0.1, stiffness: 220, damping: 16 });
  const y = useSpring(rawY, { mass: 0.1, stiffness: 220, damping: 16 });

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={onSelect}
      style={{ scale, y }}
      whileTap={{ scale: 1.25, y: -6 }}
      transition={{ type: 'spring', stiffness: 360, damping: 20 }}
      className={clsx(
        'relative flex flex-1 flex-col items-center gap-0.5 rounded-xl px-1.5 py-1.5 text-[10px] font-medium transition-colors sm:px-3 sm:text-[11px]',
        isActive ? 'text-cyan-600 dark:text-cyan-300' : 'text-slate-500 dark:text-slate-400'
      )}
    >
      {isActive && (
        <motion.span
          layoutId="mobile-dock-pill"
          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          className="absolute inset-0 rounded-xl bg-cyan-500/15"
        />
      )}
      <Icon className="relative z-10 h-4 w-4" />
      <span className="relative z-10">{item.label}</span>
    </motion.button>
  );
};

const BottomDock = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const mouseX = useMotionValue(Infinity);

  return (
    <nav
      aria-label="Mobile navigation"
      onMouseMove={(e) => mouseX.set(e.pageX)}
      onMouseLeave={() => mouseX.set(Infinity)}
      style={{ paddingBottom: 'max(0.375rem, env(safe-area-inset-bottom))' }}
      className="fixed bottom-2.5 left-1/2 z-40 flex w-[calc(100vw-1rem)] max-w-md -translate-x-1/2 items-end justify-around overflow-visible rounded-2xl border border-slate-200/80 bg-white/90 px-1.5 pt-1.5 shadow-xl backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/90 lg:hidden"
    >
      {DOCK_ITEMS.map((item) => (
        <DockButton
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
