import { expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ email: "", appEnv: "preview" }));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("@/db/client", () => ({ getDb: () => ({}) }));
vi.mock("./consent", () => ({ hasCurrentConsent: async () => true }));
vi.mock("./config", () => ({
  getConfig: () => ({ appEnv: state.appEnv, previewDayShift: false }),
}));
vi.mock("./auth", () => ({
  getAuth: () => ({
    api: { getSession: async () => ({ user: { id: "u1", email: state.email, role: "admin" } }) },
  }),
}));

import { getParentSession } from "./session";

/** #113: a demo log-in made before the preview refused it does not stay open. */
it.each(["demo.parent@example.com", "demo.admin@example.com"])(
  "an older %s session counts for nothing on the preview, and still works locally",
  async (email) => {
    state.email = email;
    state.appEnv = "preview";
    expect(await getParentSession()).toBeNull();
    state.appEnv = "test";
    expect(await getParentSession()).toMatchObject({ userId: "u1" });
  },
);

it("the test family's session is not touched", async () => {
  state.email = "family@example.test";
  state.appEnv = "preview";
  expect(await getParentSession()).toMatchObject({ userId: "u1" });
});
