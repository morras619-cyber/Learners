# Wraggies test environment (temporary, private, made-up data)

A throwaway copy of Wraggies that the founder can open on an iPhone in Expo Go, start from the
phone, and that deletes itself afterwards. Founder approval: Option B, 18 December 2026. It is
the standard hands-on testing facility for the rest of development. It is **not** hosting: the
permanent production hosting decision is a separate launch task.

Workflow: `.github/workflows/test-environment.yml` ("Wraggies test environment").

## What it is

One GitHub Actions run on a fresh runner:

1. Checks out the latest `wraggies-unified-candidate` commit (or the branch chosen with the
   Run workflow button).
2. Creates an empty PostgreSQL database **inside the runner**, applies the migrations, imports
   the content from this commit and adds the made-up demo family (the normal seed).
3. Replaces the demo parent's public demo password with the founder's private test password and
   locks the demo admin (`scripts/test-environment/prepare.ts`).
4. Starts the real app (`next start`) behind a password gate (`scripts/test-environment/gate.mjs`).
5. Opens two Cloudflare quick tunnels (`https://….trycloudflare.com` addresses): one to the
   gate, one to the phone app's development server.
6. Self-check through that public address (`scripts/test-environment/self-check.ts`): the
   website refuses visitors without the password, a phone links, Thabo and Anri sign in with their
   PINs, and the Smart Teaching Board gives `116 ÷ 4 = 29` then `29 × 7 = 203` (marked in reverse
   order) in English and Afrikaans. The check uses its own round and phone and removes both.
7. Opens the two demonstration rounds (pens, then 3/4 of 20) for Thabo and Anri.
8. Starts the phone app's development server behind the second tunnel, pointed at the server
   tunnel, and checks through the public address that the app bundle downloads and points there.
9. Writes the Expo Go link, server address, commit, opening and closing time and the steps into
   the run's **Summary** page, then stays open (default 60 minutes; 30, 60 or 90 with the
   button), checking every 20 seconds that each part still runs.

When time is up, when the run is cancelled, or when a new request starts, everything stops. The
runner, its database and both tunnels are deleted with it. A new request cancels the one before
(one environment at a time), so minutes are not used twice.

## What it never does

- It never connects to the hosted database or the website hosting, and imports nothing there.
  The database address is `localhost` inside the runner; the setup and self-check scripts refuse
  any database not on the runner itself, and refuse to run in a website build (tested in
  `scripts/test-environment/test-environment.test.ts`).
- It never touches saved learner progress anywhere else: it has its own empty database.
- It holds made-up learners only. The website asks for the private password before anything
  else, so nobody else can sign up or type real details into it.

## One-time setup: the private password (founder-approved WUI2 exception, 18 December 2026)

This workflow alone may read one secret, `TEST_ENVIRONMENT_PASSWORD`, which opens only these
throwaway environments (browser password and the made-up parent). `scripts/build/workflow-safety.test.ts`
allows exactly that secret in exactly this workflow. Save it once (at least 12 characters, used
nowhere else) at <https://github.com/morras619-cyber/Learners/settings/secrets/actions/new>. Without
it, a run checks everything and then closes.

## Start a test environment from the phone

The repository is public, so its logs and Summary pages are public. That is why the password is
a secret and nothing private is printed.

**Way 1, works now:** open
<https://github.com/morras619-cyber/Learners/edit/wraggies-unified-candidate/.github/test-environment-request>,
change the `request:` line to anything new (for example the date and time), and press
**Commit changes** (commit directly to `wraggies-unified-candidate`). The run starts within a
minute: <https://github.com/morras619-cyber/Learners/actions/workflows/test-environment.yml>

**Way 2, Run workflow button:** GitHub only shows the button for workflows on the default branch
(`main`). Once this file is on `main` (needs founder approval for that one file), open the link
above, press **Run workflow**, choose minutes and branch, and **Run workflow** again.

Do not use **Re-run** on an old run: that repeats the old commit, not the newest code.

## Use it

Open the newest run, wait for the step **Open · exps://…** (about 3 to 5 minutes from the
start; the first full run on 18 December 2026 took under 2½ minutes), and open **Summary**.

1. **Get a link code.** Open the Website address in Safari. Safari asks for a password:
   user `tester`, your private test password. Sign in as `demo.parent@example.com` with the
   same private password. Open **Account**, tap **Link a child's phone**, choose the learners
   (Lerato, Sipho, Marike, Thabo, Anri), and keep the code on screen.
2. **Open the app.** Copy the Expo Go link (`exps://…`) into Safari and open it in Expo Go. On **Connect your account**,
   type the linking code and tap **Connect**.
   With the throwaway backend the app opens straight at **Connect your account** (a store-style
   build with no sample learner, A-SAF-2). With the shared preview it opens the preview launcher.
3. **Pick a learner and tap the one button.** On Home, tap the big **Today's mission** button. The
   app asks the server what this learner needs next, from their own made-up evidence, and opens
   it. When it ends, the next activity adapts; close the app and come back to carry on.

   | Learner | Language  | PIN  | The button opens                                                                               |
   | ------- | --------- | ---- | ---------------------------------------------------------------------------------------------- |
   | Lerato  | English   | 2580 | the welcome (a new learner): pick a buddy and subjects, a few questions, a game, a look around |
   | Sipho   | English   | 1470 | teaching: a lesson, then questions alone, then practice with help                              |
   | Marike  | Afrikaans | 3690 | the same as Sipho, in Afrikaans                                                                |
   | Thabo   | English   | 3579 | the next planned step from the demo history                                                    |

   The run's Summary repeats this table as the server works it out. All PINs are made up and
   only work on a phone the parent linked. Anri (Afrikaans, PIN 1357) is Grade 4: her button
   opens the Practice Centre.

4. **Smart Teaching Board.** Open the **Practice Centre** and tap **Carry on** (Afrikaans: **Gaan voort**): the first round is
   "4 pens cost R116. How many rand do 7 pens cost?", then "What is 3/4 of 20?" (Afrikaans: "4 penne
   kos R116…", "Wat is 3/4 van 20?"). Mark numbers on the Practice Desk to see the steps.
5. **Everything else.** All features implemented on the branch are there: subjects, topics,
   practice, check-ups, lessons, journeys, the parent pages on the website. Thabo (Grade 6 demo
   child) has a demo history; the parent pages show it.

A new run is a new, empty environment: the phone has to link again (the app asks by itself when
its old link no longer works), and anything done in the previous run is gone.

## Release candidate or drafts (founder decision, 22 December 2026)

By default (and always for a request from the phone) the environment is the **private release
candidate**: after the seed, `prepare.ts --approve` applies the founder's approval of the existing
content to this throwaway database (everything except the hold list,
`data/approval/hold-list.json`, which stays draft), and the app runs with
`ALLOW_DRAFT_CONTENT=false`, as a paying family would see it. Approved content shows no prototype
banner and is not called teacher-reviewed. One application (founder directive, 22 December
2026): the teaching engine, early help and the Pizza Shop are on by the same defaults as
production, so new journeys use engine v4.3. Engines v4.4 and v4.5 are off until #51 is resolved;
not complete or commercially ready (FD-0069): choose **v4.4** or **v4.5** under "Teaching engine"
in the Run workflow form only for controlled synthetic testing; the draft teaching scenes, the D1-D3 journeys and their
made-up children are left out. Practice tests and the Pizza Shop still show the prototype banner
(their test shape and game are drafts).

Choose **drafts** under "Content" in the Run workflow form for the earlier development preview
(draft content with the banner and the D1-D3 journeys below; choose engine v4.4 for them).

## Try the three teaching journeys (DRAFT, 22 December 2026; "drafts" only)

On the **website** (Safari is fine), signed in as the demo parent: **Account**, **Set up this
device for my children**, then pick a child and type the PIN. Tap the card under **Your learning**.

| Journey                        | Explanation A next | B (another way) next | Ready to show improvement |
| ------------------------------ | ------------------ | -------------------- | ------------------------- |
| D1 Grade 2 tens and ones       | Tens A, 2601       | Tens B, 2602         | Tens C, 2603              |
| D2 Grade 6 decimals            | Decimals A, 2611   | Decimals B, 2612     | Decimals C, 2613          |
| D2 in Afrikaans                | Desimale A, 2614   |                      |                           |
| D3 Grade 7 order of operations | Order A, 2621      | Order B, 2622        | Order C, 2623             |

One sitting a day: after the sitting, tap the dashed **Grown-up test preview: pretend a day
has passed** button below the card (also on the parent's **What Learners knows** page) and tap
the card again. Dates are approximate after pretend days (the engine's dated notes do not move). From
an "A" child: answer wrongly twice, next day once more, and B comes the day after; answer right
from then on and after about four more days the parent page says the child did it without help.

**Engine v4.5, teaching on the same day (22 December 2026; off by default since FD-0067, choose
"Teaching engine: v4.5" for this walkthrough).** New journeys then use it (the B and C
children keep v4.4, so they stay where the table says). Start from **Tens New** (2604),
**Decimals New** (2615) or **Order New** (2624): answer the check-up's questions on the skill
wrongly and the next questions stay on that skill in other forms; the lesson, practice with help
and a few questions after teaching follow in the same session. If it did not help, the end screen
offers another way today, after a break. "Can do it alone" still needs later days (use the pretend
button), and the 7- and 21-day checks are unchanged.

## The tunnel services and their limits

**Cloudflare quick tunnels (server and app)** — free, no account, made for testing. Cloudflare
states that quick tunnels are for testing and development only, have no uptime guarantee, a
limit of 200 requests in flight at once, and no Server-Sent Events. The address is random and
new each run. Suitable for one founder testing for an hour; not for real families or load. The
image is pinned by version and digest in the workflow.

The phone app uses a second Cloudflare quick tunnel (no Expo account or token): Expo Go opens
`exps://` plus the tunnel host. The earlier phone preview used Expo's own tunnel with the `Expo`
token; this workflow does not, because of WUI2.

**GitHub Actions minutes** — a public repository's standard runners are free. One run is roughly
the opening time plus about 3 minutes of setup.

## Files

| File                                                | Purpose                                              |
| --------------------------------------------------- | ---------------------------------------------------- |
| `.github/workflows/test-environment.yml`            | The workflow                                         |
| `.github/test-environment-request`                  | Edit and commit to start a run from the phone        |
| `scripts/test-environment/prepare.ts`               | Private password, admin locked, demonstration rounds |
| `scripts/test-environment/gate.mjs`                 | Password gate in front of the website                |
| `scripts/test-environment/self-check.ts`            | End-to-end check through the public address          |
| `scripts/test-environment/test-environment.test.ts` | Safety tests for the above                           |

## Pizza Shop for every learner (founder, 18 December 2026)

In this test environment every learner sees the Pizza Shop in Learners World (flag `EXPO_PUBLIC_PIZZA_SHOP=1`,
set only in `test-environment.yml`, which also installs the webview and the game payload). A new child's welcome opens it straight after the first questions when the
topic they got most wrong is maths; for other subjects the welcome opens practice puzzles as before. Closing the
Pizza Shop returns the child to the welcome's look around. It is still the playtest: it gives no rewards and
records nothing. Production builds set neither flag, so the Pizza Shop stays out of them until the webview dependency and the real payload are packaged and tested, and its review items
are cleared and the founder approves.
