"use client";

import { useState, useTransition, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { TutorBuddy } from "@/components/kids/Tutor";
import { TutorDo } from "@/components/kids/TutorDo";
import { messagesFor } from "@/i18n";
import { kindEndMessagesFor } from "@/i18n/kind-end";
import type { Together } from "@/practice/look-together";
import { lookTogetherAction } from "../actions";

/**
 * After a check-up with no next step yet: one lesson to do together. That it was opened is recorded
 * (the action does it first); nothing the child does in it is stored. Once it is closed, or cannot
 * be opened, the screen goes on to `children` (practice in the topic), never to the same button.
 */
export function LookTogether({
  sessionId,
  language,
  buddy,
  className,
  beside,
  children,
}: {
  sessionId: string;
  language: string;
  buddy: TutorBuddy;
  className: string;
  /** Another way on, while the lesson is still offered. */
  beside?: ReactNode;
  children: ReactNode;
}) {
  const [lesson, setLesson] = useState<Together | null>(null);
  const [gone, setGone] = useState(false);
  const [pending, start] = useTransition();
  if (gone) return children;
  return (
    <>
      <button
        type="button"
        disabled={pending}
        className={className}
        data-testid="look-together"
        onClick={() =>
          start(async () => {
            const found = await lookTogetherAction(sessionId).catch(() => undefined);
            // Lost on the way: the button stays, to tap again. No lesson: straight on.
            if (found) setLesson(found);
            else if (found === null) setGone(true);
          })
        }
      >
        {kindEndMessagesFor(language).together}
      </button>
      {beside}
      {/* On the page itself: inside the tilted paper card the lesson would be held in the card. */}
      {lesson &&
        createPortal(
          <TutorDo
            {...lesson}
            heading={messagesFor(language).tutorUi.example}
            buddy={buddy}
            language={language}
            onClose={() => setGone(true)}
            example
          />,
          document.body,
        )}
    </>
  );
}
