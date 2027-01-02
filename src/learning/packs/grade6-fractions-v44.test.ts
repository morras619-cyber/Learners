/**
 * The Grade 6 fractions pack for engine v4.4 (founder decisions 268-270, 22 December 2026):
 * skill-gap journeys (no confirmed mix-up), the step back to an earlier skill, the transfer
 * check, and "B is never A again". Made-up requests only; nothing here says children learn.
 */
import { describe, expect, it } from "vitest";
import diagnostics from "../../../data/diagnostics/grade6_fractions.json";
import checkKinds from "../../../data/engine/grade6-fractions-check-kinds.json";
import { messagesFor } from "@/i18n";
import { allScenes, sceneFits } from "@/teaching/scenes";
import {
  earlierSkillOf,
  grade6Fractions,
  LEFT_OUT,
  mixUpBlocked,
  mixUpKinds,
  skillGapBlocked,
  transferKinds,
  TRANSFER_TAGS,
  gapKinds,
} from "./grade6-fractions";
import { chooseQuestion } from "./grade6-fractions-questions";
import type { Purpose } from "@/learning/engine/types";

const en = messagesFor("en");
const G6 = diagnostics.skills.filter((s) => s.code.startsWith("FR6")).map((s) => s.code);
const OPEN_GAPS = G6.filter((s) => skillGapBlocked(s) === null);
const OPEN_MIXUPS = Object.keys(checkKinds.mixUps).filter((c) => mixUpBlocked(c) === null);

describe("skill-gap journeys: general questions, no mix-up code (decision 268)", () => {
  it("blocks a skill with no Grade 6 story question, and every non-Grade 6 skill", () => {
    expect(skillGapBlocked("FR6-PERCENT")).toMatch(/story/);
    expect(grade6Fractions.blocked("FR5-ADDSUB", null)).toMatch(/not a Grade 6/);
    expect(grade6Fractions.blocked("FR6-ADDSUB", null)).toBeNull();
    expect(OPEN_GAPS.length).toBeGreaterThanOrEqual(4);
  });

  it("gives a long journey's worth of fresh questions from the skill's own kinds", () => {
    for (const skill of OPEN_GAPS) {
      const asked: { form: string; key: string }[] = [];
      const own = new Set(
        diagnostics.items.filter((i) => i.skill === skill).map((i) => i.generator),
      );
      for (let n = 0; n < 120; n++) {
        const kind = n % 6 === 5 ? "application" : "new";
        const q = grade6Fractions.choose({
          code: null,
          skill,
          request: { kind, purpose: "check" },
          asked,
          seed: 1000 + n,
          language: "en",
        });
        expect(q.showsMixUp, skill).toBe(false);
        expect(own.has(q.form), `${skill} ${q.form}`).toBe(true);
        expect(asked.some((a) => a.key === q.key)).toBe(false);
        asked.push({ form: q.form, key: q.key });
      }
      // More than one form, so "can do it alone" (2+ kinds) is reachable.
      expect(new Set(asked.map((a) => a.form)).size, skill).toBeGreaterThanOrEqual(2);
    }
  });

  it("never asks for a mix-up the journey does not have", () => {
    const q = chooseQuestion({
      code: null,
      pool: grade6Fractions.checkKinds("FR6-COMPARE", null),
      request: { kind: "new", purpose: "check" },
      asked: [],
      seed: 7,
      messages: en,
    });
    expect(q.showsMixUp).toBe(false);
  });
});

describe("the step back asks about the earlier skill only (v4.4)", () => {
  it("names a linked earlier skill with questions for every Grade 6 skill that has one", () => {
    for (const s of diagnostics.skills.filter((x) => x.code.startsWith("FR6"))) {
      const e = earlierSkillOf(s.code);
      if (s.earlier.length) expect(s.earlier).toContain(e);
      else expect(e).toBeNull();
    }
    expect(earlierSkillOf("FR6-ADDSUB")).toBe("FR5-ADDSUB");
  });

  it("chooses earlier-check questions from the earlier skill", () => {
    const asked: { form: string; key: string }[] = [];
    for (let n = 0; n < 12; n++) {
      const q = grade6Fractions.choose({
        code: "ADDS_TOPS_AND_BOTTOMS",
        skill: "FR6-ADDSUB",
        stepBackSkill: "FR5-ADDSUB",
        request: { kind: "new", purpose: "earlier-check" },
        asked,
        seed: n,
        language: "en",
      });
      expect(q.skill).toBe("FR5-ADDSUB");
      asked.push(q);
    }
  });
});

describe("the transfer check uses unfamiliar but curriculum-appropriate questions (decision 270)", () => {
  it("comes in a form the journey has not used, whenever the skill has one", () => {
    let fresh = 0;
    for (const code of OPEN_MIXUPS) {
      const skill = mixUpKinds(code).kinds[0].skill;
      if (!skill.startsWith("FR6")) continue;
      const t = transferKinds(skill, code);
      // No tagged transfer kind left for this journey: no transfer check ("not available yet").
      if (!t.kinds.length) continue;
      // Every kind is the skill's own or the journey's, and never a retired (non-Grade 6) one.
      for (const k of t.kinds) expect(k.form in LEFT_OUT, k.form).toBe(false);
      // A journey that has used all of its check kinds already.
      const asked = mixUpKinds(code).kinds.map((k, i) => ({ form: k.form, key: `seen-${i}` }));
      const used = new Set(asked.map((a) => a.form));
      const q = grade6Fractions.choose({
        code,
        skill,
        request: { kind: "new", purpose: "transfer" },
        asked,
        seed: 3,
        language: "en",
      });
      if (t.kinds.some((k) => !used.has(k.form))) {
        fresh++;
        expect(used.has(q.form), `${code} ${q.form}`).toBe(false);
      }
    }
    expect(fresh).toBeGreaterThan(0);
  });

  it("uses only questions TAGGED as a different application, which the journey never teaches or checks with", () => {
    for (const skill of G6) {
      const tags = new Set((TRANSFER_TAGS[skill] ?? []).map((t) => t.form));
      for (const t of TRANSFER_TAGS[skill] ?? []) expect(t.note.length, t.form).toBeGreaterThan(20);
      // Skill-gap journeys: no tagged kind is ever a teaching or check question.
      const g = gapKinds(skill);
      for (const k of [...g.kinds, ...g.application]) expect(tags.has(k.form), k.form).toBe(false);
      for (const k of transferKinds(skill, null).kinds) expect(tags.has(k.form), k.form).toBe(true);
      if (!transferKinds(skill, null).kinds.length) continue;
      const q = grade6Fractions.choose({
        code: null,
        skill,
        request: { kind: "new", purpose: "transfer" },
        asked: [],
        seed: 7,
        language: "en",
      });
      expect(tags.has(q.form), skill).toBe(true);
    }
    // Mix-up journeys: a tagged kind the journey itself uses is not transfer.
    for (const code of OPEN_MIXUPS) {
      const skill = mixUpKinds(code).kinds[0].skill;
      const used = new Set(
        [...mixUpKinds(code).kinds, ...mixUpKinds(code).application].map((k) => k.form),
      );
      for (const k of transferKinds(skill, code).kinds)
        expect(used.has(k.form), `${code} ${k.form}`).toBe(false);
    }
    // A skill with no tagged questions has no transfer check yet ("not available yet").
    expect(TRANSFER_TAGS["FR6-PERCENT"]).toBeUndefined();
    expect(transferKinds("FR6-PERCENT", "PERCENT_FROM_DIGITS").kinds).toEqual([]);
  });

  it("never tags a form whose mathematics a taught form already covers (review, 22 Dec 2026)", () => {
    // add-story already asks subtraction stories, so a subtraction story is not transfer.
    const forms = (TRANSFER_TAGS["FR6-ADDSUB"] ?? []).map((t) => t.form);
    expect(forms).not.toContain("difference-story");
    for (const skill of Object.keys(TRANSFER_TAGS))
      for (const t of TRANSFER_TAGS[skill]!)
        expect(
          gapKinds(skill).kinds.some((k) => k.form === t.form),
          `${skill} ${t.form}`,
        ).toBe(false);
  });

  it("asks transfer questions through their own purpose, never twice", () => {
    for (const skill of OPEN_GAPS) {
      const asked: { form: string; key: string }[] = [];
      for (let n = 0; n < 3; n++) {
        const q = grade6Fractions.choose({
          code: null,
          skill,
          request: { kind: "new", purpose: "transfer" satisfies Purpose },
          asked,
          seed: 50 + n,
          language: "en",
        });
        expect(asked.some((a) => a.key === q.key)).toBe(false);
        asked.push(q);
      }
    }
  });
});

/** The pictures (representations) a lesson uses, e.g. fraction strips, dots, a pie. */
const pictures = (steps: { visual?: { kind?: string } }[]) =>
  [...new Set(steps.flatMap((x) => (x.visual?.kind ? [x.visual.kind] : [])))].sort().join(",");

/**
 * TEACHER-REVIEW LINE (decision 269, "a genuinely different second method"): in these skills
 * explanation 2 uses the SAME pictures as explanation 1; only the explanation (the text: the
 * strategy) differs. Where a journey's explanation A is a teaching scene it differs in medium
 * too, but where A is explanation 1 the second method may not be different enough. Listed
 * exactly, so the test fails when a lesson changes; new pictures need reviewed content.
 */
const SAME_PICTURES = [
  "FR5-ADDSUB",
  "FR5-EQUIV",
  "FR5-OF",
  "FR6-ADDSUB",
  "FR6-COMPARE",
  "FR6-PERCENT",
];

describe("B is never A again (content test for the one reteaching policy)", () => {
  it("every skill a journey or step back can teach has two different explanations", () => {
    const skills = new Set([
      ...G6,
      ...G6.flatMap((s) => diagnostics.skills.find((x) => x.code === s)!.earlier),
    ]);
    const same = new Set<string>();
    for (const skill of skills)
      for (const language of ["en", "af"]) {
        const one = diagnostics.lessons.find(
          (l) => l.skill === skill && l.language === language && l.explanation === 1,
        );
        const two = diagnostics.lessons.find(
          (l) => l.skill === skill && l.language === language && l.explanation === 2,
        );
        expect(one, `${skill} ${language} 1`).toBeDefined();
        expect(two, `${skill} ${language} 2`).toBeDefined();
        // The explanation itself (the strategy, in words) is never the same.
        const texts = (l: typeof one) => l!.steps.map((x) => x.text).join("|");
        expect(texts(two), `${skill} ${language}`).not.toBe(texts(one));
        // The representation: different pictures, except the reviewed list above.
        if (pictures(two!.steps) === pictures(one!.steps)) same.add(skill);
      }
    expect([...same].sort()).toEqual(SAME_PICTURES);
  });

  it("a skill-gap journey's first lesson is a general scene, never a mix-up's", () => {
    // Pure: the scene rule itself, with no app configuration (sceneFor adds only the switches).
    let general = 0;
    for (const skill of G6) {
      const scene = allScenes().find((l) => sceneFits(l, skill, null));
      if (scene) {
        general++;
        expect(scene.mixUps, skill).toEqual([]);
      }
      for (const l of allScenes().filter((x) => x.mixUps.length > 0))
        expect(sceneFits(l, skill, null)).toBe(false);
    }
    expect(general).toBeGreaterThan(0);
  });
});
