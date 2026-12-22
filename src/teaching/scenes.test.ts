/**
 * Server delivery of the teaching scenes (founder, 19 December 2026). The phone gets one frame
 * at a time, in the approved renderer's format, with no route, answer or later frame in it; it
 * cannot skip ahead; and nothing is delivered where draft content is not allowed.
 */
import { createRequire } from "node:module";
import { afterEach, describe, expect, it } from "vitest";
import { resetConfigForTests } from "@/lib/config";
import { ENGINE_RULES } from "@/learning/engine/rules";
import {
  CLOSING,
  allScenes,
  anotherSceneFor,
  currentFrame,
  moveScene,
  sceneFor,
  scenesAvailable,
  startScene,
  type SceneState,
} from "./scenes";

const require = createRequire(import.meta.url);
// The approved renderer's validator (review/teaching): what the phone will draw.
const { screenFor } = require("../../review/teaching/envelope.cjs") as {
  screenFor: (f: unknown) => string | null;
};

function withEnv(vars: Record<string, string>) {
  Object.assign(process.env, vars);
  resetConfigForTests();
}
afterEach(() => {
  delete process.env.ALLOW_DRAFT_CONTENT;
  delete process.env.TEACHING_ENGINE;
  resetConfigForTests();
});

/** Walks a scene to its end, always choosing as `pick` says; returns the frames seen. */
function walk(state: SceneState, language: string, pick: "expected" | "other") {
  const seen: string[] = [];
  for (let i = 0; i < 80 && !state.done; i++) {
    const frame = currentFrame(state, language)!;
    expect(frame).not.toBeNull();
    expect(screenFor(frame), `${state.lessonId}/${state.frameId}`).not.toBeNull();
    const text = JSON.stringify(frame);
    expect(text).not.toMatch(/"(route|correct|correctOptionId|onCorrect|onOther|answer|frames)":/);
    seen.push(state.frameId);
    const action = frame.action as { kind: string; choices?: { id: string }[] };
    const lesson = allScenes().find((l) => l.lessonId === state.lessonId)!;
    const route = lesson.frames[state.frameId].route;
    let choice: string | null = null;
    if (action.kind === "choose") {
      const right = route.kind === "choice" ? route.correct : "";
      const ids = action.choices!.map((c) => c.id);
      choice = pick === "expected" ? right : (ids.find((x) => x !== right) ?? right);
    }
    const r = moveScene(state, state.frameId, choice);
    expect(r.ok).toBe(true);
    if (r.ok) state = r.state;
  }
  expect(state.done).toBe(true);
  return seen;
}

describe("teaching scenes delivered by the server", () => {
  it("every authored frame of all eleven scenes reaches the phone in the approved format, without routes or answers, in English and Afrikaans", () => {
    withEnv({ ALLOW_DRAFT_CONTENT: "true", TEACHING_ENGINE: "true" });
    expect(allScenes()).toHaveLength(11);
    for (const lesson of allScenes()) {
      for (const language of ["en", "af"]) {
        const covered = new Set([
          ...walk(startScene(lesson, "lesson"), language, "expected"),
          ...walk(startScene(lesson, "lesson"), language, "other"),
        ]);
        expect(covered.size, lesson.lessonId).toBe(Object.keys(lesson.frames).length);
      }
    }
  });

  it("the phone cannot skip ahead, invent a choice or replay a frame twice", () => {
    withEnv({ ALLOW_DRAFT_CONTENT: "true", TEACHING_ENGINE: "true" });
    const lesson = sceneFor("FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS")!;
    expect(lesson.difficultyId).toBe("FR-005");
    const s0 = startScene(lesson, "lesson");
    const later = Object.keys(lesson.frames).at(-1)!;
    expect(moveScene(s0, later, null)).toEqual({ ok: false, reason: "not_current" });
    const choose = Object.entries(lesson.frames).find(([, f]) => f.route.kind === "choice")!;
    const atChoice = { ...s0, frameId: choose[0] };
    expect(moveScene(atChoice, choose[0], "option-99")).toEqual({
      ok: false,
      reason: "bad_choice",
    });
    expect(moveScene(atChoice, choose[0], null)).toEqual({ ok: false, reason: "bad_choice" });
    const first = moveScene(s0, s0.frameId, null);
    expect(first.ok && !first.replayed).toBe(true);
    if (!first.ok) return;
    const again = moveScene(first.state, s0.frameId, null);
    expect(again).toEqual({ ok: true, state: first.state, replayed: true });
  });

  it("chooses the scene of the child's own mix-up, and another way that is not yet shown", () => {
    withEnv({ ALLOW_DRAFT_CONTENT: "true", TEACHING_ENGINE: "true" });
    expect(sceneFor("FR6-ADDSUB", "NO_COMMON_DENOMINATOR")?.difficultyId).toBe("FR-006");
    expect(sceneFor("FR6-COMPARE", "WHOLE_NUMBER_THINKING")?.difficultyId).toBe("FR-003");
    expect(sceneFor("FR6-COMPARE", "NOT_A_CODE")).toBeNull();
    // General pictures (the number line) first, then the other mix-ups' scenes.
    expect(anotherSceneFor("FR6-COMPARE", "WHOLE_NUMBER_THINKING", ["FR-003"])?.difficultyId).toBe(
      "FR-009",
    );
    const all = ["FR-003", "FR-009", "FR-001", "FR-002"];
    expect(anotherSceneFor("FR6-COMPARE", "WHOLE_NUMBER_THINKING", all)).toBeNull();
  });

  it("where drafts are not allowed, only approved scenes are delivered (none approved yet)", () => {
    withEnv({ ALLOW_DRAFT_CONTENT: "false", TEACHING_ENGINE: "true" });
    // One application (founder directive, 22 December 2026): scenes run wherever the engine
    // runs; approval status alone decides which ones a child sees.
    expect(scenesAvailable()).toBe(true);
    expect(allScenes().some((l) => l.reviewStatus === "approved")).toBe(false);
    expect(sceneFor("FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS")).toBeNull();
    expect(anotherSceneFor("FR6-COMPARE", "WHOLE_NUMBER_THINKING", [])).toBeNull();
    const state = startScene(allScenes()[0], "lesson");
    expect(currentFrame(state, "en")).toBeNull();
    withEnv({ ALLOW_DRAFT_CONTENT: "true", TEACHING_ENGINE: "false" });
    expect(sceneFor("FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS")).toBeNull();
  });

  it("the server's library is exactly what the approved compiler builds today", async () => {
    const { execFileSync } = await import("node:child_process");
    execFileSync("node", ["scripts/teaching/build-scene-library.cjs", "--check"]);
  });

  it("the closing frame says what really comes next, in the child's language (founder, 20 December 2026)", () => {
    withEnv({ ALLOW_DRAFT_CONTENT: "true", TEACHING_ENGINE: "true" });
    // After a lesson scene the engine asks two questions alone, without help, that day.
    expect(ENGINE_RULES.afterExplain.perDay).toBe(2);
    for (const lesson of allScenes())
      for (const [why, next] of [
        ["lesson", "alone"],
        ["lesson", "later"],
        ["another-way", "example"],
        ["another-way", "hint-on-request"],
        ["another-way", "hint-after-wrong"],
        ["another-way", "none"],
      ] as const)
        for (const language of ["en", "af"] as const) {
          const [closeId] = Object.entries(lesson.frames).find(
            ([, f]) => f.route.kind === "finish",
          )!;
          const state = { ...startScene(lesson, why, next), frameId: closeId };
          const frame = currentFrame(state, language)!;
          expect(screenFor(frame), `${lesson.lessonId} ${next} ${language}`).not.toBeNull();
          const text = JSON.stringify(frame.prompt);
          expect(text).toContain(CLOSING[next][language].text);
          expect(frame.action.label).toBe(CLOSING[next][language].label);
          // None of the library's old closing lines: there is no "leave the lesson" button,
          // and help does come after an "another way" scene.
          expect(text).not.toMatch(/leave|exit|verlaat|independent|onafhanklik|leidrade/i);
        }
    // Only the first lesson promises questions alone; a lesson taught again does not, and only
    // the hint-after-wrong rung promises help after a wrong answer.
    expect(CLOSING.later.en.text).not.toMatch(/question|hint/i);
    for (const next of ["example", "hint-on-request", "none"] as const)
      expect(CLOSING[next].en.text).not.toMatch(/not right yet/i);
    // A scene saved before this change (no `next`) keeps its first, usual closing line.
    const old = allScenes()[0];
    const [oldClose] = Object.entries(old.frames).find(([, f]) => f.route.kind === "finish")!;
    const { next: _drop, ...saved } = { ...startScene(old, "lesson"), frameId: oldClose };
    void _drop;
    expect(JSON.stringify(currentFrame(saved, "en")!.prompt)).toContain(CLOSING.alone.en.text);
    // Other frames are exactly as the library has them.
    const lesson = allScenes()[0];
    const entry = currentFrame(startScene(lesson, "another-way"), "en")!;
    expect(entry).toEqual(lesson.frames[lesson.entryFrame].en);
  });
});
