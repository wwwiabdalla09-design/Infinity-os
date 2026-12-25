import { useEffect, useState } from 'react';
import { APP_CONFIG } from '../app/config';
import { useSettingsStore } from '../core/store/useSettingsStore';
import { useWindowStore } from '../core/store/useWindowStore';
import { useWorkspaceStore } from '../core/store/useWorkspaceStore';

interface Telemetry {
  domNodes: number;
  storageKB: string;
  heapMB: string;
}

function readTelemetry(): Telemetry {
  let bytes = 0;
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i) ?? '';
      bytes += k.length + (window.localStorage.getItem(k)?.length ?? 0);
    }
  } catch {
    // ignore
  }
  const perfMem = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;
  const heapMB = perfMem ? `${(perfMem.usedJSHeapSize / 1048576).toFixed(1)} MB` : 'غير متاح (Safari)';
  return {
    domNodes: document.getElementsByTagName('*').length,
    storageKB: `${(bytes / 1024).toFixed(1)} KB`,
    heapMB,
  };
}

export default function CoreMonitorApp() {
  const perf = useSettingsStore((s) => s.performanceMode);
  const cycleEcoMode = useSettingsStore((s) => s.cycleEcoMode);
  const openCount = useWindowStore((s) => Object.keys(s.windows).length);
  const fileCount = useWorkspaceStore((s) => s.files.length);
  const migrated = useWorkspaceStore((s) => s.migratedFromV66);
  const [tel, setTel] = useState<Telemetry>(() => readTelemetry());

  useEffect(() => {
    const id = window.setInterval(() => setTel(readTelemetry()), 3000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2.5">
        <div className="inf-card">
          <span className="block text-xs text-[var(--text-muted)]">ضبابية الزجاج (Blur)</span>
          <strong className="tech mt-1 block text-xl font-bold text-[var(--accent-main)]" style={{ color: perf === 'eco' ? 'var(--ok)' : undefined }}>
            {perf === 'eco' ? '0px' : '20px'}
          </strong>
        </div>
        <div className="inf-card">
          <span className="block text-xs text-[var(--text-muted)]">عناصر DOM الفعلية</span>
          <strong className="tech mt-1 block text-xl font-bold text-[var(--accent-main)]">{tel.domNodes}</strong>
        </div>
        <div className="inf-card">
          <span className="block text-xs text-[var(--text-muted)]">استهلاك التخزين المحلي</span>
          <strong className="tech mt-1 block text-base font-bold text-[var(--text-primary)]">{tel.storageKB}</strong>
        </div>
        <div className="inf-card">
          <span className="block text-xs text-[var(--text-muted)]">ذاكرة JS</span>
          <strong className="tech mt-1 block text-sm font-bold text-[var(--text-primary)]">{tel.heapMB}</strong>
        </div>
      </div>

      <div className="inf-card space-y-1 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
        <p>الإصدار: <strong className="tech text-[var(--text-primary)]">{APP_CONFIG.version}</strong> · النوافذ: {openCount} · الملفات: {fileCount}</p>
        <p>ترحيل بيانات 6.6: <strong className="text-[var(--ok)]">{migrated ? 'تم الاستيراد بأمان' : 'لم توجد بيانات قديمة'}</strong></p>
        <p className="text-xs text-[var(--text-muted)]">
          حماية PIN المحلية (عند إضافتها في المرحلة 2) تُعامل كقفل راحة مؤقت فقط وليست أمانًا إنتاجيًا حتى ربط Supabase Auth.
        </p>
      </div>

      <button type="button" className="btn-inf-primary w-full" onClick={cycleEcoMode}>
        {perf === 'eco' ? 'العودة إلى الوضع المتوازن' : 'تفعيل وضع توفير الطاقة (إيقاف Blur والحركة)'}
      </button>
    </div>
  );
}
