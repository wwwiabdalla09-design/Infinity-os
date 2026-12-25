import { APP_LIST } from '../app/appRegistry';
import { useSettingsStore } from '../core/store/useSettingsStore';
import type { AccentId, PerformanceMode, PulseStyle } from '../core/storage/types';

export default function SettingsApp() {
  const theme = useSettingsStore((s) => s.theme);
  const accent = useSettingsStore((s) => s.accent);
  const perf = useSettingsStore((s) => s.performanceMode);
  const pulseStyle = useSettingsStore((s) => s.pulseStyle);
  const pulseSize = useSettingsStore((s) => s.pulseSize);
  const pinnedApps = useSettingsStore((s) => s.pinnedApps);

  const setTheme = useSettingsStore((s) => s.setTheme);
  const setAccent = useSettingsStore((s) => s.setAccent);
  const setPerformanceMode = useSettingsStore((s) => s.setPerformanceMode);
  const setPulseStyle = useSettingsStore((s) => s.setPulseStyle);
  const setPulseSize = useSettingsStore((s) => s.setPulseSize);
  const togglePinnedApp = useSettingsStore((s) => s.togglePinnedApp);

  const accents: Array<{ id: AccentId; label: string }> = [
    { id: 'cyan', label: 'سماوي مضيء' },
    { id: 'blue', label: 'أزرق كهربائي' },
    { id: 'violet', label: 'بنفسجي إضافي' },
  ];

  const perfModes: Array<{ id: PerformanceMode; label: string }> = [
    { id: 'eco', label: 'توفير الطاقة (0px Blur)' },
    { id: 'balanced', label: 'متوازن' },
    { id: 'turbo', label: 'أداء فائق' },
  ];

  const pulseStyles: Array<{ id: PulseStyle; label: string }> = [
    { id: 'glass', label: 'زجاجي' },
    { id: 'neon', label: 'نيون' },
    { id: 'matte', label: 'مطفأ' },
  ];

  return (
    <div className="space-y-3">
      <div className="inf-card">
        <p className="mb-2 text-xs text-[var(--text-muted)]">المظهر</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={`btn-inf-ghost ${theme === 'dark' ? 'active' : ''}`} onClick={() => setTheme('dark')}>
            داكن كوني
          </button>
          <button type="button" className={`btn-inf-ghost ${theme === 'light' ? 'active' : ''}`} onClick={() => setTheme('light')}>
            فاتح أنيق
          </button>
        </div>
      </div>

      <div className="inf-card">
        <p className="mb-2 text-xs text-[var(--text-muted)]">لون الإضاءة الأساسي</p>
        <div className="flex flex-wrap gap-2">
          {accents.map((a) => (
            <button key={a.id} type="button" className={`btn-inf-ghost ${accent === a.id ? 'active' : ''}`} onClick={() => setAccent(a.id)}>
              {a.label}
            </button>
          ))}
        </div>
      </div>

      <div className="inf-card">
        <p className="mb-2 text-xs text-[var(--text-muted)]">وضع الأداء والطاقة</p>
        <div className="flex flex-wrap gap-2">
          {perfModes.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`btn-inf-ghost ${perf === m.id ? 'active' : ''}`}
              onClick={() => setPerformanceMode(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="inf-card space-y-2.5">
        <p className="text-xs text-[var(--text-muted)]">تخصيص نواة Infinity Pulse</p>
        <div className="flex flex-wrap gap-2">
          {pulseStyles.map((ps) => (
            <button key={ps.id} type="button" className={`btn-inf-ghost ${pulseStyle === ps.id ? 'active' : ''}`} onClick={() => setPulseStyle(ps.id)}>
              {ps.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {[48, 54, 62].map((sz) => (
            <button key={sz} type="button" className={`btn-inf-ghost ${pulseSize === sz ? 'active' : ''}`} onClick={() => setPulseSize(sz)}>
              {sz === 48 ? 'صغير' : sz === 54 ? 'متوسط' : 'كبير'}
            </button>
          ))}
        </div>
      </div>

      <div className="inf-card">
        <p className="mb-2 text-xs text-[var(--text-muted)]">التطبيقات المثبتة في الشريط المداري</p>
        <div className="flex flex-wrap gap-2">
          {APP_LIST.map((app) => (
            <button
              key={app.id}
              type="button"
              className={`btn-inf-ghost !text-xs ${pinnedApps.includes(app.id) ? 'active' : ''}`}
              onClick={() => togglePinnedApp(app.id)}
            >
              {app.shortTitle}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
