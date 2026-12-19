# Kinematic design system

This document describes the current styling. It is the reference for changing the look: edit the tokens first, then the shared rules, then individual screens.

**Direction:** calm, focused, fitness-tech. Dark graphite surfaces, one lime accent, thin borders, no gradients or glows. The screen should feel like a training tool, not a marketing page.

## 1. Where styles live

| File | Purpose |
|---|---|
| `src/styles/variables.css` | Design tokens: colours, shape, spacing, widths, font. The only place raw brand values are defined. |
| `src/styles/global.css` | Resets, shared buttons (`.btn-primary`, `.btn-secondary`), focus ring, print styles, safe-area padding. |
| `src/**/*.module.css` | Per-component and per-screen styles. Each component imports its own module, so class names never clash. |
| `src/App.module.css` | App shell: header, navigation, language switch. |

Rule of thumb: if a value is used on more than one screen, it belongs in `variables.css` or `global.css`.

## 2. Design tokens

All tokens are CSS custom properties on `:root` in `src/styles/variables.css`.

### Colours

| Token | Value | Used for |
|---|---|---|
| `--bg` | `#0b0d10` | Page background |
| `--surface` | `#13161b` | Cards and panels |
| `--surface-2` | `#1b1f26` | Raised or active surfaces, toggle backgrounds |
| `--border` | `#242932` | Borders and dividers |
| `--text` | `#eef1f5` | Primary text |
| `--text-muted` | `#8a93a3` | Secondary text, hints, labels |
| `--primary` | `#c8f560` | Primary buttons, selection, highlights |
| `--primary-text` | `#0b0d10` | Text on `--primary` |
| `--primary-soft` | `rgba(200, 245, 96, 0.12)` | Light accent fills, focus halo |
| `--focus` | `rgba(200, 245, 96, 0.5)` | Keyboard focus ring |
| `--good` | `#3ddc97` | Good form, reached goals, success |
| `--good-soft` | `rgba(61, 220, 151, 0.12)` | Success tint behind badges and tips |
| `--warn` | `#f5b546` | Warnings, "too fast" messages |
| `--warn-soft` | `rgba(245, 181, 70, 0.12)` | Warning tint |
| `--info` | `#7cb8ff` | Neutral tips |

Feedback colours map to the `FeedbackLevel` type: `good`, `warn`, `info`.

### Shape and spacing

| Token | Value | Used for |
|---|---|---|
| `--radius` | `14px` | Cards and panels |
| `--radius-sm` | `10px` | Buttons, inputs, small chips |
| `--gap` | `16px` (`12px` on phones) | Default space between items |
| `--gap-lg` | `24px` (`18px` on phones) | Section spacing, card padding |
| `--page-pad` | `24px` (`16px` on phones) | Page edge padding |
| `--panel-width` | `340px` | Side panel width |
| `--max-width` | `1200px` | Maximum content width |

### Typography

- Font: `--font`, the system UI stack. No web fonts are loaded.
- Base line height `1.5`, set in `global.css`.
- Buttons and inputs inherit the font.
- `h1`, `h2`, `h3` and paragraphs have zero margin; add spacing with `gap` on the parent.
- Inputs use `16px` on the login screen so iPhones do not zoom on focus.

## 3. Breakpoints

| Breakpoint | Where it is used | Effect |
|---|---|---|
| `600px` | `variables.css` and most screen modules | Tighter spacing, single-column layouts |
| `560px` | Form demo | Stacked demo layout |
| `520px` | Setup screen, Body screen | Compact form layout |
| `480px` | App shell, Login screen | Compact header and login layout |
| `640px` | Routine editor | Stacked editor fields |
| `900px` | Workout screen | Camera and tips stack above the controls |

Other rules:
- `@media (pointer: coarse)`: touch sizing in several modules. Shared buttons get a `44px` minimum height in `global.css`.
- `@media (prefers-reduced-motion: reduce)`: animations are turned off (Workout screen).
- `@media print`: only `.print-area` prints (Download PDF).

## 4. Shared components

### Buttons
- `.btn-primary`: filled with `--primary`, text `--primary-text`, no border. The main action on a screen.
- `.btn-secondary`: transparent, `1px` `--border`, text `--text`. Cancel, back and other secondary actions.
- Both: `12px 18px` padding, `--radius-sm`, weight 600. Disabled buttons use `opacity: 0.5`.
- Focus: every control shows a `--focus` outline when focused with the keyboard.

### Toggles (segmented controls)
- Container: `.toggle` in `CameraPicker.module.css`. Pill shape, `--surface-2` background, `--border` outline.
- Option: transparent, `--text-muted`. Active option: `--primary` (units) or `--surface-2` (language).
- Active states use `!important` to beat the base button style. Keep this exception if you change them.

### Cards and panels
- Most screens define their own `.card` in their module file (12 modules). They share the look: `--surface` background, `1px` `--border`, `--radius`, but padding and widths differ.
- A shared card class would make future redesigns easier. Listed in section 7.

### Feedback
- `FeedbackText.module.css` has boxes for `.good`, `.warn`, `.info`, and `.empty`, using the matching tokens and `*-soft` tints.

### Badges and celebrations
- Achievement badges: `--good` border on a `--good-soft` background.

### Hints
- Use `--text-muted` for helper text and secondary labels. Small text is `12px` to `0.9rem`.

## 5. Layout patterns

- **Page:** full-height column with `--page-pad` padding and content capped at `--max-width`.
- **Two-column screens:** camera and feedback on one side, controls on the other. One column below `900px`.
- **Stacks:** flex with `gap: var(--gap)` instead of margins.
- **Wide tables** (history): wrap in `.table-scroll` so they scroll inside their own box.
- **Safe areas:** `global.css` pads the body with `env(safe-area-inset-*)`.

## 6. Rules for new styles

1. Use tokens for any repeated colour or size. Use `color-mix()` or the `*-soft` tokens for tints.
2. Shared styles go in `global.css`; screen styles go in that screen's module file.
3. No gradients, glows or heavy shadows. Use a border or a flat surface.
4. Avoid `!important`. The current uses are documented exceptions.
5. Give every interactive element a visible focus state and a `44px` touch target on phones.
6. Use `--text-muted` for hints, not opacity.
7. Test at about 390px wide and at desktop width before merging.

## 7. Known exceptions and cleanup

- **Duplicate `.card`** in `src/ui/body/Body.module.css`: the second rule sets `max-width: 680px`, overriding the first rule's `900px`.
- **Unused classes:** `.voiceToggle` and `.voiceOn` in `WorkoutScreen.module.css`.
- **Overlay colours:** the workout screen uses `rgba(0, 0, 0, …)` on the camera video. These are intentional for legibility over video.
- **Print styles** force white and black with `!important`. This is intentional for the PDF log.

## 8. How to redesign the look

1. Change colour, shape and spacing values in `src/styles/variables.css`. Most of the app updates from this file alone.
2. Adjust shared buttons in `global.css` and toggles in `CameraPicker.module.css`.
3. Check each screen at phone and desktop widths, using the breakpoints in section 3.
4. Update this document when a token, component or breakpoint changes.
5. To go back to the previous design, restore it from the `css-old-design` branch.
