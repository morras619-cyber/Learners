import { expect, test } from "@playwright/test";

test("home page loads on a phone", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Learners" })).toBeVisible();
});

test("health check responds", async ({ request }) => {
  const res = await request.get("/api/health");
  expect(res.ok()).toBe(true);
  expect(await res.json()).toEqual({ status: "ok", database: "ok" });
});

test("security headers are set and the framework is not advertised", async ({ request }) => {
  const res = await request.get("/");
  const h = res.headers();
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["x-frame-options"]).toBe("DENY");
  expect(h["x-powered-by"]).toBeUndefined();
});

test("PWA manifest is served", async ({ request }) => {
  const res = await request.get("/manifest.webmanifest");
  expect(res.ok()).toBe(true);
  expect((await res.json()).short_name).toBe("Learners");
  // Stage 41: the children's own home-screen app.
  const kids = await request.get("/kids/app.webmanifest");
  expect(kids.ok()).toBe(true);
  expect(await kids.json()).toMatchObject({ short_name: "Learners Kids", start_url: "/kids" });
});

test("page loads nothing from third-party hosts", async ({ page }) => {
  const external: string[] = [];
  page.on("request", (req) => {
    const url = new URL(req.url());
    if (url.hostname !== "localhost") external.push(req.url());
  });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  expect(external).toEqual([]);
});
