# TASK MONITORING — Progress Log

Use this file to tick off items as they are implemented and tested.

## Definition of Done (recap)
- `npm i && npm run dev:all` boots mock (3001) + app (5173) without errors.
- Login works (no loops). Valid demo creds lead to main UI.
- Core features: chats list (colors, grouping, search client+agent, tiny avatars, presence), chat window (gradient, interfere/return, drafts approve/discard, change status), agents (manualApprove, avatar), knowledge (drawer+upload+list+preview+delete), plan/pricing (compact + back + upgrade), sidebar (collapsed SVG with theme recolor), workspaces (switcher if >1, CRUD+persist), theme/language (popover positions, RU/EN).
- Persistence in local/session storage as specified.
- Docs present; no simulator/external AI.

## Stage 1 — Foundation
- [ ] Clean structure present (apps/main-app, apps/mock-backend, etc.).
- [ ] `.env.example` with ports/base + login flags.
- [ ] Scripts: `mock:dev`, `dev`, `dev:all`, `seed:demo` (+ optional save/reset).
- [ ] Router + Login view; guard wired; logout works.

## Stage 2 — Mock Backend
- [ ] Health, Auth
- [ ] Chats + Messages + Status
- [ ] Control: Interfere / Return
- [ ] Drafts: approve/discard
- [ ] Presence
- [ ] Agents
- [ ] Workspaces
- [ ] Knowledge (upload/list/preview/delete)
- [ ] Plan upgrade
- [ ] Seeds: 3 demo users + data

## Stage 3 — Frontend Core
- [ ] API layer under `src/api/**`
- [ ] Stores
- [ ] Views + Components shells compile

## Stage 4 — Chats List
- [ ] Status colors + grouping + sessionStorage
- [ ] Search by client + agent
- [ ] Tiny avatars + presence badges

## Stage 5 — Chat Window
- [ ] Header gradient by status
- [ ] Interfere/Return flow
- [ ] Grey drafts with Approve/Discard
- [ ] Change status dropdown
- [ ] Presence join/leave

## Stage 6 — Agents & Knowledge
- [ ] Agents: toggle manualApprove, avatar
- [ ] Knowledge: drawer+upload+list+preview+delete

## Stage 7 — UI/UX polish
- [ ] Sidebar collapse + 3xtr SVG recolor
- [ ] Theme/Language popovers
- [ ] Pricing compact + Back
- [ ] A11y + toasts + empty/loading states

## Stage 8 — Testing
- [ ] Manual smoke checklist passes
- [ ] (Optional) Playwright single happy-path
