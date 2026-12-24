import Link from "next/link";
import { Button, SecondaryButton } from "@/components/ui";
import { LAST_GRADE, type GradeYearQuestion } from "@/lib/grade-year";
import { answerGradeYearAction, gradeYearLaterAction } from "./actions";

const GRADES = Array.from({ length: LAST_GRADE }, (_, i) => i + 1);

/**
 * The January grade question for one child (A-CAL-2). Nothing changes until the parent taps an
 * answer. Parent screens are in English. Each button names the child for screen readers, so two
 * children's cards can be told apart.
 */
export function GradeYearCard({ q }: { q: GradeYearQuestion }) {
  const answer = answerGradeYearAction.bind(null, q.childId);
  const later = gradeYearLaterAction.bind(null, q.childId);
  const n = q.nickname;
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
        New school year: which grade is {n} in now?
      </h3>
      <p className="text-base">
        Wraggies shows {n} in Grade {q.gradeNumber}. We only change the grade when you tell us. {n}
        &apos;s earlier work is kept.
      </p>
      {q.nextGrade !== null ? (
        <form action={answer} className="flex flex-col">
          {hidden}
          <input type="hidden" name="choice" value="next" />
          <Button type="submit" aria-label={`${n}: moved up to Grade ${q.nextGrade}`}>
            Moved up to Grade {q.nextGrade}
          </Button>
        </form>
      ) : (
        <div className="flex flex-col gap-2">
          <p className="text-base">
            Grade {LAST_GRADE} is the last grade Wraggies covers. {n} can keep using Wraggies for
            revision. You do not need to do anything now. If you want, you can download {n}&apos;s
            data or delete it.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/account/children/${q.childId}/export`}
              className="flex min-h-12 items-center rounded-lg border-2 border-zinc-400 px-4 text-base font-semibold"
            >
              Download {n}&apos;s data
            </Link>
            <Link
              href={`/account/children/${q.childId}/delete`}
              className="flex min-h-12 items-center rounded-lg border-2 border-zinc-400 px-4 text-base font-semibold"
            >
              Delete {n}&apos;s data
            </Link>
          </div>
        </div>
      )}
      <form action={answer} className="flex flex-col">
        {hidden}
        <input type="hidden" name="choice" value="same" />
        <SecondaryButton type="submit" aria-label={`${n}: still in Grade ${q.gradeNumber}`}>
          Still in Grade {q.gradeNumber}
        </SecondaryButton>
      </form>
      {q.nextGrade === null && (
        <form action={answer} className="flex flex-col">
          {hidden}
          <input type="hidden" name="choice" value="finished" />
          <SecondaryButton type="submit" aria-label={`${n}: finished primary school`}>
            Finished primary school
          </SecondaryButton>
        </form>
      )}
      <form action={answer} className="flex flex-wrap items-end gap-2">
        {hidden}
        <input type="hidden" name="choice" value="other" />
        <label className="flex flex-col text-base">
          Or choose a different grade
          <select
            name="grade"
            required
            defaultValue=""
            className="min-h-12 rounded-lg border-2 border-zinc-400 px-3 text-base"
          >
            <option value="" disabled>
              Choose a grade
            </option>
            {GRADES.map((g) => (
              <option key={g} value={g}>
                Grade {g}
              </option>
            ))}
          </select>
        </label>
        <SecondaryButton type="submit" aria-label={`${n}: save the grade chosen`}>
          Save grade
        </SecondaryButton>
      </form>
      <form action={later}>
        <button
          type="submit"
          aria-label={`${n}: ask me later`}
          className="min-h-12 text-base font-semibold text-blue-700 underline"
        >
          Ask me later
        </button>
      </form>
    </li>
  );
}
