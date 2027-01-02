"use client";
/**
 * A teaching sitting's worked example (calm look): first only the example, then only the question,
 * with the example one tap away as long as the child is answering. Looks only: the engine already
 * counts this step as "with help", opened again or not.
 */
import { useState, type ReactNode } from "react";
import { BulbIcon } from "@/components/kids/icons";
import { intoView } from "@/components/kids/into-view";
import { questionCalmFor } from "@/i18n/question-calm";
import sk from "@/components/sketch/sketch.module.css";

export function ExampleFirst({
  example,
  language,
  started,
  children,
}: {
  example: ReactNode;
  language: string;
  /** The child already answered once (a reload during help): straight to the question. */
  started: boolean;
  children: ReactNode;
}) {
  const [ready, setReady] = useState(started);
  if (ready) return children;
  return (
    <>
      {example}
      <button type="button" className={`${sk.check} mx-auto`} onClick={() => setReady(true)}>
        {questionCalmFor(language).nowYou}
      </button>
    </>
  );
}

export function ExampleAgain({ example, language }: { example: ReactNode; language: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={sk.help}>
        <BulbIcon /> {questionCalmFor(language).seeExample}
      </button>
      {open && (
        <div ref={intoView} className="w-full scroll-my-4">
          {example}
        </div>
      )}
    </>
  );
}
