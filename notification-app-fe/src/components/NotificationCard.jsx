// color coding per type so you can scan quickly
const TYPE_COLOR = {
  Placement: { bg: "#f0fdf4", border: "#86efac", badge: "#16a34a" },
  Result:    { bg: "#fffbeb", border: "#fcd34d", badge: "#d97706" },
  Event:     { bg: "#eff6ff", border: "#93c5fd", badge: "#2563eb" },
};

export function NotificationCard({ notification, isRead, onRead }) {
  const c = TYPE_COLOR[notification.Type] ?? TYPE_COLOR.Event;

  const time = new Date(notification.Timestamp).toLocaleString("en-IN", {
    day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
  });

  return (
    <div
      onClick={() => !isRead && onRead?.(notification.ID)}
      style={{
        display: "flex",
        gap: 10,
        padding: "12px 14px",
        marginBottom: 8,
        borderRadius: 8,
        border: `1px solid ${isRead ? "#e5e7eb" : c.border}`,
        background: isRead ? "#f9fafb" : c.bg,
        cursor: isRead ? "default" : "pointer",
        opacity: isRead ? 0.6 : 1,
      }}
    >
      {/* unread dot */}
      <div style={{ paddingTop: 5, flexShrink: 0 }}>
        <div style={{
          width: 8, height: 8, borderRadius: "50%",
          background: isRead ? "transparent" : "#2563eb",
        }} />
      </div>

      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <span style={{
            background: c.badge, color: "white",
            fontSize: 11, fontWeight: 700,
            padding: "2px 8px", borderRadius: 999,
          }}>
            {notification.Type}
          </span>
        </div>
        <div style={{ fontSize: 14, fontWeight: isRead ? 400 : 600, color: isRead ? "#6b7280" : "#111827" }}>
          {notification.Message}
        </div>
        <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 3 }}>{time}</div>
      </div>
    </div>
  );
}
