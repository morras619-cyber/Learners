/**
 * Children browse their grade's subjects and topics; admins review content status;
 * non-admins cannot open the admin area.
 */
import { expect, test, type Page } from "@playwright/test";
import {
  freshVisitor,
  logIn,
  signUpConfirmedParent,
  uniqueEmail,
  logInAsDemoAdmin,
  expectNotFound,
} from "./helpers";

// Next.js keeps earlier screens hidden in the page, so only look at what is visible.
const banner = (page: Page) =>
  page.getByText("Prototype - content not yet teacher-reviewed").filter({ visible: true });

test.beforeEach(({ page }) => freshVisitor(page));

async function logInAs(page: Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("demo-password-123");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/account$/);
}

async function addChild(
  page: Page,
  nickname: string,
  grade: string,
  pin: string,
  artForms: string[] = [],
) {
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill(nickname);
  await page.getByLabel("Grade", { exact: true }).selectOption(grade);
  for (const a of artForms) await page.getByRole("checkbox", { name: a, exact: true }).check();
  await page.locator("label", { hasText: "Zebra" }).click();
  await page.getByLabel("PIN (4 numbers)").fill(pin);
  await page.getByLabel("Type the PIN again").fill(pin);
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.locator('input[name="homeLanguage"][value="en"]').check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);
}

async function addChildExpectingError(page: Page, artForms: string[]) {
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill("Lerato");
  await page.getByLabel("Grade", { exact: true }).selectOption("7");
  for (const a of artForms) await page.getByRole("checkbox", { name: a, exact: true }).check();
  await page.locator("label", { hasText: "Zebra" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("9753");
  await page.getByLabel("Type the PIN again").fill("9753");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.locator('input[name="homeLanguage"][value="en"]').check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page.getByText("Please choose two art forms.")).toBeVisible();
  // What was typed stays (the grade and the art form ticked)
  await expect(page.getByRole("checkbox", { name: artForms[0], exact: true })).toBeChecked();
}

async function childLogsIn(page: Page, nickname: string, pin: string) {
  await page.getByRole("link", { name: new RegExp(nickname) }).click();
  for (const d of pin) await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home$/);
}

test("a Grade 4 child browses Mathematics and Natural Sciences topics by term, with the prototype banner; a Grade 2 child sees only Grade 2, including English Home Language", async ({
  page,
}) => {
  await signUpConfirmedParent(page, uniqueEmail("browse"));
  await addChild(page, "Thando", "4", "8642");
  await addChild(page, "Naledi", "2", "1357");
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);

  await childLogsIn(page, "Thando", "8642");
  await expect(banner(page)).toBeVisible();
  await page.getByRole("link", { name: /Mathematics/ }).click();
  for (const term of [1, 2, 3, 4]) {
    await expect(page.getByRole("heading", { name: `Term ${term}` })).toBeVisible();
  }
  await expect(page.getByText(/ASSESSMENT/)).toHaveCount(0);
  await page.getByRole("link", { name: "WHOLE NUMBERS: MULTIPLICATION" }).first().click();
  await expect(page.getByRole("heading", { name: "WHOLE NUMBERS: MULTIPLICATION" })).toBeVisible();
  const grade4Topic = page.url();
  await expect(banner(page)).toBeVisible();
  await page.getByText("For grown-ups: what this topic covers").click();
  await expect(page.getByText("Factors of two-digit whole numbers to at least 100")).toBeVisible();

  // Natural Sciences and Technology (2026 ATP): one strand per term
  await page.goto("/kids/home");
  await page.getByRole("link", { name: /Natural Sciences and Technology/ }).click();
  for (const term of [1, 2, 3, 4]) {
    await expect(page.getByRole("heading", { name: `Term ${term}` })).toBeVisible();
  }
  await expect(page.getByText(/SBA|Remediation/)).toHaveCount(0);
  await page.getByRole("link", { name: "Living and non-living things" }).click();
  await expect(banner(page)).toBeVisible();
  await page.getByText("For grown-ups: what this topic covers").click();
  await expect(page.getByText("there are many different kinds of living things")).toBeVisible();

  // A Grade 2 child sees Grade 2 topics (2023/24 plan) and cannot open a Grade 4 topic
  await page.goto("/kids/home");
  await page.getByRole("button", { name: "Log out" }).click();
  await childLogsIn(page, "Naledi", "1357");
  await expect(banner(page)).toBeVisible();
  await page.getByRole("link", { name: /Mathematics/ }).click();
  await expect(
    page.getByRole("link", { name: "Whole numbers: multiplication", exact: true }),
  ).toHaveCount(0);
  await page.getByRole("link", { name: "Place value of numbers 11 to 25" }).click();
  await page.getByText("For grown-ups: what this topic covers").click();
  await expect(
    page.getByText(
      "Decompose two-digit numbers to 15 into multiples of tens and ones (15 as 10 and 5)",
    ),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Start practice" })).toBeVisible();

  // Grade 2 Life Skills comes from the CAPS (2011)
  await page.goto("/kids/home");
  await page.getByRole("link", { name: /Life Skills/ }).click();
  await page.getByRole("link", { name: "Seasons", exact: true }).click();
  await page.getByText("For grown-ups: what this topic covers").click();
  await expect(page.getByText("The four seasons")).toBeVisible();

  // Grade 2 English Home Language comes from the 2021 revised plan (one file per term);
  // the child's First Additional Language is Afrikaans.
  await page.goto("/kids/home");
  await expect(page.getByRole("link", { name: /Afrikaans Eerste Addisionele Taal/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Afrikaans Huistaal/ })).toHaveCount(0);
  await page.getByRole("link", { name: /English Home Language/ }).click();
  await expect(page.getByRole("heading", { name: "Term 4" })).toBeVisible();
  await page.getByRole("link", { name: "PHONICS" }).first().click();
  await expect(banner(page)).toBeVisible();
  await page.getByText("For grown-ups: what this topic covers").click();
  await expect(page.getByText(/Groups common words into sound families/).first()).toBeVisible();
  await page.goto(grade4Topic);
  await expectNotFound(page);
});

test("a Grade 6 child sees Grade 6 Mathematics, History, Life Skills and English topics from the 2023/24 plans", async ({
  page,
}) => {
  await signUpConfirmedParent(page, uniqueEmail("grade6"));
  await addChild(page, "Sizwe", "6", "2580");
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await childLogsIn(page, "Sizwe", "2580");
  await expect(banner(page)).toBeVisible();
  await page.getByRole("link", { name: /Mathematics/ }).click();
  for (const term of [1, 2, 3, 4]) {
    await expect(page.getByRole("heading", { name: `Term ${term}` })).toBeVisible();
  }
  // Grade 6 topics, not Grade 4 ones
  await expect(page.getByRole("link", { name: "WHOLE NUMBERS: Division" })).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Whole numbers: multiplication", exact: true }),
  ).toHaveCount(0);
  await page.getByRole("link", { name: "DECIMAL FRACTIONS" }).click();
  await expect(banner(page)).toBeVisible();
  await page.getByText("For grown-ups: what this topic covers").click();
  await expect(page.getByText("Multiply decimal fractions by 10 and 100")).toBeVisible();
  await expect(page.getByRole("button", { name: "Start practice" })).toBeVisible();

  // Social Sciences (History), 2023/24 plan: one CAPS topic per term
  await page.goto("/kids/home");
  await page.getByRole("link", { name: /Social Sciences \(History\)/ }).click();
  await expect(page.getByRole("heading", { name: "Term 4" })).toBeVisible();
  await expect(page.getByText(/Revision and consolidation|SBA/)).toHaveCount(0);
  await page
    .getByRole("link", { name: "An African kingdom long ago in southern Africa: Mapungubwe" })
    .click();
  await expect(banner(page)).toBeVisible();
  await page.getByText("For grown-ups: what this topic covers").click();
  await expect(
    page.getByText("Settlements in the Limpopo Valley before Mapungubwe: K2 and Schroda"),
  ).toBeVisible();

  // Life Skills, 2023/24 plan: Personal and Social Wellbeing, Physical Education and Creative Arts
  await page.goto("/kids/home");
  await page.getByRole("link", { name: /Life Skills/ }).click();
  await expect(page.getByRole("heading", { name: "Term 4" })).toBeVisible();
  await expect(page.getByRole("link", { name: "PHYSICAL EDUCATION" }).first()).toBeVisible();
  await expect(page.getByText(/Formal assessment/)).toHaveCount(0);
  await page.getByRole("link", { name: "Development of the self", exact: true }).first().click();
  await expect(banner(page)).toBeVisible();
  await page.getByText("For grown-ups: what this topic covers").click();
  await expect(page.getByText("Positive self-esteem: Body image")).toBeVisible();

  // English Home Language, 2023/24 plan: the four skill columns are the topics of each term.
  // The child sees only their own two language subjects (English Home Language unless the
  // parent chose otherwise, so Afrikaans First Additional Language).
  await page.goto("/kids/home");
  await expect(page.getByRole("link", { name: /Afrikaans Eerste Addisionele Taal/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /English First Additional Language/ })).toHaveCount(
    0,
  );
  await expect(page.getByRole("link", { name: /Afrikaans Huistaal/ })).toHaveCount(0);
  await page.getByRole("link", { name: /English Home Language/ }).click();
  await expect(page.getByRole("heading", { name: "Term 4" })).toBeVisible();
  await expect(page.getByText(/FORMAL ASSESSMENT/)).toHaveCount(0);
  await page.getByRole("link", { name: "LISTENING AND SPEAKING" }).first().click();
  await expect(banner(page)).toBeVisible();
  await page.getByText("For grown-ups: what this topic covers").click();
  await expect(
    page.getByText("Listens to radio or newspaper reports and discusses current issues"),
  ).toBeVisible();
});

test("a Grade 7 child sees Economic and Management Sciences, Life Orientation, Technology and the two Creative Arts forms the parent chose (2023/24 plans)", async ({
  page,
}) => {
  const email = uniqueEmail("grade7");
  await signUpConfirmedParent(page, email);
  // The parent must choose exactly two art forms for a Grade 7 child
  await addChildExpectingError(page, ["Drama"]);
  await addChild(page, "Lerato", "7", "9753", ["Drama", "Visual Arts"]);
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await childLogsIn(page, "Lerato", "9753");
  await expect(banner(page)).toBeVisible();
  for (const name of [
    /Technology/,
    /Life Orientation/,
    /Creative Arts \(Drama\)/,
    /Creative Arts \(Visual Arts\)/,
  ]) {
    await expect(page.getByRole("link", { name })).toBeVisible();
  }
  for (const name of [/Creative Arts \(Dance\)/, /Creative Arts \(Music\)/]) {
    await expect(page.getByRole("link", { name })).toHaveCount(0);
  }

  // Economic and Management Sciences: one topic per CAPS topic cell, by term
  await page.getByRole("link", { name: /Economic and Management Sciences/ }).click();
  await expect(page.getByRole("heading", { name: "Term 4" })).toBeVisible();
  await expect(page.getByText(/EXAMINATION|SCHOOL CLOSURE/)).toHaveCount(0);
  await page.getByRole("link", { name: "ENTREPRENEURSHIP: Starting a business" }).click();
  await expect(banner(page)).toBeVisible();
  await page.getByText("For grown-ups: what this topic covers").click();
  await expect(page.getByText("SWOT analysis")).toBeVisible();

  // Life Orientation: Physical Education is its own topic each term
  await page.goto("/kids/home");
  await page.getByRole("link", { name: /Life Orientation/ }).click();
  await expect(page.getByRole("link", { name: "Physical Education" }).first()).toBeVisible();
  await page.getByRole("link", { name: "Development of the self in society" }).first().click();
  await page.getByText("For grown-ups: what this topic covers").click();
  await expect(page.getByText(/Effects of peer pressure/).first()).toBeVisible();

  // The parent sees the choice on the child's page (setting up the device logged them out)
  await page.goto("/kids/home");
  await page.getByRole("button", { name: "Log out" }).click();
  await logIn(page, email);
  await page
    .getByRole("link", { name: /Lerato/ })
    .first()
    .click();
  await expect(page.getByText("Creative Arts: Drama and Visual Arts")).toBeVisible();
});

test("a child marks what their class is doing now, and the parent can choose it too", async ({
  page,
}) => {
  const email = uniqueEmail("inclass");
  await signUpConfirmedParent(page, email);
  await addChild(page, "Thando", "4", "8642");
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await childLogsIn(page, "Thando", "8642");
  await expect(page.getByRole("heading", { name: /In class now/ })).toHaveCount(0);

  // The child marks a Mathematics topic on its screen
  await page.getByRole("link", { name: /Mathematics/ }).click();
  await page.getByRole("link", { name: "WHOLE NUMBERS: MULTIPLICATION" }).first().click();
  await page.getByRole("button", { name: /We're doing this in class/ }).click();
  await expect(page.getByText("In class now")).toBeVisible();
  await page.getByRole("link", { name: "Back" }).click();
  await expect(page.getByRole("heading", { name: /In class now/ })).toBeVisible();
  await expect(
    page.getByRole("link", { name: "WHOLE NUMBERS: MULTIPLICATION" }).first(),
  ).toBeVisible();
  await page.goto("/kids/home");
  await expect(
    page.getByRole("link", { name: /Mathematics\s*Whole numbers: multiplication/ }),
  ).toBeVisible();

  // The parent chooses a Natural Sciences and Technology topic
  await page.getByRole("button", { name: "Log out" }).click();
  await logIn(page, email);
  await page
    .getByRole("link", { name: /Thando/ })
    .first()
    .click();
  await expect(
    page.getByRole("region", { name: "In class now" }).getByText("WHOLE NUMBERS: MULTIPLICATION"),
  ).toBeVisible();
  await page.getByRole("link", { name: "Choose what Thando is doing in class" }).click();
  await expect(banner(page)).toBeVisible();
  await expect(page.getByLabel("Mathematics")).toHaveValue(/.+/);
  const ns = page.getByLabel("Natural Sciences and Technology");
  const nsLabel = await ns.locator("option").nth(2).innerText();
  const nsTitle = nsLabel.replace(/ \(Weeks? [^)]*\)$/, "");
  await ns.selectOption({ label: nsLabel });
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Saved.")).toBeVisible();

  // The child sees both; unmarking on the topic screen removes it
  await page.goto("/account");
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await childLogsIn(page, "Thando", "8642");
  await expect(
    page.getByRole("link", { name: `Natural Sciences and Technology ${nsTitle}` }),
  ).toBeVisible();
  await page.getByRole("link", { name: /Mathematics\s*Whole numbers: multiplication/ }).click();
  await page.getByRole("button", { name: "Not in class any more" }).click();
  await expect(page.getByRole("button", { name: /We're doing this in class/ })).toBeVisible();
  await page.goto("/kids/home");
  await expect(
    page.getByRole("link", { name: /Mathematics\s*Whole numbers: multiplication/ }),
  ).toHaveCount(0);
});

test("subject pages need a child to be logged in", async ({ page }) => {
  await page.goto("/kids/subjects/MATH");
  await expect(page).toHaveURL(/\/kids$/);
});

test("an admin walks a topic through review and back", async ({ page }) => {
  await logInAsDemoAdmin(page);
  await page.getByRole("link", { name: /Admin area/ }).click();
  await expect(page.getByRole("heading", { name: "Admin: curriculum" })).toBeVisible();
  await page
    .getByRole("link", { name: /G4-T4-.*TIME/ })
    .first()
    .click();
  await expect(page.getByText(/Cross-reference: .*4\.4 Time/)).toBeVisible();

  const topicButtons = (name: string) =>
    page.getByRole("button", { name: new RegExp(`^${name}: topic G4-T4`) });

  // Bring to a known starting point, then walk the topic through the review steps
  for (const reset of ["Back to draft", "Back to draft"]) {
    if (await topicButtons(reset).count()) await topicButtons(reset).click();
  }
  await expect(topicButtons("Send for review")).toBeVisible();
  await topicButtons("Send for review").click();
  await expect(page.getByText(/Topic status:\s*In review/)).toBeVisible();
  await expect(topicButtons("Approve")).toBeVisible();
  await topicButtons("Approve").click();
  await expect(page.getByText(/Topic status:\s*Approved/)).toBeVisible();
  await expect(
    page.getByText(/Last status change by demo\.admin@example\.com/).first(),
  ).toBeVisible();

  // Put it back so the run can repeat
  await topicButtons("Send for review").click();
  await topicButtons("Back to draft").click();
  await expect(page.getByText(/Topic status:\s*Draft/)).toBeVisible();
});

test("a parent cannot open the admin area", async ({ page }) => {
  await logInAs(page, "demo.parent@example.com");
  await expect(page.getByRole("link", { name: /Admin area/ })).toHaveCount(0);
  // The page streams, so the HTTP code is not reliable; what matters is what is shown.
  await page.goto("/admin");
  await expectNotFound(page);
  await expect(page.getByText("Review progress")).toHaveCount(0);
  await expect(page.getByText(/G4-T1-/)).toHaveCount(0);
});
