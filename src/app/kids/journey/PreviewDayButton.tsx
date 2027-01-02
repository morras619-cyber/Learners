import { previewDayShiftOn } from "@/learning/engine/preview-day";
import type { Language } from "@/i18n/languages";
import { pretendDayPassedAction } from "./actions";

/**
 * Temporary test environment only (getConfig().previewDayShift): "pretend a day has passed", so
 * the founder can walk a teaching journey's days at once. Renders nothing anywhere else. A
 * tester's control, not part of the child's experience: plainly marked as such.
 */
export function PreviewDayButton({
  returnTo,
  language,
}: {
  /** The child's own page to come back to (checked again on the server). */
  returnTo: string;
  language: Language;
}) {
  if (!previewDayShiftOn()) return null;
  return (
    <form action={pretendDayPassedAction.bind(null, returnTo)} data-testid="preview-day">
      <button
        type="submit"
        className="min-h-12 w-full rounded-2xl border-2 border-dashed border-zinc-400 bg-zinc-50 px-3 py-2 text-base font-bold text-zinc-700"
      >
        {language === "af"
          ? "Grootmens se toets-voorskou: maak asof 'n dag verby is"
          : "Grown-up test preview: pretend a day has passed"}
      </button>
    </form>
  );
}
