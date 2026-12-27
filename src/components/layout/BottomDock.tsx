/**
 * BottomDock Component
 * MacBook-style Dock:
 *  - icons magnify smoothly and follow the cursor (gaussian-like falloff, spring physics)
 *  - resting the cursor on an icon (dwell) opens a flyout with live stats + quick actions
 *  - works with touch drag on phones/tablets, respects reduced-motion
 */

import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { Home, CheckSquare, BarChart3, Brain, Settings, ListTodo, ArrowUpRight } from 'lucide-react';
import { clsx } from 'clsx';
import { useHabitStore, useTaskStore } from '../../store';
import { isToday } from '../../lib/utils/dateHelpers';

const DOCK_ITEMS = [
  { label: 'Home', icon: Home, path: '/dashboard' },
  { label: 'Habits', icon: CheckSquare, path: '/habits' },
  { label: 'Tasks', icon: ListTodo, path: '/tasks' },
  { label: 'Analytics', icon: BarChart3, path: '/analytics' },
  { label: 'AI Coach', icon: Brain, path: '/ai' },
  { label: 'Settings', icon: Settings, path: '/settings' },
];

type DockItem = (typeof DOCK_ITEMS)[number];

/* ---- magnification curve (distance from cursor -> 0..1 influence) ---- */
const FALLOFF_X = [-150, -90, -45, 0, 45, 90, 150];
const FALLOFF_T = [0, 0.12, 0.55, 1, 0.55, 0.12, 0];
const curve = (from: number, to: number) => FALLOFF_T.map(t => from + t * (to - from));

const METRICS = {
  regular: { size: curve(44, 78), icon: curve(20, 38), lift: curve(0, -10) },
  compact: { size: curve(38, 56), icon: curve(18, 28), lift: curve(0, -6) },
  flat: { size: curve(44, 44), icon: curve(20, 20), lift: curve(0, 0) },
  flatCompact: { size: curve(38, 38), icon: curve(18, 18), lift: curve(0, 0) },
};

const SPRING = { mass: 0.1, stiffness: 220, damping: 15 };
const DWELL_MS = 480;
const DWELL_MOVE_TOLERANCE = 4; // px of jitter allowed while "resting"

const SETTINGS_SHORTCUTS = [
  { label: 'Profile', tab: 'profile' },
  { label: 'Appearance', tab: 'appearance' },
  { label: 'Alerts', tab: 'notifications' },
  { label: 'Data', tab: 'data' },
];

/* ------------------------------ flyout ------------------------------ */

interface DockFlyoutProps {
  item: DockItem;
  onGo: (path: string) => void;
}

// Rendered only while open, so its store subscriptions cost nothing otherwise.
const DockFlyout = ({ item, onGo }: DockFlyoutProps) => {
  const activeHabits = useHabitStore(s => s.habits.filter(h => h.isActive).length);
  const totalLogs = useHabitStore(s => s.habitLogs.length);
  const doneToday = useHabitStore(s => {
    const ids = new Set<string>();
    for (const log of s.habitLogs) {
      if (log.completedAt && isToday(new Date(log.date))) ids.add(log.habitId);
    }
    return ids.size;
  });
  const openTasks = useTaskStore(s => s.tasks.filter(t => !t.completed).length);

  const info: Record<string, { stat: string; hint: string }> = {
    '/dashboard': {
      stat: `${doneToday} of ${activeHabits} habits done today`,
      hint: 'Focus timer, energy check-in & tasks',
    },
    '/habits': {
      stat: `${activeHabits} active ${activeHabits === 1 ? 'habit' : 'habits'}`,
      hint: 'Create, edit and organise routines',
    },
    '/tasks': {
      stat: `${openTasks} open ${openTasks === 1 ? 'task' : 'tasks'}`,
      hint: 'Your to-dos and quick notes',
    },
    '/analytics': {
      stat: `${totalLogs} total check-ins`,
      hint: 'Charts, heatmap & category mastery',
    },
    '/ai': {
      stat: 'Gemini AI Coach',
      hint: 'Suggestions, weekly insights & chat',
    },
    '/settings': {
      stat: 'Preferences & data',
      hint: 'Jump straight to a section:',
    },
  };
  const { stat, hint } = info[item.path] ?? { stat: item.label, hint: '' };
  const Icon = item.icon;

  return (
    <div className="w-52 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-slate-200/80 bg-white/95 p-3 text-left shadow-2xl shadow-slate-900/15 backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/95">
      <div className="flex items-center gap-2">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-cyan-500/25 to-violet-500/25 text-cyan-600 dark:text-cyan-300">
          <Icon className="h-4 w-4" />
        </span>
        <span className="text-sm font-semibold text-slate-900 dark:text-white">{item.label}</span>
      </div>
      <p className="mt-2 text-xs font-medium text-slate-800 dark:text-slate-100">{stat}</p>
      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{hint}</p>

      {item.path === '/settings' && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {SETTINGS_SHORTCUTS.map(s => (
            <button
              key={s.tab}
              type="button"
              onClick={() => onGo(`/settings?tab=${s.tab}`)}
              className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:bg-cyan-500/15 hover:text-cyan-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:text-cyan-300"
            >
              {s.label}
            </button>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => onGo(item.path)}
        className="mt-3 flex w-full items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 px-3 py-1.5 text-xs font-semibold text-white shadow-md shadow-cyan-500/20 transition-transform hover:scale-[1.02] active:scale-95"
      >
        Open {item.label}
        <ArrowUpRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};

/* ------------------------------- icon ------------------------------- */

interface DockIconProps {
  item: DockItem;
  isActive: boolean;
  mouseX: MotionValue<number>;
  align: 'left' | 'center' | 'right';
  compact: boolean;
  reduceMotion: boolean;
  onNavigate: (path: string) => void;
}

const DockIcon = ({ item, isActive, mouseX, align, compact, reduceMotion, onNavigate }: DockIconProps) => {
  const ref = useRef<HTMLButtonElement>(null);
  const [hovered, setHovered] = useState(false);
  const [open, setOpen] = useState(false);
  const dwellTimer = useRef<number | undefined>(undefined);
  const anchor = useRef({ x: 0, y: 0 });
  const Icon = item.icon;

  const metrics = reduceMotion
    ? compact ? METRICS.flatCompact : METRICS.flat
    : compact ? METRICS.compact : METRICS.regular;

  const distance = useTransform(mouseX, (val) => {
    const b = ref.current?.getBoundingClientRect();
    return b ? val - b.x - b.width / 2 : Infinity;
  });

  const size = useSpring(useTransform(distance, FALLOFF_X, metrics.size), SPRING);
  const iconSize = useSpring(useTransform(distance, FALLOFF_X, metrics.icon), SPRING);
  const y = useSpring(useTransform(distance, FALLOFF_X, metrics.lift), SPRING);

  const clearDwell = () => {
    if (dwellTimer.current !== undefined) window.clearTimeout(dwellTimer.current);
    dwellTimer.current = undefined;
  };

  const armDwell = (x: number, yPos: number) => {
    anchor.current = { x, y: yPos };
    clearDwell();
    dwellTimer.current = window.setTimeout(() => setOpen(true), DWELL_MS);
  };

  useEffect(() => clearDwell, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const go = (path: string) => {
    clearDwell();
    setOpen(false);
    setHovered(false);
    onNavigate(path);
  };

  return (
    <div
      className="relative flex flex-col items-center"
      onPointerEnter={(e) => {
        if (e.pointerType === 'touch') return;
        setHovered(true);
        armDwell(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (e.pointerType === 'touch' || open) return;
        // Restart the "resting" timer whenever the cursor actually moves
        const moved = Math.hypot(e.clientX - anchor.current.x, e.clientY - anchor.current.y);
        if (moved > DWELL_MOVE_TOLERANCE) armDwell(e.clientX, e.clientY);
      }}
      onPointerLeave={() => {
        clearDwell();
        setHovered(false);
        setOpen(false);
      }}
    >
      <AnimatePresence>
        {hovered && !open && (
          <motion.span
            initial={{ opacity: 0, y: 6, scale: 0.92 }}
            animate={{ opacity: 1, y: -4, scale: 1 }}
            exit={{ opacity: 0, y: 2, scale: 0.92 }}
            transition={{ duration: 0.1 }}
            className="pointer-events-none absolute bottom-full mb-3 whitespace-nowrap rounded-lg border border-slate-200/80 bg-slate-900/90 px-2.5 py-1 text-[11px] font-medium text-white shadow-lg dark:border-white/15 dark:bg-slate-800/95"
          >
            {item.label}
          </motion.span>
        )}

        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            // Keep the dock magnification frozen while the pointer is inside the flyout
            onPointerMove={(e) => e.stopPropagation()}
            style={{ transformOrigin: align === 'left' ? 'bottom left' : align === 'right' ? 'bottom right' : 'bottom center' }}
            className={clsx(
              // pb-3 is an invisible hover bridge so the pointer can travel from icon to flyout
              'absolute bottom-full z-50 pb-3',
              align === 'left' && 'left-0',
              align === 'right' && 'right-0',
              align === 'center' && 'left-1/2 -translate-x-1/2'
            )}
          >
            <DockFlyout item={item} onGo={go} />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        ref={ref}
        type="button"
        aria-label={item.label}
        onClick={() => go(item.path)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        style={{ width: size, height: size, y }}
        whileTap={{ scale: 0.9 }}
        className={clsx(
          'relative flex items-center justify-center rounded-2xl border outline-none transition-colors focus-visible:ring-2 focus-visible:ring-cyan-400',
          isActive
            ? 'border-cyan-400/60 bg-gradient-to-br from-cyan-500/30 to-violet-500/30 text-cyan-600 shadow-lg shadow-cyan-500/25 dark:text-cyan-300'
            : 'border-slate-200/80 bg-white/90 text-slate-600 hover:border-cyan-400/50 hover:text-slate-900 hover:shadow-lg hover:shadow-cyan-500/15 dark:border-white/10 dark:bg-slate-800/85 dark:text-slate-300 dark:hover:text-white'
        )}
      >
        <motion.span style={{ width: iconSize, height: iconSize }} className="flex items-center justify-center">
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

/* ------------------------------- dock ------------------------------- */

const BottomDock = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const mouseX = useMotionValue(Infinity);
  const reduceMotion = useReducedMotion() ?? false;
  const [compact, setCompact] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 479px)').matches
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 479px)');
    const onChange = (e: MediaQueryListEvent) => setCompact(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const releasePointer = () => mouseX.set(Infinity);

  return (
    <nav
      aria-label="Application Dock"
      onPointerDown={(e) => mouseX.set(e.clientX)}
      onPointerMove={(e) => mouseX.set(e.clientX)}
      onPointerLeave={releasePointer}
      onPointerCancel={releasePointer}
      onPointerUp={(e) => {
        // Mouse keeps hovering after a click; touch/pen lift means the gesture is over
        if (e.pointerType !== 'mouse') releasePointer();
      }}
      style={{ paddingBottom: 'max(0.45rem, env(safe-area-inset-bottom))' }}
      className="fixed bottom-3 left-1/2 z-40 flex h-[70px] max-w-[calc(100vw-1rem)] -translate-x-1/2 touch-none items-end gap-2 overflow-visible rounded-3xl border border-slate-200/80 bg-white/80 px-3 pt-2 shadow-2xl shadow-slate-900/10 backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/80 dark:shadow-black/40 sm:gap-3.5 sm:px-4"
    >
      {DOCK_ITEMS.map((item, index) => (
        <DockIcon
          key={item.path}
          item={item}
          isActive={location.pathname === item.path}
          mouseX={mouseX}
          align={index === 0 ? 'left' : index === DOCK_ITEMS.length - 1 ? 'right' : 'center'}
          compact={compact}
          reduceMotion={reduceMotion}
          onNavigate={navigate}
        />
      ))}
    </nav>
  );
};

export default BottomDock;
