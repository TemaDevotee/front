# STAGE 1 — FOUNDATION (with Login)

## FOUND-001 — Project skeleton
- Create clean folders:
  - `apps/main-app` (Vite) and `apps/mock-backend` (Express/Fastify).
  - `apps/mock-backend/data/uploads` must exist.
- Remove simulator/admin folders and any external AI providers.

## FOUND-002 — Env & scripts
- Add `.env.example`:
  - `APP_PORT=5173`, `MOCK_PORT=3001`, `VITE_API_BASE=http://localhost:3001`
  - `ENABLE_LOGIN=true`, `SKIP_AUTH=false`
- Add scripts to `package.json`:
  - `mock:dev`, `dev`, `dev:all`, `seed:demo`, (`mock:save`, `mock:reset` optional)
- Ensure Vite reads ports from `.env` (no `$APP_PORT` on CLI).

## FOUND-003 — Router & Login
- Add `LoginView.vue`.
- Add `authStore` (token in memory only, profile in store).
- Add route guard:
  - If `ENABLE_LOGIN=true && SKIP_AUTH=false` → protect routes and redirect to `/login` if not authenticated.
  - Else allow free navigation.
- Add `Logout` action (header/user menu).

## FOUND-004 — App shell & assets
- Sidebar (collapsible), header, content area.
- Place `assets/logo-3xtr.svg` and prepare theme-driven recolor (via CSS vars / currentColor).
