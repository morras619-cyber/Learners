/**
 * LE9 (founder, 25 December 2026): the whole learner experience as ONE connected journey, on the
 * real screens, for six SIMULATED children who have lived some weeks with the app. The same
 * family, the same records: what the Brain concluded is what the child's home offers, what the
 * parent reads, what the calendar plans and what the Exam Centre prepares.
 *
 * Software verification with invented children. It is NOT evidence that real children learn.
 *
 * Needs its own server and throwaway database (content approved there only), so it is skipped
 * unless FULL_JOURNEY_URL is set. docs/review/le9-full-journey.md says how to run it.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { freshVisitor, logIn, seesStudyPlan, signUpConfirmedParent, uniqueEmail } from "./helpers";

const URL_ = process.env.FULL_JOURNEY_URL;
const SHOTS = process.env.FULL_JOURNEY_SHOTS;
test.skip(!URL_, "Needs its own server: set FULL_JOURNEY_URL.");
test.use({ baseURL: URL_, actionTimeout: 20_000 });
test.describe.configure({ mode: "serial" });
test.beforeEach(({ page }) => freshVisitor(page));

const NAMES = ["Zinzi", "Bongi", "Marike", "Lerato", "Fikile", "Hanna"];
let email = process.env.FULL_JOURNEY_EMAIL ?? "";
const ids: Record<string, string> = {};

async function shot(page: Page, name: string) {
  if (!SHOTS) return;
  await words(page); // never a picture of the loading page
  mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true });
}
const words = async (page: Page) => {
  await expect(
    page.getByText(/^(Loading|Laai tans|\.\.\.$)/).filter({ visible: true }),
  ).toHaveCount(0);
  return (await page.locator("main").filter({ visible: true }).first().innerText()).replace(
    /\s+/g,
    " ",
  );
};

async function openChild(page: Page, name: string) {
  await logIn(page, email);
  await expect(page).toHaveURL(/\/account$/);
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await page.getByRole("link", { name: new RegExp(name) }).click();
  for (const d of "2580") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home/);
}

test("a made-up family of six children lives some weeks with the app", async ({ page }) => {
  test.setTimeout(1_500_000);
  const log = `${SHOTS ?? "test-results"}/family.txt`;
  if (!email) {
    email = uniqueEmail("family");
    await signUpConfirmedParent(page, email);
    mkdirSync(SHOTS ?? "test-results", { recursive: true });
    execFileSync("npx", ["vitest", "run", "--project", "engine-regression", "demo-family"], {
      stdio: "inherit",
      env: {
        ...process.env,
        DEMO_FAMILY: email,
        DEMO_LOG: log,
        TEST_ENVIRONMENT: "temporary",
        B51_SLICE1: "true",
        TEACHING_ENGINE: "true",
        ALLOW_DRAFT_CONTENT: "false",
      },
    });
  }
  for (const m of readFileSync(log, "utf8").matchAll(/^== (\w+) (\S+)$/gm)) ids[m[1]] = m[2];
  expect(Object.keys(ids).sort()).toEqual([...NAMES].sort());
});

const SUM = "Adding and subtracting fractions";
const ALONE_NOW = `${SUM}: X has now shown this alone`;
/** The Brain line the server and the made-up weeks run on: set the same for both. */
const JOINED = process.env.B51_JOINED === "true";
/** The slice's request asks for a chat with the teacher (parent page of 45669cd); older ones ask for help. */
const ASKED = `Please have a short chat with X's teacher about: ${SUM}`;
const HELP = `Please help a little with this: ${SUM}`;
/** What each child's own weeks must lead to, on the parent's page (say, never say). */
const PARENT: Record<string, { say: (string | RegExp)[]; never: (string | RegExp)[] }> = {
  // Improved after a different explanation, alone, and still knew it later.
  // The consolidated line (B51_JOINED) also counts Zinzi's own practice between the checks, so it
  // may only say "alone while practising", never "remembered" (#106).
  Zinzi: JOINED
    ? {
        // "Went well" names at most two skills of the week (WP10), so the same fact may stand under
        // "Now shown alone" instead.
        say: [
          "We don't know yet whether it stays without practice",
          new RegExp(`${SUM}( can do this alone|: Zinzi has now shown this alone)`),
        ],
        never: [ASKED, HELP, "still there at the later checks", `${SUM}: X still remembered it`],
      }
    : {
        // The overview no longer says "remembered" after practice between the checks (WP03).
        say: ["still there at the later checks", `${SUM} can do this alone`],
        never: [ASKED, HELP],
      },
  // Improving gradually, still with help: no claim yet, and no alarm.
  Bongi: { say: [`${SUM} (Practising)`], never: [ASKED, HELP, ALONE_NOW] },
  // Kept struggling after two explanations: a real request, no claim of success.
  Marike: { say: [ASKED], never: [ALONE_NOW] },
  // An earlier idea was missing; taught first, then the later skill. No request needed.
  Lerato: {
    say: [/Equivalent fractions: (Lerato (still remembered|has now shown)|remembers it, )/],
    never: [ASKED, HELP],
  },
  // Forgot it after days without practice, was taught again: waiting to see whether it stays.
  Fikile: { say: ["Now we wait, to see whether it stays"], never: [ASKED, HELP, ALONE_NOW] },
  // Right only after a hint: said as help, never as alone.
  Hanna: { say: [ASKED], never: [ALONE_NOW] },
};

for (const name of NAMES) {
  test(`${name}: what the child sees today and what the parent reads`, async ({ page }) => {
    test.setTimeout(120_000);
    await logIn(page, email);
    await expect(page).toHaveURL(/\/account$/);
    const parent: Record<string, string> = {};
    for (const part of ["progress", "progress/details", "learning", "week", "month"]) {
      await page.goto(`/account/children/${ids[name]}/${part}`);
      parent[part] = await words(page);
      // How the teaching went opens with a tap: those words count too.
      if (part === "progress/details")
        parent[part] +=
          ` ${(await page.getByTestId("taught-journey").allTextContents()).join(" ")}`;
      await shot(page, `${name}-parent-${part.replace("/", "-")}`);
      expect(parent[part]).not.toMatch(/undefined|NaN|\bnull\b|struggl|behind|fail/i);
    }
    await page.goto(`/account/children/${ids[name]}/progress?lang=af`);
    await shot(page, `${name}-parent-progress-af`);
    const said = PARENT[name];
    // What the parent reads on "How it is going" and on the details one tap behind it.
    const going = `${parent.progress} ${parent["progress/details"]}`;
    const mine = (x: string | RegExp) => (typeof x === "string" ? x.replaceAll("X", name) : x);
    for (const x of said.say.map(mine))
      if (typeof x === "string") expect(going).toContain(x);
      else expect(going).toMatch(x);
    for (const x of said.never.map(mine)) expect(going).not.toContain(x);
    // Every one of them was taught in teaching sittings, so answers with help are never "none".
    expect(going).toMatch(/With help or seen before: \d+ of [1-9]\d* right/);

    await page.context().clearCookies();
    await openChild(page, name);
    const home = await words(page);
    await shot(page, `${name}-child-home`);
    expect(home).toContain("Something else");
    // A skill resting after a request is not offered again, on the home or as "I can do this".
    const progress = await page.goto("/kids/progress").then(() => words(page));
    await shot(page, `${name}-child-progress`);
    // The state is the heading above the topics it is true for: the last one before this topic.
    const [above, found] = progress.split("Adding and taking away fractions");
    const state = above
      .match(/★ I can do this on my own|✎ I'm still learning this|\? We don't know yet/g)
      ?.at(-1);
    if (name === "Zinzi") {
      expect(found).toBeDefined();
      expect(state).toBe("★ I can do this on my own");
    }
    if (["Bongi", "Marike", "Hanna"].includes(name)) {
      expect(found).toBeDefined();
      expect(state).toBe("✎ I'm still learning this");
    }
    expect(progress).not.toMatch(/\d+ ?%|\d+ of \d+/);
  });
}

test("one connected day: Bongi's teaching, calendar, plan and Exam Centre", async ({ page }) => {
  test.setTimeout(240_000);
  const inDays = (n: number) => {
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Johannesburg" }).format(
      new Date(),
    );
    return new Date(Date.parse(`${today}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
  };
  const field = (label: string) =>
    page.getByLabel(label, { exact: true }).filter({ visible: true });
  // The parent adds a school test on fractions.
  await logIn(page, email);
  await expect(page).toHaveURL(/\/account$/);
  await page.goto("/account/calendar");
  await page.getByRole("link", { name: "Add for Bongi" }).click();
  await field("Short name").fill("Fractions test");
  await field("Date").fill(inDays(6));
  await field("Subject").selectOption({ label: "Mathematics" });
  await page.getByText("Term 2", { exact: true }).click();
  await page
    .getByRole("checkbox", { name: /Common fractions/i })
    .filter({ visible: true })
    .first()
    .check();
  await shot(page, "day-1-parent-adds-a-test");
  await page.getByRole("button", { name: "Add to the calendar" }).click();
  await expect(page.getByText("Added to the calendar.")).toBeVisible();
  await page.context().clearCookies();

  // The child's one invitation is the next step of the teaching, and it opens the activity.
  await openChild(page, "Bongi");
  await shot(page, "day-2-home");
  await page
    .getByRole("region", { name: "Home" })
    .getByRole("button", { name: /Start/ })
    .or(page.getByRole("region", { name: "Home" }).getByRole("link", { name: /Start/ }))
    .first()
    .click();
  await expect(page).toHaveURL(/\/kids\/(journey|lesson|checkup|practice)\//);
  await words(page);
  await shot(page, "day-3-the-activity");

  // My Calendar: the test the parent recorded, and one study plan that prepares for it.
  await page.goto("/kids/calendar");
  await expect(page.getByText("Fractions test").filter({ visible: true }).first()).toBeVisible();
  await seesStudyPlan(page);
  await shot(page, "day-4-my-calendar");

  // Exam Centre: a practice test on his own topics, calm, no hints, no result until the end.
  await page.goto("/kids/exams/MATH");
  await expect(page.getByRole("checkbox").first()).toBeVisible();
  await shot(page, "day-5-exam-centre");
  await page
    .getByRole("checkbox", { name: /fractions/i })
    .first()
    .check();
  await page.getByRole("button", { name: "Start a practice test" }).click();
  await expect(page).toHaveURL(/\/kids\/test\//);
  await expect(page.getByText(/no hints/).filter({ visible: true })).toBeVisible();
  await shot(page, "day-6-practice-test");

  // The rest of the app is one tap from home.
  await page.goto("/kids/home");
  await page.getByRole("link", { name: "Wraggies World" }).click();
  await expect(page).toHaveURL(/\/kids\/world/);
  await shot(page, "day-7-world");
});

test("Hanna's topic rests after the request: the Exam Centre does not test it", async ({
  page,
}) => {
  await openChild(page, "Hanna");
  await page.goto("/kids/exams/MATH");
  await expect(page.getByRole("checkbox").first()).toBeVisible();
  // Asked for a grown-up less than 14 days ago, so fractions rest; everything else is open.
  // One term is open at a time, so closed terms count too.
  const topic = (name: RegExp) => page.getByRole("checkbox", { name, includeHidden: true });
  expect(await topic(/Decimal fractions/).count()).toBeGreaterThan(0);
  await expect(topic(/Common fractions/)).toHaveCount(0);
  await shot(page, "hold-exam-centre");
});
