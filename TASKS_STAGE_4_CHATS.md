# STAGE 4 — CHATS LIST

## CHATS-001 — Status styles
- Use `[data-status]` or `statusColorClass()` to color the dot and export a small map in CSS variables.
- Colors: attention red, live green, paused amber, resolved soft green-yellow, idle/ended gray.

## CHATS-002 — Grouping
- Group chats by status; collapsible groups; remember expand/collapse in `sessionStorage` (key per group).

## CHATS-003 — Search
- Search input should filter by:
  - client title
  - agent name (the agent assigned to the chat)

## CHATS-004 — Presence & avatars
- Presence badge next to status (count from `/presence`).
- Tiny agent avatar (8–12px) in top-right corner of each chat card.
