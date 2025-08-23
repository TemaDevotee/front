# STAGE 2 — MOCK BACKEND (Express/Fastify)

## BACK-001 — Boot & Health
- Start on `MOCK_PORT` from `.env`.
- `GET /health` → `{ ok:true, uptime:number }`

## BACK-002 — Auth
- `POST /auth/login` with `{ email, password }`:
  - Accept demo users:
    - owner@demo.local / 123qweQWE!@#
    - manager@demo.local / 123qweQWE!@#
    - agent@demo.local / 123qweQWE!@#
  - Return `{ token: string, profile: { id, email, role, displayName, workspaceId } }`
- `POST /auth/logout` → `{ ok:true }`

## BACK-003 — Chats & Messages & Control
- `GET /chats` → `Chat[]` (include derived `presenceCount`).
- `GET /chats/:id` → `{ chat, lastMessages }`.
- `GET /chats/:id/messages?since&limit` → `Message[]`.
- `POST /chats/:id/messages { role, content }` → create message.
- `POST /chats/:id/status { status }` → update chat status.
- `POST /chats/:id/interfere` → mark chat controlled by operator; enable drafts for agent.
- `POST /chats/:id/return` → return control to agent.

## BACK-004 — Drafts
- When under operator control or agent has manualApprove: agent replies are **drafts**:
  - `Message` with `draft=true`, `visibleToClient=false`, `role='agent'`.
- Add endpoints:
  - `POST /chats/:id/drafts/:draftId/approve` → convert to live message (`draft=false`, `visibleToClient=true`, set `approvedAt`, `approvedBy`).
  - `POST /chats/:id/drafts/:draftId/discard` → delete draft.

## BACK-005 — Presence
- `POST /presence/join { chatId }`
- `POST /presence/leave { chatId }`
- `GET /presence` → map of `{ [chatId]: count }`

## BACK-006 — Agents
- `GET /agents`
- `PATCH /agents/:id { manualApprove?, avatarUrl? }` → update

## BACK-007 — Workspaces
- `GET /workspaces`
- `POST /workspaces { name }`
- `PATCH /workspaces/:id { name }`
- `DELETE /workspaces/:id` (block if default)

## BACK-008 — Knowledge
- `GET /knowledge` → list metadata
- `POST /knowledge/upload` (multipart: `file`) → save under `data/uploads`; record metadata
- `GET /knowledge/:id` → stream/download
- `DELETE /knowledge/:id`

## BACK-009 — Plan
- `POST /plan/upgrade { plan }`

## BACK-010 — Seeds
- Implement `npm run seed:demo` to populate:
  - 3 demo users with different info, each with their exclusive information and data (each has different agents, knowledge, chats, etc) 
  
  Example of a single user info filled (make different for all 3 of them):
  - 1 default + extra workspace
  - ~6 chats across all statuses
  - a few messages per chat
  - 2–3 small knowledge files
  - plan: each has their own.



If needed here's an additional Assignment — Enforce tenant scoping end-to-end

В мок-сервере добавь middleware withTenant(req,res,next): вытаскивай tenantId из сессии/токена (или заглушки X-Demo-Tenant) и клади в req.tenantId. Если нет — 401.

Во всех CRUD-хэндлерах (/chats, /agents, /workspaces, /knowledge, /plan, /presence) добавь фильтрацию/запись по tenantId. На чтении — findMany({ tenantId:req.tenantId }); на записи — присваивай tenantId.

В сидере создай 3 tenant + разный набор данных, и свяжи пользователей с соответствующим tenantId.

На фронте: при логине сохрани tenantId в authStore, а api/http добавляй его в заголовок X-Demo-Tenant (или cookie). При logout чисть кэш/сторы.

Добавь /auth/whoami для быстрой диагностики (возвращай { userId, email, tenantId, role }).

Прогон «дымового» теста: логин 1 → списки, логин 2 → списки другие, файл в Knowledge одного не виден у другого.
