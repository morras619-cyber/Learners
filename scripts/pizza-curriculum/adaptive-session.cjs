// PS2C.3: isolated adaptive selection. Design heuristics, not CAPS mastery thresholds.
function gcd(a, b) {
  while (b) {
    const r = a % b;
    a = b;
    b = r;
  }
  return Math.abs(a) || 1;
}

function score(q) {
  const o = q.operands,
    k = q.kind;
  const a = typeof o.a === "object" ? o.a.n : o.a,
    b = typeof o.b === "object" ? o.b.n : o.b;
  const d = typeof o.a === "object" ? o.a.d : o.d,
    e = typeof o.b === "object" ? o.b.d : o.e;
  switch (k) {
    case "count":
      return o.n;
    case "share":
      return o.total + o.people;
    case "price":
    case "change":
    case "balance":
      return (
        Math.max(a, b) +
        (k === "price" && (a % 10) + (b % 10) >= 10 ? 15 : 0) +
        (k !== "price" && a % 10 < b % 10 ? 15 : 0)
      );
    case "slicePrice":
      return o.total + o.q;
    case "unit":
    case "nonunit":
      return o.d + o.n - 1;
    case "compare": {
      const n = a ?? o.n,
        h = b ?? o.h;
      return Math.max(d, e) + (d !== e ? 5 : 0) + (n !== 1 && h !== 1 ? 3 : 0);
    }
    case "equivalent": {
      if (o.otherD) return Math.max(o.d, o.otherD);
      const base = d,
        target = o.denominator ?? o.target;
      return base + target / base + (a ?? o.n);
    }
    case "portion":
      return o.total + (a ?? o.n) * 3 + (d ?? o.d);
    case "percent":
    case "conversion": {
      if (o.total !== undefined) return o.total / 10 + ([10, 25, 50].includes(o.percent) ? 0 : 10);
      return (d ?? o.d) + (a ?? o.n);
    }
    case "discount":
      return o.total / 10 + ([10, 25, 50].includes(o.percent) ? 0 : 10);
    case "decimal": {
      const scale = o.scale ?? 100;
      return (
        Math.floor(Math.max(a, b) / scale) +
        (o.op === "−" ? 5 : 0) +
        (o.op === "+" && (a % scale) + (b % scale) >= scale ? 8 : 0) +
        (o.op === "−" && a % scale < b % scale ? 8 : 0)
      );
    }
    case "likeAdd":
    case "relatedAdd":
    case "unrelatedAdd":
    case "fractionSubtract":
    case "mixed":
    case "multiplyFraction": {
      const x = Math.max(d, e),
        l = (d * e) / gcd(d, e),
        n = a % d,
        h = b % e;
      const regroup = (o.op === "+" && n * e + h * d >= d * e) || (o.op === "−" && n * e < h * d);
      return (
        x +
        (l / x - 1) * 3 +
        (n === 1 && h === 1 ? 0 : 3) +
        (regroup ? 8 : 0) +
        (k === "mixed" ? Math.floor(a / d) + Math.floor(b / e) : 0)
      );
    }
    default:
      throw Error("Unknown difficulty form: " + k);
  }
}

function canonical(q) {
  const o = q.operands,
    k = q.kind;
  const a = typeof o.a === "object" ? o.a.n : o.a,
    b = typeof o.b === "object" ? o.b.n : o.b;
  const d = typeof o.a === "object" ? o.a.d : o.d,
    e = typeof o.b === "object" ? o.b.d : o.e;
  if (
    [
      "likeAdd",
      "relatedAdd",
      "unrelatedAdd",
      "fractionSubtract",
      "mixed",
      "multiplyFraction",
    ].includes(k)
  ) {
    const parts = [a + "/" + d, b + "/" + e];
    if (o.op === "+" || o.op === "×") parts.sort();
    return k + ":" + o.op + ":" + parts.join("|");
  }
  if (k === "price" || (k === "decimal" && o.op === "+"))
    return k + ":" + [a, b].sort((x, y) => x - y).join("|");
  if (k === "compare") return k + ":" + [`${a ?? o.n}/${d}`, `${b ?? o.h}/${e}`].sort().join("|");
  // Percent-to-fraction labels differ across grades; equivalent across two objective mappings is the same exercise.
  return k + ":" + JSON.stringify(o, Object.keys(o).sort().concat(["n", "d", "whole"]));
}

function createAdaptiveSession(candidates, { seed, grade, term, maxQuestions = 40 }) {
  if (
    !Number.isSafeInteger(seed) ||
    seed < 0 ||
    seed > 4294967295 ||
    !Number.isInteger(grade) ||
    grade < 1 ||
    grade > 7 ||
    !Number.isInteger(term) ||
    term < 1 ||
    term > 4 ||
    !Number.isInteger(maxQuestions) ||
    maxQuestions < 1 ||
    maxQuestions > 100
  )
    throw Error("Invalid offline session");
  if (!Array.isArray(candidates) || !candidates.length)
    throw Error("No explicitly scoped candidates");
  const copy = (x) => JSON.parse(JSON.stringify(x));
  const groups = new Map(),
    ids = new Set();
  for (const original of candidates) {
    const q = copy(original);
    if (
      q.evidence !== "DEMO_ONLY" ||
      q.releaseAllowed !== false ||
      !q.id ||
      !q.prompt?.en ||
      !q.prompt?.af ||
      !q.answer ||
      ids.has(q.id)
    )
      throw Error("Invalid or duplicate candidate");
    const m = q.objectiveCode?.match(/^G([1-7])-T([1-4])-/);
    if (
      !m ||
      Number(m[1]) !== grade ||
      Number(m[2]) > term ||
      (q.grade !== undefined && q.grade !== grade) ||
      (q.sourceTerm !== undefined && q.sourceTerm !== Number(m[2])) ||
      (q.mode !== undefined && q.mode !== (Number(m[2]) === term ? "current" : "revision"))
    )
      throw Error("Outside selected grade/term");
    ids.add(q.id);
    const key = q.objectiveCode + ":" + q.kind,
      s = score(q);
    if (!Number.isFinite(s) || s < 0) throw Error("Unscored form");
    if (!groups.has(key))
      groups.set(key, {
        key,
        kind: q.kind,
        objectiveCode: q.objectiveCode,
        rows: [],
        tier: 0,
        up: 0,
        down: 0,
        shown: 0,
        independentCorrect: 0,
        independentWrong: 0,
        assisted: 0,
        skipped: 0,
      });
    groups.get(key).rows.push({ q, s, fingerprint: canonical(q) });
  }
  let rng = seed >>> 0;
  function random() {
    rng = (Math.imul(1664525, rng) + 1013904223) >>> 0;
    return rng / 4294967296;
  }
  // Separate ranks by distinct complexity scores. Small pools stay at one tier.
  for (const g of groups.values()) {
    const values = [...new Set(g.rows.map((r) => r.s))].sort((a, b) => a - b);
    g.tiers = Math.min(3, values.length);
    for (const r of g.rows) r.tier = Math.floor((values.indexOf(r.s) * g.tiers) / values.length);
  }
  const seen = new Set();
  let active = null,
    issued = 0,
    lastKind = null;
  function snapshot() {
    return {
      grade,
      term,
      issued,
      activeId: active?.row.q.id ?? null,
      groups: [...groups.values()].map(
        ({
          key,
          kind,
          objectiveCode,
          tier,
          tiers,
          up,
          down,
          shown,
          independentCorrect,
          independentWrong,
          assisted,
          skipped,
        }) => ({
          key,
          kind,
          objectiveCode,
          tier: tier + 1,
          tiers,
          up,
          down,
          shown,
          independentCorrect,
          independentWrong,
          assisted,
          skipped,
        }),
      ),
      evidence: "DEMO_ONLY",
      masteryAllowed: false,
      rewardAllowed: false,
    };
  }
  function next() {
    if (active) throw Error("Finish or skip the current question first");
    if (issued >= maxQuestions) return { status: "session-complete" };
    const available = [];
    for (const g of groups.values()) {
      const rows = g.rows.filter((r) => r.tier <= g.tier && !seen.has(r.fingerprint));
      if (!rows.length) continue;
      const top = Math.max(...rows.map((r) => r.tier));
      available.push({ g, rows: rows.filter((r) => r.tier === top) });
    }
    if (!available.length) return { status: "eligible-pool-exhausted" };
    // Prefer the least-served activity overall, then the least-served objective within that activity.
    const served = (k) =>
      [...groups.values()].filter((g) => g.kind === k).reduce((n, g) => n + g.shown, 0);
    const min = Math.min(...available.map((x) => served(x.g.kind)));
    let choices = available.filter((x) => served(x.g.kind) === min);
    if (choices.some((x) => x.g.kind !== lastKind))
      choices = choices.filter((x) => x.g.kind !== lastKind);
    const least = Math.min(...choices.map((x) => x.g.shown));
    choices = choices.filter((x) => x.g.shown === least);
    const { g, rows } = choices[Math.floor(random() * choices.length)],
      row = rows[Math.floor(random() * rows.length)];
    active = { g, row, help: false, wrong: false, attempts: 0 };
    seen.add(row.fingerprint);
    issued++;
    g.shown++;
    lastKind = g.kind;
    const q = copy(row.q);
    delete q.answer;
    delete q.diagnosticCandidate;
    if (q.presentation) delete q.presentation.answerLabel;
    if (q.presentation?.kind === "equivalentDiagrams" && q.operands) delete q.operands.otherN;
    return { status: "question", question: q, difficulty: row.tier + 1 };
  }
  function current(id) {
    if (!active || active.row.q.id !== id) throw Error("Stale or unknown question");
    return active;
  }
  function help(id) {
    const a = current(id);
    a.help = true;
    return { status: "help-requested", evidence: "DEMO_ONLY" };
  }
  function mark(a, outcome) {
    const { g, row } = a;
    if (outcome === "independent-correct") {
      g.independentCorrect++;
      g.down = 0;
      // A fallback easier question never qualifies for promotion at the higher target tier.
      if (row.tier === g.tier) {
        g.up++;
        if (g.up >= 3) {
          g.tier = Math.min(g.tiers - 1, g.tier + 1);
          g.up = 0;
        }
      } else g.up = 0;
    } else if (outcome === "independent-wrong") {
      g.independentWrong++;
      g.up = 0;
      g.down++;
      if (g.down >= 2) {
        g.tier = Math.max(0, g.tier - 1);
        g.down = 0;
      }
    } else if (outcome === "assisted") {
      g.assisted++;
      g.up = 0;
      g.down = 0;
    } else {
      g.skipped++;
      g.up = 0;
      g.down = 0;
    }
  }
  function correct(q, a) {
    if (!a || a.kind !== q.answer.kind) return false;
    if (a.kind === "fraction") {
      if (
        !Number.isSafeInteger(a.n) ||
        !Number.isSafeInteger(a.d) ||
        a.d <= 0 ||
        Math.abs(a.n) > 1000000 ||
        a.d > 1000000
      )
        return false;
      return a.n * q.answer.d === a.d * q.answer.n;
    }
    if (a.kind === "comparison")
      return ["<", "=", ">"].includes(a.value) && a.value === q.answer.value;
    return Number.isSafeInteger(a.value) && a.value === q.answer.value;
  }
  function submit(id, answer) {
    const a = current(id);
    // Malformed answers are not mathematical attempts.
    const kind = a.row.q.answer.kind;
    if (
      !answer ||
      answer.kind !== kind ||
      (kind === "fraction"
        ? !Number.isSafeInteger(answer.n) ||
          !Number.isSafeInteger(answer.d) ||
          answer.d <= 0 ||
          Math.abs(answer.n) > 1000000 ||
          answer.d > 1000000
        : kind === "comparison"
          ? !["<", "=", ">"].includes(answer.value)
          : !Number.isSafeInteger(answer.value))
    )
      return { status: "invalid-answer" };
    a.attempts++;
    if (!correct(a.row.q, answer)) {
      if (!a.help && !a.wrong) {
        mark(a, "independent-wrong");
        a.wrong = true;
      }
      return { status: "retry", offerHelp: true, evidence: "DEMO_ONLY" };
    }
    const outcome = a.wrong ? "correct-after-retry" : a.help ? "assisted" : "independent-correct";
    if (outcome !== "correct-after-retry") mark(a, outcome);
    active = null;
    return {
      status: "correct",
      outcome,
      evidence: "DEMO_ONLY",
      masteryAllowed: false,
      rewardAllowed: false,
    };
  }
  function skip(id) {
    const a = current(id);
    if (!a.wrong) mark(a, "skipped");
    active = null;
    return { status: "skipped", evidence: "DEMO_ONLY" };
  }
  return { next, help, submit, skip, snapshot };
}
module.exports = { score, canonical, createAdaptiveSession };
