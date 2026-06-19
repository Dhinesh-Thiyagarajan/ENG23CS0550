# Notification System Design

## Stage 1

### Problem

The campus notification platform generates a high volume of notifications across three categories: **Placement**, **Result**, and **Event**. Users lose track of important updates because everything is displayed in a flat, chronological feed. The goal is to introduce a **Priority Inbox** that always surfaces the top _n_ most important *unread* notifications first, where _n_ is configurable by the user.

---

### Priority Model

Priority is determined by two factors:

| Factor | Logic |
|---|---|
| **Type weight** | `Placement = 3`, `Result = 2`, `Event = 1` |
| **Recency** | A small floating-point bonus derived from the Unix timestamp, so that among equal-weight items the newer one ranks higher |

**Score formula:**
```
score(n) = TYPE_WEIGHT[n.Type] + (n.Timestamp_ms / 1e12)
```

Notifications are sorted descending by score. The top _n_ unread items are displayed in the Priority Inbox.

---

### Maintaining the Top N Efficiently

New notifications will keep arriving. Here's how the top-N is kept current:

1. **On load / refresh** — fetch the latest batch (up to 100 items) from the API, filter out already-read IDs (held in a React `Set` in memory), score and sort, then slice to top _n_.

2. **Read tracking** — when a user clicks a card it is added to the shared `readIds` Set (lifted to `App.jsx`). This Set is shared between the All-Notifications page and the Priority Inbox, so reading a notification on either tab removes it from the unread pool on the other tab immediately.

3. **User-controlled N** — a slider in the Priority Inbox UI lets the user choose between 5 and 25 top notifications. Changing _n_ simply re-slices the already-sorted array; no extra API call needed.

4. **Polling / refresh** — the API is called once per mount and once whenever `readIds` or `topN` changes. A `reload` callback is also exposed from the hook so a manual refresh button can be added later.

---

### Architecture

```
App.jsx
├── readIds (Set<string>)    ← shared between both pages
│
├── NotificationsPage        ← All notifications, paginated, filterable
│   ├── useNotifications()   ← wraps fetchNotifications() with page + type params
│   ├── NotificationFilter   ← All | Placement | Result | Event toggle
│   └── NotificationCard     ← read/unread visual distinction
│
└── PriorityInboxPage        ← Top-N unread, ranked by priority score
    ├── usePriorityInbox()   ← fetches large batch, scores, slices
    └── NotificationCard
```

---

### API Integration

All API calls go through `src/api/notifications.js`, which:
- Obtains a Bearer token from `/evaluation-service/auth` (cached, refreshed when expired)
- Calls `GET /evaluation-service/notifications?page=&limit=&notification_type=`
- Logs each request and response via the `logging-middleware` package

---

### Logging Strategy

The `Log(stack, level, package, message)` function is called at key lifecycle points:

| Event | Stack | Level | Package |
|---|---|---|---|
| Token requested/received | frontend | info | auth |
| Token fetch failure | frontend | fatal | auth |
| Notifications fetched | frontend | info | api |
| API error | frontend | error | api |
| Filter/page change | frontend | info | NotificationsPage |
| Notification read | frontend | info | App |
| Priority inbox built | frontend | info | usePriorityInbox |

---

### UI Decisions

- **Material UI** only — no ShadCN, no other CSS libraries
- Cards use colour-coded borders per type: green (Placement), amber (Result), blue (Event)
- Unread notifications have a bold title + coloured border; read ones are muted
- An unread badge count on the tab icon keeps users aware of new activity
- The app runs on `http://localhost:3000` (enforced via `vite.config.js`)
