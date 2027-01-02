// MIF3.4 demonstration D3 (Grade 7 whole-number operations): the same child-centred rules as D1
// and D2 (child-script.cjs), for pictures of calculations. Every value is kept in HUNDREDTHS as a
// whole number (42 is 4200; 5,75 is 575), so no rounding can creep in. Every number a picture
// shows (products, partial rows, shares, totals) and every right answer is computed here, never
// typed by an author: the review builder attaches these results to each picture (calcOf), and
// the player only displays them.
//
// Scope (catalogue MIF2-catalogue-D3-1, numericPolicy; CAPS SP Mathematics 2011 printed pp.41, 52):
//   WN-004  mixed operations, whole numbers below 100 (read under "four_operations");
//   WN-001  3-digit by 2-digit multiplication ("familiar and smaller number ranges", p.41);
//   WN-003  a whole number below 100 divided by 2, 4, 5, 8 or 10, at most two decimal places.
// The decimal comma throughout; a space between thousands (7 222). Pure functions, no I/O.

const base = require("./child-script.cjs");
const poses = require("./teacher-poses.cjs");

const PHASES = base.PHASES;
const PICTURES = ["expr", "onum", "cols", "area", "packets", "share", "facts", "grid", "grids"];
/** Picture kinds of the D3 teaching. grid and grids are the D2 hundredths grid, reused. */
const OPS_KINDS = ["expr", "onum", "cols", "area", "packets", "share", "facts"];
const PREC = { "+": 1, "−": 1, "×": 2, "÷": 2 };
const DOING = ["work", "shade"];
const MAX_VALUE = 999999 * 100;

// ---- numbers --------------------------------------------------------------------------------

/** "5,75" or ",5" or "7222" or "7 222" -> hundredths; anything else (three places, a point) -> null. */
function parseOps(text) {
  const t = String(text).replace(/[\s\u00a0]/g, "");
  const m = /^(\d{0,6})(?:,(\d{1,2}))?$/.exec(t);
  if (!m || (!m[1] && m[2] == null)) return null;
  return Number(m[1] || 0) * 100 + Number((m[2] ?? "").padEnd(2, "0") || 0);
}

/** Hundredths written the South African way: 722200 -> "7 222", 575 -> "5,75", 470 -> "4,7".
 * p forces the number of decimal places (money: R4,50). */
function fmt(h, p) {
  if (!Number.isInteger(h) || h < 0) throw new Error(`${h} hundredths cannot be written`);
  const w = Math.floor(h / 100);
  const f = h % 100;
  const ws = String(w).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const places = p ?? (f === 0 ? 0 : f % 10 === 0 ? 1 : 2);
  if (places === 0) {
    if (f) throw new Error(`${h} hundredths needs decimal places`);
    return ws;
  }
  if (places === 1 && f % 10) throw new Error(`${h} hundredths needs two places`);
  return `${ws},${String(f).padStart(2, "0").slice(0, places)}`;
}

const isNode = (x) => Boolean(x && typeof x === "object" && "op" in x);
const isBox = (x) => Boolean(x && typeof x === "object" && x.box);

function leafH(x, box) {
  if (isBox(x)) {
    if (box == null) throw new Error("the box has no value");
    return box;
  }
  if (typeof x === "number") {
    if (!Number.isInteger(x) || x < 0) throw new Error(`${x} is not a whole number`);
    return x * 100;
  }
  const h = typeof x === "string" ? parseOps(x) : null;
  if (h == null) throw new Error(`${JSON.stringify(x)} is not a number`);
  return h;
}

function apply(op, a, b) {
  switch (op) {
    case "+":
      return a + b;
    case "−":
      if (b > a) throw new Error("a negative result is outside Grade 7 whole numbers here");
      return a - b;
    case "×":
      if ((a * b) % 100) throw new Error("more than two decimal places");
      return (a * b) / 100;
    case "÷":
      if (b === 0) throw new Error("division by 0");
      if ((a * 100) % b) throw new Error("more than two decimal places");
      return (a * 100) / b;
    default:
      throw new Error(`unknown operation ${op}`);
  }
}

/** The value of an expression tree, by the order of operations (the tree IS the grouping). */
function evalH(n, box) {
  if (!isNode(n)) return leafH(n, box);
  return apply(n.op, evalH(n.a, box), evalH(n.b, box));
}

/** The expression as it is written. Brackets only where the author put them (br). */
function text(n) {
  if (isBox(n)) return "☐";
  if (!isNode(n)) return fmt(leafH(n));
  const s = `${text(n.a)} ${n.op} ${text(n.b)}`;
  return n.br ? `(${s})` : s;
}

/** The written order, for "left to right": numbers and operations, a bracket as one value. */
function tokens(n, box) {
  if (!isNode(n)) return [leafH(n, box)];
  if (n.br) {
    const v = l2r(n, box);
    if (v == null) throw new Error("cannot be worked left to right");
    return [v];
  }
  return [...tokens(n.a, box), n.op, ...tokens(n.b, box)];
}

/** WN-004 (inferred cause): every operation in the order written. null if it cannot be done. */
function l2r(n, box) {
  try {
    const t = isNode(n) ? tokens({ ...n, br: false }, box) : [leafH(n, box)];
    let v = t[0];
    for (let k = 1; k < t.length; k += 2) v = apply(t[k], v, t[k + 1]);
    return v;
  } catch {
    return null;
  }
}

/** A literal memorised order (catalogue "mnemonic-order"): every + before any −. Only for a
 * calculation of + and − alone, with both. */
function addFirst(n) {
  const t = tokens(n);
  const ops = t.filter((_, k) => k % 2);
  if (!(ops.includes("+") && ops.includes("−")) || ops.some((o) => PREC[o] === 2)) return null;
  const groups = [[t[0]]];
  for (let k = 1; k < t.length; k += 2) {
    if (t[k] === "−") groups.push([t[k + 1]]);
    else groups.at(-1).push(t[k + 1]);
  }
  const sums = groups.map((g) => g.reduce((a, b) => a + b, 0));
  return sums.slice(1).reduce((a, b) => (a === null || b > a ? null : a - b), sums[0]);
}

/** The terms of a calculation: the parts joined by + and − (a bracket is one term). */
function terms(n) {
  if (isNode(n) && !n.br && PREC[n.op] === 1) return [...terms(n.a), ...terms(n.b)];
  return [n];
}
function termOps(n) {
  if (isNode(n) && !n.br && PREC[n.op] === 1) return [...termOps(n.a), n.op, ...termOps(n.b)];
  return [];
}
/** The outermost brackets, in reading order. */
function brackets(n) {
  if (!isNode(n)) return [];
  if (n.br) return [n];
  return [...brackets(n.a), ...brackets(n.b)];
}

/** Display problems: the written form must have the value the tree has. */
function checkWritten(n, where, problems) {
  if (!isNode(n)) return;
  for (const [side, c] of [
    ["a", n.a],
    ["b", n.b],
  ]) {
    if (!isNode(c) || c.br) continue;
    if (PREC[c.op] < PREC[n.op] || (side === "b" && PREC[c.op] === PREC[n.op]))
      problems.push(`${where}: "${text(n)}" is written without the brackets its grouping needs`);
  }
  checkWritten(n.a, where, problems);
  checkWritten(n.b, where, problems);
}

function leavesOf(n) {
  if (isBox(n)) return [];
  if (!isNode(n)) return [leafH(n)];
  return [...leavesOf(n.a), ...leavesOf(n.b)];
}
function nodesOf(n) {
  if (!isNode(n)) return [];
  return [n, ...nodesOf(n.a), ...nodesOf(n.b)];
}

// ---- pictures ---------------------------------------------------------------------------------

const money = (h, unit) => (unit === "R" ? `R${fmt(h, h % 100 ? 2 : 0)}` : unit ? `${fmt(h)} ${unit}` : fmt(h));
const digitsOf = (n) => String(n);

/** What a picture's parts are: each is worked out by a tap (doing) or by the demonstration. */
function partsOf(m) {
  switch (m.kind) {
    case "expr": {
      if (m.rows) return m.rows.map((r) => evalH(r));
      const list = m.parts === "brackets" ? brackets(m.e) : terms(m.e).filter(isNode);
      return list.map((p) => evalH(p));
    }
    case "cols":
      return [m.a * (m.b % 10) * 100, m.a * Math.floor(m.b / 10) * 1000];
    case "area":
      return m.b.map((b) => m.a * b * 100);
    case "packets":
      return Array.from({ length: m.groups }, (_, k) => (k + 1) * m.each * 100);
    case "share": {
      if (m.stage === "whole") return Array.from({ length: m.by }, () => Math.floor(m.total / m.by) * 100);
      if (m.stage === "cents") return Array.from({ length: m.by }, () => ((m.total % m.by) * 100) / m.by);
      return [];
    }
    default:
      return [];
  }
}

/** The single value a picture or answer stands for, in hundredths. */
function valueOf(m) {
  switch (m.kind) {
    case "expr":
      if (m.rows) {
        if (m.total) return m.rows.reduce((s, r) => s + evalH(r), 0);
        if (m.rows.length === 1) return evalH(m.rows[0]);
        throw new Error("rows without a total have no single value");
      }
      return evalH(m.e);
    case "onum":
      if (m.mixed) {
        const [w, n, d] = m.mixed;
        if (((w * d + n) * 100) % d) throw new Error("this fraction needs more than two places");
        return ((w * d + n) * 100) / d;
      }
      return leafH(m.v);
    case "cols":
      return m.a * m.b * 100;
    case "area":
      return m.a * m.b.reduce((s, b) => s + b, 0) * 100;
    case "packets":
      return (m.loose + m.groups * m.each) * 100;
    case "share":
      return apply("÷", m.total * 100, m.by * 100);
    case "grid":
      return m.h;
    default:
      throw new Error(`${m.kind} has no single value`);
  }
}

/** The calculation a picture shows, written out (to tell a fresh question from a taught one). */
function keyOf(m) {
  switch (m.kind) {
    case "expr":
      return m.rows ? m.rows.map(text) : [text(m.e)];
    case "cols":
    case "area":
      return [`${fmt(m.a * 100)} × ${fmt(valueOf(m) / m.a)}`];
    case "packets":
      return [`${m.loose} + ${m.groups} × ${m.each}`];
    case "share":
      return [`${m.total} ÷ ${m.by}`];
    default:
      return [];
  }
}

/** Everything the player displays for a picture, computed here (it never works anything out). */
function calcOf(m) {
  switch (m.kind) {
    case "expr": {
      const sum = (() => {
        try {
          return fmt(valueOf(m));
        } catch {
          return null;
        }
      })();
      if (m.rows) return { rows: m.rows.map((r) => ({ t: text(r), v: fmt(evalH(r)) })), parts: m.rows.map((r) => fmt(evalH(r))), total: m.total ? sum : null };
      const list = m.parts === "brackets" ? brackets(m.e) : terms(m.e).filter(isNode);
      let segs;
      if (m.parts === "brackets") {
        const walk = (n) => {
          if (!isNode(n)) return [{ t: text(n) }];
          const k = list.indexOf(n);
          if (k >= 0) return [{ t: text(n), part: k }];
          return [...walk(n.a), { t: n.op, op: true }, ...walk(n.b)];
        };
        segs = walk(m.e);
      } else {
        const ts = terms(m.e);
        const ops = termOps(m.e);
        segs = ts.flatMap((t, k) => [
          ...(k ? [{ t: ops[k - 1], op: true }] : []),
          isNode(t) ? { t: text(t), part: list.indexOf(t) } : { t: text(t) },
        ]);
      }
      // A missing-number question has nothing to work out on screen (and must not show its value).
      const open = JSON.stringify(m.e).includes('"box"');
      return { segs, parts: open ? [] : list.map((p) => fmt(evalH(p))), value: open ? null : sum, eq: m.eq != null ? fmt(m.eq * 100) : null };
    }
    case "onum":
      return m.mixed
        ? { mixed: m.mixed.map(String), value: fmt(valueOf(m)) }
        : { text: m.unit === "R" ? `R${fmt(valueOf(m), m.p ?? (valueOf(m) % 100 ? 2 : 0))}` : m.unit ? `${fmt(valueOf(m), m.p)} ${m.unit}` : fmt(valueOf(m), m.p) };
    case "cols": {
      const [r1, r2] = partsOf(m).map((h) => digitsOf(h / 100));
      return { a: digitsOf(m.a), b: digitsOf(m.b), rows: [r1, r2], total: digitsOf(m.a * m.b), parts: [fmt(partsOf(m)[0]), fmt(partsOf(m)[1])] };
    }
    case "area":
      return { a: fmt(m.a * 100), sides: m.b.map((b) => fmt(b * 100)), widths: m.b, parts: partsOf(m).map((h) => fmt(h)), total: fmt(valueOf(m)) };
    case "packets":
      return {
        loose: money(m.loose * 100, m.unit),
        each: money(m.each * 100, m.unit),
        groups: m.groups,
        parts: partsOf(m).map((h) => money(h, m.unit)),
        groupTotal: money(m.groups * m.each * 100, m.unit),
        total: money(valueOf(m), m.unit),
      };
    case "share": {
      const q = Math.floor(m.total / m.by);
      const r = m.total % m.by;
      const cents = (r * 100) / m.by;
      return {
        total: money(m.total * 100, m.unit),
        by: m.by,
        whole: money(q * 100, m.unit),
        left: money(r * 100, m.unit),
        leftCents: `${r * 100} c`,
        cents: `${cents} c`,
        each: money(valueOf(m), m.unit),
        parts: partsOf(m).map((h) => (m.stage === "cents" ? `${h} c` : money(h, m.unit))),
      };
    }
    case "facts":
      return { items: m.items.map((f) => ({ icon: f.icon, t: f.unit === "R" ? `R${fmt(leafH(f.v))}${f.per ? `/${f.per}` : ""}` : `${fmt(leafH(f.v))}${f.unit ? ` ${f.unit}` : ""}${f.per ? `/${f.per}` : ""}` })) };
    default:
      return null;
  }
}

/** Every number a picture shows, for the range checks (hundredths). */
function numbersOf(m) {
  switch (m.kind) {
    case "expr":
      return [...(m.rows ?? [m.e]).flatMap(leavesOf), ...(m.eq != null ? [m.eq * 100] : [])];
    case "onum":
      return [valueOf(m)];
    case "cols":
    case "area":
      return [valueOf(m), ...partsOf(m)];
    case "packets":
      return [m.loose * 100, m.each * 100, valueOf(m)];
    case "share":
      return [m.total * 100, valueOf(m)];
    case "facts":
      return m.items.map((f) => leafH(f.v));
    case "grid":
      return [m.h];
    case "grids":
      return [m.a.h, m.b.h];
    default:
      return [];
  }
}

/** A picture that could give the answer away on your own: it counts, glows, moves or sums. */
const cues = (m) => Boolean(m && (m.count || m.light || m.anim || m.sum || m.reduced));

function checkPicture(m, where, problems) {
  if (!m || !PICTURES.includes(m.kind)) return problems.push(`${where}: unknown picture ${m?.kind}`);
  try {
    if (m.kind === "expr") {
      if (!m.e === !m.rows) problems.push(`${where}: an expression has one calculation or a list of rows`);
      for (const n of m.rows ?? [m.e]) {
        checkWritten(n, where, problems);
        if (!JSON.stringify(n).includes("box")) evalH(n);
      }
      if (m.eq != null) {
        if (!JSON.stringify(m.e).includes("box")) problems.push(`${where}: "= ${m.eq}" needs a box to fill`);
      } else if (JSON.stringify(m.e ?? m.rows).includes("box")) problems.push(`${where}: a box needs "= value"`);
      if (m.parts && !["terms", "brackets"].includes(m.parts)) problems.push(`${where}: parts are terms or brackets`);
    }
    if (m.kind === "cols") {
      if (!(m.a >= 100 && m.a <= 999 && m.b >= 11 && m.b <= 99 && m.b % 10)) problems.push(`${where}: columns show 3-digit by 2-digit`);
      if (![0, 1, 2].includes(m.rows ?? 2)) problems.push(`${where}: 0, 1 or 2 rows`);
    }
    if (m.kind === "area") {
      // Each side is one place-value part of the multiplier (23 is 20 and 3).
      if (!(m.b.length >= 2 && m.b.every((b) => /^[1-9]0*$/.test(String(b))))) problems.push(`${where}: split the multiplier by place value`);
    }
    if (m.kind === "packets" && !(m.groups >= 1 && m.groups <= 8 && m.each > 0 && m.loose > 0)) problems.push(`${where}: 1 to 8 packets and an amount`);
    if (m.kind === "share") {
      if (!["start", "whole", "left", "cents", "each"].includes(m.stage)) problems.push(`${where}: unknown sharing stage`);
      if (!(m.by >= 2 && m.by <= 6 && m.total % m.by)) problems.push(`${where}: share among 2 to 6 people, with something left over`);
      valueOf(m);
    }
    if (m.kind === "onum") valueOf(m);
    if (m.kind === "grid" && !(Number.isInteger(m.h) && m.h >= 0 && m.h <= 100)) problems.push(`${where}: a grid shows 0 to 100 hundredths`);
    for (const h of numbersOf(m)) if (!(Number.isInteger(h) && h >= 0 && h <= MAX_VALUE)) problems.push(`${where}: ${h / 100} is outside 0 to 999 999`);
  } catch (e) {
    problems.push(`${where}: ${e.message}`);
  }
  if (m.count && m.count !== "parts" && !["grid"].includes(m.kind)) problems.push(`${where}: only parts can be counted`);
  if (m.count === "parts") {
    try {
      if (!partsOf(m).length) problems.push(`${where}: nothing to count`);
    } catch (e) {
      problems.push(`${where}: ${e.message}`);
    }
  }
}

// ---- questions --------------------------------------------------------------------------------

/** The first thing to work out in a calculation: its first term with an operation, or its first
 * bracket. */
function firstStep(m) {
  const list = m.parts === "brackets" ? brackets(m.e) : terms(m.e).filter(isNode);
  if (!list.length) throw new Error("no step to work out first");
  return text({ ...list[0], br: false });
}

function sourceOf(ask, show) {
  if (ask.of) return ask.of;
  if (show.kind === "expr" && show.e) return show.e;
  if (show.kind === "cols" || show.kind === "area") return { op: "×", a: show.a, b: valueOf(show) / show.a / 100 };
  if (show.kind === "share") return { op: "÷", a: show.total, b: show.by };
  if (show.kind === "packets") return { op: "+", a: show.loose, b: { op: "×", a: show.groups, b: show.each } };
  return null;
}

/** What the right answer is worth (hundredths), or for "first" the step written out. */
function targetOf(q, show, options) {
  switch (q.kind) {
    case "value":
    case "same":
      return q.of ? evalH(q.of) : valueOf(show);
    case "first":
      return firstStep(show);
    case "row": {
      const s = sourceOf(q, show);
      return leafH(s.a) * Math.floor(leafH(s.b) / 1000) * 10;
    }
    case "closest": {
      const exact = q.of ? evalH(q.of) : valueOf(show);
      const by = options.map((o) => Math.abs(Math.log(valueOf(o) / exact)));
      return valueOf(options[by.indexOf(Math.min(...by))]);
    }
    case "missing": {
      const hits = [];
      for (let k = 0; k <= 999; k++) {
        try {
          if (evalH(show.e, k * 100) === show.eq * 100) hits.push(k * 100);
        } catch {
          /* not a solution */
        }
      }
      if (hits.length !== 1) throw new Error(`${hits.length} numbers fit the box`);
      return hits[0];
    }
    default:
      throw new Error(`unknown question ${q.kind}`);
  }
}

const matchOf = (q, o) => (q.kind === "first" ? (o.kind === "expr" && o.e ? text(o.e) : null) : valueOf(o));

function answerOf(q, show, options) {
  const target = targetOf(q, show, options);
  const hits = options.map((o, i) => (matchOf(q, o) === target ? i : -1)).filter((i) => i >= 0);
  if (hits.length !== 1) throw new Error(`${hits.length} options are worth ${target}`);
  return hits[0];
}

/** The answer to a later question: the right option, or the number to type (hundredths). */
function taskAnswer(t) {
  return t.type ? targetOf(t.ask, t.show, null) : answerOf(t.ask, t.show, t.options);
}

/**
 * The wrong values each catalogue pattern predicts for a question (hundredths -> pattern):
 *   WN-004 left to right; add-first (catalogue "mnemonic-order"); WN-001 the second row not
 *   moved; WN-003 the remainder written as the decimal part; truncation (the remainder left out).
 * One answer that fits is never evidence of the difficulty (catalogue doNotInfer).
 */
function predictionsOf(ask, show) {
  const out = new Map();
  const add = (v, label, right) => v != null && v !== right && !out.has(v) && out.set(v, label);
  if (ask.kind === "missing") {
    const right = targetOf(ask, show);
    for (let k = 0; k <= 999; k++) if (l2r(show.e, k * 100) === show.eq * 100) add(k * 100, "WN-004", right);
    return out;
  }
  const src = sourceOf(ask, show);
  if (!src || ask.kind === "first" || ask.kind === "row") return out;
  const right = evalH(src);
  if (ask.kind === "closest") return out;
  add(l2r(src), "WN-004", right);
  add(addFirst(src), "add-first", right);
  if (src.op === "×" && !isNode(src.a) && !isNode(src.b)) {
    const a = leafH(src.a) / 100;
    const b = leafH(src.b) / 100;
    if (b >= 10 && b <= 99) add((a * (b % 10) + a * Math.floor(b / 10)) * 100, "WN-001", right);
  }
  if (src.op === "÷" && !isNode(src.a) && !isNode(src.b)) {
    const a = leafH(src.a) / 100;
    const b = leafH(src.b) / 100;
    const q = Math.floor(a / b);
    const r = a % b;
    if (r > 0 && r < 10) add(q * 100 + r * 10, "WN-003", right);
    if (r > 0) add(q * 100, "truncation", right);
  }
  return out;
}

/** For the reviewer: which pattern each wrong option (index) or typed value fits. */
function mixUpsOf(t) {
  const p = predictionsOf(t.ask, t.show);
  const out = {};
  if (t.type) for (const [v, label] of p) out[String(v)] = label;
  else
    t.options.forEach((o, i) => {
      if (t.ask.kind === "first") return;
      const v = valueOf(o);
      if (p.has(v)) out[String(i)] = p.get(v);
    });
  return out;
}

/** "Easy facts" (catalogue): every digit product is a single digit, so a slip has little room. */
function easyFacts(src) {
  if (!(isNode(src) && src.op === "×")) return false;
  const a = String(leafH(src.a) / 100);
  const b = String(leafH(src.b) / 100);
  return [...a].every((x) => [...b].every((y) => Number(x) * Number(y) < 10));
}

// ---- policy (catalogue numericPolicy and rangeNotes) -----------------------------------------------

function checkPolicy(lesson, m, where, problems) {
  const d = lesson.difficulty;
  const exprs = m.kind === "expr" ? (m.rows ?? [m.e]) : [];
  if (d === "WN-004") {
    for (const n of exprs) for (const h of leavesOf(n)) if (h % 100 || h > 9900) problems.push(`${where}: WN-004 numbers are whole and below 100`);
    if (m.kind === "packets" && (m.loose > 99 || m.each > 99 || m.groups > 9)) problems.push(`${where}: WN-004 numbers are below 100`);
    if (m.kind === "facts") for (const f of m.items) if (leafH(f.v) > 9900) problems.push(`${where}: WN-004 numbers are below 100`);
  }
  if (d === "WN-001") {
    for (const n of exprs)
      for (const x of nodesOf(n)) {
        if (x.op !== "×") continue;
        const a = leafH(x.a) / 100;
        const b = leafH(x.b) / 100;
        if (!(a >= 100 && a <= 999 && b >= 1 && b <= 99) && !(a <= 999 && b <= 10)) problems.push(`${where}: WN-001 multiplies a 3-digit number by at most a 2-digit number`);
      }
  }
  if (d === "WN-003") {
    for (const n of exprs)
      for (const x of nodesOf(n)) {
        if (x.op === "÷" && !(leafH(x.a) % 100 === 0 && leafH(x.a) <= 9900 && [2, 4, 5, 8, 10].includes(leafH(x.b) / 100)))
          problems.push(`${where}: WN-003 divides a whole number below 100 by 2, 4, 5, 8 or 10`);
        if (x.op === "×" && ![2, 4, 5, 8, 10].includes(leafH(x.b) / 100)) problems.push(`${where}: WN-003 multiplies back by the divisor`);
      }
    if (m.kind === "share" && !([2, 4, 5].includes(m.by) && m.total <= 99)) problems.push(`${where}: WN-003 shares below R100 among 2, 4 or 5`);
    if (m.kind === "onum" && m.mixed && ![2, 4, 5, 8, 10].includes(m.mixed[2])) problems.push(`${where}: WN-003 fractions are halves, quarters, fifths, eighths or tenths`);
  }
}

// ---- lessons ----------------------------------------------------------------------------------------

function checkQuestion(q, show, options, where, problems) {
  if (!(options.length >= 2 && options.length <= 3)) problems.push(`${where}: needs 2 or 3 answers`);
  options.forEach((o, i) => checkPicture(o, `${where} answer ${i + 1}`, problems));
  if (options.some(cues)) problems.push(`${where}: an answer card must not count, glow or show a result`);
  try {
    const values = options.map((o) => matchOf(q, o));
    if (new Set(values).size !== values.length) problems.push(`${where}: two answers are worth the same`);
    answerOf(q, show, options);
  } catch (e) {
    problems.push(`${where}: ${e.message}`);
  }
  if (q.kind === "same" && !options.every((o) => o.kind === "expr" && o.e && JSON.stringify(o.e).includes('"br":true')))
    problems.push(`${where}: "the same as" answers show their grouping with brackets (CAPS IP p.69)`);
  // Bracket presence alone must not give the answer away: at least two answers put brackets around
  // a × or ÷ (the general lesson teaches that brackets go there).
  if (q.kind === "same" && options.filter((o) => o.e && nodesOf(o.e).some((x) => x.br && PREC[x.op] === 2)).length < 2)
    problems.push(`${where}: brackets around × or ÷ alone pick out the answer; add a bracketed wrong answer`);
  if (q.kind === "closest") {
    try {
      const exact = q.of ? evalH(q.of) : valueOf(show);
      const near = options.map((o) => Math.abs(Math.log10(valueOf(o) / exact))).sort((a, b) => a - b);
      if (!(near[0] < Math.log10(2) && near[1] > Math.log10(5))) problems.push(`${where}: one estimate must be clearly closest`);
    } catch (e) {
      problems.push(`${where}: ${e.message}`);
    }
  }
}

const sayHas = (say, s) => ["en", "af"].some((l) => say?.[l] && new RegExp(`(^|[^\\d,])${s.replace(/[ ]/g, "\\s?")}(?![\\d,]*\\d)`).test(say[l]));

/** Every rule a lesson breaks, as plain sentences. Empty means it passes. */
function validateLesson(lesson) {
  const problems = [];
  const ids = new Set();
  let phase = 0;
  const taught = new Set();
  lesson.scenes.forEach((s, n) => {
    const where = `${lesson.lessonId} ${s.id}`;
    if (ids.has(s.id)) problems.push(`${where}: repeated id`);
    ids.add(s.id);
    const p = PHASES.indexOf(s.phase);
    if (p < 0) problems.push(`${where}: unknown phase ${s.phase}`);
    if (p < phase) problems.push(`${where}: goes back from "${PHASES[phase]}" to "${s.phase}"`);
    phase = Math.max(phase, p);
    base.checkSay(s.say, where, problems);
    const pics = [s.show];
    const d = s.do;
    if (d.kind === "ask") {
      checkQuestion(d.question, s.show, d.options, where, problems);
      base.checkSay(d.right, `${where} right`, problems);
      base.checkSay(d.reveal, `${where} reveal`, problems);
      base.checkSay(d.help?.say, `${where} help`, problems);
      if (d.help?.show) pics.push(d.help.show);
      else problems.push(`${where}: help needs a picture`);
      if (d.help?.why) {
        pics.push(d.help.why);
        if (!d.help.why.count && !d.help.why.anim) problems.push(`${where}: the why picture must demonstrate (count or move)`);
      } else problems.push(`${where}: no why picture`);
      pics.push(...d.options);
    } else if (d.kind === "work") {
      // The child taps each part of the picture to work it out; Wraggies only offers help.
      try {
        if (!partsOf(s.show).length) problems.push(`${where}: nothing for the child to work out`);
      } catch (e) {
        problems.push(`${where}: ${e.message}`);
      }
      if (cues(s.show)) problems.push(`${where}: the child works it out: the picture starts plain`);
      base.checkSay(d.done, `${where} done`, problems);
      base.checkOffer(d, where, problems);
    } else if (d.kind === "shade") {
      if (s.show.kind !== "grid" || s.show.h !== 0) problems.push(`${where}: shading starts on an empty grid`);
      if (!(d.target > 0 && d.target <= 100 && d.target % 10 === 0)) problems.push(`${where}: shade whole tenths`);
      base.checkSay(d.done, `${where} done`, problems);
      base.checkOffer(d, where, problems);
    } else if (d.kind === "finish") {
      if (n !== lesson.scenes.length - 1) problems.push(`${where}: finish must be last`);
    } else if (d.kind !== "next") problems.push(`${where}: unknown action ${d.kind}`);
    if (n > 0 && DOING.includes(d.kind) && !["pointing", "encouraging"].includes(s.pose)) problems.push(`${where}: a doing scene points or encourages`);
    pics.forEach((m, k) => {
      checkPicture(m, k ? `${where} picture ${k + 1}` : where, problems);
      if (PICTURES.includes(m?.kind)) {
        checkPolicy(lesson, m, where, problems);
        for (const key of keyOf(m)) taught.add(key);
      }
    });
  });
  problems.push(...poses.checkPoses(lesson));
  if (/\d\.\d/.test(JSON.stringify([lesson.scenes, lesson.tasks ?? []]))) problems.push(`${lesson.lessonId}: a decimal point; write the decimal comma`);
  if (lesson.scenes.at(-1)?.do.kind !== "finish") problems.push(`${lesson.lessonId}: no finish`);
  for (const ph of PHASES) if (!lesson.scenes.some((s) => s.phase === ph)) problems.push(`${lesson.lessonId}: no "${ph}" part`);

  // Later questions: on your own, fresh, no help and no cue.
  const tasks = lesson.tasks ?? [];
  const seen = new Set();
  for (const t of tasks) {
    const where = `${lesson.lessonId} ${t.id}`;
    base.checkSay(t.say, where, problems);
    checkPicture(t.show, where, problems);
    checkPolicy(lesson, t.show, where, problems);
    if ("pose" in t) problems.push(`${where}: later questions have no pose`);
    if (!t.form) problems.push(`${where}: no form`);
    if (cues(t.show)) problems.push(`${where}: on your own nothing counts, glows, moves or shows a result`);
    if (t.ask.of) {
      if (t.show.kind !== "facts") problems.push(`${where}: a story question shows its facts, not the calculation`);
      else {
        const given = t.show.items.map((f) => leafH(f.v)).sort((a, b) => a - b);
        const used = leavesOf(t.ask.of).sort((a, b) => a - b);
        if (given.join() !== used.join()) problems.push(`${where}: the calculation must use exactly the facts shown`);
      }
    }
    let answer = null;
    if (t.type) {
      if (t.options) problems.push(`${where}: a typed answer has no options`);
      if (!["value", "missing"].includes(t.ask.kind)) problems.push(`${where}: this question cannot be typed`);
      try {
        answer = targetOf(t.ask, t.show);
        if (numbersOf(t.show).includes(answer)) problems.push(`${where}: the picture shows the answer`);
        if (sayHas(t.say, fmt(answer))) problems.push(`${where}: the question says the answer`);
      } catch (e) {
        problems.push(`${where}: ${e.message}`);
      }
    } else {
      checkQuestion(t.ask, t.show, t.options, where, problems);
      try {
        const right = t.options[answerOf(t.ask, t.show, t.options)];
        const c = calcOf(right);
        if (c?.text && sayHas(t.say, c.text.replace(/^R/, ""))) problems.push(`${where}: the question says the answer`);
      } catch {
        /* reported above */
      }
    }
    // Fresh: never a calculation from the lesson's teaching, nor one asked twice.
    let src = null;
    try {
      src = sourceOf(t.ask, t.show);
    } catch {
      /* reported above */
    }
    const key = src ? text(src) : null;
    if (key && taught.has(key)) problems.push(`${where}: ${key} was taught in this lesson; ask a new calculation`);
    if (key && seen.has(key)) problems.push(`${where}: ${key} is asked twice`);
    if (key) seen.add(key);
  }
  if (tasks.length) {
    if (new Set(tasks.map((t) => t.form)).size < base.MIN_FORMS) problems.push(`${lesson.lessonId}: later questions need at least ${base.MIN_FORMS} forms`);
    if (!tasks.some((t) => t.type)) problems.push(`${lesson.lessonId}: later questions need a typed answer`);
    // A story the learner sets up alone (applied in context). It is labelled "transfer" only when
    // its calculation shape is a genuinely new application (founder, decision 273): see
    // crossLessonProblems, which checks that against every lesson of the difficulty.
    if (!tasks.some((t) => t.form === "story")) problems.push(`${lesson.lessonId}: later questions need a story question`);
    for (const t of tasks.filter((x) => x.form === "story" || x.form === "transfer"))
      if (!t.ask.of) problems.push(`${lesson.lessonId} ${t.id}: a story question has facts the learner sets up alone`);
    if (tasks.filter((t) => t.type).length < 3) problems.push(`${lesson.lessonId}: later questions need at least 3 typed answers`);
    const srcs = tasks.map((t) => {
      try {
        if (t.ask.kind === "missing") return null;
        return sourceOf(t.ask, t.show);
      } catch {
        return null;
      }
    });
    // The catalogue's independent check for each difficulty.
    if (lesson.difficulty === "WN-004") {
      if (!srcs.some((s) => s && l2r(s) === evalH(s) && PREC[s.op] === 1)) problems.push(`${lesson.lessonId}: include one where left to right is right`);
      if (!tasks.some((t) => ["same", "missing"].includes(t.ask.kind))) problems.push(`${lesson.lessonId}: include a missing-number or "the same as" question`);
    }
    if (lesson.difficulty === "WN-001" && !srcs.some((s) => s && easyFacts(s))) problems.push(`${lesson.lessonId}: include one with easy facts`);
    if (lesson.difficulty === "WN-003" && !srcs.some((s) => s && s.op === "÷" && leafH(s.b) === 1000)) problems.push(`${lesson.lessonId}: include a division by 10`);
  }
  return problems;
}

/** The shape of a calculation, numbers left out: 18 + 6 × 4 and 12 + 7 × 9 are both "n + n × n". */
function shapeOf(n) {
  if (!isNode(n)) return "n";
  const s = `${shapeOf(n.a)} ${n.op} ${shapeOf(n.b)}`;
  return n.br ? `(${s})` : s;
}
function shapesOfPic(m) {
  switch (m.kind) {
    case "expr":
      return (m.rows ?? [m.e]).map(shapeOf);
    case "cols":
    case "area":
      return ["n × n"];
    case "packets":
      return ["n + n × n"];
    case "share":
      return ["n ÷ n"];
    default:
      return [];
  }
}
const picsOf = (s) => [s.show, ...(s.do.options ?? []), ...(s.do.help ? [s.do.help.show, s.do.help.why] : [])].filter(Boolean);
/** The values a teaching picture shows or works out (totals, terms, rows, parts of a rectangle). */
function valuesOfPic(m) {
  const out = [];
  try {
    out.push(valueOf(m));
  } catch {
    /* no single value */
  }
  if (["expr", "cols", "area"].includes(m.kind))
    try {
      out.push(...partsOf(m));
    } catch {
      /* a box */
    }
  return out;
}
/** The value a later question is about: its answer and the true result of its calculation. */
function taskValues(t) {
  if (t.type) return [targetOf(t.ask, t.show)];
  const src = sourceOf(t.ask, t.show);
  // An estimate's options are round numbers; what must be new is the calculation's true value.
  if (t.ask.kind === "closest") return [evalH(src)];
  const right = valueOf(t.options[answerOf(t.ask, t.show, t.options)]);
  return [...new Set([right, ...(src ? [evalH(src)] : [])])];
}

/**
 * Rules across the lessons of one difficulty (assessment review, 22 December 2026):
 *   - no later question repeats a calculation or an answer value from any teaching or any other
 *     later question of the same difficulty (a learner may meet all three lessons);
 *   - a question labelled "transfer" has a calculation shape no lesson of the difficulty teaches,
 *     and no other later question of the difficulty asks (decision 273).
 */
function crossLessonProblems(all) {
  const problems = [];
  for (const d of [...new Set(all.map((l) => l.difficulty))]) {
    const group = all.filter((l) => l.difficulty === d);
    const keys = new Set();
    const values = new Set();
    const shapes = new Set();
    for (const l of group)
      for (const s of l.scenes)
        for (const m of picsOf(s)) {
          if (!PICTURES.includes(m.kind)) continue;
          keyOf(m).forEach((k) => keys.add(k));
          valuesOfPic(m).forEach((v) => values.add(v));
          shapesOfPic(m).forEach((x) => shapes.add(x));
        }
    const askedKeys = new Map();
    const askedValues = new Map();
    for (const l of group)
      for (const t of l.tasks) {
        const where = `${l.lessonId} ${t.id}`;
        let src = null;
        let vals = [];
        try {
          src = sourceOf(t.ask, t.show);
          vals = taskValues(t);
        } catch (e) {
          problems.push(`${where}: ${e.message}`);
          continue;
        }
        const key = src ? text(src) : null;
        if (key && keys.has(key)) problems.push(`${where}: ${key} is taught in a ${d} lesson`);
        if (key && askedKeys.has(key)) problems.push(`${where}: ${key} is also asked in ${askedKeys.get(key)}`);
        if (key) askedKeys.set(key, t.id);
        for (const v of vals) {
          if (values.has(v)) problems.push(`${where}: the value ${fmt(v)} is shown in a ${d} lesson`);
          if (askedValues.has(v)) problems.push(`${where}: the value ${fmt(v)} is also an answer in ${askedValues.get(v)}`);
          askedValues.set(v, t.id);
        }
        if (t.form === "transfer") {
          const shape = src ? shapeOf(src) : null;
          if (!shape || shapes.has(shape)) problems.push(`${where}: labelled transfer, but its shape ${shape} is taught in a ${d} lesson`);
          const others = group.flatMap((x) => x.tasks).filter((x) => x !== t && x.ask.kind !== "missing");
          if (shape && others.some((x) => shapeOf(sourceOf(x.ask, x.show)) === shape))
            problems.push(`${where}: labelled transfer, but its shape ${shape} is asked elsewhere`);
        }
      }
  }
  return problems;
}

module.exports = {
  shapeOf,
  crossLessonProblems,
  OPS_KINDS,
  PICTURES,
  parseOps,
  fmt,
  evalH,
  text,
  l2r,
  addFirst,
  terms,
  partsOf,
  valueOf,
  keyOf,
  calcOf,
  cues,
  sourceOf,
  targetOf,
  answerOf,
  taskAnswer,
  predictionsOf,
  mixUpsOf,
  easyFacts,
  validateLesson,
  words: base.words,
  MAX_WORDS: base.MAX_WORDS,
  HARD_MAX_WORDS: base.HARD_MAX_WORDS,
};
