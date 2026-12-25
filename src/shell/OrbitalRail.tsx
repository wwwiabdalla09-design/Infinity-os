import { APP_REGISTRY } from '../app/appRegistry';
import { AppIcon, SearchIcon } from '../components/icons';
import { useSettingsStore } from '../core/store/useSettingsStore';
import { useWindowStore } from '../core/store/useWindowStore';
import type { AppId } from '../core/storage/types';

interface Props {
  isMobile: boolean;
  onFocusCommand: () => void;
}

export function OrbitalRail({ isMobile, onFocusCommand }: Props) {
  const pinnedApps = useSettingsStore((s) => s.pinnedApps);
  const windows = useWindowStore((s) => s.windows);
  const activeId = useWindowStore((s) => s.activeId);
  const openApp = useWindowStore((s) => s.openApp);
  const minimizeApp = useWindowStore((s) => s.minimizeApp);

  const visiblePinned = (isMobile ? pinnedApps.slice(0, 4) : pinnedApps).filter((id) => APP_REGISTRY[id]);
  const extras = isMobile
    ? []
    : (Object.keys(windows) as AppId[]).filter((id) => !visiblePinned.includes(id) && APP_REGISTRY[id]);

  const handleTap = (id: AppId) => {
    const win = windows[id];
    if (win && !win.minimized && activeId === id) {
      minimizeApp(id);
    } else {
      openApp(id, APP_REGISTRY[id].defaultSize, isMobile);
    }
  };

  return (
    <nav
      className={
        isMobile
          ? 'glass-bar fixed left-3.5 right-3.5 z-30 flex items-center justify-around rounded-[24px] px-2 py-1.5 shadow-2xl'
          : 'glass-bar fixed left-1/2 z-30 flex max-w-[calc(100%-32px)] -translate-x-1/2 items-center gap-1.5 overflow-x-auto rounded-full px-2.5 py-1.5 shadow-2xl'
      }
      style={{ bottom: 'calc(var(--safe-bottom) + 12px)' }}
      aria-label="شريط الوصول المداري"
    >
      {visiblePinned.map((id) => {
        const meta = APP_REGISTRY[id];
        const win = windows[id];
        const focused = activeId === id && win && !win.minimized;
        return (
          <button
            key={id}
            type="button"
            onClick={() => handleTap(id)}
            className={`relative inline-flex items-center justify-center whitespace-nowrap transition ${
              isMobile
                ? 'h-12 min-w-[60px] flex-col gap-0.5 rounded-2xl px-2 text-[11px]'
                : 'h-9 gap-1.5 rounded-full px-3 text-xs'
            } ${
              focused
                ? 'bg-[var(--accent-soft)] text-[var(--text-primary)] shadow-[inset_0_0_0_1px_var(--border-strong)]'
                : 'text-[var(--text-secondary)] hover:bg-[var(--surface-chip-hover)] hover:text-[var(--text-primary)]'
            }`}
          >
            <AppIcon id={id} size={isMobile ? 18 : 16} />
            <span>{meta.shortTitle}</span>
            {win && (
              <span
                className="absolute bottom-1 left-1/2 h-0.5 w-3 -translate-x-1/2 rounded-full bg-[var(--accent-main)]"
                style={{ boxShadow: '0 0 8px var(--accent-main)' }}
              />
            )}
          </button>
        );
      })}

      {extras.length > 0 && (
        <>
          <span className="mx-0.5 h-5 w-px bg-[var(--border-subtle)]" />
          {extras.map((id) => {
            const meta = APP_REGISTRY[id];
            const win = windows[id];
            const focused = activeId === id && win && !win.minimized;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleTap(id)}
                className={`relative inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs transition ${
                  focused
                    ? 'bg-[var(--accent-soft)] text-[var(--text-primary)] shadow-[inset_0_0_0_1px_var(--border-strong)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--surface-chip-hover)]'
                }`}
              >
                <AppIcon id={id} size={15} />
                <span>{meta.shortTitle}</span>
                <span className="absolute bottom-1 left-1/2 h-0.5 w-3 -translate-x-1/2 rounded-full bg-[var(--accent-main)]" />
              </button>
            );
          })}
        </>
      )}

      {!isMobile && (
        <>
          <span className="mx-0.5 h-5 w-px bg-[var(--border-subtle)]" />
          <button
            type="button"
            onClick={onFocusCommand}
            title="شريط الأوامر الذكي (Ctrl+K)"
            aria-label="شريط الأوامر الذكي"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--text-secondary)] transition hover:bg-[var(--surface-chip-hover)] hover:text-[var(--text-primary)]"
          >
            <SearchIcon width={16} height={16} />
          </button>
        </>
      )}
    </nav>
  );
}
