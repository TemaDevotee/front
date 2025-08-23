# ARCHITECTURE

This document outlines the main modules, data model, and flows.

## High-Level

```
[Login] --(auth)--> [App Shell]
   |                     |
   v                     v
 [router guard]     [Sidebar + Header]
                         |
         -----------------------------------
         |         |        |       |      |
       Chats     Agents   Knowledge  Plan  Settings
```

- **Auth**: simple credentials against mock `/auth/login`. Token is kept in memory (store), not persisted.
- **Adapter-first**: All HTTP calls in `src/api/**`.
- **State**: Pinia/Vuex-like stores; UI state persisted in `localStorage['app.state.v2']`; collapse states in `sessionStorage`.

## Data Model (TypeScript-like)

```ts
type ID = string;
type ChatStatus = 'attention' | 'live' | 'paused' | 'resolved' | 'ended' | 'idle';

interface Chat {
  id: ID;
  title: string;
  status: ChatStatus;
  agentId: ID | null;
  presenceCount: number;
  updatedAt: string;      // ISO
  workspaceId: ID;
}

interface Message {
  id: ID;
  chatId: ID;
  role: 'client' | 'agent' | 'operator';
  content: string;
  createdAt: string;
  draft?: boolean;        // agent draft
  approvedAt?: string;    // when moved live
  approvedBy?: ID;        // operator id
  visibleToClient?: boolean; // false for drafts
}

interface Agent {
  id: ID;
  name: string;
  avatarUrl?: string;
  manualApprove: boolean;
}

interface Workspace {
  id: ID;
  name: string;
  isDefault?: boolean;
}

interface KnowledgeFile {
  id: ID;
  name: string;
  size: number;
  mime: string;
  path: string;
  uploadedAt: string;
}

type PresenceMap = Record<ID /*chatId*/, number>;

type Plan = 'Free' | 'Pro' | 'Business';

interface UserProfile {
  id: ID;
  email: string;
  role: 'owner' | 'manager' | 'agent';
  displayName: string;
  workspaceId: ID;
}
```

## Key Flows

### Login
1. User submits credentials → `POST /auth/login`.
2. Store `{ token, profile }` in `authStore` (token in memory only).
3. Router guard allows navigation to protected routes.

### Interfere / Drafts
1. Operator clicks **Interfere** → `POST /chats/:id/interfere`.
2. Their input is enabled; others see disabled Interfere.
3. Mock agent generates **draft** messages (role `agent`, `draft=true`, `visibleToClient=false`).
4. Operator clicks **Approve** → draft converted to normal `Message` with `approvedAt/By`, `visibleToClient=true`.
5. **Discard** deletes draft.

### Return to Agent
- `POST /chats/:id/return`.
- If `agent.manualApprove=true` → new agent replies remain drafts.
- Else replies go live.

### Presence
- On mount: `POST /presence/join`.
- On unmount/`beforeunload`: `POST /presence/leave`.
- `GET /presence` feeds presence badges in chats list.

### Knowledge Upload
- `POST /knowledge/upload` (multipart), file saved under `data/uploads` with metadata returned.
- List, preview (stream endpoint), delete.

### Workspaces
- CRUD endpoints; default workspace cannot be deleted. Switcher visible only if >1.
