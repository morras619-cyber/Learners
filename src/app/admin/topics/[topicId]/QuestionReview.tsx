import type { ContentStatus, Prisma } from "@/generated/prisma/client";
import { seededRng } from "@/practice/numbers";
import { generateQuestion, TEMPLATES, isTemplateKey } from "@/practice/templates";
import { StatusBadge } from "../../StatusBadge";
import { StatusButtons } from "../../StatusButtons";

type Question = {
  id: string;
  templateKey: string | null;
  params: Prisma.JsonValue;
  status: ContentStatus;
};

/** A question template with three example questions, so a reviewer sees what children get. */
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
    ? [1, 2, 3].map((seed) => generateQuestion(key, params, seededRng(seed)))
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
          3 example questions (answers worked out by the code)
        </summary>
        <ol className="flex list-decimal flex-col gap-2 pl-6">
          {examples.map((q, i) => (
            <li key={i} className="whitespace-pre-line">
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
      <StatusButtons
        type="question"
        id={question.id}
        status={question.status}
        label={`question ${key} for ${objectiveCode}`}
      />
    </div>
  );
}
