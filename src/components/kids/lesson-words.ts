/**
 * Every word a hands-on lesson says about its pictures and taps, in one place: the website's lesson
 * (TutorDo.tsx) and the phone app's (src/lib/mobile-lesson.ts) both ask here, so they cannot differ.
 */
import { messagesFor } from "@/i18n";
import { doItMessagesFor, type DoItMessages } from "@/i18n/do-it";
import { howToMessagesFor } from "@/i18n/how-to";
import { howTo2For } from "@/i18n/how-to-2";
import { blocksOf, type Act, type Pic } from "@/practice/how-to/act";
import type { Option } from "@/practice/how-to/wrong-ideas";
import { formatNumber as f } from "@/practice/numbers";
import { describeScene } from "./scene-words";

/** The picture in words, and what the step points at in it. */
export function describePic(pic: Pic, language: string, sayOnes: boolean): string {
  const words = picWords(pic, language, sayOnes);
  const { mark } = pic;
  const texts = !mark
    ? []
    : mark.on === "spans"
      ? mark.spans.map((x) => x.text)
      : mark.on === "called"
        ? mark.names
        : mark.on === "cols"
          ? [...(mark.jumps ?? []).map((x) => x.text), ...(mark.text ? [mark.text] : [])]
          : "text" in mark && mark.text
            ? [mark.text]
            : [];
  const { shown } = howTo2For(messagesFor(language)).picture;
  if (!texts.length) return words;
  const { gap } = howToMessagesFor(language).picture;
  return `${words} ${shown(texts.join(", ").replace(/□/g, gap))}`;
}
function picWords(pic: Pic, language: string, sayOnes: boolean): string {
  const p = doItMessagesFor(language).picture;
  const inBlocks = (b: { hundreds: number; tens: number; ones: number }) =>
    p.blocks(f(b.hundreds), f(b.tens), f(b.ones));
  const more = howTo2For(messagesFor(language)).picture;
  switch (pic.kind) {
    case "drawn":
      return pic.alt.replaceAll("{n}", f(pic.lit));
    case "clock": {
      const { hour, minute, rim } = pic;
      const clock = { kind: "clock" as const, hour, minute };
      const words = describeScene({ kind: "visual", visual: clock }, language);
      return rim.length ? `${words} ${more.rim(rim.map((x) => f(x.n)).join(", "))}` : words;
    }
    case "parts":
      return more.parts(f(pic.total), f(pic.part), pic.open ? "?" : f(pic.total - pic.part));
    case "joined":
      return more.joined(pic.parts.map((x) => x.label).join(", "));
    case "stars":
      return describeScene(
        { kind: "visual", visual: { kind: "objects", count: pic.n, thing: "star" } },
        language,
      );
    case "graph":
    case "picto":
      return describeScene({ kind: "visual", visual: pic.graph }, language);
    case "graphPiece": {
      const { graph, bar, counted, from, worth } = pic;
      const words = describeScene({ kind: "visual", visual: graph }, language);
      const run = Array.from({ length: counted }, (_, i) =>
        f(worth ? (from + i + 1) * worth : i + 1),
      );
      return run.length ? `${words} ${more.piece(graph.bars[bar].label, run.join(", "))}` : words;
    }
    case "jumps": {
      const words = describeScene(pic, language);
      const seen = pic.notes?.slice(0, pic.shown + 1);
      return seen ? `${words} ${more.times(seen.join(", "))}` : words;
    }
    case "sharing":
      return p.sharing(f(pic.kids), f(pic.rounds), f(pic.total - pic.kids * pic.rounds));
    case "grouping": {
      const done = Math.min(pic.total, pic.made * pic.size);
      const loose = pic.total - done;
      const groups = describeScene({ kind: "groups", total: done, size: pic.size }, language);
      return [pic.made > 0 ? groups : "", loose > 0 ? p.dots(f(loose)) : ""].join(" ").trim();
    }
    case "plates": {
      const { count, filled, size, said = 0, total } = pic;
      const run = Array.from({ length: said }, (_, i) => f((i + 1) * size)).join(", ");
      const words = p.plates(f(count), f(filled), f(size));
      return run || total ? `${words} ${p.said(run || total!)}` : words;
    }
    case "blocks":
      return `${pic.text}. ${inBlocks(pic.blocks)}`;
    case "areaGap":
      return "";
    default: {
      const blocks = blocksOf(pic);
      const words = describeScene(pic, language, sayOnes).replace(
        /□/g,
        howToMessagesFor(language).picture.gap,
      );
      return blocks ? `${words}. ${inBlocks(blocks)}` : words;
    }
  }
}

/** What the child is asked to do, in one short line. */
export function askWords(act: Exclude<Act, { kind: "look" }>, words: DoItMessages): string {
  if (act.kind === "tap") return words.tap[act.ask](act.n ?? "");
  const q = act.question;
  switch (act.ask) {
    case "box":
      return q
        ? q.includes("□")
          ? `${q.replace(/ /g, "\u00a0")} ${words.pick.box}`
          : q
        : words.pick.box;
    case "near":
      return words.pick.near(q ?? "");
    case "digit":
      return `${q} ${words.tapIt}`;
    case "find":
      return q ? `${q} ${words.tapIt}` : words.pick.find;
    case "bar":
      return `${q} ${words.pick.bar}`;
    default:
      return words.pick[act.ask];
  }
}

/** What is said after a wrong tap: why that answer does not fit. Nothing for the right one. */
export const replyWords = (o: Option, words: DoItMessages): string | undefined =>
  o.tip ?? (o.why && words.why[o.why](o.n ?? "", o.m ?? ""));
