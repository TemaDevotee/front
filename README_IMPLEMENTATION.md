# RAW — Implementation & Launch Guide (Frontend + Mock Backend)

> **This README matches the current repo layout with eight task files:**
>
> - `TASKS_STAGE_1_FOUNDATION.md`
> - `TASKS_STAGE_2_BACKEND.md`
> - `TASKS_STAGE_3_FRONTEND.md`
> - `TASKS_STAGE_4_CHATS.md`
> - `TASKS_STAGE_5_CHATWINDOW.md`
> - `TASKS_STAGE_6_AGENTS_KNOWLEDGE.md`
> - `TASKS_STAGE_7_UI_UX.md`
> - `TASKS_STAGE_8_TESTING.md`
> - `TASK_MONITORING.md` (progress tracker)

The goal is a **clean, working prototype** with a **mock backend**, **working login**, solid UX, and a codebase that’s easy to connect to a real backend later.

---

## 0) Definition of Done (TL;DR)

- `npm i && npm run dev:all` starts:
  - **Mock backend** on `http://localhost:3001`
  - **App (Vite)** on `http://localhost:5173`
- **Login works** without redirect loops. After login you land in the app UI.
- Feature set works and persists basic UI state:
  - **Chats list** (status groups, search by client/agent, tiny agent avatar, presence badge).
  - **Chat window** (header gradient by status, *Interfere/Return*, grey **drafts** with **Approve/Discard**, change status).
  - **Agents** (manual-approve toggle, avatar; affects chat behavior and avatars in list).
  - **Knowledge** (drawer, upload with progress, list/preview, delete).
  - **Plan/Pricing** (compact cards; upgrade updates the store).
  - **Workspaces** (switcher if >1; CRUD with confirm & persistence).
  - **Sidebar** (collapsible; 3xtr SVG recolors with theme; arrow toggler).
  - **Theme/Language** (popover positions, close-on-outside, RU/EN translations).
- **Persistence:** `localStorage["app.state.v2"]` (theme, lang, workspace, filters, etc.) and `sessionStorage` for temporary UI (e.g., group collapse states).
- **Docs present:** this README, `TASKS_*` files, and `TASK_MONITORING.md`.
- **No external AI/APIs**. Only the mock backend is used.

---

## 1) Prerequisites

- **Node.js** ≥ 20 (tested with 20/22)
- **npm** ≥ 10
- OS: Windows / macOS / Linux
- Browser: Chrome / Edge (latest)

> Check versions
```bash
node -v
npm -v
```

---

## 2) Environment

Create `.env` from the example and adjust ports if needed:

```dotenv
# .env.example → copy to .env
APP_PORT=5173
MOCK_PORT=3001
VITE_API_BASE=http://localhost:3001

# Demo login (mock backend only, DO NOT use in prod)
DEMO_ALPHA_USER=alpha
DEMO_ALPHA_PASS=Alpha123!
DEMO_BRAVO_USER=bravo
DEMO_BRAVO_PASS=Bravo123!
DEMO_CHARLIE_USER=charlie
DEMO_CHARLIE_PASS=Charlie123!
```

> Copy once after cloning:
```bash
cp .env.example .env      # macOS/Linux
# or on Windows
copy .env.example .env
```

---

## 3) NPM Scripts

> **Root `package.json`** should expose at least:

- `mock:dev` — starts the mock backend on `MOCK_PORT`
- `dev` — starts the Vite app on `APP_PORT`
- `dev:all` — runs both in parallel
- `build` / `preview` — optional production build & preview
- `lint` (optional)

**Run locally:**
```bash
npm install
npm run dev:all
# App:  http://localhost:5173
# Mock: http://localhost:3001/health  → { ok: true, uptime: <seconds> }
```

> **Windows note:** pass ports using `%VAR%` (not `$VAR`). Example in scripts:
>
> `vite --config apps/main-app/vite.config.ts --port %APP_PORT%`

---

## 4) Repository Layout (clean)

```
root/
├─ apps/
│  ├─ main-app/                  # Frontend (Vite)
│  │  ├─ index.html
│  │  ├─ vite.config.ts
│  │  └─ src/
│  │     ├─ main.ts
│  │     ├─ router/
│  │     ├─ stores/
│  │     ├─ api/                 # single adapter to backend
│  │     │  ├─ http.ts
│  │     │  ├─ types.ts
│  │     │  ├─ chats.ts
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
│  │        ├─ DashboardView.vue
│  │        ├─ ChatsView.vue
│  │        ├─ ChatWindow.vue
│  │        ├─ AgentsView.vue
│  │        ├─ AgentDetailView.vue
│  │        ├─ KnowledgeView.vue
│  │        ├─ PricingView.vue
│  │        └─ NotFoundView.vue
│  └─ mock-backend/              # Express / Fastify mock server
│     ├─ server.js
│     ├─ data/
│     │  ├─ db.json              # in-memory snapshot (optional)
│     │  └─ uploads/             # knowledge file storage
│     └─ seeds/
│        └─ seed.js              # demo data (tenants)
├─ .env.example
├─ TASKS_STAGE_1_FOUNDATION.md
├─ TASKS_STAGE_2_BACKEND.md
├─ TASKS_STAGE_3_FRONTEND.md
├─ TASKS_STAGE_4_CHATS.md
├─ TASKS_STAGE_5_CHATWINDOW.md
├─ TASKS_STAGE_6_AGENTS_KNOWLEDGE.md
├─ TASKS_STAGE_7_UI_UX.md
├─ TASKS_STAGE_8_TESTING.md
├─ TASK_MONITORING.md
└─ README_IMPLEMENTATION.md
```

> **Removed:** any simulator/admin app and any external AI provider code.

---

## 5) Login & Accounts

- **Route:** `POST /auth/login { username, password } → { token, account: { id, username, tenantId } }`
- **Demo credentials** (also in `.env.example`):
  - `alpha / Alpha123!`
  - `bravo / Bravo123!`
  - `charlie / Charlie123!`
- The app stores `token` and account in `localStorage["auth.v1"]` and automatically adds
  `Authorization: Bearer <token>` to requests (see `src/api/http.ts`).

### Per-account data
The mock backend issues tokens bound to **tenants** (`alpha`, `bravo`, `charlie`). All CRUD and list endpoints are **tenant-scoped**, so each account sees **its own chats, agents, files, workspaces, plan**.

> **If you see “Invalid credentials”:**
> 1) Open DevTools → Network → `login` request should be **200**.  
> 2) Clear storage: Application → Local Storage → remove `auth.v1` & `app.state.v2`, then retry.  
> 3) Ensure the mock backend is actually running on `MOCK_PORT` and `VITE_API_BASE` matches.

---

## 6) Feature Notes (what to expect)

### Routing
- `/` → dashboard (or `/login` when not authenticated)
- `/chats`, `/chats/:id`
- `/agents`, `/agents/:id`
- `/knowledge`
- `/account-plan`

### Stores
- `chatStore`, `draftStore`, `presenceStore`, `agentStore`, `workspaceStore`, `knowledgeStore`, `billingStore`, `themeStore`, `langStore`
- Persist UI in `localStorage["app.state.v2"]`; short‑lived UI in `sessionStorage`

### Chats List
- Group by status (collapsible), search by client/agent, tiny agent avatar, presence badge

### Chat Window
- Header gradient by status
- **Interfere / Return** flow
- Agent **drafts** (gray) with **Approve/Discard**
- Status dropdown → updates the chat

### Agents
- Manual approve toggle; avatar (URL/upload)

### Knowledge
- Drawer for upload (multipart with progress), list/preview, delete

### Plan / Pricing
- Compact cards; POST `/plan/upgrade` updates store

### Theme + Language
- RU/EN translations; popovers positioned correctly; click‑outside closes; 3xtr logo recolors with theme

---

## 7) Mock Backend (summary)

- **Health:** `GET /health` → `{ ok: true, uptime }`
- **Auth:** `POST /auth/login`
- **Presence:** `POST /presence/join|leave`, `GET /presence`
- **Chats:** `GET /chats`, `GET /chats/:id`, `GET /chats/:id/messages?since&limit`,
  `POST /chats/:id/messages`, `POST /chats/:id/status`,
  `POST /chats/:id/interfere`, `POST /chats/:id/return`
- **Drafts:** `POST /chats/:id/drafts/:draftId/approve|discard`
- **Agents:** `GET /agents`, `PATCH /agents/:id`
- **Workspaces:** `GET /workspaces`, `POST /workspaces`, `PATCH /workspaces/:id`, `DELETE /workspaces/:id`
- **Knowledge:** `GET /knowledge`, `POST /knowledge/upload`, `DELETE /knowledge/:id`, `GET /knowledge/:id`
- **Plan:** `POST /plan/upgrade`

All endpoints are **tenant‑scoped** by the token.

---

## 8) How to Launch

```bash
# 1) Install deps
npm install

# 2) Prepare env
cp .env.example .env            # (Windows: copy .env.example .env)

# 3) Start both servers
npm run dev:all

# App → http://localhost:5173/
# Mock → http://localhost:3001/health
```

### First Login
Use one of the demo accounts:
- `alpha / Alpha123!`
- `bravo / Bravo123!`
- `charlie / Charlie123!`

---

## 9) Smoke Test (manual QA)

1. `/chats` shows grouped cards with colors; collapse/expand persists (sessionStorage).
2. Search finds by client and agent names.
3. Open a chat with status **attention**, click **Interfere**, type and send an **operator** message.
4. A gray **draft** from the agent appears; **Approve** it → moves to live messages.
5. Click **Return to agent**; when agent has `manualApprove=true`, next agent replies come as drafts.
6. Change status in chat; header gradient updates.
7. Presence increases on entering chat; decreases after reload/leave.
8. Agents page: toggle manual approve; set avatar; tiny avatars appear in list.
9. Knowledge: open drawer → upload file → see progress → preview/delete.
10. Plan: upgrade; value persists in store.
11. Sidebar: collapse; 3xtr logo recolors; workspace switcher visible only for >1 workspace.

---

## 10) Troubleshooting

- **Cannot bind ports / EACCES**  
  Another app uses the port. Edit `.env` (e.g., `APP_PORT=5180`, `MOCK_PORT=3100`) and restart.
- **Invalid credentials**  
  Clear local/session storage, confirm mock is running, and `VITE_API_BASE` matches the mock URL.
- **CORS / 401 on any call**  
  Ensure the mock server prints `Mock backend listening on <port>` and allows `http://localhost:<APP_PORT>`.
- **Uploads failing**  
  Check that `apps/mock-backend/data/uploads/` exists and the process has write permissions.

---

## 11) Handoff Notes

- **API adapter first** (`src/api/**`). To plug a real backend, keep contracts and only swap base URL and auth header handling in `http.ts`.
- **No secrets stored**. Only demo logins and UI state in storage.
- **Knowledge** uses local files; real impl can switch to S3/GCS with signed URLs.

---

## 12) Mapping to Task Files

- **Stage 1 — Foundation:** tooling, Vite, Pinia, i18n, themes, base layout
- **Stage 2 — Backend:** mock server, tenants, auth, seeds, endpoints
- **Stage 3 — Frontend:** router, stores, http adapter, persistence
- **Stage 4 — Chats:** list UI, grouping, search, presence badge
- **Stage 5 — Chat Window:** gradients, Interfere/Return, drafts approve/discard, status
- **Stage 6 — Agents & Knowledge:** agent toggles/avatars, upload + list + delete
- **Stage 7 — UI/UX polish:** sidebar collapse, logo recolor, popovers, RU/EN
- **Stage 8 — Testing:** smoke scenarios and (optional) e2e

Keep `TASK_MONITORING.md` updated while implementing and testing.
