/**
 * Phase 4 equivalence (founder, 12 December 2026): the phone's Learning Centre must show each
 * child exactly the subjects, terms, topics and objectives the website shows, decided by the
 * same server code. "Do not maintain separate curriculum rules for mobile."
 *
 * The expected answers here are worked out independently, straight from the database rows and
 * the founder's written rules (Home Language / First Additional Language, Grade 7's two art
 * forms, active version only, own grade only, approved only unless drafts are allowed), and
 * compared with what the phone gets. The last block goes through the real phone routes with real
 * child sessions: switching child on one phone, and another family's or another grade's topics.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ draft: true, db: undefined as unknown }));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
vi.mock("@/lib/config", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/config")>();
  return {
    ...real,
    getConfig: () => ({ ...real.getConfig(), isProduction: false, allowDraftContent: state.draft }),
  };
});

import { GET as subjectsRoute } from "@/app/api/mobile/v1/subjects/route";
import { GET as subjectRoute } from "@/app/api/mobile/v1/subjects/[code]/route";
import { GET as topicRoute } from "@/app/api/mobile/v1/topics/[topicId]/route";
import { ART_FORMS, type ArtForm } from "@/curriculum/art-forms";
import { seedCurriculum } from "@/db/seed";
import { adminDb, resetDb, testDb } from "@/db/test-helpers";
import { giveAccountConsent } from "@/lib/consent";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import { createChild, getChild } from "@/lib/learners";
import { mobileSubject, mobileSubjects, mobileTopic } from "./mobile-curriculum";

const db = testDb();
// Curriculum is read-only to the website role: fixtures and imports go through the privileged test connection.
const fixtures = adminDb();
state.db = db;

type Row = {
  id: string;
  grade: number;
  subject: string;
  term: number;
  sortOrder: number;
  status: string;
  active: boolean;
  kind: string;
};
let rows: Row[] = [];
/** One topic per grade is approved for these tests, so "approved only" is not just empty. */
const approvedIds = new Set<string>();

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(adminDb());
  for (let grade = 1; grade <= 7; grade++) {
    const t = await db.topic.findFirst({
      where: { grade: { number: grade }, kind: "topic", subject: { code: "MATH" } },
      orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
    });
    await fixtures.topic.update({ where: { id: t!.id }, data: { status: "approved" } });
    approvedIds.add(t!.id);
  }
  const all = await db.topic.findMany({
    select: {
      id: true,
      kind: true,
      status: true,
      sortOrder: true,
      grade: { select: { number: true } },
      subject: { select: { code: true } },
      term: { select: { number: true } },
      curriculumVersion: { select: { isActive: true } },
    },
  });
  rows = all.map((t) => ({
    id: t.id,
    grade: t.grade.number,
    subject: t.subject.code,
    term: t.term.number,
    sortOrder: t.sortOrder,
    status: t.status,
    active: t.curriculumVersion.isActive,
    kind: t.kind,
  }));
}, 600_000);
afterAll(() => db.$disconnect());

// ─── The founder's rules, written out independently of the app's code ───

/** The language subjects a child with this Home Language takes (CAPS: one HL, one FAL). */
const TAKES: Record<"en" | "af", string[]> = { en: ["ENGHL", "AFRFAL"], af: ["AFRHL", "ENGFAL"] };
const LANGUAGE_SUBJECTS = ["ENGHL", "ENGFAL", "AFRHL", "AFRFAL"];

type Setup = { grade: number; homeLanguage: "en" | "af"; artForms: ArtForm[]; draft: boolean };

function expectedTopics(s: Setup) {
  return rows
    .filter((r) => r.active && r.kind === "topic" && r.grade === s.grade)
    .filter((r) => (s.draft ? r.status !== "retired" : r.status === "approved"))
    .filter(
      (r) => !LANGUAGE_SUBJECTS.includes(r.subject) || TAKES[s.homeLanguage].includes(r.subject),
    )
    .filter(
      (r) =>
        s.artForms.length === 0 ||
        !(ART_FORMS as readonly string[]).includes(r.subject) ||
        (s.artForms as string[]).includes(r.subject),
    );
}

const pairs = ART_FORMS.flatMap((a, i) => ART_FORMS.slice(i + 1).map((b) => [a, b] as ArtForm[]));
const setups: Setup[] = [];
for (let grade = 1; grade <= 7; grade++)
  for (const homeLanguage of ["en", "af"] as const)
    for (const artForms of grade === 7 ? [[], ...pairs] : [[]])
      for (const draft of [true, false]) setups.push({ grade, homeLanguage, artForms, draft });

let made = 0;
async function family() {
  const parent = await db.user.create({
    data: { email: `mobile-curr-${++made}@example.com`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  return parent;
}
async function child(parentId: string, s: Omit<Setup, "draft">, nickname = "Lindi") {
  const c = await createChild(db, parentId, {
    nickname,
    gradeNumber: s.grade,
    avatarKey: "lion",
    language: s.homeLanguage,
    homeLanguage: s.homeLanguage,
    // No choice saved yet (the parent has not picked two): sees all four, as on the website.
    artForms: s.artForms.length > 0 ? s.artForms : undefined,
    pin: "1234",
    consent: true,
  });
  return getChild(db, parentId, c.id);
}

describe("phone curriculum equals the website's rules", () => {
  it("subjects, terms and topics: grades 1-7, both Home Languages, Grade 7 art pairs, drafts on and off", async () => {
    const parent = await family();
    for (const s of setups) {
      const learner = await child(parent.id, s);
      const label = JSON.stringify(s);
      const expected = expectedTopics(s);
      const expectedSubjects = [...new Set(expected.map((r) => r.subject))].sort();

      const list = await mobileSubjects(db, learner, s.draft);
      expect(list.gradeNumber, label).toBe(s.grade);
      expect(list.subjects.map((x) => x.code).sort(), label).toEqual(expectedSubjects);
      if (s.draft) expect(expectedSubjects.length, label).toBeGreaterThan(3);

      for (const code of expectedSubjects) {
        const page = await mobileSubject(db, learner, code, s.draft);
        const want = expected
          .filter((r) => r.subject === code)
          .sort((a, b) => a.term - b.term || a.sortOrder - b.sortOrder);
        const got = page!.terms.flatMap((t) => t.topics.map((x) => ({ id: x.id, term: t.number })));
        expect(got, `${label} ${code}`).toEqual(want.map((r) => ({ id: r.id, term: r.term })));
        expect(page!.showsDraft, `${label} ${code}`).toBe(
          want.some((r) => r.status !== "approved"),
        );
      }
      // Subjects this child does not take are refused, not just left off the list.
      const notTaken = [...new Set(rows.map((r) => r.subject))].filter(
        (c) => !expectedSubjects.includes(c),
      );
      for (const code of notTaken)
        expect(await mobileSubject(db, learner, code, s.draft), `${label} ${code}`).toBeNull();
    }
  }, 600_000);

  it("Grade 7 Terms 1 to 4 all appear", async () => {
    const parent = await family();
    const learner = await child(parent.id, { grade: 7, homeLanguage: "en", artForms: [] });
    const page = await mobileSubject(db, learner, "MATH", true);
    expect(page!.terms.map((t) => t.number)).toEqual([1, 2, 3, 4]);
  });

  it("every topic: own-grade topics open with their objectives, all others are refused", async () => {
    const parent = await family();
    for (let grade = 1; grade <= 7; grade++) {
      for (const homeLanguage of ["en", "af"] as const) {
        const artForms: ArtForm[] = grade === 7 ? ["CADANCE", "CAMUSIC"] : [];
        const s = { grade, homeLanguage, artForms };
        const learner = await child(parent.id, s);
        const visible = new Set(expectedTopics({ ...s, draft: true }).map((r) => r.id));
        for (const r of rows) {
          // Every visible topic of this grade; for other grades a spread, to keep the run short.
          if (!visible.has(r.id) && r.grade !== grade && r.sortOrder % 7 !== 0) continue;
          const topic = await mobileTopic(db, learner, r.id, true);
          if (!visible.has(r.id)) {
            expect(
              topic,
              `grade ${grade} ${homeLanguage} sees ${r.subject} G${r.grade}`,
            ).toBeNull();
            continue;
          }
          const objectives = await db.objective.findMany({
            where: { topicId: r.id, status: { not: "retired" } },
            orderBy: { sortOrder: "asc" },
            select: { id: true },
          });
          expect(topic!.topic.term).toBe(r.term);
          expect(topic!.topic.subject.code).toBe(r.subject);
          expect(topic!.objectives.map((o) => o.id)).toEqual(objectives.map((o) => o.id));
          expect(typeof topic!.activities.practice).toBe("boolean");
        }
      }
    }
  }, 600_000);

  it("with drafts off, only approved topics open", async () => {
    const parent = await family();
    const learner = await child(parent.id, { grade: 4, homeLanguage: "en", artForms: [] });
    for (const r of rows.filter((x) => x.grade === 4 && x.kind === "topic")) {
      const topic = await mobileTopic(db, learner, r.id, false);
      expect(topic === null, r.id).toBe(!approvedIds.has(r.id));
    }
  });
});

describe("phone routes: real child sessions", () => {
  const auth = (token: string) =>
    new Request("https://example.test", { headers: { authorization: `Bearer ${token}` } });
  const params = <T extends object>(p: T) => ({ params: Promise.resolve(p) });

  it("switching child on one phone switches the curriculum, and nothing else leaks", async () => {
    state.draft = true;
    const parent = await family();
    const young = await child(parent.id, { grade: 2, homeLanguage: "af", artForms: [] }, "Anri");
    const older = await child(
      parent.id,
      { grade: 7, homeLanguage: "en", artForms: ["CADRAMA", "CAVISUAL"] },
      "Sipho",
    );
    const { token: device } = await createFamilyDevice(db, parent.id);
    const a = await childLogin(db, device, young.id, "1234");
    const b = await childLogin(db, device, older.id, "1234");
    if (!a.ok || !b.ok) throw new Error("login failed");

    const youngList = await (await subjectsRoute(auth(a.sessionToken))).json();
    const olderList = await (await subjectsRoute(auth(b.sessionToken))).json();
    expect(youngList.gradeNumber).toBe(2);
    expect(olderList.gradeNumber).toBe(7);
    expect(youngList).toEqual(await mobileSubjects(db, young, true));
    expect(olderList).toEqual(await mobileSubjects(db, older, true));
    const olderCodes = olderList.subjects.map((s: { code: string }) => s.code);
    expect(olderCodes).toEqual(expect.arrayContaining(["CADRAMA", "CAVISUAL", "ENGHL", "AFRFAL"]));
    expect(olderCodes).not.toEqual(expect.arrayContaining(["CADANCE"]));
    expect(olderCodes).not.toContain("CAMUSIC");
    expect(olderCodes).not.toContain("ENGFAL");

    // The Grade 2 child cannot open Grade 7 subjects or topics, even with the right id.
    const g7Topic = rows.find((r) => r.grade === 7 && r.kind === "topic" && r.subject === "MATH")!;
    const g2Topic = rows.find((r) => r.grade === 2 && r.kind === "topic" && r.subject === "MATH")!;
    expect((await subjectRoute(auth(a.sessionToken), params({ code: "CADRAMA" }))).status).toBe(
      404,
    );
    expect((await topicRoute(auth(a.sessionToken), params({ topicId: g7Topic.id }))).status).toBe(
      404,
    );
    expect((await topicRoute(auth(a.sessionToken), params({ topicId: g2Topic.id }))).status).toBe(
      200,
    );
    expect((await topicRoute(auth(b.sessionToken), params({ topicId: g7Topic.id }))).status).toBe(
      200,
    );

    // Another family's phone, child and session see only their own child's curriculum.
    const other = await family();
    const theirs = await child(other.id, { grade: 7, homeLanguage: "en", artForms: [] }, "Zola");
    const { token: theirDevice } = await createFamilyDevice(db, other.id);
    expect((await childLogin(db, theirDevice, young.id, "1234")).ok).toBe(false);
    const c = await childLogin(db, theirDevice, theirs.id, "1234");
    if (!c.ok) throw new Error("login failed");
    expect((await (await subjectsRoute(auth(c.sessionToken))).json()).gradeNumber).toBe(7);
  });

  it("refuses missing, wrong and malformed requests", async () => {
    expect((await subjectsRoute(new Request("https://example.test"))).status).toBe(401);
    expect((await subjectsRoute(auth("x".repeat(43)))).status).toBe(401);
    const parent = await family();
    const learner = await child(parent.id, { grade: 5, homeLanguage: "en", artForms: [] });
    const { token: device } = await createFamilyDevice(db, parent.id);
    const s = await childLogin(db, device, learner.id, "1234");
    if (!s.ok) throw new Error("login failed");
    for (const code of ["math", "../MATH", "NOPE", "X".repeat(30)])
      expect((await subjectRoute(auth(s.sessionToken), params({ code }))).status).toBe(404);
    for (const topicId of ["1", "not-a-uuid", "00000000-0000-4000-8000-000000000000"])
      expect((await topicRoute(auth(s.sessionToken), params({ topicId }))).status).toBe(404);
  });
});
