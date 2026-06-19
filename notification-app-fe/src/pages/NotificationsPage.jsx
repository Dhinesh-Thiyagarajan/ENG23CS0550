import { useState, useEffect } from "react";
import { getAuthToken } from "../api/auth";
import { Log } from "logging-middleware";
import { NotificationCard } from "../components/NotificationCard";
import { NotificationFilter } from "../components/NotificationFilter";
import { useNotifications } from "../hooks/useNotifications";

export function NotificationsPage({ readIds, onRead, onUnreadCountChange }) {
  const [filter, setFilter] = useState("All");
  const [page, setPage] = useState(1);

  const { notifications, hasMore, loading, error } = useNotifications({
    page,
    notificationType: filter === "All" ? undefined : filter,
  });

  useEffect(() => {
    const count = notifications.filter((n) => !readIds?.has(n.ID)).length;
    onUnreadCountChange?.(count);
  }, [notifications, readIds, onUnreadCountChange]);

  function handleFilter(val) {
    getAuthToken().then((t) => Log("frontend", "info", "page", `filter: ${val}`, t)).catch(() => {});
    setFilter(val);
    setPage(1);
  }

  return (
    <div>
      <h2 style={{ margin: "0 0 16px", fontSize: 20 }}>Notifications</h2>

      <NotificationFilter value={filter} onChange={handleFilter} />

      {loading && <p style={{ color: "#6b7280" }}>Loading...</p>}
      {!loading && error && <p style={{ color: "#ef4444" }}>Error: {error}</p>}
      {!loading && !error && notifications.length === 0 && (
        <p style={{ color: "#6b7280" }}>No notifications{filter !== "All" ? ` for ${filter}` : ""}.</p>
      )}

      {!loading && !error && notifications.map((n) => (
        <NotificationCard
          key={n.ID}
          notification={n}
          isRead={readIds?.has(n.ID)}
          onRead={onRead}
        />
      ))}

      {!loading && !error && (page > 1 || hasMore) && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16 }}>
          <button
            onClick={() => { setPage((p) => Math.max(1, p - 1)); window.scrollTo(0, 0); }}
            disabled={page === 1}
            style={{ padding: "6px 16px", cursor: page === 1 ? "not-allowed" : "pointer", opacity: page === 1 ? 0.4 : 1 }}
          >
            ← Prev
          </button>
          <span style={{ color: "#6b7280", fontSize: 13 }}>Page {page}</span>
          <button
            onClick={() => { setPage((p) => p + 1); window.scrollTo(0, 0); }}
            disabled={!hasMore}
            style={{ padding: "6px 16px", cursor: !hasMore ? "not-allowed" : "pointer", opacity: !hasMore ? 0.4 : 1 }}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
