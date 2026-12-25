import Link from "next/link";
import { Button, SecondaryButton } from "@/components/ui";
import type { Language } from "@/i18n/languages";
import { parentWords } from "@/i18n/parent";
import { LAST_GRADE, type GradeYearQuestion } from "@/lib/grade-year";
import { answerGradeYearAction, gradeYearLaterAction } from "./actions";

const GRADES = Array.from({ length: LAST_GRADE }, (_, i) => i + 1);

/**
 * The January grade question for one child (A-CAL-2). Nothing changes until the parent taps an
 * answer. Each button names the child for screen readers, so two
 * children's cards can be told apart.
 */
export function GradeYearCard({
  q,
  language = "en",
}: {
  q: GradeYearQuestion;
  language?: Language;
}) {
  const answer = answerGradeYearAction.bind(null, q.childId);
  const later = gradeYearLaterAction.bind(null, q.childId);
  const n = q.nickname;
  const w = parentWords(language);
  const t = w.gradeYear;
  const headingId = `grade-year-${q.childId}`;
  const hidden = (
    <>
      <input type="hidden" name="year" value={q.year} />
      <input type="hidden" name="from" value={q.gradeNumber} />
    </>
  );
  return (
    <li
      aria-labelledby={headingId}
      className="flex flex-col gap-3 rounded-lg border-2 border-blue-700 bg-blue-50 p-3"
    >
      <h3 id={headingId} className="text-lg font-semibold">
        {t.question(n)}
      </h3>
      <p className="text-base">{t.now(n, q.gradeNumber)}</p>
      {q.nextGrade !== null ? (
        <form action={answer} className="flex flex-col">
          {hidden}
          <input type="hidden" name="choice" value="next" />
          <Button type="submit" aria-label={t.upLabel(n, q.nextGrade)}>
            {t.up(q.nextGrade)}
          </Button>
        </form>
      ) : (
        <div className="flex flex-col gap-2">
          <p className="text-base">{t.last(n, LAST_GRADE)}</p>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/account/children/${q.childId}/export`}
              className="flex min-h-12 items-center rounded-lg border-2 border-zinc-400 px-4 text-base font-semibold"
            >
              {t.download(n)}
            </Link>
            <Link
              href={`/account/children/${q.childId}/delete`}
              className="flex min-h-12 items-center rounded-lg border-2 border-zinc-400 px-4 text-base font-semibold"
            >
              {t.delete(n)}
            </Link>
          </div>
        </div>
      )}
      <form action={answer} className="flex flex-col">
        {hidden}
        <input type="hidden" name="choice" value="same" />
        <SecondaryButton type="submit" aria-label={t.sameLabel(n, q.gradeNumber)}>
          {t.same(q.gradeNumber)}
        </SecondaryButton>
      </form>
      {q.nextGrade === null && (
        <form action={answer} className="flex flex-col">
          {hidden}
          <input type="hidden" name="choice" value="finished" />
          <SecondaryButton type="submit" aria-label={t.finishedLabel(n)}>
            {t.finished}
          </SecondaryButton>
        </form>
      )}
      <form action={answer} className="flex flex-wrap items-end gap-2">
        {hidden}
        <input type="hidden" name="choice" value="other" />
        <label className="flex flex-col text-base">
          {t.other}
          <select
            name="grade"
            required
            defaultValue=""
            className="min-h-12 rounded-lg border-2 border-zinc-400 px-3 text-base"
          >
            <option value="" disabled>
              {t.choose}
            </option>
            {GRADES.map((g) => (
              <option key={g} value={g}>
                {w.grade(g)}
              </option>
            ))}
          </select>
        </label>
        <SecondaryButton type="submit" aria-label={t.saveLabel(n)}>
          {t.save}
        </SecondaryButton>
      </form>
      <form action={later}>
        <button
          type="submit"
          aria-label={t.laterLabel(n)}
          className="min-h-12 text-base font-semibold text-blue-700 underline"
        >
          {t.later}
        </button>
      </form>
    </li>
  );
}
