import { useState, useEffect, useCallback } from "react";
import { Log } from "logging-middleware";
import { getAuthToken } from "../api/auth";
import { fetchNotifications } from "../api/notifications";

export function useNotifications({ page = 1, notificationType } = {}) {
  const [notifications, setNotifications] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchNotifications({ page, notification_type: notificationType });
      setNotifications(data.notifications);
      setHasMore(data.hasMore);
    } catch (err) {
      const token = await getAuthToken().catch(() => null);
      Log("frontend", "error", "hook", `useNotifications failed: ${err.message}`, token);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, notificationType]);

  useEffect(() => {
    load();
  }, [load]);

  return { notifications, hasMore, loading, error };
}
