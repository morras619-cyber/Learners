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
5. Opens a Cloudflare quick tunnel to the gate (an `https://….trycloudflare.com` address).
6. Self-check through that public address (`scripts/test-environment/self-check.ts`): the
   website refuses visitors without the password, a phone links, Thabo and Anri sign in with their
   PINs, and the Smart Teaching Board gives `116 ÷ 4 = 29` then `29 × 7 = 203` (marked in reverse
   order) in English and Afrikaans. The check uses its own round and phone and removes both.
7. Opens the two demonstration rounds (pens, then 3/4 of 20) for Thabo and Anri.
8. Starts the phone app in Expo Go through Expo's tunnel, pointed at the tunnel address.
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

## One-time setup (founder, from the phone)

Save a private password (12 or more characters) as a repository secret named
**`TEST_ENVIRONMENT_PASSWORD`**:
<https://github.com/morras619-cyber/Learners/settings/secrets/actions/new>

The workflow never prints it (GitHub hides secrets in logs). Without it, a run still does every
check, with a random password nobody knows, and then stops with a note on its Summary page.

The Expo tunnel uses the existing `Expo` secret, as the earlier phone preview did.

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

Open the newest run, wait for the step **Open · exps://…** (about 15 to 20 minutes from the
start: installing, importing content and building take most of it), and open **Summary**.

1. **Get a link code.** Open the Website address in Safari. Safari asks for a password:
   user `tester`, your private test password. Sign in as `demo.parent@example.com` with the
   same private password. Open **Account**, tap **Link a child's phone**, choose Thabo and Anri,
   and keep the code on screen.
2. **Open the app.** Copy the Expo Go link (`exps://…`) into Safari and open it in Expo Go. On **Connect your account**,
   type the linking code and tap **Connect**.
3. **Pick a learner.** Thabo learns in English (PIN 3579). Anri learns in Afrikaans (PIN 1357).
   Their PINs are made up and only work on a phone the parent linked.
4. **Smart Teaching Board.** On the learner's home, tap **Carry on** (Afrikaans: **Gaan voort**): the first round is
   "4 pens cost R116. How many rand do 7 pens cost?", then "What is 3/4 of 20?" (Afrikaans: "4 penne
   kos R116…", "Wat is 3/4 van 20?"). Mark numbers on the Practice Desk to see the steps.
5. **Everything else.** All features implemented on the branch are there: subjects, topics,
   practice, check-ups, lessons, journeys, the parent pages on the website. Thabo (Grade 6 demo
   child) has a demo history; the parent pages show it.

A new run is a new, empty environment: the phone has to link again (the app asks by itself when
its old link no longer works), and anything done in the previous run is gone.

## The tunnel services and their limits

**Cloudflare quick tunnel (server address)** — free, no account, made for testing. Cloudflare
states that quick tunnels are for testing and development only, have no uptime guarantee, a
limit of 200 requests in flight at once, and no Server-Sent Events. The address is random and
new each run. Suitable for one founder testing for an hour; not for real families or load. The
image is pinned by version and digest in the workflow.

**Expo Go tunnel (the app)** — Expo's own tunnel for development builds, with the project's Expo
token, as used before for the phone preview. Free on the current plan; the link stops when the
run stops.

**GitHub Actions minutes** — a public repository's standard runners are free. One run is roughly
the opening time plus about 20 minutes of setup.

## Files

| File                                                | Purpose                                              |
| --------------------------------------------------- | ---------------------------------------------------- |
| `.github/workflows/test-environment.yml`            | The workflow                                         |
| `.github/test-environment-request`                  | Edit and commit to start a run from the phone        |
| `scripts/test-environment/prepare.ts`               | Private password, admin locked, demonstration rounds |
| `scripts/test-environment/gate.mjs`                 | Password gate in front of the website                |
| `scripts/test-environment/self-check.ts`            | End-to-end check through the public address          |
| `scripts/test-environment/test-environment.test.ts` | Safety tests for the above                           |
