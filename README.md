# Samortr

> **Live Demo:** [https://samortr.vercel.app](https://samortr.vercel.app) · **API Health:** [https://samortr-api.onrender.com/api/v1/health](https://samortr-api.onrender.com/api/v1/health) · **Demo Login:** `demo@notely.local` / `NotelyDev123` *(or create a new account)*

A minimalist, tactile, Notion-inspired personal productivity workspace built with the **MERN stack** (`MongoDB`, `Express`, `React`, `Node.js`) and **TypeScript**.

Designed around a warm-paper Bauhaus aesthetic (`#F6F4EE`, `#E6E1D7`, `#1E1F22`) with tactile ink borders, custom monochrome ink-cat illustrations, capsule gauges, and a matching obsidian dark mode (`#101114`).

## Features

- **Secure Authentication:** Registration, login, logout, `bcrypt` hashing (configurable via `BCRYPT_SALT_ROUNDS`, default `12`), `HttpOnly` JWT cookies (`SameSite=Strict`), timing-safe double-submit CSRF protection, and rate limiting.
- **Tactile Dashboard:** Real MongoDB-backed recently edited pages, task overview counters, live **Focus State** progression strip, completion gauge bar, and day-strip clock widget.
- **Nested Page Tree:** Collapsible sidebar, expandable subpages, favorites, duplicate, trash/restore (with ancestor-chain orphan protection), permanent delete with confirmation dialogs, and server-side **circular relationship prevention**.
- **Block-Based Editor (Tiptap):** Headings (H1–H3), bold/italic/underline/strike, inline code, code blocks, safe links, bullet & numbered lists, checklists, blockquotes, dividers, floating bubble toolbar, and `/` slash command menu.
- **Versioned Autosave:** Debounced saves with in-flight serialization (`inFlightRef`), optimistic concurrency (`expectedVersion` -> `409 Conflict`), retry button preserving newer edits, and `beforeunload` guard.
- **Global Command Palette (`Ctrl+K` / `Cmd+K`):** Debounced ownership-scoped search over titles and document content.
- **Task Manager:** Create, complete, filter by status/priority, sort by due date, and delete tasks linked to workspace pages.
- **Light & Dark Themes:** Full CSS design token system respecting `prefers-reduced-motion`.

## Technologies Used

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS v4, React Router, TanStack Query, Axios, Zustand, Tiptap v2, Lucide React, Vitest, React Testing Library
- **Backend:** Node.js, Express, TypeScript, MongoDB, Mongoose, JWT, bcryptjs, Zod, Helmet, CORS, Express Rate Limit, Vitest, Supertest, MongoDB Memory Server

## Application Architecture

```mermaid
flowchart LR
  UI["React + Vite + TS\n(Tiptap, TanStack Query, Tailwind)"] -->|"withCredentials + x-csrf-token"| API["Express + TS\n(/api/v1)"]
  API --> MW["Helmet · CORS · RateLimit\nAuth · CSRF · Zod"]
  MW --> SV["Service Layer\n(Ownership, Circular Check, Versioning)"]
  SV --> DB[("MongoDB + Mongoose")]
```

- See [docs/architecture.md](docs/architecture.md) for architectural decisions.
- See [docs/api.md](docs/api.md) for the full `/api/v1` REST API reference.

## Installation & Execution

### Option A — Quick Demo (Zero MongoDB Install)

```powershell
# 1. Install dependencies
npm install

# 2. Create server/.env with a random JWT_SECRET
Copy-Item .env.example server\.env

# 3. Start backend with embedded in-memory MongoDB + seeded sample workspace
npm exec --workspace=server tsx src/dev-memory.ts

# 4. In a second terminal, start frontend
npm run dev:client
```

Open `http://localhost:5173` and sign in with `demo@notely.local` / `NotelyDev123` (or create a new account).

### Option B — Persistent MongoDB (Local or Atlas)

```powershell
# 1. Configure MONGODB_URI and JWT_SECRET in server/.env
# 2. Optional: seed local dev workspace
npm run build --workspace=server
node server/dist/seed.js

# 3. Run backend and frontend in separate terminals
npm run dev:server
npm run dev:client
```

## Testing

```powershell
npm run typecheck  # Client + Server TypeScript verification
npm run build      # Production build (client + server)
npm test           # Run all backend & frontend tests
```

Latest verified test results:
- **Backend (`server/tests/api.test.ts`):** `13/13 passed` (auth, CSRF rejection, ownership isolation, cross-user task blocking, circular hierarchy & grandchild move prevention, cascading trash, orphan-safe restore, optimistic concurrency `409`, search isolation).
- **Frontend (`client/src/test/components.test.tsx`):** `4/4 passed` (`LoginPage` validation, password visibility toggle, `GaugeBar` accessibility, `ThemeToggle`).

## Screenshots

### Light Mode — Warm Paper & Ink
![Samortr Dashboard — Light Mode](docs/screenshots/dashboard-light.png)

### Dark Mode — Obsidian Ink
![Samortr Dashboard — Dark Mode](docs/screenshots/dashboard-dark.png)

## Code0 Usage Experience

I used the **Code0 VS Code extension** during development across **4 documented activities** (full details, prompts, verifications, and decisions in [docs/code0-usage.md](docs/code0-usage.md)):

1. **Auth Security Review:** Adopted unified JWT error messaging, `sameSite: "strict"`, and configurable `BCRYPT_SALT_ROUNDS`; intentionally rejected per-request CSRF rotation (breaks parallel requests) and 14–16 default bcrypt rounds (CPU latency).
2. **Zod Request Validation Audit:** Adopted `content` key/size bounds, strict `coverImage` HTTPS/preset whitelisting, explicit `.strip()`, `expectedVersion` upper bound, and aligned task error messages; caught that Zod v3 lacks `z.record().max()` and changed `dueDate >= now` to `2000–2100` so overdue tasks stay editable.
3. **Nested Page Hierarchy Review:** Caught that Code0's `movePage` cycle claim was a false positive (existing upward walk already blocks `B -> C -> B`) and that its `collectDescendantIds` DB query would create N+1 queries and break restore/permanent-delete; adopted a safe full-chain orphan check in `restorePage`.
4. **Integration Test Generation:** Code0 expanded `server/tests/api.test.ts` from 4 to **13 passing tests** covering CSRF failures, cross-user task access, grandchild circular moves, cascading trash, and orphan restoration; removed the past-date rejection test since overdue tasks are valid.

*(Activity 5 in `docs/code0-usage.md` remains optional/unrun due to the daily free-tier request limit.)*

## Known Limitations

- The zero-config `dev-memory.ts` mode resets data on server restart; use local MongoDB or MongoDB Atlas for persistence.
- Drag-and-drop page reordering and a Kanban task board are planned future enhancements.
- Production cross-origin deployment requires `COOKIE_SECURE=true` and `sameSite: "none"` (or serving API and client behind the same domain).
