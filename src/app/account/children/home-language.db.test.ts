/**
 * Founder decision #104: a parent chooses the child's Home Language when adding a child. Nothing
 * is chosen beforehand, the learning language is never used in its place, and children already
 * added keep what they have.
 */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { learnerOptions, topicFilter } from "@/curriculum/browse";
import { resetDb, testDb } from "@/db/test-helpers";
import { childFormWords, CHOOSE_HOME_LANGUAGE } from "@/i18n/parent/child-form";
import { createChild, getChild } from "@/lib/learners";

const state = vi.hoisted(() => ({ parentId: "" }));
vi.mock("@/lib/session", () => ({ requireParent: async () => ({ userId: state.parentId }) }));
vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`to:${to}`);
  },
}));
vi.mock("@/db/client", async (importOriginal) => {
  const { testDb } = await import("@/db/test-helpers");
  return { ...(await importOriginal<typeof import("@/db/client")>()), getDb: () => testDb() };
});

import { addChildAction, updateChildAction } from "./actions";
import { ChildForm } from "./ChildForm";

const db = testDb();
beforeAll(() => resetDb(db));
afterAll(() => db.$disconnect());
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
  state.parentId = await makeParent(db, "one@example.test");
});

const makeParent = async (d: typeof db, email: string) =>
  (await d.user.create({ data: { email, emailVerified: true } })).id;
const form = (more: Record<string, string>) => {
  const f = new FormData();
  const all = {
    nickname: "Lindi",
    gradeNumber: "4",
    avatarKey: "lion",
    language: "en",
    pin: "2580",
    pinConfirm: "2580",
    consent: "on",
    ...more,
  };
  for (const [k, v] of Object.entries(all)) f.set(k, v);
  return f;
};
const went = (go: Promise<unknown>) =>
  go.then(
    (r) => r,
    (e: Error) => e.message,
  );
const children = () => db.learnerProfile.findMany();

describe("adding a child (#104)", () => {
  it.each(["en", "af"])(
    "is refused without a Home Language (learning language %s)",
    async (language) => {
      const r = await went(addChildAction(undefined, form({ language })));
      expect(r).toMatchObject({ errors: { homeLanguage: CHOOSE_HOME_LANGUAGE } });
      expect((r as { values: { homeLanguage: string } }).values.homeLanguage).toBe("");
      expect(await children()).toHaveLength(0);
    },
  );

  it("refuses a value that is not a language, with the same message", async () => {
    const r = await went(addChildAction(undefined, form({ homeLanguage: "zu" })));
    expect(r).toMatchObject({ errors: { homeLanguage: CHOOSE_HOME_LANGUAGE } });
    expect(await children()).toHaveLength(0);
  });

  it.each([
    ["en", "af"],
    ["af", "en"],
  ] as const)(
    "control: Home Language %s stays apart from learning language %s",
    async (home, language) => {
      const r = await went(addChildAction(undefined, form({ homeLanguage: home, language })));
      expect(r).toBe("to:/account?notice=child_added");
      const [c] = await children();
      expect(c).toMatchObject({ homeLanguage: home, language });
      const hidden = topicFilter(learnerOptions(c, true)).subject?.code.notIn;
      expect(hidden).toContain(home === "en" ? "AFRHL" : "ENGHL");
      expect(hidden).not.toContain(home === "en" ? "ENGHL" : "AFRHL");
    },
  );

  it("nothing is chosen on the page, in either language, and the message is in the parent's", () => {
    for (const language of ["en", "af"] as const) {
      const html = renderToStaticMarkup(
        createElement(ChildForm, { action: async () => undefined, mode: "new", language }),
      );
      const radios = html.match(/<input[^>]*name="homeLanguage"[^>]*>/g)!;
      expect(radios).toHaveLength(2);
      expect(radios.some((r) => /checked/.test(r))).toBe(false);
    }
    expect(childFormWords("af").errors[CHOOSE_HOME_LANGUAGE]).toMatch(/Huistaal/);
  });
});

describe("children already added (#104)", () => {
  const details = { nickname: "Sipho", gradeNumber: 4, avatarKey: "lion", language: "af" } as const;

  it("keep their Home Language, shown as chosen, also when an old form sends none", async () => {
    const c = await createChild(db, state.parentId, {
      ...details,
      homeLanguage: "en",
      pin: "2580",
      consent: true,
    });
    const html = renderToStaticMarkup(
      createElement(ChildForm, { action: async () => undefined, mode: "edit", initial: c }),
    );
    const chosen = html
      .match(/<input[^>]*name="homeLanguage"[^>]*>/g)!
      .filter((r) => /checked/.test(r));
    expect(chosen).toHaveLength(1);
    expect(chosen[0]).toContain('value="en"');
    await went(updateChildAction(c.id, undefined, form({ nickname: "Sipho B", language: "af" })));
    expect(await getChild(db, state.parentId, c.id)).toMatchObject({
      nickname: "Sipho B",
      homeLanguage: "en",
    });
    await went(updateChildAction(c.id, undefined, form({ homeLanguage: "af" })));
    expect(await getChild(db, state.parentId, c.id)).toMatchObject({ homeLanguage: "af" });
  });

  it("another family's child cannot be changed", async () => {
    const c = await createChild(db, state.parentId, {
      ...details,
      homeLanguage: "en",
      pin: "2580",
      consent: true,
    });
    state.parentId = await makeParent(db, "two@example.test");
    expect(await went(updateChildAction(c.id, undefined, form({ homeLanguage: "af" })))).toBe(
      "Child not found.",
    );
    expect(await db.learnerProfile.findUniqueOrThrow({ where: { id: c.id } })).toMatchObject({
      homeLanguage: "en",
    });
  });
});
