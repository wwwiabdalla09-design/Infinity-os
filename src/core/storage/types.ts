export type AppId =
  | 'files'
  | 'notes'
  | 'assistant'
  | 'settings'
  | 'core'
  | 'notifications'
  | 'about';

export type PerformanceMode = 'balanced' | 'eco' | 'turbo';
export type AccentId = 'cyan' | 'blue' | 'violet';
export type ThemeMode = 'dark' | 'light';
export type PulseStyle = 'glass' | 'neon' | 'matte';

export interface FileItem {
  id: string;
  name: string;
  content: string;
  folder: string;
  updatedAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
}

export interface LocalSettings {
  theme: ThemeMode;
  accent: AccentId;
  performanceMode: PerformanceMode;
  pulseStyle: PulseStyle;
  pulseSize: number;
  pinnedApps: AppId[];
  welcomeSeen: boolean;
}

export interface WorkspaceSnapshot {
  files: FileItem[];
  notes: string;
  notifications: NotificationItem[];
}

export interface MigratedV66Data {
  migrated: boolean;
  sourceUserName?: string;
  files: FileItem[];
  notes: string;
  theme?: ThemeMode;
  accent?: AccentId;
  notifications: NotificationItem[];
  pinnedApps?: AppId[];
}

/**
 * StorageAdapter abstracts persistence so Phase 5 can swap localStorage
 * for Supabase (PostgreSQL + Storage) without rewriting app components.
 */
export interface StorageAdapter {
  get<T>(key: string, fallback: T): T;
  set<T>(key: string, value: T): boolean;
  remove(key: string): void;
}
