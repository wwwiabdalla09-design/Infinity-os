import { useEffect, useMemo, useRef, useState } from 'react';
import { APP_LIST, APP_REGISTRY } from '../app/appRegistry';
import { AppIcon, BoltIcon, SearchIcon } from '../components/icons';
import { useSettingsStore } from '../core/store/useSettingsStore';
import { useWindowStore } from '../core/store/useWindowStore';
import { useWorkspaceStore } from '../core/store/useWorkspaceStore';
import type { AppId } from '../core/storage/types';

interface CommandItem {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  searchText?: string;
  icon: AppId | 'eco';
  run: () => void;
}

interface Props {
  isMobile: boolean;
  focusSignal: number;
  onReplayWelcome: () => void;
}

export function CommandPortal({ isMobile, focusSignal, onReplayWelcome }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(0);

  const openApp = useWindowStore((s) => s.openApp);
  const cycleEcoMode = useSettingsStore((s) => s.cycleEcoMode);
  const setTheme = useSettingsStore((s) => s.setTheme);
  const theme = useSettingsStore((s) => s.theme);
  const files = useWorkspaceStore((s) => s.files);
  const notes = useWorkspaceStore((s) => s.notes);
  const showToast = useWorkspaceStore((s) => s.showToast);

  useEffect(() => {
    if (focusSignal > 0) {
      inputRef.current?.focus();
      setOpen(true);
    }
  }, [focusSignal]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, []);

  const items = useMemo<CommandItem[]>(() => {
    const q = query.trim().toLowerCase();
    const base: CommandItem[] = [
      ...APP_LIST.map((app) => ({
        id: `app-${app.id}`,
        title: `فتح ${app.title}`,
        subtitle: app.subtitle,
        tag: 'تطبيق',
        icon: app.id,
        run: () => openApp(app.id, app.defaultSize, isMobile),
      })),
      {
        id: 'act-eco',
        title: 'تبديل وضع توفير الطاقة',
        subtitle: 'إيقاف الضبابية والحركة الخلفية لحماية البطارية',
        tag: 'أداء',
        icon: 'eco',
        run: () => {
          cycleEcoMode();
          showToast('تم تبديل وضع الأداء');
        },
      },
      {
        id: 'act-theme',
        title: theme === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن',
        subtitle: 'تغيير مظهر Infinity S فورًا',
        tag: 'مظهر',
        icon: 'settings',
        run: () => setTheme(theme === 'dark' ? 'light' : 'dark'),
      },
      {
        id: 'act-welcome',
        title: 'إعادة عرض شاشة الترحيب',
        subtitle: 'تشغيل شعار Infinity S 7.0',
        tag: 'عرض',
        icon: 'about',
        run: onReplayWelcome,
      },
    ];

    if (q) {
      files.forEach((f) => {
        if ((f.name + ' ' + f.content).toLowerCase().includes(q)) {
          base.push({
            id: `file-${f.id}`,
            title: f.name,
            subtitle: `ملف في مجلد ${f.folder}`,
            searchText: f.content,
            tag: 'ملف',
            icon: 'files',
            run: () => openApp('files', APP_REGISTRY.files.defaultSize, isMobile),
          });
        }
      });
      if (notes.toLowerCase().includes(q)) {
        base.push({
          id: 'note-hit',
          title: 'نتيجة مطابقة داخل المفكرة',
          subtitle: 'اضغط للانتقال إلى المفكرة السريعة',
          searchText: notes,
          tag: 'مفكرة',
          icon: 'notes',
          run: () => openApp('notes', APP_REGISTRY.notes.defaultSize, isMobile),
        });
      }
      return base.filter((item) =>
        (item.title + ' ' + item.subtitle + ' ' + item.tag + ' ' + (item.searchText ?? '')).toLowerCase().includes(q),
      );
    }

    return base.slice(0, 6);
  }, [query, files, notes, isMobile, theme, openApp, cycleEcoMode, setTheme, showToast, onReplayWelcome]);

  const execute = (item?: CommandItem) => {
    if (!item) return;
    setOpen(false);
    setQuery('');
    inputRef.current?.blur();
    item.run();
  };

  return (
    <div ref={rootRef} className="relative z-20 w-full max-w-[560px]">
      <div
        className={`glass-elevated flex items-center gap-2.5 rounded-[22px] px-3.5 transition ${
          isMobile ? 'h-11' : 'h-[52px]'
        } ${open ? 'glass-elevated-active' : ''}`}
      >
        <SearchIcon className="shrink-0 text-[var(--accent-main)]" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelected(0);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setSelected((s) => (s + 1) % Math.max(1, items.length));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setSelected((s) => (s - 1 + items.length) % Math.max(1, items.length));
            } else if (e.key === 'Enter') {
              e.preventDefault();
              execute(items[selected]);
            } else if (e.key === 'Escape') {
              setOpen(false);
              inputRef.current?.blur();
            }
          }}
          placeholder="ابحث في التطبيقات والملفات أو اكتب أمرًا..."
          className="min-w-0 flex-1 bg-transparent text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
        />
        {!isMobile && (
          <kbd className="tech shrink-0 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-chip)] px-1.5 py-0.5 text-[11px] text-[var(--text-muted)]">
            Ctrl K
          </kbd>
        )}
      </div>

      {open && (
        <div className="glass-elevated glass-elevated-active absolute left-0 right-0 top-[calc(100%+8px)] max-h-64 overflow-y-auto rounded-[18px] p-1.5">
          {items.length === 0 ? (
            <p className="py-4 text-center text-xs text-[var(--text-muted)]">
              لا توجد نتائج مطابقة. جرّب: ملفات، طاقة، مفكرة.
            </p>
          ) : (
            items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => execute(item)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-right transition ${
                  idx === selected ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--surface-chip-hover)]'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-chip)] text-[var(--accent-main)]">
                    {item.icon === 'eco' ? <BoltIcon /> : <AppIcon id={item.icon} size={16} />}
                  </span>
                  <div className="min-w-0">
                    <strong className="block truncate text-[13px] text-[var(--text-primary)]">{item.title}</strong>
                    <small className="block truncate text-[11.5px] text-[var(--text-muted)]">{item.subtitle}</small>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] text-[var(--accent-main)]">
                  {item.tag}
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
