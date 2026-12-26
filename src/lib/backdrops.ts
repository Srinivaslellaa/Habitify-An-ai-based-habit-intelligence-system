/**
 * Dynamic Scenic & Futuristic Backdrops
 * Persisted environment themes with smooth transitions and custom image URL support
 */

export type BackdropId = 'aurora' | 'nebula' | 'forest' | 'ocean' | 'sunset' | 'minimal' | 'custom';
export type BackdropMode = 'animated' | 'slideshow' | 'video' | 'static';

export interface BackdropOption {
  id: BackdropId;
  name: string;
  subtitle: string;
  previewClass: string;
  layerStyle: React.CSSProperties;
}

export const BACKDROP_OPTIONS: BackdropOption[] = [
  {
    id: 'aurora',
    name: 'Cyber Aurora',
    subtitle: 'Cyan & violet polar glow',
    previewClass: 'bg-gradient-to-br from-cyan-500 via-indigo-600 to-violet-700',
    layerStyle: {
      backgroundImage:
        'radial-gradient(at 10% 15%, rgba(6, 182, 212, 0.24) 0px, transparent 50%), radial-gradient(at 88% 12%, rgba(139, 92, 246, 0.24) 0px, transparent 48%), radial-gradient(at 50% 90%, rgba(16, 185, 129, 0.16) 0px, transparent 55%)',
    },
  },
  {
    id: 'nebula',
    name: 'Midnight Nebula',
    subtitle: 'Deep space magenta & indigo',
    previewClass: 'bg-gradient-to-br from-fuchsia-600 via-purple-800 to-slate-950',
    layerStyle: {
      backgroundImage:
        'radial-gradient(at 20% 20%, rgba(217, 70, 239, 0.22) 0px, transparent 50%), radial-gradient(at 80% 75%, rgba(99, 102, 241, 0.25) 0px, transparent 55%), radial-gradient(at 50% 0%, rgba(236, 72, 153, 0.15) 0px, transparent 45%)',
    },
  },
  {
    id: 'forest',
    name: 'Emerald Mist',
    subtitle: 'Calm botanical & sage',
    previewClass: 'bg-gradient-to-br from-emerald-500 via-teal-700 to-slate-900',
    layerStyle: {
      backgroundImage:
        'radial-gradient(at 15% 15%, rgba(16, 185, 129, 0.22) 0px, transparent 52%), radial-gradient(at 85% 80%, rgba(20, 184, 166, 0.2) 0px, transparent 52%), radial-gradient(at 55% 40%, rgba(132, 204, 22, 0.1) 0px, transparent 50%)',
    },
  },
  {
    id: 'ocean',
    name: 'Pacific Horizon',
    subtitle: 'Crisp sky & deep cobalt',
    previewClass: 'bg-gradient-to-br from-sky-400 via-blue-600 to-indigo-900',
    layerStyle: {
      backgroundImage:
        'radial-gradient(at 0% 20%, rgba(56, 189, 248, 0.24) 0px, transparent 50%), radial-gradient(at 95% 25%, rgba(37, 99, 235, 0.22) 0px, transparent 50%), radial-gradient(at 45% 95%, rgba(6, 182, 212, 0.18) 0px, transparent 50%)',
    },
  },
  {
    id: 'sunset',
    name: 'Solar Dusk',
    subtitle: 'Warm amber & coral glow',
    previewClass: 'bg-gradient-to-br from-amber-500 via-rose-500 to-purple-800',
    layerStyle: {
      backgroundImage:
        'radial-gradient(at 15% 10%, rgba(245, 158, 11, 0.22) 0px, transparent 50%), radial-gradient(at 85% 20%, rgba(244, 63, 94, 0.2) 0px, transparent 50%), radial-gradient(at 50% 90%, rgba(168, 85, 247, 0.15) 0px, transparent 55%)',
    },
  },
  {
    id: 'minimal',
    name: 'Clean Slate',
    subtitle: 'Pure distraction-free surface',
    previewClass: 'bg-gradient-to-br from-slate-200 via-slate-400 to-slate-600',
    layerStyle: {},
  },
];
