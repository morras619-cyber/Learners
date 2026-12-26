/**
 * TEST VIEW of the next diagnosis engine (founder, 10 December 2026: "Switch the diagnosis engine
 * on because I need to test it on the app").
 *
 * It gives the same answers the Learning Brain read to the next engine (pattern reader, four
 * learning outcomes, improvement tracking) and shows, side by side, what each concludes and
 * where they differ. It changes nothing: no conclusion, no child screen, nothing stored.
 * `runShadow` returns null unless NEXT_ENGINE_SHADOW is on, which the app refuses in production,
 * so this box can never appear in the real app. This is the ONLY app file allowed to call the
 * next engine (guard: src/learning/next/shadow.test.ts).
 */
import type { FractionsSkillBrain } from "@/learning/fractions-brain";
import { runShadow } from "@/learning/next/shadow";

export function EngineTestView({ s }: { s: FractionsSkillBrain }) {
  const r = runShadow(s.input.history, s.input.familiar, s.input.now);
  if (!r) return null;
  const p = r.next.pattern;
  return (
    <details
      lang="en-ZA"
      className="rounded-lg border-2 border-dashed border-amber-500 bg-amber-50 p-3 text-sm"
      data-testid="engine-test-view"
    >
      <summary className="min-h-12 cursor-pointer py-3 font-semibold">
        Test view: new diagnosis engine (not in the real app)
      </summary>
      <p className="mb-2">
        For testing only. It reads the same answers as the report above and changes nothing. Its
        rules are not validated with real children, so do not act on it.
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="rounded bg-white p-2">
          <h5 className="font-bold">Current Brain (used above)</h5>
          <p>Level: {r.live.level.replaceAll("_", " ")}</p>
          <p>Pattern: {r.live.pattern}</p>
          <p>Likely mix-ups: {r.live.likely.length ? r.live.likely.join(", ") : "none"}</p>
          <p>Next: {r.live.next.replaceAll("_", " ")}</p>
        </div>
        <div className="rounded bg-white p-2">
          <h5 className="font-bold">New engine</h5>
          <p>
            Pattern seen: {p.pattern}
            {p.topMixUp && ` (${p.topMixUp})`}
          </p>
          <p>
            Answers read: {p.counts.right} right, {p.counts.wrong} wrong, {p.counts.notSure} not
            sure
          </p>
          <p>Suggested next: {p.next}</p>
          <ul className="mt-1 list-disc pl-5">
            {Object.entries(r.next.outcomes).map(([name, c]) => (
              <li key={name}>
                {name}: <strong>{c.status}</strong>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {p.explanations.length > 0 && (
        <div className="mt-2">
          <h5 className="font-bold">Possible reasons (a pattern is never a confirmed reason)</h5>
          <ul className="list-disc pl-5">
            {p.explanations.map((e) => (
              <li key={e.name}>
                {e.name}: {e.status}. {e.why}
              </li>
            ))}
          </ul>
        </div>
      )}
      {r.next.improvement.length > 0 && (
        <div className="mt-2">
          <h5 className="font-bold">Improvement since teaching</h5>
          <ul className="list-disc pl-5">
            {r.next.improvement.map((c) => (
              <li key={c.code}>
                {c.code}: mix-up {c.mixUp}; improvement {c.improvement.status}; alone{" "}
                {c.independent.status}; remembered {c.retention.status}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="mt-2" data-testid="engine-differences">
        <h5 className="font-bold">Where the two disagree</h5>
        {r.differences.length === 0 ? (
          <p>They agree.</p>
        ) : (
          <ul className="list-disc pl-5">
            {r.differences.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        )}
      </div>
    </details>
  );
}
