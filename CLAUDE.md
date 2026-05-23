# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev        # Start dev server at localhost:3000
pnpm build      # Production build
pnpm start      # Start production server
pnpm lint       # Run ESLint
```

Use `pnpm` (v10.30.0) — not npm or yarn. No test framework is configured yet (see Testing section below).

## Environment

Requires a `.env` file:
```
DJANGO_BASE_URL="http://127.0.0.1:8001"
NEXT_BASE_URL="http://localhost:3000"
```

The Django backend must be running on port 8001 for auth and API calls to work.

## Architecture

**Stack:** Next.js App Router · React 19 · TypeScript 5 · Tailwind CSS 4 · shadcn/ui · SWR · React Compiler (enabled in `next.config.ts`)

### Auth Flow

Authentication is cookie-based with three httpOnly cookies: `auth-access-token` (~1 hour), `auth-refresh-token` (~30 days), `auth-username`. Cookie names are centralized in `src/config/defaults.tsx`.

1. **Login**: `POST /api/login` → calls Django `/api/token/pair` → sets all three cookies via `src/lib/auth.tsx` helpers
2. **Middleware** (`src/proxy.ts`): runs on all non-static routes — checks for refresh token cookie; if present and not yet verified, calls `/api/tokens/verify` (POST with token), then redirects authenticated users to `/dashboard` (or `?next=` URL) and unauthenticated users to `/login`. Sets `is-verified` cookie to skip repeated verification on subsequent requests. Protects `/dashboard/*`, `/waitlist/*`, `/logout`.
3. **Client refresh** (`authProvider.tsx`): SWR polls `/api/tokens/verify` (GET) every 55 minutes. On 401, falls back to `/api/tokens/refresh` to get new tokens from Django `/api/token/refresh`. Refresh on mount and reconnect.

### API Layer

All Django calls go through the `ApiProxy` class in `src/lib/proxy.tsx`. It injects the Bearer access token from cookies when `requireAuth=true` and standardizes error handling. Next.js API routes in `src/app/api/` are thin proxies.

Next.js API routes:
- `POST /api/login` — sets auth cookies, returns `{ loggedIn, username }`
- `POST /api/logout` — clears all auth cookies
- `GET /api/tokens/verify` — verifies access token (used by authProvider)
- `POST /api/tokens/verify` — verifies a supplied token (used by middleware)
- `GET /api/tokens/refresh` — refreshes tokens via Django, updates cookies
- `GET /api/user` — returns `{ loggedIn, username }` from cookies
- `GET|POST /api/waitlist` — list / create waitlist entries (auth required)
- `GET /api/waitlist/[id]` — fetch single waitlist entry (auth required)

Django endpoints called:
- `POST /api/token/pair` — login
- `POST /api/token/verify` — token validation
- `POST /api/token/refresh` — token refresh
- `GET|POST /api/waitlist/` — waitlist CRUD

### Client-Side Auth

`src/components/providers/authProvider.tsx` exposes a `useAuth()` hook with:
- `login()` — calls `mutate()`, stores auth flag in localStorage, redirects to `?next=` or `/dashboard`
- `logout()` — calls `mutate()`, redirects to `/`
- `redirectToLogin()` — redirects to `/login?next=<current path>`
- `redirectHome()` — redirects to `?next=` or `/dashboard`
- `redirectDashboard()` — redirects to `/dashboard`

Note: `useAuth()` does **not** expose a `loggedIn` boolean. Auth state is managed server-side via cookies and verified by the middleware; the client provider handles navigation only.

### Route Structure

```
src/
├── app/
│   ├── api/              — Next.js API routes (proxy to Django)
│   ├── dashboard/        — Dashboard page
│   ├── login/            — Login page
│   ├── logout/           — Logout page
│   ├── waitlist/         — Waitlist list + [id] detail pages
│   └── layout.tsx        — Root layout (ThemeProvider > TooltipProvider > AuthProvider)
├── assets/svg/           — SVG assets as React components
├── components/
│   ├── providers/        — authProvider.tsx, themeProvider.tsx
│   ├── ui/               — shadcn/ui primitives (do not edit directly)
│   └── *.tsx             — app-level components (sidebar, data-table, waitlist-form, etc.)
├── config/
│   └── defaults.tsx      — env vars (DJANGO_BASE_URL, NEXT_BASE_URL) and cookie name constants
├── hooks/
│   └── use-mobile.ts     — responsive mobile detection hook
├── lib/
│   ├── auth.tsx          — server-side cookie get/set/delete helpers
│   ├── fetcher.ts        — SWR fetcher (throws on non-ok responses)
│   ├── proxy.tsx         — ApiProxy class (server-side Django fetch wrapper)
│   └── utils.ts          — cn() Tailwind class merge utility
└── proxy.ts              — Next.js middleware (edge runtime)
```

### Key Dependencies

- **Data fetching:** SWR (no Tanstack Query)
- **Tables:** `@tanstack/react-table`
- **Charts:** `recharts`
- **Drag & drop:** `@dnd-kit` (core, sortable, modifiers, utilities)
- **Validation:** `zod`
- **Toasts:** `sonner`
- **Drawer:** `vaul`
- **Themes:** `next-themes`

## Testing

No test framework is configured yet. The recommended stack for this codebase:

| Layer | Libraries |
|---|---|
| Unit / component | Vitest + React Testing Library + @testing-library/user-event |
| API mocking | MSW (Mock Service Worker) |
| E2E / auth flows | Playwright |

### Installation

```bash
# Unit + component testing
pnpm add -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom

# API mocking
pnpm add -D msw

# E2E
pnpm add -D @playwright/test
pnpm exec playwright install
```

Add test scripts to `package.json`:
```json
"scripts": {
  "test": "vitest",
  "test:ui": "vitest --ui",
  "test:e2e": "playwright test"
}
```

### Vitest config

Create `vitest.config.ts` at the project root:
```ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    globals: true,
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
});
```

Create `src/test/setup.ts`:
```ts
import "@testing-library/jest-dom";
```

### What to test at each layer

**Vitest + RTL** — component logic and hooks:
- Form validation and submission states (`login-form.tsx`, `waitlist-form.tsx`)
- `useAuth()` navigation helpers (mock `next/navigation`)
- `WaitlistTable` loading / error / data states
- `ApiProxy` header injection and error handling

**MSW** — mock the Next.js API routes in component tests so you don't hit Django:
```ts
// src/test/handlers.ts
import { http, HttpResponse } from "msw";

export const handlers = [
  http.post("/api/login", () =>
    HttpResponse.json({ loggedIn: true, username: "testuser" })
  ),
  http.get("/api/tokens/verify", () =>
    HttpResponse.json({ loggedIn: true })
  ),
  http.get("/api/waitlist", () =>
    HttpResponse.json([{ id: 1, email: "test@example.com" }])
  ),
];
```

**Playwright** — full auth flows requiring real cookies and middleware:
- Unauthenticated user is redirected to `/login`
- Successful login redirects to `/dashboard` and sets cookies
- Logout clears cookies and redirects to `/`
- `?next=` redirect param is honoured after login
- Token refresh happens silently (access token expired, refresh token valid)
- Protected routes (`/dashboard`, `/waitlist`) redirect when logged out

Use Playwright's `storageState` to persist a logged-in session across tests so you don't re-login for every E2E test:
```ts
// playwright/global-setup.ts
import { chromium } from "@playwright/test";

export default async function globalSetup() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto("http://localhost:3000/login");
  await page.fill('input[name="username"]', process.env.TEST_USERNAME!);
  await page.fill('input[name="password"]', process.env.TEST_PASSWORD!);
  await page.click('button[type="submit"]');
  await page.waitForURL("**/dashboard");
  await page.context().storageState({ path: "playwright/.auth/user.json" });
  await browser.close();
}
```

### Priority order

Write Playwright auth tests first — they cover the highest-risk code (middleware, cookie handling, token refresh) and would have caught the bugs listed in the Known Issues section. Add Vitest + RTL for forms and components with branching logic after.

## Known Issues & Improvement Backlog

Confirmed issues found by code audit. Fix these before adding new features.

### Bugs (functional breakage)

- **Wrong API URL in waitlist detail page** — `src/app/waitlist/[id]/page.tsx:8` calls `/api/waitlists/${lookupId}` (plural) but the route is `/api/waitlist/[id]` (singular). Always 404s.
- **`deleteTokens()` not awaited in middleware** — `src/proxy.ts:78` calls `deleteTokens()` without `await`. It's async; the redirect fires before cookies are cleared.
- **Token refresh on any error, not just 401** — `src/components/providers/authProvider.tsx:18–19` retries with refresh on any non-ok response (404, 500, etc). Should only refresh on `res.status === 401`.
- **After refresh, returns refresh response instead of retrying** — `src/components/providers/authProvider.tsx:26` returns the `/api/tokens/refresh` JSON (`{ loggedIn: true }`) instead of re-fetching the original URL. The verify request is never retried.
- **Login route hardcodes 400 on failure** — `src/app/api/login/route.tsx:25` always returns `status: 400` regardless of what Django returned (could be 401, 422, etc). Should proxy `response.status`.

### Type Safety

- **`Error` object augmented without typed subclass** — `src/lib/fetcher.ts:8–9` and `src/components/providers/authProvider.tsx:22–23` set `.info` and `.status` on a base `Error`. TypeScript doesn't know about these properties. Create a typed `FetchError extends Error` class or use a typed result object instead.
- **`AuthContext` typed as `null`** — `src/components/providers/authProvider.tsx:7` uses `createContext(null)` with no generic. `useAuth()` returns `null | AuthContextValue`; callers that don't null-check will silently fail. Provide a proper type: `createContext<AuthContextValue | null>(null)`.
- **`params` untyped in waitlist detail page** — `src/app/waitlist/[id]/page.tsx:5` destructures `params` without a type. Use `{ params }: { params: Promise<{ id: string }> }` (Next.js 15 async params).
- **Local fetcher `url` untyped** — `src/components/providers/authProvider.tsx:16`, `src/app/login/page.tsx:12`, `src/app/page.tsx:11` all define local `fetcher` functions with untyped `url`. Import from `src/lib/fetcher.ts` or annotate `url: string`.

### Code Quality

- **Repeated hydration pattern across 4 pages** — `src/app/page.tsx`, `src/app/login/page.tsx`, `src/app/logout/page.tsx`, `src/app/waitlist/page.tsx` all duplicate the same ~15-line hydration + auth-check pattern (state machine with `hydrated: 0→1→2`, SWR call to `/api/user`, redirect to dashboard). Extract into a `useAuthHydration()` hook in `src/hooks/`.
- **Local fetcher definitions ignore centralized `src/lib/fetcher.ts`** — each page imports or defines its own fetcher with inconsistent error handling. `login/page.tsx` silently swallows errors; `authProvider.tsx` has different retry logic. Use (or extend) the shared fetcher everywhere.
- **Dead code: localStorage in `login()`** — `src/components/providers/authProvider.tsx:12,50` sets `localStorage.setItem("isAuthenticated", "1")` on login but the key is never read anywhere. Remove both the constant and the `setItem` call.
- **Debug log left in production** — `src/app/waitlist/[id]/page.tsx:11` has `console.log(data, isLoading, error)`. Remove it.
- **Commented-out OAuth UI** — `src/components/login-form.tsx` has a large commented-out Apple/OAuth login block. Remove or implement it.

### Consistency & Correctness

- **Inconsistent cookie `secure` flag** — `src/lib/auth.tsx` uses `== "production"` for the access token (line 42) but `!== "development"` for the refresh token and username (lines 57, 70). `src/proxy.ts:18` also uses `== "production"`. These behave differently in staging environments. Pick one expression and apply it everywhere. Prefer `=== "production"`.
- **Loose equality for HTTP status codes** — `src/proxy.ts:75`, `src/app/api/tokens/verify/route.tsx:21`, `src/app/api/tokens/refresh/route.tsx:24`, `src/components/waitlist-form.tsx:40` all use `==` instead of `===` for status code comparisons. Use strict equality throughout.
- **Verify route exposes raw Django error data** — `src/app/api/tokens/verify/route.tsx:24` returns `data` from Django on non-200. Return `{ loggedIn: false }` instead to avoid leaking backend error details.
- **Typo in proxy error message** — `src/lib/proxy.tsx:27` says "Can't react the API server". Should be "Can't reach the API server".
- **Typo in CSS class** — `src/components/waitlist-form.tsx:66` uses `bg-detructive` (missing an 'r'). Should be `bg-destructive`. Error styles don't apply as a result.

### Missing Validation

- **No env var validation at startup** — `src/config/defaults.tsx` exports `process.env.DJANGO_BASE_URL` and `process.env.NEXT_BASE_URL` without checking they're defined. Add a startup guard:
  ```ts
  if (!process.env.DJANGO_BASE_URL) throw new Error("DJANGO_BASE_URL is required");
  if (!process.env.NEXT_BASE_URL) throw new Error("NEXT_BASE_URL is required");
  ```
- **No runtime validation on API response shapes** — `src/app/api/login/route.tsx:19` and `src/app/api/tokens/refresh/route.tsx:25` destructure `{ username, access, refresh }` from raw Django responses without checking the shape. Use Zod (already a dependency) to validate before destructuring.
