/**
 * The validator catches what it promises to catch: each rule broken once in a copy of a real
 * journey file (Grade 1 adding to 5) gives that rule's problem, and the file itself gives none.
 */
import { beforeAll, describe, expect, it } from "vitest";
import { readTopicMap, type TopicMap } from "@/curriculum/topic-map";
import { journeyByKey, loadJourney } from "./load";
import type { JourneyFile } from "./schema";
import { checkCurriculum, validateJourney } from "./validate";

const KEY = "grade1-add-subtract-to-5";
const base = () => structuredClone(journeyByKey(KEY).file) as JourneyFile;
const problems = (change: (j: JourneyFile) => void) => {
  const j = base();
  change(j);
  return validateJourney(loadJourney(j)).join("\n");
};

describe("the journey validator", () => {
  it("passes the real file", () => {
    expect(problems(() => {})).toBe("");
  });

  it("A and B must differ in representation, strategy and pictures", () => {
    const p = problems((j) => {
      j.lessons[1] = { ...structuredClone(j.lessons[0]), explanation: 2 };
    });
    expect(p).toMatch(/same representation/);
    expect(p).toMatch(/same strategy/);
    expect(p).toMatch(/same pictures/);
  });

  it("two kinds never ask the same questions (same template and settings)", () => {
    const p = problems((j) => {
      const f = j.forms.find((x) => x.template)!;
      j.forms.push({ ...structuredClone(f), id: `${f.id}-twin` });
    });
    expect(p).toMatch(/asks the same questions as/);
  });

  it("every screen needs its own Afrikaans", () => {
    expect(problems((j) => void (j.lessons[0].screens[0].af = j.lessons[0].screens[0].en))).toMatch(
      /no Afrikaans/,
    );
  });

  it("Grade 1-3 sentences are short and every screen has a picture", () => {
    expect(
      problems(
        (j) => void (j.lessons[0].screens[0].en = "Here are three red apples on the big table."),
      ),
    ).toMatch(/sentence over 8 words/);
    expect(problems((j) => void delete j.lessons[0].screens[0].picture)).toMatch(/no picture/);
  });

  it("numbers stay in the sourced range and the grade's ceiling", () => {
    expect(problems((j) => void (j.lessons[0].screens[0].en = "Here are 7 apples."))).toMatch(
      /7 is past 5/,
    );
    expect(problems((j) => void (j.skills[0].range.max = 3))).toMatch(/past the range 3/);
    expect(problems((j) => void (j.skills[0].range.max = 500))).toMatch(/past the Grade 1 ceiling/);
  });

  it("lesson sums are worked out by code, and listed so they are never asked", () => {
    expect(problems((j) => void (j.lessons[0].screens[4].en = "So 3 + 2 = 6."))).toMatch(
      /3 \+ 2 = 6 is wrong/,
    );
    expect(problems((j) => void (j.lessonExamples = j.lessonExamples.slice(1)))).toMatch(
      /lesson sum 3 \+ 2 missing from lessonExamples/,
    );
  });

  it("every skill needs a typed question kind", () => {
    const p = problems((j) => {
      j.forms = j.forms.filter((f) => f.skill !== "CNT1-TO10" || f.id === "j-g1-compare5");
    });
    expect(p).toMatch(/CNT1-TO10: no typed \(numeric\) question kind/);
  });

  it("a transfer kind must be a different kind of question from the checks", () => {
    const p = problems((j) => {
      j.skills[0].transfer = [{ form: "j-g1-sub5", note: "a made-up tag for this test only" }];
    });
    expect(p).toMatch(/uses the same question kind as its checks/);
  });

  it("a kind's objective must be its skill's, and a file can never be approved", () => {
    expect(problems((j) => void (j.forms[0].objectiveCode = "G1-T1-03-01"))).toMatch(
      /not one of ADD1-TO5's/,
    );
    const j = base() as unknown as { status: string };
    j.status = "approved";
    expect(() => loadJourney(j)).toThrow(/status/);
  });

  describe("curriculum", () => {
    let map: TopicMap;
    beforeAll(async () => {
      map = await readTopicMap("data/curriculum/grade1_maths_2023-24_atp_topic_map.xlsx");
    });
    it("page and words must be the topic map's", () => {
      const j = base();
      j.skills[0].source.page = 9;
      j.skills[0].source.quote = "Addition up to 5";
      const p = checkCurriculum(loadJourney(j), [map]).join("\n");
      expect(p).toMatch(/page 9, but the topic map says 2/);
      expect(p).toMatch(/quote is not the objective's words/);
      expect(checkCurriculum(journeyByKey(KEY), [map])).toEqual([]);
    });
    it("a skill from another grade's ATP cites that grade's document (review C3)", async () => {
      const maps = await Promise.all(
        ["grade2_maths_2023-24", "grade3_maths_2023-24"].map((f) =>
          readTopicMap(`data/curriculum/${f}_atp_topic_map.xlsx`),
        ),
      );
      const g3 = journeyByKey("grade3-multiply-2-3-4-5");
      expect(checkCurriculum(g3, maps)).toEqual([]);
      const j = structuredClone(g3.file) as JourneyFile;
      delete j.skills[1].source.document;
      expect(checkCurriculum(loadJourney(j), maps).join("\n")).toMatch(
        /REP3-ADD: quote is in "2023\/24 Annual Teaching Plans: Mathematics: Grade 2"/,
      );
    });
  });
});
