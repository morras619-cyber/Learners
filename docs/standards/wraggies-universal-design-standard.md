# Wraggies universal design standard — phone, tablet and web parity

**Status: founder-approved, permanent. 17 December 2026.** Source of record: GitHub issue #4 ("Permanent Wraggies
design standard — phone, tablet and web parity"). This file is the repository copy. Any change to this requirement
needs founder approval. Read the current copy before every graphical task, and keep it in the integration baseline
after WUI closes.

Every Wraggies screen and every graphical update must account for phone, tablet and website, in portrait and
landscape where applicable. The product must feel like the same professional application on every device. This is a
permanent definition-of-done requirement, not a request for an immediate redesign of every screen.

**One design system. Shared artwork and visual identity. Equivalent learning and functionality. Responsive
arrangements.**

## Authoritative references

- Astra's responsive Home implementation and standard, pinned commit
  [`232868e5a0157c977cb25bc38cf060172b09acec`](https://github.com/morras619-cyber/Learners/tree/232868e5a0157c977cb25bc38cf060172b09acec/docs/design/home).
  Its six reviewed browser previews establish responsive composition, not completed platform-wide parity. It is
  reconciled into the candidate in a later WUI stage, preserving newer candidate changes (for example the WUI5c
  Practice Desk, which that commit predates).
- Previously approved mobile visual standards: `mobile/WRAGGIES-VISUAL-STANDARD.md`. Preserve approved assets,
  reading layouts and learning interactions. The newer Home direction supersedes fixed framing and opaque teal
  gutters, not unrelated visual approvals.
- Founder-approved Pizza Shop question appearance: warm cream content surface, deep teal readable text, rounded answer
  cards, gentle gold/caramel depth, muted teal outlines, generous spacing, prominent mathematical expressions. Apply
  this visual language to ordinary practice and teaching surfaces; do not copy the popup behaviour.
- Web brand look: `docs/design/visual-direction.md`.

## Mandatory design and engineering rules

1. Use shared design tokens and approved assets: Fredoka 600/700 for display headings and controls, Nunito Sans for
   educational text; cream #FFF7E6, deep green-teal #075353, dark ink #062C29, gold #FDCB7E and soft gold #FDE2B6.
   Use existing approved supporting colours and semantic highlighting roles. Keep fonts self-hosted. Preserve all
   ten companions and their approved identity.
2. Design one coherent interface per feature. Reflow, stack or arrange components side by side according to
   available width and height. Never stretch a screenshot, distort a mascot, shrink text below comfortable reading
   size, or leave unnecessary blank side rails. Bound content widths on large screens. Full-bleed art may extend
   behind safe areas; controls must respect insets. Educational workspaces need calm, readable surfaces, not
   mandatory scenery.
3. Use one approved source for artwork. Supply appropriate portrait/wide compositions, crop-safe regions,
   transparent independent objects, aspect ratios, dimensions, source provenance and optimized exports. Reuse rather
   than duplicate assets unnecessarily. Do not bake dynamic text, answers, controls or learner data into images. Keep
   mobile data/bundle cost in mind.
4. Preserve equivalent functionality, educational meaning, navigation destinations, accessibility, marking,
   progress and saved state across native and web. Different platform input methods or layout arrangements are
   allowed; different educational rules are not. Record unavailable functions honestly, and track parity gaps rather
   than pretending they are implemented. No private teaching keys or future routes in client bundles.
5. Support English and Afrikaans, long labels, small screens, rotation, keyboard appearance, touch, keyboard focus,
   screen readers, reduced motion, text enlargement and scroll when needed. Target 48 logical units for child
   controls; keep existing stricter accessibility requirements. No colour-only meaning. Preserve correct mathematical
   formatting and approved reading genre layouts.
6. Applies to all learner screens (Home, Practice Centre, ordinary questions, reading, TeachingScene, exams,
   homework, games, clubhouse, calendar, study plan, onboarding and settings) and parent/web screens. Parent surfaces
   may use a more mature visual density with the same design identity. Preserve age-appropriate presentation and
   existing safeguards.

## Required cross-format review

| Principal format | Representative minimum                    |
| ---------------- | ----------------------------------------- |
| Phone portrait   | 390 × 844; also compact 320 × 568         |
| Phone landscape  | 844 × 390; also compact 568 × 320         |
| Tablet portrait  | 768 × 1024                                |
| Tablet landscape | 1024 × 768                                |
| Desktop browser  | 1440 × 900; also narrower/resized browser |
| Ultrawide        | 2560 × 1080                               |

Also review mobile browser (360 × 800), tablet split-screen/square widths, other viewports in the pinned Home
standard, 100/150/200% text, both languages, loading/empty/error states, safe areas and rotation/resume. Use
synthetic test data in screenshots. For learner screens, verify selected mascot and motion fallback. Test relevant
physical iOS/Android/tablet devices and authenticated web flows before claiming release acceptance. If equipment or
access is unavailable, explicitly mark the gate outstanding; simulations and exports are not physical-device
acceptance.

## Definition of done for each graphical milestone

- [ ] Read the current design standard and applicable approved screen/template references before designing or
      implementing.
- [ ] Specify layouts and asset behaviour for all six principal formats, not just a single phone mockup.
- [ ] Implement using shared tokens, assets and reusable component/geometry contracts; avoid separate divergent
      designs.
- [ ] Provide comparative screenshots of the implemented screen in all six formats and both languages where
      relevant. Record viewports, commit SHA, platform and simulation/device status, intentional differences and
      unchanged surfaces.
- [ ] Verify no clipping, unreadable text, overflow, distorted artwork, inaccessible controls or lost functionality.
      Check loading, feedback, errors, keyboard/rotation and progress preservation as applicable.
- [ ] Run relevant automated tests and appropriate full integration/release checks; secure independent
      visual/educational review and founder approval. Do not mark a feature complete on automated checks alone.

## Repository governance and ownership

Claude owns software implementation and the shared repository; ChatGPT owns graphical designs, educational design
and independent review; the founder approves visual direction and release. No new long-lived feature branch or
separate web/native redesign. This standard records the requirement; it does not authorise activating unfinished
features, deploying, migrating or promoting branches.
