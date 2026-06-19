import { Log } from "logging-middleware";
import { getAuthToken } from "./auth";

const BASE_URL = "/api/evaluation-service/notifications";

// the API only accepts limit=10, anything higher returns 400
const PAGE_SIZE = 10;

export async function fetchNotifications({ page = 1, notification_type } = {}) {
  const token = await getAuthToken();

  Log("frontend", "info", "api", `fetching page=${page} type=${notification_type ?? "all"}`, token);

  const params = new URLSearchParams({ page, limit: PAGE_SIZE });
  if (notification_type) params.set("notification_type", notification_type);

  const res = await fetch(`${BASE_URL}?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const text = await res.text();
    Log("frontend", "error", "api", `notifications API ${res.status}: ${text}`, token);
    throw new Error(`Failed to fetch notifications: ${res.status}`);
  }

  const data = await res.json();
  const list = data.notifications ?? [];

  Log("frontend", "info", "api", `received ${list.length} notifications on page ${page}`, token);

  // API doesn't return a total count so we check if a full page came back
  return {
    notifications: list,
    hasMore: list.length === PAGE_SIZE,
  };
}
