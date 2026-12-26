/**
 * FocusTimer Component
 * Futuristic customizable habit timer (Countdown & Stopwatch) with Web Audio ambient soundscape
 */

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, Timer, CheckCircle2, Volume2, VolumeX } from 'lucide-react';
import { clsx } from 'clsx';
import toast from 'react-hot-toast';
import { useHabitStore, useUIStore } from '../../store';
import Button from '../common/Button';

const PRESETS = [
  { label: '5m', minutes: 5 },
  { label: '15m', minutes: 15 },
  { label: '25m', minutes: 25 },
  { label: '45m', minutes: 45 },
];

const FocusTimer = () => {
  const { habits, completeHabit } = useHabitStore();
  const { focusTargetHabitId, focusAutoStart, clearFocusAutoStart } = useUIStore();
  const activeHabits = habits.filter(h => h.isActive);

  const [mode, setMode] = useState<'countdown' | 'stopwatch'>('countdown');
  const [selectedMinutes, setSelectedMinutes] = useState(25);
  const [customInput, setCustomInput] = useState('25');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [ambientOn, setAmbientOn] = useState(false);
  const [selectedHabitId, setSelectedHabitId] = useState('');
  const [completedSession, setCompletedSession] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (!selectedHabitId && activeHabits.length > 0) {
      setSelectedHabitId(activeHabits[0].id);
    }
  }, [activeHabits, selectedHabitId]);

  useEffect(() => {
    if (focusTargetHabitId && focusAutoStart) {
      setSelectedHabitId(focusTargetHabitId);
      setCompletedSession(false);
      if (mode === 'countdown') {
        setSecondsLeft(selectedMinutes * 60);
      } else {
        setElapsedSeconds(0);
      }
      setIsRunning(true);
      clearFocusAutoStart();
    }
  }, [focusTargetHabitId, focusAutoStart, clearFocusAutoStart, mode, selectedMinutes]);

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      if (mode === 'stopwatch') {
        setElapsedSeconds(prev => prev + 1);
      } else {
        setSecondsLeft(prev => {
          if (prev <= 1) {
            setIsRunning(false);
            setCompletedSession(true);
            toast.success('Focus session complete! Great work.');
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, mode]);

  useEffect(() => {
    if (!ambientOn) {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
      return;
    }

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 2.5;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 380;

      const gain = ctx.createGain();
      gain.gain.value = 0.14;

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start();

      audioCtxRef.current = ctx;
    } catch {
      toast.error('Audio context not supported in this browser');
      setAmbientOn(false);
    }

    return () => {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };
  }, [ambientOn]);

  const selectPreset = (minutes: number) => {
    setMode('countdown');
    setIsRunning(false);
    setCompletedSession(false);
    setSelectedMinutes(minutes);
    setCustomInput(String(minutes));
    setSecondsLeft(minutes * 60);
  };

  const applyCustomMinutes = () => {
    const parsed = Math.max(1, Math.min(180, Math.round(Number(customInput) || 25)));
    selectPreset(parsed);
  };

  const switchMode = (nextMode: 'countdown' | 'stopwatch') => {
    setIsRunning(false);
    setCompletedSession(false);
    setMode(nextMode);
    if (nextMode === 'countdown') {
      setSecondsLeft(selectedMinutes * 60);
    } else {
      setElapsedSeconds(0);
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setCompletedSession(false);
    if (mode === 'countdown') {
      setSecondsLeft(selectedMinutes * 60);
    } else {
      setElapsedSeconds(0);
    }
  };

  const handleCompleteLinkedHabit = async () => {
    if (!selectedHabitId) return;
    try {
      await completeHabit(selectedHabitId, new Date());
      const habitName = activeHabits.find(h => h.id === selectedHabitId)?.name || 'Habit';
      toast.success(`Marked "${habitName}" complete!`);
      setCompletedSession(false);
      setIsRunning(false);
    } catch {
      toast.error('Could not update habit');
    }
  };

  const totalSeconds = selectedMinutes * 60;
  const displaySeconds = mode === 'countdown' ? secondsLeft : elapsedSeconds;
  const progress =
    mode === 'countdown'
      ? totalSeconds > 0 ? ((totalSeconds - secondsLeft) / totalSeconds) * 100 : 0
      : ((elapsedSeconds % 60) / 60) * 100;
  const mins = String(Math.floor(displaySeconds / 60)).padStart(2, '0');
  const secs = String(displaySeconds % 60).padStart(2, '0');
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white/80 p-5 shadow-lg shadow-cyan-500/5 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70"
    >
      <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-cyan-500/10 blur-2xl" />
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
            <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
              <defs>
                <linearGradient id="focus-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#06b6d4" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>
              <circle
                cx="48"
                cy="48"
                r={radius}
                fill="none"
                strokeWidth="6"
                className="stroke-slate-200 dark:stroke-slate-800"
              />
              <motion.circle
                cx="48"
                cy="48"
                r={radius}
                fill="none"
                strokeWidth="6"
                strokeLinecap="round"
                stroke="url(#focus-ring-grad)"
                strokeDasharray={circumference}
                animate={{ strokeDashoffset }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
              />
            </svg>
            <span className="absolute font-mono text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              {mins}:{secs}
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Timer className="h-4 w-4 text-cyan-500" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                Customizable Habit Timer
              </h3>
              {isRunning && (
                <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-cyan-500" />
              )}
              <div className="ml-1 inline-flex rounded-lg bg-slate-100 p-0.5 text-[11px] dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => switchMode('countdown')}
                  className={clsx(
                    'rounded-md px-2 py-0.5 font-medium transition-all',
                    mode === 'countdown' ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white' : 'text-slate-500'
                  )}
                >
                  Timer
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('stopwatch')}
                  className={clsx(
                    'rounded-md px-2 py-0.5 font-medium transition-all',
                    mode === 'stopwatch' ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white' : 'text-slate-500'
                  )}
                >
                  Stopwatch
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {PRESETS.map(preset => (
                <button
                  key={preset.minutes}
                  type="button"
                  onClick={() => selectPreset(preset.minutes)}
                  className={clsx(
                    'rounded-lg px-2.5 py-1 text-xs font-semibold transition-all',
                    mode === 'countdown' && selectedMinutes === preset.minutes
                      ? 'bg-gradient-to-r from-cyan-500 to-violet-500 text-white shadow-sm shadow-cyan-500/25'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  )}
                >
                  {preset.label}
                </button>
              ))}
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min={1}
                  max={180}
                  aria-label="Custom minutes"
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  onBlur={applyCustomMinutes}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') applyCustomMinutes();
                  }}
                  className="w-14 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-800 outline-none focus:border-cyan-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                />
                <span className="text-[11px] text-slate-500">min</span>
              </div>
              <button
                type="button"
                onClick={() => setAmbientOn(a => !a)}
                title="Toggle ambient focus soundscape"
                className={clsx(
                  'ml-1 inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-all',
                  ambientOn
                    ? 'bg-cyan-500/15 text-cyan-600 ring-1 ring-cyan-500/40 dark:text-cyan-300'
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400'
                )}
              >
                {ambientOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                <span>Sound</span>
              </button>
            </div>

            {activeHabits.length > 0 && (
              <select
                aria-label="Link habit to focus session"
                value={selectedHabitId}
                onChange={(e) => setSelectedHabitId(e.target.value)}
                className="w-full max-w-xs rounded-lg border border-slate-200 bg-slate-50/90 px-2.5 py-1.5 text-xs text-slate-700 outline-none focus:border-cyan-500 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200"
              >
                {activeHabits.map(h => (
                  <option key={h.id} value={h.id}>
                    Focus on: {h.name}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setCompletedSession(false);
              setIsRunning(r => !r);
            }}
            className="flex items-center gap-1.5 bg-gradient-to-r from-cyan-500 to-violet-600 text-white shadow-md shadow-cyan-500/20 hover:from-cyan-600 hover:to-violet-700"
          >
            {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            <span>
              {isRunning
                ? 'Pause'
                : (mode === 'countdown' ? secondsLeft < totalSeconds && secondsLeft > 0 : elapsedSeconds > 0)
                  ? 'Resume'
                  : 'Start Focus'}
            </span>
          </Button>
          <Button variant="secondary" size="sm" onClick={handleReset} aria-label="Reset timer">
            <RotateCcw className="h-4 w-4" />
          </Button>
          {(completedSession || (mode === 'stopwatch' && elapsedSeconds > 0)) && selectedHabitId && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void handleCompleteLinkedHabit()}
              className="flex items-center gap-1.5 border border-emerald-500/40 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Finish & Mark Done</span>
            </Button>
          )}
        </div>
      </div>
    </motion.section>
  );
};

export default FocusTimer;
