# Sinopia design & technical direction

## Product
Sinopia is a free, mobile-first football coaching record web app. It helps grassroots coaches keep session records, duration, perceived effort and athlete-reported check-ins together over time. The product supports observation and coach-athlete conversation; it is not a diagnosis, injury prediction, or medical device. More features are coming, but do not promise dates or unshipped capabilities.

## Brand / visual system
- Mood: calm outdoor football field, clear daylight, green grass and trees, quiet notebook paper; real and welcoming, not shabby or luxury-staged.
- Primary palette: notebook paper #F4F0E7, ink #171916, Sinopia red #AD0000, forest #243B2E, moss #687A58. Maintain accessible text contrast.
- Typography: Tagesschrift display/wordmark for expressive, hand-written character; Manrope for readable interface, labels, forms, charts and body copy. Avoid using display font for dense data.
- Mark: hand-drawn red S / pen stroke with a football at its upper tip, vector SVG, restrained dimensional highlights/shadows. Avoid brand logos on balls.
- App surface: paper notebook base, subtle ruled/grid paper texture, soft shadows, restrained marker-like athlete accents, generous spacing, no visual clutter.
- Cursor: optional subtle football pointer on desktop only; preserve native cursor for touch, keyboard and reduced-motion users.
- Theme: accessible light/dark toggle; remember user preference if storage is available.
- Motion: gentle breeze-like background movement, simple scroll reveals, notebook panels assemble from alternating sides. Respect prefers-reduced-motion, mobile bandwidth and low-power devices.
- Navigation: sticky simple bar with brand, jump links, theme toggle and sign-in. No directional scroll gimmicks or loud gradients.

## Landing story
1. Hero: bright, authentic football field photo/video with readable overlay, brand and one clear statement. Make “Free to use” visible early. CTA to sign up / try it.
2. Problem: coach records and athlete context can be scattered; keep language concise and evidence-backed.
3. Notebook reveals: alternating left/right paper fragments explaining the product in sequence. Use varied organic masks (ball, rounded torn-paper edge, heart only where relevant) and a steady scroll rhythm.
4. Workflow: Record → Notice → Follow through. Make it explicit that flags are prompts, not verdicts.
5. App preview: real UI snippets, fictional/synthetic data only. Demonstrate charts, athlete selection/markers, QR check-in flow and coach overview.
6. Trust / limits: privacy-first principles, transparent limitations, no diagnosis, clear data handling and contact.
7. Footer: privacy, terms, deletion, copyright/asset credits, contact and clear free status.

## Evidence and trust
Use only verifiable statistics with direct, traceable sources and context. Distinguish published research from internal product facts. Do not fabricate user counts, injury reduction, coach outcomes, or effectiveness. If a statistic is not directly useful or confidently sourced, use a transparent product statement instead. Example product truth: free to use now; more tools are in development.

## Coach app UX
- Main app should feel like a clean, practical field notebook, not a marketing site.
- Athlete rows/cards use unique but restrained pen/ball marker colors; consistent color identity across roster, charts and athlete history. Provide text labels/legend so color isn't the only signal.
- Charts: simple session-load timeline, athlete-specific trend/history, squad comparison and weekly overview; readable axis/units, clear selected athlete state, no misleading predictive or clinical claims. Use existing recorded data and explain provisional flags.
- Athlete QR: coach creates/prints/shares per-athlete check-in QR/link; QR must not expose private profile or sensitive data. Explain expiry/regeneration and ensure token permissions on backend. On mobile, camera scan should be optional; QR is just a convenient entry to a safe check-in.
- Profiles: coaches and athletes have clear roles, privacy-safe display names, no public profiles or social feed by default.
- Auth: preserve current Google/email auth and Turnstile flow. Avoid cosmetic changes that break security or accessibility.
- Responsive: one-column-first mobile layout, 44–48px touch targets, no horizontal overflow, charts scroll/resize appropriately.

## Technical architecture / constraints
- Existing repository has separate Vite/React/TypeScript `landing/` and `frontend/` apps, FastAPI backend in `backend/`, and shared tokens in `shared/tokens.css`.
- Keep current route/API/data/auth/Turnstile contracts unless a tested requirement needs change.
- Keep landing marketing copy and app UI distinct. Landing links to the configured coach app origin.
- Use CSS/SVG for simple decorative visuals; use real optimized photos/video for field scenes. Don't pretend a CSS illustration is footage.
- Background media should be compressed, muted, looped only when appropriate, with a still poster, lazy loading below fold, mobile fallback, reduced-motion alternative, and no autoplay audio. Add attribution/rights notes for each asset.
- Avoid loading heavy 3D libraries or unnecessary animation bundles.
- Validate npm build, lint/type checks if configured, backend tests for backend changes, mobile viewport, keyboard focus, reduced motion, dark mode and links before declaring release-ready.
- Do not commit secrets, real athlete information or production credentials.

## Privacy / launch note
README currently states the product is a prototype and says not to collect real athlete information until production authentication, hosting configuration, retention, encryption, privacy review and migration are verified. Legal pages are drafts requiring qualified review. Preserve that warning and use synthetic data for previews. This spec is a design/engineering guide, not a substitute for launch/security review.