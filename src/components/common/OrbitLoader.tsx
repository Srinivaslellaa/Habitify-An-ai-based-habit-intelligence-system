/**
 * OrbitLoader Component
 * Concentric orbital rings with glowing colored spheres rotating in circular paths
 */

import { motion } from 'framer-motion';

interface OrbitLoaderProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

const OrbitLoader = ({ label = 'Loading Habitify...', size = 'lg' }: OrbitLoaderProps) => {
  const scale = size === 'sm' ? 0.55 : size === 'md' ? 0.78 : 1;

  return (
    <div className="flex flex-col items-center justify-center gap-5 select-none" role="status" aria-live="polite">
      <div
        className="relative flex items-center justify-center"
        style={{ width: 136 * scale, height: 136 * scale }}
      >
        {/* Ambient center glow */}
        <div className="absolute h-20 w-20 rounded-full bg-cyan-500/20 blur-xl animate-pulse" />

        {/* Outer Ring - Cyan orb (clockwise) */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 rounded-full border border-cyan-500/25"
        >
          <span className="absolute -top-1.5 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-cyan-400 shadow-[0_0_14px_rgba(34,211,238,0.95)]" />
        </motion.div>

        {/* Middle Ring - Violet orb (counter-clockwise) */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-3.5 rounded-full border border-violet-500/30"
        >
          <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-violet-500 shadow-[0_0_14px_rgba(139,92,246,0.95)]" />
        </motion.div>

        {/* Inner Ring - Emerald & Amber twin orbs (fast clockwise) */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-7 rounded-full border border-emerald-400/30"
        >
          <span className="absolute -left-1 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.95)]" />
          <span className="absolute -right-1 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.95)]" />
        </motion.div>

        {/* Center Core */}
        <motion.div
          animate={{ scale: [0.92, 1.06, 0.92] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="relative flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-violet-600 shadow-lg shadow-cyan-500/30"
        >
          <img
            src="/logo.jpg"
            alt="Habitify"
            className="h-7 w-7 rounded-full object-cover"
          />
        </motion.div>
      </div>

      {label && (
        <motion.p
          animate={{ opacity: [0.55, 1, 0.55] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          className="text-sm font-medium tracking-wide text-slate-600 dark:text-slate-300"
        >
          {label}
        </motion.p>
      )}
    </div>
  );
};

export default OrbitLoader;
