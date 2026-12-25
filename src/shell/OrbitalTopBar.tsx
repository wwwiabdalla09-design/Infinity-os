import { APP_CONFIG } from '../app/config';
import { BoltIcon, InfinityGlyph, PulseIcon } from '../components/icons';
import { useMinuteClock } from '../core/hooks/useMinuteClock';
import { useSettingsStore } from '../core/store/useSettingsStore';
import { useWorkspaceStore } from '../core/store/useWorkspaceStore';

interface Props {
  isMobile: boolean;
  onTogglePulse: () => void;
}

const MODE_LABEL = {
  balanced: 'متوازن',
  eco: 'توفير الطاقة',
  turbo: 'أداء فائق',
} as const;

export function OrbitalTopBar({ isMobile, onTogglePulse }: Props) {
  const clock = useMinuteClock();
  const perf = useSettingsStore((s) => s.performanceMode);
  const cycleEcoMode = useSettingsStore((s) => s.cycleEcoMode);
  const showToast = useWorkspaceStore((s) => s.showToast);

  return (
    <header
      className="pointer-events-none fixed left-3.5 right-3.5 z-30 flex items-center justify-between gap-2"
      style={{ top: 'calc(var(--safe-top) + 12px)' }}
    >
      <div className="glass-bar pointer-events-auto inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-xs whitespace-nowrap shadow-lg">
        <InfinityGlyph className="h-3 w-5 text-[var(--accent-main)]" />
        <span className="tech font-bold text-[var(--text-primary)]">{APP_CONFIG.name}</span>
        <span className="tech rounded-full bg-[var(--accent-soft)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--accent-main)]">
          7.0
        </span>
      </div>

      <div className="glass-bar pointer-events-auto inline-flex h-10 items-center gap-1.5 rounded-full px-2.5 text-xs text-[var(--text-secondary)] whitespace-nowrap shadow-lg">
        <button
          type="button"
          onClick={() => {
            cycleEcoMode();
            showToast(perf === 'eco' ? 'تم استعادة المؤثرات المتوازنة' : 'تم تفعيل وضع توفير الطاقة (Blur: 0px)');
          }}
          className="inline-flex h-7 items-center gap-1.5 rounded-full px-2 transition hover:bg-[var(--surface-chip-hover)] hover:text-[var(--text-primary)]"
          title="تبديل وضع الأداء"
          aria-label="تبديل وضع الأداء"
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{
              background: perf === 'eco' ? 'var(--ok)' : 'var(--accent-main)',
              boxShadow: perf === 'eco' ? '0 0 8px var(--ok)' : '0 0 8px var(--accent-main)',
            }}
          />
          {!isMobile && <span>{MODE_LABEL[perf]}</span>}
          {isMobile && perf === 'eco' && <BoltIcon className="h-3.5 w-3.5 text-[var(--ok)]" />}
        </button>

        <span className="tabular px-1 text-[var(--text-primary)]">{clock}</span>

        <button
          type="button"
          onClick={onTogglePulse}
          className="inline-flex h-7 w-7 items-center justify-center rounded-full transition hover:bg-[var(--surface-chip-hover)] hover:text-[var(--text-primary)]"
          title="فتح Infinity Pulse"
          aria-label="فتح Infinity Pulse"
        >
          <PulseIcon />
        </button>
      </div>
    </header>
  );
}
