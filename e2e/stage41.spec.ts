/**
 * Stage 41: a child's own phone, linked with a one-time code from the parent's phone.
 * Two separate browsers play the two phones: the parent never logs in on the child's phone.
 * - The parent ticks one child and gets a code and a QR code.
 * - The child's phone types the code: it shows only that child, who logs in with their PIN.
 * - The QR code's link fills the code in; a used code does not work again.
 * - The parent sees the linked phones and removes one: the child's phone stops working.
 * - Children's pages offer the "Wraggies Kids" home-screen app, parents' pages "Wraggies".
 * Screenshots go to the test's output folder (copied into docs/screenshots by hand).
 */
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { freshVisitor, signUpConfirmedParent, uniqueEmail } from "./helpers";

async function accessible(page: Page, name: string) {
  await page.waitForFunction(() => !!document.querySelector("head title")?.textContent);
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .exclude("[hidden]")
    .analyze();
  const problems = results.violations.map(
    (v) => `${name}: ${v.id} - ${v.help} - ${v.nodes.map((n) => n.target).join(", ")}`,
  );
  expect(problems, problems.join("\n")).toEqual([]);
  const small = await page.evaluate(() =>
    [...document.querySelectorAll("main button, main input")]
      .filter((el) => (el as HTMLElement).offsetParent !== null)
      .filter((el) => (el as HTMLInputElement).type !== "checkbox")
      .filter((el) => el.getBoundingClientRect().height < 48)
      .map((el) => (el.textContent ?? "").trim().slice(0, 30)),
  );
  expect(small, `${name}: small touch targets`).toEqual([]);
}

const shot = (page: Page, info: TestInfo, name: string) =>
  page.screenshot({ path: info.outputPath(`stage41-${name}.png`), fullPage: true });

async function addChild(page: Page, nickname: string, pin: string) {
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill(nickname);
  await page.getByLabel("Grade", { exact: true }).selectOption("4");
  await page.locator("label", { hasText: "Zebra" }).click();
  await page.getByLabel("PIN (4 numbers)").fill(pin);
  await page.getByLabel("Type the PIN again").fill(pin);
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.locator('input[name="homeLanguage"][value="en"]').check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);
}

/** On the parent's phone: a code for one child. */
async function makeCode(page: Page, nickname: string) {
  await page.goto("/account");
  await page.getByRole("link", { name: "Link a child's phone" }).click();
  await page.getByRole("checkbox", { name: nickname }).check();
  await page.getByRole("button", { name: "Show the code" }).click();
  const code = (await page.getByTestId("link-code").innerText()).trim();
  expect(code).toMatch(/^[A-Z2-9]{5}-[A-Z2-9]{5}$/);
  await expect(page.getByRole("img", { name: /QR code/ }).locator("svg")).toBeVisible();
  return code;
}

test("a child's own phone is linked with a code from the parent's phone", async ({
  page: parent,
  browser,
}, info) => {
  test.setTimeout(240_000);
  await freshVisitor(parent);
  await signUpConfirmedParent(parent, uniqueEmail("s41"));
  await addChild(parent, "Thandi", "2580");
  await addChild(parent, "Sipho", "1470");
  await expect(parent.locator('link[rel="manifest"]')).toHaveAttribute(
    "href",
    "/manifest.webmanifest",
  );

  // The parent's phone: pick Thandi, see the code and the QR code.
  const code = await makeCode(parent, "Thandi");
  await accessible(parent, "parent code screen");
  await shot(parent, info, "1-parent-code");

  // The child's phone: a separate browser, never logged in as the parent.
  const kidContext = await browser.newContext({ ...info.project.use, baseURL: undefined });
  const kid = await kidContext.newPage();
  const base = info.project.use.baseURL ?? "http://localhost:3100";
  await kid.goto(`${base}/kids`);
  await expect(kid.locator('link[rel="manifest"]')).toHaveAttribute(
    "href",
    "/kids/app.webmanifest",
  );
  await accessible(kid, "child phone before linking");
  await shot(kid, info, "2-child-phone-start");
  await kid.getByRole("link", { name: /I have a code/ }).click();
  await expect(kid).toHaveURL(/\/kids\/link$/);
  await kid.getByLabel(/Code/).fill(code.toLowerCase().replace("-", " "));
  await accessible(kid, "child phone code screen");
  await shot(kid, info, "3-child-types-code");
  await kid.getByRole("button", { name: "Link this phone" }).click();

  // Only Thandi is on this phone; she logs in with her PIN.
  await expect(kid).toHaveURL(/\/kids$/);
  await expect(kid.getByRole("link", { name: /Thandi/ })).toBeVisible();
  await expect(kid.getByRole("link", { name: /Sipho/ })).toHaveCount(0);
  await shot(kid, info, "4-child-phone-linked");
  await kid.getByRole("link", { name: /Thandi/ }).click();
  for (const d of "2580") await kid.getByRole("button", { name: d, exact: true }).click();
  await expect(kid).toHaveURL(/\/kids\/home$/);

  // The same code does not work twice (on a third phone).
  const other = await kidContext.browser()!.newContext({ ...info.project.use });
  const third = await other.newPage();
  await third.goto(`${base}/kids/link`);
  await third.getByLabel(/Code/).fill(code);
  await third.getByRole("button", { name: "Link this phone" }).click();
  await expect(
    third.getByRole("alert").filter({ hasText: "That code does not work" }),
  ).toBeVisible();

  // The QR code's link fills the code in; the child still taps the button.
  const qrCode = await makeCode(parent, "Sipho");
  await third.goto(`${base}/kids/link?code=${qrCode}`);
  await expect(third.getByLabel(/Code/)).toHaveValue(qrCode);
  await third.getByRole("button", { name: "Link this phone" }).click();
  await expect(third.getByRole("link", { name: /Sipho/ })).toBeVisible();
  await expect(third.getByRole("link", { name: /Thandi/ })).toHaveCount(0);

  // The parent sees both phones, and who each is for, and removes Thandi's.
  await parent.goto("/account");
  const phones = parent.getByRole("listitem").filter({ hasText: /^Linked/ });
  await expect(phones).toHaveCount(2);
  const thandis = phones.filter({ hasText: "For Thandi" });
  await expect(thandis).toHaveCount(1);
  await thandis.scrollIntoViewIfNeeded();
  await shot(parent, info, "5-parent-phone-list");
  await thandis.getByRole("button", { name: "Remove" }).click();
  await expect(parent).toHaveURL(/notice=device_removed/);

  // Thandi's phone stops working at once, even in the middle of a session.
  await kid.goto(`${base}/kids/home`);
  await expect(kid).toHaveURL(/\/kids$/);
  await expect(kid.getByRole("link", { name: /I have a code/ })).toBeVisible();
  // Sipho's phone still works.
  await third.goto(`${base}/kids`);
  await expect(third.getByRole("link", { name: /Sipho/ })).toBeVisible();

  await kidContext.close();
  await other.close();
});
