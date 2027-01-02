# KINEMATIC 2.0 redesign

A frontend-only redesign, built in phases on the branch `feature/kinematic-2-redesign`. Exercise logic, scoring, storage formats, Supabase and the database stay as they are. Each phase updates this document.

Design source: the Figma file [KINEMATIC 2.0 — Coaching experience](https://www.figma.com/design/Zm5HC7a2FugrfZLVsnr5JE/KINEMATIC-2.0-%E2%80%94-Coaching-experience). The old look, still used by the live app, is described in [DESIGN.md](DESIGN.md).

## Status

| Phase | Scope | Status |
|---|---|---|
| 1 | Tailwind setup, design tokens, shared components | Done |
| 2 | Routing, layouts, navigation | Done |
| 3 | Landing page and public pages | Done |
| 4 | Sign-in and onboarding screens | Done |
| 5 | Dashboard, exercise library and routines | Done |
| 6 | Workout experience | Not started |
| 7 | History, body tracking, settings | Not started |
| 8 | Responsive refinement and optimisation | Not started |
| 9 | Testing and visual comparison | Not started |

The public website, sign-in, the onboarding preview, the dashboard, the exercise library and routines are redesigned. The website is open to everyone. Workout setup, the live workout, the summary, history and body tracking sit inside the new navigation shell but keep their old styling until their phase.

## Routes

The table is in [`src/routes/AppRoutes.tsx`](../src/routes/AppRoutes.tsx).

| Address | Shows now | Final design in |
|---|---|---|
| `/` | Landing page | Done |
| `/exercises`, `/exercises/:exerciseId` | Exercise library and guides, from the exercise registry | Done |
| `/workouts`, `/workouts/:workoutId` | The built-in routines, from `src/state/routines.ts` | Done |
| `/how-it-works`, `/help`, `/privacy` | Explanation, help with FAQ, camera and data privacy | Done |
| `/login` | Sign-in (real, invite-only); redirects to `/app` when already signed in or when Supabase is not configured | Done |
| `/signup` | Account creation **preview**: fields are read-only and nothing is created; redirects to `/app` when signed in | Done |
| `/onboarding/profile` | Setup **preview**: training level, height, weight, optional body fat | Done |
| `/onboarding/experience` | Setup **preview**: how long you have trained, and the level it suggests | Done |
| `/onboarding` | Setup **preview** completion; goes to `/onboarding/profile` until the profile is finished | Done |
| `/app` | Dashboard: suggested routine, this week, streak, last exercises | Done |
| `/app/exercises` | Exercise library with filters and search | Done |
| `/app/exercises/map` | Muscle map | Done |
| `/app/exercises/:exerciseId` | Exercise page with the form demo, leading to setup | Done |
| `/app/workout/setup/:exerciseId` | Setup screen | Phase 6 |
| `/app/workout/live` | Single workout or routine, including rest | Phase 6 |
| `/app/workout/summary` | Workout or routine summary, with the recording download | Phase 6 |
| `/app/routines` | Level, built-in routines and your own | Done |
| `/app/routines/create` | Routine builder (new, or a copy passed in navigation state) | Done |
| `/app/routines/:routineId` | Routine details with start, copy, edit and delete; an unknown id returns to the list | Done |
| `/app/routines/:routineId/edit` | Builder for a saved custom routine; anything else returns to the list | Done |
| `/app/history`, `/app/body` | History and body tracking | Phase 7 |
| `/app/settings` | Language, theme and log out only | Phase 7 |
| Anything else | "Page not found" | |

- **Public pages never need a sign-in** and never load the pose model. An unknown exercise or workout id shows a message with a link back to the list.
- **List filters are in the address** (`?group=legs`), so Back keeps them.
- **Sign-in** is required for `/app/*` only when Supabase is configured. After signing in, the visitor returns to the page they asked for. `AuthGate` now only reports the login state; the guards in [`src/routes/guards.tsx`](../src/routes/guards.tsx) decide what to show. Supabase itself is unchanged.
- **Workout state lives in memory** ([`src/routes/AppState.tsx`](../src/routes/AppState.tsx)). Opening or refreshing `/app/workout/live` goes to the exercise list, and `/app/workout/summary` goes to History, where saved workouts are. The browser is asked to confirm before a refresh during a workout.
- **Leaving a running workout** turns the camera off and drops it, as before. Forward does not restart it. Finishing replaces the live entry in the history, so Back from the summary returns to setup.
- **`/app/workout/rest` redirects to `/app/workout/live`.** Rest stays a state of the live screen so the camera and pose model keep running.
- **The live screen has no sidebar or tabs**, to leave room for the camera. The logo leads back to the app.
- **`vercel.json`** sends every extensionless address to `index.html`, so direct links work when deployed.

## Old screens inside the new shell

Wrap a screen that has not been redesigned in `<ShellLayout legacy />`. Its `.legacy` box (in `global.css`) keeps the old colours, font and width, and the `.kin` reset skips everything inside it. These screens stay dark when the light theme is on. When a screen is redesigned, move its route out of the `legacy` group.

## Design tokens

All tokens are in [`src/styles/tailwind.css`](../src/styles/tailwind.css). Use the Tailwind names, not raw values.

| Name (`bg-`, `text-`, `border-`) | Dark | Light | Used for |
|---|---|---|---|
| `canvas` | `#0d0f10` | `#f6f7f3` | Page background |
| `panel` | `#191d1f` | `#ffffff` | Cards, sidebar, fields |
| `ink` | `#f6f8f6` | `#121616` | Main text |
| `dim` | `#b0b8bb` | `#53605e` | Secondary text |
| `rule` | `#303537` | `#dde2dd` | Borders, dividers, tracks |
| `accent` | `#c0f95a` | `#3e6811` | Accent text, focus ring |
| `warn` | `#fbbf24` | `#8a5a00` | Warnings |
| `danger` | `#ff8a80` | `#b3261e` | Errors, destructive actions |
| `lime` | `#c0f95a` | same | Main button fill |
| `coal` | `#101410` | same | Text on `lime` |

| Token | Value |
|---|---|
| `text-caption`, `text-button`, `text-heading`, `text-title` | 13, 15, 24, 40px (body text is `text-base`, 16px) |
| `rounded-control`, `rounded-card` | 12px, 18px |
| `animate-rise`, `animate-fade` | Short entry animations |
| Font | Inter Variable, bundled with the app |

The colours (except `warn` and `danger`), the type scale and the button spec (48px high, 12px radius, 15px bold) come from the "Design foundations & handoff" board in Figma. **Other sizes are estimated from screenshots**, because exact values cannot be inspected without signing in to the file: spacing, sidebar width (216px), header and field heights and card radius. Desktop frames are 1280px wide, phone frames 390px.

## Where components live

| Folder | Components |
|---|---|
| `src/components/ui` | `Button`, `ButtonLink`, `Card`, `Eyebrow`, `TextField`, `SelectField` (also grouped options), `PickRow`, `Chip`, `Modal`, `ProgressBar`, `AccordionItem`, `LoadingState`, `Skeleton`, `EmptyState`, `ErrorState`, `ThemeSwitch` |
| `src/components/layout` | `ThemeRoot`, `PublicLayout`, `AppShell`, `PageContainer`, `PageHeader` |
| `src/components/navigation` | `Navbar`, `Sidebar`, `MobileNav`, `Brand`, `LanguageSwitch`, route lists in `items.ts` |
| `src/components/exercise` | `ExerciseCard` (`auto`, `picture` and `row` variants), `ExercisePhoto`, `ThemedDemo`, `MuscleMap` |
| `src/components/dashboard` | `WeekChart` |
| `src/components/routine` | `RoutineSteps` (public and app), `LevelSelect`, `StepEditor` |
| `src/components/public` | `TryLink`, `FeedPreview`, `FilterChips`, landing sections in `Sections` |
| `src/components/account` | `AccountLayout` with `AccountTitle`, `PreviewNotice`, `AltLink` and `PrivacyNote` |
| `src/hooks` | `useTheme` (saved under `kinematic.theme.v1`, dark by default), `usePageMeta` (title and description), `useSavedLang` (language as state), `useStartPath` (where "Get started" leads) |
| `src/routes`, `src/layouts`, `src/pages` | Route table, guards and shared state; `PublicSite`, `AccountSite`, `OnboardingLayout` and the app shell layouts; route pages (`pages/public` and `pages/account` have one file per page) |

## How to use them

Every redesigned screen sits inside `ThemeRoot`, which applies the theme and a small reset. Layouts and links need a React Router context.

```tsx
<ThemeRoot>
  <AppShell title={t('Exercises')} initials="AL" onSignOut={signOut}>
    <ExerciseCard to="/app/exercises/squat" title={t('Squat')} meta={[t('Legs')]} photoId="squat" />
    <ButtonLink to="/app/routines" variant="secondary">{t('Routines')}</ButtonLink>
  </AppShell>
</ThemeRoot>
```

- All new copy goes through `t()`, with the Hindi added to `src/i18n/hi.ts`. Leave room for longer Hindi labels.
- `cn()` only joins class names. It does not resolve conflicts, so `hidden` plus `inline-flex` on one element will not work: wrap the element instead.
- `PageContainer` sets its own width and gutters. To narrow it, mark the override important (`max-w-2xl!`).
- The app shell shows the sidebar from 1024px and bottom tabs below that. Exercise cards are rows below 640px and picture cards above.

## Dashboard, library and routines

Frames, by node id. Desktop (dark): home 4-2, exercises 4-68, routines 4-130. Phone: welcome 3-403, exercises 3-128, filters 3-553, muscle map 3-447, exercise 3-116, routines 3-190, routine 3-574, builder 3-603. Exercise pages, the muscle map, routine details and the builder have no desktop frame, so their wide layouts are our own.

- **Numbers are the visitor's own**, from saved history and settings ([`src/state/dashboard.ts`](../src/state/dashboard.ts)). The chart counts exercise sessions per day, Monday to Sunday. With no history there is an empty state instead of "Train again".
- **The suggested routine** is the beginner full-body one while it suits the saved level (1–3), then the first bodyweight routine that does. "Start routine" starts it, sized for the level, as the routine pages do.
- **The weigh-in reminder** shows on the dashboard when a weight goal has no weigh-in for a week.
- **Library filters are in the address** (`?muscle=legs&equipment=gym&q=squat`). A chip sets one filter and clears the other; the Filters dialog combines them.
- **Reordering** in the builder works by dragging the handle (pointer events, so mouse and touch), with the arrow keys on the handle, or with Move up and Move down inside an opened step.
- **Stored routines and history are unchanged.** Steps naming an exercise this version does not have are left out of the card, the details and the builder, so saving an edited routine drops them.

Where these screens differ from Figma:

- **No name in the greeting** ("Welcome"): the app has no profile name.
- **Streak** is added to the desktop week card, and the weigh-in reminder to the top of the dashboard.
- **Filters** offers muscle group and equipment only: exercises have no difficulty, goal or duration. Search and Filters are hidden from 1024px, as in the desktop frame.
- **Chips** are All, Legs, Upper body, Core, Full body / Cardio, Bodyweight, Gym / equipment and Map, scrolling sideways on phones with Map always in view.
- **Muscle map** figures are our own drawing, and the selected-muscle row is a dropdown, since some areas are small to tap. Cardio is chosen there.
- **Exercise page** keeps the animated demo with read-aloud, has "Camera setup" in place of "What to watch for", and "Set up workout" in place of "Try 5 reps".
- **Routines** keep the level choice (open until one is picked) and the "Recommended" and "More routines" headings. "All levels / Filters" became the level row and chips.
- **Builder** adds description, rest between exercises and per-step sets, reps and rest.
- **Photos** still come from `public/training.webp`.

## Decisions

- **No Tailwind preflight.** The reset is scoped to `.kin`, so the old screens are not restyled while both exist.
- **Old element rules skip `.kin`.** In `src/styles/global.css`, the heading, paragraph, button, input and select rules use `:where(:not(.kin *))`. Without this they override Tailwind classes, because unlayered CSS beats layered CSS.
- **No class-merging library.** `cn()` is enough for now.
- **Native `<dialog>` and `<select>`,** so focus handling and phone pickers come from the browser.
- **`min-height` on buttons,** so wrapped Hindi labels do not clip.
- **Hindi headings** get normal letter spacing and a taller line (`tailwind.css`). The tight Latin values made Devanagari marks collide.
- **Pages load on demand.** Every route is `lazy()` behind `LazyBoundary`. MediaPipe is only in the workout chunk.
- **The installed app opens at `/app`** (`start_url` in the manifest), because `/` is now the website.
- **"Get started" leads to `/signup` for signed-out visitors,** as in Figma. Signed in, or with Supabase not configured, it leads into the app, since there is no account to make.
- **`TextField` has two looks.** `stackedOnPhone` puts the label above an outlined box below 1024px (the phone sign-in frames); `trailing` holds a control such as Show/Hide.

## Public pages and Figma

Frames, by node id. Desktop: home 1-99 (dark) and 1-399 (light), Exercises 4-592, Workouts 4-644. Phone: home 1-251, menu 3-2, exercise 3-116, workout 3-574, How it works 3-250, Help 3-288, Privacy 3-318. How it works, Help, Privacy and the detail pages have no desktop frame, so their wide layouts are our own. A frame can be read without signing in through `https://www.figma.com/proto/Zm5HC7a2FugrfZLVsnr5JE/KINEMATIC-2.0?node-id=<id>`.

Where the site differs from Figma on purpose:

- **Claims match the code.** The preview badge says "Example", not "Live demo". There is no guest trial, so the buttons say "Sign in to try it" to signed-out visitors and "Set up a workout" replaces "Try 5 reps".
- **Real content.** All built-in routines and exercises appear under their own names, with an extra "Full body / Cardio" filter and "Gym / equipment" in place of "Dumbbells".
- **Camera check** (3-760) is a section on the Help page, not a live screen.
- **Additions:** a language switch in the header and menu, and a footer with the theme switch on inner pages.
- **Photos** are from `public/training.webp`, not the Figma shots.

## Sign-in and onboarding

Frames, by node id. Desktop (dark): log in 4-476, create account 4-513, training profile 4-550. Phone: create account 3-329, welcome back 3-345, training profile 3-361, training level 3-381.

**Sign-in is real and unchanged:** the same `signInWithPassword` call, trimmed email, error messages, autofill hints, show/hide password, language switch and return to the page asked for. There is no forced password change in the app: `supabase/schema.sql` has a `must_change_password` flag and `mark_password_changed()`, but no screen reads or calls them, before this phase or after.

**Signup and onboarding are previews** until the backend is ready:

- Nothing is created, sent or saved. The signup fields are read-only and not in a form.
- Onboarding answers live in React state in `OnboardingLayout`. Moving between the three screens keeps them; leaving or reloading forgets them. They are never put in the address, navigation state or storage.
- The chosen level is **not** written to `routineLevel`; the app still asks on the Routines page.
- The six levels, their names, experience bands and effects come from `src/engine/exercises/levels.ts`. The recommended level is the band the visitor picks.
- Height (100–250 cm) and weight (25–350 kg) use the limits in `src/state/body.ts`. Body fat may be empty, otherwise above 0 and below 100.

To connect them later: replace the read-only fields with a real form in `SignupPage`, save `Answers` where `ProfilePage` finishes, and remove the preview notices.

Where these screens differ from Figma:

- **Preview notices** on signup and onboarding, and the button "Preview the setup steps" instead of "Create account". The login link to signup reads "Preview account setup".
- **Login** keeps the invite-only sentence, the "ask your gym or trainer" hint and a privacy link. The "terms of use" line is left out because there are no terms.
- **Profile** starts with no level chosen (Figma shows 2 of 6), and drops "You can edit your profile later in Settings" because Settings has no profile.
- **Training level** asks the experience question, shows each band, names every level and adds a recommendation panel.
- **Completion** (`/onboarding`) has no Figma frame; it is our own.
- **Additions:** language and theme switches under each form. Units are cm and kg only, as in Figma.
- The photo is the website's labelled "Example", not the Figma shot, and is hidden below 1024px as in the phone frames.

## Known gaps

- Workout components, and charts for history and body, are not built.
- The logo is a text stand-in; the Figma vector has not been exported.
- Only squat, lunge, push-up and plank have photos (`public/training.webp`). Other exercises show an icon.
- The old `body` background and safe-area padding still apply around `.kin`.
- No navigation item is highlighted on the setup and summary screens.
- Page titles and descriptions are set by JavaScript. Link previews that do not run it see the ones in `index.html`.
- At 320px wide, the countdown choices on the setup screen run past the edge. The screen has the same width and padding as before this phase.
- The live camera and pose detection have not been tried since the routing change; only a stand-in video feed.
- Dragging in the routine builder was tried with a mouse, not on a touch screen. Dragging closes any open step first; near the bottom of the page that can move the row away from the pointer.
- Read-aloud on the exercise page was not listened to.
- The signed-in screens were checked with sign-in switched off, so the "Log out" link and initials were not seen on them.
- The entry file is about 685 kB (197 kB gzipped), over Vite's 500 kB warning. Trimming it is Phase 8.
- Sign-in has not been tried with real credentials since the restyle, so the wrong-password and offline messages were not seen on screen. The code that sets them is unchanged.
- `src/design/` and `src/Trainer.tsx` are an earlier, unconnected mock-up with sample data. `/train` and `/demo` do not exist as routes. Delete them once the new screens replace them.
- `dist/` is tracked in git, and `npm run build` rewrites it. To undo that after a check build: `git restore dist`, then `git clean -fd dist`.

## Checks

```bash
npm run typecheck
npm test
npm run build
```
