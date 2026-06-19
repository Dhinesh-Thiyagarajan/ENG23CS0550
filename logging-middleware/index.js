// Sends a structured log entry to the evaluation server.
// The log API is a protected route so a Bearer token must be provided.
// If the request fails we just warn in console — logging should never crash the app.
//
// Valid values:
//   stack:   "frontend" | "backend"
//   level:   "debug" | "info" | "warn" | "error" | "fatal"
//   pkg:     frontend → "api" | "component" | "hook" | "page" | "state"
//            backend  → "cache" | "controller" | "db" | "handler" | "repository" | "route" | "service"
//            both     → "auth" | "config" | "middleware" | "utils" | "style"

const LOG_URL = "/api/evaluation-service/logs";

export async function Log(stack, level, pkg, message, token = null) {
  try {
    const headers = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const res = await fetch(LOG_URL, {
      method: "POST",
      headers,
      body: JSON.stringify({ stack, level, package: pkg, message }),
    });

    if (!res.ok) {
      console.warn(`[log] server responded with ${res.status}`);
    }
  } catch (err) {
    console.warn("[log] failed to send:", err.message);
  }
}
