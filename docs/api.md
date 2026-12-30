# Notely REST API (`/api/v1`)

All responses use a consistent envelope:
- Success: `{ "success": true, "data": { ... }, "message"?: "..." }`
- Error: `{ "success": false, "error": { "code": "...", "message": "...", "details"?: ... } }`

Mutating requests on authenticated routes require both the `HttpOnly` `notely_token` cookie and the matching `x-csrf-token` header.

## Auth
- `POST /auth/register` — Create account and start session
- `POST /auth/login` — Authenticate and start session
- `POST /auth/logout` — Clear session cookies
- `GET /auth/me` — Get current authenticated user
- `PATCH /auth/preferences` — Persist theme/sidebar preferences

## Pages
- `GET /pages?trashed=true|false&favorite=true|false` — List user's pages
- `POST /pages` — Create page or subpage (`parentId`)
- `GET /pages/:id` — Fetch single page
- `PATCH /pages/:id` — Update title/icon/cover/content (`expectedVersion` -> `409` on conflict)
- `DELETE /pages/:id` — Soft-delete page & descendants to Trash
- `POST /pages/:id/duplicate` — Duplicate page
- `PATCH /pages/:id/favorite` — Toggle favorite
- `PATCH /pages/:id/move` — Reparent page (rejects circular hierarchy)
- `PATCH /pages/:id/restore` — Restore page & descendants (promotes to root if parent is trashed)
- `DELETE /pages/:id/permanent` — Permanently delete trashed page & descendants

## Search, Tasks & Dashboard
- `GET /search?q=` — Ownership-scoped title & content search (recent pages when empty)
- `GET /tasks?status=&priority=&sort=dueDate|createdAt` — List tasks
- `POST /tasks` — Create task
- `GET /tasks/:id` — Fetch task
- `PATCH /tasks/:id` — Update task
- `DELETE /tasks/:id` — Delete task
- `GET /dashboard` — Real `recentPages`, `favoritePages`, and task summary counts
