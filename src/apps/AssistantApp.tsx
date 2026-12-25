import { useState } from 'react';
import { APP_REGISTRY } from '../app/appRegistry';
import { useDeviceMode } from '../core/hooks/useDeviceMode';
import { useSettingsStore } from '../core/store/useSettingsStore';
import { useWindowStore } from '../core/store/useWindowStore';

interface Msg {
  role: 'ai' | 'user';
  text: string;
}

export default function AssistantApp() {
  const isMobile = useDeviceMode() === 'mobile';
  const openApp = useWindowStore((s) => s.openApp);
  const cycleEcoMode = useSettingsStore((s) => s.cycleEcoMode);
  const perf = useSettingsStore((s) => s.performanceMode);

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: 'ai',
      text: 'مرحبًا يا محي الدين! هذه النسخة المحلية الأولى من المساعد. جرّب: «افتح الملفات»، «وضع الطاقة»، أو «افتح النواة». (الربط الفعلي بالذكاء الاصطناعي سيكون في المرحلة 5 عبر خادم آمن).',
    },
  ]);

  const send = (forced?: string) => {
    const q = (forced ?? input).trim();
    if (!q) return;
    let reply = 'وصلني طلبك! يمكنك الآن استخدام أوامر فتح التطبيقات أو تبديل وضع الأداء.';
    if (q.includes('ملف')) {
      openApp('files', APP_REGISTRY.files.defaultSize, isMobile);
      reply = 'تم فتح مساحة الملفات.';
    } else if (q.includes('مفكرة')) {
      openApp('notes', APP_REGISTRY.notes.defaultSize, isMobile);
      reply = 'تم فتح المفكرة السريعة.';
    } else if (q.includes('إعداد') || q.includes('تخصيص')) {
      openApp('settings', APP_REGISTRY.settings.defaultSize, isMobile);
      reply = 'تم فتح إعدادات التخصيص والأداء.';
    } else if (q.includes('نواة') || q.includes('أداء')) {
      openApp('core', APP_REGISTRY.core.defaultSize, isMobile);
      reply = 'تم فتح لوحة مراقبة Infinity Core.';
    } else if (q.includes('طاقة') || q.includes('مؤثرات')) {
      cycleEcoMode();
      reply = perf === 'eco' ? 'تمت إعادة المؤثرات المتوازنة.' : 'تم تفعيل وضع توفير الطاقة وإيقاف الضبابية.';
    }
    setMessages((m) => [...m, { role: 'user', text: q }, { role: 'ai', text: reply }]);
    setInput('');
  };

  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="inf-card flex-1 space-y-2 overflow-y-auto" style={{ minHeight: 190, maxHeight: 260 }}>
        {messages.map((m, i) => (
          <div
            key={i}
            className={`max-w-[90%] rounded-2xl px-3 py-2 text-[13px] leading-relaxed ${
              m.role === 'ai'
                ? 'ml-auto border border-[var(--border-subtle)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                : 'mr-auto border border-blue-400/35 bg-blue-600/25 text-[var(--text-primary)]'
            }`}
          >
            {m.text}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button type="button" className="btn-inf-ghost !text-xs" onClick={() => send('افتح الملفات')}>
          افتح الملفات
        </button>
        <button type="button" className="btn-inf-ghost !text-xs" onClick={() => send('وضع الطاقة')}>
          وضع الطاقة
        </button>
        <button type="button" className="btn-inf-ghost !text-xs" onClick={() => send('افتح النواة')}>
          فحص النواة
        </button>
      </div>

      <div className="flex gap-2">
        <input
          className="inf-input flex-1"
          placeholder="اكتب أمرك للمساعد..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
        />
        <button type="button" className="btn-inf-primary" onClick={() => send()}>
          إرسال
        </button>
      </div>
    </div>
  );
}
