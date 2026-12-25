# Aarogya Hospital Demo — development standards

## Product scope
- This is a fictional demonstration product. Every record is synthetic. Never display demo data as genuine clinical records or give clinical recommendations.
- Phases 1–5 cover the shell, dashboard, patient management, appointments, guided demo, OPD, gynaecology, antenatal, IPD, labour room, postnatal and newborn workflows. Remaining modules must be labeled as planned.
- Keep hospital identity and contact details in `src/config/hospital.ts`.
- The Enclecta logo is the original file in `public/enclecta-ventures-logo.png`; preserve its pixels, colours and proportions. Configure its path in `src/config/hospital.ts` and size it only with presentation styles.

## Design system
- Use the tokens in `src/app/globals.css` and `tailwind.config.ts`. Navy `#173B54`, teal `#168B89`, mint `#E9F5F2`, canvas `#F6F8FB`, rose `#D6A3B6`.
- White surfaces, restrained borders and shadows, clear hierarchy, and consistent radii. Avoid decorative gradients, glass effects, and excessive motion.
- Use reusable primitives from `src/components/ui`. Follow the existing spacing, status, form, and chart conventions.

## Mobile and accessibility
- Design for 320px first. Verify 320, 375, 390, 768, 1024, and 1440px. No horizontal overflow.
- Use 16px primary text and at least 14px secondary text, clear labels, visible focus rings, keyboard operability, and touch targets of at least 44px.
- Status needs text as well as colour. Turn dense desktop tables into cards on small screens.

## Architecture and code
- App Router routes live in `src/app`; components in `src/components`; typed business data in `src/lib`; branding in `src/config`.
- Keep derived metrics in selectors, never duplicated state. Persist mutations through the centralized demo store. Put patient and appointment business mutations in `src/lib/operations.ts` and expose them through semantic store actions so a future API can replace local storage.
- The patient journey uses `Scheduled → Arrived → Waiting → In consultation → Completed`. Cancellation and no-show are terminal. Keep changes in `src/lib/demo-store.tsx` and update dashboard selectors together.
- Doctor availability and booking conflict checks belong in `src/lib/doctor-service.ts`. Patient and appointment pages must use the same store, IDs, and status vocabulary.
- Cover record migrations, ID assignment, booking conflicts, and the complete patient journey with service tests. Run `npm test`, lint, typecheck, and a production build before completing a phase.
- Migrate stored demo records when changing the schema. Never silently discard prior demo changes. Reset must seed the latest schema.
- Use strict TypeScript. Separate display formatting from business logic. Keep forms validated, feedback explicit, and destructive actions confirmed.
- Do not add actual patient information, production authentication, or clinical decision logic to this demo.
- Each future module must add relevant tour steps and contextual assistant responses in `src/config/demo-experience.ts` using its real routes and interface targets.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
