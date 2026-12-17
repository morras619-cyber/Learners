// PS2C.1: offline candidate question generator. No runtime, database, learner or reward integration.
function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) {
    const r = a % b;
    a = b;
    b = r;
  }
  return a || 1;
}

function fraction(n, d = 1) {
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d) || d <= 0)
    throw new RangeError("Invalid fraction");
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
}

function add(a, b) {
  return fraction(a.n * b.d + b.n * a.d, a.d * b.d);
}

function subtract(a, b) {
  return fraction(a.n * b.d - b.n * a.d, a.d * b.d);
}

function fractionText(a) {
  return a.n + "/" + a.d;
}

function moneyText(c, af) {
  return "R" + Math.floor(c / 100) + (af ? "," : ".") + String(c % 100).padStart(2, "0");
}

function checkAnswer(question, answer) {
  if (!question || !question.answer || !answer || answer.kind !== question.answer.kind)
    return false;
  if (answer.kind === "fraction") {
    if (
      !Number.isSafeInteger(answer.n) ||
      !Number.isSafeInteger(answer.d) ||
      answer.d <= 0 ||
      Math.abs(answer.n) > 1000000 ||
      answer.d > 1000000
    )
      return false;
    const f = fraction(answer.n, answer.d);
    return f.n === question.answer.n && f.d === question.answer.d;
  }
  if (["integer", "percent", "cents"].includes(answer.kind))
    return Number.isSafeInteger(answer.value) && answer.value === question.answer.value;
  if (answer.kind === "comparison")
    return ["<", "=", ">"].includes(answer.value) && answer.value === question.answer.value;
  return false;
}

function draftPolicy(registry, trace, request) {
  if (
    !request ||
    request.purpose !== "offline-demo" ||
    request.grade !== 6 ||
    request.term !== 2 ||
    request.sourceSet !== "2026 ATP"
  )
    throw Error("PS2C.1 accepts only the explicit Grade 6 Term 2 offline source snapshot");
  if (registry.releaseAllowed !== false || trace.releaseAllowed !== false)
    throw Error("Expected blocked traceability snapshot");
  if (!Array.isArray(request.eligibleObjectiveCodes) || !request.eligibleObjectiveCodes.length)
    throw Error("Explicit objective selection required");
  const kinds = {
    compare: "G6-T2-05-01",
    relatedAdd: "G6-T2-05-02",
    fractionSubtract: "G6-T2-05-02",
    mixed: "G6-T2-05-03",
    portion: "G6-T2-05-04",
    percent: "G6-T2-05-06",
    equivalent: "G6-T2-05-07",
    conversion: "G6-T2-05-08",
    decimal: "G6-T2-06-04",
  };
  const known = new Set(Object.values(kinds));
  if (request.eligibleObjectiveCodes.some((c) => !known.has(c)))
    throw Error("Unknown or unsupported objective");
  const selected = {};
  for (const [kind, objectiveCode] of Object.entries(kinds)) {
    if (!request.eligibleObjectiveCodes.includes(objectiveCode)) continue;
    const matches = registry.mappings.filter(
      (m) =>
        m.activity === kind &&
        m.objectiveCode === objectiveCode &&
        m.grade === 6 &&
        m.term === 2 &&
        m.status === "CANDIDATE_ONLY",
    );
    if (matches.length !== 1) throw Error("Missing exact objective candidate: " + kind);
    const m = matches[0],
      t = trace.rows.find((x) => x.mappingId === kind + ":" + objectiveCode + ":" + m.templateKey);
    if (!t || t.releaseAllowed !== false) throw Error("Missing blocked source trace: " + kind);
    selected[kind] = {
      objectiveCode,
      templateKey: m.templateKey,
      params: JSON.parse(JSON.stringify(m.params)),
      diagnosticCandidate: t.diagnosticSkillCode ?? null,
    };
  }
  return {
    schemaVersion: 1,
    purpose: "offline-demo",
    sourceSet: request.sourceSet,
    grade: 6,
    term: 2,
    releaseAllowed: false,
    masteryAllowed: false,
    rewardAllowed: false,
    selected,
  };
}

function rawQuestion(kind, entry, key, operands, answer, en, af) {
  return {
    id: "g6-pizza-" + kind + "-" + key,
    kind,
    objectiveCode: entry.objectiveCode,
    diagnosticCandidate: entry.diagnosticCandidate,
    operands,
    answer,
    prompt: { en, af },
    evidence: "DEMO_ONLY",
    releaseAllowed: false,
  };
}

function buildPool(policy, kind) {
  if (
    !policy ||
    policy.purpose !== "offline-demo" ||
    policy.grade !== 6 ||
    policy.term !== 2 ||
    policy.releaseAllowed !== false ||
    policy.masteryAllowed !== false ||
    policy.rewardAllowed !== false
  )
    throw Error("Not an offline candidate policy");
  const entry = policy.selected[kind];
  if (!entry) throw Error("Activity is not explicitly selected: " + kind);
  const p = entry.params,
    result = [],
    seen = new Set();
  const make = (key, operands, answer, en, af) => {
    if (seen.has(key)) return;
    seen.add(key);
    result.push(rawQuestion(kind, entry, key, operands, answer, en, af));
  };
  const f = (n, d) => ({ n, d }); // retain the displayed denominators, reduce only answers
  const fa = (a) => ({ kind: "fraction", ...a });
  const int = (value) => ({ kind: "integer", value });
  const ds = p.denominators || [];
  if (kind === "relatedAdd" || kind === "fractionSubtract") {
    const isAdd = kind === "relatedAdd",
      sign = isAdd ? "+" : "−";
    if (p.mode !== "related" || !p.ops.includes(sign) || p.mixed !== false)
      throw Error("Unexpected fraction operation policy");
    for (const d of ds)
      for (const e of ds) {
        if (d === e || (d % e !== 0 && e % d !== 0)) continue; // deliberately isolate unlike but related denominators
        for (let n = 1; n < d; n++)
          for (let m = 1; m < e; m++) {
            const a = f(n, d),
              b = f(m, e);
            // Require the displayed operands to be in simplest form; no hidden unrelated denominators.
            if (gcd(n, d) !== 1 || gcd(m, e) !== 1) continue;
            const ans = isAdd ? add(a, b) : subtract(a, b);
            if (ans.n <= 0 || ans.n > ans.d) continue;
            const key = (
              isAdd ? [fractionText(a), fractionText(b)].sort() : [fractionText(a), fractionText(b)]
            ).join("-");
            make(
              key,
              { a, b, op: sign },
              fa(ans),
              isAdd
                ? "A customer wants olives on " +
                    fractionText(a) +
                    " of a pizza and on a separate part of " +
                    fractionText(b) +
                    ". What fraction of the pizza gets olives altogether?"
                : "The shop has " +
                    fractionText(a) +
                    " of a pizza left. A customer buys " +
                    fractionText(b) +
                    " of the whole pizza. What fraction of the whole pizza remains?",
              isAdd
                ? "’n Klant wil olywe op " +
                    fractionText(a) +
                    " van ’n pizza en op ’n ander deel van " +
                    fractionText(b) +
                    " hê. Op watter breuk van die pizza moet jy altesaam olywe sit?"
                : "Die winkel het " +
                    fractionText(a) +
                    " van ’n pizza oor. ’n Klant koop " +
                    fractionText(b) +
                    " van die hele pizza. Watter breuk van die hele pizza bly oor?",
            );
          }
      }
  } else if (kind === "compare") {
    if (!Array.isArray(p.mode) || !["same", "unit", "related"].every((x) => p.mode.includes(x)))
      throw Error("Unexpected comparison policy");
    for (const d of ds)
      for (const e of ds) {
        const ns = [...new Set([1, Math.floor(d / 2), d - 1])],
          ms = [...new Set([1, Math.floor(e / 2), e - 1])];
        for (const n of ns)
          for (const m of ms) {
            if (d !== e && d % e !== 0 && e % d !== 0 && !(n === 1 && m === 1)) continue;
            const a = f(n, d),
              b = f(m, e),
              v = n * e - m * d,
              answer = v === 0 ? "=" : v < 0 ? "<" : ">";
            make(
              fractionText(a) + "-" + fractionText(b),
              { a, b },
              { kind: "comparison", value: answer },
              "Ben orders " +
                fractionText(a) +
                " of a pizza. Aisha orders " +
                fractionText(b) +
                " of a pizza of the same size. Compare Ben’s order with Aisha’s using <, = or >.",
              "Ben bestel " +
                fractionText(a) +
                " van ’n pizza. Aisha bestel " +
                fractionText(b) +
                " van ’n ewe groot pizza. Vergelyk Ben se bestelling met Aisha s’n. Kies <, = of >.",
            );
          }
      }
  } else if (kind === "mixed") {
    if (!p.mixed || !p.ops.includes("+") || !p.ops.includes("−"))
      throw Error("Unexpected mixed-number policy");
    // Existing FR6-MIXED diagnostic forms are same-denominator only.
    for (const d of ds)
      for (let w = 1; w <= 3; w++)
        for (let v = 1; v <= 2; v++)
          for (let n = 1; n < d; n++)
            for (let m = 1; m < d; m++)
              for (const op of ["+", "−"]) {
                const a = f(w * d + n, d),
                  b = f(v * d + m, d),
                  ans = op === "+" ? add(a, b) : subtract(a, b);
                if (ans.n <= 0) continue;
                const at = w + " " + n + "/" + d,
                  bt = v + " " + m + "/" + d;
                const key = op + "-" + (op === "+" ? [at, bt].sort() : [at, bt]).join("-");
                make(
                  key,
                  { a, b, op, mixedA: { whole: w, n, d }, mixedB: { whole: v, n: m, d } },
                  fa(ans),
                  op === "+"
                    ? "You need to prepare " +
                        at +
                        " pizzas for one order and " +
                        bt +
                        " for another. How many pizzas do you need altogether?"
                    : "There are " +
                        at +
                        " pizzas ready to sell. You sell " +
                        bt +
                        " pizzas. How many pizzas remain?",
                  op === "+"
                    ? "Jy moet " +
                        at +
                        " pizzas vir een bestelling en " +
                        bt +
                        " vir ’n ander bestelling maak. Hoeveel pizzas het jy altesaam nodig?"
                    : "Daar is " +
                        at +
                        " pizzas gereed om te verkoop. Jy verkoop " +
                        bt +
                        " pizzas. Hoeveel pizzas bly oor?",
                );
              }
  } else if (kind === "portion") {
    for (const d of ds)
      for (let n = 1; n < d; n++)
        for (const factor of [2, 3, 4, 5, 6, 8]) {
          const total = d * factor;
          if (total > p.max || gcd(n, d) !== 1) continue;
          make(
            n + "-" + d + "-" + total,
            { a: f(n, d), total },
            int(n * factor),
            "You have " +
              total +
              " mushrooms. Use " +
              n +
              "/" +
              d +
              " of them. How many mushrooms must you use?",
            "Jy het " +
              total +
              " sampioene. Gebruik " +
              n +
              "/" +
              d +
              " daarvan. Hoeveel sampioene moet jy gebruik?",
          );
        }
  } else if (kind === "equivalent") {
    for (const d of ds)
      for (let n = 1; n < d; n++)
        for (let k = 2; k <= p.maxFactor; k++) {
          const denominator = d * k;
          if (denominator > 100 || gcd(n, d) !== 1) continue;
          make(
            n + "-" + d + "-" + denominator,
            { a: f(n, d), denominator },
            int(n * k),
            "An order card shows " +
              n +
              "/" +
              d +
              " of a pizza. Complete the equivalent fraction with denominator " +
              denominator +
              ". What is the missing numerator?",
            "’n Bestelkaart wys " +
              n +
              "/" +
              d +
              " van ’n pizza. Voltooi die ekwivalente breuk met noemer " +
              denominator +
              ". Watter teller ontbreek?",
          );
        }
  } else if (kind === "percent") {
    if (p.change !== false)
      throw Error("Percentage-of policy must not be a discount-final-price policy");
    for (const percent of p.percents)
      for (let total = 20; total <= Math.min(p.max, 200); total += 10) {
        const value = (percent * total) / 100;
        if (!Number.isInteger(value)) continue;
        make(
          percent + "-" + total,
          { percent, total },
          int(value),
          "A pizza order costs R" +
            total +
            " before the discount. The shop offers a " +
            percent +
            "% discount. How many rand will be taken off the original price?",
          "’n Pizzabestelling kos R" +
            total +
            " voor afslag. Die winkel bied " +
            percent +
            "% afslag. Hoeveel rand word van die oorspronklike prys afgetrek?",
        );
      }
  } else if (kind === "conversion") {
    if (!p.pairs.includes("fp")) throw Error("Fraction to percentage is not selected");
    for (const d of ds)
      for (let n = 1; n < d; n++) {
        const value = (n * 100) / d;
        if (!Number.isInteger(value) || gcd(n, d) !== 1) continue;
        make(
          n + "-" + d,
          { a: f(n, d) },
          { kind: "percent", value },
          "An order card shows " +
            n +
            "/" +
            d +
            " of a pizza. What percentage of the whole pizza is that?",
          "’n Bestelkaart wys " +
            n +
            "/" +
            d +
            " van ’n pizza. Watter persentasie van die hele pizza is dit?",
        );
      }
  } else if (kind === "decimal") {
    if (p.places !== 2 || !p.ops.includes("+") || !p.ops.includes("−"))
      throw Error("Unexpected money policy");
    const max = p.maxWhole * 100;
    // App design limits: realistic prices in integer cents, no rounding, no fractional cents.
    for (const a of [1250, 1975, 2250, 3250, 4750, 6750, 8950])
      for (const b of [250, 575, 750, 1050, 1275, 2250, 3250, 5000, 10000])
        for (const op of ["+", "−"]) {
          const value = op === "+" ? a + b : a - b;
          if (a > max || b > max || value <= 0 || value > max) continue;
          const key = op + "-" + (op === "+" ? [a, b].sort((x, y) => x - y) : [a, b]).join("-");
          make(
            key,
            { a, b, op },
            { kind: "cents", value },
            op === "+"
              ? "Cheese costs " +
                  moneyText(a, false) +
                  " and mushrooms cost " +
                  moneyText(b, false) +
                  ". What is the total cost?"
              : "You have " +
                  moneyText(a, false) +
                  " left to buy ingredients. You spend " +
                  moneyText(b, false) +
                  ". How much money remains?",
            op === "+"
              ? "Kaas kos " +
                  moneyText(a, true) +
                  " en sampioene kos " +
                  moneyText(b, true) +
                  ". Hoeveel kos dit saam?"
              : "Jy het " +
                  moneyText(a, true) +
                  " oor om bestanddele te koop. Jy bestee " +
                  moneyText(b, true) +
                  ". Hoeveel geld bly oor?",
          );
        }
  } else throw Error("Unsupported question activity");
  if (!result.length) throw Error("Selected activity has no questions");
  return result;
}

function makeSession(policy, { seed, count, activities }) {
  if (
    !Number.isSafeInteger(seed) ||
    seed < 0 ||
    seed > 4294967295 ||
    !Number.isInteger(count) ||
    count < 1 ||
    count > 100
  )
    throw Error("Invalid session parameters");
  if (
    !Array.isArray(activities) ||
    !activities.length ||
    new Set(activities).size !== activities.length
  )
    throw Error("Select distinct activities");
  let state = seed >>> 0;
  function next() {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  }
  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const buckets = shuffle(activities.slice()).map((kind) => shuffle(buildPool(policy, kind)));
  const out = [];
  while (out.length < count) {
    let moved = false;
    for (const bucket of buckets) {
      if (bucket.length && out.length < count) {
        out.push(bucket.pop());
        moved = true;
      }
    }
    if (!moved) throw Error("Not enough distinct questions for requested session");
  }
  return out;
}

module.exports = { draftPolicy, buildPool, makeSession, checkAnswer };
