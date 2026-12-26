// PS2C.4: offline candidate presentation. No live assessment authority.
function gcd(a, b) {
  while (b) {
    const r = a % b;
    a = b;
    b = r;
  }
  return Math.abs(a) || 1;
}

function fraction(n, d) {
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d) || d <= 0) return null;
  const g = gcd(n, d);
  return { kind: "fraction", n: n / g, d: d / g };
}

function same(a, b) {
  return (
    !!a &&
    !!b &&
    a.kind === b.kind &&
    (a.kind === "fraction" ? a.n * b.d === b.n * a.d : a.value === b.value)
  );
}

function parts(q) {
  const o = q.operands;
  return {
    o,
    a: typeof o.a === "object" ? o.a.n : (o.a ?? o.n),
    b: typeof o.b === "object" ? o.b.n : (o.b ?? o.h),
    d: typeof o.a === "object" ? o.a.d : o.d,
    e: typeof o.b === "object" ? o.b.d : o.e,
  };
}

function word(n, d, af) {
  if (n === 0) return af ? "Geen deel nie" : "No part";
  if (n === d) return af ? "Een hele pizza" : "One whole pizza";
  const en = {
    2: ["half", "halves"],
    3: ["third", "thirds"],
    4: ["quarter", "quarters"],
    5: ["fifth", "fifths"],
    6: ["sixth", "sixths"],
    7: ["seventh", "sevenths"],
    8: ["eighth", "eighths"],
  };
  const afr = {
    2: ["helfte", "helftes"],
    3: ["derde", "derdes"],
    4: ["kwart", "kwarte"],
    5: ["vyfde", "vyfdes"],
    6: ["sesde", "sesdes"],
    7: ["sewende", "sewendes"],
    8: ["agste", "agstes"],
  };
  const p = (af ? afr : en)[d];
  if (!p) throw Error("Unsupported word denominator");
  return n + " " + p[n === 1 ? 0 : 1];
}

function isIntermediate(q) {
  return /^G[45]-/.test(q.objectiveCode);
}
function sameDenominatorExercise(q) {
  return (
    isIntermediate(q) &&
    ["likeAdd", "fractionSubtract"].includes(q.kind) &&
    q.operands.d === q.operands.e
  );
}
function label(q, a, af) {
  const o = q.operands;
  if (a.kind === "fraction") {
    if (q.objectiveCode === "G6-T2-05-02" && a.shownDenominator)
      return `${(a.n * a.shownDenominator) / a.d}/${a.shownDenominator}`;
    if (q.objectiveCode === "G6-T2-05-02") {
      const den = Math.max(o.a.d, o.b.d);
      if (Number.isInteger((a.n * den) / a.d)) return `${(a.n * den) / a.d}/${den}`;
    }
    if (sameDenominatorExercise(q) && a.shownDenominator) {
      return `${(a.n * a.shownDenominator) / a.d}/${a.shownDenominator}`;
    }
    if (sameDenominatorExercise(q) && Number.isInteger((a.n * o.d) / a.d))
      return `${(a.n * o.d) / a.d}/${o.d}`;
    const visual = q.presentation?.answerRepresentation === "words";
    const d = q.presentation?.targetParts ?? q.presentation?.parts;
    if (visual && /^G[23]-/.test(q.objectiveCode) && q.kind === "unit") {
      return word(a.n, a.d, af);
    }
    if (visual) {
      const n = (a.n * d) / a.d;
      if (!Number.isInteger(n) || n < 0 || n > d) throw Error("Invalid visual fraction");
      return word(n, d, af);
    }
    if ((q.kind === "unit" || q.kind === "nonunit") && q.presentation?.kind === "pizzaParts") {
      const parts = q.presentation.parts,
        n = (a.n * parts) / a.d;
      if (Number.isInteger(n)) return `${n}/${parts}`;
    }
    if (q.kind === "mixed") {
      const whole = Math.floor(a.n / a.d),
        rem = a.n % a.d;
      return rem ? (whole ? `${whole} ${rem}/${a.d}` : `${rem}/${a.d}`) : String(whole);
    }
    return a.d === 1 ? String(a.n) : `${a.n}/${a.d}`;
  }
  if (a.kind === "comparison") return a.value;
  if (a.kind === "percent") return a.value + "%";
  if (a.kind === "cents" || a.kind === "grams") {
    const scale = a.kind === "cents" ? 100 : 1000;
    return (
      (a.kind === "cents" ? "R" : "") +
      Math.floor(a.value / scale) +
      (af ? "," : ".") +
      String(a.value % scale).padStart(a.kind === "cents" ? 2 : 3, "0") +
      (a.kind === "grams" ? " kg" : "")
    );
  }
  if (
    ["price", "change", "balance", "slicePrice", "discount"].includes(q.kind) ||
    (q.kind === "percent" && o.total !== undefined)
  )
    return "R" + a.value;
  return String(a.value);
}

function hints(q) {
  const { o, a, b, d, e } = parts(q),
    k = q.kind;
  const h = (en, af) => ({ en, af });
  if (k === "count")
    return [
      h("Point to each mushroom as you count.", "Wys na elke sampioen terwyl jy tel."),
      h(
        "Start at one. Count each mushroom only once.",
        "Begin by een. Tel elke sampioen net een keer.",
      ),
    ];
  if (k === "share" && q.presentation?.kind === "sharing")
    return [
      h("Give each pizza one mushroom at a time.", "Sit een sampioen op elke pizza, een vir een."),
      h(
        "Keep going until all the mushrooms are used. Count the mushrooms on one pizza.",
        "Hou aan totdat al die sampioene gebruik is. Tel die sampioene op een pizza.",
      ),
    ];
  if (k === "slicePrice")
    return [
      h(
        "Look at the total price and the number of slices.",
        "Kyk na die totale prys en die aantal skywe.",
      ),
      h(
        "Share the total price equally between the slices to find the price of one slice.",
        "Verdeel die totale prys gelykop tussen die skywe om die prys van een skyf te kry.",
      ),
    ];
  if (k === "share" && q.answer.kind === "fraction")
    return [
      h(
        "Share every pizza equally among the customers.",
        "Verdeel elke pizza gelykop tussen die klante.",
      ),
      h(
        "Each customer receives one equal part from each pizza. Put those parts together.",
        "Elke klant kry een gelyke deel van elke pizza. Voeg daardie dele bymekaar.",
      ),
    ];
  if (k === "share")
    return [
      h("Make equal groups.", "Maak ewe groot groepe."),
      h(
        "Share the whole amount equally. Check that each group gets the same amount.",
        "Verdeel die hele hoeveelheid gelykop. Maak seker elke groep kry ewe veel.",
      ),
    ];
  if (k === "unit" || k === "nonunit")
    return [
      h("Count all the equal slices of the pizza.", "Tel al die ewe groot skywe van die pizza."),
      h(
        "Now count only the highlighted slices. Compare this with the total number of slices.",
        "Tel nou net die ingekleurde skywe. Vergelyk dit met die totale aantal skywe.",
      ),
    ];
  if (k === "equivalent" && q.presentation?.kind === "equivalentDiagrams")
    return [
      h("Look at two pizzas of the same size.", "Kyk na twee ewe groot pizzas."),
      h(
        "Look for the same amount of shaded pizza, even if it has more or fewer slices.",
        "Soek ewe veel ingekleurde pizza, al is daar meer of minder skywe.",
      ),
    ];
  if (k === "equivalent")
    return [
      h(
        "Equivalent fractions show the same amount.",
        "Ekwivalente breuke stel dieselfde hoeveelheid voor.",
      ),
      h(
        "Find what you multiply the denominator by. Multiply the numerator by that same number.",
        "Bepaal waarmee jy die noemer vermenigvuldig. Vermenigvuldig die teller met dieselfde getal.",
      ),
    ];
  if (k === "compare" && d === e)
    return [
      h(
        "The pizzas have the same number of equal slices.",
        "Die pizzas het dieselfde aantal ewe groot skywe.",
      ),
      h(
        "Compare how many slices each customer ordered.",
        "Vergelyk hoeveel skywe elke klant bestel het.",
      ),
    ];
  if (k === "compare" && a === 1 && b === 1)
    return [
      h(
        "Each customer orders just one slice of an equally sized pizza.",
        "Elke klant bestel net een skyf van ’n ewe groot pizza.",
      ),
      h(
        "A pizza cut into more equal slices has smaller slices.",
        "Hoe meer ewe groot skywe ’n pizza het, hoe kleiner is elke skyf.",
      ),
    ];
  if (k === "compare")
    return [
      h("Compare pizzas of the same size.", "Vergelyk ewe groot pizzas."),
      h(
        "Use equivalent fractions with the same denominator, then compare the numerators.",
        "Gebruik ekwivalente breuke met dieselfde noemer en vergelyk dan die tellers.",
      ),
    ];
  if (k === "portion")
    return q.objectiveCode.startsWith("G3-")
      ? [
          h(
            "Make " + d + " equal groups of mushrooms.",
            "Maak " + d + " ewe groot groepe sampioene.",
          ),
          h(
            "Use one of those groups. Count its mushrooms.",
            "Gebruik een van daardie groepe. Tel die sampioene daarin.",
          ),
        ]
      : [
          h(
            "Find one equal part of the total first.",
            "Bepaal eers een gelyke deel van die totaal.",
          ),
          h(
            "Divide by the denominator, then multiply by the numerator.",
            "Deel deur die noemer en vermenigvuldig dan met die teller.",
          ),
        ];
  if (k === "percent" && q.objectiveCode === "G6-T2-05-06")
    return [
      h(
        "Find the discount amount, not the new price.",
        "Bepaal die afslagbedrag, nie die nuwe prys nie.",
      ),
      h(
        "Write the percentage as a fraction out of 100 and multiply by the original amount.",
        "Skryf die persentasie as ’n breuk met noemer 100 en vermenigvuldig met die oorspronklike bedrag.",
      ),
    ];
  if (k === "discount" && q.objectiveCode.startsWith("G7-"))
    return [
      h(
        "Find the amount of the discount before finding the new price.",
        "Bepaal eers die afslagbedrag voordat jy die nuwe prys bereken.",
      ),
      h(
        "Multiply the original price by the percentage divided by 100. Subtract that amount from the original price.",
        "Vermenigvuldig die oorspronklike prys met die persentasie gedeel deur 100. Trek daardie bedrag van die oorspronklike prys af.",
      ),
    ];
  if (k === "discount" || (k === "percent" && o.total !== undefined))
    return [
      h("A percentage is a part out of one hundred.", "’n Persentasie is ’n deel uit honderd."),
      h(
        k === "discount"
          ? "Find the discount amount first, then subtract it from the original price."
          : "Find the stated percentage of the original price, not the remaining price.",
        k === "discount"
          ? "Bepaal eers die afslagbedrag en trek dit dan van die oorspronklike prys af."
          : "Bepaal die gegewe persentasie van die oorspronklike prys, nie die oorblywende prys nie.",
      ),
    ];
  if (k === "percent" || k === "conversion")
    return [
      h("A percentage means out of one hundred.", "’n Persentasie beteken uit honderd."),
      h(
        "Find an equivalent fraction out of one hundred.",
        "Bepaal ’n ekwivalente breuk uit honderd.",
      ),
    ];
  if (k === "decimal" && q.objectiveCode.startsWith("G6-"))
    return [
      h(
        "Line up the decimal points so rand and cents are in the right columns.",
        "Plaas die desimale kommas onder mekaar sodat rand en sent in die regte kolomme staan.",
      ),
      h(
        o.op === "+"
          ? "Add cents and rand, regrouping 100 cents as one rand if needed."
          : "Subtract cents and rand. Exchange one rand for 100 cents if needed.",
        o.op === "+"
          ? "Tel die sente en rande bymekaar. Hergroepeer indien nodig 100 sent as een rand."
          : "Trek die sente en rande af. Ruil indien nodig een rand vir 100 sent.",
      ),
    ];
  if (k === "decimal" && q.objectiveCode.startsWith("G7-"))
    return [
      h(
        "Line up the decimal points. Keep kilograms and each decimal place in its own column.",
        "Plaas die desimale kommas onder mekaar. Hou kilogram en elke desimale plekwaarde in sy eie kolom.",
      ),
      h(
        "Calculate in thousandths of a kilogram. Regroup where needed; 1 kg equals 1 000 g.",
        "Bereken in duisendstes van ’n kilogram. Hergroepeer waar nodig; 1 kg is gelyk aan 1 000 g.",
      ),
    ];
  if (k === "decimal")
    return [
      h("Keep the decimal places aligned.", "Hou die desimale plekwaardes in lyn."),
      h(
        "Work with the same unit and regroup where needed.",
        "Werk met dieselfde eenheid en hergroepeer waar nodig.",
      ),
    ];
  if (k === "price")
    return [
      h("Look at the two prices.", "Kyk na die twee pryse."),
      h("Add the prices together.", "Tel die twee pryse bymekaar."),
    ];
  if (k === "change")
    return [
      h(
        "Start with the money the customer gives you.",
        "Begin met die geld wat die klant vir jou gee.",
      ),
      h("Take away the price of the order.", "Trek die prys van die bestelling af."),
    ];
  if (k === "balance")
    return [
      h("Start with the money available to spend.", "Begin met die geld wat jy beskikbaar het."),
      h("Subtract what the shop spends.", "Trek af wat die winkel bestee."),
    ];
  if (sameDenominatorExercise(q))
    return [
      h(
        "The denominators are the same, so the slices are the same size.",
        "Die noemers is dieselfde, dus is die skywe ewe groot.",
      ),
      h(
        o.op === "+"
          ? "Add the numerators. Keep the denominator unchanged."
          : "Subtract the second numerator from the first. Keep the denominator unchanged.",
        o.op === "+"
          ? "Tel die tellers bymekaar. Hou die noemer dieselfde."
          : "Trek die tweede teller van die eerste af. Hou die noemer dieselfde.",
      ),
    ];
  if (k === "mixed" && isIntermediate(q) && d === e)
    return [
      h(
        "Separate the whole pizzas from the fractional parts.",
        "Skei die heel pizzas van die breukdele.",
      ),
      h(
        o.op === "+"
          ? "Add the whole numbers and then the fractions. If the fractions make a whole, regroup them."
          : "Subtract the whole numbers and the fractions. If needed, exchange one whole pizza for equal slices.",
        o.op === "+"
          ? "Tel die heelgetalle en dan die breuke bymekaar. As die breuke ’n hele vorm, hergroepeer dit."
          : "Trek die heelgetalle en die breuke af. Ruil indien nodig een hele pizza vir ewe groot skywe.",
      ),
    ];
  if (q.objectiveCode === "G6-T2-05-02")
    return [
      h(
        "Find which denominator is a multiple of the other.",
        "Bepaal watter noemer ’n veelvoud van die ander is.",
      ),
      h(
        o.op === "+"
          ? "Rewrite the fraction with the smaller denominator using the larger denominator. Add the numerators and keep that denominator."
          : "Rewrite the fraction with the smaller denominator using the larger denominator. Subtract the second numerator from the first and keep that denominator.",
        o.op === "+"
          ? "Herskryf die breuk met die kleiner noemer sodat dit die groter noemer het. Tel die tellers bymekaar en behou daardie noemer."
          : "Herskryf die breuk met die kleiner noemer sodat dit die groter noemer het. Trek die tweede teller van die eerste af en behou daardie noemer.",
      ),
    ];
  if (k === "mixed" && q.objectiveCode === "G6-T2-05-03")
    return [
      h(
        "Work with the whole pizzas and the fractional parts separately.",
        "Werk afsonderlik met die heel pizzas en die breukdele.",
      ),
      h(
        o.op === "+"
          ? "Add the whole numbers and the fractional parts. Regroup if the fractions make a whole."
          : "Subtract the whole numbers and the fractional parts. Exchange one whole for equal slices if needed.",
        o.op === "+"
          ? "Tel die heelgetalle en breukdele bymekaar. Hergroepeer as die breukdele ’n hele vorm."
          : "Trek die heelgetalle en breukdele af. Ruil indien nodig een hele pizza vir ewe groot skywe.",
      ),
    ];
  if (k === "multiplyFraction")
    return [
      h(
        "The second fraction refers to the cheese that is left, not a full bag.",
        "Die tweede breuk verwys na die kaas wat oor is, nie na ’n vol sak nie.",
      ),
      h(
        "Multiply the numerators and multiply the denominators. Simplify if possible.",
        "Vermenigvuldig die tellers en vermenigvuldig die noemers. Vereenvoudig indien moontlik.",
      ),
    ];
  if (q.objectiveCode === "G7-T1-03-02")
    return [
      h(
        k === "mixed"
          ? "Convert each mixed number to an improper fraction."
          : "Find a common multiple of the denominators.",
        k === "mixed"
          ? "Skakel elke gemengde getal om na ’n onegte breuk."
          : "Bepaal ’n gemene veelvoud van die noemers.",
      ),
      h(
        "Use the least common multiple as the common denominator. " +
          (o.op === "+" ? "Add the numerators." : "Subtract the second numerator from the first.") +
          " Simplify the result if possible.",
        "Gebruik die kleinste gemene veelvoud as die gemene noemer. " +
          (o.op === "+"
            ? "Tel die tellers bymekaar."
            : "Trek die tweede teller van die eerste af.") +
          " Vereenvoudig die antwoord indien moontlik.",
      ),
    ];
  if (["likeAdd", "relatedAdd", "unrelatedAdd", "fractionSubtract", "mixed"].includes(k))
    return [
      h(
        k === "mixed"
          ? "Work with the whole numbers and fractional parts."
          : "Make sure the parts have the same size.",
        k === "mixed"
          ? "Werk met die heelgetalle en breukdele."
          : "Maak seker die dele is ewe groot.",
      ),
      h(
        k === "mixed"
          ? "Use equal denominators and regroup a whole if necessary."
          : "Use a common denominator, then " +
              (o.op === "+" ? "add" : "subtract") +
              " the numerators.",
        k === "mixed"
          ? "Gebruik gelyke noemers en hergroepeer ’n hele indien nodig."
          : "Gebruik ’n gemene noemer en " +
              (o.op === "+" ? "tel dan die tellers bymekaar." : "trek dan die tellers af."),
      ),
    ];
  throw Error("Unsupported hints: " + k);
}

function explanation(q) {
  const { o, a, b, d, e } = parts(q),
    k = q.kind,
    ans = q.answer;
  const en = label(q, ans, false),
    af = label(q, ans, true);
  let eq = "",
    enText = "",
    afText = "";
  if (k === "count") {
    enText = "Count every mushroom once.";
    afText = "Tel elke sampioen een keer.";
  } else if (k === "unit" || k === "nonunit") {
    enText = `${o.n} highlighted parts out of ${o.d} equal parts.`;
    afText = `${o.n} ingekleurde dele uit ${o.d} gelyke dele.`;
  } else if (k === "equivalent" && o.otherD) {
    enText = `${word(o.n, o.d, false)} of a pizza is the same amount as ${word(o.otherN, o.otherD, false)} of an equally sized pizza.`;
    afText = `${word(o.n, o.d, true)} van ’n pizza is ewe veel as ${word(o.otherN, o.otherD, true)} van ’n ewe groot pizza.`;
  } else if (k === "share" && ans.kind === "fraction") {
    eq = `${o.total} ÷ ${o.people} = ${o.total}/${o.people}`;
    enText = "Each customer gets the same share of the pizzas.";
    afText = "Elke klant kry ’n ewe groot deel van die pizzas.";
  } else if (k === "share" || k === "slicePrice") {
    const total = o.total,
      groups = o.people ?? o.q;
    if (
      q.objectiveCode.startsWith("G1-") ||
      q.objectiveCode.startsWith("G2-") ||
      q.objectiveCode.startsWith("G3-")
    ) {
      enText =
        k === "share"
          ? `Share ${total} mushrooms equally among ${groups} pizzas. Each pizza gets ${ans.value}.`
          : `Share R${total} equally among ${groups} slices. One slice costs R${ans.value}.`;
      afText =
        k === "share"
          ? `Verdeel ${total} sampioene gelykop tussen ${groups} pizzas. Elke pizza kry ${ans.value}.`
          : `Verdeel R${total} gelykop tussen ${groups} skywe. Een skyf kos R${ans.value}.`;
    } else
      eq =
        k === "slicePrice"
          ? `R${total} ÷ ${groups} = R${ans.value}`
          : `${total} ÷ ${groups} = ${ans.value}`;
  } else if (k === "price" || k === "change" || k === "balance") eq = `R${a} ${o.op} R${b}`;
  else if (k === "compare") {
    const l = (d * e) / gcd(d, e);
    eq =
      d === e
        ? `${a}/${d} ${ans.value} ${b}/${e}`
        : `${a}/${d} = ${(a * l) / d}/${l}; ${b}/${e} = ${(b * l) / e}/${l}; ${(a * l) / d}/${l} ${ans.value} ${(b * l) / e}/${l}`;
    if (a === 1 && b === 1 && d !== e) {
      eq = `${a}/${d} ${ans.value} ${b}/${e}`;
      enText = "More equal slices means each slice is smaller.";
      afText = "Hoe meer ewe groot skywe, hoe kleiner is elke skyf.";
    }
  } else if (k === "portion") {
    if (q.objectiveCode.startsWith("G3-")) {
      enText = `Share ${o.total} into ${d} equal groups and take one group.`;
      afText = `Verdeel ${o.total} in ${d} ewe groot groepe en neem een groep.`;
    } else {
      eq = `${o.total} ÷ ${d} = ${o.total / d}; ${o.total / d} × ${a} = ${ans.value}`;
      enText = "Find one equal part, then take the required number of parts.";
      afText = "Bepaal een gelyke deel en neem dan die vereiste aantal dele.";
    }
  } else if (k === "equivalent") {
    const target = o.denominator ?? o.target,
      factor = target / d;
    eq = `${d} × ${factor} = ${target}; ${a} × ${factor} = ${ans.value}; ${a}/${d} = ${ans.value}/${target}`;
    enText = "Multiply the numerator and denominator by the same number.";
    afText = "Vermenigvuldig die teller en noemer met dieselfde getal.";
  } else if (k === "percent" && q.objectiveCode === "G6-T2-05-06") {
    eq = `${o.percent}/100 × R${o.total} = R${ans.value}`;
    enText = "This is the amount taken off the original price, not the price after discount.";
    afText =
      "Dit is die bedrag wat van die oorspronklike prys afgetrek word, nie die prys ná afslag nie.";
  } else if (
    (k === "conversion" && q.objectiveCode === "G6-T2-05-08") ||
    (["percent", "conversion"].includes(k) &&
      q.objectiveCode.startsWith("G7-") &&
      o.total === undefined)
  ) {
    const factor = 100 / d;
    eq = `${a}/${d} = (${a} × ${factor})/(${d} × ${factor}) = ${ans.value}/100 = ${ans.value}%`;
    enText = "Express the fraction in hundredths.";
    afText = "Skryf die breuk in honderdstes.";
  } else if (k === "discount" && q.objectiveCode.startsWith("G7-")) {
    const reduction = o.total - ans.value;
    eq = `${o.percent}/100 × R${o.total} = R${reduction}; R${o.total} − R${reduction} = R${ans.value}`;
    enText = "Calculate the discount, then subtract it from the original price.";
    afText = "Bereken die afslagbedrag en trek dit dan van die oorspronklike prys af.";
  } else if (k === "percent" || k === "conversion" || k === "discount") {
    if (o.total === undefined) eq = `${a}/${d} = ${ans.value}/100`;
    else
      eq =
        k === "discount"
          ? `R${o.total} − (${o.percent}% × R${o.total})`
          : `${o.percent}% × R${o.total}`;
  } else if (k === "decimal" && q.objectiveCode.startsWith("G7-")) {
    const fmt = (v, af) => label(q, { kind: "grams", value: v }, af);
    const work = `${a} g ${o.op} ${b} g = ${ans.value} g`;
    return {
      en: `${fmt(a, false)} ${o.op} ${fmt(b, false)}; ${work}; ${ans.value} g = ${en}`,
      af: `${fmt(a, true)} ${o.op} ${fmt(b, true)}; ${work}; ${ans.value} g = ${af}`,
    };
  } else if (k === "decimal") {
    const unit = ans.kind,
      fmt = (v, af) => label(q, { kind: unit, value: v }, af);
    return {
      en: `${fmt(a, false)} ${o.op} ${fmt(b, false)} = ${en}`,
      af: `${fmt(a, true)} ${o.op} ${fmt(b, true)} = ${af}`,
    };
  } else if (k === "multiplyFraction") {
    eq = `${a}/${d} × ${b}/${e} = (${a} × ${b})/(${d} × ${e}) = ${a * b}/${d * e}`;
    enText = "Multiply the fractions to find the amount used out of a full bag.";
    afText = "Vermenigvuldig die breuke om te bepaal hoeveel van ’n vol sak gebruik word.";
  } else if (k === "mixed" && (isIntermediate(q) || q.objectiveCode === "G6-T2-05-03") && d === e) {
    let wa = Math.floor(a / d),
      wb = Math.floor(b / e),
      na = a % d,
      nb = b % e;
    const original = `${wa} ${na}/${d} ${o.op} ${wb} ${nb}/${d}`;
    let step = "";
    if (o.op === "−" && na < nb) {
      step = `${wa} ${na}/${d} = ${wa - 1} + ${na + d}/${d}; `;
      wa--;
      na += d;
    }
    const w = wa + (o.op === "+" ? wb : -wb),
      n = na + (o.op === "+" ? nb : -nb);
    eq =
      original +
      " = " +
      (step ? `(${wa} + ${na}/${d}) − (${wb} + ${nb}/${d}) = ` : "") +
      `${w} + ${n}/${d} = ${en}`;
    // A regrouping identity is a separate equation, not part of an invalid chained equality.
    if (step) eq = step + eq;
    enText =
      o.op === "−" && a % d < b % e
        ? "Exchange one whole pizza for equal slices before subtracting."
        : "Calculate the whole numbers and fractional parts separately.";
    afText =
      o.op === "−" && a % d < b % e
        ? "Ruil een hele pizza vir ewe groot skywe voordat jy aftrek."
        : "Bereken die heelgetalle en breukdele afsonderlik.";
  } else if (k === "mixed") {
    const ma = o.mixedA ?? { whole: Math.floor(a / d), n: a % d, d },
      mb = o.mixedB ?? { whole: Math.floor(b / e), n: b % e, d: e };
    const l = (d * e) / gcd(d, e),
      textA = ma.whole + " " + ma.n + "/" + ma.d,
      textB = mb.whole + " " + mb.n + "/" + mb.d;
    eq =
      textA +
      " " +
      o.op +
      " " +
      textB +
      " = " +
      a +
      "/" +
      d +
      " " +
      o.op +
      " " +
      b +
      "/" +
      e +
      " = " +
      (a * l) / d +
      "/" +
      l +
      " " +
      o.op +
      " " +
      (b * l) / e +
      "/" +
      l +
      " = " +
      ((a * l) / d + ((o.op === "+" ? 1 : -1) * b * l) / e) +
      "/" +
      l;
    enText = "Convert the mixed numbers to improper fractions.";
    afText = "Skakel die gemengde getalle na onegte breuke om.";
  } else if (q.objectiveCode === "G6-T2-05-02") {
    const l = Math.max(d, e),
      an = (a * l) / d,
      bn = (b * l) / e,
      n = an + (o.op === "+" ? bn : -bn);
    eq = `${a}/${d} ${o.op} ${b}/${e} = ${an}/${l} ${o.op} ${bn}/${l} = ${n}/${l}`;
    enText = "Use the larger denominator because it is a multiple of the smaller denominator.";
    afText = "Gebruik die groter noemer omdat dit ’n veelvoud van die kleiner noemer is.";
  } else if (sameDenominatorExercise(q)) {
    const n = a + (o.op === "+" ? b : -b);
    eq = `${a}/${d} ${o.op} ${b}/${d} = ${n}/${d}`;
    enText = "The denominator stays the same.";
    afText = "Die noemer bly dieselfde.";
  } else if (["likeAdd", "relatedAdd", "unrelatedAdd", "fractionSubtract"].includes(k)) {
    const l = (d * e) / gcd(d, e);
    if (q.objectiveCode === "G7-T1-03-02") {
      enText = `The least common multiple of ${d} and ${e} is ${l}.`;
      afText = `Die kleinste gemene veelvoud van ${d} en ${e} is ${l}.`;
    }
    eq = `${a}/${d} ${o.op} ${b}/${e} = ${(a * l) / d}/${l} ${o.op} ${(b * l) / e}/${l} = ${(a * l) / d + (o.op === "+" ? 1 : -1) * ((b * l) / e)}/${l}`;
  } else throw Error("Unsupported solution");
  return {
    en: (enText ? enText + " " : "") + (eq ? eq + "; " : "") + "Answer: " + en,
    af: (afText ? afText + " " : "") + (eq ? eq + "; " : "") + "Antwoord: " + af,
  };
}

function buildChoices(q, { seed = 0, bounds = {} } = {}) {
  if (
    q.evidence !== "DEMO_ONLY" ||
    q.releaseAllowed !== false ||
    !Number.isSafeInteger(seed) ||
    seed < 0 ||
    seed > 4294967295
  )
    throw Error("Offline draft required");
  const { o, a, b, d, e } = parts(q),
    k = q.kind,
    ans = q.answer;
  const list = [{ answer: ans, reason: "correct" }];
  const cap =
    ans.kind === "percent"
      ? 100
      : ans.kind === "cents"
        ? (bounds.maxWhole ?? 100) * 100
        : ans.kind === "grams"
          ? (bounds.maxWhole ?? 100) * 1000
          : (bounds.max ?? (k === "count" ? 20 : k === "equivalent" ? 100 : 100000));
  const put = (v, reason) => {
    if (!v || v.kind !== ans.kind || list.some((x) => same(x.answer, v))) return;
    if (v.kind === "fraction") {
      if (v.n < 0 || v.d < 1 || v.d > 10000 || (k !== "mixed" && v.n > v.d)) return;
      const target = q.presentation?.targetParts ?? q.presentation?.parts;
      if (/^G[23]-/.test(q.objectiveCode) && k === "unit") {
        if (v.n !== 1 || !bounds.denominators?.includes(v.d)) return;
        if (q.objectiveCode === "G2-T2-09-01" && [3, 5].includes(ans.d) && ![3, 5].includes(v.d))
          return;
      } else if (
        (q.presentation?.answerRepresentation === "words" ||
          q.presentation?.kind === "pizzaParts") &&
        !Number.isInteger((v.n * target) / v.d)
      )
        return;
    } else if (
      v.kind !== "comparison" &&
      (!Number.isSafeInteger(v.value) ||
        v.value < (k === "count" ? (bounds.min ?? 1) : 0) ||
        v.value >
          Math.min(cap, k === "count" ? (q.objectiveCode.startsWith("G1-") ? 10 : 20) : Infinity))
    )
      return;
    list.push({ answer: v, reason });
  };
  const num = (v, r) => put({ kind: ans.kind, value: v }, r);
  const f = (n, d, r) => put(fraction(n, d), r);
  const shown = (n, d, r) => {
    if (!bounds.denominators?.includes(d)) return;
    const v = fraction(n, d);
    if (v) put({ ...v, shownDenominator: d }, r);
  };
  if (ans.kind === "comparison") {
    for (const v of ["<", "=", ">"]) num(v, v === "=" ? "assumes_equal" : "reverses_comparison");
  } else if (ans.kind === "fraction") {
    if (k === "unit" && /^G[23]-/.test(q.objectiveCode)) {
      for (const den of bounds.denominators || []) f(1, den, "different_unit_fraction");
    } else if (k === "unit" || k === "nonunit" || o.otherD) {
      const den = q.presentation?.targetParts ?? q.presentation?.parts ?? d;
      const n = (ans.n * den) / ans.d;
      f(den - n, den, "counts_unhighlighted");
      f(n - 1, den, "one_part_too_few");
      f(n + 1, den, "one_part_too_many");
    } else if (k === "share") {
      f(o.people, o.total, "reverses_sharing");
      f(o.total - 1, o.people, "one_whole_missing");
    } else if (q.objectiveCode === "G6-T2-05-02") {
      const den = Math.max(d, e),
        sign = o.op === "+" ? 1 : -1,
        n = (a * den) / d + (sign * b * den) / e;
      shown(a + sign * b, d + e, "adds_denominators");
      shown(a + sign * b, den, "ignores_denominator_difference");
      for (const offset of [-1, 1, -2, 2]) shown(n + offset, den, "numerator_error");
    } else if (sameDenominatorExercise(q)) {
      const n = a + (o.op === "+" ? b : -b);
      shown(n, 2 * d, "adds_denominators");
      for (const offset of [-1, 1, -2, 2]) shown(n + offset, d, "numerator_error");
    } else if (k === "multiplyFraction") {
      f(a * b, d + e, "adds_denominators");
      f(a + b, d * e, "adds_numerators");
      if (q.objectiveCode.startsWith("G7-")) {
        f(a, d, "uses_first_fraction_only");
        f(b, e, "uses_second_fraction_only");
      }
    } else if (q.objectiveCode === "G7-T1-03-02") {
      const sign = o.op === "+" ? 1 : -1,
        l = (d * e) / gcd(d, e),
        n = (a * l) / d + (sign * b * l) / e;
      f(a + sign * b, d + e, "adds_denominators");
      f(a + sign * b, l, "does_not_scale_numerators");
      if (k === "mixed") {
        f(ans.n + ans.d, ans.d, "whole_number_error");
        f(ans.n - ans.d, ans.d, "whole_number_error");
      }
      for (const offset of [-1, 1, -2, 2]) f(n + offset, l, "numerator_error");
    } else {
      const sign = o.op === "+" ? 1 : -1;
      f(a + sign * b, d + e, "adds_denominators");
      f(a + sign * b, d, "ignores_denominator_difference");
      if (k === "mixed") {
        f(ans.n + ans.d, ans.d, "whole_number_error");
        f(ans.n - ans.d, ans.d, "whole_number_error");
      }
    }
    const target = q.presentation?.targetParts ?? q.presentation?.parts ?? ans.d;
    const center = (ans.n * target) / ans.d;
    if (
      q.objectiveCode !== "G6-T2-05-02" &&
      !sameDenominatorExercise(q) &&
      Number.isInteger(center)
    ) {
      for (const offset of [-1, 1, -2, 2]) f(center + offset, target, "nearby_fraction");
    }
    if (
      q.objectiveCode !== "G6-T2-05-02" &&
      !sameDenominatorExercise(q) &&
      !q.presentation?.answerRepresentation
    ) {
      f(0, 1, "zero_amount");
      f(1, 1, "whole_amount");
    }
  } else {
    if (k === "count") {
      num(o.n - 1, "misses_object");
      num(o.n + 1, "counts_twice");
    }
    if (k === "share") {
      num(o.total, "does_not_share");
      num(o.people, "confuses_groups_with_amount");
    }
    if (k === "slicePrice") {
      num(o.total, "uses_total");
      num(o.q, "confuses_number_of_slices");
    }
    if (k === "portion") {
      num(o.total / d, "finds_unit_fraction_only");
      num(o.total, "uses_whole");
      num(o.total - a, "subtracts_numerator");
    }
    if (k === "equivalent") {
      num(a, "changes_denominator_only");
      num(a + (o.denominator ?? o.target) - d, "adds_instead_of_scaling");
    }
    if (k === "percent" || k === "discount" || k === "conversion") {
      if (o.total !== undefined) {
        num(
          k === "discount" ? (o.total * o.percent) / 100 : (o.total * (100 - o.percent)) / 100,
          "confuses_discount_and_final_price",
        );
        num(o.percent, "uses_percent_as_amount");
      } else {
        num(a, "uses_numerator");
        num(d, "uses_denominator");
      }
    }
    if (k === "decimal" && q.objectiveCode.startsWith("G6-")) {
      num(o.op === "+" ? Math.abs(a - b) : a + b, "wrong_operation");
      num(ans.value + (o.op === "+" ? -100 : 100), "regrouping_error");
      num(ans.value + 1, "one_cent_error");
      num(ans.value - 1, "one_cent_error");
    } else if (k === "decimal" && q.objectiveCode.startsWith("G7-")) {
      num(o.op === "+" ? Math.abs(a - b) : a + b, "wrong_operation");
      if (o.op === "+" && (a % 1000) + (b % 1000) >= 1000)
        num(ans.value - 1000, "misses_whole_kg_carry");
      if (o.op === "−" && a % 1000 < b % 1000) num(ans.value + 1000, "misses_whole_kg_borrow");
      num(ans.value + 1, "one_gram_error");
      num(ans.value - 1, "one_gram_error");
    } else if (["price", "change", "balance", "decimal"].includes(k)) {
      num(o.op === "+" ? Math.abs(a - b) : a + b, "wrong_operation");
      num(Math.abs(a - b + (o.op === "+" ? 0 : 1)), "nearby_arithmetic_error");
    }
    const step = ans.kind === "cents" ? 100 : ans.kind === "grams" ? 100 : 1;
    for (const offset of [-1, 1, -2, 2, -3, 3]) num(ans.value + step * offset, "nearby_value");
  }
  // Prefer contextual misconception options, then nearby values; never duplicate a mathematically equivalent answer.
  const chosen = list.slice(0, 3);
  if (chosen.length < 2) throw Error("Insufficient valid choices: " + q.id);
  const out = chosen.map((v, i) => ({ ...v, id: "choice-" + i }));
  // Opaque positional ids assigned after shuffling, so no fixed correct option id.
  let state = seed >>> 0;
  for (let i = out.length - 1; i > 0; i--) {
    state = (state + 0x9e3779b9) >>> 0;
    let z = state;
    z = Math.imul(z ^ (z >>> 16), 0x21f0aaad);
    z = Math.imul(z ^ (z >>> 15), 0x735a2d97);
    z = (z ^ (z >>> 15)) >>> 0;
    const j = Math.floor((z / 4294967296) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out.map((v, i) => ({
    ...v,
    id: "option-" + (i + 1),
    label: { en: label(q, v.answer, false), af: label(q, v.answer, true) },
  }));
}

function createPresentationSession(adaptive, candidates, options) {
  const byId = new Map(candidates.map((q) => [q.id, q]));
  let active = null,
    sequence = 0;
  function next() {
    const n = adaptive.next();
    if (n.status !== "question") return n;
    const q = byId.get(n.question.id);
    if (!q) throw Error("Unknown candidate");
    const choices = buildChoices(q, {
      seed: (options.seed + sequence++) >>> 0,
      bounds: options.boundsFor(q),
    });
    active = { q, choices, hintIndex: 0 };
    return {
      ...n,
      choices: choices.map(({ id, label, answer }) => ({
        id,
        label,
        ...(q.presentation?.kind === "equivalentDiagrams"
          ? {
              diagram: {
                kind: "pizzaParts",
                parts: q.presentation.targetParts,
                highlight: (answer.n * q.presentation.targetParts) / answer.d,
              },
            }
          : {}),
      })),
    };
  }
  function current(id) {
    if (!active || active.q.id !== id) throw Error("Stale presentation");
    return active;
  }
  function help(id) {
    const a = current(id);
    adaptive.help(id);
    const list = hints(a.q),
      index = Math.min(a.hintIndex++, list.length - 1);
    return {
      status: "hint",
      hint: list[index],
      step: index + 1,
      canShowSolution: true,
      evidence: "DEMO_ONLY",
    };
  }
  function submit(id, choiceId) {
    const a = current(id),
      choice = a.choices.find((c) => c.id === choiceId);
    if (!choice) return { status: "invalid-answer" };
    const result = adaptive.submit(id, choice.answer);
    if (result.status === "correct") {
      active = null;
      return { ...result, solution: explanation(a.q) };
    }
    return result;
  }
  function showSolution(id) {
    const a = current(id);
    adaptive.help(id);
    adaptive.skip(id);
    active = null;
    return {
      status: "solution-shown",
      solution: explanation(a.q),
      evidence: "DEMO_ONLY",
      masteryAllowed: false,
      rewardAllowed: false,
    };
  }
  function skip(id) {
    current(id);
    const r = adaptive.skip(id);
    active = null;
    return r;
  }
  return { next, help, submit, showSolution, skip, snapshot: adaptive.snapshot };
}
module.exports = { buildChoices, hints, explanation, createPresentationSession, same, label };
