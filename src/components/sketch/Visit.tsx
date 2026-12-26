"use client";
/**
 * Things to say once: on the first question after a round or sitting is opened or carried on,
 * not on every question ("No hints in this challenge"). The question card starts afresh for each
 * question, so what was the first one is remembered here, around it.
 */
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

const First = createContext(true);

/** Is this the first question since the child opened this page? */
export const useFirstOfVisit = () => useContext(First);

export function Visit({
  index,
  kind = "",
  children,
}: {
  index: number;
  /** A different kind of step (a sitting goes from "with help" to "on my own") counts as new. */
  kind?: string;
  children: ReactNode;
}) {
  const [first, setFirst] = useState<{ index: number; kind: string } | null>({ index, kind });
  if (first === null || first.kind !== kind) setFirst({ index, kind });
  // Leaving the page (the browser may keep it for later) forgets it, so coming back is a new visit.
  useEffect(() => () => setFirst(null), []);
  return <First.Provider value={first?.index === index}>{children}</First.Provider>;
}

export function SayOnce({ children }: { children: ReactNode }) {
  return useFirstOfVisit() ? children : null;
}
