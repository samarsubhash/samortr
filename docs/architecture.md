# Notely Architecture

## Overview

Notely is a MERN-stack monorepo workspace organized into two isolated packages:

- **`client/`** — React 19 + Vite + TypeScript + Tailwind CSS + TanStack Query + Tiptap + Framer Motion
- **`server/`** — Node.js + Express + TypeScript + MongoDB/Mongoose + JWT (HttpOnly cookies) + Zod

## System Architecture

```mermaid
flowchart LR
  subgraph Client["Client (React + Vite + TS)"]
    UI["Tactile UI System\n(Warm Paper / Obsidian Ink)"]
    TQ["TanStack Query Cache"]
    ED["Tiptap Block Editor\n(Debounced Autosave)"]
    API["Axios Client\n(withCredentials + CSRF)"]
  end

  subgraph Server["Server (Express + TS)"]
    MW["Helmet / CORS / RateLimit\nAuth + CSRF Middleware"]
    RT["/api/v1 Routes"]
    CT["Thin Controllers"]
    SV["Services\n(Ownership, Tree Validation,\nOptimistic Versioning)"]
    MD["Mongoose Models\n(User, Page, Task)"]
  end

  DB[("MongoDB")]

  UI --> TQ --> API
  ED --> API
  API -->|"HTTPS + HttpOnly Cookie"| MW --> RT --> CT --> SV --> MD --> DB
```

## Key Architectural Decisions

1. **HttpOnly Cookie Auth + CSRF Token**: JWTs are never stored in `localStorage`. State-changing requests verify a double-submit CSRF token alongside the HttpOnly cookie.
2. **Service Layer Isolation**: Controllers only parse validated inputs and format responses. All authorization (`ownerId` scoping), circular-tree checks, and optimistic concurrency checks live in `server/src/services/`.
3. **Optimistic Concurrency Control (`version`)**: Every `Page` document carries an integer `version`. Autosave sends `expectedVersion`; stale writes return `409 Conflict` instead of silently clobbering newer edits.
4. **Structured Editor Content**: Tiptap persists structured ProseMirror JSON alongside extracted `plainText` used strictly for full-text search indexing.
5. **Tactile Monochrome Design System**: Inspired by Japanese Bauhaus stationery and widget cards — warm paper canvas (`#F6F4EE`), crisp ink borders (`#1E1F22`), offset solid shadows, and high-contrast capsule gauges/pills, with a cohesive dark theme (`#101114`).
