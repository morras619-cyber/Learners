"use client";
/**
 * A pinned sticky note (the shared Sketchbook part for every choice; founder, 24 December
 * 2026: "the sticky notes should be there"). Put it in a <ul className={sk.grid}> <li>.
 *
 * Tapped, it wiggles on its pin for a moment and then does its job: opens its page (href),
 * submits its form (submit, inside a <form> with a server action), or runs onPress. With
 * reduced motion it acts at once. A new tab or window (Ctrl, Cmd or Shift click) opens as usual.
 */
import { useRouter } from "next/navigation";
import { useState, type MouseEvent, type ReactNode } from "react";
import sk from "./sketch.module.css";

/** The note colours, in the order a grid uses them. */
export const NOTE_COLOURS = ["mint", "amber", "lavender", "coral", "white", "yellow"] as const;
/** How long a tapped note wiggles before it acts. */
export const WIGGLE_MS = 280;

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Common = {
  /** Position in its grid: picks the colour. */
  index: number;
  children: ReactNode;
  className?: string;
  id?: string;
  "aria-label"?: string;
  "aria-haspopup"?: "dialog";
  /** Extra data-* attributes for tests and styling. */
  data?: Record<string, string>;
};

export type StickyNoteProps = Common &
  ({ href: string } | { submit: true } | { onPress: () => void });

export function StickyNote(props: StickyNoteProps) {
  const router = useRouter();
  const [tapped, setTapped] = useState(false);
  const { index, children, className, id, data } = props;
  const attrs = {
    id,
    "aria-label": props["aria-label"],
    "aria-haspopup": props["aria-haspopup"],
    className: `${sk.note} ${sk[NOTE_COLOURS[index % NOTE_COLOURS.length]]} ${className ?? ""}`,
    "data-tapped": tapped ? "" : undefined,
    ...Object.fromEntries(Object.entries(data ?? {}).map(([k, v]) => [`data-${k}`, v])),
  };
  // Wiggle, then act. A second tap during the wiggle restarts it.
  const wiggle = (then: () => void) => {
    if (calm()) return then();
    setTapped(false);
    requestAnimationFrame(() => setTapped(true));
    window.setTimeout(() => {
      setTapped(false);
      then();
    }, WIGGLE_MS);
  };

  if ("href" in props) {
    const href = props.href;
    const open = (e: MouseEvent<HTMLAnchorElement>) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      wiggle(() => {
        // An open panel would stay in front of the next page while Next keeps this page alive
        // in the background, so close any first.
        document.querySelectorAll("dialog[open]").forEach((d) => (d as HTMLDialogElement).close());
        router.push(href);
      });
    };
    return (
      <a href={href} {...attrs} onClick={open}>
        {children}
      </a>
    );
  }
  if ("submit" in props) {
    const send = (e: MouseEvent<HTMLButtonElement>) => {
      const button = e.currentTarget;
      if (calm() || !button.form) return;
      e.preventDefault();
      wiggle(() => button.form?.requestSubmit(button));
    };
    return (
      <button type="submit" {...attrs} onClick={send}>
        {children}
      </button>
    );
  }
  const press = props.onPress;
  return (
    <button type="button" {...attrs} onClick={() => wiggle(press)}>
      {children}
    </button>
  );
}
