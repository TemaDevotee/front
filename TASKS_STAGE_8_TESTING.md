# STAGE 8 — TESTING & QA

## Manual Smoke
1. Login with demo creds; land on /chats.
2. Chats list shows status colors and groups; collapse/expand persists in session.
3. Search filters by client and agent names.
4. Open an attention chat; Interfere below input; send operator message.
5. Draft (agent) appears grey; Approve → visible to client.
6. Return to agent; if `manualApprove=true` drafts continue; else live.
7. Change status; header gradient updates.
8. Presence count increments/decrements on navigation/reload.
9. Agents: toggle manualApprove; set avatar; tiny avatars visible on list.
10. Knowledge: open drawer, upload, preview, delete.
11. Plan: upgrade and verify persistence.
12. Sidebar: collapse; 3xtr recolors; workspace switcher visible only if >1.

## Optional E2E
- A single Playwright/Cypress happy-path covering the above is enough.
