import { create } from 'zustand';
import type { AppId } from '../storage/types';

export interface WindowInstance {
  id: AppId;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
  restore?: { x: number; y: number; w: number; h: number };
}

interface WindowStore {
  windows: Partial<Record<AppId, WindowInstance>>;
  activeId: AppId | null;
  topZ: number;
  openApp: (id: AppId, defaultSize: { w: number; h: number }, isMobile: boolean) => void;
  closeApp: (id: AppId) => void;
  minimizeApp: (id: AppId) => void;
  toggleMaximize: (id: AppId) => void;
  focusApp: (id: AppId, isMobile?: boolean) => void;
  updateGeometry: (id: AppId, geom: { x: number; y: number; w: number; h: number }) => void;
  minimizeAll: () => void;
  arrangeAll: () => void;
  clampAll: () => void;
}

export function clampGeometry(
  x: number,
  y: number,
  w: number,
  h: number,
  vw = typeof window !== 'undefined' ? window.innerWidth : 1280,
  vh = typeof window !== 'undefined' ? window.innerHeight : 800,
) {
  const cw = Math.max(290, Math.min(vw - 24, w));
  const ch = Math.max(240, Math.min(vh - 142, h));
  const cx = Math.max(12, Math.min(vw - cw - 12, x));
  const cy = Math.max(66, Math.min(vh - ch - 76, y));
  return { x: Math.round(cx), y: Math.round(cy), w: Math.round(cw), h: Math.round(ch) };
}

export const useWindowStore = create<WindowStore>((set, get) => ({
  windows: {},
  activeId: null,
  topZ: 200,

  openApp: (id, defaultSize, isMobile) => {
    const state = get();
    const existing = state.windows[id];
    const nextZ = state.topZ + 1;
    const nextWindows = { ...state.windows };

    if (isMobile) {
      for (const key of Object.keys(nextWindows) as AppId[]) {
        const win = nextWindows[key];
        if (win && key !== id) {
          nextWindows[key] = { ...win, minimized: true };
        }
      }
    }

    if (existing) {
      nextWindows[id] = { ...existing, minimized: false, z: nextZ };
      set({ windows: nextWindows, activeId: id, topZ: nextZ });
      return;
    }

    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
    const count = Object.keys(state.windows).length;
    const offset = (count % 5) * 24;
    const g = clampGeometry(
      (vw - defaultSize.w) / 2 - offset + 12,
      (vh - defaultSize.h) / 2 - 12 + offset,
      defaultSize.w,
      defaultSize.h,
      vw,
      vh,
    );

    nextWindows[id] = { id, ...g, z: nextZ, minimized: false, maximized: false };
    set({ windows: nextWindows, activeId: id, topZ: nextZ });
  },

  closeApp: (id) => {
    const nextWindows = { ...get().windows };
    delete nextWindows[id];
    const visible = (Object.values(nextWindows) as WindowInstance[])
      .filter((w) => w && !w.minimized)
      .sort((a, b) => b.z - a.z);
    set({ windows: nextWindows, activeId: visible[0]?.id ?? null });
  },

  minimizeApp: (id) => {
    const win = get().windows[id];
    if (!win) return;
    const nextWindows = { ...get().windows, [id]: { ...win, minimized: true } };
    const visible = (Object.values(nextWindows) as WindowInstance[])
      .filter((w) => w && !w.minimized)
      .sort((a, b) => b.z - a.z);
    set({ windows: nextWindows, activeId: visible[0]?.id ?? null });
  },

  toggleMaximize: (id) => {
    const win = get().windows[id];
    if (!win) return;
    const nextZ = get().topZ + 1;
    if (!win.maximized) {
      set({
        windows: {
          ...get().windows,
          [id]: {
            ...win,
            maximized: true,
            z: nextZ,
            restore: { x: win.x, y: win.y, w: win.w, h: win.h },
          },
        },
        activeId: id,
        topZ: nextZ,
      });
    } else {
      const r = win.restore ?? { x: win.x, y: win.y, w: win.w, h: win.h };
      const g = clampGeometry(r.x, r.y, r.w, r.h);
      set({
        windows: { ...get().windows, [id]: { ...win, ...g, maximized: false, z: nextZ } },
        activeId: id,
        topZ: nextZ,
      });
    }
  },

  focusApp: (id, isMobile = false) => {
    const win = get().windows[id];
    if (!win) return;
    if (get().activeId === id && !win.minimized) return;
    const nextZ = get().topZ + 1;
    const windows = { ...get().windows };
    if (isMobile) {
      for (const key of Object.keys(windows) as AppId[]) {
        const other = windows[key];
        if (other && key !== id) windows[key] = { ...other, minimized: true };
      }
    }
    set({
      windows: { ...windows, [id]: { ...win, z: nextZ, minimized: false } },
      activeId: id,
      topZ: nextZ,
    });
  },

  updateGeometry: (id, geom) => {
    const win = get().windows[id];
    if (!win || win.maximized) return;
    const g = clampGeometry(geom.x, geom.y, geom.w, geom.h);
    set({ windows: { ...get().windows, [id]: { ...win, ...g } } });
  },

  minimizeAll: () => {
    const nextWindows = { ...get().windows };
    for (const key of Object.keys(nextWindows) as AppId[]) {
      const win = nextWindows[key];
      if (win) nextWindows[key] = { ...win, minimized: true };
    }
    set({ windows: nextWindows, activeId: null });
  },

  arrangeAll: () => {
    const ids = (Object.keys(get().windows) as AppId[]).filter((id) => !get().windows[id]?.minimized);
    if (!ids.length) return;
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
    const nextWindows = { ...get().windows };
    let z = get().topZ;
    ids.forEach((id, i) => {
      const win = nextWindows[id]!;
      const g = clampGeometry(
        (vw - win.w) / 2 + (i - (ids.length - 1) / 2) * 34,
        (vh - win.h) / 2 - 8 + (i - (ids.length - 1) / 2) * 20,
        win.w,
        win.h,
        vw,
        vh,
      );
      nextWindows[id] = { ...win, ...g, minimized: false, maximized: false, z: ++z };
    });
    set({ windows: nextWindows, activeId: ids[ids.length - 1], topZ: z });
  },

  clampAll: () => {
    const nextWindows = { ...get().windows };
    let changed = false;
    for (const key of Object.keys(nextWindows) as AppId[]) {
      const win = nextWindows[key];
      if (win && !win.maximized) {
        const g = clampGeometry(win.x, win.y, win.w, win.h);
        if (g.x !== win.x || g.y !== win.y || g.w !== win.w || g.h !== win.h) {
          nextWindows[key] = { ...win, ...g };
          changed = true;
        }
      }
    }
    if (changed) set({ windows: nextWindows });
  },
}));
