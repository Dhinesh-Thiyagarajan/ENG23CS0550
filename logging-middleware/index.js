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
