import { useWorkspaceStore } from '../core/store/useWorkspaceStore';

export default function NotesApp() {
  const notes = useWorkspaceStore((s) => s.notes);
  const setNotes = useWorkspaceStore((s) => s.setNotes);

  return (
    <div className="flex h-full flex-col gap-2">
      <p className="text-xs text-[var(--text-muted)]">مفكرة شخصية — حفظ تلقائي محلي عبر StorageAdapter.</p>
      <textarea
        className="inf-input min-h-[210px] flex-1 resize-none leading-7"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="دوّن أفكارك هنا..."
      />
      <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
        <span className="tabular">{notes.length} حرف</span>
        <span className="text-[var(--ok)]">تم الحفظ تلقائيًا</span>
      </div>
    </div>
  );
}
