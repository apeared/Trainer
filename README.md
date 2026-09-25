# Baseline — white-label coaching platform

Persian (fa-IR, RTL) strength & conditioning platform with three roles: **Admin** (platform owner),
**Coach** (web, desktop-first) and **Athlete** (mobile app, branded per coach). Implemented from the
Claude Design handoff in [`project/`](project/) (see `project/design_handoff_baseline_coaching/README.md`).

```
apps/
  web/        React 19 + Vite + TypeScript SPA — Admin (A01–A08) and Coach (C09–C33) panels
  mobile/     Expo (React Native) athlete app — theme/tokens wired; screens M34–M48 are the next pass
packages/
  tokens/     Design tokens shared by web & mobile (white-label themes × light/dark)
project/      Design handoff (HTML prototypes, screenshots, design system source) — reference only
              (original bundle note: project/HANDOFF_BUNDLE.md; design chat: chats/)
tools/        convert-dc.mjs (one-off prototype → React porter), screenshots.mjs (visual check)
```

## Getting started

```bash
pnpm install
pnpm dev          # web app → http://localhost:5173 (index of all screens)
pnpm mobile       # Expo dev server for the athlete app
pnpm typecheck    # tokens + web + mobile
pnpm test         # tokens + web (vitest)
pnpm build        # production build of the web app
```

Start at `/` (screen index), `/admin/login` or `/coach/login`. Every button and link navigates, as in
the prototype.

## Architecture (web)

| Layer | Where | Notes |
| --- | --- | --- |
| Tokens | `packages/tokens` | Single source for colors/spacing/type/motion. `buildCss()` emits CSS variables for every `data-theme` (brand, base, ali-fitness, northline, kova) × `data-mode` (light/dark); `colors(theme, mode)` feeds React Native. Dark brand text is lifted to WCAG AA automatically (tested). |
| Design system | `apps/web/src/ds` | Typed React port of the handoff's `bundle.js` (~70 components: forms, tables, charts, overlays, domain cards…). Markup/class names match the prototype so `ds/styles/components.css` (the handoff CSS, verbatim) applies unchanged. |
| App shell | `apps/web/src/app` | Router (code-split screens), `PanelLayout` (sticky collapsible sidebar + top bar), toasts, link interception, shared modals (`ChangePasswordModal`, `ShareLinkModal`), `AppearanceSettings`. |
| Screens | `apps/web/src/screens/{admin,coach}` | One file per design screen. Each keeps the prototype's controller (`state` / `setState` / `renderVals()`) on the `Screen` base class and renders design-system components. |
| Data | `apps/web/src/data` | `types.ts` (domain model), `api.ts` (async API over an in-memory mock DB), `hooks.ts` (`useQuery`, `useMutation`). Screens that list/create coaches, athletes and admins use a thin function container that loads data and passes it to the screen. |
| Lib | `apps/web/src/lib` | Route map (`routes.ts`, keys such as `coach:athlete`), `go()`/`href()`/`param()`, toast store, theme mode store, Persian number/date formatting, Jalali conversion. |

**Navigation** — screens navigate by *route key* (`go('coach:athletes')`, `href('admin:coach')`), so URLs
live in one place (`lib/routes.ts`). Athlete-app keys (`m:*`) show a toast explaining they live in the
mobile app.

**Light / Dark / System** — toggle in every top bar (animated 52×28 switch, sun → moon) and in
Coach › Settings › ظاهر (Light / Dark / System). Stored in `localStorage('theme')`, applied before first
paint by `index.html`, cross-fades over 200 ms, respects `prefers-reduced-motion`. Only neutrals change;
the brand/coach primary color is kept.

**Fonts** — Vazirmatn (UI) and IBM Plex Mono (codes/links) are self-hosted through `@fontsource` (same
files Google Fonts serves) so the app has no runtime dependency on Google.

### Data layer status

Backed by the API/mock DB: **A03** coaches (filters with live counts, sort, pagination, extend 30 days,
deactivate/reactivate, auto-deactivation on expiry), **A04** create coach (draft), **A06** athletes
(filters, bulk actions, transfer to another coach), **A08** admin users (invite, change role, remove),
**C11** coach's athletes, **C13** add athlete (save / save & invite / copy invite link → saved as
invited), exercise library store (**C14–C16**).

Still using per-screen fixtures copied from the prototypes (they render and behave as designed, but
don't share one store yet): dashboards, athlete profile, programs & builder, history, nutrition,
recovery, analytics, records, settings and chat. Moving them onto `api.ts` is mechanical: add the
entity to `types.ts`/`mock/db.ts`, add an `api.*` call, wrap the screen in a data container.

Swapping in a real backend only touches `data/api.ts` (every call is already async and returns
`types.ts` shapes). Search for `TODO(backend)` for the mock session/identity spots.

## Screen map

| Route | Screen | Design file |
| --- | --- | --- |
| `/` | Screen index | `Index.dc.html` |
| `/admin/login` | A01 Admin login | `A01 Admin Login.dc.html` |
| `/admin` | A02 Dashboard | `A02 Admin Dashboard.dc.html` |
| `/admin/coaches` | A03 Coaches | `A03 Admin Coaches.dc.html` |
| `/admin/coaches/new` | A04 Create coach | `A04 Admin Create Coach.dc.html` |
| `/admin/coach` | A05 Coach details | `A05 Admin Coach Details.dc.html` |
| `/admin/athletes` | A06 Athletes | `A06 Admin Athletes.dc.html` |
| `/admin/branding` | A07 Branding | `A07 Admin Branding.dc.html` |
| `/admin/access` | A08 Access & roles | `A08 Admin Access.dc.html` |
| `/coach/login` | C09 Coach login | `C09 Coach Login.dc.html` |
| `/coach` | C10 Dashboard | `C10 Coach Dashboard.dc.html` |
| `/coach/athletes` | C11 Athletes | `C11 Coach Athletes.dc.html` |
| `/coach/athlete` | C12 Athlete profile | `C12 Coach Athlete Profile.dc.html` |
| `/coach/athletes/new` | C13 Add athlete | `C13 Coach Create Athlete.dc.html` |
| `/coach/library` | C14 Exercise library | `C14 Coach Exercise Library.dc.html` |
| `/coach/library/new` | C15 Create exercise | `C15 Coach Create Exercise.dc.html` |
| `/coach/exercise` | C16 Exercise details | `C16 Coach Exercise Details.dc.html` |
| `/coach/programs` | C17 Programs | `C17 Coach Programs.dc.html` |
| `/coach/programs/new` | C18 Create program | `C18 Coach Create Program.dc.html` |
| `/coach/builder` | C19 Program builder | `C19 Coach Program Builder.dc.html` |
| `/coach/program` | C20 Program template | `C20 Coach Program Template.dc.html` |
| `/coach/assign` | C21 Assign program | `C21 Coach Assign Program.dc.html` |
| `/coach/customize` | C22 Program customization | `C22 Coach Program Customization.dc.html` |
| `/coach/history` | C23 Training history | `C23 Coach Training History.dc.html` |
| `/coach/nutrition` | C24 Nutrition plan | `C24 Coach Nutrition Plan.dc.html` |
| `/coach/recovery` | C25 Recovery plan | `C25 Coach Recovery Plan.dc.html` |
| `/coach/analytics` | C26 Analytics overview | `C26 Coach Analytics Overview.dc.html` |
| `/coach/analytics/strength` | C27 Strength | `C27 Coach Strength Analytics.dc.html` |
| `/coach/analytics/endurance` | C28 Endurance & speed | `C28 Coach Endurance Speed.dc.html` |
| `/coach/analytics/body` | C29 Body composition | `C29 Coach Body Composition.dc.html` |
| `/coach/analytics/recovery` | C30 Recovery analytics | `C30 Coach Recovery Analytics.dc.html` |
| `/coach/analytics/records` | C31 Personal records | `C31 Coach Personal Records.dc.html` |
| `/coach/settings` | C32 Settings (+ ظاهر / Appearance) | `C32 Coach Settings.dc.html` |
| `/coach/chat` | C33 Chat | `C33 Coach Chat.dc.html` |

## Project rules

From the design handoff (`project/design_handoff_baseline_coaching/PROJECT_RULES.md`):

- Font: Vazirmatn for all UI text on every page; IBM Plex Mono for code/links/IDs.
- All pages Persian, RTL, theme `brand` (orange `#FF9A1F`).
- Every page is clickable and linked to the others.
- Persian digits (۰–۹) with `٫`; Jalali dates; LTR islands (`dir="ltr"`) for emails, phones, URLs,
  passwords and units. Missing data shows «ثبت نشده» — never fabricated. Health data is never shown
  to admin roles.

## Known gaps / next steps

1. **Athlete app (M34–M48)** in `apps/mobile` — the Expo app, RTL, fonts, tokens and Light/Dark/System
   (AsyncStorage) are in place; the screens are the next pass. The R1–R4 responsive boards and S1–S2
   state boards are design references and aren't separate routes.
2. **Screen controllers are loosely typed.** They are ported from the prototypes' JavaScript and are
   checked by `tsconfig.screens.json` (non-strict); the design system, data layer, lib and app shell
   are strict. Tighten screen by screen as they move onto the data layer.
3. **Remaining screens onto the data layer** (see "Data layer status").
4. **Responsive layouts** — the web panels are desktop-first as designed (1440px canvases); the
   tablet/mobile rules from R1–R4 are not implemented yet.
5. The prototype's inline style objects are kept for fidelity; repeated patterns (e.g. the white
   "surface" card) are good candidates for small layout components.

## Tools

- `node tools/convert-dc.mjs [C13 …]` — the one-off porter used to turn `.dc.html` templates into the
  first version of each screen. Screens have since been edited by hand; **don't re-run it over them**.
- `node tools/screenshots.mjs http://localhost:4173 <outDir> [--dark] [--only=C13,A03]` — screenshots
  every route at 1440px for comparison with `project/design_handoff_baseline_coaching/screenshots`
  (run `pnpm --filter @baseline/web build && pnpm --filter @baseline/web preview` first).
