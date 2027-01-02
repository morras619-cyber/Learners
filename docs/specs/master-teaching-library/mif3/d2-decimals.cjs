// MIF3.3 demonstration D2 (draft, inactive): Grade 6 decimal fractions, "which is bigger,
// 0,25 or 0,5?" Revision d2-child-1, written by Claude (MIF3 lead) for founder review; not
// teacher-reviewed. Afrikaans is AI-checked only.
//
// Curriculum (curriculum-researcher check, 21 December 2026): CAPS IP Mathematics 2011 p252,
// Grade 6, topic 1.3 "Decimal fractions", Term 2: "Place value of digits to at least two decimal
// places"; "Compare and order decimal fractions to at least two decimal places"; "Recognize
// equivalence between common fraction and decimal fraction forms of the same number". 2023/24
// ATP Grade 6 p2, Term 2 weeks 8-9. KABV IF Wiskunde p259: "tiendes en honderdstes". Decimal
// comma throughout. Out of scope: thousandths, rounding, x10 and x100.
//
// Difficulties (r2): DEC-001 "longer is larger" (0,25 > 0,5) and DEC-002 "shorter is larger"
// (0,3 > 0,45). Both carry whole-number rules into decimals (U-WHOLE-NUMBER-RULES).
//
// Three lessons, the same order as D1 ("I show you, we do it together, you try"):
//   A. ST-DEC-01 hundredths grid: the same whole, compare the parts.
//   B. ST-DEC-02 zoom in on the number line: the genuinely different way (position, not area),
//      to scale, with a separate magnified tenth (founder rule for number lines).
//   C. Step back: tenths and hundredths of one whole (CAPS p226-227: "a special focus on tenths
//      and hundredths in Grade 6 ... to lay the basis for decimals"). It is filed under PV-001,
//      the only prerequisite r2 lists for DEC-001 (INT-PV-001-C); whether this is the right step
//      back is a teacher-review judgement (open question 222).
//
// Voice for ages 11-12: short, direct and respectful; no baby talk, no "well done, you worked
// hard". Values are in hundredths (decimal-script.cjs).

const REVISION = "d2-child-2";
const B = (en, af) => ({ en, af });

// Pictures.
const grid = (h, more = {}) => ({ kind: "grid", h, ...more });
const grids = (a, b, more = {}) => ({ kind: "grids", a: { h: a }, b: { h: b }, ...more });
const dline = (marks, more = {}) => ({ kind: "dline", marks, ...more });
const num = (h, p, more = {}) => ({ kind: "dnum", h, ...(p ? { p } : {}), ...more });
const vs = (a, b) => ({ kind: "vs", a: { h: a }, b: { h: b } });
const count = (n) => ({ kind: "number", n });
const next = { kind: "next" };

function ask(question, options, right, help, reveal) {
  return { kind: "ask", question, options, right, help, reveal };
}
const choose = (id, form, say, show, ask_, options) => ({ id, form, say, show, ask: ask_, options });
const type = (id, form, say, show, ask_) => ({ id, form, say, show, ask: ask_, type: true });

// ---------------------------------------------------------------------------------------------
// A. Hundredths grid (ST-DEC-01).
const A = {
  lessonId: "LESSON-DEC-001-A",
  intervention: "INT-DEC-001-A",
  strategy: "ST-DEC-01",
  title: B("Hundredths grid: compare the parts", "Honderdsterooster: vergelyk die dele"),
  scenes: [
    { id: "whole", phase: "show", say: B("This square is one whole.", "Hierdie vierkant is een hele."), show: grid(0), do: next },
    { id: "tenth", phase: "show", say: B("One column is one tenth: 0,1.", "Een kolom is een tiende: 0,1."), show: grid(10, { light: "tenth" }), do: next },
    { id: "hundredth", phase: "show", say: B("One small square is one hundredth: 0,01.", "Een klein blokkie is een honderdste: 0,01."), show: grid(1, { light: "hundredth" }), do: next },
    { id: "half", phase: "show", say: B("0,5 is 5 tenths.", "0,5 is 5 tiendes."), show: grid(50, { count: "tenths", label: 50 }), do: next },
    { id: "quarter", phase: "show", say: B("0,25 is 2 tenths and 5 hundredths.", "0,25 is 2 tiendes en 5 honderdstes."), show: grid(25, { count: "tenths", label: 25 }), do: next },
    { id: "compare", phase: "show", say: B("Same whole. Which covers more?", "Dieselfde hele. Watter een bedek meer?"), show: grids(50, 25), do: next },
    { id: "why", phase: "show", say: B("0,5 is 50 hundredths. 0,25 is only 25 hundredths.", "0,5 is 50 honderdstes. 0,25 is net 25 honderdstes."), show: grids(50, 25, { light: "hundredths" }), do: next },
    { id: "rule", phase: "show", say: B("Compare hundredths, not how many digits.", "Vergelyk honderdstes, nie hoeveel syfers nie."), show: vs(50, 25), do: next },
    {
      id: "shade-4",
      phase: "together",
      say: B("Shade 0,4. Tap the columns.", "Kleur 0,4 in. Tik op die kolomme."),
      show: grid(0),
      do: {
        kind: "shade",
        target: 40,
        done: B("That is 0,4: 4 tenths.", "Dit is 0,4: 4 tiendes."),
        offer: B("Tap a column, or tap the hand.", "Tik op 'n kolom, of op die hand."),
        shown: B("Watch. I shade one tenth.", "Kyk. Ek kleur een tiende in."),
      },
    },
    {
      id: "bigger-4",
      phase: "together",
      say: B("Which is bigger: 0,4 or 0,35?", "Watter een is groter: 0,4 of 0,35?"),
      show: vs(40, 35),
      do: ask(
        { kind: "bigger" },
        [num(35), num(40)],
        B("Yes. 0,4 is 40 hundredths.", "Ja. 0,4 is 40 honderdstes."),
        {
          say: B("Shade both. Compare the parts.", "Kleur albei in. Vergelyk die dele."),
          show: grids(40, 35),
          why: grid(35, { ghost: 40, count: "on", label: 35 }),
        },
        B("0,35 stops at 35 hundredths. 0,4 reaches 40 hundredths.", "0,35 stop by 35 honderdstes. 0,4 kom tot by 40 honderdstes."),
      ),
    },
    {
      id: "hundredths-3",
      phase: "together",
      say: B("How many hundredths is 0,3?", "Hoeveel honderdstes is 0,3?"),
      show: grid(30, { label: 30 }),
      do: ask(
        { kind: "hundredths", h: 30 },
        [count(3), count(30)],
        B("Yes. 3 columns of 10 squares.", "Ja. 3 kolomme van 10 blokkies."),
        {
          say: B("Each column has 10 small squares.", "Elke kolom het 10 klein blokkies."),
          show: grid(10, { light: "hundredth" }),
          why: grid(30, { count: "tens", label: 30 }),
        },
        B("Each tenth is 10 hundredths. 10, 20, 30.", "Elke tiende is 10 honderdstes. 10, 20, 30."),
      ),
    },
    {
      id: "try-6",
      phase: "try",
      say: B("Your turn. Which is bigger?", "Jou beurt. Watter een is groter?"),
      show: vs(60, 65),
      do: ask(
        { kind: "bigger" },
        [num(60), num(65)],
        B("Right. 65 hundredths are more than 60 hundredths.", "Reg. 65 honderdstes is meer as 60 honderdstes."),
        { say: B("Look at both grids.", "Kyk na albei roosters."), show: grids(65, 60), why: grid(60, { ghost: 65, count: "on", label: 60 }) },
        B("0,6 is 60 hundredths, 0,65 is 65 hundredths. So 0,65 is bigger.", "0,6 is 60 honderdstes, 0,65 is 65 honderdstes. Dus is 0,65 groter."),
      ),
    },
    {
      id: "try-7",
      phase: "try",
      say: B("Which grid shows 0,07?", "Watter rooster wys 0,07?"),
      show: num(7),
      do: ask(
        { kind: "which", h: 7 },
        [grid(7), grid(70)],
        B("Right. 7 hundredths: 7 small squares.", "Reg. 7 honderdstes: 7 klein blokkies."),
        { say: B("The 7 is in the hundredths place.", "Die 7 staan in die honderdstesplek."), show: grid(1, { light: "hundredth" }), why: grid(7, { count: "on", label: 7 }) },
        B("0,07 has no tenths, only 7 hundredths.", "0,07 het geen tiendes nie, net 7 honderdstes."),
      ),
    },
    { id: "finish", phase: "try", say: B("Nice work. You compared the parts.", "Mooi werk. Jy het die dele vergelyk."), show: grids(50, 25), do: { kind: "finish" } },
  ],
  // Later questions, another day, on your own. Mixed forms; several typed, so nothing can be
  // guessed, and one right choice proves nothing (founder).
  tasks: [
    choose("dec.later.c3v25", "compare", B("Which is bigger?", "Watter een is groter?"), vs(30, 25), { kind: "bigger" }, [num(25), num(30)]),
    type("dec.later.h38", "hundredths", B("How many hundredths are shaded?", "Hoeveel honderdstes is ingekleur?"), grid(38), { kind: "howMany" }),
    choose("dec.later.c45v3", "compare", B("Which is bigger?", "Watter een is groter?"), vs(30, 45), { kind: "bigger" }, [num(45), num(30)]),
    type("dec.later.w12", "write", B("Write this as a decimal.", "Skryf dit as 'n desimale breuk."), grid(12), { kind: "write" }),
    choose("dec.later.c4v38", "compare", B("Which is bigger?", "Watter een is groter?"), vs(38, 40), { kind: "bigger" }, [num(38), num(40)]),
    choose("dec.transfer.kg4", "transfer", B("Which bag is heavier?", "Watter sak is swaarder?"), { kind: "vs", a: { h: 40, p: 1, unit: "kg" }, b: { h: 35, unit: "kg" } }, { kind: "bigger" }, [num(35, 2, { unit: "kg" }), num(40, 1, { unit: "kg" })]),
  ],
};

// ---------------------------------------------------------------------------------------------
// B. Zoom in on the number line (ST-DEC-02): position instead of area. To scale; the hundredths
// are shown in a separate magnified tenth, joined to the main line (founder rule).
const Bl = {
  lessonId: "LESSON-DEC-001-B",
  intervention: "INT-DEC-001-B",
  strategy: "ST-DEC-02",
  title: B("Zoom in on the number line", "Zoem in op die getallelyn"),
  scenes: [
    { id: "line", phase: "show", say: B("This line goes from 0 to 1.", "Hierdie lyn gaan van 0 tot 1."), show: dline([]), do: next },
    { id: "tenths", phase: "show", say: B("Ten equal steps: tenths.", "Tien gelyke stappe: tiendes."), show: dline([100], { count: "tenths" }), do: next },
    { id: "three", phase: "show", say: B("0,3 is 3 tenths from 0.", "0,3 is 3 tiendes van 0 af."), show: dline([30], { count: "tenths" }), do: next },
    { id: "zoom", phase: "show", say: B("Zoom in between 0,4 and 0,5.", "Zoem in tussen 0,4 en 0,5."), show: dline([], { zoom: 4, anim: "zoom" }), do: next },
    { id: "hundredths", phase: "show", say: B("Ten tiny steps: hundredths. 0,45 is here.", "Tien klein stappies: honderdstes. 0,45 is hier."), show: dline([45], { zoom: 4, count: "on" }), do: next },
    { id: "compare", phase: "show", say: B("0,45 is further from 0 than 0,3.", "0,45 is verder van 0 af as 0,3."), show: dline([30, 45], { zoom: 4 }), do: next },
    { id: "rule", phase: "show", say: B("The further right, the bigger.", "Hoe verder regs, hoe groter."), show: vs(45, 30), do: next },
    {
      id: "place-63",
      phase: "together",
      say: B("Tap the magnified line at 0,63.", "Tik op die vergrote lyn by 0,63."),
      show: dline([], { zoom: 6 }),
      do: {
        kind: "place",
        target: 63,
        done: B("That is 0,63: 6 tenths, 3 hundredths.", "Dit is 0,63: 6 tiendes, 3 honderdstes."),
        offer: B("Tap the line, or tap the hand.", "Tik op die lyn, of op die hand."),
        shown: B("Watch. I move one hundredth.", "Kyk. Ek skuif een honderdste."),
      },
    },
    {
      id: "predict",
      phase: "together",
      say: B("Which is further from 0: 0,25 or 0,5?", "Watter een is verder van 0 af: 0,25 of 0,5?"),
      show: dline([]),
      do: ask(
        { kind: "bigger" },
        [num(25), num(50)],
        B("Yes. 0,5 is halfway along.", "Ja. 0,5 is halfpad."),
        { say: B("Count the tenths to 0,5.", "Tel die tiendes tot by 0,5."), show: dline([50], { count: "tenths" }), why: dline([25, 50], { zoom: 2, count: "on" }) },
        B("0,25 is between 0,2 and 0,3. That is before 0,5.", "0,25 is tussen 0,2 en 0,3. Dit kom voor 0,5."),
      ),
    },
    {
      id: "where-72",
      phase: "together",
      say: B("Which line shows 0,72?", "Watter lyn wys 0,72?"),
      show: num(72),
      do: ask(
        { kind: "which", h: 72 },
        [dline([27], { zoom: 2 }), dline([72], { zoom: 7 })],
        B("Yes. 7 tenths, then 2 hundredths.", "Ja. 7 tiendes, dan 2 honderdstes."),
        { say: B("First find 7 tenths.", "Soek eers 7 tiendes."), show: dline([70], { count: "tenths" }), why: dline([72], { zoom: 7, count: "on" }) },
        B("The 7 means 7 tenths. Zoom in between 0,7 and 0,8.", "Die 7 beteken 7 tiendes. Zoem in tussen 0,7 en 0,8."),
      ),
    },
    {
      id: "try-8",
      phase: "try",
      say: B("Your turn. Which is bigger?", "Jou beurt. Watter een is groter?"),
      show: vs(80, 84),
      do: ask(
        { kind: "bigger" },
        [num(84), num(80)],
        B("Right. 0,84 is further along the line.", "Reg. 0,84 is verder langs die lyn."),
        { say: B("Find both on the line.", "Soek albei op die lyn."), show: dline([80, 84], { zoom: 8 }), why: dline([80, 84], { zoom: 8, count: "on" }) },
        B("0,84 is 4 hundredths past 0,8.", "0,84 is 4 honderdstes verby 0,8."),
      ),
    },
    {
      id: "try-5",
      phase: "try",
      say: B("Which line shows 0,05?", "Watter lyn wys 0,05?"),
      show: num(5),
      do: ask(
        { kind: "which", h: 5 },
        [dline([5], { zoom: 0 }), dline([50], { zoom: 5 })],
        B("Right. Before the first tenth.", "Reg. Voor die eerste tiende."),
        { say: B("0,05 has no tenths.", "0,05 het geen tiendes nie."), show: dline([], { zoom: 0 }), why: dline([5], { zoom: 0, count: "on" }) },
        B("0,05 is 5 hundredths, so it is between 0 and 0,1.", "0,05 is 5 honderdstes, dus lê dit tussen 0 en 0,1."),
      ),
    },
    { id: "finish", phase: "try", say: B("Good thinking. Position on the line shows the size.", "Goed gedink. Die posisie op die lyn wys die grootte."), show: dline([30, 45], { zoom: 4 }), do: { kind: "finish" } },
  ],
  tasks: [
    choose("dec.later.c6v59", "compare", B("Which is bigger?", "Watter een is groter?"), vs(59, 60), { kind: "bigger" }, [num(59), num(60)]),
    type("dec.later.w64", "write", B("Write the number at the dot.", "Skryf die getal by die kolletjie."), dline([64], { zoom: 6 }), { kind: "write" }),
    choose("dec.later.c72v7", "compare", B("Which is bigger?", "Watter een is groter?"), vs(70, 72), { kind: "bigger" }, [num(72), num(70)]),
    type("dec.later.h7", "hundredths", B("How many hundredths is 0,7?", "Hoeveel honderdstes is 0,7?"), num(70), { kind: "hundredths", h: 70 }),
    choose("dec.transfer.m9", "transfer", B("Which rope is longer?", "Watter tou is langer?"), { kind: "vs", a: { h: 90, p: 1, unit: "m" }, b: { h: 85, unit: "m" } }, { kind: "bigger" }, [num(85, 2, { unit: "m" }), num(90, 1, { unit: "m" })]),
  ],
};

// ---------------------------------------------------------------------------------------------
// C. Step back: tenths and hundredths of one whole (filed under PV-001; teacher to confirm).
const C = {
  lessonId: "LESSON-PV-001-C",
  intervention: "INT-PV-001-C",
  strategy: "ST-DEC-01",
  title: B("Tenths and hundredths of one whole", "Tiendes en honderdstes van een hele"),
  scenes: [
    { id: "whole", phase: "show", say: B("Here is one whole.", "Hier is een hele."), show: grid(100), do: next },
    { id: "cut-10", phase: "show", say: B("We split it into 10 equal parts.", "Ons verdeel dit in 10 gelyke dele."), show: grid(0, { light: "tenths" }), do: next },
    { id: "a-tenth", phase: "show", say: B("Each part is one tenth.", "Elke deel is een tiende."), show: grid(10, { light: "tenth", label: 10 }), do: next },
    { id: "cut-100", phase: "show", say: B("Now we split each tenth into 10.", "Nou verdeel ons elke tiende in 10."), show: grid(10, { light: "hundredths" }), do: next },
    { id: "a-hundredth", phase: "show", say: B("Each tiny part is one hundredth.", "Elke klein deeltjie is een honderdste."), show: grid(1, { light: "hundredth", label: 1 }), do: next },
    { id: "three", phase: "show", say: B("Count 3 tenths.", "Tel 3 tiendes."), show: grid(30, { count: "tenths", label: 30 }), do: next },
    { id: "thirty", phase: "show", say: B("3 tenths cover 30 hundredths.", "3 tiendes bedek 30 honderdstes."), show: grid(30, { count: "tens", label: 30 }), do: next },
    { id: "fraction", phase: "show", say: B("3/10 and 30/100 are both 0,3.", "3/10 en 30/100 is albei 0,3."), show: grid(30, { label: 30 }), do: next },
    {
      id: "shade-6",
      phase: "together",
      say: B("Shade 6 tenths. Tap the columns.", "Kleur 6 tiendes in. Tik op die kolomme."),
      show: grid(0),
      do: {
        kind: "shade",
        target: 60,
        done: B("6 tenths: that is 60 hundredths.", "6 tiendes: dit is 60 honderdstes."),
        offer: B("Tap a column, or tap the hand.", "Tik op 'n kolom, of op die hand."),
        shown: B("Watch. I shade one tenth.", "Kyk. Ek kleur een tiende in."),
      },
    },
    {
      id: "how-many-6",
      phase: "together",
      say: B("How many hundredths in 6 tenths?", "Hoeveel honderdstes in 6 tiendes?"),
      show: grid(60),
      do: ask(
        { kind: "hundredths", h: 60 },
        [count(6), count(60)],
        B("Yes. 6 columns of 10.", "Ja. 6 kolomme van 10."),
        { say: B("Count one column.", "Tel een kolom."), show: grid(10, { light: "hundredths" }), why: grid(60, { count: "tens" }) },
        B("Each tenth has 10 hundredths: 10, 20, ... 60.", "Elke tiende het 10 honderdstes: 10, 20, ... 60."),
      ),
    },
    {
      id: "try-2",
      phase: "try",
      say: B("Your turn. How many hundredths in 2 tenths?", "Jou beurt. Hoeveel honderdstes in 2 tiendes?"),
      show: grid(20),
      do: ask(
        { kind: "hundredths", h: 20 },
        [count(20), count(2)],
        B("Right. 20 hundredths.", "Reg. 20 honderdstes."),
        { say: B("Each column has 10.", "Elke kolom het 10."), show: grid(10, { light: "hundredths" }), why: grid(20, { count: "tens" }) },
        B("2 columns of 10 small squares make 20.", "2 kolomme van 10 klein blokkies maak 20."),
      ),
    },
    {
      id: "try-9",
      phase: "try",
      say: B("Which grid shows 9 hundredths?", "Watter rooster wys 9 honderdstes?"),
      show: grid(0),
      do: ask(
        { kind: "which", h: 9 },
        [grid(90), grid(9)],
        B("Right. 9 small squares.", "Reg. 9 klein blokkies."),
        { say: B("A hundredth is one small square.", "'n Honderdste is een klein blokkie."), show: grid(1, { light: "hundredth" }), why: grid(9, { count: "on" }) },
        B("9 hundredths is 9 small squares, not 9 columns.", "9 honderdstes is 9 klein blokkies, nie 9 kolomme nie."),
      ),
    },
    { id: "finish", phase: "try", say: B("Good. You worked with tenths and hundredths.", "Goed. Jy het met tiendes en honderdstes gewerk."), show: grid(30), do: { kind: "finish" } },
  ],
  tasks: [
    type("tenth.later.t5", "tenths", B("How many hundredths is 0,5?", "Hoeveel honderdstes is 0,5?"), num(50), { kind: "hundredths", h: 50 }),
    type("tenth.later.h14", "hundredths", B("How many hundredths are shaded?", "Hoeveel honderdstes is ingekleur?"), grid(14), { kind: "howMany" }),
    choose("tenth.later.h7", "hundredths", B("Which number matches the grid?", "Watter getal pas by die rooster?"), grid(7), { kind: "which", h: 7 }, [num(70), num(7)]),
    type("tenth.transfer.r8", "transfer", B("How many cents is R0,80?", "Hoeveel sent is R0,80?"), num(80, 2, { unit: "R" }), { kind: "howMany" }),
  ],
};

const lessons = () => [A, Bl, C];
module.exports = { REVISION, lessons };
