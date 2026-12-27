/**
 * AnimatedBackdrop Component
 * Renders smooth 60fps Canvas particle/aurora effects, Ken Burns scenic transitions, or loop video backgrounds
 */

import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BACKDROP_OPTIONS, type BackdropId, type BackdropMode } from '../../lib/backdrops';

interface AnimatedBackdropProps {
  backdrop: BackdropId;
  mode: BackdropMode;
  customImageUrl: string;
  customVideoUrl: string;
}

const PARTICLE_COLORS: Record<BackdropId, string[]> = {
  aurora: ['rgba(6,182,212,0.45)', 'rgba(139,92,246,0.45)', 'rgba(16,185,129,0.35)'],
  nebula: ['rgba(217,70,239,0.45)', 'rgba(99,102,241,0.45)', 'rgba(236,72,153,0.35)'],
  forest: ['rgba(16,185,129,0.45)', 'rgba(20,184,166,0.4)', 'rgba(132,204,22,0.3)'],
  ocean: ['rgba(56,189,248,0.45)', 'rgba(37,99,235,0.4)', 'rgba(6,182,212,0.35)'],
  sunset: ['rgba(245,158,11,0.45)', 'rgba(244,63,94,0.4)', 'rgba(168,85,247,0.3)'],
  minimal: ['rgba(148,163,184,0.2)', 'rgba(100,116,139,0.15)'],
  custom: ['rgba(6,182,212,0.3)', 'rgba(139,92,246,0.3)'],
};

function sanitizeHttpUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : '';
  } catch {
    return '';
  }
}

const AnimatedBackdrop = ({
  backdrop,
  mode,
  customImageUrl,
  customVideoUrl,
}: AnimatedBackdropProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeOption = BACKDROP_OPTIONS.find(b => b.id === backdrop);

  useEffect(() => {
    if (mode !== 'animated') return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Soft blurry orbs don't need full resolution: render at 40% and let CSS upscale (~6x fewer pixels)
    const RENDER_SCALE = 0.4;
    const FRAME_MS = 1000 / 30;
    let animId = 0;
    let lastFrame = 0;

    const resize = () => {
      canvas.width = Math.max(1, Math.round(window.innerWidth * RENDER_SCALE));
      canvas.height = Math.max(1, Math.round(window.innerHeight * RENDER_SCALE));
    };
    resize();
    window.addEventListener('resize', resize);

    // Pre-render each orb gradient once into a sprite; per frame we only drawImage (very cheap)
    const palette = PARTICLE_COLORS[backdrop] || PARTICLE_COLORS.aurora;
    const sprites = palette.map(color => {
      const size = 256;
      const sprite = document.createElement('canvas');
      sprite.width = size;
      sprite.height = size;
      const sctx = sprite.getContext('2d');
      if (sctx) {
        const grad = sctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
        grad.addColorStop(0, color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        sctx.fillStyle = grad;
        sctx.fillRect(0, 0, size, size);
      }
      return sprite;
    });

    const orbs = Array.from({ length: 8 }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: (50 + Math.random() * 90) * RENDER_SCALE * 2,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      sprite: sprites[i % sprites.length],
    }));

    const render = (now: number) => {
      animId = window.requestAnimationFrame(render);
      if (document.hidden || now - lastFrame < FRAME_MS) return;
      lastFrame = now;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const orb of orbs) {
        orb.x += orb.vx;
        orb.y += orb.vy;
        if (orb.x < -orb.r) orb.x = canvas.width + orb.r;
        if (orb.x > canvas.width + orb.r) orb.x = -orb.r;
        if (orb.y < -orb.r) orb.y = canvas.height + orb.r;
        if (orb.y > canvas.height + orb.r) orb.y = -orb.r;
        ctx.drawImage(orb.sprite, orb.x - orb.r, orb.y - orb.r, orb.r * 2, orb.r * 2);
      }
    };

    animId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [backdrop, mode]);

  const safeImageUrl = sanitizeHttpUrl(customImageUrl);
  const safeVideoUrl = sanitizeHttpUrl(customVideoUrl);

  const staticStyle: React.CSSProperties =
    backdrop === 'custom' && safeImageUrl
      ? {
          backgroundImage: `url("${safeImageUrl}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }
      : activeOption?.layerStyle || {};

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <AnimatePresence mode="wait">
        {mode === 'video' && safeVideoUrl ? (
          <motion.video
            key={`video-${safeVideoUrl}`}
            src={safeVideoUrl}
            autoPlay
            loop
            muted
            playsInline
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.28 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
            className="h-full w-full object-cover"
          />
        ) : (
          <motion.div
            key={`${backdrop}-${mode}-${customImageUrl}`}
            initial={{ opacity: 0, scale: mode === 'slideshow' ? 1.04 : 1 }}
            animate={
              mode === 'slideshow'
                ? { opacity: backdrop === 'custom' ? 0.26 : 1, scale: [1, 1.08, 1] }
                : { opacity: backdrop === 'custom' ? 0.24 : 1, scale: 1 }
            }
            exit={{ opacity: 0 }}
            transition={
              mode === 'slideshow'
                ? { opacity: { duration: 0.6 }, scale: { duration: 24, repeat: Infinity, ease: 'easeInOut' } }
                : { duration: 0.5 }
            }
            style={staticStyle}
            className="absolute inset-0"
          />
        )}
      </AnimatePresence>

      {mode === 'animated' && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full opacity-70 dark:opacity-60"
        />
      )}
    </div>
  );
};

export default AnimatedBackdrop;
