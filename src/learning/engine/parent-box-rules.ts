/**
 * The one display rule for the "Nothing for you to do now." line of a journey box on the
 * parent's learning page (founder approval, 25 December 2026: A-B51-3 step 10, D5/OQ327).
 * JourneyBox.tsx uses it. The engine-regression checker compares it with the page's rendered
 * words, read on their own, so a mistake here cannot pass both. Pure: no database, no config.
 *
 *   - a "v4.3-b51" journey never shows the line (no review outcome justifies it, OQ327);
 *   - a parent update or a request for help replaces it;
 *   - a journey closed because another part of the skill asked for a grown-up never shows it;
 *   - every other journey: exactly as before (shown when nothing is asked of the parent).
 */
import type { ParentJourneyBox } from "./parent-boxes";

export const showsNothingToDo = (box: {
  b51?: true;
  closedAtRequest?: true;
  update?: ParentJourneyBox["update"];
  view: Pick<ParentJourneyBox["view"], "parentAsked">;
}): boolean => !box.b51 && !box.closedAtRequest && !box.update && !box.view.parentAsked;
