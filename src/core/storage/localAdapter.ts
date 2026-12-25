import { APP_CONFIG } from '../../app/config';
import type { StorageAdapter } from './types';

function safeStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export const localAdapter: StorageAdapter = {
  get<T>(key: string, fallback: T): T {
    const store = safeStorage();
    if (!store) return fallback;
    try {
      const raw = store.getItem(APP_CONFIG.storagePrefix + key);
      if (raw === null) return fallback;
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  },
  set<T>(key: string, value: T): boolean {
    const store = safeStorage();
    if (!store) return false;
    try {
      store.setItem(APP_CONFIG.storagePrefix + key, JSON.stringify(value));
      return true;
    } catch {
      // QuotaExceededError or private-mode restriction
      return false;
    }
  },
  remove(key: string): void {
    const store = safeStorage();
    if (!store) return;
    try {
      store.removeItem(APP_CONFIG.storagePrefix + key);
    } catch {
      // ignore storage errors
    }
  },
};
