import "@/practice/fair-draw";
import type { ContentStatus, Prisma } from "@/generated/prisma/client";
import { seededRng } from "@/practice/numbers";
import { LEVELS, paramsForLevel, questionAtLevel } from "@/practice/levels";
import { TEMPLATES, isTemplateKey } from "@/practice/templates";
import { explain } from "@/practice/tutor";
import { en } from "@/i18n/en";
import { StatusBadge } from "../../StatusBadge";
import { StatusButtons } from "../../StatusButtons";

type Question = {
  id: string;
  templateKey: string | null;
  params: Prisma.JsonValue;
  status: ContentStatus;
};

const LEVEL_NAMES = {
  1: "Level 1 (easiest: children tap one of 3 answers)",
  2: "Level 2",
  3: "Level 3 (the ATP settings above)",
};

/**
 * A question template with an example question at each difficulty level, so a reviewer sees
 * what children get. Levels 1 and 2 are worked out by the code (src/practice/levels.ts).
 */
export function QuestionReview({
  question,
  objectiveCode,
}: {
  question: Question;
  objectiveCode: string;
}) {
  const key = question.templateKey ?? "";
  const params = (question.params ?? {}) as Record<string, unknown>;
  const { basis, ...settings } = params;
  const examples = isTemplateKey(key)
    ? LEVELS.map((level) => ({
        level,
        settings: paramsForLevel(key, settings, level),
        q: questionAtLevel(key, settings, level, seededRng(level)),
      }))
    : [];
  return (
    <div
      id={`question-${question.id}`}
      className="ml-2 flex flex-col gap-2 border-l-4 border-blue-200 pl-3 text-sm"
    >
      <p className="font-semibold">
        Question template: {key} <StatusBadge status={question.status} />
      </p>
      {isTemplateKey(key) && <p>{TEMPLATES[key].description}</p>}
      <p className="text-zinc-700">Settings: {JSON.stringify(settings)}</p>
      {typeof basis === "string" && <p className="text-zinc-700">Basis: {basis}</p>}
      <details>
        <summary className="min-h-12 cursor-pointer py-3 font-semibold">
          An example at each level (answers worked out by the code)
        </summary>
        <ol className="flex flex-col gap-3">
          {examples.map(({ level, settings: s, q }) => (
            <li key={level} className="whitespace-pre-line">
              <strong>{LEVEL_NAMES[level]}</strong>
              {level < 3 && <span className="text-zinc-600"> - settings: {JSON.stringify(s)}</span>}
              <br />
              {q.prompt}
              {q.type === "multiple_choice" && <> ({q.choices.join(" / ")})</>}
              <br />
              <strong>Answer:</strong> {String(q.answer)}
              <br />
              <span className="text-zinc-600">Shown after answering: {q.workedStep}</span>
            </li>
          ))}
        </ol>
      </details>
      {examples.length > 0 && <TutorReview q={examples[examples.length - 1].q} />}
      <StatusButtons
        type="question"
        id={question.id}
        status={question.status}
        label={`question ${key} for ${objectiveCode}`}
      />
    </div>
  );
}

/** What the tutor tells a child about the level 3 example, for a teacher to check. */
function TutorReview({ q }: { q: ReturnType<typeof questionAtLevel> }) {
  const lesson = explain(q.facts, en);
  return (
    <details>
      <summary className="min-h-12 cursor-pointer py-3 font-semibold">
        What the tutor shows for the level 3 example
      </summary>
      <p>
        <strong>Method:</strong> {lesson.method}
      </p>
      <ol className="list-decimal pl-6">
        {lesson.steps.map((s, i) => (
          <li key={i}>
            {s.say} <span className="text-zinc-600">(picture: {s.scene.kind})</span>
          </li>
        ))}
      </ol>
    </details>
  );
}
