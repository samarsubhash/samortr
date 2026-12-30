# Notely

A minimalist, tactile, Notion-inspired personal productivity workspace built with the **MERN stack** (`MongoDB`, `Express`, `React`, `Node.js`) and **TypeScript**.

Designed around a warm-paper Bauhaus aesthetic (`#F6F4EE`, `#E6E1D7`, `#1E1F22`) with tactile ink borders, capsule gauges, and a matching obsidian dark mode (`#101114`).

## Features

- **Secure Authentication:** Registration, login, logout, `bcrypt` hashing (12 rounds), `HttpOnly` JWT cookies, double-submit CSRF protection, and rate limiting.
- **Tactile Dashboard:** Real MongoDB-backed recently edited pages, task overview counters, completion gauge bar, and live day-strip clock widget.
- **Nested Page Tree:** Collapsible sidebar, expandable subpages, favorites, duplicate, trash/restore, permanent delete with confirmation dialogs, and server-side **circular relationship prevention**.
- **Block-Based Editor (Tiptap):** Headings (H1–H3), bold/italic/underline/strike, inline code, code blocks, links, bullet & numbered lists, checklists, blockquotes, dividers, floating bubble toolbar, and `/` slash command menu.
- **Versioned Autosave:** Debounced saves with sequence-number stale-response protection, optimistic concurrency (`expectedVersion` -> `409 Conflict`), retry button, and `beforeunload` guard.
- **Global Command Palette (`Ctrl+K` / `Cmd+K`):** Debounced ownership-scoped search over titles and document content.
- **Task Manager:** Create, complete, filter by status/priority, sort by due date, and delete tasks linked to workspace pages.
- **Light & Dark Themes:** Full CSS design token system respecting `prefers-reduced-motion`.

## Architecture

```mermaid
flowchart LR
  UI["React + Vite + TS\n(Tiptap, TanStack Query, Tailwind)"] -->|"withCredentials + x-csrf-token"| API["Express + TS\n(/api/v1)"]
  API --> MW["Helmet · CORS · RateLimit\nAuth · CSRF · Zod"]
  MW --> SV["Service Layer\n(Ownership, Circular Check, Versioning)"]
  SV --> DB[("MongoDB + Mongoose")]
```

## Quick Start

```powershell
# 1. Install dependencies
npm install

# 2. Configure environment variables
Copy-Item .env.example server\.env
# Edit server/.env with your MONGODB_URI and a strong JWT_SECRET

# 3. Optional: seed a local demo workspace (demo@notely.local / NotelyDev123)
npm run build --workspace=server
node server/dist/seed.js

# 4. Run server & client in separate terminals
npm run dev:server
npm run dev:client
```

## Running Tests

```powershell
npm test
```

## Documentation

- [Architecture Overview](docs/architecture.md)
- [REST API Reference](docs/api.md)
- [Code0 Usage Log](docs/code0-usage.md) *(placeholders until completed personally in Code0)*

## Known Limitations

- Dependencies and tests must be run locally in an online environment to install packages from npm.
- Drag-and-drop reordering in the sidebar page tree and a Kanban task board are planned future enhancements.
