// PS2C.2: offline Grade 1–5 and 7 candidate generators; never import into the live game.
function gcd(a, b) {
  while (b) {
    const r = a % b;
    a = b;
    b = r;
  }
  return Math.abs(a) || 1;
}

function rat(n, d) {
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d) || d <= 0)
    throw Error("Invalid rational");
  const g = gcd(n, d);
  return { kind: "fraction", n: n / g, d: d / g };
}

function integer(value) {
  return { kind: "integer", value };
}

function frac(n, d) {
  return n + "/" + d;
}

function wordFraction(n, d, af) {
  const en = ["", "", "half", "third", "quarter", "fifth", "sixth", "seventh", "eighth"];
  const afr = ["", "", "helfte", "derde", "kwart", "vyfde", "sesde", "sewende", "agste"];
  const names = af ? afr : en;
  if (!names[d]) throw Error("Unknown word fraction");
  const name =
    n === 1
      ? names[d]
      : af
        ? d === 2
          ? "helftes"
          : d === 4
            ? "kwarte"
            : names[d] + "s"
        : d === 2
          ? "halves"
          : names[d] + "s";
  return n + " " + name;
}

function selectPolicy(map, trace, r) {
  if (
    !r ||
    r.purpose !== "offline-demo" ||
    r.sourceSet !== "2026 ATP" ||
    ![1, 2, 3, 4, 5, 7].includes(r.grade) ||
    ![1, 2, 3, 4].includes(r.term) ||
    map.releaseAllowed !== false ||
    trace.releaseAllowed !== false
  )
    throw Error("Unsupported draft request");
  if (
    !Array.isArray(r.selections) ||
    !r.selections.length ||
    new Set(r.selections.map((x) => x.mappingId)).size !== r.selections.length
  )
    throw Error("Explicit distinct mapping selections required");
  const selected = r.selections.map((s) => {
    const rows = map.mappings.filter(
      (m) =>
        m.activity + ":" + m.objectiveCode + ":" + m.templateKey === s.mappingId &&
        m.grade === r.grade &&
        m.term <= r.term &&
        m.status === "CANDIDATE_ONLY",
    );
    if (rows.length !== 1) throw Error("Unknown, other-grade or future objective");
    const m = rows[0],
      t = trace.rows.find((x) => x.mappingId === s.mappingId);
    if (!t || t.releaseAllowed !== false || s.mode !== (m.term === r.term ? "current" : "revision"))
      throw Error("Explicit current/revision mode and trace required");
    return {
      mappingId: s.mappingId,
      activity: m.activity,
      objectiveCode: m.objectiveCode,
      sourceTerm: m.term,
      mode: s.mode,
      templateKey: m.templateKey,
      params: JSON.parse(JSON.stringify(m.params)),
    };
  });
  return {
    purpose: "offline-demo",
    sourceSet: r.sourceSet,
    grade: r.grade,
    term: r.term,
    releaseAllowed: false,
    masteryAllowed: false,
    rewardAllowed: false,
    selected,
  };
}

function makePool(policy, mappingId) {
  if (
    !policy ||
    policy.purpose !== "offline-demo" ||
    policy.releaseAllowed !== false ||
    policy.masteryAllowed !== false ||
    policy.rewardAllowed !== false
  )
    throw Error("Offline only");
  const m = policy.selected.find((x) => x.mappingId === mappingId);
  if (!m) throw Error("Unselected mapping");
  const g = policy.grade,
    p = m.params,
    k = m.activity,
    ds = p.denominators || [],
    out = [],
    keys = new Set();
  const add = (key, operands, answer, en, af, presentation = { kind: "text" }) => {
    if (keys.has(key)) return;
    keys.add(key);
    out.push({
      id: "pizza:" + mappingId + ":" + key,
      grade: g,
      kind: k,
      objectiveCode: m.objectiveCode,
      sourceTerm: m.sourceTerm,
      mode: m.mode,
      operands,
      answer,
      prompt: { en, af },
      presentation,
      evidence: "DEMO_ONLY",
      releaseAllowed: false,
    });
  };
  if (k === "count") {
    for (let n = Math.max(1, p.min || 1); n <= Math.min(p.max, g === 1 ? 10 : 20); n++)
      add(
        String(n),
        { n },
        integer(n),
        "How many mushrooms can you see?",
        "Hoeveel sampioene kan jy sien?",
        { kind: "objects", object: "mushroom", count: n },
      );
  } else if (k === "share") {
    if (p.properOnly) {
      for (let people = 2; people <= p.maxPeople; people++)
        for (let total = 1; total < people && total <= p.maxThings; total++)
          add(
            total + "-" + people,
            { total, people },
            rat(total, people),
            `Share ${total} ${total === 1 ? "pizza" : "pizzas"} equally among ${people} customers. What fraction of one pizza does each customer get?`,
            `Verdeel ${total} ${total === 1 ? "pizza" : "pizzas"} gelykop tussen ${people} klante. Watter breuk van een pizza kry elkeen?`,
          );
    } else {
      const bound = Math.min(
        p.groupMax || p.maxThings || p.max || 20,
        p.max || Infinity,
        g === 1 ? 5 : 40,
      );
      const peopleList = p.divisors || [2, 3, 4, 5];
      for (const people of peopleList)
        for (let each = 1; each <= Math.min(p.factorMax || 10, 10); each++) {
          const total = people * each;
          if (total > bound || people > (p.maxPeople || Infinity)) continue;
          add(
            total + "-" + people,
            { total, people },
            integer(each),
            `You have ${total} mushrooms and ${people} pizzas. Use all the mushrooms. Put the same number on each pizza. How many mushrooms go on one pizza?`,
            `Jy het ${total} sampioene en ${people} pizzas. Gebruik al die sampioene. Sit ewe veel op elke pizza. Hoeveel sampioene kom op een pizza?`,
            g <= 3
              ? { kind: "sharing", object: "mushroom", count: total, groups: people }
              : { kind: "text" },
          );
        }
    }
  } else if (["price", "change", "balance"].includes(k)) {
    const limit = Math.min(p.max, g === 1 ? 20 : g <= 3 ? 99 : 300);
    if (k === "price") {
      for (let a = 2; a <= Math.min(80, limit); a += 2)
        for (let b = 1; b <= Math.min(30, limit - a); b += 3)
          add(
            a + "-" + b,
            { a, b, op: "+" },
            integer(a + b),
            g === 4 || g === 5
              ? `For a group order, extra cheese costs R${a} and extra mushrooms cost R${b}. What is the total cost of the extra toppings?`
              : `Extra cheese costs R${a}. Extra mushrooms cost R${b}. How much do both toppings cost?`,
            g === 4 || g === 5
              ? `Vir ’n groepbestelling kos ekstra kaas R${a} en ekstra sampioene R${b}. Wat is die totale koste van die ekstra bestanddele?`
              : `Ekstra kaas kos R${a}. Ekstra sampioene kos R${b}. Hoeveel kos albei saam?`,
          );
    } else if (k === "change") {
      if (p.change === false) throw Error("Change blocked");
      for (const tender of [5, 10, 20, 50, 100, 200])
        for (let price = 2; price < tender; price += g <= 3 ? 2 : 7) {
          if (tender > limit) continue;
          add(
            tender + "-" + price,
            { a: tender, b: price, op: "−" },
            integer(tender - price),
            g === 4 || g === 5
              ? `A customer buys pizza or extra toppings for R${price} and pays R${tender}. How much change must you give?`
              : `An order costs R${price}. A customer pays R${tender}. How much change must you give?`,
            g === 4 || g === 5
              ? `’n Klant koop pizza of ekstra bestanddele vir R${price} en betaal R${tender}. Hoeveel kleingeld moet jy teruggee?`
              : `’n Bestelling kos R${price}. ’n Klant betaal R${tender}. Hoeveel kleingeld moet jy teruggee?`,
          );
        }
    } else {
      for (let a = 20; a <= limit; a += 10)
        for (let b = 5; b < a; b += 10)
          add(
            a + "-" + b,
            { a, b, op: "−" },
            integer(a - b),
            `The shop has R${a} in its ingredient budget and spends R${b}. How much remains?`,
            `Jy het R${a} om bestanddele te koop. Jy bestee R${b}. Hoeveel geld bly oor?`,
          );
    }
  } else if (k === "slicePrice") {
    for (const q of p.divisors || [2, 3, 4, 5, 6, 8])
      for (let price = 2; price <= Math.min(p.factorMax || 10, 10); price++) {
        const total = q * price;
        if (total > p.max || total > (p.groupMax || Infinity) || q > (p.factorMax || Infinity))
          continue;
        add(
          q + "-" + price,
          { total, q },
          integer(price),
          `${q} slices of pizza cost R${total} in total. Each slice costs the same. What does one slice cost?`,
          `${q} skywe pizza kos altesaam R${total}. Elke skyf kos ewe veel. Wat kos een skyf?`,
        );
      }
  } else if (k === "unit" || k === "nonunit") {
    for (const d of ds)
      for (let n = k === "unit" ? 1 : 2; n <= (k === "unit" ? 1 : d - 1); n++) {
        if (k === "nonunit" && g === 2) throw Error("Grade 2 nonunit blocked");
        const display = g <= 3 ? "words" : "fraction";
        add(
          n + "-" + d,
          { n, d },
          rat(n, d),
          "What fraction of the pizza is highlighted?",
          "Watter breuk van die pizza is ingekleur?",
          {
            kind: "pizzaParts",
            parts: d,
            highlight: n,
            answerRepresentation: display,
            ...(g <= 3
              ? { answerLabel: { en: wordFraction(n, d, false), af: wordFraction(n, d, true) } }
              : {}),
          },
        );
      }
  } else if (k === "equivalent") {
    if (g === 3) {
      for (const [n, d, otherN, otherD] of [
        [1, 2, 2, 4],
        [2, 4, 1, 2],
      ])
        add(
          n + "-" + d,
          { n, d, otherN, otherD },
          rat(otherN, otherD),
          "Look at the coloured part of this pizza. Choose the picture with the same amount coloured in.",
          "Kyk na die ingekleurde deel van hierdie pizza. Kies die prent met ewe veel pizza ingekleur.",
          {
            kind: "equivalentDiagrams",
            parts: d,
            highlight: n,
            targetParts: otherD,
            answerRepresentation: "words",
            answerLabel: {
              en: wordFraction(otherN, otherD, false),
              af: wordFraction(otherN, otherD, true),
            },
          },
        );
    } else
      for (const d of ds)
        for (let n = 1; n < d; n++)
          for (let factor = 2; factor <= p.maxFactor && d * factor <= 100; factor++) {
            if (gcd(n, d) !== 1) continue;
            add(
              n + "-" + d + "-" + factor,
              { n, d, target: d * factor },
              integer(n * factor),
              `An order card shows ${frac(n, d)} of a pizza. Complete the equivalent fraction with denominator ${d * factor}. What is the missing numerator?`,
              `’n Bestelkaart wys ${frac(n, d)} van ’n pizza. Voltooi die ekwivalente breuk met noemer ${d * factor}. Watter teller ontbreek?`,
            );
          }
  } else if (k === "portion") {
    for (const d of ds)
      for (let n = 1; n < d; n++)
        for (let factor = 2; factor <= 8; factor++) {
          if (gcd(n, d) !== 1 || d * factor > p.max || (g === 3 && n !== 1)) continue;
          const total = d * factor,
            en = g === 3 ? (d === 2 ? "half" : d === 3 ? "one third" : "one quarter") : frac(n, d),
            af =
              g === 3 ? (d === 2 ? "die helfte" : d === 3 ? "een derde" : "een kwart") : frac(n, d);
          add(
            n + "-" + d + "-" + total,
            { n, d, total },
            integer(n * factor),
            `You have ${total} mushrooms. Use ${en} of them. How many mushrooms must you use?`,
            `Jy het ${total} sampioene. Gebruik ${af} daarvan. Hoeveel sampioene moet jy gebruik?`,
            g === 3 ? { kind: "objects", object: "mushroom", count: total } : { kind: "text" },
          );
        }
  } else if (k === "compare") {
    for (const d of ds)
      for (const e of ds)
        for (const n of [1, d - 1])
          for (const h of [1, e - 1]) {
            if (d === e && !p.mode.includes("same")) continue;
            if (
              d !== e &&
              d % e !== 0 &&
              e % d !== 0 &&
              !(n === 1 && h === 1 && p.mode.includes("unit"))
            )
              continue;
            const x = n * e - h * d;
            add(
              [n, d, h, e].join("-"),
              { n, d, h, e },
              { kind: "comparison", value: x < 0 ? "<" : x > 0 ? ">" : "=" },
              g === 4 || g === 5
                ? `Ben orders ${frac(n, d)} of a pizza. Aisha orders ${frac(h, e)} of a pizza of the same size. Compare Ben’s order with Aisha’s. Choose <, = or >.`
                : `Compare ${frac(n, d)} and ${frac(h, e)} of two equally sized pizzas. Choose <, = or >.`,
              g === 4 || g === 5
                ? `Ben bestel ${frac(n, d)} van ’n pizza. Aisha bestel ${frac(h, e)} van ’n ewe groot pizza. Vergelyk Ben se bestelling met Aisha s’n. Kies <, = of >.`
                : `Vergelyk ${frac(n, d)} en ${frac(h, e)} van twee ewe groot pizzas. Kies <, = of >.`,
            );
          }
  } else if (
    ["likeAdd", "unrelatedAdd", "fractionSubtract", "mixed", "multiplyFraction"].includes(k)
  ) {
    const mixed = k === "mixed",
      multiply = k === "multiplyFraction";
    for (const d of ds)
      for (const e of ds) {
        if ((g === 4 || g === 5) && d !== e) continue;
        if (g === 7 && !multiply && (d % e === 0 || e % d === 0)) continue; // distinct unrelated displayed denominators
        for (let n = 1; n < d; n++)
          for (let h = 1; h < e; h++) {
            if (g === 7 && !multiply && (gcd(n, d) !== 1 || gcd(h, e) !== 1)) continue;
            for (const op of multiply
              ? ["×"]
              : mixed
                ? ["+", "−"]
                : k === "fractionSubtract"
                  ? ["−"]
                  : ["+"]) {
              if (p.ops && !p.ops.includes(op)) continue;
              const a = mixed ? 2 * d + n : n,
                b = mixed ? e + h : h;
              const N = op === "×" ? a * b : a * e + (op === "+" ? 1 : -1) * b * d,
                D = d * e;
              if (N <= 0 || (!mixed && N > D) || (g === 4 && k === "likeAdd" && N === D)) continue;
              const at = mixed ? "2 " + frac(n, d) : frac(n, d),
                bt = mixed ? "1 " + frac(h, e) : frac(h, e);
              const key =
                op + "-" + (op === "+" || op === "×" ? [at, bt].sort() : [at, bt]).join("-");
              const en =
                op === "×"
                  ? `You have ${at} of a bag of grated cheese left. Use ${bt} of the remaining cheese. What fraction of a full bag will you use?`
                  : op === "+"
                    ? mixed
                      ? `One order needs ${at} pizzas and another needs ${bt} pizzas. How many pizzas must you prepare altogether?`
                      : `Put olives on ${at} of a pizza and on a separate part of ${bt}. What fraction of the pizza gets olives altogether?`
                    : mixed
                      ? `You have ${at} pizzas ready to sell. You sell ${bt} pizzas. How many pizzas remain?`
                      : `You have ${at} of a pizza left. A customer buys ${bt} of the original whole pizza. What fraction of the original pizza remains?`;
              const af =
                op === "×"
                  ? `Jy het ${at} van ’n sak gerasperde kaas oor. Gebruik ${bt} van die oorblywende kaas. Watter breuk van ’n vol sak kaas gebruik jy?`
                  : op === "+"
                    ? mixed
                      ? `Een bestelling vra vir ${at} pizzas en ’n ander vir ${bt} pizzas. Hoeveel pizzas moet jy altesaam maak?`
                      : `Sit olywe op ${at} van ’n pizza en op ’n ander deel van ${bt}. Op watter breuk van die pizza moet jy altesaam olywe sit?`
                    : mixed
                      ? `Daar is ${at} pizzas gereed om te verkoop. Jy verkoop ${bt} pizzas. Hoeveel pizzas bly oor?`
                      : `Jy het ${at} van ’n pizza oor. ’n Klant koop ${bt} van die oorspronklike hele pizza. Watter breuk van die oorspronklike pizza bly oor?`;
              add(key, { a, d, b, e, op, mixed }, rat(N, D), en, af);
            }
          }
      }
  } else if (k === "discount") {
    if (p.change !== true) throw Error("Expected percentage change");
    for (const percent of p.percents)
      for (let total = 20; total <= Math.min(p.max, 300); total += 10) {
        const reduction = (total * percent) / 100;
        if (!Number.isInteger(reduction)) continue;
        add(
          percent + "-" + total,
          { percent, total },
          integer(total - reduction),
          `A pizza order costs R${total} before the discount. The shop offers a ${percent}% discount. What is the price after the discount?`,
          `’n Pizzabestelling kos R${total} voor afslag. Die winkel bied ${percent}% afslag. Wat is die prys ná afslag?`,
        );
      }
  } else if (k === "percent" || k === "conversion") {
    if (!p.pairs.includes("fp")) throw Error("Only fraction to percentage currently implemented");
    for (const d of ds)
      for (let n = 1; n < d; n++) {
        if (gcd(n, d) !== 1 || !Number.isInteger((n * 100) / d)) continue;
        add(
          n + "-" + d,
          { n, d },
          { kind: "percent", value: (n * 100) / d },
          `An order card shows ${frac(n, d)} of a pizza. What percentage of the whole pizza is that?`,
          `’n Bestelkaart wys ${frac(n, d)} van ’n pizza. Watter persentasie van die hele pizza is dit?`,
        );
      }
  } else if (k === "decimal") {
    if (p.places !== 3) throw Error("Expected Grade 7 precision");
    const fmt = (v, af) =>
      Math.floor(v / 1000) + (af ? "," : ".") + String(v % 1000).padStart(3, "0");
    for (const a of [1250, 1875, 2375, 3125, 4625, 5175])
      for (const b of [125, 375, 650, 1125, 1750, 2250])
        for (const op of p.ops) {
          const value = op === "+" ? a + b : a - b;
          if (value <= 0 || Math.max(a, b, value) > p.maxWhole * 1000) continue;
          add(
            op + "-" + a + "-" + b,
            { a, b, op, scale: 1000 },
            { kind: "grams", value },
            op === "+"
              ? `You mix ${fmt(a, false)} kg of flour with ${fmt(b, false)} kg of flour. How many kilograms of flour do you have altogether?`
              : `You have ${fmt(a, false)} kg of flour. You use ${fmt(b, false)} kg. How many kilograms of flour remain?`,
            op === "+"
              ? `Jy meng ${fmt(a, true)} kg meel met ${fmt(b, true)} kg meel. Hoeveel kilogram meel het jy altesaam?`
              : `Daar is ${fmt(a, true)} kg meel. Gebruik ${fmt(b, true)} kg. Hoeveel kilogram bly oor?`,
            { kind: "decimal", places: 3, unit: "kg" },
          );
        }
  } else throw Error("Unsupported activity: " + k);
  if (!out.length) throw Error("Empty candidate mapping: " + mappingId);
  return out;
}

function verifyAnswer(q, a) {
  if (!q || !a || q.answer.kind !== a.kind) return false;
  if (a.kind === "fraction") {
    if (
      !Number.isSafeInteger(a.n) ||
      !Number.isSafeInteger(a.d) ||
      a.d <= 0 ||
      Math.abs(a.n) > 1000000 ||
      a.d > 1000000
    )
      return false;
    const x = rat(a.n, a.d);
    return x.n === q.answer.n && x.d === q.answer.d;
  }
  return a.value === q.answer.value;
}

function session(policy, { seed, count }) {
  if (
    !Number.isSafeInteger(seed) ||
    seed < 0 ||
    seed > 4294967295 ||
    !Number.isInteger(count) ||
    count < 1 ||
    count > 100
  )
    throw Error("Invalid session parameters");
  let state = seed >>> 0;
  const shuffle = (a) => {
    for (let i = a.length - 1; i > 0; i--) {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      const j = Math.floor((state / 4294967296) * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  // Balance by activity, not by number of mapped objectives; avoid semantically duplicate prompts.
  const groups = new Map();
  for (const m of policy.selected) {
    if (!groups.has(m.activity)) groups.set(m.activity, []);
    groups.get(m.activity).push(...makePool(policy, m.mappingId));
  }
  const buckets = shuffle([...groups.values()].map(shuffle)),
    out = [],
    seen = new Set();
  while (out.length < count) {
    let moved = false;
    for (const a of buckets) {
      while (a.length && out.length < count) {
        const q = a.pop(),
          key = q.kind + ":" + JSON.stringify(q.operands);
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(q);
        moved = true;
        break;
      }
    }
    if (!moved) throw Error("Not enough unique candidates");
  }
  return out;
}
module.exports = { selectPolicy, makePool, verifyAnswer, session };
