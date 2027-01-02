# Kinematic design system

This document describes the styling of the screens the app shows today. It is the reference for changing their look: edit the tokens first, then the shared rules, then individual screens.

A redesign built with Tailwind is in progress alongside it, with its own tokens and components. See [REDESIGN.md](REDESIGN.md). Write new screens there; this document goes away once every screen has moved.

## 1. Where styles live

| File | Purpose |
|---|---|
| `src/styles/variables.css` | Design tokens: colours, spacing, radius, widths, font. The only place raw values for these should be defined. |
| `src/styles/global.css` | Global resets, shared buttons (`.btn-primary`, `.btn-secondary`), print styles, safe-area padding. |
| `src/**/*.module.css` | Per-component / per-screen styles. Each component imports its own module, so class names never clash. |
| `src/App.module.css` | App shell: top bar, navigation, language switch. |
| `src/styles/tailwind.css` | Tailwind theme and tokens for the redesigned UI only (inside `.kin`). |

Rule of thumb: if a value is used on more than one screen, it belongs in `variables.css` or `global.css`, not copied into a module file.

## 2. Design tokens

All tokens are CSS custom properties on `:root`, defined in `src/styles/variables.css`.

### Colours (dark theme)

| Token | Value | Used for |
|---|---|---|
| `--bg` | `#0f1115` | Page background |
| `--surface` | `#181b22` | Cards and panels |
| `--surface-2` | `#20242d` | Raised or active surfaces (active language/unit toggle) |
| `--border` | `#2a2f3a` | Borders and dividers |
| `--text` | `#e8eaf0` | Primary text |
| `--text-muted` | `#9aa3b2` | Secondary text, hints, labels |
| `--primary` | `#38bdf8` | Primary buttons, highlights, active selections |
| `--primary-text` | `#06202c` | Text on `--primary` |
| `--good` | `#4ade80` | Good form, reached goals, success badges |
| `--warn` | `#fbbf24` | Warnings, "too fast" messages |
| `--info` | `#93c5fd` | Neutral tips |

Feedback colours map to the `FeedbackLevel` type: `good`, `warn`, `info`.

### Spacing and shape

| Token | Value | Used for |
|---|---|---|
| `--gap` | `16px` (`12px` on phones) | Default space between items |
| `--gap-lg` | `24px` (`16px` on phones) | Space between sections, card padding |
| `--page-pad` | `24px` (`12px` on phones) | Page edge padding |
| `--radius` | `12px` | Cards, buttons, inputs |
| `--panel-width` | `340px` | Side panel width |
| `--max-width` | `1400px` | Maximum content width |

### Typography

- Font: `--font` (system UI stack: system-ui, Segoe UI, Roboto, sans-serif). These screens use no web font; Inter is bundled for the redesigned UI only.
- Base line height: `1.5`, set in `global.css`.
- Buttons and inputs inherit the font (`font: inherit`).
- Headings `h1`, `h2`, `h3` and paragraphs have zero margin by default; add spacing with `gap` on the parent.
- The heading, paragraph and form-control rules in `global.css` do not apply inside `.kin` (the redesigned UI).
- Inputs on the login screen use `16px` so iPhones do not zoom on focus.

## 3. Breakpoints

The app is mobile-first in spirit but uses `max-width` queries in practice:

| Breakpoint | Where it is used | Effect |
|---|---|---|
| `600px` | `variables.css` and most screen modules (Picker, History, Summary, Routines, Routine runner, Workout, Body) | Tighter spacing tokens and single-column layouts |
| `560px` | Form demo | Stacked demo layout |
| `520px` | Setup screen, Body screen | Compact form layout |
| `480px` | App shell (header, language switch), Login screen | Compact header and login layout |
| `640px` | Routine editor | Stacked editor fields |
| `900px` | Workout screen | Camera and tips stack above the controls |

Other rules:
- `@media (pointer: coarse)`: touch-screen sizing in several modules (App shell, Body, camera picker, progress overview). The shared button minimum height of `44px` is in `global.css`.
- `@media (prefers-reduced-motion: reduce)`: animations are turned off (Workout screen).
- `@media print`: only the `.print-area` is printed (Download PDF).

## 4. Shared components

### Buttons
- `.btn-primary`: filled with `--primary`, text `--primary-text`, no border. Use for the main action on a screen.
- `.btn-secondary`: transparent, `1px` solid `--border`, text `--text`. Use for cancel, back and other secondary actions.
- Both: `12px 16px` padding, `--radius`, weight 600, pointer cursor. Disabled buttons use `opacity: 0.5`.

### Toggles (segmented controls)
A row of options where one is active. Used for camera choice, start mode, countdown length, language and units.
- Container: `.toggle` in `CameraPicker.module.css` (pill shape, `--surface-2` background, `--border` outline). Other toggles (the checkbox rows in `SetupScreen.module.css`) use a separate row layout.
- Option: transparent, `--text-muted`, rounded pill.
- Active option: `--surface-2` (language) or `--primary` (units). These use `!important` to beat the base button style; keep this exception if you change them.

### Cards and panels
- Most screens define their own `.card` in their module file (12 modules). They are similar, usually `--surface` background, `1px` `--border`, `--radius`, but the padding and widths differ.
- A shared card class would make a redesign easier. This is listed in the cleanup items.
- `Body.module.css` defines `.card` twice (see section 7).

### Feedback text
`FeedbackText.module.css` has three boxes that match the feedback levels: `.good`, `.warn`, `.info`, plus `.empty`. Colours come from the matching tokens.

### Badges and celebrations
Achievement badges use a `--good` border with a faint green tint. Celebration overlays are in `Celebrations.module.css`.

### Hints and muted text
Use `--text-muted` for helper text, hints under inputs, and secondary labels. Small text is `12px` to `0.9rem`.

## 5. Layout patterns

- **Page:** a full-height flex column with `--page-pad` padding and content capped at `--max-width`.
- **Two-column screens:** camera and feedback on one side, controls on the other. Collapse to one column below `900px`.
- **Stacks:** use flex with `gap: var(--gap)` instead of margins.
- **Wide tables** (history): wrap in `.table-scroll` (`global.css`) so they scroll inside their own box instead of widening the page.
- **Safe areas:** `global.css` pads the body with `env(safe-area-inset-*)` for phones with notches.

## 6. Rules for new styles

1. Use tokens, never raw colours or sizes, for anything repeated. Raw values are acceptable only for one-off effects such as shadows and camera overlays.
2. Put shared styles in `global.css`, screen-specific styles in that screen's module file.
3. Avoid `!important`. The two current uses are documented exceptions above.
4. Give every interactive element a visible focus state and a touch target of at least `44px` on phones.
5. Use `--text-muted` for hints, not opacity.
6. Test on a phone-width window (about 390px) and a desktop window before merging.

## 7. Known exceptions and cleanup

These are current facts to address during a redesign, not intended patterns:

- **Duplicate `.card` rule** in `src/ui/body/Body.module.css`. The second rule sets `max-width: 680px`, which overrides the first rule's `900px`.
- **Unused classes:** `.voiceToggle` and `.voiceOn` in `WorkoutScreen.module.css` are not referenced by any component.
- **Hardcoded colours:** about 20 `rgba(...)` values and a few `#fff`/`#000` values, mostly for overlays, camera badges and printing. Consider tokens for the overlay colours.
- **Print styles** force white and black with `!important`. This is intentional for the PDF log.

## 8. How to redesign the look

1. Change the colour and spacing values in `src/styles/variables.css`. Most of the app updates from this file alone.
2. Adjust shared buttons and toggles in `global.css` and the toggle classes in `SetupScreen.module.css`.
3. Check each screen at phone and desktop widths, using the breakpoints in section 3.
4. Update this document when a token, component, or breakpoint changes.
