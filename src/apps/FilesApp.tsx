import { useState } from 'react';
import { AppIcon } from '../components/icons';
import { useWorkspaceStore } from '../core/store/useWorkspaceStore';

export default function FilesApp() {
  const files = useWorkspaceStore((s) => s.files);
  const addFile = useWorkspaceStore((s) => s.addFile);
  const updateFile = useWorkspaceStore((s) => s.updateFile);
  const deleteFile = useWorkspaceStore((s) => s.deleteFile);
  const showToast = useWorkspaceStore((s) => s.showToast);

  const [newName, setNewName] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(files[0]?.id ?? null);
  const [editing, setEditing] = useState(false);

  const selected = files.find((f) => f.id === selectedId) ?? files[0] ?? null;

  const handleAdd = () => {
    const clean = newName.trim();
    if (!clean) return;
    const item = addFile(clean, `ملف جديد داخل Infinity S 7.0\nأُنشئ في ${new Date().toLocaleString('ar')}`);
    setSelectedId(item.id);
    setNewName('');
    setEditing(true);
    showToast('تم إنشاء الملف وحفظه محليًا');
  };

  return (
    <div className="space-y-3">
      <p className="text-xs text-[var(--text-muted)]">
        تخزين محلي بمعرّفات ثابتة ومجلدات — جاهز لاحقًا لربط طبقة <span className="tech">Supabase Storage</span>.
      </p>

      <div className="flex flex-wrap gap-2">
        <input
          className="inf-input min-w-[160px] flex-1"
          placeholder="اسم ملف جديد (مثال: أفكار.md)"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
        />
        <button type="button" className="btn-inf-primary" onClick={handleAdd}>
          إنشاء ملف
        </button>
      </div>

      <div className="space-y-1.5">
        {files.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => {
              setSelectedId(f.id);
              setEditing(false);
            }}
            className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-right transition ${
              selected?.id === f.id
                ? 'border-[var(--border-strong)] bg-[var(--accent-soft)]'
                : 'border-transparent bg-white/[0.025] hover:border-[var(--border-subtle)] hover:bg-[var(--surface-chip-hover)]'
            }`}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="shrink-0 text-[var(--accent-main)]">
                <AppIcon id="files" size={16} />
              </span>
              <div className="min-w-0">
                <strong className="block truncate text-[13px] text-[var(--text-primary)]">{f.name}</strong>
                <small className="block text-[11px] text-[var(--text-muted)]">
                  {f.folder} · {f.content.length} حرف
                </small>
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] text-[var(--accent-main)]">
              فتح
            </span>
          </button>
        ))}
        {files.length === 0 && <p className="py-6 text-center text-xs text-[var(--text-muted)]">لا توجد ملفات بعد.</p>}
      </div>

      {selected && (
        <div className="inf-card space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <strong className="truncate text-xs text-[var(--accent-main)]">{selected.name}</strong>
            <div className="flex gap-1.5">
              <button type="button" className="btn-inf-ghost !px-2.5 !py-1 !text-[11px]" onClick={() => setEditing((v) => !v)}>
                {editing ? 'معاينة' : 'تحرير'}
              </button>
              <button
                type="button"
                className="btn-inf-ghost !px-2.5 !py-1 !text-[11px] hover:!border-rose-400/50 hover:!text-rose-400"
                onClick={() => {
                  deleteFile(selected.id);
                  setSelectedId(null);
                  setEditing(false);
                  showToast('تم حذف الملف');
                }}
              >
                حذف
              </button>
            </div>
          </div>

          {editing ? (
            <textarea
              className="inf-input min-h-[130px] leading-relaxed"
              value={selected.content}
              onChange={(e) => updateFile(selected.id, { content: e.target.value })}
            />
          ) : (
            <pre className="whitespace-pre-wrap font-[var(--font-ar)] text-[12.5px] leading-7 text-[var(--text-secondary)]">
              {selected.content || 'ملف فارغ.'}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
