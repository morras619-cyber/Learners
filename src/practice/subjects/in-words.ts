/**
 * A subject lesson without its pictures: the picture in words, and the same choices as cards. The phone
 * app shows this with the lesson screen it already has; a child who listens to the page hears the same
 * description (`sceneWords`).
 */
import type { Card, WordStep } from "../words/lesson";
import { formatNumber } from "../numbers";
import { breakAt, conducts, works, type CircuitScene } from "./circuit";
import type { Living } from "./food";
import { endOf, marksOf } from "./history";
import { lifts, PLANK } from "./lever";
import { outOf, rand, sum, type Entry } from "./money";
import { cmOf } from "./scale";
import { at, next } from "./town";
import type { Lang, Scene, SubjectStep } from "./types";
import { SAY_AF, SAY_EN } from "./scene-words";
import { AF } from "./words-af";
import { EN } from "./words-en";

/** What the picture shows, in a few short lines. It never says what the child has to find out. */
export function sceneLines(scene: Scene, lang: Lang): string[] {
  const t = lang === "af" ? SAY_AF : SAY_EN;
  const circuit = (c: CircuitScene): string[] => {
    const stop = breakAt(c);
    return [
      t.parts(t.device[c.device], c.cell === "flat"),
      c.switch ? (c.switch === "open" ? t.open : t.closed) : "",
      c.test === "air"
        ? `${t.empty}${c.ready ? ` ${t.ready(t.item[c.ready])}` : ""}`
        : c.test
          ? t.holds(t.item[c.test])
          : "",
      c.sameEnd ? t.sameEnd : "",
      stop === "right" && c.broken ? t.gapRight : "",
      stop === "left" && c.broken ? t.gapLeft : "",
      stop === "device" ? t.loose : "",
      works(c) ? t.on[c.device] : t.off[c.device],
    ].filter(Boolean);
  };
  const list = (all: Entry[]) => all.map((e) => t.entry(e.name, rand(e.amount))).join(", ");
  switch (scene.kind) {
    case "circuit":
      return circuit(scene);
    case "trio":
      return scene.items.map((c, i) =>
        [
          `${i + 1}:`,
          c.sameEnd ? t.sameEnd : c.broken === "device" ? t.loose : c.broken ? t.gapRight : t.whole,
          scene.shown ? (works(c) ? t.on.bulb : t.off.bulb) : "",
        ]
          .filter(Boolean)
          .join(" "),
      );
    case "results":
      return scene.items.map((x) => `${x.text}: ${conducts(x.item) ? t.lit : t.unlit}`);
    case "pair":
      return scene.items.map(
        (x) => x.text + (scene.shown ? `: ${conducts(x.item) ? t.lit : t.unlit}` : ""),
      );
    case "chain":
      return [scene.boxes.map((b) => `${b.text ?? "…"} (${b.role})`).join(" → ")];
    case "town":
      return [
        t.town(scene.places.map((p) => t.place(p.name, ...across(p.block))).join("; ")),
        scene.walker ? t.walker(...across(scene.walker)) : "",
        scene.compass ? t.north : "",
      ].filter(Boolean);
    case "rose":
      return [t.rose(scene.placed.map((d) => scene.letters[d]).join(", "))];
    case "scale": {
      const { per, real, counted, bar, strip } = scene;
      const cm = String(cmOf(scene));
      return [
        t.scale(formatNumber(per)),
        real !== undefined && counted === undefined
          ? t.real(formatNumber(real))
          : bar !== undefined
            ? t.mark(cm)
            : strip
              ? t.strip(String(strip.marks))
              : t.line(cm, counted === undefined ? "0" : String(counted)),
      ];
    }
    case "time": {
      const on = [...scene.events].sort((a, b) => a.year - b.year);
      const say = (list: typeof on) =>
        list.map((e) => `${scene.names[e.key]} ${e.year}`).join(", ");
      const off = (scene.cards ?? []).filter((c) => !on.some((e) => e.key === c.key));
      return [
        scene.bare ? t.timeBare : t.time(String(scene.from), String(endOf(scene))),
        scene.bare ? "" : t.timeMarks(marksOf(scene).join(", ")),
        on.length ? t.onLine(say(on)) : "",
        off.length ? t.cards(say(off)) : "",
        scene.loose ? t.noYear(scene.loose) : "",
      ].filter(Boolean);
    }
    case "street":
      return scene.items.map((x) =>
        t.street(x.letter, x.has.map((k) => scene.names[k]).join(", ")),
      );
    case "drawing":
      return [t.drawing(String(scene.year))];
    case "pot":
      return [t.pot];
    case "pages":
      return scene.pages.map((p) => `${p.title}: "${p.text}"`);
    case "sign":
      return [t.sign(...scene.names)];
    case "cards":
      return [list(scene.cards)];
    case "sheet": {
      const { heads, totals, cut } = scene;
      const crossed = scene.out.find((e) => e.id === cut);
      const comes = totals === "none" ? "" : t.total(rand(sum(scene.income)));
      const goes = totals === "both" ? t.total(rand(outOf(scene))) : "";
      return [
        `${heads[0]}: ${list(scene.income)}${comes}`,
        `${heads[1]}: ${list(scene.out)}${goes}`,
        crossed ? t.crossed(crossed.name) : "",
      ].filter(Boolean);
    }
    case "bar":
      return [t.bar(rand(scene.income), list(scene.blocks)), scene.free ? t.free : ""].filter(
        Boolean,
      );
    case "lever": {
      const bricks = (lang === "af" ? AF : EN).lever.bricks;
      const { load, effort, pivot, moved } = scene;
      return [
        effort ? t.lever(bricks(load), bricks(effort)) : t.noEffort(bricks(load)),
        pivot === undefined ? t.noPivot : t.pivotAt(pivot, PLANK - pivot),
        ...(moved
          ? [
              moved.load !== "?"
                ? t.wentUp(moved.load)
                : pivot! * 2 < PLANK
                  ? t.movedLess
                  : t.movedMore,
            ]
          : [lifts(scene) && scene.tried ? t.up : t.down]),
      ];
    }
    case "food": {
      const names = (xs: Living[]) => xs.map((x) => scene.names[x]);
      const { chain, arrows, gone, sun } = scene;
      const loose = scene.loose.filter((x) => x !== null);
      return [
        chain.length === 0
          ? ""
          : arrows
            ? t.chain(names(chain).join(" → "))
            : t.row(names(chain).join(", ")),
        loose.length ? t.table(names(loose).join(", ")) : "",
        gone ? t.gone(scene.names[gone]) : "",
        sun ? t.sun : "",
      ].filter(Boolean);
    }
    case "levers":
      return scene.items.map((x, i) => t.oneOf(i + 1, x.pivot, PLANK - x.pivot));
    case "tool":
      return [t.tools[scene.tool]];
    case "build":
      return [
        t.stick(scene.places.map((p, i) => t.spot(i + 1, p ? scene.names[p] : t.bare)).join(", ")),
      ];
  }
}

/** "5 across, 1 down": where it is, without the name of the block that the child has to find. */
const across = (block: string): [string, string] => {
  const { c, r } = at(block);
  return [String(c + 1), String(r + 1)];
};
const card = (text: string, fits: boolean, reply: string): Card => ({ text, fits, reply });

/** The same steps for a screen without drawings: say, show in words, and cards to tap. */
export function asWordSteps(steps: SubjectStep[], lang: Lang): WordStep[] {
  return steps.map(({ ask, scene, do: act, say, note }) => {
    if (!scene || !act) return { say: ask };
    const show = [...sceneLines(scene, lang), ...(note?.always ? [note.always] : [])];
    const cards = (list: Card[]): WordStep => ({
      say: ask,
      show,
      act: { kind: "try", cards: list },
    });
    switch (act.kind) {
      case "guess":
        // Both are only a guess; each reply says what happened.
        return cards(act.options.map((o) => card(o.text, true, o.reply)));
      case "pick":
        return cards(
          act.options.map((o, i) =>
            card(o.text, i === act.right, i === act.right ? say! : o.reply),
          ),
        );
      case "spots": {
        // Never more than four cards: the right one and its first neighbours.
        const right = act.spots.findIndex((s) => s.id === act.right);
        const from = Math.max(0, Math.min(right - (right % 3), act.spots.length - 4));
        return cards(
          act.spots
            .slice(from, from + 4)
            .map((s) => card(s.label, s.id === act.right, s.id === act.right ? say! : s.reply)),
        );
      }
      case "trace": {
        const last = act.frames.length - 1;
        return {
          say: ask,
          show,
          act: {
            kind: "order",
            cards: act.frames.map((f, i) => ({
              ...card(act.spots.find((s) => s.id === f.tap)!.label, true, f.say),
              ...(i > 0 && { early: act.spots.find((s) => s.id === act.frames[last].tap)!.reply }),
            })),
          },
        };
      }
      case "walk": {
        const start = scene.kind === "town" ? scene.walker! : "";
        const good = act.buttons.filter((b) => towards(start, act.goal).includes(b.dir));
        return cards(
          act.buttons.map((b) =>
            card(
              b.label,
              good.includes(b),
              good.includes(b) ? say! : (act.at[next(start, b.dir) ?? ""] ?? act.edge),
            ),
          ),
        );
      }
    }
  });
}
/** The first directions that bring you closer. */
function towards(from: string, to: string): string[] {
  const [x, y] = [
    to.charCodeAt(0) - from.charCodeAt(0),
    Number(to.slice(1)) - Number(from.slice(1)),
  ];
  return [x > 0 && "E", x < 0 && "W", y > 0 && "S", y < 0 && "N"].filter((d) => d !== false);
}
