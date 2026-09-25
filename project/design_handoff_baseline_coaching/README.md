# Handoff: Baseline — white-label coaching platform (Admin · Coach · Athlete)

## Overview
A three-role, white-label strength & conditioning platform, fully in **Persian (fa-IR), RTL**.
- **Admin (platform owner)** creates coach workspaces, sets their branding, account duration and access, manages admins/permissions, and can manually reset any coach/athlete password or copy reset/invite links.
- **Coach (web, desktop-first)** manages athletes, an exercise library (with own videos), programs (templates + per-athlete custom programs built in a week/day/set builder), nutrition (foods with kcal per 100 g × grams → auto totals), recovery, analytics (strength, endurance/speed with coach-defined tests, body composition, recovery, PRs), settings (profile, photo, résumé, measurement cadence, custom tests) and chat.
- **Athlete (mobile app, branded per coach)** sees today's workout, logs sets (targets prefilled — tick if done, edit if different), nutrition, recovery check-ins, body measurements (athlete is primary source; coach can also record), progress, PRs, profile, health profile, chat, and accepts email invites.

## About the design files
The `.dc.html` files in this bundle are **design references built in HTML** — interactive prototypes showing intended look and behavior, **not production code**. Recreate them in the target codebase's environment (e.g. React/Next.js for web, React Native/Flutter/SwiftUI for the athlete app) using its established patterns. If no codebase exists yet, a good default is **Next.js + TypeScript** for Admin/Coach and **React Native (Expo)** for Athlete, sharing a token package.

To view: serve the folder with any static server (e.g. `npx serve .`) and open `Index.dc.html` — it links every screen. Every button/link navigates between screens (see `ds/routes.js`). Data is mocked in each file's `class Component` (`renderVals()`), which also documents state and behavior.

## Fidelity
**High-fidelity.** Final colors, typography, spacing, copy and interactions. Recreate pixel-accurately. Canvases: desktop **1440px**, tablet **1024px**, mobile **390px**.

## Global rules
- `dir="rtl"`, `lang="fa"`. All UI copy in Persian; numbers displayed with Persian digits (۰–۹) and `٫` decimal separator; dates in the Persian (Jalali) calendar (`toLocaleDateString('fa-IR-u-ca-persian')`).
- LTR islands: emails, phone numbers, URLs, passwords, units like `kg`/`cm` inside mixed text — use `dir="ltr"` / `unicode-bidi: isolate` so signs (+/−) and units don't reorder.
- Font: **Vazirmatn** (400/500/600/700) for all UI; **IBM Plex Mono** for code/links/IDs.
- Theme: `data-theme="brand"` (orange `#FF9A1F`). Coaches get their own theme (white-label) — theme is a set of CSS variables swapped on the root.
- "ثبت نشده" (not recorded) is shown for missing data — never fabricate or interpolate values.
- Health data is never visible to admin roles.

## Screens
Numbering matches file names. Each file = one screen; open it to see exact layout/copy/states.

### Admin (1440 · sidebar + topbar)
- **A01 Login** — email/password, show-password eye, "remember me for 8 hours", forgot password (email only). Black background with 45° orange lines fading toward bottom-right.
- **A02 Dashboard** — platform KPIs, coaches needing attention.
- **A03 Coaches** — table: coach, status, athletes, **account validity** (days left + end date; green / orange ≤7 days / red expired → auto-inactive), last login. Row ⋯ menu: details, branding, **change password** (modal), extend 30 days, impersonate, **invite link / reset link** (modal: send to email *or* copy link), deactivate/reactivate.
- **A04 Create coach** — name, email, business/app name, athlete cap, **account duration** (unlimited / 30 / 60 / 90 / 180 / 365 / custom days) + reminder (1/2/3/7 days before), send invite on activation.
- **A05 Coach details**.
- **A06 Athletes** — all athletes; ⋯ menu: change password, reset link (email or copy), transfer, deactivate.
- **A07 Branding** — app name, **optional logo upload** (PNG/SVG/JPG/WebP ≤ 2 MB; default = initials on primary color), brand colors, live app/web preview.
- **A08 Access** — tabs: Admin users (invite by **email** + role, pending invites, ⋯ actions), Roles & permissions (editable checkbox matrix for Super admin / Support admin; Coach & Athlete columns locked; Save/Cancel appear when dirty), Security (2FA requirements, session timeout, audit retention).

### Coach (1440 · collapsible sidebar + topbar)
Sidebar collapses to a 72px icon rail via a toggle next to the logo; state persisted in `localStorage('bl-sidebar-rail')`.
- **C09 Login** · **C10 Dashboard** (incl. account-expiry warning banner "۲ روز دیگر حساب شما غیرفعال می‌شود" + renew request) · **C11 Athletes** · **C12 Athlete profile** · **C13 Add athlete** (save, or save & email invite; also **copy invite link** to send manually).
- **C14 Exercise library** · **C15 Create exercise** · **C16 Exercise details** (coach's own video upload; description & coaching cues under the video, editable in edit mode; sticky save bar).
- **C17 Programs** · **C18 Create program** · **C19 Program builder** (weeks/days incl. Friday; exercises drag-and-drop reorder, × to delete; sets × reps × load with **unit field** kg / m (distance) / s etc.) · **C20 Template** · **C21 Assign** (template or "custom" → opens builder directly) · **C22 Customization** (per-athlete edits of sets/reps).
- **C23 Training history** · **C24 Nutrition plan** (per meal: food, kcal/100 g, grams → kcal, meal total, day total) · **C25 Recovery plan**.
- **C26 Analytics overview** · **C27 Strength** · **C28 Endurance & speed** (tests defined by coach in C32: name, unit, better direction) · **C29 Body composition** (10 metrics, weight/fat charts, log measurement modal) · **C30 Recovery analytics** · **C31 Personal records**.
- **C32 Settings** — profile (photo, bio, résumé file upload, certifications…), measurement cadence (weekly / every N weeks / monthly), custom tests, notifications.
- **C33 Chat** — coach ↔ athlete messaging.

### Athlete (390 · mobile, bottom nav)
- **M34 Login** (centered; forgot password requires an email/username first) · **M35 Home** · **M36 Today's workout** · **M37 Exercise details** · **M38 Set logging** (targets prefilled; tick = done as prescribed; edit only if different) · **M39 Workout complete** · **M40 Nutrition** · **M41 Recovery** · **M42 Measurements** (height lives here) · **M43 Progress** · **M44 PRs** · **M45 Profile** (phone edit LTR, photo upload) · **M46 Health profile** · **M47 Chat** · **M48 Invite** (accept / expired link states; centered).

### Responsive & states
- **R1** tablet coach dashboard · **R2** mobile coach athletes · **R3** tablet athlete profile · **R4** responsive rules (breakpoints, what collapses).
- **S1** coach desktop states · **S2** athlete mobile states (empty / loading / error / offline / failed-send etc.).
- **Flows** — user-flow diagrams · **Program Model** — data model for programs (program → weeks → days → exercises → sets).

## Light / Dark mode (to implement)
Build **two themes** — the current design is **Light**; add **Dark** — in the web panels (Admin + Coach) **and** the athlete mobile app.

**Toggle**
- Admin/Coach web: in the TopBar next to notifications (and inside Settings › Appearance). Athlete app: in Profile (M45) and as an icon in the mobile header.
- Animated switch: a pill track (52×28, radius 999) with a 22px knob that slides (200ms, `cubic-bezier(0.2,0,0,1)`); the knob icon morphs sun ☀ → moon ☾ (rotate 90° + fade/scale). Theme colors cross-fade over 200ms (`transition: background-color, color, border-color`). Respect `prefers-reduced-motion` (no slide/rotate, instant swap).
- Options: Light / Dark / System (default System — follows `prefers-color-scheme`). Persist per user (server) + locally (`localStorage 'theme'` / AsyncStorage). Apply before first paint to avoid flash.
- Implementation: `<html data-mode="light|dark">` layered on top of the brand/coach `data-theme`; only neutrals & surfaces change, brand orange stays.

**Dark palette — black + orange, white text**
- background `#0A0A0A`, surface `#141414`, surface-sunken `#0F0F0F`, surface-elevated `#1C1C1C`, surface-inverse `#FFFFFF`
- border-subtle `#1F1F1F`, border `#2A2A2A`, border-strong `#4A4A4A`
- text-primary `#FFFFFF`, text-secondary `#D4D4D4`, text-muted `#A3A3A3`, text-disabled `#6B6B6B`, text-inverse `#111418`
- brand-primary `#FF9A1F` (hover `#FFA940`, pressed `#F08A0C`), on-brand-primary `#111418`, brand-primary-text `#FFB255`, brand-primary-subtle `rgba(255,154,31,0.14)`
- status (text / subtle bg): success `#4ADE80`/`rgba(74,222,128,.12)`, warning `#FFB255`/`rgba(255,154,31,.14)`, error `#F87171`/`rgba(248,113,113,.14)`, info `#60A5FA`/`rgba(96,165,250,.14)`, record `#FACC15`/`rgba(250,204,21,.12)`
- viz: grid `#262626`, area `rgba(255,154,31,.14)`; series keep hue but lighten ~15% for contrast
- overlay `rgba(0,0,0,.64)`; shadows replaced by 1px `border` + `0 8px 24px rgba(0,0,0,.5)` for modals
- Sidebar in dark: `#0A0A0A` with active item bg `rgba(255,154,31,.14)` + orange text/icon
- Login screens already use the black + 45° orange-line background — keep it in both modes.
- All text must keep ≥ 4.5:1 contrast on its surface (white on #141414 ≈ 17:1; orange #FF9A1F on #0A0A0A ≈ 9:1).
- Coach white-label themes: in dark mode keep the coach's primary color, swap neutrals to the dark set above.

## Interactions & behavior (cross-cutting)
- Navigation: `window.blGo(routeKey)` / `blHref()` in `ds/routes.js` maps route keys → screens. Replace with your router.
- Toasts: `window.blToast(title, desc, tone)` for every action confirmation.
- Modals render inside the screen frame; Esc/overlay closes; primary disabled until valid.
- Validation: email `^\S+@\S+\.\S+$`; passwords ≥ 8 chars and must match; custom duration 1–1095 days; upload size limits shown inline.
- Password change (admin): new + confirm, auto-generate (12 chars, copied to clipboard), "force change on next login", "email new password"; ends all sessions; logged to audit.
- Reset/invite links: reset link valid 24 h single-use; invite 7 days single-use; copying is audit-logged. Self-service forgot-password on login pages **only emails** the link (never displays it).
- Account expiry: coach auto-deactivated at end date; coach notified N days before (in-app banner + email); data retained and restored on renewal.
- Drag-and-drop reorder in builder; row-level quick delete.
- Motion tokens: 80 / 140 / 200 / 320 ms; easing `cubic-bezier(0.2,0,0,1)` standard.

## State management (per screen, see each `class Component`)
Typical: selected athlete, date range, tab, edit mode + dirty flag, modal open/draft values, local overrides (status, permissions). Backend entities: Coach (branding, expiresAt, reminderDays, cadence, customTests), Admin (role, 2FA, pending), Athlete, Exercise (video, cues), Program/Week/Day/ExerciseSlot/Set (value + unit), WorkoutLog, NutritionPlan/Meal/FoodItem (kcalPer100g, grams), RecoveryCheckIn, Measurement (by metric, recordedBy athlete|coach), Test/TestResult, PR, Message, Invite/ResetToken, AuditEvent.

## Design tokens
Source of truth: `ds/baseline/tokens.css`.
- **Brand theme** (`data-theme="brand"`): primary `#FF9A1F` (hover `#F08A0C`, pressed `#D97A06`, on-primary `#111418`, text `#9A5600`, subtle `#FFF5E9`); secondary `#111418`; inverse surface `#0A0A0A`.
- **Neutrals**: background `#F5F6F8`, surface `#FFFFFF`, sunken `#EEF0F3`, border-subtle `#E6E9EE`, border `#D3D8DF`, border-strong `#7D8796`, text primary `#151A22` / secondary `#465061` / muted `#5C6778` / disabled `#9AA3B0`, overlay `rgba(21,26,34,.48)`.
- **Status**: success `#157347`/`#E8F5ED`, warning `#A84B06`/`#FDF0E4`, error `#C4312A`/`#FDECEA`, info `#1D63B8`/`#E9F1FB`, record (PR) `#7A5B00`/`#FAF3D6`, strong `#C99A06`.
- **Data viz**: `#2563C9`, `#C96F00`, `#0F8A6B`, `#B43D86`, `#5B6B82`, `#8A6A1A`; muted `#8792A2`, grid `#E6E9EE`, target `#465061`.
- **Other coach themes** (examples of white-label): `ali-fitness`, `northline`, `kova` in tokens.css.
- **Spacing**: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64.
- **Radius**: 4, 6, 8, 12, 999.
- **Controls**: 32 / 40 / 48 px heights. Sidebar 248 (rail 72), topbar 56, bottom nav 64.
- **Shadows**: s1 `0 1px 2px rgba(16,24,40,.06)`; s2 `0 4px 12px rgba(16,24,40,.08), 0 1px 3px rgba(16,24,40,.06)`; s3 `0 16px 40px rgba(16,24,40,.16), 0 2px 6px rgba(16,24,40,.08)`.
- **Type scale** (Vazirmatn): display 40/48 600; h1 32/40 600; h2 24/32 600; h3 20/28 600; h4 16/24 600; body-lg 16/24; body 14/22; body-sm 13/20; caption 12/16; label 13/16 500; overline 11/16 600; metrics 40/44, 28/32, 20/24, 14/20.
- **z-index**: sticky 10, dropdown 100, drawer 200, modal 300, toast 400, tooltip 500.

## Components
`ds/baseline/components/bundle.js` + `bundle.css` implement the component library used by every screen (`window.Baseline.*`): Icon, BrandMark, Button, IconButton, Dropdown, Menu, TextField, Select, SearchField, Checkbox, Radio(Group), Switch, Slider, SegmentedControl, DatePicker, NumberStepper, ScaleInput, FileUpload, BrandColorField, Sidebar, TopBar, PageHeader, Tabs, Breadcrumbs, BottomNav, MobileHeader, StepIndicator, Card, Accordion, Modal, Drawer, Tooltip, Badge, Tag, Avatar, DescriptionList, ValueDisplay, ListRow, Table, DataTable (incl. row actions menu), Calendar, MetricCard, StatCard, TrendIndicator, ProgressBar/Ring, StatusBreakdown, ChartContainer, ChartLegend, LineChart, BarChart, Sparkline, ComparisonBar, Toast, Banner, EmptyState, LoadingState, Spinner, ErrorState, Skeleton, LockedFeature, VideoPlayer, ExerciseCard, WorkoutCard, ProgramCard, AthleteCard, PRCard, ProgramDay, SetRow, AttentionItem, MealCard, MacroSummary, SensitiveSection. Read these for exact paddings, states (hover/focus/disabled/error) and ARIA.

## Assets
Icons are inline SVG paths inside `bundle.js` (`ICON_NAMES`) — map to Lucide or your icon set. No raster imagery; photos/logos/videos are user uploads. Fonts from Google Fonts.

## Files
- `Index.dc.html` — entry, links all screens · `Flows.dc.html` · `Program Model.dc.html`
- `A01–A08`, `C09–C33`, `M34–M48`, `R1–R4`, `S1–S2` `.dc.html` — screens
- `ds/baseline/tokens.css`, `ds/baseline/components/bundle.{js,css}` — design system
- `ds/routes.js` — route map + helpers (nav, toast, page index) · `ds/exercises.js`, `ds/m-workout.js` — mock data
- `support.js` — runtime that renders `.dc.html` files (prototype only; don't port)
- `PROJECT_RULES.md` — project rules (Vazirmatn, Persian RTL, brand theme, all screens linked) — copy into your repo's CLAUDE.md
- `screenshots/` — one JPG per screen (width-fitted, top of page) for quick reference
