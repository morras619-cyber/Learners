"use client";

import { readToMeMessagesFor } from "@/i18n/read-to-me";
import { askToRead } from "@/questions/ask-to-read";
import { usePracticeLook } from "./practice-look";

/** Two people and a book, and one short line: only where askToRead (ask-to-read.ts) says so. */
export function AskToRead(props: Parameters<typeof askToRead>[0]) {
  const look = usePracticeLook();
  if (!askToRead(props)) return null;
  return (
    <p
      data-testid="ask-to-read"
      className={`flex w-full items-center gap-3 px-3 py-1.5 text-left text-lg font-bold ${look.askToRead}`}
    >
      <svg viewBox="0 0 48 40" className="h-10 w-12 shrink-0" aria-hidden focusable="false">
        <circle cx="16" cy="10" r="7" fill="#f3b27a" />
        <path d="M4 32c0-9 5-13 12-13s12 4 12 13z" fill="#ff8a3d" />
        <circle cx="34" cy="15" r="5.5" fill="#c98a5a" />
        <path d="M25 32c0-7 4-10 9-10s9 3 9 10z" fill="#5aa9e6" />
        <path
          d="M24 28c-4-3-9-3-13-2v11c4-1 9-1 13 2 4-3 9-3 13-2V26c-4-1-9-1-13 2z"
          fill="#fff"
          stroke="#105b56"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M24 28v11" stroke="#105b56" strokeWidth="2" />
      </svg>
      <span>{readToMeMessagesFor(props.language).ask}</span>
    </p>
  );
}
