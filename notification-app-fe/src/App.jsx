import { useState, useCallback } from "react";
import { createTheme, ThemeProvider, CssBaseline } from "@mui/material";
import { getAuthToken } from "./api/auth";
import { Log } from "logging-middleware";
import { NotificationsPage } from "./pages/NotificationsPage";
import { PriorityInboxPage } from "./pages/PriorityInboxPage";

const theme = createTheme({
  palette: { primary: { main: "#2563eb" } },
  typography: { fontFamily: "Inter, sans-serif" },
});

export default function App() {
  const [tab, setTab] = useState("all");
  const [readIds, setReadIds] = useState(() => new Set());
  const [unreadCount, setUnreadCount] = useState(0);

  const markRead = useCallback((id) => {
    setReadIds((prev) => {
      if (prev.has(id)) return prev;
      getAuthToken()
        .then((t) => Log("frontend", "info", "state", `notification read: ${id}`, t))
        .catch(() => {});
      return new Set([...prev, id]);
    });
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <div style={{ background: "#2563eb", padding: "12px 20px", display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ color: "white", fontSize: 18, fontWeight: 700 }}>Campus Notifications</span>
      </div>

      <div style={{ background: "#1e40af", display: "flex" }}>
        <button
          onClick={() => setTab("all")}
          style={{
            flex: 1,
            padding: "10px 0",
            background: "none",
            border: "none",
            borderBottom: tab === "all" ? "3px solid #f59e0b" : "3px solid transparent",
            color: tab === "all" ? "white" : "rgba(255,255,255,0.6)",
            fontWeight: 600,
            cursor: "pointer",
            fontSize: 14,
          }}
        >
          🔔 All Notifications {unreadCount > 0 && <span style={{ background: "#ef4444", color: "white", borderRadius: 999, padding: "1px 6px", fontSize: 11, marginLeft: 4 }}>{unreadCount}</span>}
        </button>
        <button
          onClick={() => setTab("priority")}
          style={{
            flex: 1,
            padding: "10px 0",
            background: "none",
            border: "none",
            borderBottom: tab === "priority" ? "3px solid #f59e0b" : "3px solid transparent",
            color: tab === "priority" ? "white" : "rgba(255,255,255,0.6)",
            fontWeight: 600,
            cursor: "pointer",
            fontSize: 14,
          }}
        >
          ⭐ Priority Inbox
        </button>
      </div>

      <div style={{ maxWidth: 700, margin: "0 auto", padding: "24px 16px" }}>
        {tab === "all" && (
          <NotificationsPage readIds={readIds} onRead={markRead} onUnreadCountChange={setUnreadCount} />
        )}
        {tab === "priority" && (
          <PriorityInboxPage readIds={readIds} onRead={markRead} />
        )}
      </div>
    </ThemeProvider>
  );
}
