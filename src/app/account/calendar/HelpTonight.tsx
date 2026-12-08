import type { HelpTonight as Help } from "@/exams/help-tonight";

/** "Help tonight" (Stage 47): about 5 minutes for a parent, no teaching skills needed. */
export function HelpTonight({ help, nickname }: { help: Help; nickname: string }) {
  return (
    <section
      className="flex flex-col gap-3 rounded-lg border-2 border-blue-200 bg-blue-50 p-3"
      aria-labelledby="help-tonight"
    >
      <h2 id="help-tonight" className="text-xl font-bold">
        Help tonight (about 5 minutes)
      </h2>
      <p className="text-base">
        Topic: <strong>{help.topic.title}</strong>
      </p>
      {help.questions.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-lg font-bold">Ask at supper</h3>
          <ol className="flex list-decimal flex-col gap-2 pl-6 text-base">
            {help.questions.map((q, i) => (
              <li key={i}>
                <p>{q.question}</p>
                {q.choices.length > 0 && (
                  <p className="text-sm text-zinc-700">Choices: {q.choices.join(" · ")}</p>
                )}
                <details className="mt-1">
                  <summary className="min-h-12 cursor-pointer py-2 font-semibold text-blue-800">
                    Show the answer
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
          <h3 className="text-lg font-bold">Watch out for</h3>
          {help.watchOut.kind === "own" ? (
            <p className="text-base">
              A mix-up {nickname} has made more than once: {help.watchOut.text}
            </p>
          ) : (
            <p className="text-base">
              Many South African learners find this hard (national tests, not about {nickname}):{" "}
              {help.watchOut.text}.
            </p>
          )}
        </div>
      )}
      <p className="text-sm text-zinc-700">
        No need to teach: ask, listen, and if neither of you is sure, say &quot;let&apos;s look it
        up together&quot; in the school book.
      </p>
    </section>
  );
}
