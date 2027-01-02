# KINEMATIC 2.0 redesign

A frontend-only redesign, built in phases on the branch `feature/kinematic-2-redesign`. Exercise logic, scoring, storage formats, Supabase and the database stay as they are. Each phase updates this document.

Design source: the Figma file [KINEMATIC 2.0 — Coaching experience](https://www.figma.com/design/Zm5HC7a2FugrfZLVsnr5JE/KINEMATIC-2.0-%E2%80%94-Coaching-experience). The old look, still used by the live app, is described in [DESIGN.md](DESIGN.md).

## Status

| Phase | Scope | Status |
|---|---|---|
| 1 | Tailwind setup, design tokens, shared components | Done |
| 2 | Routing, layouts, navigation | Not started |
| 3 | Landing page and public pages | Not started |
| 4 | Sign-in and onboarding screens | Not started |
| 5 | Dashboard and exercise library | Not started |
| 6 | Workout experience | Not started |
| 7 | History, body tracking, settings | Not started |
| 8 | Responsive refinement and optimisation | Not started |
| 9 | Testing and visual comparison | Not started |

The app users see is unchanged so far: `src/main.tsx` still mounts the old `src/App.tsx`, and no new component is on a real page yet.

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
| `src/components/ui` | `Button`, `ButtonLink`, `Card`, `Eyebrow`, `TextField`, `SelectField`, `Chip`, `Modal`, `ProgressBar`, `AccordionItem`, `LoadingState`, `Skeleton`, `EmptyState`, `ErrorState`, `ThemeSwitch` |
| `src/components/layout` | `ThemeRoot`, `PublicLayout`, `AppShell`, `PageContainer`, `PageHeader` |
| `src/components/navigation` | `Navbar`, `Sidebar`, `MobileNav`, `Brand`, `LanguageSwitch`, route lists in `items.ts` |
| `src/components/exercise` | `ExerciseCard`, `ExercisePhoto` |
| `src/hooks` | `useTheme` (saved under `kinematic.theme.v1`, dark by default) |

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
- The app shell shows the sidebar from 1024px and bottom tabs below that. Exercise cards are rows below 640px and picture cards above.

## Decisions

- **No Tailwind preflight.** The reset is scoped to `.kin`, so the old screens are not restyled while both exist.
- **Old element rules skip `.kin`.** In `src/styles/global.css`, the heading, paragraph, button, input and select rules use `:where(:not(.kin *))`. Without this they override Tailwind classes, because unlayered CSS beats layered CSS.
- **No class-merging library.** `cn()` is enough for now.
- **Native `<dialog>` and `<select>`,** so focus handling and phone pickers come from the browser.
- **`min-height` on buttons,** so wrapped Hindi labels do not clip.

## Known gaps

- Dashboard, workout and chart components are not built.
- The logo is a text stand-in; the Figma vector has not been exported.
- Only squat, lunge, push-up and plank have photos (`public/training.webp`). Other exercises show an icon.
- The old `body` background and safe-area padding still apply around `.kin`. Handle this when redesigned screens become the page.
- `src/design/` and `src/Trainer.tsx` are an earlier, unconnected mock-up with sample data. Delete them once the new screens replace them.
- `dist/` is tracked in git, and `npm run build` rewrites it. To undo that after a check build: `git restore dist`, then `git clean -fd dist`.

## Checks

```bash
npm run typecheck
npm test
npm run build
```
