import { useEffect, useState } from 'react';
import { FEATURED_APPS } from './appRegistry';
import { AppIcon } from '../components/icons';
import { useDeviceMode } from '../core/hooks/useDeviceMode';
import { useSettingsStore } from '../core/store/useSettingsStore';
import { useWindowStore } from '../core/store/useWindowStore';
import { useWorkspaceStore } from '../core/store/useWorkspaceStore';
import { CommandPortal } from '../shell/CommandPortal';
import { InfinityCore } from '../shell/InfinityCore';
import { InfinityPulse } from '../shell/InfinityPulse';
import { OrbitalRail } from '../shell/OrbitalRail';
import { OrbitalTopBar } from '../shell/OrbitalTopBar';
import { WelcomeScreen } from '../shell/WelcomeScreen';
import { WindowManager } from '../shell/WindowManager';

export function App() {
  const deviceMode = useDeviceMode();
  const isMobile = deviceMode === 'mobile';

  const theme = useSettingsStore((s) => s.theme);
  const accent = useSettingsStore((s) => s.accent);
  const perf = useSettingsStore((s) => s.performanceMode);
  const welcomeSeen = useSettingsStore((s) => s.welcomeSeen);
  const setWelcomeSeen = useSettingsStore((s) => s.setWelcomeSeen);

  const openApp = useWindowStore((s) => s.openApp);
  const toast = useWorkspaceStore((s) => s.toast);
  const initMigrationOnce = useWorkspaceStore((s) => s.initMigrationOnce);

  const [showWelcome, setShowWelcome] = useState(!welcomeSeen);
  const [pulseOpen, setPulseOpen] = useState(false);
  const [cmdFocusSignal, setCmdFocusSignal] = useState(0);

  useEffect(() => {
    initMigrationOnce();
  }, [initMigrationOnce]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.dataset.accent = accent;
    root.dataset.perf = perf;
  }, [theme, accent, perf]);

  const enter = () => {
    setWelcomeSeen(true);
    setShowWelcome(false);
  };

  return (
    <div className="relative h-dvh w-full overflow-hidden">
      {/* Living Cosmic Background (pauses automatically in Eco Mode) */}
      <div className="cosmic-bg" aria-hidden="true">
        <div className="cosmic-orb cosmic-orb-1" />
        <div className="cosmic-orb cosmic-orb-2" />
        <div className="cosmic-orb cosmic-orb-3" />
        <div className="horizon-arc" />
      </div>

      {showWelcome ? (
        <WelcomeScreen onEnter={enter} />
      ) : (
        <>
          <OrbitalTopBar isMobile={isMobile} onTogglePulse={() => setPulseOpen((v) => !v)} />

          <main
            className="no-scrollbar relative z-10 flex h-full w-full flex-col items-center overflow-y-auto px-4"
            style={{
              justifyContent: isMobile ? 'flex-start' : 'center',
              paddingTop: isMobile ? 'calc(var(--safe-top) + 74px)' : 'calc(var(--safe-top) + 64px)',
              paddingBottom: isMobile ? 'calc(var(--safe-bottom) + 92px)' : 'calc(var(--safe-bottom) + 84px)',
            }}
          >
            <div className={isMobile ? 'mb-3.5' : 'mb-5'}>
              <InfinityCore
                isMobile={isMobile}
                onOpenCore={() => openApp('core', { w: 500, h: 430 }, isMobile)}
              />
            </div>

            <CommandPortal
              isMobile={isMobile}
              focusSignal={cmdFocusSignal}
              onReplayWelcome={() => setShowWelcome(true)}
            />

            <section
              className={
                isMobile
                  ? 'mt-3.5 grid w-full max-w-[560px] grid-cols-2 gap-2.5'
                  : 'mt-5 grid w-full max-w-[680px] grid-cols-4 gap-3'
              }
              aria-label="الوحدات الأساسية"
            >
              {FEATURED_APPS.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => openApp(app.id, app.defaultSize, isMobile)}
                  className={
                    isMobile
                      ? 'flex min-h-[64px] items-center gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-glass)] p-2.5 text-right transition active:scale-[0.97]'
                      : 'flex flex-col items-start gap-2.5 rounded-[18px] border border-[var(--border-subtle)] bg-[var(--surface-glass)] p-4 text-right transition hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:bg-[var(--surface-elevated)] active:scale-[0.97]'
                  }
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--accent-main)]">
                    <AppIcon id={app.id} size={18} />
                  </span>
                  <div className="min-w-0">
                    <strong className="block truncate text-[13px] font-semibold text-[var(--text-primary)]">
                      {app.title}
                    </strong>
                    {!isMobile && (
                      <small className="mt-0.5 block text-xs text-[var(--text-muted)]">{app.subtitle}</small>
                    )}
                  </div>
                </button>
              ))}
            </section>

            {isMobile && (
              <div className="mt-2.5 grid w-full max-w-[560px] grid-cols-2 gap-2.5">
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-glass)] px-3 py-2.5 text-right">
                  <span className="block text-[11px] text-[var(--text-muted)]">حالة النواة</span>
                  <strong className="block text-xs text-[var(--text-primary)]">
                    {perf === 'eco' ? 'توفير الطاقة · Blur 0' : perf === 'turbo' ? 'أداء فائق' : 'متوازن · 60Hz'}
                  </strong>
                </div>
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-glass)] px-3 py-2.5 text-right">
                  <span className="block text-[11px] text-[var(--text-muted)]">البيانات الحالية</span>
                  <strong className="block text-xs text-[var(--text-primary)]">محلية · جاهزة للسحابة</strong>
                </div>
              </div>
            )}
          </main>

          <WindowManager isMobile={isMobile} />
          <OrbitalRail isMobile={isMobile} onFocusCommand={() => setCmdFocusSignal((n) => n + 1)} />
          <InfinityPulse
            isMobile={isMobile}
            open={pulseOpen}
            setOpen={setPulseOpen}
            onFocusCommand={() => setCmdFocusSignal((n) => n + 1)}
          />

          {toast && (
            <div
              role="status"
              className="glass-elevated glass-elevated-active fixed left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-full px-4 py-2 text-xs text-[var(--text-primary)]"
              style={
                isMobile
                  ? { bottom: 'calc(var(--safe-bottom) + 84px)' }
                  : { top: 'calc(var(--safe-top) + 64px)' }
              }
            >
              {toast}
            </div>
          )}
        </>
      )}
    </div>
  );
}
export default App;
