import { create } from 'zustand';
import { localAdapter } from '../storage/localAdapter';
import type { AccentId, AppId, LocalSettings, PerformanceMode, PulseStyle, ThemeMode } from '../storage/types';

const DEFAULT_SETTINGS: LocalSettings = {
  theme: 'dark',
  accent: 'cyan',
  performanceMode: 'balanced',
  pulseStyle: 'glass',
  pulseSize: 54,
  pinnedApps: ['files', 'assistant', 'notes', 'core', 'settings'],
  welcomeSeen: false,
};

interface SettingsStore extends LocalSettings {
  setTheme: (theme: ThemeMode) => void;
  setAccent: (accent: AccentId) => void;
  setPerformanceMode: (mode: PerformanceMode) => void;
  cycleEcoMode: () => void;
  setPulseStyle: (style: PulseStyle) => void;
  setPulseSize: (size: number) => void;
  togglePinnedApp: (appId: AppId) => void;
  setWelcomeSeen: (seen: boolean) => void;
  hydrateFromMigration: (partial: Partial<LocalSettings>) => boolean;
}

const initial: LocalSettings = {
  ...DEFAULT_SETTINGS,
  ...localAdapter.get<Partial<LocalSettings>>('settings', {}),
};

function persist(state: SettingsStore): boolean {
  return localAdapter.set<LocalSettings>('settings', {
    theme: state.theme,
    accent: state.accent,
    performanceMode: state.performanceMode,
    pulseStyle: state.pulseStyle,
    pulseSize: state.pulseSize,
    pinnedApps: state.pinnedApps,
    welcomeSeen: state.welcomeSeen,
  });
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  ...initial,
  setTheme: (theme) => {
    set({ theme });
    persist(get());
  },
  setAccent: (accent) => {
    set({ accent });
    persist(get());
  },
  setPerformanceMode: (performanceMode) => {
    set({ performanceMode });
    persist(get());
  },
  cycleEcoMode: () => {
    const next: PerformanceMode = get().performanceMode === 'eco' ? 'balanced' : 'eco';
    set({ performanceMode: next });
    persist(get());
  },
  setPulseStyle: (pulseStyle) => {
    set({ pulseStyle });
    persist(get());
  },
  setPulseSize: (pulseSize) => {
    set({ pulseSize });
    persist(get());
  },
  togglePinnedApp: (appId) => {
    const cur = get().pinnedApps;
    const pinnedApps = cur.includes(appId) ? cur.filter((id) => id !== appId) : [...cur, appId];
    set({ pinnedApps: pinnedApps.length > 0 ? pinnedApps : ['files'] });
    persist(get());
  },
  setWelcomeSeen: (welcomeSeen) => {
    set({ welcomeSeen });
    persist(get());
  },
  hydrateFromMigration: (partial) => {
  set((s) => ({ ...s, ...partial }));
  return persist(get());
},
  },
}));
