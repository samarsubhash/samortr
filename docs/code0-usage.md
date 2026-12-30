# Code0 AI Development Tool — Usage Log

> **Integrity Notice:** This file intentionally contains placeholders until the developer personally runs each activity inside the Code0 VS Code extension. Do **not** fabricate prompts, responses, or verification notes.

---

## Activity 1 — Security Review of Authentication Implementation

- **Date:** 2026-12-30
- **Development Problem:** Review JWT HttpOnly cookie handling, CSRF protection, bcrypt hashing, and error edge cases in `server/src/middleware/auth.ts` and `server/src/services/auth.service.ts`.
- **Exact Code0 Prompt Used:** `Review server/src/middleware/auth.ts and server/src/services/auth.service.ts for security vulnerabilities: HttpOnly JWT cookie handling, double-submit CSRF verification, bcrypt salt rounds, and session/error edge cases. List concrete improvements.`
- **Code0's Suggestion:** Suggested 6 improvements: production `secure` safeguard on CSRF cookie, per-request CSRF token rotation, raising bcrypt salt rounds to 14–16 via `BCRYPT_SALT_ROUNDS`, switching cookies from `sameSite: "lax"` to `"strict"`, reducing `JWT_EXPIRES_IN` to `"1d"`, and unifying JWT failure messages to `"Authentication required."`.
- **What I Independently Verified:** Checked cookie flags in `auth.controller.ts`, error handling in `auth.ts`, and `BCRYPT_SALT_ROUNDS` configuration in `auth.service.ts`. Noted that TanStack Query issues parallel requests on page load (dashboard + pages + autosave).
- **What I Changed or Rejected:**
  - **Adopted:** Unified JWT failure message to `"Authentication required."`, changed `sameSite` from `"lax"` to `"strict"`, and made `BCRYPT_SALT_ROUNDS` configurable via env var (clamped safely to `10–14`).
  - **Rejected:** Per-request CSRF token rotation (would break concurrent parallel requests by invalidating in-flight headers with `403 CSRF_INVALID`) and raising default bcrypt rounds above `12` (14–16 adds heavy CPU latency per login on typical hardware).
  - **Deferred:** Kept `JWT_EXPIRES_IN` configurable via env (`7d` default in dev for smooth UX without refresh tokens).
- **Final Outcome:** Hardened auth cookies and error consistency while preserving concurrent request reliability.

---

## Activity 2 — Request Validation Schema Review (Zod)

- **Date:** 2026-12-30
- **Development Problem:** Harden request validation for pages and tasks against malformed ObjectIds, oversized payloads, insecure cover URLs, and inconsistent error messages.
- **Exact Code0 Prompt Used:** `Audit server/src/validators/page.validator.ts and server/src/validators/task.validator.ts for malformed inputs, oversized payloads, invalid ObjectIds, or unsafe URL/content edge cases. Suggest tighter validation rules without breaking the API contract.`
- **Code0's Suggestion:** Flagged unstructured `content` (suggested `.max(50)` + JSON size refine), `http://` cover URLs (suggested HTTPS-only + `.url()`), missing `.min(1)` on `createPageSchema.title`, unbounded `expectedVersion`, explicit `.strip()` on schemas, bounded `dueDate`, and consistent `title` error message on `task.validator.ts`.
- **What I Independently Verified:** Checked Zod v3 API compatibility (`z.record()` has no `.max()` method), tested preset cover strings against `new URL()`, and verified overdue tasks must remain editable.
- **What I Changed or Rejected:**
  - **Adopted:** Whitelisted exact `ALLOWED_COVER_PRESETS` + `https:` URL parsing via `new URL()`, capped `content` top-level keys (`<= 50`) and serialized size (`<= 250KB`), added `.min(1)` on `createPageSchema.title`, bounded `expectedVersion` (`<= 10_000_000`), added explicit `.strip()`, aligned `updateTaskSchema.title` message, and bounded `dueDate` years (`2000–2100`).
  - **Modified/Rejected:** Replaced Code0's `z.record().max(50)` with `Object.keys(val).length <= 50` (valid in Zod v3), avoided `.url()` directly on `coverImage` so `preset:*` strings pass cleanly, and changed `dueDate >= now` to a `2000–2100` range so overdue tasks can still be updated.
- **Final Outcome:** Tightened server-side validation across pages and tasks with zero regressions.

---

## Activity 3 — Nested Page Hierarchy & Circular Reference Prevention

- **Date:** 2026-12-30
- **Development Problem:** Verify `movePage`, `trashPage`, `restorePage`, and `collectDescendantIds` in `server/src/services/page.service.ts` against circular references, orphan chains, and concurrency edge cases.
- **Exact Code0 Prompt Used:** `Review movePage, trashPage, restorePage, and collectDescendantIds in server/src/services/page.service.ts for circular reference bugs, race conditions, or orphan edge cases when moving or restoring nested pages.`
- **Code0's Suggestion:** Claimed `movePage` fails to detect `B -> C -> B` cycles and suggested a bidirectional path check; flagged orphan chains in `restorePage` (setting `parentId` to highest active ancestor); proposed per-node `findOne({ deletedAt: null })` inside `collectDescendantIds`; recommended atomic transactions for subtree trash/restore.
- **What I Independently Verified:** Traced `movePage` step-by-step on `A -> B -> C` (`pageId = B`, `newParentId = C`): `C.parentId` is `B`, so the existing upward walk already rejects with `400 CIRCULAR_HIERARCHY`. Checked `collectDescendantIds` callers: `restorePage` and `permanentlyDeletePage` specifically need trashed descendants (`deletedAt !== null`).
- **What I Changed or Rejected:**
  - **Rejected:** Code0's `movePage` rewrite (its claim was factually wrong and its proposed check would block moving a child up to a grandparent).
  - **Rejected:** Per-node `findOne({ deletedAt: null })` inside `collectDescendantIds` (creates an N+1 query storm and breaks restore/permanent-delete).
  - **Modified & Adopted:** Updated `restorePage` to walk the entire ancestor chain and promote the restored page to root (`null`) only if any ancestor is missing/trashed (or cyclic), rather than flattening healthy nesting.
  - **Noted for Production:** Multi-document subtree trash/restore should use MongoDB replica-set transactions when deployed to Atlas.
- **Final Outcome:** Caught false-positive suggestions, prevented two regressions, and strengthened orphan handling in `restorePage`.

---

## Activity 4 — Integration Test Generation

- **Date:** 2026-12-30
- **Development Problem:** Expand Vitest + Supertest integration tests in `server/tests/api.test.ts` to cover CSRF rejection, cross-user task access, grandchild circular moves, orphan restoration, and cascading trash.
- **Exact Code0 Prompt Used:** `Suggest additional Vitest + Supertest integration tests missing from server/tests/api.test.ts (such as CSRF rejection, cross-user task deletion, moving a parent into a grandchild, and restoring a child whose parent is still trashed).`
- **Code0's Suggestion:** Identified 5 missing test groups and edited `server/tests/api.test.ts` directly to grow the suite from 4 tests to 13 tests (covering missing/wrong/mismatched CSRF tokens, cross-user task delete & update returning `404 TASK_NOT_FOUND`, moving `A` into grandchild `C` returning `400 CIRCULAR_HIERARCHY`, restoring child `B` when parent `A` is trashed promoting `B` to `parentId: null`, and cascading trash across `A -> B -> C`).
- **What I Independently Verified:** Checked `task.service.ts` confirms `404 TASK_NOT_FOUND` for cross-user access; verified `api.test.ts` passes after Activity 1–3 edits (`13/13 passed`).
- **What I Changed or Rejected:** Removed Code0's draft past-date rejection assertion (past dates are valid for overdue tasks; `dueDate` is bounded to years `2000–2100` in Activity 2). Also noted Code0 repeated the inaccurate comment that `movePage` previously missed grandchild cycles.
- **Final Outcome:** Expanded backend integration suite to **13 passing tests** covering critical security and hierarchy invariants.

---

## Activity 5 — Autosave Race Condition Review *(Optional — Not Yet Run)*

- **Date:** _[YYYY-MM-DD — TBD]_
- **Development Problem:** Review client debounce + optimistic versioning flow to confirm stale network responses never overwrite newer edits.
- **Exact Code0 Prompt Used:** _[Paste the exact prompt you ran in Code0]_
- **Code0's Suggestion:** _[Summarize or quote Code0's findings]_
- **What I Independently Verified:** _[Note what you tested/checked yourself]_
- **What I Changed or Rejected:** _[Document changes made or suggestions declined and why]_
- **Final Outcome:** _[Pending]_
