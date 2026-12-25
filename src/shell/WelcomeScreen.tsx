import { APP_CONFIG } from '../app/config';

export function WelcomeScreen({ onEnter }: { onEnter: () => void }) {
  return (
    <section
      className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6 text-center"
      style={{
        paddingTop: 'calc(var(--safe-top) + 24px)',
        paddingBottom: 'calc(var(--safe-bottom) + 24px)',
        background: 'radial-gradient(circle at 50% 42%, rgba(8, 20, 48, 0.9), rgba(2, 4, 10, 0.98) 72%)',
        backdropFilter: 'blur(var(--blur-strong))',
      }}
      aria-label="شاشة الترحيب"
    >
      <div className="relative mb-5 flex h-28 w-40 items-center justify-center">
        <div
          className="absolute -inset-4 rounded-full"
          style={{ background: 'radial-gradient(circle, var(--accent-glow), transparent 68%)' }}
        />
        <svg width="142" height="76" viewBox="0 0 142 76" fill="none" className="relative">
          <defs>
            <linearGradient id="welcomeInfGrad" x1="0" y1="0" x2="142" y2="76" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2962ff" />
              <stop offset="50%" stopColor="#00e5ff" />
              <stop offset="100%" stopColor="#7c3aed" />
            </linearGradient>
          </defs>
          <path
            d="M36 58C21 58 12 49 12 38C12 27 21 18 36 18C55 18 65 38 71 38C77 38 87 18 106 18C121 18 130 27 130 38C130 49 121 58 106 58C87 58 77 38 71 38C65 38 55 58 36 58Z"
            stroke="rgba(148,197,255,0.18)"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            className="infinity-stroke-anim"
            d="M36 58C21 58 12 49 12 38C12 27 21 18 36 18C55 18 65 38 71 38C77 38 87 18 106 18C121 18 130 27 130 38C130 49 121 58 106 58C87 58 77 38 71 38C65 38 55 58 36 58Z"
            stroke="url(#welcomeInfGrad)"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <h1
        className="tech font-bold text-[var(--text-primary)]"
        style={{ fontSize: 'clamp(32px, 6vw, 52px)', letterSpacing: '0.14em' }}
      >
        {APP_CONFIG.name}
      </h1>
      <p className="mt-1 text-sm text-[var(--accent-main)]">
        الإصدار {APP_CONFIG.version} — بيئة المستقبل المستقلة
      </p>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
        نظام رقمي تفاعلي بواجهة فضائية مستقلة، مبني ليعمل بكفاءة عالية على الآيفون والكمبيوتر دون استنزاف الموارد.
      </p>

      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {APP_CONFIG.principles.map((p) => (
          <span
            key={p}
            className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-chip)] px-3 py-1 text-xs text-[var(--text-secondary)]"
          >
            {p}
          </span>
        ))}
      </div>

      <button type="button" onClick={onEnter} className="btn-inf-primary mt-7 !rounded-full !px-8 !py-3.5 !text-sm">
        <span>الدخول إلى النظام</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M19 12H5M12 5l-7 7 7 7" />
        </svg>
      </button>

      <p className="mt-5 text-xs text-[var(--text-muted)]">
        المؤسس وصاحب الرؤية: {APP_CONFIG.founder}
      </p>
    </section>
  );
}
