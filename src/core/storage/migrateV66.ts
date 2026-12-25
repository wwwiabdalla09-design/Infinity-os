import type { AccentId, AppId, FileItem, MigratedV66Data, NotificationItem } from './types';

const VALID_APPS: ReadonlySet<string> = new Set([
  'files',
  'notes',
  'assistant',
  'settings',
  'core',
  'notifications',
  'about',
]);

function readRaw<T>(storage: Storage, key: string, fallback: T): T {
  try {
    const v = storage.getItem(key);
    return v === null ? fallback : (JSON.parse(v) as T);
  } catch {
    return fallback;
  }
}

function mapAccent(raw?: string): AccentId | undefined {
  if (!raw) return undefined;
  if (raw.toLowerCase().includes('b58aff') || raw.toLowerCase().includes('7c3aed')) return 'violet';
  if (raw.toLowerCase().includes('2962ff') || raw.toLowerCase().includes('4c8dff')) return 'blue';
  return 'cyan';
}

/**
 * Non-destructive, read-only migration from Infinity S v6.6 localStorage keys.
 * Original v6.6 keys are intentionally preserved so rollback to v6.6 keeps all user data intact.
 */
export function readLegacyV66Data(storage: Storage): MigratedV66Data {
  const empty: MigratedV66Data = {
    migrated: false,
    files: [],
    notes: '',
    notifications: [],
  };

  try {
    const currentId = storage.getItem('infinityCurrentUser') || 'owner';
    const users = readRaw<Array<{ id?: string; name?: string }>>(storage, 'infinityUsers', []);
    const allUserData = readRaw<Record<string, Record<string, unknown>>>(
      storage,
      'infinityUserData',
      {},
    );
    const active = allUserData[currentId] ?? allUserData.owner;

    const legacyFiles = Array.isArray(active?.files)
      ? (active.files as Array<{ name?: string; content?: string }>)
      : readRaw<Array<{ name?: string; content?: string }>>(storage, 'infinityFiles', []);

    const notes =
      typeof active?.notes === 'string'
        ? active.notes
        : readRaw<string>(storage, 'infinityNotes', '');

    const rawNotifs = Array.isArray(active?.notifications)
      ? (active.notifications as unknown[])
      : readRaw<unknown[]>(storage, 'infinityNotifications', []);

    const hasLegacy =
      Boolean(active) || legacyFiles.length > 0 || notes.length > 0 || rawNotifs.length > 0;

    if (!hasLegacy) return empty;

    const now = new Date().toISOString();
    const files: FileItem[] = legacyFiles
      .filter((f) => f && typeof f.name === 'string' && f.name.trim().length > 0)
      .map((f, idx) => ({
        id: `migrated-${idx}-${f.name!.slice(0, 12).replace(/\s+/g, '_')}`,
        name: f.name!.trim(),
        content: typeof f.content === 'string' ? f.content : '',
        folder: 'v6.6',
        updatedAt: now,
      }));

    const notifications: NotificationItem[] = rawNotifs
      .map((n, i) => ({
        id: `migrated-n-${i}`,
        title: typeof n === 'string' ? n : 'إشعار مرحّل من 6.6',
        detail: 'تم استيراده تلقائيًا من الإصدار 6.6',
        time: 'سابقًا',
      }))
      .slice(0, 20);

    const pinnedRaw = Array.isArray(active?.pinned)
      ? (active.pinned as unknown[]).filter((id): id is AppId => typeof id === 'string' && VALID_APPS.has(id))
      : undefined;

    const userObj = users.find((u) => u.id === currentId);

    return {
      migrated: true,
      sourceUserName: userObj?.name,
      files,
      notes,
      theme: active?.theme === 'light' ? 'light' : active?.theme === 'dark' ? 'dark' : undefined,
      accent: mapAccent(typeof active?.accent === 'string' ? active.accent : undefined),
      notifications,
      pinnedApps: pinnedRaw && pinnedRaw.length > 0 ? pinnedRaw : undefined,
    };
  } catch {
    return empty;
  }
}
