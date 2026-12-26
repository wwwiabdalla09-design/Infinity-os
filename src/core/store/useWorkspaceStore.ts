import { create } from 'zustand';
import { APP_CONFIG } from '../../app/config';
import { localAdapter } from '../storage/localAdapter';
import { readLegacyV66Data } from '../storage/migrateV66';
import type { FileItem, NotificationItem, WorkspaceSnapshot } from '../storage/types';
import { useSettingsStore } from './useSettingsStore';

const SEED_FILES: FileItem[] = [
  {
    id: 'welcome-vision',
    name: 'رؤية_Infinity_S_7.md',
    folder: 'النظام',
    updatedAt: new Date().toISOString(),
    content:
      'Infinity S 7.0 — السرعة، المستقبل، الاستقرار، التصميم العصري.\nالمؤسس: محي الدين.\n\nالمعمارية الجديدة: Vite + TypeScript + React + Tailwind CSS مع طبقة StorageAdapter جاهزة للربط مع Supabase لاحقًا.',
  },
  {
    id: 'roadmap-file',
    name: 'خارطة_التطوير.json',
    folder: 'النظام',
    updatedAt: new Date().toISOString(),
    content:
      '{\n  "version": "7.0.0",\n  "branch": "v7-dev",\n  "backupTag": "v6.6-stable",\n  "nextPhase": "الحسابات المحلية الكاملة وPWA",\n  "futureBackend": "Supabase"\n}',
  },
];

const SEED_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n-welcome',
    title: 'أهلًا بك في Infinity S 7.0',
    detail: 'تم تفعيل المعمارية الجديدة (المرحلة الأولى) بنجاح.',
    time: 'الآن',
  },
  {
    id: 'n-backup',
    title: 'حماية الإصدار 6.6 مفعّلة',
    detail: 'النسخة 6.6 محفوظة بأمان على الوسم v6.6-stable دون حذف أي بيانات.',
    time: 'النظام',
  },
];

interface WorkspaceStore extends WorkspaceSnapshot {
  toast: string | null;
  migratedFromV66: boolean;
  initMigrationOnce: () => void;
  addFile: (name: string, content?: string, folder?: string) => FileItem;
  updateFile: (id: string, patch: Partial<Pick<FileItem, 'name' | 'content' | 'folder'>>) => void;
  deleteFile: (id: string) => void;
  setNotes: (notes: string) => void;
  pushNotification: (title: string, detail: string) => void;
  clearNotifications: () => void;
  showToast: (msg: string) => void;
  clearToast: () => void;
}

const persisted = localAdapter.get<Partial<WorkspaceSnapshot>>('workspace', {});

function saveWorkspace(s: WorkspaceStore) {
  const saved = localAdapter.set<WorkspaceSnapshot>('workspace', {
    files: s.files,
    notes: s.notes,
    notifications: s.notifications,
  });
  if (!saved) s.showToast('تعذر الحفظ المحلي؛ قد تضيع التغييرات بعد إعادة التشغيل');
  return saved;
}

let toastTimer: number | undefined;

export const useWorkspaceStore = create<WorkspaceStore>((set, get) => ({
  files: Array.isArray(persisted.files) ? persisted.files : SEED_FILES,
  notes:
    typeof persisted.notes === 'string'
      ? persisted.notes
      : 'مفكرة Infinity S 7.0:\nتُحفظ التعديلات تلقائيًا محليًا داخل متصفحك (جاهزة للمزامنة السحابية عبر Supabase لاحقًا).',
  notifications: persisted.notifications ?? SEED_NOTIFICATIONS,
  toast: null,
  migratedFromV66: false,

  initMigrationOnce: () => {
    if (typeof window === 'undefined') return;
    if (localAdapter.get<boolean>(APP_CONFIG.legacyMigratedKey, false)) return;
    const legacy = readLegacyV66Data(window.localStorage);
    if (!legacy.migrated) {
      localAdapter.set(APP_CONFIG.legacyMigratedKey, true);
      return;
    }

    const current = get();
    const mergedFiles = [...current.files, ...legacy.files.filter((f) => !current.files.some((existing) => existing.id === f.id))];
    const nextNotes = typeof persisted.notes === 'string' ? current.notes : (legacy.notes.trim() ? legacy.notes : current.notes);
    const nextNotifs = [...current.notifications, ...legacy.notifications.filter((n) => !current.notifications.some((existing) => existing.id === n.id))].slice(0, 25);

    set({
      files: mergedFiles,
      notes: nextNotes,
      notifications: nextNotifs,
    });
    if (!saveWorkspace(get())) return;

    const settingsSaved = useSettingsStore.getState().hydrateFromMigration({
      ...(legacy.theme ? { theme: legacy.theme } : {}),
      ...(legacy.accent ? { accent: legacy.accent } : {}),
      ...(legacy.pinnedApps ? { pinnedApps: legacy.pinnedApps } : {}),
    });
    if (!settingsSaved || !localAdapter.set(APP_CONFIG.legacyMigratedKey, true)) {
      get().showToast('لم يكتمل حفظ الترحيل؛ ستتم إعادة المحاولة');
      return;
    }

    set({ migratedFromV66: true });
    get().showToast(`تم استيراد ${legacy.files.length} ملف من الإصدار 6.6 بأمان`);
  },

  addFile: (name, content = '', folder = 'عام') => {
    const item: FileItem = {
      id: `f-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      name: name.trim(),
      content,
      folder,
      updatedAt: new Date().toISOString(),
    };
    set((s) => ({ files: [item, ...s.files] }));
    saveWorkspace(get());
    return item;
  },

  updateFile: (id, patch) => {
    set((s) => ({
      files: s.files.map((f) =>
        f.id === id ? { ...f, ...patch, updatedAt: new Date().toISOString() } : f,
      ),
    }));
    saveWorkspace(get());
  },

  deleteFile: (id) => {
    set((s) => ({ files: s.files.filter((f) => f.id !== id) }));
    saveWorkspace(get());
  },

  setNotes: (notes) => {
    set({ notes });
    saveWorkspace(get());
  },

  pushNotification: (title, detail) => {
    const item: NotificationItem = {
      id: `n-${Date.now().toString(36)}`,
      title,
      detail,
      time: new Date().toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' }),
    };
    set((s) => ({ notifications: [item, ...s.notifications].slice(0, 30) }));
    saveWorkspace(get());
  },

  clearNotifications: () => {
    set({ notifications: [] });
    saveWorkspace(get());
  },

  showToast: (msg) => {
    set({ toast: msg });
    if (typeof window === 'undefined') return;
    if (toastTimer !== undefined) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => set({ toast: null }), 2200);
  },

  clearToast: () => set({ toast: null }),
}));
