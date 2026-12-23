# Wraggies Learning Navigator (vision only)

**Status: future vision, recorded for reference (founder, 16 December 2026). Not designed, not
built, and not to be implemented during CRA5E or CRA6.** Nothing in the code depends on it. Any
work towards it needs its own stage, plan and founder approval.

## What it is

The Navigator is a future layer that decides, for one learner at a time, **what to do next**. It
would join the parts of Learners that today work side by side:

- the Practice Centre (practice rounds and practice tests);
- the Homework Helper (typed questions first; photographs only after a lawyer and cost decision);
- the Teaching Engine (learning journeys, explanations A and B, memory checks);
- educational games;
- assessments (check-ups, "Where are we?", practice tests);
- parent reporting.

Together these would become one personalised learning journey instead of separate places to go.

## What it would use to decide

Only evidence the app already records or is preparing to record:

- **permanent learning skill identities** (`learning_skills`, CRA5E), so a skill keeps its
  identity when a new curriculum version arrives;
- **curriculum eligibility**: what the child's grade, term and active curriculum version allow;
- **learning evidence**, with independent and helped answers kept apart;
- **misconceptions** seen, and how sure the app is about them;
- **prerequisites**: which earlier skills must be secure first;
- **assistance history**: hints, worked examples and explanations used;
- **independent performance**: what the child can do alone;
- **retention checks**: whether learning has lasted a week or more later.

## Rules it must keep (from `docs/learners-philosophy.md` and CLAUDE.md)

- It works alongside teachers and parents, never replaces them, and calls them in when it cannot
  help enough.
- It says "we don't know yet" when the evidence is thin, and never flags a child as struggling
  from one session.
- Verified skill links make evidence **eligible**; they never transfer mastery automatically
  (founder decision 4, CRA5E.1B). A `narrower` link gives partial evidence only; a `broader` link
  needs more specific evidence; an `overlaps` link infers nothing.
- It never uses curriculum content that is not approved without the prototype banner, and never
  invents CAPS requirements.
- Rewards stay XP-only and cosmetic; no streak loss, no pressure tactics.
- The benchmark is measurable learning, not how clever the routing looks.

## What is deliberately not decided

How decisions are weighed, what the child sees, what parents see, how the parts hand over to
each other, and when the Navigator would start. These wait until CRA6 verification is finished
and the founder opens a stage for it.
