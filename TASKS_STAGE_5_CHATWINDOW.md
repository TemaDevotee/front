# STAGE 5 — CHAT WINDOW

## CHAT-001 — Header gradient
- Add a thin, horizontal gradient bar at the top. Bind to `chat.status`:
  - attention: orange→red
  - live: green→emerald
  - resolved: lime→amber (soft)
  - ended: red→deep red
  - default: neutral gray

## CHAT-002 — Interfere / Return
- Show **Interfere** below input only if `status='attention'` and operator not already in control.
- On click: call `/chats/:id/interfere`; enable input; disable Interfere for others.
- Show **Return to agent** while operator controls; on click call `/chats/:id/return`.

## CHAT-003 — Drafts
- When agent replies under operator control or if `agent.manualApprove=true`, display agent messages as **grey drafts** with a tiny tick.
- Each draft has inline **Approve** and **Discard** buttons:
  - Approve → convert to live message.
  - Discard → remove.
- Client never sees drafts.

## CHAT-004 — Change Status
- Dropdown or menu; POST to `/chats/:id/status`; update UI and gradient.

## CHAT-005 — Presence
- Join on mount; leave on unmount and `beforeunload`.
