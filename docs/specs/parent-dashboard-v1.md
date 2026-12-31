# Parent Dashboard V1.0 in the app (WP10, issue #67)

Status: **candidate, off.** Switch `PARENT_DASHBOARD` (off by default everywhere, needs
`INTELLIGENT_HOME`, refused in production). The design was made by Astra and approved by the founder; its
package is preserved at the tag `parent-dashboard-v1.0.0` of the WILE repository. This page says how the app
fills it and where the app differs, and why.

## How it works

`/account/dashboard/<child>` → `src/dashboard/v1/load.ts` (reads, family-scoped) →
`src/dashboard/v1/view.ts` (arranges, versioned) → `DashboardScreen.tsx` (the package's parts and class names,
its stylesheet in `dashboard.css`, words in `src/i18n/parent/dashboard-v1.ts`).

- **One account of the child.** Groups, counts, advice and requests come from the same functions as "How it is
  going" and the weekly page (`parent-progress.ts`, `parent-week.ts`). The dashboard works out no level.
- **One family.** The server checks on every request that the child is this parent's own; otherwise "not found".
- **Nothing new is stored**, and no outside service, script or font is used.
- With the switch on, "Your account" opens the dashboard of the first child. The older page stays at
  `/account?view=account` for settings, phones, consent, export and delete.

## Where the app differs from the package

| In the package                                            | In the app                                                                                                                 | Why                                                                                                                                                               |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Independent, Developing, Needs teaching, Limited evidence | Can do alone, Getting there, Needs more teaching, We don't know yet                                                        | The handover asks for the app's own groups and words.                                                                                                             |
| "Understanding over time" with a line of example checks   | The package's own empty state, "Building a clearer picture"                                                                | The app has no approved set of comparable checks on different dates. Practice counts would look like a measurement. It needs a teacher-approved definition first. |
| Topics only                                               | "Topics and skills"                                                                                                        | A topic the app follows skill by skill is shown with each skill, never joined into one level.                                                                     |
| Scope "confirmed" or "pending"                            | "Topics chosen" or "Topics not chosen yet"                                                                                 | The family chooses them. The app does not know what the school confirmed.                                                                                         |
| Example parent name, "Demo data", demo footer             | Left out; the footer says it is only what was practised in Wraggies                                                        | The app does not store a parent's name, and nothing shown is an example.                                                                                          |
| The story of one division problem                         | The app's plain answer, and the planner's next step                                                                        | A story like it needs a record of one task from start to end, which does not exist.                                                                               |
| –                                                         | "Prototype - content not yet teacher-reviewed", links to add a test, the full calendar, earlier weeks and account settings | The banner is a rule of this project; the links reach what the package left to the app.                                                                           |
| "View teaching insights" always                           | A real request to the parent takes its place, with the button that answers it                                              | A request may not wait behind a second screen.                                                                                                                    |
| Five example events                                       | The five latest of what is shown (all, a subject, or the week), then teaching under way                                    | Finished step-by-step teaching has no day in the records, so it stands first as "Earlier".                                                                        |
| Any month                                                 | This month and the next 24                                                                                                 | That is as far ahead as a test can be added. Past months are on the full calendar.                                                                                |

## What it never says

- "No later check": the app cannot always know that there was none, so it says nothing.
- "Every chosen topic was shown alone" while only single skills of a topic were seen.
- Final marks for a practice test while an answer still waits to be checked.
- That nothing was practised, when a practice test was done.
- Lower numbers without the reason: answers left out because a question had a mistake, and the change of
  27 December 2026, are told in the same sentences as on the parent's other pages.

## Checked

`view.test.ts`, `load.db.test.ts`, `config.test.ts`, `e2e/parent-dashboard.spec.ts`: six screens at five widths
in both languages, accessibility, print, quick switching between children, another family, the switch off.

## Still open

- The Afrikaans words are a draft for a first-language reader.
- Not tried on a real phone or with a screen reader.
- The phone app's parent area keeps its own screens. They read the same `parentProgress`, so they agree; the
  approved look on the phone is a separate step.
- Two events of the same name in one subject are told apart by day only.

## Content version

The switch `PARENT_DASHBOARD` lives in `src/lib/config.ts`, like every setting. The curriculum import
also loads that file, so the content version changes with it: `75ce96df…` becomes `5df3f788…`. No
question, answer, topic, objective, table or migration differs; that one file is the only difference.
It still needs the founder's approval as a new version before this joins `integration`.
