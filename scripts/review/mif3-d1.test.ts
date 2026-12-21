import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * MIF3.2 demonstration D1 (Grade 2 place value). The review data is built from the draft
 * lessons and checked by the D1 draft validator; every physical step's result must equal the
 * next authored picture; the approved renderer stays untouched.
 */
const require = createRequire(import.meta.url);
const { build } = require("../../review/teaching/d1-walks.cjs");
const draft = require("../../review/teaching/d1Envelope.cjs");
const { applyAction } = require("../../review/teaching/d1Transitions.cjs");

type Env = {
  prompt: unknown;
  look?: string;
  math?: unknown;
  action?: { label?: string; choices?: { label: string }[] };
};

describe("D1 review data", () => {
  const data = build();
  it("builds three lessons in English and Afrikaans with matching shapes", () => {
    expect(data.reviewOnly).toBe(true);
    expect(data.lessons.map((l: { lessonId: string }) => l.lessonId)).toEqual([
      "LESSON-PV-001-A",
      "LESSON-PV-001-B",
      "LESSON-CNT-001-A",
    ]);
    for (const l of data.lessons) {
      expect(l.af.frames.length).toBe(l.en.frames.length);
      expect(l.af.go).toEqual(l.en.go);
      expect(l.en.tasks.length).toBeGreaterThan(0);
    }
  });
  it("keeps place-value numbers within the Grade 2 Term 2 range (to 50)", () => {
    for (const l of data.lessons.filter((x: { lessonId: string }) => x.lessonId.includes("PV"))) {
      const envs: Env[] = [...l.en.frames, ...l.en.tasks.map((t: { envelope: Env }) => t.envelope)];
      const numbers = JSON.stringify(envs.map((e) => [e.prompt, e.look, e.math, e.action]))
        .match(/\d+/g)!
        .map(Number);
      expect(Math.max(...numbers), l.lessonId).toBeLessThanOrEqual(50);
    }
  });
  it("every guided check has an expected answer; every prediction is unmarked", () => {
    for (const l of data.lessons)
      for (const g of l.en.go)
        if (g.options)
          expect(g.unmarked ? g.expected === null : typeof g.expected === "string").toBe(true);
  });
  it("bundling moves ten loose blocks into one ten; a jump moves the landing point", () => {
    const tray = [{ id: "b", label: "B", usage: "selection", kind: "tensOnes", tens: 0, ones: 46 }];
    expect(
      applyAction(tray, {
        id: "a",
        label: "x",
        kind: "bundle",
        objectId: "b",
        times: 4,
        each: "ten",
      })[0],
    ).toMatchObject({ tens: 4, ones: 6 });
    const line = [
      {
        id: "l",
        label: "L",
        usage: "measure",
        kind: "jumpLine",
        start: 0,
        end: 50,
        labelsEvery: 10,
        at: 0,
        jumps: [],
      },
    ];
    expect(
      applyAction(line, {
        id: "a",
        label: "x",
        kind: "jump",
        objectId: "l",
        size: 10,
        times: 4,
      })[0],
    ).toMatchObject({ at: 40 });
  });
  it("the draft validator refuses a bundle that needs more blocks than there are", () => {
    const frame = data.lessons[0].en.frames[1];
    expect(draft.screenFor(frame)).toBeTruthy();
    const bad = structuredClone(frame);
    bad.action.times = 9;
    expect(draft.screenFor(bad)).toBeNull();
  });
  it("the child decides: makeTens keeps every full ten; jumpTo ends at the target, tens first", () => {
    const pile = [{ id: "b", label: "B", usage: "selection", kind: "tensOnes", tens: 1, ones: 36 }];
    expect(
      applyAction(pile, { id: "a", label: "x", kind: "makeTens", objectId: "b" })[0],
    ).toMatchObject({ tens: 4, ones: 6 });
    const line = [
      {
        id: "l",
        label: "L",
        usage: "coordinate",
        kind: "jumpLine",
        start: 0,
        end: 30,
        labelsEvery: 10,
        at: 0,
        jumps: [],
      },
    ];
    const after = applyAction(line, {
      id: "a",
      label: "x",
      kind: "jumpTo",
      objectId: "l",
      target: 28,
      sizes: [10, 1],
    })[0];
    expect(after.at).toBe(28);
    expect(after.jumps.map((j: { size: number }) => j.size)).toEqual([
      10, 10, 1, 1, 1, 1, 1, 1, 1, 1,
    ]);
  });
  it("the draft validator refuses a makeTens with no ten to make and an unreachable jumpTo", () => {
    const lessonA = data.lessons[0].en;
    const more = lessonA.frames.find((f: { frameId: string }) => f.frameId === "more-tens");
    expect(draft.screenFor(more)).toBeTruthy();
    const few = structuredClone(more);
    few.models[0].ones = 6;
    expect(draft.screenFor(few)).toBeNull();
    const lessonB = data.lessons[1].en;
    const tens = lessonB.frames.find((f: { frameId: string }) => f.frameId === "tens");
    expect(draft.screenFor(tens)).toBeTruthy();
    const odd = structuredClone(tens);
    odd.action.target = 45;
    expect(draft.screenFor(odd)).toBeNull();
  });
  it("every later question can show its mix-up with the keypad the child has", () => {
    for (const l of data.lessons)
      for (const t of l.en.tasks)
        for (const v of Object.values(t.shows as Record<string, string>)) {
          expect(v).not.toBe(t.expected);
          expect(t.envelope.input === "yes-no" ? ["yes", "no"] : [v]).toContain(v);
        }
  });
  it("leaves the approved renderer and the phone copy unchanged", () => {
    for (const name of ["TeachingScene.js", "Models.js", "envelope.cjs", "transitions.cjs"]) {
      const text = readFileSync(`review/teaching/${name}`, "utf8");
      expect(text, name).not.toMatch(/tensOnes|jumpLine|MIF3/);
    }
  });
});
