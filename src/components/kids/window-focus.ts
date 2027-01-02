"use client";
/**
 * The keyboard and a lesson window that covers the page: while the window is open everything behind
 * it is `inert` (the browser's own way: no Tab, no tap, not read out), the focus starts inside, and
 * on closing it goes back to where it was, or else to the heading of the page.
 */
import { useLayoutEffect, type RefObject } from "react";

export function useWindowFocus(box: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const own = box.current;
    if (!own) return;
    const before = document.activeElement;
    const behind: HTMLElement[] = [];
    for (let at: Element = own; at.parentElement && at !== document.body; at = at.parentElement)
      for (const x of at.parentElement.children)
        if (x !== at && x instanceof HTMLElement && !x.hasAttribute("inert")) {
          x.setAttribute("inert", "");
          behind.push(x);
        }
    // The window chooses its own first button after this; without one the window itself is it.
    own.setAttribute("tabindex", "-1");
    own.style.setProperty("outline", "none");
    own.focus({ preventScroll: true });
    return () => {
      for (const x of behind) x.removeAttribute("inert");
      if (before instanceof HTMLElement && before !== document.body && before.isConnected)
        return before.focus({ preventScroll: true });
      const heading = [...document.querySelectorAll<HTMLElement>("main h1")].find((h) =>
        h.checkVisibility(),
      );
      if (!heading) return;
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    };
  }, [box]);
}
