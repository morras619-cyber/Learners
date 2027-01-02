import css from "./KidsWaiting.module.css";

/**
 * The short wait before a child's page is there. Prepared when the app is built, so it cannot ask
 * which look the page will have: the style sheet looks for the layout's mark instead, and then
 * keeps the mint and the paper on the screen between two pages.
 */
export function KidsWaiting() {
  return <p className={`p-6 text-xl ${css.waiting}`}>...</p>;
}
