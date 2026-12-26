/**
 * TRUSTED SERVER DELIVERY OF THE MASTER TEACHING LIBRARY (founder, 19 December 2026).
 *
 * The server alone holds the eleven approved visual teaching scenes (scene-library.json, built
 * from the library's own compiler by scripts/teaching/build-scene-library.cjs). It decides which
 * scene a child sees, keeps the child's place in it, and sends the phone ONE frame at a time:
 * the frame the child is on now, exactly as the approved renderer projection made it. Routes
 * (which choice leads where), answers, the lessons' own independent tasks and every later frame
 * stay here. A choice inside a scene only chooses the next authored frame. It is teaching, never
 * marking and never evidence: independent evidence stays with the app's own check-ups and
 * teaching journeys (src/learning/engine), unchanged.
 *
 * Which scene: the permanent difficulty ID (FR-001 to FR-011) whose library entry covers the
 * journey's skill AND the mix-up the check-up found. Another way: a different scene for the
 * same skill the child has not had in this journey, general pictures (no single mix-up) first.
 *
 * Release: scenes run wherever the teaching engine runs, production included (founder directive,
 * 22 December 2026). A scene is shown by its approval status: approved scenes everywhere, draft
 * scenes only where draft content is allowed. Today every scene is a draft, not teacher-reviewed.
 * Only this file and src/learning/engine/sitting.ts may use the library
 * (scripts/review/mtl-boundary.test.ts).
 */
import { getConfig } from "@/lib/config";
import library from "./scene-library.json";

type Route =
  | { kind: "choice"; correct: string; onCorrect: string; onOther: string }
  | { kind: "next"; to: string }
  | { kind: "finish" };
type Envelope = Record<string, unknown> & {
  frameId: string;
  action: { kind: string; label?: string };
};
type SceneLesson = {
  difficultyId: string;
  lessonId: string;
  revision: string;
  reviewStatus: string;
  skills: string[];
  mixUps: string[];
  entryFrame: string;
  frames: Record<string, { route: Route; en: Envelope; af: Envelope }>;
};

const LESSONS = (library as unknown as { lessons: SceneLesson[] }).lessons;

/** Why a scene is shown: the engine's explanation A, or "another way" (early help). */
export type SceneWhy = "lesson" | "another-way";

/** The child's place in a scene, kept in the sitting's plan on the server. */
export type SceneState = {
  difficultyId: string;
  lessonId: string;
  revision: string;
  why: SceneWhy;
  /** What comes straight after the scene (its closing line says so). */
  next?: SceneNext;
  frameId: string;
  /** The frames done, with the choice made (teaching only: never marked, never evidence). */
  steps: { frameId: string; choiceId: string | null }[];
  done: boolean;
};

/**
 * Scenes are shown wherever the teaching engine runs, production included (founder directive,
 * 22 December 2026). Which scenes is decided by approval status: `released` below shows approved
 * scenes everywhere and draft scenes only where drafts may be.
 */
export function scenesAvailable(): boolean {
  return getConfig().teachingEngine;
}

const released = (l: SceneLesson) => l.reviewStatus === "approved" || getConfig().allowDraftContent;

/** The scene for a skill's mix-up (null if the library has none). */
/**
 * Whether a scene is the one for a skill and mix-up (pure). Founder decision 268: a skill-gap
 * journey (no confirmed mix-up) gets a GENERAL scene, one that targets no single mix-up; never a
 * mix-up's scene chosen for it.
 */
export function sceneFits(
  l: Pick<SceneLesson, "skills" | "mixUps">,
  skillCode: string,
  mixUp: string | null,
): boolean {
  return (
    l.skills.includes(skillCode) &&
    (mixUp === null ? l.mixUps.length === 0 : l.mixUps.includes(mixUp))
  );
}

export function sceneFor(skillCode: string, mixUp: string | null): SceneLesson | null {
  if (!scenesAvailable()) return null;
  return LESSONS.find((l) => released(l) && sceneFits(l, skillCode, mixUp)) ?? null;
}

/**
 * Another way to teach the same skill: a scene not yet shown in this journey. Scenes that teach
 * the idea in general (no single mix-up) first, then the other mix-ups' scenes, in ID order.
 */
export function anotherSceneFor(
  skillCode: string,
  mixUp: string | null,
  shown: readonly string[],
): SceneLesson | null {
  if (!scenesAvailable()) return null;
  const options = LESSONS.filter(
    (l) =>
      released(l) &&
      l.skills.includes(skillCode) &&
      (mixUp === null || !l.mixUps.includes(mixUp)) &&
      !shown.includes(l.difficultyId),
  );
  options.sort(
    (a, b) =>
      Number(a.mixUps.length > 0) - Number(b.mixUps.length > 0) ||
      a.difficultyId.localeCompare(b.difficultyId),
  );
  return options[0] ?? null;
}

export function startScene(lesson: SceneLesson, why: SceneWhy, next?: SceneNext): SceneState {
  return {
    difficultyId: lesson.difficultyId,
    lessonId: lesson.lessonId,
    revision: lesson.revision,
    why,
    next: next ?? (why === "lesson" ? "alone" : "hint-after-wrong"),
    frameId: lesson.entryFrame,
    steps: [],
    done: false,
  };
}

const lessonOf = (state: SceneState) =>
  LESSONS.find((l) => l.lessonId === state.lessonId && l.revision === state.revision) ?? null;

/** Keys that must never reach the phone (the same list the renderer's validator refuses). */
const PRIVATE = new Set([
  "route",
  "routes",
  "correct",
  "correctOptionId",
  "onCorrect",
  "onOther",
  "answer",
  "answers",
  "acceptance",
  "response",
  "facts",
  "tasks",
  "frames",
  "entryFrame",
  "independentTaskIds",
  "historicalTaskIds",
  "canonicalStatus",
  "releaseAllowed",
  "blob",
  "demand",
  "nextFrame",
  "frameIdNext",
]);
function leaks(x: unknown): boolean {
  if (Array.isArray(x)) return x.some(leaks);
  if (!x || typeof x !== "object") return false;
  return Object.entries(x).some(([k, v]) => PRIVATE.has(k) || leaks(v));
}

/**
 * What the child does straight after the scene, decided by the engine when the scene starts:
 * "alone" (two questions on their own after the first lesson), "later" (a lesson taught again:
 * the sitting ends and practice follows next time), or the support of the guided practice an
 * "another way" scene opens (src/learning/engine/types.ts SUPPORTS).
 */
export type SceneNext =
  "alone" | "later" | "example" | "hint-on-request" | "hint-after-wrong" | "none";

/**
 * The scene's closing frame tells the child what comes next (founder decision 5, 20 December
 * 2026). The library's own closing lines ("or leave the lesson", "no hints will appear") did not
 * match the app, so the server writes the closing line and its button here, in the child's
 * language, from what the engine does next. The library is not changed.
 */
export const CLOSING: Record<SceneNext, Record<"en" | "af", { text: string; label: string }>> = {
  alone: {
    en: {
      text: "Now try two questions on your own, with no hints, to show what you have learnt.",
      label: "Try on my own",
    },
    af: {
      text: "Probeer nou twee vrae op jou eie, sonder wenke, om te wys wat jy geleer het.",
      label: "Probeer op my eie",
    },
  },
  later: {
    en: { text: "That's the lesson for today. Next time you'll practise it.", label: "Done" },
    af: { text: "Dit was die les vir vandag. Volgende keer oefen jy dit.", label: "Klaar" },
  },
  example: {
    en: {
      text: "Now let's practise. Look at the example first, then try one like it.",
      label: "Let's practise",
    },
    af: {
      text: "Kom ons oefen nou. Kyk eers na die voorbeeld, en probeer dan 'n soortgelyke een.",
      label: "Kom ons oefen",
    },
  },
  "hint-on-request": {
    en: { text: "Now let's practise. A hint is there if you need it.", label: "Let's practise" },
    af: {
      text: "Kom ons oefen nou. Daar is 'n wenk as jy dit nodig het.",
      label: "Kom ons oefen",
    },
  },
  "hint-after-wrong": {
    en: {
      text: "Now let's practise. Try first. If an answer is not right yet, you will get help to try again.",
      label: "Let's practise",
    },
    af: {
      text: "Kom ons oefen nou. Probeer eers self. As 'n antwoord nog nie reg is nie, kry jy hulp om weer te probeer.",
      label: "Kom ons oefen",
    },
  },
  none: {
    en: {
      text: "Now let's practise on your own, to see what you can do.",
      label: "Let's practise",
    },
    af: {
      text: "Kom ons oefen nou op jou eie, om te sien wat jy kan doen.",
      label: "Kom ons oefen",
    },
  },
};

/** Scenes saved before 20 December 2026 have no `next`: their first, usual case. */
const nextOf = (state: SceneState): SceneNext =>
  state.next ?? (state.why === "lesson" ? "alone" : "hint-after-wrong");

function withClosing(frame: Envelope, next: SceneNext, language: "en" | "af"): Envelope {
  const c = CLOSING[next][language];
  return {
    ...frame,
    prompt: [{ id: "instruction", text: c.text }],
    action: { ...frame.action, label: c.label },
  };
}

/**
 * The one frame the child may see now, as the approved renderer draws it, or null (scene done,
 * unknown, or no longer released). A copy: nothing the caller does changes the library.
 */
export function currentFrame(state: SceneState, language: string): Envelope | null {
  if (state.done || !scenesAvailable()) return null;
  const lesson = lessonOf(state);
  if (!lesson || !released(lesson)) return null;
  const f = lesson.frames[state.frameId];
  if (!f) return null;
  const lang = language === "af" ? "af" : "en";
  const copy = structuredClone(f[lang]);
  const frame = f.route.kind === "finish" ? withClosing(copy, nextOf(state), lang) : copy;
  if (leaks(frame)) throw new Error(`scene frame ${state.lessonId}/${state.frameId} leaks`);
  return frame;
}

/** Where the scene is going, as the phone may know it: the step count only, never the frames. */
export const sceneProgress = (state: SceneState) => ({ done: state.steps.length });

export type SceneMove =
  | { ok: true; state: SceneState; replayed: boolean }
  | { ok: false; reason: "not_current" | "bad_choice" | "done" };

/**
 * The child acted on a frame: a choice (its option id) or the frame's single action. The server
 * moves to the next authored frame. Sent again for the frame just done (a lost reply), it
 * changes nothing (`replayed`). Any other frame is refused: the phone cannot skip ahead.
 */
export function moveScene(state: SceneState, frameId: string, choiceId: string | null): SceneMove {
  const lesson = lessonOf(state);
  if (!lesson) return { ok: false, reason: "not_current" };
  const last = state.steps.at(-1);
  const sent = last && last.frameId === frameId && last.choiceId === choiceId;
  if (sent && (state.done || frameId !== state.frameId)) return { ok: true, state, replayed: true };
  if (state.done) return { ok: false, reason: "done" };
  if (frameId !== state.frameId) return { ok: false, reason: "not_current" };
  const f = lesson.frames[frameId];
  const route = f.route;
  const choices = (f.en.action as { choices?: { id: string }[] }).choices;
  if (route.kind === "choice") {
    if (!choiceId || !choices?.some((c) => c.id === choiceId))
      return { ok: false, reason: "bad_choice" };
  } else if (choiceId !== null) return { ok: false, reason: "bad_choice" };
  const steps = [...state.steps, { frameId, choiceId }];
  if (route.kind === "finish")
    return { ok: true, state: { ...state, steps, done: true }, replayed: false };
  const next =
    route.kind === "next" ? route.to : choiceId === route.correct ? route.onCorrect : route.onOther;
  return { ok: true, state: { ...state, steps, frameId: next }, replayed: false };
}

/** Every scene of the library (tests and the review sheet only). */
export const allScenes = (): readonly SceneLesson[] => LESSONS;
