/**
 * The family calendar (Stage 31b): a parent adds a project due in two days, weekly rugby for two
 * children and a Mathematics test with topics; mistakes are explained without losing what was
 * typed; reminders show on the account page and the child's home screen; the child ticks the
 * project done and sees their week.
 */
import { expect, test, type Page } from "@playwright/test";
import { freshVisitor, logIn, signUpConfirmedParent, uniqueEmail } from "./helpers";

test.use({ actionTimeout: 15_000 });
test.beforeEach(({ page }) => freshVisitor(page));

// Next.js keeps earlier screens hidden in the page, so only look at what is visible.
const field = (page: Page, label: string) =>
  page.getByLabel(label, { exact: true }).filter({ visible: true });

/** A South African date N days from today, "YYYY-MM-DD". */
function day(n: number) {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Johannesburg" }).format(
    new Date(),
  );
  return new Date(Date.parse(`${today}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
}

async function addChild(page: Page, nickname: string, pin: string) {
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill(nickname);
  await page.getByLabel("Grade", { exact: true }).selectOption("5");
  await page.locator("label", { hasText: "Zebra" }).click();
  await page.getByLabel("PIN (4 numbers)").fill(pin);
  await page.getByLabel("Type the PIN again").fill(pin);
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.locator('input[name="homeLanguage"][value="en"]').check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);
}

test("a parent adds a project, weekly rugby and a test; the child is reminded and ticks the project done", async ({
  page,
}) => {
  test.setTimeout(120_000);
  const email = uniqueEmail("calendar");
  await signUpConfirmedParent(page, email);
  await addChild(page, "Thando", "8642");
  await addChild(page, "Lesedi", "1357");

  // A project due in two days, with a reminder
  await page.getByRole("link", { name: "Open the calendar" }).click();
  await expect(page.getByText("Nothing on the calendar.")).toBeVisible();
  await page.getByRole("link", { name: "Add for Thando" }).click();
  await expect(page.getByRole("heading", { name: "Add to the calendar" })).toBeVisible();
  await field(page, "What is it?").selectOption("project");
  // Mistakes are explained, and what was typed stays
  await field(page, "Hand in on").fill(day(2));
  await page.getByRole("button", { name: "Add to the calendar" }).click();
  await expect(page.getByText(/Please give it a short name/)).toBeVisible();
  await expect(field(page, "What is it?")).toHaveValue("project");
  await expect(field(page, "Hand in on")).toHaveValue(day(2));
  await field(page, "Short name").fill("Project A");
  await field(page, "Remind us").selectOption("2");
  await page.getByRole("button", { name: "Add to the calendar" }).click();
  await expect(page.getByText("Added to the calendar.")).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Reminders" }).getByRole("link", { name: /Project A/ }),
  ).toBeVisible();

  // Rugby every week for both children
  await page.getByRole("link", { name: "Add for Thando" }).click();
  await expect(page.getByRole("heading", { name: "Add to the calendar" })).toBeVisible();
  await field(page, "What is it?").selectOption("sport");
  await field(page, "Short name").fill("Rugby");
  await field(page, "Date").fill(day(1));
  await field(page, "Starts (optional)").fill("14:30");
  await field(page, "Ends (optional)").fill("15:30");
  await page.getByRole("checkbox", { name: "Every week on the same day" }).check();
  await field(page, "Last week").fill(day(29));
  await field(page, "Remind us").selectOption("");
  await page.getByRole("checkbox", { name: "Lesedi" }).check();
  await page.getByRole("button", { name: "Add to the calendar" }).click();
  await expect(page.getByText("Added to the calendar.")).toBeVisible();
  // 4 weeks shown: Rugby appears once a week for each child
  await expect(page.getByRole("link", { name: /Rugby\s*Thando/ })).toHaveCount(4);
  await expect(page.getByRole("link", { name: /Rugby\s*Lesedi/ })).toHaveCount(4);

  // A Mathematics test with topics chosen from the curriculum list (draft: banner shown)
  await page.getByRole("link", { name: "Add for Thando" }).click();
  await expect(page.getByRole("heading", { name: "Add to the calendar" })).toBeVisible();
  await field(page, "Short name").fill("Maths test");
  await field(page, "Date").fill(day(10));
  await field(page, "Subject").selectOption({ label: "Mathematics" });
  await page.getByText("Term 1", { exact: true }).click();
  await page.getByRole("checkbox").first().check();
  await expect(page.getByText("Term 1 (1 ticked)")).toBeVisible();
  await expect(
    page.getByText("Prototype - content not yet teacher-reviewed").filter({ visible: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Add to the calendar" }).click();
  await expect(page.getByRole("link", { name: /Maths test.*Mathematics · 1 topic/ })).toBeVisible();

  // Change Lesedi's rugby; delete the test
  await page
    .getByRole("link", { name: /Rugby\s*Lesedi/ })
    .first()
    .click();
  await expect(page.getByRole("heading", { name: "Change an event" })).toBeVisible();
  await field(page, "Short name").fill("Rugby practice");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Changes saved.")).toBeVisible();
  await expect(page.getByRole("link", { name: /Rugby practice\s*Lesedi/ })).toHaveCount(4);
  await page.getByRole("link", { name: /Maths test/ }).click();
  await expect(page.getByRole("heading", { name: "Change an event" })).toBeVisible();
  await page.getByRole("button", { name: "Delete this event" }).click();
  await expect(page.getByText("Event deleted.")).toBeVisible();
  await expect(page.getByRole("link", { name: /Maths test/ })).toHaveCount(0);

  // The account page shows the reminder
  await page.goto("/account");
  await expect(
    page.getByRole("region", { name: "Calendar" }).getByRole("link", { name: /Project A/ }),
  ).toBeVisible();

  // Thando is reminded on the home screen and ticks the project done
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await page.getByRole("link", { name: /Thando/ }).click();
  for (const d of "8642") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home$/);
  const soon = page.getByRole("region", { name: "Don't forget!" });
  await expect(soon.getByText("Project A")).toBeVisible();
  await expect(soon.getByText("In 2 days")).toBeVisible();
  await soon.getByRole("button", { name: "I'm done" }).click();
  await expect(page.getByRole("region", { name: "Coming up" }).getByText("Rugby")).toBeVisible();

  // The calendar: Project A shows as done; the week view pages forward
  await page.getByRole("link", { name: "My calendar" }).click();
  const comingUp = page.getByRole("region", { name: "Coming up" });
  await expect(comingUp.getByRole("button", { name: "Done!" })).toBeVisible();
  await expect(comingUp.getByText("Rugby").first()).toBeVisible();
  await expect(page.getByText("Rugby practice").filter({ visible: true })).toHaveCount(0); // Lesedi's, not Thando's
  await page.getByRole("link", { name: "Next week" }).click();
  await expect(page.getByRole("heading", { name: /Week of/ })).toBeVisible();
  await expect(page.getByText("Rugby").filter({ visible: true })).toHaveCount(1);

  // Back with the parent: the project is done, so its reminder has gone
  await page.goto("/kids/home");
  await page.getByRole("button", { name: "Log out" }).click();
  await logIn(page, email);
  await expect(page).toHaveURL(/\/account$/);
  await expect(
    page.getByRole("region", { name: "Calendar" }).getByRole("link", { name: /Project A/ }),
  ).toHaveCount(0);
});
