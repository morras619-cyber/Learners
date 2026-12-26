/**
 * Story sums (Grades 1-6): what do we know, see it as a picture, then the sum, then check. Never
 * "look for the word that tells you the sum": the picture shows why it is that sum.
 */
import { pick, randomInt } from "../numbers";
import type { Scene, Step } from "../tutor";
import type { DoStep } from "./act";
import { biggest, f, jumps, line, numbersIn, say, search } from "./kit";
import type { HowTo, Setting } from "./kit";

type Op = "+" | "−" | "×" | "÷";
const OPS: Op[] = ["+", "−", "×", "÷"];
type Params = { groupMax?: number; tables?: number[]; divisors?: number[] } | null;

/** Which sum the child's story needs, and whether it may use the signs × and ÷ yet. */
function readStory(s: Setting): { op: Op; signs: boolean } | null {
  for (const op of OPS) if (s.own.says[0] === s.m.mq.whatHappens(op)) return { op, signs: true };
  for (const op of ["×", "÷"] as const)
    if (s.own.says[0] === s.m.mq.whatHappensWords(op)) return { op, signs: false };
  return null;
}

/** Both parts of the child's × or ÷ are at most 10: groups can be drawn, and tables are enough. */
function fitsTables(s: Setting, op: "×" | "÷"): boolean {
  const [a, b] = numbersIn(s.own.prompt);
  return op === "×" ? a <= 10 && b <= 10 : b <= 10 && a / b <= 10;
}

/** Up to a round number first, then the rest. */
function viaTen(from: number, to: number): number[] {
  const round = Math.ceil(from / 10) * 10;
  return round > from && round < to ? [from, round, to] : [from, to];
}

export function howToStory(s: Setting): HowTo | null {
  const { m, rng } = s;
  const story = readStory(s);
  if (!story) return null;
  const h = s.h.story;
  const { op, signs } = story;
  const params = s.params as Params;
  const max = biggest(s.params, 20);
  // A small picture shows what a × or ÷ story means, not how to work out 247 ÷ 19. Beyond the
  // times tables the template's own lesson stays (a real method is still to be written).
  if ((op === "×" || op === "÷") && !fitsTables(s, op)) return null;
  const money = /R\d/.test(s.own.prompt);
  const who = pick(rng, m.mq.names);
  const thing = pick(rng, m.mq.storyThings);
  const amount = (n: number) => (money ? `R${f(n)}` : `${f(n)} ${thing}`);
  const notOwn = (answer: number) => String(answer) !== s.own.answer;

  if (op === "+" || op === "−") {
    const top = Math.min(18, max);
    const got = search(() => {
      const whole = randomInt(rng, Math.max(3, Math.min(11, top - 4)), top);
      const part = randomInt(rng, 2, Math.min(op === "+" ? 12 : 9, whole - 1));
      const other = whole - part;
      if (other < 2 && max > 5) return null;
      // Adding on is easiest from the bigger part.
      if (op === "+" && other > part) return null;
      return notOwn(op === "+" ? whole : other) ? { whole, part, other } : null;
    });
    if (!got) return null;
    const { whole, part, other } = got;
    const add = op === "+";
    const stops = viaTen(part, whole);
    const sizes = stops.slice(1).map((x, i) => x - stops[i]);
    const jumpSteps: Step[] = sizes.map((k, i) =>
      say(h.jumpTo(f(k), f(stops[i + 1])), jumps(stops, i + 1)),
    );
    if (add) {
      const sum = `${f(part)} + ${f(other)} = ${f(whole)}`;
      const picture: Scene = { kind: "bar", d: whole, a: part, b: other };
      return {
        prompt: money
          ? m.mq.storyAddMoney(who, f(part), f(other))
          : m.mq.storyAdd(who, f(part), f(other), thing),
        answer: String(whole),
        steps: [
          say(
            h.addKnow(amount(part), money ? amount(other) : f(other)),
            line(`${f(part)}   ${f(other)}`),
          ),
          say(h.addPicture(f(part), f(other)), picture),
          say(h.addWhy(sum), picture),
          say(h.addCheck(f(whole), f(part)), line(sum)),
          say(h.yoursBar),
        ],
        another: [
          say(h.onFrom(f(part), f(other)), jumps(stops, 0)),
          ...jumpSteps,
          say(h.landed(f(whole)), jumps(stops)),
          say(h.yoursLine),
        ],
      };
    }
    const sum = `${f(whole)} − ${f(part)} = ${f(other)}`;
    const picture: Scene = { kind: "visual", visual: { kind: "barModel", part, total: whole } };
    return {
      prompt: money
        ? m.mq.storySubMoney(who, f(whole), f(part))
        : m.mq.storySub(who, f(whole), f(part), thing),
      answer: String(other),
      steps: [
        say(
          h.subKnow(amount(whole), money ? amount(part) : f(part)),
          line(`${f(whole)}   ${f(part)}`),
        ),
        say(h.subPicture(f(whole), f(part)), picture),
        say(h.subWhy(sum), picture),
        say(h.subCheck(`${f(other)} + ${f(part)} = ${f(whole)}`), line(sum)),
        say(h.yoursBar),
      ],
      another: [
        say(h.upFrom(f(part), f(whole)), jumps(stops, 0)),
        ...jumpSteps,
        say(
          h.jumpsMake(sizes.length > 1 ? `${sizes.map(f).join(" + ")} = ${f(other)}` : f(other)),
          jumps(stops),
        ),
        say(h.yoursLine),
      ],
    };
  }

  const cap = Math.min(20, params?.groupMax ?? max, max);
  if (op === "×") {
    const sizes = (params?.tables ?? [2, 3, 4, 5]).filter((t) => t <= 5 && 2 * t <= cap);
    const got = search(() => {
      const b = pick(rng, sizes.length ? sizes : [2]);
      const a = randomInt(rng, 2, Math.max(2, Math.min(4, Math.floor(cap / b))));
      return a * b <= cap && notOwn(a * b) ? { a, b } : null;
    });
    if (!got) return null;
    const { a, b } = got;
    const again = `${Array.from({ length: a }, () => f(b)).join(" + ")} = ${f(a * b)}`;
    const rows: Scene = { kind: "dots", rows: a, cols: b };
    const stops = Array.from({ length: a + 1 }, (_, i) => i * b);
    return {
      prompt: money ? m.mq.storyTimesMoney(who, f(a), f(b)) : m.mq.storyTimes(f(a), f(b), thing),
      answer: String(a * b),
      steps: [
        say(h.timesKnow(f(a), amount(b)), line(`${f(a)}   ${f(b)}`)),
        say(h.timesPicture(f(b)), rows),
        say(h.timesWhy(f(b), again), rows),
        ...(signs ? [say(h.timesSign(`${f(a)} × ${f(b)} = ${f(a * b)}`), rows)] : []),
        say(h.yoursTimes),
      ],
      another: [
        say(h.groupJumps(f(b), f(a)), jumps(stops, 0)),
        ...stops.slice(1).map((x, i) => say(h.jumpTo(f(b), f(x)), jumps(stops, i + 1))),
        say(h.yoursJumps),
      ],
    };
  }

  const kids = (params?.divisors ?? params?.tables ?? [2, 3, 4, 5]).filter(
    (d) => d >= 2 && d <= 5 && 2 * d <= cap,
  );
  const got = search(() => {
    const k = pick(rng, kids.length ? kids : [2]);
    const r = randomInt(rng, 2, Math.max(2, Math.min(5, Math.floor(cap / k))));
    return k * r <= cap && notOwn(r) ? { k, r } : null;
  });
  if (!got) return null;
  const { k, r } = got;
  const n = k * r;
  const back = `${Array.from({ length: k }, () => f(r)).join(" + ")} = ${f(n)}`;
  const sharers = money ? h.friends : h.children;
  const rounds = (total: number): Scene => ({ kind: "groups", total, size: k });
  // The picture is dealing, one each per round, not making groups of k.
  const deal = (text: string, total: number): DoStep => ({ ...say(text, rounds(total)), share: k });
  const stops = Array.from({ length: r + 1 }, (_, i) => i * k);
  const [ownThings, ownKids] = numbersIn(s.own.prompt);
  const left = ownThings % ownKids > 0 ? [say(h.yoursLeft)] : [];
  return {
    prompt: money ? m.mq.storyShareMoney(f(n), f(k)) : m.mq.storyShare(f(n), thing, f(k)),
    answer: String(r),
    steps: [
      say(h.shareKnow(amount(n), f(k), sharers), line(`${f(n)}   ${f(k)}`)),
      deal(h.shareRound(f(k), sharers), k),
      deal(h.shareAgain(f(r), f(n)), n),
      deal(h.shareWhy(f(r), sharers), n),
      ...(signs ? [deal(h.timesSign(`${f(n)} ÷ ${f(k)} = ${f(r)}`), n)] : []),
      say(h.shareCheck(back), line(back)),
      say(h.yoursShare),
      ...left,
    ],
    another: [
      say(h.shareJumps(f(k), f(n)), jumps(stops, 0)),
      ...stops.slice(1).map((x, i) => say(h.jumpTo(f(k), f(x)), jumps(stops, i + 1))),
      say(h.countJumps(f(r), sharers), jumps(stops)),
      say(h.yoursJumps),
    ],
  };
}
