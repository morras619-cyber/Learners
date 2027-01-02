/**
 * "Show me how" for the phone app: the same lessons as the website (TutorDo.tsx and WordTutor.tsx),
 * worked out here and sent as plain data. The app only draws it and reacts to taps: which step has
 * something to do, which tap is right, every word and every picture in words are decided here, by the
 * same code as the website (src/practice/how-to/act.ts, src/practice/words). An app that does not
 * know a picture kind shows its words.
 *
 * Nothing here reads the database, marks or stores anything. The caller gives a lesson only where
 * draft lessons may be shown, and only for the signed-in child (src/lib/mobile-practice.ts).
 */
import { askWords, describePic, replyWords } from "@/components/kids/lesson-words";
import { messagesFor } from "@/i18n";
import { doItMessagesFor } from "@/i18n/do-it";
import { howToMessagesFor } from "@/i18n/how-to";
import { questionCalmFor } from "@/i18n/question-calm";
import {
  actsFor,
  asksIn,
  blocksOf,
  type Act,
  type Blocks,
  pictureOf,
  type HandsOn,
  type DoStep,
  type Pic,
} from "@/practice/how-to/act";
import type { LessonPart, Parts } from "@/practice/own-solution";
import { placeShortOf } from "@/practice/place-names";
import type { StepView, WordLessonView } from "@/practice/words/open";

/** How the lesson looks: bigger for Grades 1 to 3, plain and without a character in Grade 7. */
export type Band = "young" | "middle" | "older";
const bandOf = (grade: number): Band => (grade <= 3 ? "young" : grade >= 7 ? "older" : "middle");

/** A picture and what it shows in words. `blocks`: base-ten blocks drawn under a sum. */
export type PhonePicture = { picture: Pic; words: string; blocks?: Blocks };

/** What the child does. A wrong tap has its own `reply`; it is never counted. */
export type PhoneAct =
  | {
      kind: "tap";
      ask: string;
      say: string;
      /** The picture before the first tap, after it, ... The step's own picture comes last. */
      frames: PhonePicture[];
      /** After this many taps the rest follows by itself. */
      taps: number;
    }
  | {
      kind: "pick";
      ask: string;
      say: string;
      before: PhonePicture;
      options: { text: string; reply?: string }[];
      right: number;
      /** The answers are places in the picture itself, not buttons under it. */
      spots: boolean;
      /** The next step says why: go straight on to it. */
      goOn: boolean;
    };

export type PhoneStep = {
  say: string;
  /** "Step 1 of 5". */
  count: string;
  /** "I show you" or "We do it together". */
  part: string;
  /** Null when a step has only words: then the question itself stands on the board. */
  show: PhonePicture | null;
  act?: PhoneAct;
};

type LessonWords = Record<
  | "title"
  | "example"
  | "yourQuestion"
  | "next"
  | "back"
  | "again"
  | "done"
  | "close"
  | "anotherWay"
  | "firstWay",
  string
>;
export type PhoneLesson = {
  band: Band;
  /** "An example" or "Your question". */
  heading: string;
  /** The example's question; null when the lesson is about the child's own question. */
  prompt: string | null;
  /** The last step goes back to the child's own question and says how to start. */
  yours: boolean;
  /** The heads of a place value table, from ones up. */
  headings: string[];
  /** The first way, and where there is one a really different second way. */
  ways: PhoneStep[][];
  /** From this step of the first way the second one is offered too, not only at the end. */
  wayFrom?: number;
  /** A worked solution: the app shows its first step at once, with the answer (no tap first). */
  solved?: true;
  /** "Which part is confusing?": the choices beside "another way", each with its lesson. */
  parts?: PhoneParts;
  words: LessonWords & Record<"you" | "showMe" | "choose" | "open", string>;
};
/** One part as a lesson, without what it shares with the solution: the words, band and headings. */
export type PhonePart = {
  key: string;
  label: string;
  prompt: string;
  ways: PhoneStep[][];
  wayFrom: number;
  /**
   * For each way of the solution the child can come from: the step to go back to, and the last
   * step of the lesson, about the child's own number, for each way of the lesson.
   */
  back: { at: number; steps: PhoneStep[] }[];
};
export type PhoneParts = {
  title: string;
  /** What the last button of a part says. */
  backTo: string;
  /** Without a lesson ("I'm not sure"): the other way through the solution. */
  items: (PhonePart | { key: string; label: string })[];
};
export type PhoneWordLesson = {
  band: Band;
  /** The language of the lesson: that of the question. */
  language: "en" | "af";
  prompt: string;
  /** Made from the child's own question and hint: it is not "An example". */
  own?: true;
  ways: (StepView & { count: string })[][];
  words: LessonWords;
};

function lessonWords(language: unknown): LessonWords {
  const ui = messagesFor(language).tutorUi;
  const howTo = howToMessagesFor(language);
  return {
    title: ui.title,
    example: ui.example,
    yourQuestion: ui.yourQuestion,
    next: ui.next,
    back: ui.back,
    again: ui.again,
    done: ui.done,
    close: ui.close,
    anotherWay: howTo.anotherWay,
    firstWay: howTo.firstWay,
  };
}

export function phoneLesson(
  x: {
    prompt: string | null;
    steps: DoStep[];
    another?: DoStep[];
    onesHeading?: string;
    handsOn: HandsOn;
    /** "Your question", when the steps are about it and not about another example. */
    heading?: string;
    /** The finished question itself, worked out: there is no "Now you" after either way. */
    finished?: boolean;
    wayFrom?: number;
    solved?: true;
    parts?: Parts;
  },
  language: string,
): PhoneLesson {
  const { grade } = x.handsOn;
  const m = messagesFor(language);
  const words = doItMessagesFor(language);
  const sayOnes = x.onesHeading !== undefined;
  const yours = x.another !== undefined && !x.finished;
  const headings = [...placeShortOf(m)];
  if (x.onesHeading) headings[0] = x.onesHeading;
  const shown = (picture: Pic): PhonePicture => {
    const blocks = blocksOf(picture);
    return { picture, words: describePic(picture, language, sayOnes), ...(blocks && { blocks }) };
  };
  const doing = (act: Act | null): PhoneAct | undefined => {
    if (!act || act.kind === "look") return undefined;
    const say = askWords(act, words);
    if (act.kind === "tap")
      return {
        kind: "tap",
        ask: act.ask,
        say,
        frames: act.frames.slice(0, -1).map(shown),
        taps: act.taps,
      };
    return {
      kind: "pick",
      ask: act.ask,
      say,
      before: shown(act.pic),
      options: act.options.map((o) => {
        const reply = replyWords(o, words);
        return { text: o.text, ...(reply && { reply }) };
      }),
      right: act.right,
      spots: act.spots,
      goOn: act.ask === "digit",
    };
  };
  const way = (steps: DoStep[], second: boolean): PhoneStep[] => {
    // The second way works out the same example: its result is known, so only the choices on the
    // way are asked there (asksIn).
    const acts = actsFor(steps, grade, { ask: asksIn(x.handsOn, second), yours });
    const first = acts.findIndex((a) => a && a.kind !== "look");
    return steps.map((step, i) => {
      const act = acts[i];
      const end =
        !act || act.kind === "look"
          ? (act?.pic ?? pictureOf(step))
          : act.kind === "tap"
            ? act.frames[act.frames.length - 1]
            : act.after;
      const empty = end.kind === "lines" && end.lines.length === 0;
      const todo = doing(act);
      return {
        say: step.say,
        count: m.tutorUi.stepOf(i + 1, steps.length),
        part: first >= 0 && i >= first ? words.together : words.watch,
        show: empty ? null : shown(end),
        ...(todo && { act: todo }),
      };
    });
  };
  const ui = lessonWords(language);
  return {
    band: bandOf(grade),
    heading: x.heading ?? (x.prompt === null ? ui.yourQuestion : ui.example),
    prompt: x.prompt,
    yours,
    headings,
    ways: [way(x.steps, false), ...(x.another?.length ? [way(x.another, true)] : [])],
    ...(x.another?.length && x.wayFrom !== undefined && { wayFrom: x.wayFrom }),
    ...(x.solved && { solved: true as const }),
    ...(x.parts && { parts: phoneParts(x.parts, grade, language) }),
    words: {
      ...ui,
      you: words.you,
      showMe: words.showMe,
      choose: words.choose,
      open: questionCalmFor(language).showSteps,
    },
  };
}

function phoneParts(parts: Parts, grade: number, language: string): PhoneParts {
  const item = ({ key, label, prompt, steps, another, back }: LessonPart): PhonePart => {
    const from = [back.steps, back.another].map(({ at, bridge }) => {
      const { ways } = phoneLesson(
        {
          prompt,
          steps: [...steps, bridge],
          ...(another && { another: [...another, bridge] }),
          finished: true,
          handsOn: { grade, ask: true },
        },
        language,
      );
      return { at, ways };
    });
    return {
      key,
      label,
      prompt,
      ways: from[0].ways.map((way) => way.slice(0, -1)),
      wayFrom: steps.length - 1,
      back: from.map(({ at, ways }) => ({ at, steps: ways.map((way) => way.at(-1)!) })),
    };
  };
  return {
    title: parts.title,
    backTo: parts.backTo,
    items: parts.items.map((x) => ("steps" in x ? item(x) : { key: x.key, label: x.label })),
  };
}

export function phoneWordLesson(
  lesson: WordLessonView,
  learner: { language: string; gradeNumber: number },
): PhoneWordLesson {
  const { stepOf } = messagesFor(learner.language).tutorUi;
  const way = (steps: StepView[]) =>
    steps.map((s, i) => ({ ...s, count: stepOf(i + 1, steps.length) }));
  return {
    band: bandOf(learner.gradeNumber),
    language: lesson.language,
    prompt: lesson.prompt,
    ...(lesson.own && { own: true as const }),
    ways: [way(lesson.steps), ...(lesson.another ? [way(lesson.another)] : [])],
    words: lessonWords(learner.language),
  };
}
