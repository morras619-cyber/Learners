"use client";

/**
 * "Read to me" (Stage 35; #109): plays a recording made for exactly these words and served by our
 * own server, or stops it. Without an approved recording it shows nothing at all
 * (src/questions/read-aloud.ts), and a recording that cannot be played takes its button away: a
 * child never has a button that does nothing. Listening is not recorded (read-player.ts).
 */
import { useEffect, useSyncExternalStore } from "react";
import { readToMeMessagesFor } from "@/i18n/read-to-me";
import { useQuestionLook } from "@/components/sketch/QuestionLook";
import { clipUrl, type ReadPart } from "@/questions/read-aloud";
import mint from "./mint.module.css";
import { isBroken, reading, startReading, stopReading, subscribeReading } from "./read-player";

export function ReadToMe({
  text,
  language,
  part = "prompt",
  label,
}: {
  text: string;
  /** The language of the words, which is also the language of the recording. */
  language: string;
  part?: ReadPart;
  label?: string;
}) {
  const words = readToMeMessagesFor(language);
  // Not through practice-look.ts: that one needs ui.tsx, which needs this button.
  const look = useQuestionLook()
    ? mint.small
    : "rounded-full bg-white text-[#2d2670] ring-2 ring-[#8b80e8]/60 active:scale-95";
  const url = clipUrl(language === "af" ? "af" : "en", text, part);
  const now = useSyncExternalStore(subscribeReading, reading, () => null);
  const broken = useSyncExternalStore(
    subscribeReading,
    () => !!url && isBroken(url),
    () => false,
  );
  // The words have changed or are gone: their recording stops too.
  useEffect(() => (url ? () => stopReading(url) : undefined), [url]);
  if (!url || broken) return null;
  const on = now?.url === url;
  const name = on ? words.stop : (label ?? words.read);
  return (
    <button
      type="button"
      data-testid="read-to-me"
      data-reading={on ? now.state : undefined}
      // Several lines on one screen can each have a button: a listening child hears which is which.
      aria-label={`${name}: ${text}`}
      onClick={() => (on ? stopReading(url) : startReading(url))}
      className={`flex min-h-12 items-center gap-2 self-start px-4 text-xl font-extrabold ${look}`}
    >
      <svg viewBox="0 0 24 24" className="h-7 w-7 shrink-0" aria-hidden focusable="false">
        {on ? (
          <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" />
        ) : (
          <>
            <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
            <path
              d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
          </>
        )}
      </svg>
      {name}
    </button>
  );
}
