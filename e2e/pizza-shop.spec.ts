/**
 * PS3-PS7: the connected Pizza Shop on the website. A Grade 4 child opens Wraggies World from
 * Home; the game asks the server for each order's question, the help ladder ends with the worked
 * answer, and the kitchen opens once the child has answered. The game frame cannot reach the
 * network itself; only the page around it talks to the server.
 */
import { execFileSync } from "node:child_process";
import { expect, test } from "@playwright/test";
import { freshVisitor, signUpConfirmedParent, uniqueEmail } from "./helpers";

test.use({ actionTimeout: 15_000 });
test.beforeEach(({ page }) => freshVisitor(page));
test.beforeAll(() => {
  // The game is built from the audited archive, as the test environment does.
  execFileSync("python3", ["../scripts/prepare-pizza-preview.py"], { cwd: "mobile" });
});

test("a child plays an order in the Pizza Shop with the server's question and help", async ({
  page,
}) => {
  test.setTimeout(180_000);
  const email = uniqueEmail("pizza");
  await signUpConfirmedParent(page, email);
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill("Zola");
  await page.getByLabel("Grade", { exact: true }).selectOption("4");
  await page.getByRole("radio", { name: "English", exact: true }).check();
  await page.locator("label", { hasText: "Lion" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("1357");
  await page.getByLabel("Type the PIN again").fill("1357");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);
  await page.goto("/account");
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await page.getByRole("link", { name: /Zola/ }).click();
  for (const d of "1357") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home$/);

  await page.locator('a[href="/kids/world/pizza"]').first().click();
  await expect(page).toHaveURL(/\/kids\/world\/pizza$/);
  await expect(
    page.getByText("Prototype - content not yet teacher-reviewed").filter({ visible: true }),
  ).toHaveCount(1);
  const frame = page.frameLocator('iframe[title="Pizza Shop game"]');
  const kicker = frame.locator(".mf-kicker");
  const ticket = frame.locator("#guest .pizzaBar");
  // Either the question card, or (maths in the kitchen) the order ticket on its own.
  await expect(frame.locator(".mf-kicker:visible, #guest .pizzaBar:visible").first()).toBeVisible({
    timeout: 30_000,
  });
  // The grade picker and language switch are gone: the server decides both.
  await expect(frame.locator("#bar [data-a=profile]")).toHaveCount(0);
  await expect(frame.locator("#bar [data-a=lang]")).toHaveCount(0);

  if (await kicker.isVisible()) {
    await expect(kicker).toContainText("1 / 5");
    const own = await frame.locator(".mf-choice").count();
    // While the question is open, the order ticket waits for it.
    await expect(frame.locator("#guest article")).toBeHidden();
    // Every answer lies inside its card (night review, item 3): with four choices the first and the
    // last were cut off. Also with four, whatever this question has, and in landscape.
    const card = frame.locator("#modal");
    for (const four of [false, true]) {
      if (four)
        await frame.locator(".mf-choices").evaluate((row) => {
          while (row.children.length < 4) row.append(row.children[0].cloneNode(true));
        });
      for (const [width, height] of [
        [320, 640],
        [390, 664],
        [740, 360],
        [1366, 768],
      ]) {
        await page.setViewportSize({ width, height });
        const box = (await card.boundingBox())!;
        for (const choice of await frame.locator(".mf-choice").all()) {
          const b = (await choice.boundingBox())!;
          const at = `${four ? "four" : "own"} choices at ${width}`;
          expect(b.x, at).toBeGreaterThanOrEqual(box.x);
          expect(b.x + b.width, at).toBeLessThanOrEqual(box.x + box.width);
          expect(b.height, at).toBeGreaterThanOrEqual(48);
        }
      }
    }
    await frame.locator(".mf-choices").evaluate((row, n) => {
      while (row.children.length > n) row.lastElementChild!.remove();
    }, own);
    // Help, step by step: two hints, then the worked answer with the right choice ringed.
    await frame.locator("[data-a=pz-help]").click();
    // The first reply can be slow while the server warms up.
    await expect(frame.locator(".mf-help")).toHaveCount(1, { timeout: 20_000 });
    await frame.locator("[data-a=pz-help]").click();
    await frame.locator("[data-a=pz-help]").click();
    await expect(frame.locator("[data-a=pz-help]")).toHaveCount(0);
    const ringed = frame.locator(".mf-choice.mf-shown");
    await expect(ringed).toHaveCount(1);
    await ringed.click();
    await expect(frame.locator(".mf-correct")).toBeVisible();
    await frame.locator("[data-a=pz-next]").click();
  }
  // Maths in the kitchen (or once the question is solved): no card, the order ticket is the
  // question, made from the server's numbers.
  await expect(frame.locator("#modal")).not.toHaveAttribute("open", "");
  await expect(frame.locator("#actions button").first()).toBeVisible();
  await expect(frame.locator("#guest article")).toBeVisible();
  await expect(ticket).toBeVisible();
  if (process.env.PIZZA_SHOTS)
    await page.screenshot({ path: `${process.env.PIZZA_SHOTS}/ticket.png` });

  // The frame itself is locked: scripts only, no same-origin access, no network.
  await expect(page.locator('iframe[title="Pizza Shop game"]')).toHaveAttribute(
    "sandbox",
    "allow-scripts",
  );
});
