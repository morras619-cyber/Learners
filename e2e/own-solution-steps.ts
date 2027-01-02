/** What the two browser tests of the worked solution (own-solution*.spec.ts) share. */
import { execFileSync } from "node:child_process";
import { expect, type Locator, type Page } from "@playwright/test";
import { freshVisitor, signUpConfirmedParent, uniqueEmail } from "./helpers";
import type { Round } from "./seed-question-rounds";

/** A made-up child, signed in on this device, and a round of five for every kind. */
export async function childWithRounds(
  page: Page,
  { grade, af, kinds }: { grade: number; af: boolean; kinds: string[] },
): Promise<Round[]> {
  await freshVisitor(page);
  await signUpConfirmedParent(page, uniqueEmail("own"));
  await page.goto("/account/children/new");
  await page.getByLabel("Nickname", { exact: true }).fill("Lindi");
  await page.getByLabel("Grade", { exact: true }).selectOption(String(grade));
  if (grade === 7)
    for (const form of ["Dance", "Music"])
      await page.getByRole("checkbox", { name: form }).check();
  if (af) await page.getByRole("radio", { name: "Afrikaans", exact: true }).check();
  await page.getByRole("radio", { name: /^English Home Language/ }).check();
  await page.locator("label", { hasText: "Elephant" }).click();
  await page.getByLabel("PIN (4 numbers)").fill("2580");
  await page.getByLabel("Type the PIN again").fill("2580");
  await page.getByRole("checkbox", { name: /parent or legal guardian/i }).check();
  await page.getByRole("button", { name: "Add child" }).click();
  await expect(page).toHaveURL(/notice=child_added/);
  await page.goto("/account/calendar");
  const add = page.getByRole("link", { name: /^Add for/ });
  const childId = (await add.getAttribute("href"))!.split("/").pop()!;
  await page.goto("/account");
  await page.getByRole("button", { name: "Set up this device for my children" }).click();
  await expect(page).toHaveURL(/\/kids$/);
  await page.getByRole("link", { name: /Lindi/ }).click();
  for (const d of "2580") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page).toHaveURL(/\/kids\/home/);

  const out = execFileSync(
    "npx",
    ["tsx", "e2e/seed-question-rounds.ts", childId, "round", ...kinds],
    { encoding: "utf8" },
  );
  const rounds = JSON.parse(out.trim().split("\n").pop()!) as Round[];
  expect(rounds).toHaveLength(kinds.length);
  return rounds;
}

/** The answer, the step and every button together on the screen, and a picture that can be read. */
export const faultsOn = (solution: Locator): Promise<string[]> =>
  solution.evaluate((d) => {
          const faults: string[] = [];
          if (document.documentElement.scrollWidth > innerWidth) faults.push("too wide");
          for (const b of d.querySelectorAll("button, [data-testid=right-answer]")) {
            const r = b.getBoundingClientRect();
            if (b.tagName === "BUTTON" && (r.width < 47.5 || r.height < 47.5))
              faults.push(`small button: ${b.textContent}`);
            // The answer, the step and every button together on the screen.
            if (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1)
              faults.push(`off the screen: ${b.textContent} ${r.top} ${r.bottom}`);
          }
          const box = d.querySelector("[data-testid=solution-scene]")?.getBoundingClientRect();
          // A step with only words has no picture.
          for (const t of box ? d.querySelectorAll("[data-testid=solution-scene] text") : []) {
            if (!t.textContent) continue;
            const r = t.getBoundingClientRect();
            const past = [box!.left - r.left, box!.top - r.top, r.right - box!.right];
            if (Math.max(...past, r.bottom - box!.bottom) > 5)
              faults.push(`outside the picture: ${t.textContent}`);
            // Numbers a child can read: at least as big as small print.
            if (r.height < 13) faults.push(`too small: ${t.textContent} ${r.height}`);
          }
          return faults;
        });
