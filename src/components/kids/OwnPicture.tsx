"use client";

/**
 * "Your question": the picture of the child's own question, as big as the free space allows. The
 * box is measured, so nothing is pushed off a small phone; letters stay 12 px or more.
 */
import { useEffect, useRef, useState } from "react";
import { messagesFor } from "@/i18n";
import type { Visual as VisualData } from "@/practice/visuals";
import { BarGraphSvg, PictoSvg, TableSvg, type Size } from "./LessonGraphs";
import { LessonClock } from "./LessonPics";
import { describe, Visual } from "./Visual";

/** Bars and lines as wide as their box: without a width they would shrink to a thin stripe. */
const STRETCHED = new Set([
  "fractionStrips",
  "fractionBars",
  "barModel",
  "roundLine",
  "numberLine",
]);

export function OwnPicture({ visual, language }: { visual: VisualData; language: string }) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<Size>({ w: 330, h: 190 });
  /** Small pictures (boxes, a place-value table) are made bigger, up to twice; tall ones smaller. */
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const seen = new ResizeObserver(() => {
      const [w, h] = [el.clientWidth || 330, el.clientHeight || 190];
      setSize({ w, h });
      const small = inner.current;
      if (small?.offsetWidth && small.offsetHeight)
        setScale(
          Math.max(0.4, Math.min(2, (w - 8) / small.offsetWidth, (h - 8) / small.offsetHeight)),
        );
    });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  const m = messagesFor(language);
  const drawn = () => {
    switch (visual.kind) {
      case "clock":
        return <LessonClock pic={{ ...visual, rim: [] }} tight />;
      case "barGraph":
        return <BarGraphSvg graph={visual} size={{ w: size.w, h: Math.min(size.h, 300) }} />;
      case "pictograph":
        return (
          <PictoSvg
            graph={visual}
            emoji={m.mq.thingEmoji[visual.thing]}
            size={{ w: size.w, h: size.h }}
            low
          />
        );
      case "table":
        return <TableSvg table={visual} />;
    }
  };
  const own = drawn();
  return (
    <div ref={box} className="relative min-h-40 w-full flex-1">
      <div
        className="absolute inset-0 flex items-center justify-center [&_svg[viewBox]]:max-h-full"
        {...(own ? { role: "img", "aria-label": describe(visual, m) } : {})}
      >
        {own ?? (
          <div
            ref={inner}
            className={STRETCHED.has(visual.kind) ? "w-full" : "max-w-full"}
            style={{ transform: `scale(${scale})` }}
          >
            <Visual visual={visual} language={language} />
          </div>
        )}
      </div>
    </div>
  );
}
