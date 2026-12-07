"use client";

/**
 * "Read to me" (Stage 35): plays a recording of the question, made for this app and served by
 * our own server. Shows nothing until that recording exists (src/questions/read-aloud.ts).
 */
import { useRef } from "react";
import { clipUrl } from "@/questions/read-aloud";

export function ReadToMe({
  text,
  language,
  label,
}: {
  text: string;
  language: "en" | "af";
  label: string;
}) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const url = clipUrl(language, text);
  if (!url) return null;
  return (
    <button
      type="button"
      data-testid="read-to-me"
      onClick={() => {
        audio.current ??= new Audio(url);
        audio.current.currentTime = 0;
        void audio.current.play();
      }}
      className="flex min-h-12 items-center gap-2 rounded-full bg-white px-4 text-xl font-extrabold text-[#2d2670] ring-2 ring-[#8b80e8]/60"
    >
      <span aria-hidden>🔊</span> {label}
    </button>
  );
}
