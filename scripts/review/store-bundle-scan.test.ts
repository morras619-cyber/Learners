// A-SAF-1 (CAR1 CUR-11, open question 307(a)): the store-bundle scan finds held lessons, held and
// superseded questions and answer keys, and the phone's own data files are clean. The real exported
// bundle is scanned in .github/workflows/candidate-mobile-verification.yml.
import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { buildRules, scanBundle } = require("./store-bundle-scan.cjs") as {
  buildRules: () => {
    heldSteps: { lesson: string; text: string }[];
    heldQuestions: string[];
    superseded: string[];
    bankIds: string[];
    missingLessons: string[];
  };
  scanBundle: (text: string, rules: ReturnType<typeof buildRules>) => string[];
};

const rules = buildRules();
const { DEV_ONLY: devOnly } = require("./store-bundle-scan.cjs") as { DEV_ONLY: string[] };
// A stand-in for the store bundle: the phone's files as text, without the development-only files
// a store build leaves out (A-SAF-2; the source-map check proves they are absent).
const mobileText = readdirSync("mobile")
  .filter((f) => /\.(js|cjs|json)$/.test(f) && !/^(package|package-lock|app|eas)\.json$/.test(f))
  .filter((f) => !devOnly.includes(f) && !/PreviewFixtures\.json$/.test(f))
  .map((f) => readFileSync(join("mobile", f), "utf8"))
  .join("\n");

describe("store bundle scan", () => {
  it("reads its rules from the hold list and the banks", () => {
    expect(rules.missingLessons).toEqual([]);
    expect(rules.heldSteps.some((s) => s.lesson === "FR6-EQUIV/2 en")).toBe(true);
    expect(rules.heldSteps.some((s) => s.lesson === "FR6-EQUIV/2 af")).toBe(true);
    expect(rules.superseded.length).toBeGreaterThan(0);
    expect(rules.bankIds.length).toBeGreaterThan(1000);
  });

  it("the phone's own source and data files are clean", () => {
    expect(scanBundle(mobileText, rules)).toEqual([]);
  });

  // Sabotage: plant each kind of leak into the clean text, the way Metro would write it.
  it("finds a held lesson step, raw or as the minifier escapes it", () => {
    const step = rules.heldSteps.find((s) => s.lesson === "FR6-EQUIV/2 af")!;
    expect(scanBundle(mobileText + `text:"${step.text}"`, rules)[0]).toMatch(/held lesson/);
    // Review finding 1: Metro writes non-ASCII as \xNN / \uNNNN and escapes quotes.
    const escape = (t: string) =>
      t
        .replace(/'/g, "\\'")
        .replace(/[^\x00-\x7e]/g, (c) =>
          c.charCodeAt(0) < 256
            ? "\\x" + c.charCodeAt(0).toString(16).padStart(2, "0")
            : "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"),
        );
    const nonAscii = rules.heldSteps.filter((s) => /[^\x00-\x7e]/.test(s.text));
    expect(nonAscii.some((s) => s.text.includes("\u00d7"))).toBe(true);
    expect(nonAscii.some((s) => s.text.includes("\u2212"))).toBe(true);
    for (const s of nonAscii) {
      const written = escape(s.text);
      expect(written).not.toBe(s.text);
      expect(scanBundle(`text:'${written}'`, rules), s.lesson).toContain(
        `held lesson ${s.lesson}: "${s.text.slice(0, 60)}"`,
      );
    }
  });

  it("every held lesson step can be found once escaped, in both languages", () => {
    const all = rules.heldSteps.map((s) => JSON.stringify(s.text)).join(",");
    const found = scanBundle(
      all.replace(/[^\x00-\x7e]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0")),
      rules,
    );
    expect(found.filter((f) => f.startsWith("held lesson"))).toHaveLength(
      new Set(rules.heldSteps.map((s) => `${s.lesson}: "${s.text.slice(0, 60)}"`)).size,
    );
  });

  it("finds a held question id", () => {
    const withHold = { ...rules, heldQuestions: ["AFRFAL-G7-T1-02-01-Q6"] };
    expect(scanBundle(mobileText, withHold)).toEqual([]);
    expect(scanBundle(mobileText + '{id:"AFRFAL-G7-T1-02-01-Q6"}', withHold)).toEqual([
      "held question AFRFAL-G7-T1-02-01-Q6",
    ]);
  });

  it("finds a superseded id but not its replacement (Q2 is not Q2v2)", () => {
    const old = rules.superseded[0];
    expect(scanBundle(`{id:"${old}v2",format:"choose_one"}`, rules)).toEqual([]);
    expect(scanBundle(`{id:"${old}",format:"choose_one"}`, rules)).toContain(
      `superseded question ${old}`,
    );
  });

  it("finds a real answer key next to a bank question, and allows id, format and prompt", () => {
    const id = rules.bankIds.find((x) => x.startsWith("ENGHL-G6-"))!;
    const safe = `{id:"${id}",format:"choose_one",prompt:"What is this article mostly about?"}`;
    expect(scanBundle(safe, rules)).toEqual([]);
    for (const field of [
      "answer",
      "mixUps",
      "accept",
      "points",
      "pointsEn",
      "model",
      "marks",
      "why",
    ])
      expect(scanBundle(safe.replace("}", `,${field}:"a"}`), rules)).toEqual([
        `answer key next to bank question ${id} (${field})`,
      ]);
    expect(scanBundle(safe.replace("}", ',"answer":"a"}'), rules)).toHaveLength(1);
    // A key written before the id, in the same object, is found too.
    expect(scanBundle(`{answer:"a",id:"${id}",prompt:"x"}`, rules)).toHaveLength(1);
    // Ordinary words in a prompt are not keys.
    expect(scanBundle(`{id:"${id}",prompt:"Explain why: the model answer is"}`, rules)).toEqual([]);
  });
});

// A-SAF-2 (CAR1 SEC-20, NAV-03): development-only code never reaches a store bundle.
describe("store bundle scan: development-only code", () => {
  const { scanModules, mapModules, DEV_ONLY } = require("./store-bundle-scan.cjs") as {
    scanModules: (m: string[]) => string[];
    mapModules: (map: unknown) => string[];
    DEV_ONLY: string[];
  };

  it("lists the sample learner, its local marking and its answer data", () => {
    for (const f of ["App.js", "QuestionScreen.js", "questionPreview.cjs", "sampleQuestions.cjs"])
      expect(DEV_ONLY).toContain(f);
    expect(DEV_ONLY).toContain("sampleMissions.cjs");
  });

  it("reads Metro's sectioned source map and refuses every development-only module", () => {
    const map = {
      sections: [
        { map: { sources: ["/repo/mobile/index.js", "/repo/mobile/StoreApp.js"] } },
        { map: { sources: ["/repo/mobile/node_modules/react/index.js"] } },
      ],
    };
    expect(mapModules(map)).toEqual(["index.js", "StoreApp.js"]);
    // The form Metro really writes: root-relative paths (review finding 7).
    expect(mapModules({ sections: [{ map: { sources: ["/index.js", "/App.js"] } }] })).toEqual([
      "index.js",
      "App.js",
    ]);
    expect(scanModules(mapModules(map))).toEqual([]);
    for (const f of [...DEV_ONLY, "diaryPreviewFixtures.json"])
      expect(scanModules(["index.js", f])).toEqual([`development-only module ${f}`]);
  });

  it("finds the sample learner's id in bundle text", () => {
    expect(scanBundle('const profileId="demo-learner-1";', rules)).toEqual([
      'development-only text "demo-learner-1"',
    ]);
  });
});
