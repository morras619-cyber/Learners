"use client";

import { useState, useTransition } from "react";
import { createPortal } from "react-dom";
import type { TutorBuddy } from "@/components/kids/Tutor";
import { TutorDo } from "@/components/kids/TutorDo";
import { messagesFor } from "@/i18n";
import { kindEndMessagesFor } from "@/i18n/kind-end";
import type { Together } from "@/practice/look-together";
import { lookTogetherAction } from "../actions";

/**
 * After a check-up with no next step yet: one lesson to do together. That it was opened is recorded
 * (the action does it first); nothing the child does in it is stored.
 */
export function LookTogether({
  sessionId,
  language,
  buddy,
  className,
}: {
  sessionId: string;
  language: string;
  buddy: TutorBuddy;
  className: string;
}) {
  const [lesson, setLesson] = useState<Together | null>(null);
  const [gone, setGone] = useState(false);
  const [pending, start] = useTransition();
  if (gone) return null;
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
            // Lost on the way: the button stays, to tap again. No lesson: only the way back is left.
            if (found) setLesson(found);
            else if (found === null) setGone(true);
          })
        }
      >
        {kindEndMessagesFor(language).together}
      </button>
      {/* On the page itself: inside the tilted paper card the lesson would be held in the card. */}
      {lesson &&
        createPortal(
          <TutorDo
            {...lesson}
            heading={messagesFor(language).tutorUi.example}
            buddy={buddy}
            language={language}
            onClose={() => setLesson(null)}
            example
          />,
          document.body,
        )}
    </>
  );
}
