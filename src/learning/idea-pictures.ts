/**
 * Pictures for teaching the fraction ideas (Stage 49b-3). Each picture is a small description in
 * the content file (data/diagnostics/grade6_fractions_ideas.json); this file draws it as plain
 * SVG, made on our own server: no images to download, no external fonts, light on data.
 *
 * DRAFT: the teacher judges whether each picture shows the idea or only decorates it.
 * The same drawings will be used on the child's screen in part 49b-5 and in the review document.
 */
import { z } from "zod";

export type Lang = "en" | "af";
export const Text = z.object({ en: z.string().min(1), af: z.string().min(1) });
export type Text = z.infer<typeof Text>;
/** A label: maths ("3/4") is the same in both languages; words are given in both. */
const Label = z.union([z.string().min(1), Text]);
type Label = z.infer<typeof Label>;
const Frac = z.tuple([z.number().int().min(0), z.number().int().min(1)]);

export const IdeaPicture = z.discriminatedUnion("kind", [
  /** Bars of the same length, each cut into d equal parts, n shaded (n may be 0). */
  z.object({
    kind: z.literal("strips"),
    rows: z
      .array(
        z.object({
          d: z.number().int().min(1).max(24),
          n: z.number().int().min(0),
          label: Label.optional(),
        }),
      )
      .min(1)
      .max(4),
  }),
  /** A number line from 0 to `max`, with tick rows (one per denominator), points and jumps. */
  z.object({
    kind: z.literal("numberLine"),
    max: z.number().int().min(1).max(4),
    ticks: z.array(z.number().int().min(1).max(12)).min(1).max(3),
    /** Write the fractions under the ticks (off when the picture must not give the answer). */
    tickLabels: z.boolean().default(true),
    points: z
      .array(z.object({ at: Frac, label: Label }))
      .max(3)
      .default([]),
    jumps: z
      .array(z.object({ from: Frac, to: Frac }))
      .max(4)
      .default([]),
  }),
  /** Round pizzas (or cakes) cut into d equal slices, n shaded. */
  z.object({
    kind: z.literal("pizzas"),
    pizzas: z
      .array(
        z.object({
          d: z.number().int().min(1).max(12),
          n: z.number().int().min(0),
          label: Label.optional(),
        }),
      )
      .min(1)
      .max(3),
  }),
  /** `groups` equal groups of `per` dots; the first `take` groups are coloured. */
  z.object({
    kind: z.literal("groups"),
    groups: z.number().int().min(1).max(6),
    per: z.number().int().min(1).max(12),
    take: z.number().int().min(0),
    /** Each group also gets half a dot (a share of the ones left over, cut in half). */
    half: z.boolean().default(false),
    label: Label.optional(),
  }),
  /** Red and blue marbles; a ring around the red ones, or around all of them. */
  z.object({
    kind: z.literal("marbles"),
    red: z.number().int().min(0).max(10),
    blue: z.number().int().min(0).max(10),
    ring: z.enum(["none", "red", "all"]).default("none"),
  }),
  /** A bar model: parts with their sizes; some shaded; an optional label over the whole. */
  z.object({
    kind: z.literal("bar"),
    parts: z
      .array(
        z.object({
          size: z.number().positive(),
          label: Label.optional(),
          shaded: z.boolean().default(false),
          colour: z.enum(["teal", "red", "blue"]).default("teal"),
        }),
      )
      .min(1)
      .max(12),
    whole: Label.optional(),
  }),
  /** A 10 by 10 grid, `shaded` squares coloured; `block` shades a 5 by 5 corner instead. */
  z.object({
    kind: z.literal("hundredGrid"),
    shaded: z.number().int().min(0).max(100),
    block: z.boolean().default(false),
  }),
  /** Boxes with a title and words (a story frame, or "3 apples + 2 apples"). */
  z.object({
    kind: z.literal("frame"),
    boxes: z
      .array(z.object({ title: Label, body: Label }))
      .min(1)
      .max(4),
  }),
]);
export type IdeaPicture = z.infer<typeof IdeaPicture>;

const W = 320;
const INK = "#27272a";
const COLOURS = { teal: "#0d9488", red: "#dc2626", blue: "#2563eb" } as const;
const PALE = "#ffffff";
const FONT = `font-family="'Nunito Sans', system-ui, sans-serif"`;

const say = (l: Label | undefined, lang: Lang) =>
  l === undefined ? "" : typeof l === "string" ? l : l[lang];
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const text = (x: number, y: number, s: string, size = 16, anchor = "middle", weight = 700) =>
  s
    ? `<text x="${x}" y="${y}" ${FONT} font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="${INK}">${esc(s)}</text>`
    : "";
const svg = (h: number, body: string, label: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" role="img" aria-label="${esc(label)}">${body}</svg>`;

/** Words wrapped to fit a box (a rough width per letter; good enough for short phrases). */
function wrap(s: string, chars: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of s.split(" ")) {
    if (line && (line + " " + word).length > chars) {
      lines.push(line);
      line = word;
    } else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  return lines;
}

export function drawPicture(p: IdeaPicture, lang: Lang): string {
  switch (p.kind) {
    case "strips": {
      const left = 60,
        width = W - 70,
        h = 34,
        gap = 14;
      const body = p.rows
        .map((r, i) => {
          const y = 8 + i * (h + gap);
          const part = width / r.d;
          const cells = Array.from(
            { length: r.d },
            (_, k) =>
              `<rect x="${left + k * part}" y="${y}" width="${part}" height="${h}" fill="${k < r.n ? COLOURS.teal : PALE}" stroke="${INK}" stroke-width="2"/>`,
          ).join("");
          return cells + text(left - 8, y + h / 2 + 6, say(r.label, lang), 16, "end");
        })
        .join("");
      return svg(8 + p.rows.length * (h + gap), body, "fraction strips");
    }
    case "numberLine": {
      const left = 20,
        right = W - 20,
        len = right - left;
      const x = (f: readonly [number, number]) => left + (f[0] / f[1] / p.max) * len;
      const baseY = 70 + (p.ticks.length - 1) * 22;
      let body = `<line x1="${left}" y1="${baseY}" x2="${right}" y2="${baseY}" stroke="${INK}" stroke-width="2"/>`;
      p.ticks.forEach((d, row) => {
        const y = baseY + row * 0; // all ticks on the one line, rows drawn as labels below
        for (let k = 0; k <= d * p.max; k++) {
          const tx = x([k, d]);
          const whole = k % d === 0;
          body += `<line x1="${tx}" y1="${y - (whole ? 12 : 8)}" x2="${tx}" y2="${y + (whole ? 12 : 8)}" stroke="${INK}" stroke-width="${whole ? 2 : 1.5}"/>`;
          const lbl = whole
            ? String(k / d)
            : p.tickLabels && p.max === 1 && d <= 8
              ? `${k}/${d}`
              : "";
          if (!whole || row === 0)
            body += text(tx, y + 28 + row * 18, lbl, whole ? 15 : 12, "middle", whole ? 700 : 400);
        }
      });
      for (const pt of p.points) {
        const px = x(pt.at);
        body +=
          `<circle cx="${px}" cy="${baseY}" r="7" fill="${COLOURS.red}"/>` +
          text(px, baseY - (p.jumps.length ? 48 : 20), say(pt.label, lang), 16);
      }
      for (const j of p.jumps) {
        const a = x(j.from),
          b = x(j.to),
          mid = (a + b) / 2,
          top = baseY - 34;
        const arrow = b > a ? -1 : 1;
        body += `<path d="M ${a} ${baseY - 6} Q ${mid} ${top} ${b} ${baseY - 6}" fill="none" stroke="${COLOURS.blue}" stroke-width="2.5"/>`;
        body += `<path d="M ${b} ${baseY - 6} l ${arrow * 8} -6 M ${b} ${baseY - 6} l ${arrow * 2} -10" stroke="${COLOURS.blue}" stroke-width="2.5"/>`;
      }
      return svg(baseY + 30 + p.ticks.length * 18, body, "number line");
    }
    case "pizzas": {
      const n = p.pizzas.length,
        r = n === 1 ? 64 : n === 2 ? 58 : 44,
        cy = r + 8;
      const body = p.pizzas
        .map((pz, i) => {
          const cx = (W / n) * (i + 0.5);
          let s = "";
          for (let k = 0; k < pz.d; k++) {
            const a0 = (k / pz.d) * 2 * Math.PI - Math.PI / 2,
              a1 = ((k + 1) / pz.d) * 2 * Math.PI - Math.PI / 2;
            const fill = k < pz.n ? "#f59e0b" : "#fde68a";
            s +=
              pz.d === 1
                ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="2"/>`
                : `<path d="M ${cx} ${cy} L ${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)} A ${r} ${r} 0 0 1 ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)} Z" fill="${fill}" stroke="${INK}" stroke-width="2"/>`;
          }
          return s + text(cx, cy + r + 24, say(pz.label, lang), 18);
        })
        .join("");
      return svg(2 * r + 44, body, "pizzas cut into equal slices");
    }
    case "groups": {
      const gw = (W - 10) / p.groups,
        dot = 9,
        cols = Math.min(p.per, p.groups === 1 ? 6 : 2),
        rows = Math.ceil((p.per + (p.half ? 1 : 0)) / cols);
      const gh = rows * 24 + 16;
      const body = Array.from({ length: p.groups }, (_, g) => {
        const gx = 5 + g * gw;
        const on = g < p.take;
        let s = `<rect x="${gx + 4}" y="6" width="${gw - 8}" height="${gh}" rx="12" fill="${on ? "#ccfbf1" : PALE}" stroke="${on ? COLOURS.teal : INK}" stroke-width="2"/>`;
        for (let k = 0; k < p.per; k++) {
          const cx = gx + gw / 2 + ((k % cols) - (cols - 1) / 2) * 24,
            cy = 6 + 20 + Math.floor(k / cols) * 24;
          s += `<circle cx="${cx}" cy="${cy}" r="${dot}" fill="${on ? COLOURS.teal : "#a1a1aa"}"/>`;
        }
        if (p.half) {
          const k = p.per,
            cx = gx + gw / 2 + ((k % cols) - (cols - 1) / 2) * 24,
            cy = 6 + 20 + Math.floor(k / cols) * 24;
          s += `<path d="M ${cx - dot} ${cy + 3} A ${dot} ${dot} 0 0 1 ${cx + dot} ${cy + 3} Z" fill="#f59e0b" stroke="${INK}" stroke-width="1.5"/>`;
        }
        return s;
      }).join("");
      return svg(
        gh + (p.label ? 40 : 14),
        body + text(W / 2, gh + 34, say(p.label, lang), 16),
        "equal groups of dots",
      );
    }
    case "marbles": {
      const all = [...Array(p.red).fill(COLOURS.red), ...Array(p.blue).fill(COLOURS.blue)];
      const step = Math.min(40, (W - 40) / Math.max(all.length, 1)),
        r = Math.min(14, step / 2 - 2);
      const start = (W - step * all.length) / 2 + step / 2;
      let body = all
        .map(
          (c, i) =>
            `<circle cx="${start + i * step}" cy="40" r="${r}" fill="${c}" stroke="${INK}" stroke-width="1.5"/>`,
        )
        .join("");
      const ring = (from: number, count: number) =>
        `<rect x="${start + from * step - step / 2 + 2}" y="14" width="${count * step - 4}" height="52" rx="26" fill="none" stroke="${INK}" stroke-width="2.5" stroke-dasharray="6 4"/>`;
      if (p.ring === "red" && p.red) body += ring(0, p.red);
      if (p.ring === "all") body += ring(0, all.length);
      return svg(80, body, "red and blue marbles");
    }
    case "bar": {
      const left = 10,
        width = W - 20,
        top = p.whole ? 34 : 10,
        h = 44;
      const total = p.parts.reduce((s, x) => s + x.size, 0);
      let at = left;
      let body = p.whole
        ? `<path d="M ${left} 24 L ${left} 16 L ${left + width} 16 L ${left + width} 24" fill="none" stroke="${INK}" stroke-width="2"/>` +
          text(W / 2, 12, say(p.whole, lang), 15)
        : "";
      for (const part of p.parts) {
        const w = (part.size / total) * width;
        body += `<rect x="${at}" y="${top}" width="${w}" height="${h}" fill="${part.shaded ? COLOURS[part.colour] : PALE}" stroke="${INK}" stroke-width="2"/>`;
        const lbl = say(part.label, lang);
        if (lbl)
          body += `<text x="${at + w / 2}" y="${top + h / 2 + 6}" ${FONT} font-size="${w < 40 ? 11 : 15}" font-weight="700" text-anchor="middle" fill="${part.shaded ? "#ffffff" : INK}">${esc(lbl)}</text>`;
        at += w;
      }
      return svg(top + h + 10, body, "bar model");
    }
    case "hundredGrid": {
      const size = 20,
        left = (W - size * 10) / 2;
      let body = "";
      for (let row = 0; row < 10; row++)
        for (let col = 0; col < 10; col++) {
          const on = p.block
            ? row < 5 && col < 5 && row * 5 + col < p.shaded
            : row * 10 + col < p.shaded;
          body += `<rect x="${left + col * size}" y="${4 + row * size}" width="${size}" height="${size}" fill="${on ? COLOURS.teal : PALE}" stroke="${INK}" stroke-width="1"/>`;
        }
      return svg(size * 10 + 8, body, "hundred grid");
    }
    case "frame": {
      const bw = W - 20;
      let y = 6;
      let body = "";
      for (const b of p.boxes) {
        const lines = wrap(say(b.body, lang), 34);
        const h = 30 + lines.length * 20;
        body += `<rect x="10" y="${y}" width="${bw}" height="${h}" rx="10" fill="#f0fdfa" stroke="${COLOURS.teal}" stroke-width="2"/>`;
        body += text(22, y + 20, say(b.title, lang), 13, "start", 800);
        lines.forEach((l, i) => (body += text(22, y + 42 + i * 20, l, 16, "start", 600)));
        y += h + 8;
      }
      return svg(y, body, "story frame");
    }
  }
}
