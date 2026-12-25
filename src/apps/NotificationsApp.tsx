import { useWorkspaceStore } from '../core/store/useWorkspaceStore';

export default function NotificationsApp() {
  const notifications = useWorkspaceStore((s) => s.notifications);
  const clearNotifications = useWorkspaceStore((s) => s.clearNotifications);

  if (notifications.length === 0) {
    return <p className="py-10 text-center text-xs text-[var(--text-muted)]">لا توجد إشعارات حاليًا.</p>;
  }

  return (
    <div className="space-y-2.5">
      {notifications.map((n) => (
        <div key={n.id} className="inf-card">
          <div className="mb-1 flex items-center justify-between gap-2">
            <strong className="text-[13px] text-[var(--text-primary)]">{n.title}</strong>
            <small className="text-[11px] text-[var(--text-muted)]">{n.time}</small>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">{n.detail}</p>
        </div>
      ))}
      <button type="button" className="btn-inf-ghost w-full" onClick={clearNotifications}>
        مسح جميع الإشعارات
      </button>
    </div>
  );
}
