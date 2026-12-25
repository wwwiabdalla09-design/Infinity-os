import { APP_CONFIG } from '../app/config';
import { InfinityGlyph } from '../components/icons';
import { useSettingsStore } from '../core/store/useSettingsStore';

interface Props {
  isMobile: boolean;
  onOpenCore: () => void;
}

export function InfinityCore({ isMobile, onOpenCore }: Props) {
  const perf = useSettingsStore((s) => s.performanceMode);
  const sizeClass = isMobile ? 'h-24 w-24' : 'h-36 w-36';
  const innerClass = isMobile ? 'h-12 w-12' : 'h-20 w-20';

  return (
    <div className="flex flex-col items-center text-center">
      <button
        type="button"
        onClick={onOpenCore}
        aria-label="فتح نواة Infinity Core"
        className={`group relative flex ${sizeClass} items-center justify-center rounded-full transition-transform duration-300 hover:scale-105 active:scale-95`}
      >
        <span
          className="pointer-events-none absolute -inset-3 rounded-full"
          style={{ background: 'radial-gradient(circle, var(--accent-glow) 0%, transparent 66%)' }}
        />
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 160 160" fill="none">
          <circle cx="80" cy="80" r="74" stroke="rgba(148,197,255,0.12)" strokeWidth="1" />
          <g className="core-spin">
            <circle
              cx="80"
              cy="80"
              r="66"
              stroke="var(--accent-main)"
              strokeOpacity="0.48"
              strokeWidth="1.5"
              strokeDasharray="36 18 8 24"
            />
            <circle cx="80" cy="14" r="3" fill="var(--accent-main)" />
          </g>
          <g className="core-spin-rev">
            <circle
              cx="80"
              cy="80"
              r="54"
              stroke="var(--accent-secondary)"
              strokeOpacity="0.52"
              strokeWidth="1.2"
              strokeDasharray="22 14"
            />
          </g>
        </svg>

        <span
          className={`relative flex ${innerClass} items-center justify-center rounded-full border border-[var(--border-strong)]`}
          style={{
            background: 'radial-gradient(circle at 35% 28%, rgba(255,255,255,0.16), rgba(8,18,42,0.86) 68%)',
            boxShadow: 'inset 0 1px 12px rgba(255,255,255,0.14), 0 0 28px var(--accent-glow)',
            backdropFilter: 'blur(var(--blur-soft))',
          }}
        >
          <InfinityGlyph className={isMobile ? 'h-4 w-7 text-[var(--accent-main)]' : 'h-6 w-10 text-[var(--accent-main)]'} />
        </span>
      </button>

      <h1 className="mt-2.5 text-xl font-semibold text-[var(--text-primary)] sm:text-2xl">
        مرحبًا يا {APP_CONFIG.founder}
      </h1>
      <p className="mt-0.5 text-xs text-[var(--text-secondary)] sm:text-[13px]">
        {perf === 'eco'
          ? 'وضع توفير الطاقة نشط — تم تعطيل الضبابية والحركة الخلفية'
          : 'نواة Infinity Core مستقرة وجاهزة لتنفيذ أوامرك'}
      </p>
    </div>
  );
}
