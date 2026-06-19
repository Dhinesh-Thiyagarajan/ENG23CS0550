import { useState } from "react";
import { NotificationCard } from "../components/NotificationCard";
import { usePriorityInbox } from "../hooks/usePriorityInbox";

export function PriorityInboxPage({ readIds, onRead }) {
  const [topN, setTopN] = useState(10);

  const { topNotifications, loading, error } = usePriorityInbox({ topN, readIds });

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 20 }}>⭐ Priority Inbox</h2>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <label style={{ fontSize: 13, color: "#6b7280" }}>Show top</label>
          <select
            value={topN}
            onChange={(e) => setTopN(Number(e.target.value))}
            style={{ padding: "4px 8px", borderRadius: 6, border: "1px solid #d1d5db", fontSize: 13 }}
          >
            {[5, 10, 15, 20, 25].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
      </div>

      <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 16 }}>
        Ranked by type weight (Placement &gt; Result &gt; Event) then by recency.
      </p>

      {loading && <p style={{ color: "#6b7280" }}>Loading...</p>}
      {!loading && error && <p style={{ color: "#ef4444" }}>Error: {error}</p>}
      {!loading && !error && topNotifications.length === 0 && (
        <p style={{ color: "#6b7280" }}>No unread notifications.</p>
      )}

      {!loading && !error && topNotifications.map((n) => (
        <NotificationCard
          key={n.ID}
          notification={n}
          isRead={readIds?.has(n.ID)}
          onRead={onRead}
        />
      ))}
    </div>
  );
}
