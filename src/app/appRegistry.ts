import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import type { AppId } from '../core/storage/types';

export interface AppDefinition {
  id: AppId;
  title: string;
  shortTitle: string;
  subtitle: string;
  defaultSize: { w: number; h: number };
  featured?: boolean;
  component: LazyExoticComponent<ComponentType>;
}

/**
 * Unified App Registry — adding a future app to Infinity S 7.0 requires
 * only a new component in src/apps/ and one entry here (with automatic code splitting).
 */
export const APP_REGISTRY: Record<AppId, AppDefinition> = {
  files: {
    id: 'files',
    title: 'مساحة الملفات',
    shortTitle: 'الملفات',
    subtitle: 'مجلدات وملفات منظّمة',
    defaultSize: { w: 580, h: 490 },
    featured: true,
    component: lazy(() => import('../apps/FilesApp')),
  },
  assistant: {
    id: 'assistant',
    title: 'المساعد الذكي',
    shortTitle: 'المساعد',
    subtitle: 'أوامر فورية داخل النظام',
    defaultSize: { w: 460, h: 440 },
    featured: true,
    component: lazy(() => import('../apps/AssistantApp')),
  },
  notes: {
    id: 'notes',
    title: 'المفكرة السريعة',
    shortTitle: 'المفكرة',
    subtitle: 'تدوين سريع وحفظ فوري',
    defaultSize: { w: 450, h: 380 },
    featured: true,
    component: lazy(() => import('../apps/NotesApp')),
  },
  settings: {
    id: 'settings',
    title: 'التخصيص والأداء',
    shortTitle: 'التخصيص',
    subtitle: 'ألوان، طاقة، وPulse',
    defaultSize: { w: 490, h: 470 },
    featured: true,
    component: lazy(() => import('../apps/SettingsApp')),
  },
  core: {
    id: 'core',
    title: 'نواة Infinity Core',
    shortTitle: 'النواة',
    subtitle: 'مراقبة الأداء والموارد',
    defaultSize: { w: 500, h: 430 },
    component: lazy(() => import('../apps/CoreMonitorApp')),
  },
  notifications: {
    id: 'notifications',
    title: 'مركز الإشعارات',
    shortTitle: 'الإشعارات',
    subtitle: 'تنبيهات النظام',
    defaultSize: { w: 400, h: 360 },
    component: lazy(() => import('../apps/NotificationsApp')),
  },
  about: {
    id: 'about',
    title: 'حول Infinity S',
    shortTitle: 'حول النظام',
    subtitle: 'الرؤية والمبادئ والإصدار',
    defaultSize: { w: 430, h: 400 },
    component: lazy(() => import('../apps/AboutApp')),
  },
};

export const APP_LIST: AppDefinition[] = Object.values(APP_REGISTRY);
export const FEATURED_APPS: AppDefinition[] = APP_LIST.filter((a) => a.featured);
