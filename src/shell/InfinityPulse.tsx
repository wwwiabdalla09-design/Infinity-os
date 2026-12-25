import { useEffect, useRef, useState } from 'react';
import { APP_REGISTRY } from '../app/appRegistry';
import { AppIcon, BoltIcon, CloseIcon, InfinityGlyph, SearchIcon } from '../components/icons';
import { useSettingsStore } from '../core/store/useSettingsStore';
import { useWindowStore } from '../core/store/useWindowStore';
import { useWorkspaceStore } from '../core/store/useWorkspaceStore';

interface Props {
  isMobile: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  onFocusCommand: () => void;
}

export function InfinityPulse({ isMobile, open, setOpen, onFocusCommand }: Props) {
  const pulseStyle = useSettingsStore((s) => s.pulseStyle);
  const pulseSize = useSettingsStore((s) => s.pulseSize);
  const perf = useSettingsStore((s) => s.performanceMode);
  const cycleEcoMode = useSettingsStore((s) => s.cycleEcoMode);

  const openApp = useWindowStore((s) => s.openApp);
  const minimizeAll = useWindowStore((s) => s.minimizeAll);
  const arrangeAll = useWindowStore((s) => s.arrangeAll);
  const hasVisibleMobileSheet = useWindowStore((s) =>
    isMobile && Object.values(s.windows).some((w) => w && !w.minimized),
  );

  const notifCount = useWorkspaceStore((s) => s.notifications.length);
  const showToast = useWorkspaceStore((s) => s.showToast);

  const size = isMobile ? Math.min(pulseSize, 48) : pulseSize;
  const [pos, setPos] = useState({ x: 24, y: 120 });
  const dragRef = useRef<{ active: boolean; moved: boolean; sx: number; sy: number; ox: number; oy: number }>({
    active: false,
    moved: false,
    sx: 0,
    sy: 0,
    ox: 0,
    oy: 0,
  });

  useEffect(() => {
    const reset = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setPos(
        isMobile
          ? { x: Math.max(12, vw - size - 16), y: 108 }
          : { x: Math.max(12, vw - size - 20), y: Math.max(80, vh - size - 86) },
      );
    };
    reset();
    window.addEventListener('resize', reset);
    return () => window.removeEventListener('resize', reset);
  }, [isMobile, size]);

  const orbBg =
    pulseStyle === 'neon'
      ? 'linear-gradient(145deg, var(--accent-soft), #07122c)'
      : pulseStyle === 'matte'
        ? 'linear-gradient(145deg, var(--accent-secondary), #0d1d44)'
        : 'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.28), rgba(41,98,255,0.28) 45%, rgba(6,12,28,0.92))';

  const hubWidth = Math.min(320, typeof window !== 'undefined' ? window.innerWidth - 28 : 320);
  const hubLeft = Math.max(
    14,
    Math.min((typeof window !== 'undefined' ? window.innerWidth : 400) - hubWidth - 14, pos.x + size / 2 - hubWidth / 2),
  );
  const hubTop =
    pos.y > 350
      ? Math.max(66, pos.y - 310)
      : Math.min((typeof window !== 'undefined' ? window.innerHeight : 760) - 330, pos.y + size + 12);

  return (
    <>
      <button
        type="button"
        aria-label="نواة Infinity Pulse للتحكم الذكي"
        onPointerDown={(e) => {
          if (e.pointerType === 'mouse' && e.button !== 0) return;
          dragRef.current = { active: true, moved: false, sx: e.clientX, sy: e.clientY, ox: pos.x, oy: pos.y };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!dragRef.current.active) return;
          const dx = e.clientX - dragRef.current.sx;
          const dy = e.clientY - dragRef.current.sy;
          if (Math.abs(dx) + Math.abs(dy) > 5) dragRef.current.moved = true;
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          setPos({
            x: Math.max(12, Math.min(vw - size - 12, dragRef.current.ox + dx)),
            y: Math.max(68, Math.min(vh - size - (isMobile ? 96 : 80), dragRef.current.oy + dy)),
          });
        }}
        onPointerUp={() => {
          const wasMoved = dragRef.current.moved;
          dragRef.current.active = false;
          if (!wasMoved) setOpen(!open);
        }}
        onPointerCancel={() => {
          dragRef.current.active = false;
        }}
        className={`fixed left-0 top-0 z-50 flex cursor-grab touch-none select-none items-center justify-center rounded-full border border-[var(--border-strong)] text-white transition-opacity active:cursor-grabbing ${
          hasVisibleMobileSheet && !open ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
        style={{
          width: size,
          height: size,
          transform: `translate3d(${Math.round(pos.x)}px, ${Math.round(pos.y)}px, 0)`,
          background: orbBg,
          boxShadow:
            perf === 'eco'
              ? '0 8px 20px rgba(0,0,0,0.45)'
              : pulseStyle === 'neon'
                ? '0 0 14px var(--accent-main), 0 0 32px var(--accent-glow)'
                : '0 12px 32px rgba(0,0,0,0.52), 0 0 20px var(--accent-glow), inset 0 1px 8px rgba(255,255,255,0.2)',
          backdropFilter: 'blur(var(--blur-soft))',
          willChange: 'transform',
        }}
      >
        <span className="pulse-ring-anim pointer-events-none absolute -inset-1.5 rounded-full border border-[var(--accent-main)] opacity-45" />
        <InfinityGlyph className="h-3.5 w-6" />
        {notifCount > 0 && (
          <span className="tech absolute -left-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--accent-main)] px-1 text-[11px] font-bold text-[#030816]">
            {notifCount}
          </span>
        )}
      </button>

      {open && (
        <aside
          className="glass-elevated glass-elevated-active fixed z-50 rounded-[24px] p-4"
          style={{ width: hubWidth, left: hubLeft, top: Math.max(66, hubTop) }}
          aria-label="لوحة Infinity Pulse"
        >
          <div className="mb-3 flex items-center justify-between">
            <strong className="tech text-xs text-[var(--accent-main)]">∞ INFINITY PULSE</strong>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--surface-chip)] text-[var(--text-secondary)] hover:bg-[var(--surface-chip-hover)]"
              aria-label="إغلاق"
            >
              <CloseIcon />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                openApp('assistant', APP_REGISTRY.assistant.defaultSize, isMobile);
                setOpen(false);
              }}
              className="flex items-center gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-chip)] p-2.5 text-right transition hover:border-[var(--border-strong)]"
            >
              <span className="text-[var(--accent-main)]">
                <AppIcon id="assistant" size={16} />
              </span>
              <div>
                <strong className="block text-xs text-[var(--text-primary)]">المساعد</strong>
                <small className="block text-[11px] text-[var(--text-muted)]">أوامر ذكية</small>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                onFocusCommand();
                setOpen(false);
              }}
              className="flex items-center gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-chip)] p-2.5 text-right transition hover:border-[var(--border-strong)]"
            >
              <span className="text-[var(--accent-main)]">
                <SearchIcon width={16} height={16} />
              </span>
              <div>
                <strong className="block text-xs text-[var(--text-primary)]">الأوامر</strong>
                <small className="block text-[11px] text-[var(--text-muted)]">بحث فوري</small>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                openApp('files', APP_REGISTRY.files.defaultSize, isMobile);
                setOpen(false);
              }}
              className="flex items-center gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-chip)] p-2.5 text-right transition hover:border-[var(--border-strong)]"
            >
              <span className="text-[var(--accent-main)]">
                <AppIcon id="files" size={16} />
              </span>
              <div>
                <strong className="block text-xs text-[var(--text-primary)]">الملفات</strong>
                <small className="block text-[11px] text-[var(--text-muted)]">إدارة سريعة</small>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                openApp('notifications', APP_REGISTRY.notifications.defaultSize, isMobile);
                setOpen(false);
              }}
              className="flex items-center gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-chip)] p-2.5 text-right transition hover:border-[var(--border-strong)]"
            >
              <span className="text-[var(--accent-main)]">
                <AppIcon id="notifications" size={16} />
              </span>
              <div>
                <strong className="block text-xs text-[var(--text-primary)]">الإشعارات</strong>
                <small className="block text-[11px] text-[var(--text-muted)]">
                  {notifCount > 0 ? `${notifCount} جديدة` : 'لا يوجد'}
                </small>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                cycleEcoMode();
                showToast(perf === 'eco' ? 'وضع متوازن نشط' : 'وضع توفير الطاقة نشط');
              }}
              className={`flex items-center gap-2.5 rounded-2xl border p-2.5 text-right transition ${
                perf === 'eco'
                  ? 'border-[var(--border-strong)] bg-[var(--accent-soft)]'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-chip)] hover:border-[var(--border-strong)]'
              }`}
            >
              <span className="text-[var(--accent-main)]">
                <BoltIcon />
              </span>
              <div>
                <strong className="block text-xs text-[var(--text-primary)]">وضع الأداء</strong>
                <small className="block text-[11px] text-[var(--text-muted)]">
                  {perf === 'eco' ? 'توفير الطاقة' : perf === 'turbo' ? 'فائق' : 'متوازن'}
                </small>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                openApp('settings', APP_REGISTRY.settings.defaultSize, isMobile);
                setOpen(false);
              }}
              className="flex items-center gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-chip)] p-2.5 text-right transition hover:border-[var(--border-strong)]"
            >
              <span className="text-[var(--accent-main)]">
                <AppIcon id="settings" size={16} />
              </span>
              <div>
                <strong className="block text-xs text-[var(--text-primary)]">الإعدادات</strong>
                <small className="block text-[11px] text-[var(--text-muted)]">الألوان وPulse</small>
              </div>
            </button>
          </div>

          <div className="mt-3 flex gap-2 border-t border-[var(--border-subtle)] pt-3">
            <button
              type="button"
              className="btn-inf-ghost flex-1"
              onClick={() => {
                minimizeAll();
                setOpen(false);
              }}
            >
              تصغير الكل
            </button>
            <button
              type="button"
              className="btn-inf-ghost flex-1"
              onClick={() => {
                arrangeAll();
                setOpen(false);
              }}
            >
              ترتيب ذكي
            </button>
          </div>
        </aside>
      )}
    </>
  );
}
