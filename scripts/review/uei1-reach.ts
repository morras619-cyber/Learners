/**
 * UEI1: what the app really reaches, found by playing it (#6, review of 1 January 2027).
 *
 * A link in the data only says that something was planned. Here made-up children go through the app's
 * own functions, with a fixed clock and fixed draws, in English and in Afrikaans, and the register
 * writes down what happened. What did not happen is "not seen", never "works".
 *
 *  - ordinary practice: a round is opened in every topic, and its own question list is read;
 *  - check-ups: for every target skill one child who keeps getting that skill wrong, and learns it at
 *    last, and one child for each mix-up a question of that skill can show.
 *
 * Local database only. The children it makes are removed again.
 */
import type { Db } from "@/db/client";
import { withoutHeld } from "@/curriculum/held-content";
import { startOpenStep } from "@/diagnosis/held-steps";
import { completeLesson, lessonFor, startCheckup, type Learner } from "@/diagnosis/checkup";
import { day, loopKit, type Answer, type KitItem } from "@/diagnosis/loop-test-kit";
import { topicDiagnosis } from "@/diagnosis/report";
import { isPuzzle, questionsForTopics, startPractice } from "@/practice/session";
import { seededRng } from "@/practice/numbers";

const DRAFTS = { allowDraftContent: true };
export const LANGUAGES = ["en", "af"] as const;
type Language = (typeof LANGUAGES)[number];
/** What was seen for one skill in one language. */
export type SkillSeen = {
  gap: boolean;
  lesson1: string;
  lesson2: string;
  alone: boolean;
  later: string;
  reasons: Set<string>;
};
export type Reach = {
  /** Objectives an ordinary round can ask, per language of the child. */
  practice: Map<string, Set<Language>>;
  /** Objectives a check-up, its practice or its later check really asked. */
  checkup: Map<string, Set<Language>>;
  /** Objectives with a question whose wrong answer led to a likely reason. */
  reasonBy: Map<string, Map<Language, Set<string>>>;
  skills: Map<string, Map<Language, SkillSeen>>;
};

const add = <K, V>(m: Map<K, Set<V>>, k: K, v: V) => {
  if (!m.has(k)) m.set(k, new Set());
  m.get(k)!.add(v);
};

export async function playReach(raw: Db): Promise<Reach> {
  const db = withoutHeld(raw);
  const out: Reach = {
    practice: new Map(),
    checkup: new Map(),
    reasonBy: new Map(),
    skills: new Map(),
  };
  const made: string[] = [];
  const child = async (grade: number, language: Language, home: Language, artForms: string[]) => {
    const c = await raw.learnerProfile.create({
      data: {
        nickname: "Made-up",
        gradeNumber: grade,
        avatarKey: "lion",
        pinHash: "none",
        language,
        homeLanguage: home,
        artForms,
      },
    });
    made.push(c.id);
    return c;
  };

  try {
    const topics = await raw.topic.findMany({
      include: {
        subject: true,
        grade: true,
        diagnosticSkills: { where: { kind: "target" }, select: { id: true, code: true } },
      },
      orderBy: [{ code: "asc" }],
    });
    // Ordinary practice. Each child takes one Home Language; an arts child takes that form.
    for (const language of LANGUAGES) {
      const who = new Map<string, Learner>();
      for (const t of topics) {
        const s = t.subject.code;
        const home: Language = /^(AFRHL|ENGFAL)$/.test(s)
          ? "af"
          : /^(ENGHL|AFRFAL)$/.test(s)
            ? "en"
            : language;
        // A Grade 7 child takes two art forms.
        const arts = ["CADANCE", "CADRAMA"].includes(s)
          ? ["CADANCE", "CADRAMA"]
          : s.startsWith("CA")
            ? ["CAMUSIC", "CAVISUAL"]
            : [];
        const key = `${t.grade.number} ${home} ${arts}`;
        if (!who.has(key)) who.set(key, await child(t.grade.number, language, home, arts));
        const learner = who.get(key)!;
        const asked = (await questionsForTopics(db, learner, [t.id], true)).filter(
          (q) => !isPuzzle(q),
        );
        if (asked.length === 0) continue;
        if (
          !(await startPractice(db, learner, t.id, { ...DRAFTS, now: day(0), rng: seededRng(7) }))
        )
          continue;
        for (const q of asked) add(out.practice, q.objectiveId, language);
      }
    }

    const kit = loopKit(db, DRAFTS);
    for (const t of topics.filter((x) => x.diagnosticSkills.length))
      for (const language of LANGUAGES)
        for (const skill of t.diagnosticSkills) {
          const note = async (sessionId: string) => {
            for (const i of (await kit.items(sessionId)) as (KitItem & { objectiveId: string })[])
              add(out.checkup, i.objectiveId, language);
          };
          const codes = new Set<string>();
          const seen: SkillSeen = {
            gap: false,
            lesson1: "none",
            lesson2: "none",
            alone: false,
            later: "not seen",
            reasons: new Set(),
          };
          // 1. A child who keeps getting this skill wrong, and learns it in the third round at latest.
          const c = await child(t.grade.number, language, language, []);
          const weak: Answer = (it) => (it.skillId === skill.id ? "wrong" : "right");
          for (const n of [0, 2, 4]) {
            const r = await startCheckup(db, c, t.id, kit.at(day(n)));
            if (!r.ok) break;
            for (const i of await kit.items(r.sessionId))
              if (i.skillId === skill.id) Object.values(i.q.wrong).forEach((x) => codes.add(x));
            await kit.play(c.id, r.sessionId, weak, day(n));
            await note(r.sessionId);
          }
          const now = async (when: Date) =>
            (await topicDiagnosis(db, c, t.id, kit.at(when)))?.skills.find(
              (s) => s.id === skill.id,
            );
          seen.gap = (await now(day(5)))?.evidence.state === "needs_help";
          let learnt: number | null = null;
          for (let n = 5; n < 30 && learnt === null; n++) {
            for (let step = 0; step < 4; step++) {
              const when = day(n, 10 * (step + 1));
              const d = await topicDiagnosis(db, c, t.id, kit.at(when));
              const plan = d?.plans.find((p) => p.skillId === skill.id);
              const next = plan?.steps.find((s) => s.status === "next");
              if (!plan || !next) break;
              const r = await startOpenStep(db, c, t.id, skill.id, next.kind, kit.at(when));
              if (!r.ok) break;
              if (r.kind === "lesson") {
                const l = (await lessonFor(db, c, skill.id, true, r.explanation))!;
                const how = l.english ? "in English only" : "shown";
                if (l.explanation === 1) seen.lesson1 = how;
                else seen.lesson2 = how;
                await completeLesson(db, c, skill.id, {
                  ...kit.at(when),
                  explanation: l.explanation as 1 | 2,
                });
              } else {
                // A held lesson gives way to the step after it, so the opened session says its own kind.
                const { kind } = await db.practiceSession.findUniqueOrThrow({
                  where: { id: r.sessionId },
                });
                // The first "show what you learnt" goes wrong, so that the other way is asked for.
                const first = kind === "retest" && plan.explanation === 1;
                await kit.play(c.id, r.sessionId, () => (first ? "wrong" : "right"), when);
                await note(r.sessionId);
                if (kind === "retest" && !first) {
                  seen.alone = true;
                  learnt = n;
                }
              }
            }
          }
          // A week later and twice more: is the later check asked, and does its answer count?
          for (const more of learnt === null ? [] : [8, 11, 22]) {
            if (seen.later === "counted") break;
            const r = await startCheckup(db, c, t.id, kit.at(day(learnt! + more)));
            if (!r.ok) continue;
            await kit.play(c.id, r.sessionId, () => "right", day(learnt! + more));
            await note(r.sessionId);
            const asked = (await kit.items(r.sessionId)).some(
              (i) => i.laterRecheck && i.skillId === skill.id,
            );
            if ((await now(day(learnt! + more, 60)))?.laterRecheck?.outcome) seen.later = "counted";
            else if (asked) seen.later = "asked, but not counted";
          }
          // 2. One child for each mix-up a question of this skill could show.
          for (const code of [...codes].sort()) {
            const m = await child(t.grade.number, language, language, []);
            const how: Answer = (it) =>
              Object.values(it.q.wrong).includes(code) ? { misconception: code } : "right";
            const by = new Set<string>();
            for (const n of [0, 2, 4, 6]) {
              const r = await startCheckup(db, m, t.id, kit.at(day(n)));
              if (!r.ok) break;
              await kit.play(m.id, r.sessionId, how, day(n));
              await note(r.sessionId);
            }
            const d = await topicDiagnosis(db, m, t.id, kit.at(day(7)));
            const f = d?.findings.find(
              (x) => x.code === code && x.status === "likely" && x.skills.includes(skill.code),
            );
            if (!f) continue;
            seen.reasons.add(code);
            for (const a of await raw.attempt.findMany({
              where: { learnerProfileId: m.id, skillId: skill.id, misconceptionCode: code },
              select: { objectiveId: true },
            }))
              by.add(a.objectiveId);
            for (const o of by) {
              if (!out.reasonBy.has(o)) out.reasonBy.set(o, new Map());
              add(out.reasonBy.get(o)!, language, code);
            }
          }
          if (!out.skills.has(skill.code)) out.skills.set(skill.code, new Map());
          out.skills.get(skill.code)!.set(language, seen);
        }
  } finally {
    await raw.learnerProfile.deleteMany({ where: { id: { in: made } } });
  }
  return out;
}
