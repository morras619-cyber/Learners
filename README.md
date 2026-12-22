# Wraggies

**Nou verstaan ek!**

A CAPS-aligned learning app for South African children in Grades 1-7, in English and Afrikaans.
Children practise and are taught one step at a time; parents pay and follow their progress. The
website and the phone app share one backend.

**Not yet released.** Only made-up families use it. Nothing reaches the public `main` branch or
the app stores without the founder's release decision.

## Application

- **Development and preview branch:** `integration` (one permanent branch for all work). The
  temporary consolidation branch `wraggies-unified-candidate` is being merged into it.
- **Permanent preview:** being set up on the `integration` branch (see
  [docs/founder/dashboard.md](docs/founder/dashboard.md)).
- **Test environment today:** a private copy with made-up data, started from a phone:
  [docs/test-environment.md](docs/test-environment.md).
- **Phone app:** [mobile/README.md](mobile/README.md).
- **What is authoritative, experimental or held:** [PROJECT_STATUS.md](PROJECT_STATUS.md).

## Project management

- [Founder dashboard](docs/founder/dashboard.md): workstreams, owners, decisions waiting.
- [Founder decision register](docs/decisions/register.md)
- [Release-readiness register](docs/release/readiness.md)
- [Open questions](docs/open-questions.md)
- [Consolidation directive](docs/founder/directives/2026-12-22-business-grade-consolidation.md)
- **Where work is tracked:** GitHub Issues in this repository, on the private project
  [**Wraggies Product Development**](https://github.com/users/morras619-cyber/projects/1/views/1), the central project board. Field register:
  [docs/founder/project-board.md](docs/founder/project-board.md).

## Education

- [Learning philosophy](docs/learners-philosophy.md)
- [Educational standards](docs/standards/educational-standards.md) (every agent reads this first)
- [Product and educational standards charter](docs/standards/learners-product-standards.md) (copy;
  canonical on branch `learners-product-standards`)
- [Pedagogical framework](docs/standards/wraggies-pedagogical-framework.md)
- [Teaching architecture](docs/standards/mif3-teaching-architecture.md) and
  [reteach policy](docs/specs/reteach-policy.md)
- [Curriculum sources](docs/sources/README.md); curriculum data lives in `data/curriculum/`.
- One Educational Brain document: (coming).

## Design

- [Universal design standard](docs/standards/wraggies-universal-design-standard.md)
- [Visual direction](docs/design/visual-direction.md)
- [Approved teaching graphics and mascots](docs/design/intelligent-teaching/README.md)
- [Phone app visual standard](mobile/WRAGGIES-VISUAL-STANDARD.md)
- One graphical asset registry: (coming, with Astra).

## Engineering

Next.js (App Router), TypeScript, Tailwind, PostgreSQL with Prisma, Vitest and Playwright. The
phone app is Expo (React Native) in `mobile/`.

- Rules for every agent: [AGENTS.md](AGENTS.md). Claude-specific: [CLAUDE.md](CLAUDE.md).
- [Documentation index](docs/README.md)
- [Deployment](docs/deployment.md) and
  [deployment and database safety](docs/deployment-safety.md)
- [Data inventory (POPIA)](docs/data-inventory.md)

### First-time setup

You need Node.js 22 or newer and Docker Desktop.

```bash
npm install                      # download the project's libraries
cp .env.example .env             # local settings (safe defaults for your computer)
npm run db:up                    # start Postgres and the mail catcher in Docker
npm run db:migrate               # create the database tables
npm run db:seed                  # load the curriculum and the made-up demo family
npx playwright install chromium  # browser used by the end-to-end tests (once)
```

### Everyday commands

| Command            | What it does                                        |
| ------------------ | --------------------------------------------------- |
| `npm run dev`      | Start the app at http://localhost:3000              |
| `npm run db:up`    | Start the database and mail catcher                 |
| `npm run db:down`  | Stop them (your data is kept)                       |
| `npm run db:reset` | Stop them **and wipe all local data**               |
| `npm test`         | Run the fast unit tests                             |
| `npm run test:e2e` | Browser tests against a production build            |
| `npm run ci`       | Everything (format, lint, types, tests, build, e2e) |

Caught emails (for example verification links) appear at http://localhost:8025.

### Important settings, demo family, build stages

Settings are read only through `getConfig()` in `src/lib/config.ts`; `.env.example` documents
every variable. The made-up demo family, the full settings notes and the list of build stages
(0-49) are in the [README history](docs/archive/readme-history-2026-12-22.md), sections
"Important settings", "Demo family" and "Build stages".

## History

- [README before 22 December 2026](docs/archive/readme-history-2026-12-22.md): every stage
  section, kept unchanged.
- [Project status before 22 December 2026](docs/archive/project-status-history-2026-12-22.md)
- Older plans and reviews: `docs/specs/`, `docs/review/` and `docs/integration/` (see the
  [documentation index](docs/README.md)).
