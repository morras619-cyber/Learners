# Learners

A mobile-first web app for South African learners in Grades 1-7, aligned to CAPS.
Parents sign up and monitor; children practise. **Early prototype: not for real users yet.**

## What you need installed

- **Node.js 22** or newer - https://nodejs.org
- **Docker Desktop** (runs the database and a fake mail inbox) - https://www.docker.com/products/docker-desktop

## First-time setup

```bash
npm install                      # download the project's libraries
cp .env.example .env             # local settings (safe defaults for your computer)
npm run db:up                    # start Postgres and the mail catcher in Docker
npx playwright install chromium  # browser used by the end-to-end tests (once)
```

## Everyday commands

| Command                | What it does                                                     |
| ---------------------- | ---------------------------------------------------------------- |
| `npm run dev`          | Start the app at http://localhost:3000 (reloads as code changes) |
| `npm run db:up`        | Start the database and mail catcher                              |
| `npm run db:down`      | Stop them (your data is kept)                                    |
| `npm run db:reset`     | Stop them **and wipe all local data**                            |
| `npm test`             | Run the fast unit tests                                          |
| `npm run test:e2e`     | Run browser tests against a production build (run `build` first) |
| `npm run lint`         | Check code for common mistakes                                   |
| `npm run typecheck`    | Check TypeScript types                                           |
| `npm run format`       | Auto-format all files                                            |
| `npm run check:config` | Check your `.env` settings without starting the app              |
| `npm run ci`           | Everything above, in the order CI runs it                        |

Caught emails (e.g. verification links) appear at http://localhost:8025.

## Important settings

`ALLOW_DRAFT_CONTENT` decides whether children can see curriculum content that no teacher has
approved. It is `true` on your computer and `false` by default in production. If someone sets
it to `true` in production, the app **refuses to start** (unless the override
`ALLOW_DRAFT_CONTENT_IN_PRODUCTION_I_UNDERSTAND=yes` is also set).

## Build stages

0. Scaffold - **done**
1. Schema and seed (Prisma, curriculum import, demo family)
2. Parent auth and consent
3. Child profiles and child login
4. Curriculum browsing and admin review
5. Practice loop
6. Parent dashboard
7. Privacy features and hardening

Project rules for contributors (and for Claude Code) are in [CLAUDE.md](CLAUDE.md).
