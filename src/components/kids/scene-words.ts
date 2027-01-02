/** What a tutor picture shows, in words, for a child who listens to the page (screen reader). */
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import { howTo2For } from "@/i18n/how-to-2";
import { formatNumber as f } from "@/practice/numbers";
import { placesOf } from "@/practice/place-names";
import type { Scene } from "@/practice/tutor";
import { describe } from "./Visual";

/** `sayOnes`: Grades 1 to 3 say "ones", not "units". Empty when there is nothing to add. */
export function describeScene(scene: Scene, language: string, sayOnes = false): string {
  const m = messagesFor(language);
  const words = howToMessagesFor(language);
  const p = words.picture;
  const gap = (text: string) => (text === "□" ? p.gap : text);
  switch (scene.kind) {
    case "lines": {
      const said = scene.lines
        .map((l) =>
          l
            .map((t) => t.text.replace(/^[\u2009\u00a0]+/, "")) // spaces that only line numbers up
            .filter((t) => t !== "")
            .join(" "),
        )
        .filter((t) => t.trim() !== "")
        .join(". ");
      // A row of numbers with some of them lit up: say which.
      const all = scene.lines.flat();
      const lit = all.filter((t) => t.tone === "answer").map((t) => t.text);
      const some = scene.lines.length === 1 && lit.length > 0 && lit.length < all.length;
      return some ? `${said}. ${p.marked(lit.join(", "))}` : said;
    }
    case "visual":
      return describe(scene.visual, m);
    case "jumps": {
      const seen = scene.stops.slice(1, scene.shown + 1).map(f);
      return p.lineFrom(f(scene.stops[0])) + (seen.length ? ` ${p.jumpTo(seen.join(", "))}` : "");
    }
    case "ruler": {
      const ends = [scene.from, scene.to].map(
        (at) => scene.marks.find((x) => x.at === at)?.label ?? f(at),
      );
      const marks = scene.marks
        .filter((x) => x.label !== "" && x.at !== scene.from && x.at !== scene.to)
        .sort((a, b) => a.at - b.at)
        .map((x) => gap(x.label));
      return p.ruler(gap(ends[0]), gap(ends[1]), marks.join(", "));
    }
    case "chart": {
      const names = sayOnes ? [words.ones, ...placesOf(m).slice(1)] : placesOf(m);
      const rows = scene.numbers.map((n) => {
        const digits = String(n);
        const parts = [...digits].map((d, i) =>
          `${names[digits.length - 1 - i] ?? ""} ${d}`.trim(),
        );
        return `${f(n)}: ${parts.join(", ")}`;
      });
      const look = scene.highlight === undefined ? "" : ` ${p.lookAt(names[scene.highlight])}`;
      return p.table(rows.join(". ")) + look;
    }
    case "dots":
      return p.rows(f(scene.rows), f(scene.cols));
    case "groups":
      return p.groups(
        f(Math.floor(scene.total / scene.size)),
        f(scene.size),
        f(scene.total % scene.size),
      );
    case "bar":
      return p.bar(f(scene.d), f(scene.a), f(scene.b));
    case "area": {
      const { block, blocks } = howTo2For(m).picture;
      const parts = scene.rowParts.flatMap((r) => scene.colParts.map((c) => [r, c] as const));
      const said = parts.map(([r, c], i) =>
        block(f(r), f(c), i < scene.filled ? f(r * c) : undefined),
      );
      return blocks(said.join(". "));
    }
    case "anim":
      return ""; // the words of the step say it all
  }
}
