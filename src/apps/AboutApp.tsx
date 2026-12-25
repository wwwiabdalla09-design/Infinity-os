import { APP_CONFIG } from '../app/config';
import { InfinityGlyph } from '../components/icons';

export default function AboutApp() {
  return (
    <div className="space-y-3 text-center">
      <div className="inf-card flex flex-col items-center py-6">
        <InfinityGlyph className="mb-2 h-8 w-14 text-[var(--accent-main)]" />
        <h2 className="tech text-xl font-bold text-[var(--text-primary)]">{APP_CONFIG.name}</h2>
        <p className="text-xs text-[var(--accent-main)]">
          الإصدار {APP_CONFIG.version} — {APP_CONFIG.stage}
        </p>
      </div>

      <div className="inf-card space-y-1.5 text-right text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
        <p><strong>المؤسس وصاحب الرؤية:</strong> {APP_CONFIG.founder}</p>
        <p><strong>المبادئ:</strong> {APP_CONFIG.principles.join(' · ')}</p>
        <p><strong>المعمارية:</strong> Vite + TypeScript + React + Tailwind CSS + Zustand</p>
        <p><strong>النسخة الاحتياطية:</strong> الإصدار 6.6 محفوظ بالكامل على الوسم <span className="tech">v6.6-stable</span>.</p>
      </div>
    </div>
  );
}
