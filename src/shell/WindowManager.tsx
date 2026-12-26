import { Suspense, useEffect, useRef } from 'react';
import { APP_REGISTRY } from '../app/appRegistry';
import { AppIcon, CloseIcon } from '../components/icons';
import { useWindowStore, type WindowInstance } from '../core/store/useWindowStore';

function WindowFrame({ win, isMobile, isActive }: { win: WindowInstance; isMobile: boolean; isActive: boolean }) {
  const meta = APP_REGISTRY[win.id];
  const closeApp = useWindowStore((s) => s.closeApp);
  const minimizeApp = useWindowStore((s) => s.minimizeApp);
  const toggleMaximize = useWindowStore((s) => s.toggleMaximize);
  const focusApp = useWindowStore((s) => s.focusApp);
  const updateGeometry = useWindowStore((s) => s.updateGeometry);

  const dragRef = useRef<{ active: boolean; sx: number; sy: number; ox: number; oy: number }>({
    active: false, sx: 0, sy: 0, ox: 0, oy: 0,
  });
  const resizeRef = useRef<{ active: boolean; sx: number; sy: number; sw: number; sh: number; ox: number; oy: number }>({
    active: false, sx: 0, sy: 0, sw: 0, sh: 0, ox: 0, oy: 0,
  });

  if (!meta) return null;
  const AppComp = meta.component;

  if (isMobile) {
    return (
      <>
        {!win.minimized && (
          <div
            onClick={() => closeApp(win.id)}
            className="pointer-events-auto fixed inset-0 bg-[#02040a]/72"
            style={{ zIndex: win.z - 1, backdropFilter: 'blur(var(--blur-soft))', WebkitBackdropFilter: 'blur(var(--blur-soft))' }}
            aria-hidden="true"
          />
        )}
        <article
          inert={win.minimized}
          aria-hidden={win.minimized}
          onPointerDown={() => focusApp(win.id, isMobile)}
          className={`glass-elevated sheet-in pointer-events-auto fixed bottom-0 left-0 right-0 flex flex-col overflow-hidden rounded-t-[28px] border-x-0 border-b-0 ${
            win.minimized ? 'pointer-events-none opacity-0' : 'opacity-100'
          } ${isActive ? 'glass-elevated-active' : ''}`}
          style={{
            top: 'calc(var(--safe-top) + 64px)',
            zIndex: win.z,
            paddingBottom: 'var(--safe-bottom)',
            background: 'var(--surface-elevated)',
          }}
        >
        <div className="mx-auto mt-2 h-1 w-9 shrink-0 rounded-full bg-white/25" aria-hidden="true" />
        <header className="flex h-13 shrink-0 items-center justify-between border-b border-[var(--border-subtle)] px-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <span className="text-[var(--accent-main)]">
              <AppIcon id={win.id} size={17} />
            </span>
            <span>{meta.title}</span>
          </div>
          <button
            type="button"
            onClick={() => closeApp(win.id)}
            aria-label="إغلاق"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--surface-chip)] text-[var(--text-secondary)] active:bg-[var(--accent-soft)]"
          >
            <CloseIcon />
          </button>
        </header>
        <div className="no-scrollbar flex-1 overflow-y-auto p-4 pb-8">
          <Suspense fallback={<p className="py-8 text-center text-xs text-[var(--text-muted)]">جارٍ التحميل...</p>}>
            <AppComp />
          </Suspense>
        </div>
        </article>
      </>
    );
  }

  return (
    <article
      inert={win.minimized}
      aria-hidden={win.minimized}
      onPointerDown={() => focusApp(win.id, isMobile)}
      className={`glass-elevated pointer-events-auto fixed left-0 top-0 flex flex-col overflow-hidden rounded-[22px] transition-opacity ${
        win.minimized ? 'pointer-events-none opacity-0' : 'opacity-100'
      } ${isActive ? 'glass-elevated-active' : ''}`}
      style={
        win.maximized
          ? {
              zIndex: win.z,
              top: 'calc(var(--safe-top) + 64px)',
              left: 16,
              width: 'calc(100% - 32px)',
              height: 'calc(100dvh - var(--safe-top) - var(--safe-bottom) - 140px)',
              transform: 'translate3d(0,0,0)',
            }
          : {
              zIndex: win.z,
              width: win.w,
              height: win.h,
              transform: `translate3d(${win.x}px, ${win.y}px, 0)`,
              willChange: 'transform',
            }
      }
    >
      <header
        onPointerDown={(e) => {
          if (win.maximized || (e.target as HTMLElement).closest('button')) return;
          dragRef.current = { active: true, sx: e.clientX, sy: e.clientY, ox: win.x, oy: win.y };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!dragRef.current.active) return;
          updateGeometry(win.id, {
            x: dragRef.current.ox + (e.clientX - dragRef.current.sx),
            y: dragRef.current.oy + (e.clientY - dragRef.current.sy),
            w: win.w,
            h: win.h,
          });
        }}
        onPointerUp={() => {
          dragRef.current.active = false;
        }}
        onPointerCancel={() => {
          dragRef.current.active = false;
        }}
        className="flex h-12 shrink-0 cursor-grab touch-none select-none items-center justify-between border-b border-[var(--border-subtle)] bg-white/[0.025] px-3.5 active:cursor-grabbing"
      >
        <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--text-primary)]">
          <span className="text-[var(--accent-main)]">
            <AppIcon id={win.id} size={16} />
          </span>
          <span>{meta.title}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => minimizeApp(win.id)}
            title="تصغير"
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--surface-chip)] text-[var(--text-secondary)] hover:bg-[var(--surface-chip-hover)] hover:text-[var(--text-primary)]"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M5 12h14" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => toggleMaximize(win.id)}
            title="تكبير أو استعادة"
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--surface-chip)] text-[var(--text-secondary)] hover:bg-[var(--surface-chip-hover)] hover:text-[var(--text-primary)]"
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="4" y="4" width="16" height="16" rx="2.5" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => closeApp(win.id)}
            title="إغلاق"
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--surface-chip)] text-[var(--text-secondary)] hover:bg-rose-500/20 hover:text-rose-400"
          >
            <CloseIcon />
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4">
        <Suspense fallback={<p className="py-8 text-center text-xs text-[var(--text-muted)]">جارٍ التحميل...</p>}>
          <AppComp />
        </Suspense>
      </div>

      {!win.maximized && (
        <div
          aria-label="تغيير حجم النافذة"
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            resizeRef.current = { active: true, sx: e.clientX, sy: e.clientY, sw: win.w, sh: win.h, ox: win.x, oy: win.y };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!resizeRef.current.active) return;
            const dx = resizeRef.current.sx - e.clientX;
            const dy = e.clientY - resizeRef.current.sy;
            const nextW = Math.max(290, resizeRef.current.sw + dx);
            updateGeometry(win.id, {
              x: resizeRef.current.ox - (nextW - resizeRef.current.sw),
              y: resizeRef.current.oy,
              w: nextW,
              h: Math.max(240, resizeRef.current.sh + dy),
            });
          }}
          onPointerUp={() => {
            resizeRef.current.active = false;
          }}
          onPointerCancel={() => {
            resizeRef.current.active = false;
          }}
          className="absolute bottom-0 left-0 h-6 w-6 cursor-nesw-resize touch-none"
        >
          <span className="absolute bottom-1.5 left-1.5 h-2.5 w-2.5 border-b-2 border-l-2 border-[var(--accent-main)] opacity-60" />
        </div>
      )}
    </article>
  );
}

export function WindowManager({ isMobile }: { isMobile: boolean }) {
  const windows = useWindowStore((s) => s.windows);
  const activeId = useWindowStore((s) => s.activeId);
  const clampAll = useWindowStore((s) => s.clampAll);

  useEffect(() => {
    const onResize = () => clampAll();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [clampAll]);

  const list = Object.values(windows).filter((w): w is WindowInstance => Boolean(w));

  return (
    <div className="pointer-events-none fixed inset-0 z-40">
      {list.map((win) => (
        <WindowFrame key={win.id} win={win} isMobile={isMobile} isActive={activeId === win.id} />
      ))}
    </div>
  );
}
