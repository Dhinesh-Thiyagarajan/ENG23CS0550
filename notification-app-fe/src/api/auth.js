import { Log } from "logging-middleware";

const AUTH_URL = "/api/evaluation-service/auth";

const CREDENTIALS = {
  email: "dhineshttv@gmail.com",
  name: "Dhinesh Thiyagarajan",
  rollNo: "ENG23CS0550",
  accessCode: "BgWZSW",
  clientID: "e05aeacf-10f9-400b-8359-b487b2858949",
  clientSecret: "dphJwBkZjMhXHfRc",
};

// simple in-memory cache so we don't hit auth on every request
let token = null;
let tokenExpiresAt = 0;

export async function getAuthToken() {
  const now = Date.now() / 1000;

  // return cached token if still valid (60s buffer before expiry)
  if (token && tokenExpiresAt > now + 60) {
    return token;
  }

  const res = await fetch(AUTH_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(CREDENTIALS),
  });

  if (!res.ok) {
    const text = await res.text();
    // no token yet so we can't send an authenticated log here
    console.error(`[auth] failed ${res.status}: ${text}`);
    throw new Error(`auth failed with status ${res.status}`);
  }

  const data = await res.json();
  token = data.access_token;
  tokenExpiresAt = data.expires_in;

  Log("frontend", "info", "auth", "token acquired successfully", token);
  return token;
}
