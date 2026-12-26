/**
 * Story sums (Grades 1-6): what do we know, see it as a picture, then the sum, then check. Never
 * "look for the word that tells you the sum": the picture shows why it is that sum.
 */
import { pick, randomInt } from "../numbers";
import type { Scene, Step } from "../tutor";
import type { DoStep } from "./act";
import { biggest, f, jumps, line, lines, numbersIn, say, search, tok } from "./kit";
import type { HowTo, Setting } from "./kit";
import { bothKnown } from "./kit-2";
import { words6 } from "./kit-6";
import { howToDivide } from "./divide";
import { howToMultiply } from "./multiply";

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
  return op === "×" ? a <= 10 && b <= 10 : b <= 10 && Math.floor(a / b) <= 10;
}

/** Two numbers of the story under each other: on one line "15 5" reads as one number. */
const two = (a: number, b: number): Scene => lines([tok(a)], [tok(b)]);

/** Up to a round number first, then the rest. */
function viaTen(from: number, to: number): number[] {
  const round = Math.ceil(from / 10) * 10;
  return round > from && round < to ? [from, round, to] : [from, to];
}

/** The first jump, and then all the others: they are the same jump again. */
function jumpAll(h: Setting["h"]["story"], k: number, stops: number[], hide = false): Step[] {
  return [
    say(h.jumpTo(f(k), f(stops[1])), jumps(stops, 1, hide)),
    ...(stops.length > 2
      ? [
          say(
            h.jumpOn(f(k), stops.slice(2).map(f).join(", ")),
            jumps(stops, stops.length - 1, hide),
          ),
        ]
      : []),
  ];
}

/** Beyond the times tables: which sum it is, and then the lesson for that sum. */
function bigStory(s: Setting, op: "×" | "÷"): HowTo | null {
  const { m, rng } = s;
  const w = words6(s).story;
  const [a, b] = numbersIn(s.own.prompt);
  const own = { ...s.own, prompt: `${f(a)} ${op} ${f(b)} = □` };
  const most = Math.max(biggest(s.params, 20), a, b, numbersIn(s.own.answer)[0]);
  const x = search(() => {
    const made = (op === "×" ? howToMultiply : howToDivide)({ ...s, own, params: null });
    return made && made.steps.length < 7 && numbersIn(made.answer)[0] <= most ? made : null;
    // Each try is a whole lesson: a few are enough, or the page would have to wait.
  }, 6);
  if (!x) return null;
  const [p, q] = numbersIn(x.prompt);
  const money = /R\d/.test(s.own.prompt);
  const sum = `${f(p)} ${op} ${f(q)}`;
  const thing = pick(rng, m.mq.storyThings);
  const prompt =
    op === "×"
      ? money
        ? m.mq.storyTimesMoney(pick(rng, m.mq.names), f(p), f(q))
        : m.mq.storyTimes(f(p), f(q), thing)
      : money
        ? m.mq.storyShareMoney(f(p), f(q))
        : m.mq.storyShare(f(p), thing, f(q));
  const first =
    op === "×"
      ? w.times(f(p), money ? `R${f(q)}` : f(q), sum)
      : w.share(
          money ? `R${f(p)}` : f(p),
          f(q),
          (money ? s.h.story.friends : s.h.story.children).many,
          sum,
        );
  return {
    ...x,
    prompt,
    steps: [say(first, line(sum)), ...x.steps.slice(0, -1), say(w.yours)],
  };
}

export function howToStory(s: Setting): HowTo | null {
  const { m, rng } = s;
  const story = readStory(s);
  if (!story) return null;
  const h = s.h.story;
  const { op, signs } = story;
  const params = s.params as Params;
  const max = biggest(s.params, 20);
  if ((op === "×" || op === "÷") && !fitsTables(s, op)) return bigStory(s, op);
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
      if ((other < 2 || other === part) && max > 5) return null; // 12 − 6 = 6: which 6 is it?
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
      say(
        // Adding: the second jump is what is left of the number we add.
        add && i === 1
          ? h.otherJump(f(other), f(sizes[0]), f(k), f(stops[2]))
          : h.jumpTo(f(k), f(stops[i + 1])),
        jumps(stops, i + 1, !add),
      ),
    );
    const [ownFirst, ownSecond] = numbersIn(s.own.prompt);
    const ownStops = add ? viaTen(ownFirst, ownFirst + ownSecond) : viaTen(ownSecond, ownFirst);
    // R203 + R6 885 is the same story as R8 + R6, but nobody jumps that far on a line.
    const big = Math.max(ownFirst, ownSecond) > 20 && h.yoursBig(op === "+");
    const yoursLine = say(big || (ownStops.length > 2 ? h.yoursTen : h.yoursFar));
    if (add) {
      const sum = `${f(part)} + ${f(other)} = ${f(whole)}`;
      const picture: Scene = { kind: "bar", d: whole, a: part, b: other };
      return {
        prompt: money
          ? m.mq.storyAddMoney(who, f(part), f(other))
          : m.mq.storyAdd(who, f(part), f(other), thing),
        answer: String(whole),
        steps: [
          say(h.addKnow(amount(part), money ? amount(other) : f(other)), two(part, other)),
          say(h.addPicture(f(part), f(other)), picture),
          say(h.addWhy(sum), picture),
          say(h.addCheck(f(whole), f(part)), line(sum)),
          say(big || h.yoursBar),
        ],
        another: [
          say(h.onFrom(f(part), f(other)), jumps(stops, 0)),
          ...jumpSteps,
          say(h.landed(f(whole)), jumps(stops)),
          yoursLine,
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
        say(h.subKnow(amount(whole), money ? amount(part) : f(part)), two(whole, part)),
        say(h.subPicture(f(whole), f(part)), picture),
        bothKnown(say(h.subWhy(sum), picture)),
        say(h.subCheck(`${f(other)} + ${f(part)} = ${f(whole)}`), line(sum)),
        say(big || h.yoursBar),
      ],
      another: [
        // The child knows where it ends; the jump is what we look for. So no "?" at the end.
        say(h.upFrom(f(part), f(whole)), jumps(stops, 0, true)),
        ...jumpSteps,
        say(
          `${sizes.length > 1 ? h.jumpsMake(`${sizes.map(f).join(" + ")} = ${f(other)}`) : h.oneJump(f(other))} ${h.left(money ? `R${f(other)}` : f(other), money || other === 1)}`,
          jumps(stops),
        ),
        yoursLine,
      ],
    };
  }

  // Up to 5, "4 shared between 2" is the only one of its kind: then 6 (7 with 1 left) is allowed.
  const [ownN, ownK] = numbersIn(s.own.prompt);
  const cap = Math.max(
    op === "÷" && ownN % ownK ? 7 : 6,
    Math.min(20, params?.groupMax ?? max, max),
  );
  if (op === "×") {
    const sizes = (params?.tables ?? [2, 3, 4, 5]).filter((t) => t <= 5 && 2 * t <= cap);
    const make = (equal: boolean) => () => {
      const b = pick(rng, sizes.length ? sizes : [2]);
      const a = randomInt(rng, 2, Math.max(2, Math.min(4, Math.floor(cap / b))));
      return a * b <= cap && (equal || a !== b) && notOwn(a * b) ? { a, b } : null;
    };
    // "3 groups of 3" does not show which 3 is which: equal numbers only if there is no other way.
    const got = search(make(false)) ?? search(make(true));
    if (!got) return null;
    const { a, b } = got;
    const again = `${Array.from({ length: a }, () => f(b)).join(" + ")} = ${f(a * b)}`;
    const rows: Scene = { kind: "dots", rows: a, cols: b };
    const stops = Array.from({ length: a + 1 }, (_, i) => i * b);
    return {
      prompt: money ? m.mq.storyTimesMoney(who, f(a), f(b)) : m.mq.storyTimes(f(a), f(b), thing),
      answer: String(a * b),
      steps: [
        say(money ? h.penKnow(f(a), amount(b)) : h.timesKnow(f(a), amount(b)), two(a, b)),
        say(money ? h.penPicture(f(b)) : h.timesPicture(f(b)), rows),
        say(h.timesWhy(f(b), again), rows),
        ...(signs ? [say(h.timesSign(`${f(a)} × ${f(b)} = ${f(a * b)}`), rows)] : []),
        say(money ? h.yoursPens : h.yoursTimes),
      ],
      another: [
        say(money ? h.penJumps(f(b), f(a)) : h.groupJumps(f(b), f(a)), jumps(stops, 0)),
        ...jumpAll(h, b, stops),
        say(money ? h.penLanded(f(a * b)) : h.landedAll(f(a * b)), jumps(stops)),
        say(h.yoursJumps),
      ],
    };
  }

  const kids = (params?.divisors ?? params?.tables ?? [2, 3, 4, 5]).filter(
    (d) => d >= 2 && d <= 5 && 2 * d <= cap,
  );
  // Things left over only if the child has them too.
  const hasLeft = ownN % ownK > 0;
  const make = (equal: boolean) => () => {
    const k = pick(rng, kids.length ? kids : [2]);
    // "2 children" is not the place to read the answer 2.
    if (k !== ownK && !notOwn(k)) return null;
    const r = randomInt(rng, 2, Math.max(2, Math.min(5, Math.floor(cap / k))));
    const left = hasLeft ? randomInt(rng, 1, k - 1) : 0;
    // Two children can only have 1 left over, whatever the answer is.
    if (left && k > 2 && !notOwn(left)) return null;
    return k * r + left <= cap && (equal || k !== r) && notOwn(r) ? { k, r, left } : null;
  };
  const got = search(make(false)) ?? search(make(true));
  if (!got) return null;
  const { k, r, left } = got;
  const dealt = k * r;
  const n = dealt + left;
  const sign = `${f(n)} ÷ ${f(k)} = ${f(r)}`;
  const back = `${[...Array.from({ length: k }, () => r), ...(left ? [left] : [])].map(f).join(" + ")} = ${f(n)}`;
  const sharers = money ? h.friends : h.children;
  const rounds = (total: number): Scene => ({ kind: "groups", total, size: k });
  // The picture is dealing, one each per round, not making groups of k.
  const deal = (text: string, total: number): DoStep => ({ ...say(text, rounds(total)), share: k });
  const stops = Array.from({ length: r + 1 }, (_, i) => i * k);
  return {
    prompt: money
      ? m.mq.storyShareMoney(f(n), f(k))
      : (left ? m.mq.storyShareLeft : m.mq.storyShare)(f(n), thing, f(k)),
    answer: String(r),
    steps: [
      say(h.shareKnow(amount(n), f(k), sharers), two(n, k)),
      deal(money ? h.moneyRound(f(k)) : h.shareRound(f(k), sharers), k),
      deal(left ? h.shareUntil(f(r), f(left), left === 1) : h.shareAgain(f(r), f(n)), n),
      deal(
        left
          ? h.shareLeft(
              f(dealt),
              signs ? `${f(r)}: ${f(dealt)} ÷ ${f(k)} = ${f(r)}` : f(r),
              f(left),
              sharers,
              left === 1,
            )
          : h.shareWhy(f(r), sharers),
        n,
      ),
      ...(signs && !left ? [say(h.timesSign(sign), line(sign))] : []),
      say(h.shareCheck(back, left > 0), line(back)),
      say(left ? h.yoursLeft : h.yoursShare),
    ],
    another: [
      say((left ? h.shareNear : h.shareJumps)(f(k), f(n)), jumps(stops, 0, true)),
      ...jumpAll(h, k, stops, true),
      ...(left ? [say(h.shareStop(f(dealt), f(n), f(left), left === 1), jumps(stops))] : []),
      say(h.countJumps(f(r), sharers), jumps(stops)),
      say(left ? h.yoursPast : h.yoursJumps),
    ],
  };
}
