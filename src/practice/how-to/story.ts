/**
 * Story sums (Grades 1-6): what do we know, see it as a picture, then the sum, then check. Never
 * "look for the word that tells you the sum": the picture shows why it is that sum. What a child may
 * think: "more" means plus, each number goes into the sum as it comes, or the last number is the
 * answer. So the child chooses the sum, and says where on the number line the answer stands.
 */
import { pick, randomInt } from "../numbers";
import type { Scene, Step } from "../tutor";
import type { DoStep } from "./act";
import { biggest, f, jumps, line, lines, numbersIn, say, search, tok, ownOr } from "./kit";
import type { HowTo, Setting } from "./kit";
import { bothKnown, point } from "./kit-2";
import { W, box, drawn, open, text, upToLit, type Drawn, type Part } from "./draw";
import { ask, askEither, show } from "./kit-3";
import { words6 } from "./kit-6";
import { words11 } from "./kit-11";
import { howToAddSubtract } from "./add-subtract";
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

/** At most six equal boxes in a row; with more, the first ones, a gap, and the last one. */
const boxesFor = (k: number) => {
  const all = k <= 6;
  const slots = all ? k : 5;
  const wide = (W - 8) / slots;
  return Array.from({ length: slots }, (_, i) => i)
    .filter((i) => all || i !== 3)
    .map((i) => ({ x: 4 + i * wide, wide, no: !all && i === 4 ? k : i + 1 }));
};
const dots = (k: number): Part[] => (k <= 6 ? [] : [text([4 + 3.5 * ((W - 8) / 5), 60], "…", 26)]);

/** A row of equal bags or pens: first one, then two, then all of them. The number is under each. */
function groupsRow(alt: string, a: number, each: string, total: string): Drawn {
  const boxes = boxesFor(a);
  const parts: Part[] = boxes.flatMap(({ x, wide, no }, i): Part[] => {
    const from = Math.min(i, 2);
    return [
      box(i === 0 ? "a" : i === 1 ? "b" : "pale", x + 2, 34, wide - 4, 50, { from }),
      text([x + wide / 2, 60], each, each.length > 4 ? 15 : 20, { from }),
      text([x + wide / 2, 98], f(no), 15, { ink: "soft", from }),
    ];
  });
  return drawn(108, alt, [
    ...parts,
    ...dots(a).map((p) => ({ ...p, from: 2 })),
    text([W / 2, 14], total, 21, { ink: "lit", from: 2 }),
  ]);
}

/** One long bar for everything, cut into equal parts; what one part holds is not known yet. */
function partsBar(alt: string, whole: string, k: number): Drawn {
  const boxes = boxesFor(k);
  return drawn(108, alt, [
    text([W / 2, 14], whole, 22),
    open("thin", [
      [4, 28],
      [W - 4, 28],
    ]),
    box("pale", 4, 34, W - 8, 50),
    ...boxes.flatMap(({ x, wide, no }, i): Part[] => [
      ...(i === 0 ? [box("glow", x, 34, wide, 50, { from: 1 })] : []),
      box("outline", x, 34, wide, 50),
      text([x + wide / 2, 60], "?", 22, { ink: i === 0 ? "lit" : "soft", from: i === 0 ? 1 : 2 }),
      text([x + wide / 2, 98], f(no), 15, { ink: "soft" }),
    ]),
    ...dots(k),
  ]);
}

/**
 * The second way to see a bigger story, not only a second way to work it out. ×: what one bag
 * brings, then two, so every bag brings it again. ÷: the whole is known and cut into equal parts,
 * and all the parts together must make the whole again.
 */
function seenAgain(s: Setting, op: "×" | "÷", p: number, q: number, money: boolean): DoStep[] {
  const c = words11(s).story;
  const { rng } = s;
  if (op === "×") {
    const one = money ? `R${f(q)}` : f(q);
    const two = money ? `R${f(2 * q)}` : f(2 * q);
    const row = groupsRow(c.altGroups(f(p), one), p, one, "?");
    return [
      {
        ...show(c.twoOf(one, two, money), upToLit(row, 1)),
        before: row,
        ...ask(rng, c.askTwo(one, money), two, [
          q === 2
            ? [one, c.onlyOne(money)]
            : [money ? `R${f(q + 2)}` : f(q + 2), c.countsTwo(one, money)],
        ]),
      },
      {
        ...show(c.everyOne(f(p), one, `${f(p)} × ${f(q)}`, money), upToLit(row, 2)),
        before: upToLit(row, 2),
        ...askEither(
          c.askLook,
          money ? [c.allPens, c.onePen] : [c.allBags, c.oneBag],
          0,
          c.oneKnown(one, money),
        ),
      },
    ];
  }
  const whole = money ? `R${f(p)}` : f(p);
  const bar = partsBar(c.altParts(whole, f(q)), whole, q);
  const who = money ? s.h.story.friends : s.h.story.children;
  return [
    {
      ...show(c.partFor(f(q), who.one), upToLit(bar, 1)),
      before: bar,
      ...askEither(c.askBar(whole, f(q)), [c.wholeBar, c.onePart], 1, c.barKnown(whole)),
    },
    {
      ...show(c.partsBack(`${f(q)} × □ = ${f(p)}`, `${f(p)} ÷ ${f(q)}`), upToLit(bar, 2)),
      before: upToLit(bar, 1),
      ...ask(rng, c.askBack(f(q)), whole, [[money ? `R${f(q)}` : f(q), c.isParts(f(q))]]),
    },
  ];
}

/**
 * From the picture of the story into the working out. The lesson for the sum starts with "Another
 * way": here the child is already in it. Where that lesson turns 76 × 3 into 3 × 76, or asks how
 * many times 14 makes 210, the child hears first what that has to do with bags or children.
 */
function joined(s: Setting, op: "×" | "÷", p: number, q: number, money: boolean, work: Step[]) {
  const c = words11(s).story;
  const w = words6(s);
  const [first, ...rest] = work;
  // Short sums are kept on one line with other spaces: compared without looking at those.
  const plain = (t: string) => t.replace(/\u00a0/g, " ");
  const said = plain(first.say);
  const own = first.say
    .replace(/^(?:Another way|'n Ander manier): /, "")
    .replace(/^\p{Ll}/u, (x) => x.toUpperCase());
  const turned = `${f(q)} × ${f(p)}`;
  let words = own;
  if (op === "×" && (said === plain(w.multiply.double(f(p))) || said.includes(plain(turned))))
    words = `${c.turned(`${f(p)} × ${f(q)}`, turned)} ${own}`;
  const opening = [w.divide.turn(f(q), f(p)), w.divide.asks(f(p), f(q))].map(plain);
  if (op === "÷" && opening.includes(said)) {
    const { one, each, rand } = sharer(s, q, money);
    words = c.round(one, `${rand}1`, each, `${rand}${f(p)}`);
  }
  return [{ ...first, say: words }, ...rest];
}

const sharer = (s: Setting, q: number, money: boolean) => {
  const rand = money ? "R" : "";
  return { one: (money ? s.h.story.friends : s.h.story.children).one, each: rand + f(q), rand };
};

/** The story shares; "how many groups of 14 fit into 210?" follows from one round of sharing. */
function fromSharing(s: Setting, p: number, q: number, money: boolean, work: Step[]): Step[] {
  const plain = (t: string) => t.replace(/\u00a0/g, " ");
  const [first, ...rest] = work;
  if (!plain(first.say).startsWith(plain(words6(s).divide.asks(f(p), f(q))))) return work;
  const { one, each, rand } = sharer(s, q, money);
  const before = words11(s).story.oneRound(one, `${rand}1`, each);
  return [{ ...first, say: `${before} ${first.say}` }, ...rest];
}

/** Who and what the story is about: another name and thing, or the child's own. */
function toldIn(s: Setting): { who: string; thing: string } {
  const { names, storyThings } = s.m.mq;
  const inOwn = (list: readonly string[]) =>
    s.exact ? list.find((x) => s.own.prompt.includes(x)) : undefined;
  return {
    who: inOwn(names) ?? pick(s.rng, names),
    thing: inOwn(storyThings) ?? pick(s.rng, storyThings),
  };
}

/**
 * The child's own story with numbers past 20, once it is finished: what we know, a bar for it, and
 * then the lesson for that sum. Nobody jumps from 203 to 7 088 in one go.
 */
function bigJoin(s: Setting, op: "+" | "−"): HowTo | null {
  const h = s.h.story;
  const c = words11(s).story;
  const [a, b] = numbersIn(s.own.prompt);
  const money = /R\d/.test(s.own.prompt);
  const sum = `${f(a)} ${op} ${f(b)}`;
  const x = howToAddSubtract({ ...s, own: { ...s.own, prompt: `${sum} = □` }, params: null });
  if (!x) return null;
  const amount = (n: number) => (money ? `R${f(n)}` : `${f(n)} ${toldIn(s).thing}`);
  const second = money ? amount(b) : f(b);
  const bar: Scene = { kind: "visual", visual: { kind: "barModel", part: b, total: a } };
  const know =
    op === "+"
      ? [
          say(h.addKnow(amount(a), second), two(a, b)),
          show(h.addPicture(f(a), f(b)), {
            kind: "joined",
            parts: [a, b].map((n) => ({ n, label: f(n) })),
          }),
        ]
      : [say(h.subKnow(amount(a), second), two(a, b)), say(c.left(f(a), f(b)), bar)];
  return {
    ...x,
    prompt: s.own.prompt,
    steps: [...know, say(c.soSum(sum), line(sum)), ...x.steps],
  };
}

/** Beyond the times tables: which sum it is, and then the lesson for that sum. */
function bigStory(s: Setting, op: "×" | "÷"): HowTo | null {
  const { m, rng } = s;
  const w = words6(s).story;
  const [a, b] = numbersIn(s.own.prompt);
  const own = { ...s.own, prompt: `${f(a)} ${op} ${f(b)} = □` };
  const most = Math.max(biggest(s.params, 20), a, b, numbersIn(s.own.answer)[0]);
  const make = () => (op === "×" ? howToMultiply : howToDivide)({ ...s, own, params: null });
  const x = s.exact
    ? make()
    : search(() => {
        const made = make();
        return made && made.steps.length < 7 && numbersIn(made.answer)[0] <= most ? made : null;
        // Each try is a whole lesson: a few are enough, or the page would have to wait.
      }, 6);
  if (!x) return null;
  const [p, q] = numbersIn(x.prompt);
  const money = /R\d/.test(s.own.prompt);
  const sum = `${f(p)} ${op} ${f(q)}`;
  const { who, thing } = toldIn(s);
  const prompt =
    op === "×"
      ? money
        ? m.mq.storyTimesMoney(who, f(p), f(q))
        : m.mq.storyTimes(f(p), f(q), thing)
      : money
        ? m.mq.storyShareMoney(f(p), f(q))
        : m.mq.storyShare(f(p), thing, f(q));
  const c = words11(s).story;
  const know =
    op === "×"
      ? c.knowTimes(f(p), money ? `R${f(q)}` : f(q))
      : c.knowShare(
          money ? `R${f(p)}` : f(p),
          f(q),
          (money ? s.h.story.friends : s.h.story.children).many,
        );
  const wrong: [string, string][] =
    op === "×"
      ? [[`${f(p)} + ${f(q)}`, c.joinsOnce(f(p), f(q))]]
      : [
          [`${f(p)} × ${f(q)}`, c.sharedOut],
          [`${f(q)} ÷ ${f(p)}`, c.startWhole(f(p))],
        ];
  // The working out follows the new picture. A long division ends one step sooner: what fits, and so.
  let work = x.another.slice(0, -1);
  const [fits, so] = work.slice(-2);
  if (op === "÷" && work.length > 4)
    work = [...work.slice(0, -2), { ...fits, draw: so.draw, say: `${fits.say} ${so.say}` }];
  const again = seenAgain(s, op, p, q, money);
  return {
    ...x,
    prompt,
    another: !work.length
      ? []
      : [
          ...(work.length > 4 ? again.slice(1) : again),
          ...joined(s, op, p, q, money, work),
          say(op === "×" ? c.yoursOne(money) : c.yoursPart),
        ],
    steps: [
      ...(x.steps.length < 6 ? [say(know, two(p, q))] : []),
      {
        // 43 × 25 takes all the steps a lesson may have: then what we know is said with the sum.
        ...say(x.steps.length < 6 ? c.soSum(sum) : `${know} ${c.soSum(sum)}`, line(sum)),
        ...ask(rng, c.askSum, sum, wrong),
      },
      ...(op === "÷" ? fromSharing(s, p, q, money, x.steps.slice(0, -1)) : x.steps.slice(0, -1)),
      say(w.yours),
    ],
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
  const { who, thing } = toldIn(s);
  const amount = (n: number) => (money ? `R${f(n)}` : `${f(n)} ${thing}`);
  const c = words11(s).story;
  /** From Grade 4 a second question, and a third choice: Grades 1 to 3 get one easy choice. */
  const older = s.grade >= 4;
  const seeIt = (right: string, wrong: string, tip: string) =>
    ask(rng, c.askSee, right, [[wrong, tip]]);
  const notOwn = (answer: number) => String(answer) !== s.own.answer;

  if (op === "+" || op === "−") {
    if (s.exact && Math.max(...numbersIn(s.own.prompt), Number(s.own.answer)) > 20)
      return bigJoin(s, op);
    const top = Math.min(18, max);
    const ownStory = () => {
      const [x, y] = numbersIn(s.own.prompt);
      return op === "+" ? { whole: x + y, part: x, other: y } : { whole: x, part: y, other: x - y };
    };
    const got = ownOr(s, ownStory, () => {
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
          {
            ...say(h.addPicture(f(part), f(other)), picture),
            ...(older
              ? askEither(c.askLook, [c.whole, c.part], 0, c.partsKnown(amount(part), f(other)))
              : {}),
          },
          {
            ...point(say(h.addWhy(sum), picture), { on: "all", text: sum }),
            ...ask(rng, c.askSum, `${f(part)} + ${f(other)}`, [
              [`${f(part)} − ${f(other)}`, c.moreCame],
            ]),
          },
          say(h.addCheck(f(whole), f(part)), line(sum)),
          say(big || h.yoursBar),
        ],
        another: [
          say(h.onFrom(f(part), f(other)), jumps(stops, 0)),
          ...jumpSteps,
          {
            ...point(say(h.landed(f(whole)), jumps(stops)), { on: "land" }),
            ...seeIt(c.land, c.far, c.onlyCame(f(other))),
          },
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
        older
          ? {
              ...say(c.left(f(whole), f(part)), picture),
              ...askEither(c.askLook, [c.whole, c.part], 1, c.wholeKnown(amount(whole))),
            }
          : say(h.subPicture(f(whole), f(part)), picture),
        {
          ...bothKnown(say(h.subWhy(sum), picture)),
          ...ask(rng, c.askSum, `${f(whole)} − ${f(part)}`, [
            [`${f(whole)} + ${f(part)}`, c.wentAway],
            ...(older
              ? [[`${f(part)} − ${f(whole)}`, c.startWhole(f(whole))] as [string, string]]
              : []),
          ]),
        },
        say(h.subCheck(`${f(other)} + ${f(part)} = ${f(whole)}`), line(sum)),
        say(big || h.yoursBar),
      ],
      another: [
        // The child knows where it ends; the jump is what we look for. So no "?" at the end.
        say(h.upFrom(f(part), f(whole)), jumps(stops, 0, true)),
        ...jumpSteps,
        {
          ...point(
            say(
              `${sizes.length > 1 ? h.jumpsMake(`${sizes.map(f).join(" + ")} = ${f(other)}`) : h.oneJump(f(other))} ${h.left(money ? `R${f(other)}` : f(other), money || other === 1)}`,
              jumps(stops),
            ),
            { on: "span", text: f(other) },
          ),
          ...seeIt(c.far, c.land, c.wasFirst(f(whole))),
        },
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
    const got = s.exact ? { a: ownN, b: ownK } : (search(make(false)) ?? search(make(true)));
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
        {
          ...point(say(h.timesWhy(f(b), again), rows), { on: "all", text: again }),
          // 2 + 2 is right for 2 groups of 2, whatever the child was thinking.
          ...(a === 2 && b === 2
            ? {}
            : ask(rng, c.askRows, Array.from({ length: a }, () => f(b)).join(" + "), [
                [`${f(a)} + ${f(b)}`, (money ? c.countsPens : c.countsGroups)(f(a), amount(b))],
              ])),
        },
        ...(signs
          ? [
              {
                ...point(say(h.timesSign(`${f(a)} × ${f(b)} = ${f(a * b)}`), rows), {
                  on: "all",
                  text: `${f(a)} × ${f(b)} = ${f(a * b)}`,
                }),
                ...(older && !(a === 2 && b === 2)
                  ? ask(rng, c.askSum, `${f(a)} × ${f(b)}`, [
                      [`${f(a)} + ${f(b)}`, c.joinsOnce(f(a), f(b))],
                    ])
                  : {}),
              },
            ]
          : []),
        say(money ? h.yoursPens : h.yoursTimes),
      ],
      another: [
        say(money ? h.penJumps(f(b), f(a)) : h.groupJumps(f(b), f(a)), jumps(stops, 0)),
        ...jumpAll(h, b, stops),
        {
          ...point(say(money ? h.penLanded(f(a * b)) : h.landedAll(f(a * b)), jumps(stops)), {
            on: "land",
          }),
          ...seeIt(c.land, c.jumps, (money ? c.isPens : c.isGroups)(f(a))),
        },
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
  const ownShare = { k: ownK, r: Math.floor(ownN / ownK), left: ownN % ownK };
  const got = s.exact ? ownShare : (search(make(false)) ?? search(make(true)));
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
      deal(left ? c.rounds(f(r), f(left), left === 1) : h.shareAgain(f(r), f(n)), n),
      {
        ...point(
          deal(
            left
              ? h.shareLeft(f(dealt), f(r), f(left), sharers, left === 1)
              : h.shareWhy(f(r), sharers),
            n,
          ),
          { on: "each", text: f(r) },
        ),
        ...(left
          ? askEither(
              c.askMore(sharers.one),
              [c.yes, c.no],
              1,
              c.tooFew(f(k), sharers.many, f(left)),
            )
          : ask(rng, (money ? c.askRand : c.askEach)(sharers.one), f(r), [
              [f(k), c.isSharers(f(k), sharers.many)],
              [f(n), c.isAll(money ? amount(n) : f(n))],
            ])),
      },
      ...(signs && !left
        ? [
            {
              ...say(h.timesSign(sign), line(sign)),
              ...(older
                ? ask(rng, c.askSum, `${f(n)} ÷ ${f(k)}`, [
                    [`${f(n)} × ${f(k)}`, c.sharedOut],
                    // 4 − 2 = 4 ÷ 2: then it is no mistake that can be seen.
                    ...(n - k === r
                      ? []
                      : [[`${f(n)} − ${f(k)}`, c.onlyOnce(f(k), f(r))] as [string, string]]),
                  ])
                : {}),
            },
          ]
        : []),
      say(h.shareCheck(back, left > 0), line(back)),
      say(left ? h.yoursLeft : h.yoursShare),
    ],
    another: [
      say((left ? h.shareNear : h.shareJumps)(f(k), f(n)), jumps(stops, 0, true)),
      ...jumpAll(h, k, stops, true),
      ...(left ? [say(h.shareStop(f(dealt), f(n), f(left), left === 1), jumps(stops))] : []),
      {
        ...point(say(h.countJumps(f(r), sharers), jumps(stops)), { on: "count" }),
        ...seeIt(c.jumps, c.land, c.notAll(money ? amount(dealt) : f(dealt), sharers.one)),
      },
      say(left ? h.yoursPast : h.yoursJumps),
    ],
  };
}
