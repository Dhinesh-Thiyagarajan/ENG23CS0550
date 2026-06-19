import { useState, useEffect, useCallback, useRef } from "react";
import { Log } from "logging-middleware";
import { getAuthToken } from "../api/auth";
import { fetchNotifications } from "../api/notifications";

// higher weight = more important
const WEIGHT = { Placement: 3, Result: 2, Event: 1 };

function score(n) {
  // weight drives priority, timestamp breaks ties between same-type notifications
  return (WEIGHT[n.Type] ?? 0) + new Date(n.Timestamp).getTime() / 1e12;
}

function rankNotifications(all, readIds, topN) {
  return all
    .filter((n) => !readIds?.has(n.ID))
    .sort((a, b) => score(b) - score(a))
    .slice(0, topN);
}

export function usePriorityInbox({ topN = 10, readIds } = {}) {
  const [topNotifications, setTopNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // keep all fetched notifications in a ref so we can re-rank without
  // hitting the network every time the user reads something
  const allRef = useRef([]);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const all = [];
      let page = 1;

      // paginate until we run out of results (max 10 pages = 100 notifications)
      while (page <= 10) {
        const data = await fetchNotifications({ page });
        all.push(...data.notifications);
        if (!data.hasMore) break;
        page++;
      }

      allRef.current = all;
      setTopNotifications(rankNotifications(all, readIds, topN));

      const token = await getAuthToken().catch(() => null);
      Log("frontend", "info", "hook", `priority inbox built: ${all.length} total, showing top ${topN}`, token);
    } catch (err) {
      const token = await getAuthToken().catch(() => null);
      Log("frontend", "error", "hook", `usePriorityInbox failed: ${err.message}`, token);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [topN]); // only re-fetch when topN changes

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // when a notification gets read, re-rank locally — no network call needed
  useEffect(() => {
    if (allRef.current.length > 0) {
      setTopNotifications(rankNotifications(allRef.current, readIds, topN));
    }
  }, [readIds, topN]);

  return { topNotifications, loading, error };
}
