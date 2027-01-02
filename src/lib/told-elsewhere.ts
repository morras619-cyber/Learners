/**
 * When the week or month may send a parent to the "overall" page for its teaching: only when that
 * page tells of a journey this one does not show. Otherwise the parent would find nothing there, or
 * read the same thing twice.
 */
export function toldElsewhere<J>(o: {
  /** Sittings with teaching in this period. */
  taught: number;
  /** Lessons listed on this page. */
  lessons: readonly unknown[];
  /** Journeys shown on this page, and all of them (the overall page shows them all). */
  shown: readonly J[];
  all: readonly J[];
}): boolean {
  return o.taught > o.lessons.length && o.all.some((j) => !o.shown.includes(j));
}
