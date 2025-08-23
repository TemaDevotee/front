# RAW — Frontend + Mock Backend (Login Kept)

This repository describes a clean, working prototype with a mock backend. **Login stays enabled** (with demo accounts) and there are **no external AI/APIs**. The UI/UX is polished, data flows stable, and the code is ready so another developer can plug in a real backend later with minimal friction.

---

## 0) TL;DR (Definition of Done)

- `npm i && npm run dev:all` starts:
  - Mock backend at `http://localhost:3001`
  - Frontend app at `http://localhost:5173`
- App shows **Login** first. With valid demo credentials you land in the main UI with no redirect loops.
- All features work:
  - **Chats list** — status colors, grouping, search by client **and agent**, tiny agent avatar (8–12px) top-right of each card, presence count/badge.
  - **Chat window** — thin **status gradient** in header, **Interfere / Return to agent**, grey **drafts** with **Approve/Discard**, **Change status** dropdown.
  - **Agents** — toggle `manualApprove` and upload avatar; influences drafts and tiny avatars in list.
  - **Knowledge** — right drawer add (“knowledgeAdd”), upload with progress, list/preview, delete.
  - **Plan/Pricing** — compact cards, Back button, legible text on gradient (panel/shadow), upgrade updates local store.
  - **Sidebar** — collapsible; **3xtr SVG** shows only in **collapsed** mode (top-left) and recolors by active **theme palette** (not only light/dark); arrow toggler.
  - **Workspaces** — switcher shows only if `workspaces.length > 1`; CRUD with confirm; persist in localStorage and update mock API.
  - **Theme/Language** — popovers open slightly above/right of icon; close on outside; correct z-index; translations RU(default)/EN.
- **Persistence**: UI state in `localStorage['app.state.v2']` (theme, language, workspace, filters etc.). Status-group collapse states in `sessionStorage`.
- **Docs present**: this README, `ARCHITECTURE.md`, and staged task files.
- **No references to admin/simulator or external AI providers** in the app.

---

## 1) System Requirements & Tooling

- Node ≥ **20.x** (tested with 20/22)
- npm ≥ **10.x**
- OS: macOS / Windows / Linux
- Browser: latest Chrome/Edge

---

## 2) Environment & Scripts

Create `.env` from example:

```bash
cp .env.example .env
```

**.env.example**
```
APP_PORT=5173
MOCK_PORT=3001
VITE_API_BASE=http://localhost:3001

# Auth-related
ENABLE_LOGIN=true
SKIP_AUTH=false

# Theming (optional defaults)
THEME=classic        # classic | graphite
LANG=ru              # ru | en
```

> On Windows, do **not** pass `$APP_PORT`/`%APP_PORT%` inline to Vite; it should read ports from `.env` directly.

**package.json scripts (expected):**
- `mock:dev` — start mock backend on `MOCK_PORT`
- `dev` — start Vite app on `APP_PORT`
- `dev:all` — start both in parallel
- `build`, `preview` — optional production build/preview
- `seed:demo` — populate mock DB with demo accounts and data
- `mock:save`, `mock:reset` — optional save/reset for mock DB snapshots

**Run:**
```bash
npm i
npm run seed:demo   # optional but recommended for initial data
npm run dev:all

# App:  http://localhost:5173  (Login page first)
# Mock: http://localhost:3001/health  -> { "ok": true, "uptime": <seconds> }
```

**Demo credentials (mocked):**
- **Owner**  — email: `owner@demo.local`  / password: `123qweQWE!@#`
- **Manager**— email: `manager@demo.local`/ password: `123qweQWE!@#`
- **Agent**  — email: `agent@demo.local`  / password: `123qweQWE!@#`

> You can disable auth while developing by setting `SKIP_AUTH=true` (login page will be skipped).

---

## 3) Project Structure (clean)

```
root/
├─ apps/
│  ├─ main-app/                 # Frontend app (Vite)
│  │  ├─ index.html
│  │  ├─ vite.config.ts
│  │  └─ src/
│  │     ├─ main.ts
│  │     ├─ router/             # login guard + routes
│  │     ├─ stores/
│  │     ├─ api/                # <-- Single adapter to backend
│  │     │  ├─ http.ts
│  │     │  ├─ types.ts
│  │     │  ├─ auth.ts
│  │     │  ├─ chats.ts
│  │     │  ├─ drafts.ts
│  │     │  ├─ presence.ts
│  │     │  ├─ agents.ts
│  │     │  ├─ workspaces.ts
│  │     │  ├─ knowledge.ts
│  │     │  └─ plan.ts
│  │     ├─ assets/
│  │     │  └─ logo-3xtr.svg
│  │     ├─ components/
│  │     │  ├─ Sidebar.vue
│  │     │  ├─ WorkspaceSwitcher.vue
│  │     │  ├─ Toast.vue
│  │     │  ├─ Popover.vue
│  │     │  ├─ StatusDot.vue
│  │     │  ├─ QuotaBar.vue
│  │     │  └─ ui/**
│  │     └─ views/
│  │        ├─ LoginView.vue
│  │        ├─ ChatsView.vue
│  │        ├─ ChatWindow.vue
│  │        ├─ AgentsView.vue
│  │        ├─ AgentDetailView.vue
│  │        ├─ KnowledgeView.vue
│  │        ├─ PricingView.vue
│  │        ├─ DashboardView.vue   # optional
│  │        └─ NotFoundView.vue
│  └─ mock-backend/             # Express/Fastify/etc.
│     ├─ server.js
│     ├─ data/
│     │  ├─ db.json
│     │  └─ uploads/            # Knowledge files live here
│     └─ seeds/
│        └─ seed.js             # seed demo users/workspaces/chats/etc.
├─ .env.example
├─ README.md
├─ ARCHITECTURE.md
├─ TASK_MONITORING.md
├─ TASKS_STAGE_1_FOUNDATION.md
├─ TASKS_STAGE_2_BACKEND.md
├─ TASKS_STAGE_3_FRONTEND.md
├─ TASKS_STAGE_4_CHATS.md
├─ TASKS_STAGE_5_CHATWINDOW.md
├─ TASKS_STAGE_6_AGENTS_KNOWLEDGE.md
├─ TASKS_STAGE_7_UI_UX.md
└─ TASKS_STAGE_8_TESTING.md
```

> **Removed**: any old simulator/admin app folders and external AI providers.

---

## 4) Frontend Specs (with Login)

### 4.1 Routing & Auth
- If `ENABLE_LOGIN=true` and `SKIP_AUTH=false`, the app opens to `/login`, then routes to `/chats` after success.
- Add a simple credentials check against mock backend (`POST /auth/login` → `{ token, profile }`). Store token in memory (not localStorage), profile in store.
- Route guard redirects to `/login` if not authenticated.
- `Logout` clears token and goes to `/login`.

### 4.2 Stores
- `authStore` — holds `{ token, profile }`.
- `chatStore`, `draftStore`, `presenceStore`, `agentStore`, `workspaceStore`, `knowledgeStore`, `billingStore`, `themeStore`, `langStore`.
- Persist non-sensitive UI state in `localStorage['app.state.v2']`. Do **not** persist token.

### 4.3 Sidebar & Navigation
- Collapsible; when collapsed, top-left shows **3xtr SVG** (theme-colored).
- Arrow toggler (replace the “toaster” icon); smooth animation; active route highlight stable.

### 4.4 Workspaces
- Switcher appears only if `workspaces.length > 1`.
- CRUD with confirm; default workspace can’t be deleted.
- Persist + call mock API.

### 4.5 Chats List
- Status dot by `data-status` with color mapping.
- Group by status; collapsible groups; state saved to `sessionStorage`.
- Search by client **name** and **agent** name.
- Tiny agent avatar in top-right of each card (8–12px).
- Presence badge near status.

### 4.6 Chat Window
- Thin header gradient by status (horizontal).
- **Interfere** button below input **only when** `status='attention'`. On click:
  - `POST /chats/:id/interfere`, enable input for current operator; other operators see disabled Interfere.
  - Agent “replies” appear as **grey drafts** (only operator sees them), each with tiny tick icon and **Approve/Discard** inline buttons.
- **Return to agent**:
  - `POST /chats/:id/return`.
  - If `agent.manualApprove=true` → agent continues drafting; else sends live messages.
- **Change status** uses `POST /chats/:id/status`.
- Remove **Snooze** unless fully implemented.
- “Three dots” popovers render **to the right/above**, proper z-index, close on outside click.
- Presence: join on mount; leave on unmount and `beforeunload`.

### 4.7 Agents
- List and detail; toggle `manualApprove`, set avatar URL/upload.
- Tiny avatars reused in chats list.

### 4.8 Knowledge
- Drawer opens on **knowledgeAdd**.
- Upload multipart to `/knowledge/upload` with progress (MIME whitelist).
- List files, preview text/markdown, delete with confirm.

### 4.9 Plan/Pricing
- Compact cards, back button.
- Text readable on gradient (semi-transparent panel/shadow).
- `/plan/upgrade` updates store.

### 4.10 Theme & Language
- Popovers open slightly above/right; close on outside; correct z-index.
- RU default, EN provided; keys listed in `TASKS_STAGE_7_UI_UX.md`.

### 4.11 A11y & Micro-UX
- Focus rings, aria-*; minimal target size; gentle transitions; toasts for ops.

---

## 5) Mock Backend Specs

### 5.1 Basics
- Runs on `MOCK_PORT` (default 3001).
- CORS allow `http://localhost:*`.
- JSON parser + multipart for knowledge upload.
- In-memory DB with optional `mock:save`/`mock:reset`.

### 5.2 Auth
- `POST /auth/login` with `{{email,password}}` returns `{ token, profile }` for demo users.
- `POST /auth/logout` always 200; token isn’t actually validated, but endpoint exists for future use.

### 5.3 Data Models
See `ARCHITECTURE.md` for TypeScript-like interfaces (Chat, Message, Draft, Agent, Workspace, KnowledgeFile, PresenceMap, Plan).

### 5.4 Endpoints
- **Health** — `GET /health`
- **Chats** — list, detail, messages, send message, change status
- **Control** — `POST /chats/:id/interfere`, `POST /chats/:id/return`
- **Drafts** — create (agent mocked), approve, discard
- **Presence** — `join`, `leave`, `GET /presence`
- **Agents** — `GET`, `PATCH`
- **Workspaces** — `GET`, `POST`, `PATCH`, `DELETE (block default)`
- **Knowledge** — `GET`, `POST /upload`, `DELETE`, `GET /:id` stream
- **Plan** — `POST /plan/upgrade`

### 5.5 Seeds
- Users: Owner, Manager, Agent (creds above).
- Workspaces: default + extra.
- ~6 chats with all statuses.
- Agents: A (`manualApprove=false`), B (`manualApprove=true`).
- Knowledge: 2–3 small files.
- Plan: Free.

---

## 6) Theming & Color Mapping

Use CSS vars per theme (`--brand`, `--accent`, `--bg`, `--fg`, `--muted`).

Status mapping example (applied via `[data-status="..."]`):
- attention → dot: `#FF3B30`; header: `linear-gradient(90deg,#FDBA74,#EF4444)`
- live → dot: `#22C55E`; header: `linear-gradient(90deg,#34D399,#10B981)`
- resolved → dot: `#A3E635`; header: `linear-gradient(90deg,#D9F99D,#FDE68A)`
- paused → dot: `#F59E0B`; header: `linear-gradient(90deg,#FBBF24,#F59E0B)`
- ended/idle → dot: `#9CA3AF`; header: `linear-gradient(90deg,#D1D5DB,#9CA3AF)`

**3xtr SVG** should use `fill="currentColor"` (or CSS variables) so the container can recolor it by theme.

---

## 7) API Testing (curl)

```bash
# Health
curl http://localhost:3001/health

# Auth (demo)
curl -X POST http://localhost:3001/auth/login   -H "Content-Type: application/json"   -d '{"email":"owner@demo.local","password":"123qweQWE!@#"}'

# Chats
curl http://localhost:3001/chats
curl http://localhost:3001/chats/{chatId}
curl http://localhost:3001/chats/{chatId}/messages?limit=50
curl -X POST http://localhost:3001/chats/{chatId}/messages   -H "Content-Type: application/json" -d '{"role":"operator","content":"Hello"}'

# Control
curl -X POST http://localhost:3001/chats/{chatId}/interfere
curl -X POST http://localhost:3001/chats/{chatId}/return

# Drafts
curl -X POST http://localhost:3001/chats/{chatId}/drafts/{draftId}/approve
curl -X POST http://localhost:3001/chats/{chatId}/drafts/{draftId}/discard

# Presence
curl -X POST http://localhost:3001/presence/join  -H "Content-Type: application/json" -d '{"chatId":"..."}'
curl -X POST http://localhost:3001/presence/leave -H "Content-Type: application/json" -d '{"chatId":"..."}'
curl http://localhost:3001/presence

# Agents / Workspaces / Knowledge / Plan similar…
```

---

## 8) Troubleshooting

- **Redirect loop on login** — Check `.env`: `ENABLE_LOGIN=true`, `SKIP_AUTH=false`; ensure mock responds 200 on `/auth/login`.
- **Port binding errors** — Use numeric ports in `.env`; do not pass env vars inline; ensure ports are free.
- **Uploads fail** — Verify uploads dir exists and MIME whitelist includes your file type.
- **Drafts invisible** — Only visible to operator after `interfere`; ensure you called it and presence joined.
- **Workspace switcher always visible** — Only show if `workspaces.length > 1` (seed may create just one).

---

## 9) Handoff Notes

- All network calls live under `src/api/**`. To plug a real backend, keep the contracts and swap `VITE_API_BASE` and auth headers in `http.ts`.
- UI state is persisted; tokens are not.
- Knowledge storage is local files in mock; real backend should provide signed URLs or static hosting.
