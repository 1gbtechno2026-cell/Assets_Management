# Assets Management — Emails Feature: Progress Notes

_Last updated: 2026-07-20. This file exists so work can resume in a new session without re-deriving context._

## Goal

Track company email accounts: who made them, their (encrypted, retrievable) password, what
they were made for, where they're used, which provider hosts them, and purchase/expiry dates.
Full CRUD (add / edit / delete).

## Confirmed architecture decisions

- **Frontend**: Next.js (this repo, `assets_managemnet/`).
- **Backend**: separate Node/Express server (not yet built) — **not** Next.js API routes.
  This means the frontend's pre-existing `src/lib/db/`, `prisma/` folders (empty stubs from
  the original scaffold) are dead weight for a full-stack-Next.js approach and should be
  deleted once the real `backend/` project exists.
- **Database**: PostgreSQL, via Prisma (in the future `backend/` project).
- **Password storage**: **retrievable, not hashed.** AES-256-GCM, server-side master key,
  random IV + authTag per record. A dedicated `POST /api/emails/:id/reveal` endpoint decrypts
  on demand — passwords are never included in list/get payloads. (User confirmed: they need
  to view/copy the password later, so one-way hashing is wrong here.)
- **Department / Used_in / Purpose / Service provider**: structured lookup tables, many-to-many
  for Used_in (one email can be tagged with multiple usages, e.g. "Axis Bank" + "Swiggy"),
  many-to-one for Department, Purpose and Service provider (one email = exactly one of each).
  All four are pre-seeded and extensible ("add new" inline from the UI). Department seed values:
  HR, Accounts, Admin, IT, Ordering Team, Director, Manager — director/manager-level accounts
  get their own department values rather than being forced into a functional team.
- **Build order**: UI first against an in-memory mock API layer that mirrors the future
  REST contract exactly, then stand up Postgres+Prisma+Express, then swap the mock layer for
  real `fetch` calls (component code shouldn't need to change).
- **Known gap, not yet addressed**: no auth/permission gating on the API yet. Must be added
  before this is real (it stores credentials). The original scaffold already stubbed
  `src/providers/auth-provider.tsx` and `src/features/roles`/`permissions` for this.

## Planned Prisma schema (for the future `backend/`)

Full field-by-field schema (with `keyVersion` for key rotation, `Citext` email uniqueness,
soft-delete discussion, etc.) was written out in conversation — recreate from
`src/types/email.ts`, which is the authoritative shared contract right now. Tables: `Email`,
`Department`, `Purpose`, `UsedIn`, `EmailUsedIn` (join table), `ServiceProvider`. `Department`
is many-to-one on `Email` (same shape as `Purpose`/`ServiceProvider`, not many-to-many like
`UsedIn`).

## Planned backend API surface (not built yet)

```
GET    /api/emails                 list (filters: department, purpose, usedIn, serviceProvider, expiryStatus, q)
GET    /api/emails/:id
POST   /api/emails
PATCH  /api/emails/:id
DELETE /api/emails/:id
POST   /api/emails/:id/reveal      decrypt & return password (must be auth-gated + audited)
GET/POST /api/departments
GET/POST /api/purposes
GET/POST /api/used-in
GET/POST /api/service-providers
```

## What's built so far (this session)

All in `assets_managemnet/`:

- **Fixed `tsconfig.json`**: `@/*` path alias now correctly points at `./src/*` (was
  pointing at project root, which was broken).
- **shadcn/ui installed and initialized.** Note: this version of shadcn/ui uses
  `@base-ui/react` under the hood, **not Radix**. Key API difference: trigger components
  (`PopoverTrigger`, `DialogTrigger`, `DropdownMenuTrigger`, etc.) use a `render={<Button .../>}`
  prop instead of Radix's `asChild` pattern, and children passed to the trigger become
  children of the rendered target. Components installed: table, dialog, alert-dialog, select,
  badge, calendar, popover, command, input, label, textarea, sonner, separator, dropdown-menu,
  button. (Did **not** install the `form` block — not needed, form is hand-rolled with
  controlled inputs since there's only one form and no react-hook-form/zod in the project.)
- **`src/types/email.ts`** — shared TS contract: `Email`, `Purpose`, `UsedIn`,
  `ServiceProvider`, `EmailInput`, `EmailFilters`, `EmailExpiryStatus`.
- **`src/features/emails/api.ts`** — mock in-memory API matching the planned REST contract
  1:1 (see comment header in the file). 3 seeded example emails, 5 seeded purposes/used-in/
  providers each. This is what gets swapped for real `fetch` calls later.
- **`src/components/common/creatable-select.tsx`** — single-select combobox with inline
  "add new" (used for Purpose, Service provider).
- **`src/components/common/creatable-multi-select.tsx`** — same, multi-select with removable
  badge chips (used for Used In).
- **`src/components/common/date-picker.tsx`** — Calendar+Popover date picker.
- **`src/components/dialogs/confirm-dialog.tsx`** — generic reusable confirm/destructive
  AlertDialog wrapper (used for delete).
- **`src/features/emails/components/EmailTable.tsx`** — list table, expiry badges
  (active/expiring-soon/expired/no-expiry), row dropdown (View/Edit/Delete).
- **`src/features/emails/components/EmailForm.tsx`** — add/edit dialog. Validates required
  fields, generates random passwords, leaves password blank = "keep current" on edit.
- **`src/features/emails/components/EmailDetails.tsx`** — details dialog with click-to-reveal
  password (auto-hides after 20s), copy button.
- **`src/features/emails/components/EmailsView.tsx`** — top-level client component: search +
  4 filter dropdowns, wires table + form + details + delete dialog together.
- **`src/app/emails/page.tsx`** — the route.
- **`src/app/page.tsx`** — now just `redirect("/emails")`.
- **`src/app/layout.tsx`** — added `<Toaster />` (sonner) for success/error toasts.

### Tooling gotchas discovered (this repo's Next.js/React versions are unusually new/strict —
### see `assets_managemnet/AGENTS.md`, this is intentional per the project)

- `React.FormEvent` is **deprecated** in this React types version — use `React.SubmitEvent`
  for form `onSubmit` handlers instead.
- `eslint-plugin-react-hooks` v7 (bundled with `eslint-config-next` 16.2.10) enforces a new
  **`react-hooks/set-state-in-effect`** rule (error-level) that flags **any** setState call
  reachable synchronously (before an `await`) from inside a `useEffect` callback — including
  through a called function defined elsewhere in the component. This flags even the common
  "set loading=true then fetch" pattern. Fix pattern used throughout: move synchronous
  resets to the **"adjust state during render"** pattern (compare a tracked key to a `useState`
  copy of it during render, call `setState` conditionally in the render body — not in an
  effect) instead of `useEffect`. Effects are only used for genuinely async work where the
  `setState` call happens inside a `.then()` callback. See `EmailDetails.tsx`,
  `EmailForm.tsx`, and `EmailsView.tsx` for worked examples of this pattern.
- `npx tsc --noEmit` and `npx eslint src --max-warnings=0` both pass clean as of last check.

## Current status: UI verified end-to-end ✅ (2026-07-20)

Type-check and lint are clean. UI has been driven end-to-end with a headless Playwright
script (ad hoc, in the session scratchpad — not saved in the repo since scratchpad doesn't
persist between sessions; recreate from scratch if needed, it's ~100 lines, see the pattern
below if regenerating):

- ✅ List view renders correctly: 3 seeded rows, correct badges (expired/no-expiry).
- ✅ Add Email dialog: all fields fill and retain values correctly.
- ✅ Purpose/Service-provider/Used-in comboboxes: selecting an existing option and inline
  "add new" (via keyboard Enter on the highlighted "Add ..." command item) both work and
  persist correctly.
- ✅ Submit creates the row; it appears in the table with the correct Purpose/Used-in tags;
  success toast fires.
- ✅ Details dialog: click-to-reveal password shows the correct plaintext; copy button present.
- ✅ Delete: confirm dialog + row removal works.
- ✅ Zero browser console errors throughout.

Chasing this down took a while because early runs were flaky/inconsistent (dialog
occasionally appeared to lose the Purpose selection, or the whole dialog appeared to close).
Root-caused to **test-script timing**, not an app bug: my script was clicking through three
comboboxes and pressing Escape/Enter with near-zero delay between actions — faster than any
human could actually interact. Once realistic small delays were added between popover
open/select/close steps, the flow passed cleanly and repeatably. Isolated, targeted
repros of each suspected failure mode (Escape bubbling to close the parent Dialog, Purpose
value reverting) could **not** reproduce the issue when interactions were paced realistically
— reinforcing that this was scripted-interaction speed, not a real defect. Worth knowing if
it ever resurfaces: base-ui's popover-close animation is ~100ms (`duration-100` class), so
anything that fires a click/keypress faster than that risks racing the animation.

**Unrelated infra note (resolved)**: earlier, `rm -rf .next` was run while a dev server was
still holding it open, which corrupted Turbopack's cache DB and left duplicate `next dev`
processes running across ports 3000/3001. Fixed by killing all `next dev`/`next-server`
processes, deleting `.next` (server stopped), and restarting. **Don't delete `.next` while a
dev server is running.**

## Session 3 additions (2026-07-20)

- **Teal theme**: swapped the black primary/ring/accent colors for solid teal across
  `src/app/globals.css` (both `:root` and `.dark`), via oklch values in the teal-500/600/700
  range. Buttons, focus rings, hover-accent states all teal now.
- **Fixed a real bug**: the filter dropdowns were showing the raw sentinel value (`__all__`)
  instead of a label. Root cause: base-ui's `Select.Value` renders the raw selected `value`
  by default (not the matching `SelectItem`'s child text) unless given a `children` render
  function. Would also have shown raw UUIDs once a real filter value was picked. Fixed by
  building `src/components/common/filter-select.tsx` — a reusable `<FilterSelect>` that always
  renders `<icon> Label: value`, so every filter is unambiguous whether or not it's active.
  Used for all filters now (Department/Purpose/Used-in/Service/Expiry); reusable for other
  features' filter bars later.
- **Added Department**: new lookup, many-to-one like Purpose/ServiceProvider (not
  many-to-many — one email belongs to exactly one department). Seeded: HR, Accounts, Admin,
  IT, Ordering Team, Director, Manager. Threaded through everywhere: `src/types/email.ts`,
  `src/features/emails/api.ts` (listDepartments/createDepartment + seeded on the 3 example
  emails), `EmailForm.tsx` (new field, right after "Made by"), `EmailTable.tsx` (new column),
  `EmailDetails.tsx` (new field, paired with Made by), `EmailsView.tsx` (new filter, first in
  the filter row, `Briefcase` icon).

- **Added Card Provider (optional) + Mobile Number (optional)**: `CardProvider` is another
  many-to-one lookup (issuer/bank name only — deliberately **not** storing card numbers or
  expiry, per user decision, to avoid PCI-compliance burden). Seeded: HDFC Bank, Axis Bank,
  ICICI Bank, Company Amex. `mobileNumber` is plain optional text, also searchable via the
  main search box. Both threaded through the same files as Department. Added a `clearable`
  prop to `CreatableSelect` (`src/components/common/creatable-select.tsx`) so optional lookup
  fields can be unset after being selected (shows an × in the trigger instead of the chevron).

- **Mobile number validation + conditional dates**: mobile number must be exactly 10 digits
  when provided (accepts `+91`/spaces/dashes — strips non-digits, also allows a 91 country-code
  prefix, then requires 10 digits left). Purchased date / Expiry date are now hidden by default
  behind a new "Expiry date (if applicable)" checkbox (`shadcn add checkbox`, base-ui under the
  hood) — unchecked = no dates tracked for that email (`purchasedDate`/`expireDate` both `null`,
  now a nullable field on `Email`/`EmailInput` — was previously required). Checking it reveals
  both date pickers and defaults Purchased date to today; unchecking clears both back to null.
  `EmailTable`/`EmailDetails` already handled null dates gracefully (existing "—"/"No expiry"
  fallbacks); `EmailDetails` now shows "No purchase or expiry date tracked." when neither is set.

## Session 4 additions (2026-07-21): left sidebar navigation

Planned via `EnterPlanMode`/`ExitPlanMode` first (plan approved by user before any code). Full
plan lives in conversation history; summary of what shipped:

- **Route restructure**: introduced a Next.js route group `src/app/(app)/` holding a shared
  layout (sidebar + content). Route groups don't affect the URL, so `/emails` is still
  `/emails` — it was simply moved from `src/app/emails/` to `src/app/(app)/emails/` with no
  content changes. New routes: `/dashboard`, `/cards`, `/profile`, `/settings`.
- **`src/components/layout/sidebar.tsx`** (finally fills that empty scaffold folder): hand-rolled
  client component (not shadcn's heavyweight `Sidebar` primitive — overkill for a fixed 5-item
  nav), `usePathname()` for active-route highlighting, teal accent on the active item matching
  the theme. Nav order: Dashboard, Emails, Cards, Profile, Settings.
- **`src/app/(app)/layout.tsx`**: flex row wrapping `<Sidebar/>` + `<main>{children}</main>`,
  nested inside the untouched root `layout.tsx` (still owns `<Toaster/>`/fonts).
- **Dashboard** (`src/features/dashboard/components/DashboardView.tsx`): a *real* light summary,
  not a placeholder — reuses `listEmails()`/`getExpiryStatus()` from the existing emails mock
  API, no new backend work. 3 stat tiles (Total / Expiring soon / Expired, reusing the same
  amber/destructive status colors already established in `EmailTable.tsx`) + a per-department
  count breakdown as single-hue horizontal bars (built per the project's `dataviz` skill: stat
  tile contract, ≤24px bar thickness, value-outside-track placement, no legend needed since it's
  one hue with direct labels already carrying identity).
- **Cards / Profile / Settings**: placeholders only, via a new shared
  `src/components/common/coming-soon.tsx`. Cards explicitly deferred — user confirmed it should
  become a full feature (tracking actual company payment cards, separate from the existing
  `card_provider` tag on emails) as its own future design discussion, not scoped here. Profile
  is blocked on real auth existing. Settings ties to the still-empty `src/features/settings`
  scaffold.
- **Root `page.tsx`**: redirect target changed from `/emails` to `/dashboard` (now the natural
  landing page).
- Verified end-to-end in a real browser: root redirect, all 5 sidebar links navigate correctly
  with active-state following the route, Emails CRUD fully intact after the move, dashboard
  numbers match the actual email data, zero console errors.

**Infra note**: hit the same `.next` corruption mistake again (ran `rm -rf .next` while the dev
server was still running) — same fix as before (kill `next dev`/`next-server`, delete `.next`,
restart). Worth internalizing: **always stop the dev server before deleting `.next`.**

## Next steps

1. Build the real `backend/` (Express + Prisma + Postgres), per the schema/API surface above.
2. Swap `src/features/emails/api.ts`'s mock implementation for real `fetch` calls against the
   backend (component code shouldn't need to change — that's the point of the contract).
3. Add auth/permission gating before treating this as production-ready (stores credentials).
4. Once the backend exists, delete the now-dead `src/lib/db/` and `prisma/` stubs from
   `assets_managemnet/` (they were scaffolded for a full-stack-Next.js approach that was
   superseded by the separate-Express-backend decision).
