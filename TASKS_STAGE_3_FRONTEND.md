# STAGE 3 — FRONTEND CORE

## FE-001 — API Layer (`src/api/**`)
Create modules:
- `http.ts` — base fetch with error handling.
- `auth.ts` — login/logout.
- `chats.ts`, `drafts.ts`, `presence.ts`, `agents.ts`, `workspaces.ts`, `knowledge.ts`, `plan.ts` — thin wrappers for endpoints.
- `types.ts` — shared interfaces.

## FE-002 — Stores
- `authStore`, `chatStore`, `draftStore`, `presenceStore`, `agentStore`, `workspaceStore`, `knowledgeStore`, `billingStore`, `themeStore`, `langStore`.
- Persist UI state only (`localStorage['app.state.v2']`).

## FE-003 — Views
- `LoginView.vue` — simple email/password form.
- `ChatsView.vue`, `ChatWindow.vue`, `AgentsView.vue`, `AgentDetailView.vue`, `KnowledgeView.vue`, `PricingView.vue`.
- `NotFoundView.vue`, optional `DashboardView.vue`.

## FE-004 — Components
- `Sidebar.vue`, `WorkspaceSwitcher.vue`, `Toast.vue`, `Popover.vue`, `StatusDot.vue`, `QuotaBar.vue`, `ui/**`.
