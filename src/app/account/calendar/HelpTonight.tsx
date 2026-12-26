import type { HelpTonight as Help } from "@/exams/help-tonight";
import type { Language } from "@/i18n/languages";
import { parentWords } from "@/i18n/parent";

/** "Help tonight" (Stage 47): about 5 minutes for a parent, no teaching skills needed. */
export function HelpTonight({
  help,
  nickname,
  language = "en",
}: {
  help: Help;
  nickname: string;
  language?: Language;
}) {
  const t = parentWords(language).help;
  return (
    <section
      className="flex flex-col gap-3 rounded-lg border-2 border-blue-200 bg-blue-50 p-3"
      aria-labelledby="help-tonight"
    >
      <h2 id="help-tonight" className="text-xl font-bold">
        {t.title}
      </h2>
      <p className="text-base">
        {t.topic} <strong>{help.topic.title}</strong>
      </p>
      {help.questions.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-lg font-bold">{t.ask}</h3>
          <ol className="flex list-decimal flex-col gap-2 pl-6 text-base">
            {help.questions.map((q, i) => (
              <li key={i}>
                <p>{q.question}</p>
                {q.choices.length > 0 && (
                  <p className="text-sm text-zinc-700">{t.choices(q.choices.join(" · "))}</p>
                )}
                <details className="mt-1">
                  <summary className="min-h-12 cursor-pointer py-2 font-semibold text-blue-800">
                    {t.show}
                  </summary>
                  <p className="text-base">{q.answer}</p>
                </details>
              </li>
            ))}
          </ol>
        </div>
      )}
      {help.watchOut && (
        <div className="flex flex-col gap-1">
          <h3 className="text-lg font-bold">{t.watch}</h3>
          {help.watchOut.kind === "own" ? (
            <p className="text-base">
              {t.own(nickname)} {help.watchOut.text}
            </p>
          ) : (
            <p className="text-base">
              {t.national(nickname)} {/* The national patterns are written in English only. */}
              <span lang="en-ZA">{help.watchOut.text}.</span>
            </p>
          )}
        </div>
      )}
      <p className="text-sm text-zinc-700">{t.note}</p>
    </section>
  );
}
