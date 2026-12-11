import { useEffect, useState } from 'react';

export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'utpl-em-theme';
const THEME_EVENT = 'utpl-theme-change';

export function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore storage errors
  }
  return 'light';
}

export function applyTheme(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', theme === 'dark');
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: theme }));
}

export function useIsDark(): boolean {
  const [isDark, setIsDark] = useState<boolean>(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  );

  useEffect(() => {
    const sync = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    sync();
    window.addEventListener(THEME_EVENT, sync);
    return () => window.removeEventListener(THEME_EVENT, sync);
  }, []);

  return isDark;
}

export interface SciPalette {
  isDark: boolean;
  bg: string;
  bgSoft: string;
  halo: string;
  grid: string;
  frame: string;
  axis: string;
  axisLabel: string;
  text: string;
  textMuted: string;
  navy: string;
  navySoft: string;
  navyFill: string;
  sky: string;
  skyText: string;
  skyFill: string;
  amber: string;
  amberText: string;
  amberFill: string;
  gold: string;
  goldText: string;
  goldPlaneFill: string;
  emerald: string;
  emeraldText: string;
  emeraldFill: string;
  emeraldComb: string;
  crimson: string;
  crimsonText: string;
  crimsonComb: string;
  medium1Tint: (er: number) => string;
  medium2Tint: (er: number) => string;
  boundaryLine: string;
  glyphBg: string;
}

export function getSciPalette(isDark: boolean): SciPalette {
  if (isDark) {
    return {
      isDark: true,
      bg: '#0F172A',
      bgSoft: '#162033',
      halo: 'rgba(15, 23, 42, 0.90)',
      grid: 'rgba(148, 163, 184, 0.12)',
      frame: 'rgba(96, 165, 250, 0.25)',
      axis: '#64748B',
      axisLabel: '#CBD5E1',
      text: '#F1F5F9',
      textMuted: '#94A3B8',
      navy: '#60A5FA',
      navySoft: 'rgba(96, 165, 250, 0.32)',
      navyFill: 'rgba(96, 165, 250, 0.12)',
      sky: '#38BDF8',
      skyText: '#7DD3FC',
      skyFill: 'rgba(56, 189, 248, 0.14)',
      amber: '#F59E0B',
      amberText: '#FBBF24',
      amberFill: 'rgba(245, 158, 11, 0.14)',
      gold: '#F5B800',
      goldText: '#FCD34D',
      goldPlaneFill: 'rgba(245, 184, 0, 0.16)',
      emerald: '#34D399',
      emeraldText: '#6EE7B7',
      emeraldFill: 'rgba(52, 211, 153, 0.14)',
      emeraldComb: 'rgba(52, 211, 153, 0.45)',
      crimson: '#F87171',
      crimsonText: '#FCA5A5',
      crimsonComb: 'rgba(248, 113, 113, 0.45)',
      medium1Tint: (er: number) => {
        const a = Math.min(0.24, 0.08 + (er - 1) * 0.025);
        return `rgba(245, 184, 0, ${a.toFixed(2)})`;
      },
      medium2Tint: (er: number) => {
        const a = Math.min(0.28, 0.10 + (er - 1) * 0.028);
        return `rgba(56, 189, 248, ${a.toFixed(2)})`;
      },
      boundaryLine: '#E2E8F0',
      glyphBg: '#0F172A',
    };
  }

  return {
    isDark: false,
    bg: '#FFFFFF',
    bgSoft: '#F8FAFC',
    halo: 'rgba(255, 255, 255, 0.92)',
    grid: 'rgba(148, 163, 184, 0.22)',
    frame: 'rgba(0, 63, 110, 0.22)',
    axis: '#64748B',
    axisLabel: '#334155',
    text: '#0F172A',
    textMuted: '#475569',
    navy: '#003F6E',
    navySoft: 'rgba(0, 63, 110, 0.28)',
    navyFill: 'rgba(0, 63, 110, 0.09)',
    sky: '#0284C7',
    skyText: '#0369A1',
    skyFill: 'rgba(2, 132, 199, 0.11)',
    amber: '#D97706',
    amberText: '#B45309',
    amberFill: 'rgba(217, 119, 6, 0.11)',
    gold: '#B47B00',
    goldText: '#9A6E00',
    goldPlaneFill: 'rgba(245, 184, 0, 0.14)',
    emerald: '#059669',
    emeraldText: '#047857',
    emeraldFill: 'rgba(5, 150, 105, 0.12)',
    emeraldComb: 'rgba(5, 150, 105, 0.42)',
    crimson: '#DC2626',
    crimsonText: '#B91C1C',
    crimsonComb: 'rgba(220, 38, 38, 0.45)',
    medium1Tint: (er: number) => {
      const a = Math.min(0.95, 0.42 + (er - 1) * 0.10);
      return `rgba(254, 243, 199, ${a.toFixed(2)})`;
    },
    medium2Tint: (er: number) => {
      const a = Math.min(0.95, 0.45 + (er - 1) * 0.10);
      return `rgba(219, 234, 254, ${a.toFixed(2)})`;
    },
    boundaryLine: '#1E293B',
    glyphBg: '#FFFFFF',
  };
}
