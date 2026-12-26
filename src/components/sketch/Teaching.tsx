/**
 * Shared parts of the calm Sketchbook teaching screens (lessons, check-ups, teaching journeys
 * and practice). Looks only: what a screen shows and records is decided elsewhere.
 */
import type { ReactNode } from "react";
import { BulbIcon, PencilIcon, StarIcon, SubjectIcon } from "@/components/kids/icons";
import { SketchClose } from "./SketchPage";
import sk from "./sketch.module.css";

/**
 * The top line of an activity: ✕ back to the topic, and the subject. During questions it says how
 * far the child is instead ("Question 2 of 5"): the one progress signal on the screen (founder's
 * phone, 25 December 2026: dots, a count, a badge and stars competed with the question).
 */
export function SketchActivityTop({
  closeHref,
  closeLabel,
  subjectName,
  subjectCode,
  closeAction,
  progress,
  children,
}: {
  closeHref: string;
  closeLabel: string;
  /** A-B51-3 (G7): closing stops the sitting for today instead of following the link. */
  closeAction?: () => Promise<void>;
  subjectName?: string;
  subjectCode?: string;
  /** "Question 2 of 5", in the child's language; shown in place of the subject. */
  progress?: string;
  /** What kind of step this is (ModeTag), at the end of the line. */
  children?: ReactNode;
}) {
  return (
    <div className={progress ? `${sk.top} ${sk.topLine}` : sk.top}>
      <SketchClose href={closeHref} label={closeLabel} action={closeAction} />
      {progress && (
        <p className={sk.progress} data-testid="progress">
          {progress}
        </p>
      )}
      {children}
      {!progress && subjectName && (
        <p className={sk.eyebrow}>
          {subjectCode && <SubjectIcon code={subjectCode} className="h-7 w-7" />}
          {subjectName}
        </p>
      )}
    </div>
  );
}

export type StepTone = "help" | "alone" | "extra";

/**
 * What kind of step this is: "with help" (dashed lavender, a bulb) or "on my own" (solid ink,
 * a pencil); extra practice in amber. The words come from the screen.
 */
export function ModeTag({
  tone,
  children,
  testId,
  mode,
}: {
  tone: StepTone;
  children: ReactNode;
  testId?: string;
  mode?: string;
}) {
  const cls = tone === "help" ? sk.tagHelp : tone === "alone" ? sk.tagAlone : sk.tagExtra;
  return (
    <p className={`${sk.tag} ${cls}`} data-testid={testId} data-mode={mode} data-tone={tone}>
      {tone === "help" ? <BulbIcon /> : tone === "alone" ? <PencilIcon /> : <StarIcon />}
      <span>{children}</span>
    </p>
  );
}

/**
 * The end of an activity on a taped note: the buddy, what happened, what next. No XP
 * line and nothing to unlock (LE1.09): this look exists only with the intelligent homepage.
 */
export function SketchFinish({
  title,
  heading,
  lines,
  buddy,
  children,
}: {
  title: string;
  heading?: string;
  lines: string[];
  buddy: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={`${sk.taped} flex w-full flex-col items-center gap-3 text-center`}>
      {buddy}
      <p className="text-3xl font-black">{title}</p>
      {heading && <h1 className="text-2xl font-extrabold text-[#1b2540]">{heading}</h1>}
      {lines.map((l) => (
        <p key={l} className="text-xl font-semibold text-zinc-700">
          {l}
        </p>
      ))}
      <div className="mt-2 flex w-full flex-col gap-3">{children}</div>
    </section>
  );
}
