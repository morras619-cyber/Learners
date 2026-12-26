// MIF3.4 demonstration D3 (draft, inactive): Grade 7 calculations with whole numbers. Revision
// d3-child-1, written by Claude (learning designer) for founder review; not teacher-reviewed.
// Afrikaans is AI-checked only.
//
// Curriculum (from the audited draft catalogue data/curriculum/difficulties/catalogues/
// d3-grade7-operations.json, MIF2-catalogue-D3-1): CAPS Senior Phase Mathematics 2011, Grade 7,
// printed p.41 "Perform calculations using all four operations on whole numbers"; "Multiplication
// of at least whole 4-digit by 2-digit numbers"; column methods "with familiar and smaller number
// ranges"; checking by estimating and inverse operations. Printed p.52: dividing decimal fractions
// by whole numbers; denominators that are factors of 100 become hundredths. CAPS IP printed p.69:
// brackets for grouping, so that learners "do not have to learn rules such as BODMAS". KABV
// IF printed p.71 "hakies"; pp.57, 64 "res"; p.15 "in kolomme". Decimal comma throughout.
//
// Senior band (standards 1.1): formal terms with their meaning (term, remainder, row), why a
// method works, no talking down. Lines may run past the Grade 1-3 six-word guideline; the checker
// keeps the hard ceiling of 14 words and two sentences.
//
// Three difficulties, each with the catalogue's three teaching steps:
//   A  the catalogue's "targeted" step (a concrete or pictorial meaning);
//   B  its "alternative" (a different representation AND strategy, never A reworded);
//   G  its "general" step, for when the cause is not known yet (founder decision 268).
// Every lesson ends with later questions on your own: new calculations (never one from its own
// teaching or the catalogue's diagnostic items), in forms the teaching did not use, with a typed
// answer and a transfer story the learner sets up alone (catalogue independentCheck and
// transferCheck). Values are worked out by operation-script.cjs; nothing here is an answer key.
//
// Story questions are applied in context, NOT transfer: they repeat taught calculation shapes
// (taxi n + n × n), so under decision 273 nothing in D3 is labelled transfer yet. A question may
// be labelled transfer only if its shape is taught in no lesson of the difficulty
// (crossLessonProblems). No later question repeats a calculation or an answer value from any
// lesson of the same difficulty.
//
// Teacher-review lines (assessment and maths/language reviews, 22 December 2026):
//   1. Unbracketed mixed operations (18 + 6 × 4) are the difficulty itself, so they are shown and
//      asked: does Grade 7 assess them? (catalogue WN-004 limitations; CAPS IP p.69)
//   2. Would the taxi-shape stories (fixed amount + rate × quantity) count as transfer for a
//      learner taught with packets? They are labelled "story" until a teacher says so.
//   3. "Terme" / "terms" is used before Grade 7 algebra: is it the right word here?
//   4. The R5,20 distractor (R22 ÷ 4) may weigh more than other wrong answers (money is written
//      with two places, so the remainder pattern looks like real cents).
//   5. Should story answers accept other units (cm, g) where a learner converts?
//   6. All Afrikaans needs a first-language reviewer (AI-checked only).
// "The same as" answers are always bracketed (CAPS IP p.69), and at least two put brackets around
// a × or ÷, so bracket position alone never picks the answer.

const REVISION = "d3-child-1";
const B = (en, af) => ({ en, af });

// Calculations (operation-script.cjs evaluates them; brackets only where br is set).
const add = (a, b) => ({ op: "+", a, b });
const sub = (a, b) => ({ op: "−", a, b });
const mul = (a, b) => ({ op: "×", a, b });
const dv = (a, b) => ({ op: "÷", a, b });
const br = (n) => ({ ...n, br: true });
const box = { box: true };

// Pictures.
const expr = (e, more = {}) => ({ kind: "expr", e, ...more });
const rows = (list, more = {}) => ({ kind: "expr", rows: list, ...more });
const num = (v, more = {}) => ({ kind: "onum", v, ...more });
const rand = (v) => ({ kind: "onum", v, unit: "R", p: 2 });
const mixed = (w, n, d, more = {}) => ({ kind: "onum", mixed: [w, n, d], ...more });
const cols = (a, b, more = {}) => ({ kind: "cols", a, b, ...more });
const area = (a, b, more = {}) => ({ kind: "area", a, b, ...more });
const packets = (loose, groups, each, more = {}) => ({ kind: "packets", loose, groups, each, unit: "R", ...more });
const share = (total, by, stage, more = {}) => ({ kind: "share", total, by, unit: "R", stage, ...more });
const facts = (...items) => ({ kind: "facts", items });
const grid = (h, more = {}) => ({ kind: "grid", h, ...more });
const next = { kind: "next" };

function ask(question, options, right, help, reveal) {
  return { kind: "ask", question, options, right, help, reveal };
}
function work(done, offer, shown) {
  return { kind: "work", done, offer, shown };
}
const choose = (id, form, say, show, ask_, options) => ({ id, form, say, show, ask: ask_, options });
const type = (id, form, say, show, ask_) => ({ id, form, say, show, ask: ask_, type: true });
const value = { kind: "value" };
const story = (of) => ({ kind: "value", of });

// =============================================================================================
// WN-004: mixed operations worked from left to right (18 + 6 × 4 = 96).

const e18 = add(18, mul(6, 4));

// A. Catalogue "targeted": a story gives the calculation its meaning (concrete amounts).
const W4A = {
  lessonId: "LESSON-WN-004-A",
  intervention: "INT-WN-004-A",
  strategy: "ST-OPS-STORY",
  difficulty: "WN-004",
  pad: "whole",
  title: B("A story: the packets are one amount", "'n Storie: die pakkies is een bedrag"),
  representation: B("Money and packets: each multiplication is one real amount.", "Geld en pakkies: elke vermenigvuldiging is een werklike bedrag."),
  scenes: [
    { id: "story", phase: "show", pose: "welcoming", say: B("You have R18 and 6 packets worth R4 each.", "Jy het R18 en 6 pakkies van R4 elk."), show: packets(18, 6, 4), do: next },
    { id: "packets", phase: "show", pose: "pointing", say: B("The 6 packets: 6 × 4 = R24.", "Die 6 pakkies: 6 × 4 = R24."), show: packets(18, 6, 4, { count: "parts" }), do: next },
    { id: "total", phase: "show", pose: "explaining", say: B("R18 and R24 make R42 altogether.", "R18 en R24 maak altesaam R42."), show: packets(18, 6, 4, { sum: true }), do: next },
    { id: "write", phase: "show", pose: "explaining", say: B("As one calculation: 18 + 6 × 4 = 42.", "As een berekening: 18 + 6 × 4 = 42."), show: expr(e18, { sum: true }), do: next },
    { id: "belongs", phase: "show", pose: "pointing", say: B("6 × 4 is one amount. It is worked out first.", "6 × 4 is een bedrag. Dit word eerste uitgewerk."), show: expr(e18, { light: "terms" }), do: next },
    { id: "other", phase: "show", pose: "explaining", say: B("Left to right means (18 + 6) × 4 = 96.", "Links na regs beteken (18 + 6) × 4 = 96."), show: expr(mul(br(add(18, 6)), 4), { sum: true }), do: next },
    { id: "not-story", phase: "show", pose: "explaining", say: B("That multiplies your R18 by 4 too. Not our story.", "Dit vermenigvuldig jou R18 ook met 4. Nie ons storie nie."), show: rows([mul(18, 4), mul(6, 4)], { total: true, sum: true }), do: next },
    { id: "rule", phase: "show", pose: "explaining", say: B("× and ÷ make one amount. Work them out first.", "× en ÷ maak een bedrag. Werk hulle eerste uit."), show: expr(add(18, br(mul(6, 4)))), do: next },
    { id: "only-add", phase: "show", pose: "explaining", say: B("Only + and −? Then work left to right.", "Net + en −? Werk dan van links na regs."), show: expr(add(sub(26, 8), 5), { sum: true }), do: next },
    {
      id: "tap-packets",
      phase: "together",
      pose: "pointing",
      say: B("R15 and 3 packets of R7. Tap each packet.", "R15 en 3 pakkies van R7. Tik op elke pakkie."),
      show: packets(15, 3, 7),
      do: work(B("3 packets make R21. With R15: R36.", "3 pakkies maak R21. Saam met R15: R36."), B("Tap a packet, or tap the hand.", "Tik op 'n pakkie, of op die hand."), B("Watch. I count one packet.", "Kyk. Ek tel een pakkie.")),
    },
    {
      id: "match",
      phase: "together",
      pose: "thinking",
      say: B("Which calculation tells this story?", "Watter berekening vertel hierdie storie?"),
      show: packets(15, 3, 7),
      do: ask(
        value,
        [expr(mul(br(add(15, 3)), 7)), expr(add(15, mul(3, 7)))],
        B("Yes. 15 + 3 × 7: the packets are one amount.", "Ja. 15 + 3 × 7: die pakkies is een bedrag."),
        { say: B("Find the packets first.", "Soek eers die pakkies."), show: packets(15, 3, 7, { light: "groups" }), why: packets(15, 3, 7, { count: "parts" }) },
        B("3 packets of R7 make R21. R15 + R21 = R36.", "3 pakkies van R7 maak R21. R15 + R21 = R36."),
      ),
    },
    {
      id: "work-9",
      phase: "together",
      pose: "thinking",
      say: B("Work out 9 + 5 × 8.", "Werk uit: 9 + 5 × 8."),
      show: expr(add(9, mul(5, 8))),
      do: ask(
        value,
        [num(49), num(112)],
        B("Yes. 5 × 8 = 40, and 9 + 40 = 49.", "Ja. 5 × 8 = 40, en 9 + 40 = 49."),
        { say: B("Picture R9 and 5 packets of R8.", "Dink aan R9 en 5 pakkies van R8."), show: packets(9, 5, 8), why: packets(9, 5, 8, { count: "parts" }) },
        B("5 packets of R8 are R40. R9 + R40 = R49.", "5 pakkies van R8 is R40. R9 + R40 = R49."),
      ),
    },
    {
      id: "try-30",
      phase: "try",
      pose: "thinking",
      say: B("Your turn. Work out 30 − 4 × 6.", "Jou beurt. Werk uit: 30 − 4 × 6."),
      show: expr(sub(30, mul(4, 6))),
      do: ask(
        value,
        [num(156), num(6)],
        B("Right. 4 × 6 = 24, and 30 − 24 = 6.", "Reg. 4 × 6 = 24, en 30 − 24 = 6."),
        { say: B("Find the × part first.", "Soek eers die ×-deel."), show: expr(sub(30, mul(4, 6)), { light: "terms" }), why: expr(sub(30, mul(4, 6)), { count: "parts" }) },
        B("4 × 6 is one amount: 24. Then 30 − 24 = 6.", "4 × 6 is een bedrag: 24. Dan 30 − 24 = 6."),
      ),
    },
    {
      id: "try-6x5",
      phase: "try",
      pose: "thinking",
      say: B("Work out 6 × 5 + 7.", "Werk uit: 6 × 5 + 7."),
      show: expr(add(mul(6, 5), 7)),
      do: ask(
        value,
        [num(37), num(72)],
        B("Right. 6 × 5 = 30, then 30 + 7 = 37.", "Reg. 6 × 5 = 30, dan 30 + 7 = 37."),
        { say: B("The × part is 6 × 5.", "Die ×-deel is 6 × 5."), show: expr(add(mul(6, 5), 7), { light: "terms" }), why: expr(add(mul(6, 5), 7), { count: "parts" }) },
        B("6 × 5 = 30 is one amount. 30 + 7 = 37.", "6 × 5 = 30 is een bedrag. 30 + 7 = 37."),
      ),
    },
    { id: "finish", phase: "try", pose: "celebrating", say: B("Good. × and ÷ make one amount, so they come first.", "Goed. × en ÷ maak een bedrag, dus kom hulle eerste."), show: expr(add(18, br(mul(6, 4)))), do: { kind: "finish" } },
  ],
  // Later questions, another day, on your own: "the same as", a missing number, two typed
  // calculations (one where left to right happens to be right, so a swing to the opposite rule is
  // seen) and the catalogue's taxi story (applied in context; not labelled transfer).
  tasks: [
    choose("ops.later.same17", "same", B("Which has the same value as 17 + 4 × 6?", "Watter een het dieselfde waarde as 17 + 4 × 6?"), expr(add(17, mul(4, 6))), { kind: "same" }, [expr(mul(br(add(17, 4)), 6)), expr(add(br(mul(17, 4)), 6)), expr(add(17, br(mul(4, 6))))]),
    type("ops.later.box32", "missing", B("Which number goes in the box?", "Watter getal hoort in die blokkie?"), expr(add(5, mul(3, box)), { eq: 32 }), { kind: "missing" }),
    type("ops.later.v27", "value", B("Work out 27 − 9 + 4.", "Werk uit: 27 − 9 + 4."), expr(add(sub(27, 9), 4)), value),
    type("ops.later.v55", "value", B("Work out 55 − 25 ÷ 5.", "Werk uit: 55 − 25 ÷ 5."), expr(sub(55, dv(25, 5))), value),
    type(
      "ops.story.taxi",
      "story",
      B("A taxi charges R12, plus R7 per km. What do 9 km cost?", "'n Taxi vra R12, plus R7 per km. Wat kos 9 km?"),
      facts({ v: 12, unit: "R", icon: "car-outline" }, { v: 7, unit: "R", per: "km", icon: "speedometer-outline" }, { v: 9, unit: "km", icon: "navigate-outline" }),
      story(add(12, mul(7, 9))),
    ),
  ],
};

// B. Catalogue "alternative": the structure of the symbols. + and − split a calculation into
// terms; each term becomes one number; then the terms are combined. No story, no picture.
const W4B = {
  lessonId: "LESSON-WN-004-B",
  intervention: "INT-WN-004-B",
  strategy: "ST-OPS-TERMS",
  difficulty: "WN-004",
  pad: "whole",
  title: B("Terms: split at + and −", "Terme: verdeel by + en −"),
  representation: B("The written calculation itself: find its terms, work each one, combine.", "Die geskrewe berekening self: vind die terme, werk elkeen uit, kombineer."),
  scenes: [
    { id: "look", phase: "show", pose: "welcoming", say: B("Look at how 18 + 6 × 4 is built.", "Kyk hoe 18 + 6 × 4 opgebou is."), show: expr(e18), do: next },
    { id: "split", phase: "show", pose: "pointing", say: B("+ and − split a calculation into terms.", "+ en − verdeel 'n berekening in terme."), show: expr(e18, { light: "terms" }), do: next },
    { id: "two-terms", phase: "show", pose: "pointing", say: B("Here there are two terms: 18 and 6 × 4.", "Hier is daar twee terme: 18 en 6 × 4."), show: expr(e18, { light: "terms" }), do: next },
    { id: "one-number", phase: "show", pose: "pointing", say: B("Each term becomes one number: 6 × 4 is 24.", "Elke term word een getal: 6 × 4 is 24."), show: expr(e18, { count: "parts" }), do: next },
    { id: "combine", phase: "show", pose: "explaining", say: B("Then combine the terms: 18 + 24 = 42.", "Kombineer dan die terme: 18 + 24 = 42."), show: expr(e18, { reduced: true, sum: true }), do: next },
    { id: "more-terms", phase: "show", pose: "pointing", say: B("Two terms with × and ÷. Work each one.", "Twee terme met × en ÷. Werk elkeen uit."), show: expr(add(mul(5, 3), dv(20, 4)), { count: "parts" }), do: next },
    { id: "more-sum", phase: "show", pose: "explaining", say: B("The terms are 15 and 5. Together 20.", "Die terme is 15 en 5. Saam 20."), show: expr(add(mul(5, 3), dv(20, 4)), { reduced: true, sum: true }), do: next },
    { id: "plain", phase: "show", pose: "explaining", say: B("If every term is a number, go left to right.", "Elke term 'n getal? Werk dan van links na regs."), show: expr(add(sub(25, 7), 3), { sum: true }), do: next },
    {
      id: "tap-terms",
      phase: "together",
      pose: "pointing",
      say: B("Tap each term to work it out.", "Tik op elke term om dit uit te werk."),
      show: expr(add(mul(7, 3), mul(2, 9))),
      do: work(B("The terms are 21 and 18: together 39.", "Die terme is 21 en 18: saam 39."), B("Tap a term, or tap the hand.", "Tik op 'n term, of op die hand."), B("Watch. I work out one term.", "Kyk. Ek werk een term uit.")),
    },
    {
      id: "first",
      phase: "together",
      pose: "thinking",
      say: B("What is worked out first in 50 − 6 × 7?", "Wat word eerste uitgewerk in 50 − 6 × 7?"),
      show: expr(sub(50, mul(6, 7))),
      do: ask(
        { kind: "first" },
        [expr(sub(50, 6)), expr(mul(6, 7))],
        B("Yes. 6 × 7 = 42 comes first, then 50 − 42 = 8.", "Ja. 6 × 7 = 42 kom eerste, dan 50 − 42 = 8."),
        { say: B("Find the terms first.", "Soek eers die terme."), show: expr(sub(50, mul(6, 7)), { light: "terms" }), why: expr(sub(50, mul(6, 7)), { count: "parts" }) },
        B("− splits it into 50 and 6 × 7. That term comes first.", "− verdeel dit in 50 en 6 × 7. Daardie term kom eerste."),
      ),
    },
    {
      id: "try-8x4",
      phase: "try",
      pose: "thinking",
      say: B("Your turn. Work out 8 × 4 − 12 ÷ 4.", "Jou beurt. Werk uit: 8 × 4 − 12 ÷ 4."),
      show: expr(sub(mul(8, 4), dv(12, 4))),
      do: ask(
        value,
        [num(5), num(29)],
        B("Right. The terms are 32 and 3: 32 − 3 = 29.", "Reg. Die terme is 32 en 3: 32 − 3 = 29."),
        { say: B("Work out each term first.", "Werk eers elke term uit."), show: expr(sub(mul(8, 4), dv(12, 4)), { light: "terms" }), why: expr(sub(mul(8, 4), dv(12, 4)), { count: "parts" }) },
        B("8 × 4 = 32 and 12 ÷ 4 = 3. 32 − 3 = 29.", "8 × 4 = 32 en 12 ÷ 4 = 3. 32 − 3 = 29."),
      ),
    },
    {
      id: "try-40",
      phase: "try",
      pose: "thinking",
      say: B("Work out 40 − 15 + 5.", "Werk uit: 40 − 15 + 5."),
      show: expr(add(sub(40, 15), 5)),
      do: ask(
        value,
        [num(30), num(20)],
        B("Right. Every term is a number: left to right.", "Reg. Elke term is 'n getal: van links na regs."),
        { say: B("All the terms are numbers here.", "Al die terme is hier getalle."), show: expr(add(sub(40, 15), 5), { light: "terms" }), why: rows([sub(40, 15), add(25, 5)], { count: "parts" }) },
        B("40 − 15 = 25, then 25 + 5 = 30.", "40 − 15 = 25, dan 25 + 5 = 30."),
      ),
    },
    { id: "finish", phase: "try", pose: "celebrating", say: B("Good. Split at + and −, work each term, then combine.", "Goed. Verdeel by + en −, werk elke term uit, kombineer dan."), show: expr(e18, { light: "terms" }), do: { kind: "finish" } },
  ],
  tasks: [
    choose("ops.later.same30", "same", B("Which has the same value as 30 − 2 × 7?", "Watter een het dieselfde waarde as 30 − 2 × 7?"), expr(sub(30, mul(2, 7))), { kind: "same" }, [expr(sub(br(mul(30, 2)), 7)), expr(sub(30, br(mul(2, 7)))), expr(mul(br(sub(30, 2)), 7))]),
    type("ops.later.box30", "missing", B("Which number goes in the box?", "Watter getal hoort in die blokkie?"), expr(add(2, mul(4, box)), { eq: 30 }), { kind: "missing" }),
    type("ops.later.v36", "value", B("Work out 36 ÷ 4 + 2 × 5.", "Werk uit: 36 ÷ 4 + 2 × 5."), expr(add(dv(36, 4), mul(2, 5))), value),
    type("ops.later.v50", "value", B("Work out 50 − 18 + 6.", "Werk uit: 50 − 18 + 6."), expr(add(sub(50, 18), 6)), value),
    type(
      "ops.story.pens",
      "story",
      B("You have R50 and buy 3 pens at R8 each. How much is left?", "Jy het R50 en koop 3 penne teen R8 elk. Hoeveel bly oor?"),
      facts({ v: 50, unit: "R", icon: "wallet-outline" }, { v: 3, icon: "pencil-outline" }, { v: 8, unit: "R", icon: "pricetag-outline" }),
      story(sub(50, mul(3, 8))),
    ),
  ],
};

// G. Catalogue "general" (cause not known yet): brackets around every × and ÷, then brackets
// first. Helps the left-to-right reader and the literal-mnemonic reader alike.
const W4G = {
  lessonId: "LESSON-WN-004-G",
  intervention: "INT-WN-004-G",
  strategy: "ST-OPS-BRACKETS",
  difficulty: "WN-004",
  pad: "whole",
  title: B("Brackets show what belongs together", "Hakies wys wat bymekaar hoort"),
  representation: B("Rewrite with brackets around each × and ÷, then brackets first.", "Herskryf met hakies om elke × en ÷, dan hakies eerste."),
  scenes: [
    { id: "grouping", phase: "show", pose: "welcoming", say: B("Brackets can show what belongs together.", "Hakies kan wys wat bymekaar hoort."), show: expr(e18), do: next },
    { id: "add-brackets", phase: "show", pose: "pointing", say: B("Put brackets around each × and ÷ part.", "Sit hakies om elke ×- en ÷-deel."), show: expr(add(18, br(mul(6, 4))), { parts: "brackets", light: "brackets" }), do: next },
    { id: "brackets-first", phase: "show", pose: "pointing", say: B("Work out the brackets first: 6 × 4 = 24.", "Werk eers die hakies uit: 6 × 4 = 24."), show: expr(add(18, br(mul(6, 4))), { parts: "brackets", count: "parts" }), do: next },
    { id: "then", phase: "show", pose: "explaining", say: B("Then 18 + 24 = 42.", "Dan 18 + 24 = 42."), show: expr(add(18, br(mul(6, 4))), { parts: "brackets", reduced: true, sum: true }), do: next },
    { id: "divide", phase: "show", pose: "pointing", say: B("÷ gets brackets too: 35 − (14 ÷ 7).", "÷ kry ook hakies: 35 − (14 ÷ 7)."), show: expr(sub(35, br(dv(14, 7))), { parts: "brackets", light: "brackets" }), do: next },
    { id: "divide-work", phase: "show", pose: "pointing", say: B("14 ÷ 7 = 2, so 35 − 2 = 33.", "14 ÷ 7 = 2, dus 35 − 2 = 33."), show: expr(sub(35, br(dv(14, 7))), { parts: "brackets", count: "parts" }), do: next },
    { id: "none", phase: "show", pose: "explaining", say: B("No × or ÷? Then work left to right.", "Geen × of ÷ nie? Werk dan van links na regs."), show: expr(add(sub(31, 6), 5), { sum: true }), do: next },
    {
      id: "tap-brackets",
      phase: "together",
      pose: "pointing",
      say: B("Tap each pair of brackets to work it out.", "Tik op elke paar hakies om dit uit te werk."),
      show: expr(sub(add(br(mul(4, 5)), 30), br(dv(18, 3))), { parts: "brackets" }),
      do: work(B("That leaves 20 + 30 − 6 = 44.", "Dit gee 20 + 30 − 6 = 44."), B("Tap the brackets, or tap the hand.", "Tik op die hakies, of op die hand."), B("Watch. I work out one pair.", "Kyk. Ek werk een paar hakies uit.")),
    },
    {
      id: "where",
      phase: "together",
      pose: "thinking",
      say: B("Which shows 16 + 4 × 3 with brackets?", "Watter een wys 16 + 4 × 3 met hakies?"),
      show: expr(add(16, mul(4, 3))),
      do: ask(
        { kind: "same" },
        [expr(mul(br(add(16, 4)), 3)), expr(add(br(mul(16, 4)), 3)), expr(add(16, br(mul(4, 3))))],
        B("Yes. The brackets go around 4 × 3.", "Ja. Die hakies kom om 4 × 3."),
        { say: B("Brackets go around the ×.", "Hakies kom om die ×."), show: expr(add(16, br(mul(4, 3))), { parts: "brackets", light: "brackets" }), why: expr(add(16, br(mul(4, 3))), { parts: "brackets", count: "parts" }) },
        B("So 16 + (4 × 3) = 16 + 12 = 28.", "Dus 16 + (4 × 3) = 16 + 12 = 28."),
      ),
    },
    {
      id: "try-10",
      phase: "try",
      pose: "thinking",
      say: B("Your turn. Work out 10 + 20 ÷ 5.", "Jou beurt. Werk uit: 10 + 20 ÷ 5."),
      show: expr(add(10, dv(20, 5))),
      do: ask(
        value,
        [num(6), num(14)],
        B("Right. 10 + (20 ÷ 5) = 10 + 4 = 14.", "Reg. 10 + (20 ÷ 5) = 10 + 4 = 14."),
        { say: B("Put brackets around 20 ÷ 5.", "Sit hakies om 20 ÷ 5."), show: expr(add(10, br(dv(20, 5))), { parts: "brackets", light: "brackets" }), why: expr(add(10, br(dv(20, 5))), { parts: "brackets", count: "parts" }) },
        B("20 ÷ 5 = 4 comes first. Then 10 + 4 = 14.", "20 ÷ 5 = 4 kom eerste. Dan 10 + 4 = 14."),
      ),
    },
    {
      id: "try-9x5",
      phase: "try",
      pose: "thinking",
      say: B("Work out 9 × 5 − 2.", "Werk uit: 9 × 5 − 2."),
      show: expr(sub(mul(9, 5), 2)),
      do: ask(
        value,
        [num(43), num(27)],
        B("Right. (9 × 5) − 2 = 45 − 2 = 43.", "Reg. (9 × 5) − 2 = 45 − 2 = 43."),
        { say: B("Put brackets around 9 × 5.", "Sit hakies om 9 × 5."), show: expr(sub(br(mul(9, 5)), 2), { parts: "brackets", light: "brackets" }), why: expr(sub(br(mul(9, 5)), 2), { parts: "brackets", count: "parts" }) },
        B("9 × 5 = 45 comes first. Then 45 − 2 = 43.", "9 × 5 = 45 kom eerste. Dan 45 − 2 = 43."),
      ),
    },
    { id: "finish", phase: "try", pose: "celebrating", say: B("Good. Brackets show what to work out first.", "Goed. Hakies wys wat eerste uitgewerk word."), show: expr(add(18, br(mul(6, 4)))), do: { kind: "finish" } },
  ],
  tasks: [
    choose("ops.later.same44", "same", B("Which has the same value as 44 − 3 × 9?", "Watter een het dieselfde waarde as 44 − 3 × 9?"), expr(sub(44, mul(3, 9))), { kind: "same" }, [expr(mul(br(sub(44, 3)), 9)), expr(sub(44, br(mul(3, 9)))), expr(sub(br(mul(44, 3)), 9))]),
    type("ops.later.box24", "missing", B("Which number goes in the box?", "Watter getal hoort in die blokkie?"), expr(add(4, mul(2, box)), { eq: 24 }), { kind: "missing" }),
    type("ops.later.v75", "value", B("Work out 75 − 8 × 8.", "Werk uit: 75 − 8 × 8."), expr(sub(75, mul(8, 8))), value),
    type("ops.later.v43", "value", B("Work out 43 − 7 + 11.", "Werk uit: 43 − 7 + 11."), expr(add(sub(43, 7), 11)), value),
    type(
      "ops.story.hall",
      "story",
      B("A hall costs R40 to book and R9 an hour. What do 6 hours cost?", "'n Saal kos R40 om te bespreek en R9 per uur. Wat kos 6 uur?"),
      facts({ v: 40, unit: "R", icon: "business-outline" }, { v: 9, unit: "R", per: "h", icon: "time-outline" }, { v: 6, unit: "h", icon: "hourglass-outline" }),
      story(add(40, mul(9, 6))),
    ),
  ],
};

// =============================================================================================
// WN-001: column multiplication with the second row not moved one place (314 × 23 = 1 570).

// A. Catalogue "targeted": the area model (a picture), then each part linked to its row.
const W1A = {
  lessonId: "LESSON-WN-001-A",
  intervention: "INT-WN-001-A",
  strategy: "ST-MULT-AREA",
  difficulty: "WN-001",
  pad: "whole",
  title: B("A rectangle in two parts", "'n Reghoek in twee dele"),
  representation: B("An area model: the multiplier split by place value into two rectangles.", "'n Oppervlaktemodel: die vermenigvuldiger volgens plekwaarde in twee reghoeke verdeel."),
  scenes: [
    { id: "meaning", phase: "show", pose: "welcoming", say: B("What does 314 × 23 really mean?", "Wat beteken 314 × 23 eintlik?"), show: expr(mul(314, 23)), do: next },
    { id: "split", phase: "show", pose: "explaining", say: B("Split 23 by place value: 20 and 3.", "Verdeel 23 volgens plekwaarde: 20 en 3."), show: area(314, [20, 3]), do: next },
    { id: "parts", phase: "show", pose: "pointing", say: B("Work out each part of the rectangle.", "Werk elke deel van die reghoek uit."), show: area(314, [20, 3], { count: "parts" }), do: next },
    { id: "big", phase: "show", pose: "pointing", say: B("314 × 20 is 314 × 2 × 10, so it ends in 0.", "314 × 20 is 314 × 2 × 10, dus eindig dit op 0."), show: area(314, [20, 3], { light: "big", reduced: true }), do: next },
    { id: "total", phase: "show", pose: "explaining", say: B("Add the parts: 6 280 + 942 = 7 222.", "Tel die dele op: 6 280 + 942 = 7 222."), show: area(314, [20, 3], { reduced: true, sum: true }), do: next },
    { id: "row1", phase: "show", pose: "pointing", say: B("In columns, row 1 is 314 × 3.", "In kolomme is ry 1: 314 × 3."), show: cols(314, 23, { rows: 1, light: "row1" }), do: next },
    { id: "row2", phase: "show", pose: "pointing", say: B("Row 2 is 314 × 20: it moves one place left.", "Ry 2 is 314 × 20: dit skuif een plek na links."), show: cols(314, 23, { rows: 2, light: "row2" }), do: next },
    { id: "cols-total", phase: "show", pose: "explaining", say: B("Add the rows: 7 222, the same as the rectangle.", "Tel die rye op: 7 222, dieselfde as die reghoek."), show: cols(314, 23, { rows: 2, sum: true }), do: next },
    {
      id: "tap-area",
      phase: "together",
      pose: "pointing",
      say: B("213 × 32. Tap each part to work it out.", "213 × 32. Tik op elke deel om dit uit te werk."),
      show: area(213, [30, 2]),
      do: work(B("Together: 6 390 + 426 = 6 816.", "Saam: 6 390 + 426 = 6 816."), B("Tap a part, or tap the hand.", "Tik op 'n deel, of op die hand."), B("Watch. I work out one part.", "Kyk. Ek werk een deel uit.")),
    },
    {
      id: "row2-ask",
      phase: "together",
      pose: "thinking",
      say: B("In columns, what is row 2 of 213 × 32?", "Wat is ry 2 van 213 × 32 in kolomme?"),
      show: cols(213, 32, { rows: 1 }),
      do: ask(
        { kind: "row" },
        [num(639), num(6390)],
        B("Yes. Row 2 is 213 × 30 = 6 390.", "Ja. Ry 2 is 213 × 30 = 6 390."),
        { say: B("The 3 in 32 is 3 tens.", "Die 3 in 32 is 3 tiene."), show: area(213, [30, 2], { light: "big" }), why: area(213, [30, 2], { count: "parts" }) },
        B("213 × 30 = 6 390, so row 2 ends in 0.", "213 × 30 = 6 390, dus eindig ry 2 op 0."),
      ),
    },
    {
      id: "try-142",
      phase: "try",
      pose: "thinking",
      say: B("Your turn. Work out 142 × 23.", "Jou beurt. Werk uit: 142 × 23."),
      show: expr(mul(142, 23)),
      do: ask(
        value,
        [num(3266), num(710)],
        B("Right. 2 840 + 426 = 3 266.", "Reg. 2 840 + 426 = 3 266."),
        { say: B("Split 23 into 20 and 3.", "Verdeel 23 in 20 en 3."), show: area(142, [20, 3]), why: area(142, [20, 3], { count: "parts" }) },
        B("142 × 20 = 2 840 and 142 × 3 = 426. Together 3 266.", "142 × 20 = 2 840 en 142 × 3 = 426. Saam 3 266."),
      ),
    },
    {
      id: "try-which",
      phase: "try",
      pose: "thinking",
      say: B("Which rectangle shows 125 × 41?", "Watter reghoek wys 125 × 41?"),
      show: expr(mul(125, 41)),
      do: ask(
        value,
        [area(125, [4, 1]), area(125, [40, 1])],
        B("Right. 41 is 40 and 1.", "Reg. 41 is 40 en 1."),
        { say: B("What is the 4 in 41 worth?", "Wat is die 4 in 41 werd?"), show: area(125, [40, 1], { light: "big" }), why: area(125, [40, 1], { count: "parts" }) },
        B("The 4 in 41 is 4 tens: 40. So 40 and 1.", "Die 4 in 41 is 4 tiene: 40. Dus 40 en 1."),
      ),
    },
    { id: "finish", phase: "try", pose: "celebrating", say: B("Good. Each part is worth what its digit is worth.", "Goed. Elke deel is werd wat sy syfer werd is."), show: area(314, [20, 3], { reduced: true }), do: { kind: "finish" } },
  ],
  // Written across (not in columns), one with easy facts so a slip and the missing shift can be
  // told apart, an estimate, and the catalogue's printer story (not labelled transfer).
  tasks: [
    type("mult.later.a312", "across", B("Work out 312 × 21.", "Werk uit: 312 × 21."), expr(mul(312, 21)), value),
    choose("mult.later.e287", "estimate", B("About how big is 287 × 42?", "Omtrent hoe groot is 287 × 42?"), expr(mul(287, 42)), { kind: "closest" }, [num(1200), num(12000), num(120000)]),
    type("mult.later.a426", "across", B("Work out 426 × 35.", "Werk uit: 426 × 35."), expr(mul(426, 35)), value),
    type(
      "mult.story.printer",
      "story",
      B("A printer prints 135 pages a minute. How many pages in 24 minutes?", "'n Drukker druk 135 bladsye per minuut. Hoeveel bladsye in 24 minute?"),
      facts({ v: 135, per: "min", icon: "print-outline" }, { v: 24, unit: "min", icon: "time-outline" }),
      story(mul(135, 24)),
    ),
  ],
};

// B. Catalogue "alternative": partial products in words and numbers, no columns and no picture:
// what 23 means, why × 20 is × 2 then × 10, and a check of the size by estimating.
const W1B = {
  lessonId: "LESSON-WN-001-B",
  intervention: "INT-WN-001-B",
  strategy: "ST-MULT-PARTIALS",
  difficulty: "WN-001",
  pad: "whole",
  title: B("What each part is worth, then check the size", "Wat elke deel werd is, kontroleer dan die grootte"),
  representation: B("Partial products reasoned out in numbers (× 20 is × 2 then × 10), checked by estimating.", "Deelprodukte in getalle beredeneer (× 20 is × 2 dan × 10), met 'n skatting gekontroleer."),
  scenes: [
    { id: "another", phase: "show", pose: "welcoming", say: B("Another way: think about what 23 means.", "'n Ander manier: dink oor wat 23 beteken."), show: expr(mul(314, 23)), do: next },
    { id: "means", phase: "show", pose: "explaining", say: B("23 is 20 + 3.", "23 is 20 + 3."), show: expr(add(20, 3), { sum: true }), do: next },
    { id: "times3", phase: "show", pose: "pointing", say: B("First, 314 × 3 = 942.", "Eers, 314 × 3 = 942."), show: rows([mul(314, 3)], { count: "parts" }), do: next },
    { id: "times20", phase: "show", pose: "pointing", say: B("314 × 20 is 314 × 2, then × 10.", "314 × 20 is 314 × 2, dan × 10."), show: rows([mul(314, 2), mul(628, 10)], { count: "parts" }), do: next },
    { id: "tens", phase: "show", pose: "explaining", say: B("So 314 × 20 = 6 280: 628 tens.", "Dus 314 × 20 = 6 280: 628 tiene."), show: rows([mul(314, 20)], { sum: true }), do: next },
    { id: "add", phase: "show", pose: "explaining", say: B("Add them: 942 + 6 280 = 7 222.", "Tel hulle op: 942 + 6 280 = 7 222."), show: rows([mul(314, 3), mul(314, 20)], { total: true, sum: true }), do: next },
    { id: "inverse", phase: "show", pose: "pointing", say: B("Check backwards: 7 222 ÷ 23 should give 314.", "Kontroleer terug: 7 222 ÷ 23 moet 314 gee."), show: rows([dv(7222, 23)], { count: "parts" }), do: next },
    { id: "fits", phase: "show", pose: "explaining", say: B("It gives 314, so 7 222 fits.", "Dit gee 314, dus pas 7 222."), show: rows([dv(7222, 23)], { sum: true }), do: next },
    { id: "too-small", phase: "show", pose: "explaining", say: B("Without the 0 you get 1 570, less than 6 280 alone.", "Sonder die 0 kry jy 1 570, minder as 6 280 alleen."), show: expr(add(942, 628), { sum: true }), do: next },
    {
      id: "tap-lines",
      phase: "together",
      pose: "pointing",
      say: B("241 × 33. Tap each line to work it out.", "241 × 33. Tik op elke lyn om dit uit te werk."),
      show: rows([mul(241, 3), mul(241, 30)], { total: true }),
      do: work(B("Together: 723 + 7 230 = 7 953.", "Saam: 723 + 7 230 = 7 953."), B("Tap a line, or tap the hand.", "Tik op 'n lyn, of op die hand."), B("Watch. I work out one line.", "Kyk. Ek werk een lyn uit.")),
    },
    {
      id: "times40",
      phase: "together",
      pose: "thinking",
      say: B("What is 152 × 40?", "Wat is 152 × 40?"),
      show: expr(mul(152, 40)),
      do: ask(
        value,
        [num(608), num(6080)],
        B("Yes. 152 × 4 = 608, then × 10.", "Ja. 152 × 4 = 608, dan × 10."),
        { say: B("40 is 4 × 10.", "40 is 4 × 10."), show: rows([mul(152, 4)], { sum: true }), why: rows([mul(152, 4), mul(608, 10)], { count: "parts" }) },
        B("152 × 4 = 608. Multiply by 10: 6 080.", "152 × 4 = 608. Vermenigvuldig met 10: 6 080."),
      ),
    },
    {
      id: "about",
      phase: "together",
      pose: "thinking",
      say: B("About how big is 152 × 43?", "Omtrent hoe groot is 152 × 43?"),
      show: expr(mul(152, 43)),
      do: ask(
        { kind: "closest" },
        [num(600), num(6000), num(60000)],
        B("Yes. 150 × 40 = 6 000.", "Ja. 150 × 40 = 6 000."),
        { say: B("Round: 150 × 40.", "Rond af: 150 × 40."), show: rows([mul(150, 40)]), why: rows([mul(150, 4), mul(600, 10)], { count: "parts" }) },
        B("150 × 4 = 600, and × 10 is 6 000.", "150 × 4 = 600, en × 10 is 6 000."),
      ),
    },
    {
      id: "try-152",
      phase: "try",
      pose: "thinking",
      say: B("Your turn. Work out 152 × 43.", "Jou beurt. Werk uit: 152 × 43."),
      show: expr(mul(152, 43)),
      do: ask(
        value,
        [num(1064), num(6536)],
        B("Right. 456 + 6 080 = 6 536, close to 6 000.", "Reg. 456 + 6 080 = 6 536, naby aan 6 000."),
        { say: B("Work out 152 × 3 and 152 × 40.", "Werk 152 × 3 en 152 × 40 uit."), show: rows([mul(152, 3), mul(152, 40)]), why: rows([mul(152, 3), mul(152, 40)], { count: "parts", total: true }) },
        B("152 × 3 = 456 and 152 × 40 = 6 080. Together 6 536.", "152 × 3 = 456 en 152 × 40 = 6 080. Saam 6 536."),
      ),
    },
    {
      id: "try-205",
      phase: "try",
      pose: "thinking",
      say: B("Work out 205 × 31.", "Werk uit: 205 × 31."),
      show: expr(mul(205, 31)),
      do: ask(
        value,
        [num(6355), num(820)],
        B("Right. 205 + 6 150 = 6 355.", "Reg. 205 + 6 150 = 6 355."),
        { say: B("31 is 30 + 1.", "31 is 30 + 1."), show: rows([mul(205, 1), mul(205, 30)]), why: rows([mul(205, 1), mul(205, 30)], { count: "parts", total: true }) },
        B("205 × 1 = 205 and 205 × 30 = 6 150. Together 6 355.", "205 × 1 = 205 en 205 × 30 = 6 150. Saam 6 355."),
      ),
    },
    { id: "finish", phase: "try", pose: "celebrating", say: B("Good. Know what each part is worth, then check the size.", "Goed. Weet wat elke deel werd is, en kontroleer dan die grootte."), show: rows([mul(314, 3), mul(314, 20)], { total: true, sum: true }), do: { kind: "finish" } },
  ],
  tasks: [
    type("mult.later.a323", "across", B("Work out 323 × 13.", "Werk uit: 323 × 13."), expr(mul(323, 13)), value),
    type("mult.later.a207", "across", B("Work out 207 × 46.", "Werk uit: 207 × 46."), expr(mul(207, 46)), value),
    choose("mult.later.c318", "check", B("Which answer could be right for 318 × 27?", "Watter antwoord kan reg wees vir 318 × 27?"), expr(mul(318, 27)), value, [num(2862), num(8586), num(85860)]),
    choose("mult.later.e389", "estimate", B("About how big is 389 × 21?", "Omtrent hoe groot is 389 × 21?"), expr(mul(389, 21)), { kind: "closest" }, [num(800), num(8000), num(80000)]),
    type(
      "mult.story.pencils",
      "story",
      B("A school orders 26 boxes of 144 pencils. How many pencils is that?", "'n Skool bestel 26 dose met 144 potlode. Hoeveel potlode is dit?"),
      facts({ v: 26, icon: "cube-outline" }, { v: 144, icon: "pencil-outline" }),
      story(mul(144, 26)),
    ),
  ],
};

// G. Catalogue "general" (cause not known yet): estimate first, then one row at a time, saying
// what each row stands for, and compare with the estimate.
const W1G = {
  lessonId: "LESSON-WN-001-G",
  intervention: "INT-WN-001-G",
  strategy: "ST-MULT-ESTIMATE",
  difficulty: "WN-001",
  pad: "whole",
  title: B("Estimate first, then row by row", "Skat eers, dan ry vir ry"),
  representation: B("An estimate, then the column rows said aloud, then a comparison.", "'n Skatting, dan die kolomrye hardop gesê, dan 'n vergelyking."),
  scenes: [
    { id: "guess", phase: "show", pose: "welcoming", say: B("First, estimate how big 314 × 23 is.", "Skat eers hoe groot 314 × 23 is."), show: expr(mul(314, 23)), do: next },
    { id: "bounds", phase: "show", pose: "pointing", say: B("300 × 20 = 6 000. 400 × 30 = 12 000.", "300 × 20 = 6 000. 400 × 30 = 12 000."), show: rows([mul(300, 20), mul(400, 30)], { count: "parts" }), do: next },
    { id: "between", phase: "show", pose: "explaining", say: B("So the answer is between 6 000 and 12 000.", "Dus lê die antwoord tussen 6 000 en 12 000."), show: rows([mul(300, 20), mul(400, 30)], { sum: true }), do: next },
    { id: "row1", phase: "show", pose: "pointing", say: B("Row 1: 314 times 3 is 942.", "Ry 1: 314 maal 3 is 942."), show: cols(314, 23, { rows: 1, light: "row1" }), do: next },
    { id: "row2", phase: "show", pose: "pointing", say: B("Row 2: 314 times 20 is 6 280.", "Ry 2: 314 maal 20 is 6 280."), show: cols(314, 23, { rows: 2, light: "row2" }), do: next },
    { id: "compare", phase: "show", pose: "explaining", say: B("7 222 is between 6 000 and 12 000. It fits.", "7 222 lê tussen 6 000 en 12 000. Dit pas."), show: cols(314, 23, { rows: 2, sum: true }), do: next },
    {
      id: "about",
      phase: "together",
      pose: "thinking",
      say: B("About how big is 231 × 42?", "Omtrent hoe groot is 231 × 42?"),
      show: expr(mul(231, 42)),
      do: ask(
        { kind: "closest" },
        [num(800), num(8000), num(80000)],
        B("Yes. 200 × 40 = 8 000.", "Ja. 200 × 40 = 8 000."),
        { say: B("Round: 200 × 40.", "Rond af: 200 × 40."), show: rows([mul(200, 40)]), why: rows([mul(200, 4), mul(800, 10)], { count: "parts" }) },
        B("200 × 4 = 800, and × 10 is 8 000.", "200 × 4 = 800, en × 10 is 8 000."),
      ),
    },
    {
      id: "tap-rows",
      phase: "together",
      pose: "pointing",
      say: B("Now 231 × 42. Tap each row to work it out.", "Nou 231 × 42. Tik op elke ry om dit uit te werk."),
      show: cols(231, 42, { rows: 0 }),
      do: work(B("Together: 462 + 9 240 = 9 702. Between 8 000 and 15 000.", "Saam: 462 + 9 240 = 9 702. Tussen 8 000 en 15 000."), B("Tap a row, or tap the hand.", "Tik op 'n ry, of op die hand."), B("Watch. I work out one row.", "Kyk. Ek werk een ry uit.")),
    },
    {
      id: "try-412",
      phase: "try",
      pose: "thinking",
      say: B("Your turn. Which answer fits 412 × 23?", "Jou beurt. Watter antwoord pas by 412 × 23?"),
      show: expr(mul(412, 23)),
      do: ask(
        value,
        [num(9476), num(2060)],
        B("Right. It is between 8 000 and 15 000.", "Reg. Dit lê tussen 8 000 en 15 000."),
        { say: B("Estimate first: 400 × 20.", "Skat eers: 400 × 20."), show: rows([mul(400, 20)]), why: rows([mul(400, 20), mul(500, 30)], { count: "parts" }) },
        B("412 × 23 is between 8 000 and 15 000. Only 9 476 fits.", "412 × 23 lê tussen 8 000 en 15 000. Net 9 476 pas."),
      ),
    },
    {
      id: "try-189",
      phase: "try",
      pose: "thinking",
      say: B("About how big is 189 × 52?", "Omtrent hoe groot is 189 × 52?"),
      show: expr(mul(189, 52)),
      do: ask(
        { kind: "closest" },
        [num(1000), num(10000), num(100000)],
        B("Right. 200 × 50 = 10 000.", "Reg. 200 × 50 = 10 000."),
        { say: B("Round: 200 × 50.", "Rond af: 200 × 50."), show: rows([mul(200, 50)]), why: rows([mul(200, 50)], { count: "parts" }) },
        B("189 is about 200 and 52 is about 50: 10 000.", "189 is omtrent 200 en 52 is omtrent 50: 10 000."),
      ),
    },
    { id: "finish", phase: "try", pose: "celebrating", say: B("Good. Estimate first, then check that your answer fits.", "Goed. Skat eers, en kontroleer dan dat jou antwoord pas."), show: cols(314, 23, { rows: 2, sum: true }), do: { kind: "finish" } },
  ],
  tasks: [
    type("mult.later.a341", "across", B("Work out 341 × 22.", "Werk uit: 341 × 22."), expr(mul(341, 22)), value),
    type("mult.later.a163", "across", B("Work out 163 × 52.", "Werk uit: 163 × 52."), expr(mul(163, 52)), value),
    choose("mult.later.c265", "check", B("Which answer could be right for 265 × 34?", "Watter antwoord kan reg wees vir 265 × 34?"), expr(mul(265, 34)), value, [num(9010), num(1855), num(90100)]),
    choose("mult.later.e498", "estimate", B("About how big is 498 × 19?", "Omtrent hoe groot is 498 × 19?"), expr(mul(498, 19)), { kind: "closest" }, [num(1000), num(10000), num(100000)]),
    type(
      "mult.story.bus",
      "story",
      B("A bus seats 52 people. How many people fit in 125 buses?", "'n Bus het plek vir 52 mense. Hoeveel mense pas in 125 busse?"),
      facts({ v: 52, icon: "people-outline" }, { v: 125, icon: "bus-outline" }),
      story(mul(125, 52)),
    ),
  ],
};

// =============================================================================================
// WN-003: a remainder written as the decimal part (23 ÷ 4 written as 5,3).

// A. Catalogue "targeted": money sharing. The remainder is shared too: it becomes cents.
const W3A = {
  lessonId: "LESSON-WN-003-A",
  intervention: "INT-WN-003-A",
  strategy: "ST-DIV-MONEY",
  difficulty: "WN-003",
  pad: "decimal",
  title: B("Share the money that is left", "Deel die geld wat oorbly"),
  representation: B("Sharing rands among friends: the rands left over become cents and are shared too.", "Rande tussen vriende deel: die rande wat oorbly word sent en word ook gedeel."),
  scenes: [
    { id: "share", phase: "show", pose: "welcoming", say: B("R23 is shared equally by 4 friends.", "R23 word gelykop tussen 4 vriende gedeel."), show: share(23, 4, "start"), do: next },
    { id: "whole", phase: "show", pose: "pointing", say: B("Each friend gets R5. That uses R20.", "Elke vriend kry R5. Dit gebruik R20."), show: share(23, 4, "whole", { count: "parts" }), do: next },
    { id: "left", phase: "show", pose: "explaining", say: B("R3 is left over. It must be shared too.", "R3 bly oor. Dit moet ook gedeel word."), show: share(23, 4, "left"), do: next },
    { id: "cents", phase: "show", pose: "explaining", say: B("R3 is 300 cents.", "R3 is 300 sent."), show: share(23, 4, "cents"), do: next },
    { id: "cents-share", phase: "show", pose: "pointing", say: B("300 cents shared by 4: 75 cents each.", "300 sent gedeel deur 4: 75 sent elk."), show: share(23, 4, "cents", { count: "parts" }), do: next },
    { id: "each", phase: "show", pose: "explaining", say: B("So each friend gets R5,75.", "Dus kry elke vriend R5,75."), show: share(23, 4, "each"), do: next },
    { id: "not", phase: "show", pose: "explaining", say: B("5,3 × 4 is only 21,2, not 23.", "5,3 × 4 is net 21,2, nie 23 nie."), show: rows([mul("5,3", 4)], { sum: true }), do: next },
    {
      id: "give-whole",
      phase: "together",
      pose: "pointing",
      say: B("R18 shared by 4. Tap each friend to give rands.", "R18 gedeel deur 4. Tik op elke vriend: gee rande."),
      show: share(18, 4, "whole"),
      do: work(B("Each gets R4, and R2 is left.", "Elkeen kry R4, en R2 bly oor."), B("Tap a friend, or tap the hand.", "Tik op 'n vriend, of op die hand."), B("Watch. I give one friend R4.", "Kyk. Ek gee een vriend R4.")),
    },
    {
      id: "give-cents",
      phase: "together",
      pose: "encouraging",
      say: B("R2 is 200 cents. Tap each friend to share it.", "R2 is 200 sent. Tik op elke vriend om te deel."),
      show: share(18, 4, "cents"),
      do: work(B("50 cents each. So each gets R4,50.", "50 sent elk. Dus kry elkeen R4,50."), B("Tap a friend, or tap the hand.", "Tik op 'n vriend, of op die hand."), B("Watch. I give one friend 50 cents.", "Kyk. Ek gee een vriend 50 sent.")),
    },
    {
      id: "how-much",
      phase: "together",
      pose: "thinking",
      say: B("R22 shared by 4. How much each?", "R22 gedeel deur 4. Hoeveel elk?"),
      show: share(22, 4, "start"),
      do: ask(
        value,
        [rand("5,2"), rand("5,5")],
        B("Yes. R5 each, and the R2 left is 50 cents each.", "Ja. R5 elk, en die R2 wat oorbly is 50 sent elk."),
        { say: B("Share the R2 left over too.", "Deel die R2 wat oorbly ook."), show: share(22, 4, "left"), why: share(22, 4, "cents", { count: "parts" }) },
        B("R2 is 200 cents. 200 ÷ 4 = 50, so R5,50.", "R2 is 200 sent. 200 ÷ 4 = 50, dus R5,50."),
      ),
    },
    {
      id: "try-31",
      phase: "try",
      pose: "thinking",
      say: B("Your turn. R31 shared by 4: how much each?", "Jou beurt. R31 gedeel deur 4: hoeveel elk?"),
      show: share(31, 4, "start"),
      do: ask(
        value,
        [rand("7,75"), rand("7,3")],
        B("Right. R7 each, then 300 cents shared: 75 cents.", "Reg. R7 elk, dan 300 sent gedeel: 75 sent."),
        { say: B("What is left after R7 each?", "Wat bly oor ná R7 elk?"), show: share(31, 4, "left"), why: share(31, 4, "cents", { count: "parts" }) },
        B("R3 is left: 300 cents ÷ 4 = 75 cents. So R7,75.", "R3 bly oor: 300 sent ÷ 4 = 75 sent. Dus R7,75."),
      ),
    },
    {
      id: "try-12",
      phase: "try",
      pose: "thinking",
      say: B("R12 shared by 5. How much each?", "R12 gedeel deur 5. Hoeveel elk?"),
      show: share(12, 5, "start"),
      do: ask(
        value,
        [rand("2,2"), rand("2,4")],
        B("Right. R2 each, then 200 cents ÷ 5 = 40 cents.", "Reg. R2 elk, dan 200 sent ÷ 5 = 40 sent."),
        { say: B("Share the R2 left over too.", "Deel die R2 wat oorbly ook."), show: share(12, 5, "left"), why: share(12, 5, "cents", { count: "parts" }) },
        B("The R2 left is 200 cents. 200 ÷ 5 = 40, so R2,40.", "Die R2 wat oorbly is 200 sent. 200 ÷ 5 = 40, dus R2,40."),
      ),
    },
    { id: "finish", phase: "try", pose: "celebrating", say: B("Good. What is left over is shared too.", "Goed. Wat oorbly, word ook gedeel."), show: share(23, 4, "each"), do: { kind: "finish" } },
  ],
  // "Write as a decimal" and "which is equal", with divisors 4, 5, 8 and 10 (10 is where the
  // remainder really is the tenths digit, so a correct learner is not taught a new wrong rule),
  // and the catalogue's rope story (not labelled transfer).
  tasks: [
    type("rem.later.w19", "write", B("Write 19 ÷ 4 as a decimal.", "Skryf 19 ÷ 4 as 'n desimale breuk."), expr(dv(19, 4)), value),
    choose("rem.later.e21", "equal", B("Which number is equal to 21 ÷ 5?", "Watter getal is gelyk aan 21 ÷ 5?"), expr(dv(21, 5)), value, [num("4,1"), num("4,2"), num(41)]),
    type("rem.later.t47", "write", B("Write 47 ÷ 10 as a decimal.", "Skryf 47 ÷ 10 as 'n desimale breuk."), expr(dv(47, 10)), value),
    type("rem.later.w70", "write", B("Write 70 ÷ 8 as a decimal.", "Skryf 70 ÷ 8 as 'n desimale breuk."), expr(dv(70, 8)), value),
    type(
      "rem.story.rope",
      "story",
      B("27 m of rope is cut into 4 equal pieces. How long is each?", "27 m tou word in 4 gelyke stukke gesny. Hoe lank is elkeen?"),
      facts({ v: 27, unit: "m", icon: "resize-outline" }, { v: 4, icon: "cut-outline" }),
      story(dv(27, 4)),
    ),
  ],
};

// B. Catalogue "alternative": fractions first, then equivalence. The remainder over the divisor
// is a fraction (3 quarters), which becomes hundredths on the D2 hundredths grid (CAPS SP p.52).
const W3B = {
  lessonId: "LESSON-WN-003-B",
  intervention: "INT-WN-003-B",
  strategy: "ST-DIV-FRACTION",
  difficulty: "WN-003",
  pad: "decimal",
  title: B("The remainder is a fraction", "Die res is 'n breuk"),
  representation: B("Number relationships: remainder over divisor as a fraction, then hundredths on a grid.", "Getalverwantskappe: res oor deler as 'n breuk, dan honderdstes op 'n rooster."),
  scenes: [
    { id: "rem", phase: "show", pose: "welcoming", say: B("23 ÷ 4 is 5, remainder 3.", "23 ÷ 4 is 5, res 3."), show: expr(dv(23, 4)), do: next },
    { id: "quarters", phase: "show", pose: "explaining", say: B("The 3 left is still divided by 4: 3 quarters.", "Die 3 wat oorbly word steeds deur 4 gedeel: 3 kwarte."), show: expr(dv(3, 4)), do: next },
    { id: "mixed", phase: "show", pose: "explaining", say: B("So 23 ÷ 4 = 5 and 3 quarters.", "Dus 23 ÷ 4 = 5 en 3 kwarte."), show: mixed(5, 3, 4), do: next },
    { id: "quarter", phase: "show", pose: "pointing", say: B("One quarter of a whole is 25 hundredths.", "Een kwart van 'n hele is 25 honderdstes."), show: grid(25, { light: "hundredths", label: 25 }), do: next },
    { id: "three", phase: "show", pose: "pointing", say: B("3 quarters is 75 hundredths: 0,75.", "3 kwarte is 75 honderdstes: 0,75."), show: grid(75, { count: "tenths", label: 75 }), do: next },
    { id: "decimal", phase: "show", pose: "explaining", say: B("So 5 and 3 quarters is 5,75.", "Dus is 5 en 3 kwarte 5,75."), show: mixed(5, 3, 4, { sum: true }), do: next },
    { id: "not", phase: "show", pose: "explaining", say: B("0,3 is 3 tenths, much less than 3 quarters.", "0,3 is 3 tiendes, baie minder as 3 kwarte."), show: { kind: "grids", a: { h: 30 }, b: { h: 75 } }, do: next },
    {
      id: "shade",
      phase: "together",
      pose: "encouraging",
      say: B("14 ÷ 4 is 3, remainder 2. Shade 2 quarters.", "14 ÷ 4 is 3, res 2. Kleur 2 kwarte in."),
      show: grid(0),
      do: {
        kind: "shade",
        target: 50,
        done: B("2 quarters is 50 hundredths. So 14 ÷ 4 = 3,5.", "2 kwarte is 50 honderdstes. Dus 14 ÷ 4 = 3,5."),
        offer: B("Tap a column, or tap the hand.", "Tik op 'n kolom, of op die hand."),
        shown: B("Watch. I shade one tenth.", "Kyk. Ek kleur een tiende in."),
      },
    },
    {
      id: "equal",
      phase: "together",
      pose: "thinking",
      say: B("17 ÷ 4 is 4, remainder 1. Which is equal?", "17 ÷ 4 is 4, res 1. Watter een is gelyk?"),
      show: expr(dv(17, 4)),
      do: ask(
        value,
        [num("4,1"), num("4,25")],
        B("Yes. 1 quarter is 0,25, so 4,25.", "Ja. 1 kwart is 0,25, dus 4,25."),
        { say: B("1 quarter is 25 hundredths.", "1 kwart is 25 honderdstes."), show: grid(25, { light: "hundredths", label: 25 }), why: grid(25, { count: "tenths", label: 25 }) },
        B("The remainder 1 is 1 quarter: 0,25. So 4,25.", "Die res 1 is 1 kwart: 0,25. Dus 4,25."),
      ),
    },
    {
      id: "try-9",
      phase: "try",
      pose: "thinking",
      say: B("Your turn. Write 9 ÷ 2 as a decimal.", "Jou beurt. Skryf 9 ÷ 2 as 'n desimale breuk."),
      show: expr(dv(9, 2)),
      do: ask(
        value,
        [num("4,5"), num("4,1")],
        B("Right. 1 left over, shared by 2, is a half: 0,5.", "Reg. 1 wat oorbly, gedeel deur 2, is 'n helfte: 0,5."),
        { say: B("9 ÷ 2 is 4, remainder 1.", "9 ÷ 2 is 4, res 1."), show: mixed(4, 1, 2), why: grid(50, { count: "tenths", label: 50 }) },
        B("1 half is 50 hundredths, so 9 ÷ 2 = 4,5.", "1 helfte is 50 honderdstes, dus 9 ÷ 2 = 4,5."),
      ),
    },
    {
      id: "try-26",
      phase: "try",
      pose: "thinking",
      say: B("Which is equal to 26 ÷ 5?", "Watter een is gelyk aan 26 ÷ 5?"),
      show: expr(dv(26, 5)),
      do: ask(
        value,
        [num("5,1"), num("5,2")],
        B("Right. 1 fifth is 20 hundredths: 0,2.", "Reg. 1 vyfde is 20 honderdstes: 0,2."),
        { say: B("26 ÷ 5 is 5, remainder 1.", "26 ÷ 5 is 5, res 1."), show: mixed(5, 1, 5), why: grid(20, { count: "tenths", label: 20 }) },
        B("1 fifth of 100 is 20, so 0,2. So 5,2.", "1 vyfde van 100 is 20, dus 0,2. Dus 5,2."),
      ),
    },
    { id: "finish", phase: "try", pose: "celebrating", say: B("Good. The remainder is a fraction of the divisor.", "Goed. Die res is 'n breuk van die deler."), show: mixed(5, 3, 4, { sum: true }), do: { kind: "finish" } },
  ],
  tasks: [
    type("rem.later.w11", "write", B("Write 11 ÷ 4 as a decimal.", "Skryf 11 ÷ 4 as 'n desimale breuk."), expr(dv(11, 4)), value),
    choose("rem.later.e7", "equal", B("Which number is equal to 7 ÷ 2?", "Watter getal is gelyk aan 7 ÷ 2?"), expr(dv(7, 2)), value, [num("3,1"), num(31), num("3,5")]),
    type("rem.later.t63", "write", B("Write 63 ÷ 10 as a decimal.", "Skryf 63 ÷ 10 as 'n desimale breuk."), expr(dv(63, 10)), value),
    type("rem.later.w37", "write", B("Write 37 ÷ 5 as a decimal.", "Skryf 37 ÷ 5 as 'n desimale breuk."), expr(dv(37, 5)), value),
    type(
      "rem.story.rice",
      "story",
      B("15 kg of rice is packed into 4 equal bags. How much is in each?", "15 kg rys word in 4 gelyke sakke verpak. Hoeveel is in elkeen?"),
      facts({ v: 15, unit: "kg", icon: "bag-handle-outline" }, { v: 4, icon: "albums-outline" }),
      story(dv(15, 4)),
    ),
  ],
};

// G. Catalogue "general" (cause not known yet): multiply back to check every division answer.
const W3G = {
  lessonId: "LESSON-WN-003-G",
  intervention: "INT-WN-003-G",
  strategy: "ST-DIV-CHECK",
  difficulty: "WN-003",
  pad: "decimal",
  title: B("Multiply back to check", "Kontroleer met vermenigvuldiging"),
  representation: B("The inverse operation: multiply the answer by the divisor and compare.", "Die omgekeerde bewerking: vermenigvuldig die antwoord met die deler en vergelyk."),
  scenes: [
    { id: "is-it", phase: "show", pose: "welcoming", say: B("Is 23 ÷ 4 = 5,3? Let's check.", "Is 23 ÷ 4 = 5,3? Kom ons kontroleer."), show: expr(dv(23, 4)), do: next },
    { id: "back", phase: "show", pose: "pointing", say: B("Check by multiplying: 5,3 × 4 = 21,2.", "Kontroleer met vermenigvuldiging: 5,3 × 4 = 21,2."), show: rows([mul("5,3", 4)], { count: "parts" }), do: next },
    { id: "not-23", phase: "show", pose: "explaining", say: B("21,2 is not 23, so 5,3 cannot be right.", "21,2 is nie 23 nie, dus kan 5,3 nie reg wees nie."), show: rows([mul("5,3", 4)], { sum: true }), do: next },
    { id: "left", phase: "show", pose: "explaining", say: B("The 3 left over is 3 rand for 4 people.", "Die 3 wat oorbly is 3 rand vir 4 mense."), show: share(23, 4, "left"), do: next },
    { id: "share-left", phase: "show", pose: "pointing", say: B("Share the R3 too: 75 cents each, so R5,75.", "Deel die R3 ook: 75 sent elk, dus R5,75."), show: share(23, 4, "cents", { count: "parts" }), do: next },
    { id: "try-575", phase: "show", pose: "pointing", say: B("Check: 5,75 × 4 = 23. It works.", "Kontroleer: 5,75 × 4 = 23. Dit klop."), show: rows([mul("5,75", 4)], { count: "parts" }), do: next },
    {
      id: "tap-check",
      phase: "together",
      pose: "pointing",
      say: B("7 ÷ 2: is it 3,1 or 3,5? Tap each line.", "7 ÷ 2: is dit 3,1 of 3,5? Tik op elke lyn."),
      show: rows([mul("3,1", 2), mul("3,5", 2)]),
      do: work(B("Only 3,5 × 2 gives 7. So 7 ÷ 2 = 3,5.", "Net 3,5 × 2 gee 7. Dus 7 ÷ 2 = 3,5."), B("Tap a line, or tap the hand.", "Tik op 'n lyn, of op die hand."), B("Watch. I check one line.", "Kyk. Ek kontroleer een lyn.")),
    },
    {
      id: "which-checks",
      phase: "together",
      pose: "thinking",
      say: B("Which answer checks for 13 ÷ 4?", "Watter antwoord klop met 13 ÷ 4?"),
      show: expr(dv(13, 4)),
      do: ask(
        value,
        [num("3,3"), num("3,25")],
        B("Yes. 3,25 × 4 = 13.", "Ja. 3,25 × 4 = 13."),
        { say: B("Multiply each one by 4.", "Vermenigvuldig elkeen met 4."), show: rows([mul("3,3", 4), mul("3,25", 4)]), why: rows([mul("3,3", 4), mul("3,25", 4)], { count: "parts" }) },
        B("3,25 × 4 = 13, but 3,3 × 4 = 13,2.", "3,25 × 4 = 13, maar 3,3 × 4 = 13,2."),
      ),
    },
    {
      id: "try-29",
      phase: "try",
      pose: "thinking",
      say: B("Your turn. Which answer checks for 29 ÷ 4?", "Jou beurt. Watter antwoord klop met 29 ÷ 4?"),
      show: expr(dv(29, 4)),
      do: ask(
        value,
        [num("7,25"), num("7,1")],
        B("Right. 7,25 × 4 = 29.", "Reg. 7,25 × 4 = 29."),
        { say: B("Multiply each one by 4.", "Vermenigvuldig elkeen met 4."), show: rows([mul("7,25", 4), mul("7,1", 4)]), why: rows([mul("7,25", 4), mul("7,1", 4)], { count: "parts" }) },
        B("7,25 × 4 = 29, but 7,1 × 4 = 28,4.", "7,25 × 4 = 29, maar 7,1 × 4 = 28,4."),
      ),
    },
    {
      id: "try-6",
      phase: "try",
      pose: "thinking",
      say: B("Write 6 ÷ 5 as a decimal.", "Skryf 6 ÷ 5 as 'n desimale breuk."),
      show: expr(dv(6, 5)),
      do: ask(
        value,
        [num("1,1"), num("1,2")],
        B("Right. 1,2 × 5 = 6.", "Reg. 1,2 × 5 = 6."),
        { say: B("Multiply each one by 5.", "Vermenigvuldig elkeen met 5."), show: rows([mul("1,1", 5), mul("1,2", 5)]), why: rows([mul("1,1", 5), mul("1,2", 5)], { count: "parts" }) },
        B("1,2 × 5 = 6, but 1,1 × 5 = 5,5.", "1,2 × 5 = 6, maar 1,1 × 5 = 5,5."),
      ),
    },
    { id: "finish", phase: "try", pose: "celebrating", say: B("Good. Multiply back to check every division.", "Goed. Kontroleer elke deling met vermenigvuldiging."), show: rows([mul("5,75", 4)], { sum: true }), do: { kind: "finish" } },
  ],
  tasks: [
    type("rem.later.w14", "write", B("Write 14 ÷ 8 as a decimal.", "Skryf 14 ÷ 8 as 'n desimale breuk."), expr(dv(14, 8)), value),
    choose("rem.later.e17", "equal", B("Which number is equal to 17 ÷ 2?", "Watter getal is gelyk aan 17 ÷ 2?"), expr(dv(17, 2)), value, [num("8,5"), num("8,1")]),
    type("rem.later.t59", "write", B("Write 59 ÷ 10 as a decimal.", "Skryf 59 ÷ 10 as 'n desimale breuk."), expr(dv(59, 10)), value),
    type("rem.later.w66", "write", B("Write 66 ÷ 8 as a decimal.", "Skryf 66 ÷ 8 as 'n desimale breuk."), expr(dv(66, 8)), value),
    type(
      "rem.story.ribbon",
      "story",
      B("A 42 m ribbon is cut into 8 equal pieces. How long is each?", "'n Lint van 42 m word in 8 gelyke stukke gesny. Hoe lank is elkeen?"),
      facts({ v: 42, unit: "m", icon: "resize-outline" }, { v: 8, icon: "cut-outline" }),
      story(dv(42, 8)),
    ),
  ],
};

const lessons = () => [W4A, W4B, W4G, W1A, W1B, W1G, W3A, W3B, W3G];
module.exports = { REVISION, lessons };
