# KINEMATIC frontend preview

Run npm ci and npm run dev on Node 22.12+ or 24. Run npm test and npm run build before merging. This copy was based on the main branch. Use a separate feature branch when bringing changes into a newer checkout.

## Review

Start at / and choose Get started. Preview signup uses read-only sample credentials. Choose a training duration, explore the dashboard and start a workout. Try /demo/exercises, /demo/routines/build, /demo/history, /demo/body and /demo/settings. Public guides live at /exercises and /workouts.

The new views in src/design use Tailwind 4, Inter Variable and React Router. Layouts share colours and controls in theme.css and Kit.tsx. The theme preference is local. Exercise names, demos, hints, routines and level descriptions come from the existing project. Demo settings and results are illustrative and temporary. The demo does not save credentials, open a camera, run a timer or write workout history. Adjust the hosting fallback if deploying outside Vercel.

## Existing app

/train lazy-loads the original app, auth gate, styles and camera workflow. Its screens still use their existing CSS modules. Supabase, rules and storage were left alone. The separate HTML walkthrough uses hash navigation and excludes the real trainer.

## Remaining visual work

Figma access was blocked during implementation. This is a partial reconstruction using earlier references. Replace public/training.webp with approved photography and replace the text brand mark with the original vector. Compare each viewport against exported frames. The muscle map, detailed progress controls, full translation of new screens and full UI migration of the functional trainer remain outstanding. Test real devices before deployment.
