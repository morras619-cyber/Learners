/**
 * The Homework Helper's words for more kinds of question (LE6.03, LE6.12, LE6.18, LE6.20): the
 * word sum in parts, rounding, units, shapes and so on. The child picks and types numbers; none of
 * these words is ever typed by a child. DRAFT: a teacher checks the methods and a first-language
 * Afrikaans reader the Afrikaans (open question 422).
 */
import type { Family } from "@/homework/families";
import type { Find, Shape, Story, TimePair } from "@/homework/kinds";

type S = string;

const en = {
  // Choosing instead of typing
  pickTitle: "Or pick what your question looks like",
  back: "Type a sum instead",
  storyTitle: "What happens in your word sum?",
  know: "What do we know?",
  mustFind: "What must we find?",
  choose: "Choose",
  look: "Look at my question",
  isThis: "Is this your question?",
  which: "Which sum will you do?",
  minus: "Minus sign",
  form: {
    story: "A word sum",
    round: "Round a number off",
    "round-decimal": "Round a decimal off",
    compare: "Which is bigger?",
    simplify: "Simplest form of a fraction",
    units: "Change units",
    time: "Units of time",
    perimeter: "Perimeter",
    area: "Area",
    volume: "Volume of a box",
    hcf: "Highest common factor (HCF)",
    lcm: "Lowest common multiple (LCM)",
  },
  field: {
    number: "The number",
    nearest: "To the nearest",
    places: "How many decimal places?",
    first: "First number",
    second: "Second number",
    fraction: "The fraction, like 6/8",
    change: "Change from and to",
    side: "One side",
    length: "Length",
    breadth: "Breadth",
    base: "Base",
    height: "Height",
    side1: "Side 1",
    side2: "Side 2",
    side3: "Side 3",
  },
  shape: { square: "Square", rectangle: "Rectangle", triangle: "Triangle" } satisfies Record<
    Shape,
    S
  >,
  box: "Box",
  perimeterAsk: "How far is it all the way around?",
  areaAsk: "What is the area?",
  volumeAsk: "What is the volume?",

  // Word sums: the child picks what happens, fills in what we know, and says what must be found
  story: {
    join: { name: "Things are put together", a: "The first amount", b: "The amount that is added" },
    take: { name: "Some go away", a: "How many at the start", b: "How many go away" },
    more: { name: "Two amounts are compared", a: "The bigger amount", b: "The smaller amount" },
    groups: { name: "Equal groups", a: "How many groups", b: "How many in each group" },
    share: { name: "Shared equally", a: "How many things", b: "How many get a share" },
    pack: { name: "Put into groups", a: "How many things", b: "How many in each group" },
  } satisfies Record<Story, { name: S; a: S; b: S }>,
  find: {
    altogether: "How many altogether?",
    left: "How many are left?",
    more: "How many more?",
    each: "How many for each one?",
    groups: "How many groups?",
  } satisfies Record<Find, S>,
  storyMore: (who: S, a: S, other: S, b: S, things: S) =>
    `${who} has ${a} ${things}. ${other} has ${b} ${things}. How many more ${things} does ${who} have than ${other}?`,
  storyPack: (n: S, things: S, d: S) =>
    `${n} ${things} are packed into bags, ${d} in each bag. How many full bags are there?`,
  anyLeft: "Are there any left over?",
  weKnow: (a: S, b: S) => `What do we know? ${a}. ${b}.`,
  weFind: (find: S) => `What must we find? ${find}`,
  happensMore: "We want to know the difference, so we subtract.",
  happensPack: "We make equal groups, so we divide.",
  storyThink:
    "Read your word sum again. Do you put together, take away, make equal groups or share?",

  // Steps the app's own worked examples do not have words for yet
  thenDo: "Then do this part:",
  leftToRight: "Signs that are equally strong: work from left to right.",
  /** 20 × 5: "2 tens × 5". `zeros`: 1 for tens, 2 for hundreds, 3 for thousands. */
  roundTimes: (n: S, digit: number, zeros: number, by: S) => {
    const many = ["tens", "hundreds", "thousands"][zeros - 1];
    const mine = `${digit} ${digit === 1 ? many.slice(0, -1) : many}`;
    return `${n} is ${mine}. How many ${many} is ${mine} × ${by}?`;
  },
  bothRound: (part: S) => `Start with ${part}. Then put back the zeros you left out.`,
  startWith: (part: S) => `Start with this part: ${part}`,
  samePlaces: "Write both with the same number of decimal places. Then compare.",
  compareIdea: "Make the parts the same size first. Then compare.",
  undo: (op: "−" | "×" | "÷") =>
    ({
      "−": "Something is taken away. Which operation puts it back?",
      "×": "It is multiplied. Which operation is the opposite?",
      "÷": "It is divided. Which operation is the opposite?",
    })[op],
  undoTaken: "Something was taken away. How far is it from the answer back to the number you had?",
  undoShared: "How many times does the answer fit into the number you had?",
  whatTimes: (from: S, to: S) =>
    `How do you get from ${from} to ${to}? Do the same above and below.`,
  bothDivide: "Which number divides into the top and into the bottom?",
  timesItself: (base: S, exp: S) =>
    `Write the number ${base} down, ${exp} times, with × in between.`,
  between: (unit: S, n: S) =>
    `Count in ${unit}s. Between which two of those numbers is ${n}? Which one is nearer?`,
  listBoth: (hcf: boolean, a: S, b: S) =>
    hcf
      ? `Write down the factors of ${a} and of ${b}. Which are in both lists?`
      : `Write down the multiples of ${a} and of ${b}. Which are in both lists?`,
  toSmall: "The new unit is smaller, so you need more of them.",
  toBig: "The new unit is bigger, so you need fewer of them.",
  oneTime: {
    "week-day": "week",
    "min-s": "minute",
    "h-min": "hour",
    "day-h": "day",
    "year-month": "year",
  } satisfies Record<TimePair, S>,
  oneIs: (one: S, many: S) => `1 ${one} = ${many}`,
  sidesSquare: "A square has 4 equal sides.",
  sidesRectangle: "A rectangle has 2 lengths and 2 breadths.",

  // Teaching the app already has, and the same kind a second time in one visit (LE6.12, LE6.18)
  lesson: "Learn it step by step",
  repeat: "You keep trying, and that is how we learn. Want to practise more like this?",

  /** The kinds of question, for a grown-up's list (one line for kinds that belong together). */
  about: {
    add: "Adding",
    subtract: "Subtracting",
    multiply: "Multiplying",
    divide: "Dividing",
    "divide-remainder": "Dividing with something left over",
    "fraction-add-same": "Adding fractions with the same bottom number",
    "fraction-subtract-same": "Subtracting fractions with the same bottom number",
    "fraction-related": "Adding and subtracting fractions with different bottom numbers",
    "fraction-any": "Adding and subtracting fractions with different bottom numbers",
    "fraction-multiply": "Multiplying fractions",
    "fraction-of": "A fraction of an amount",
    "percent-of": "A percentage of an amount",
    "decimal-add": "Adding and subtracting decimals",
    "decimal-multiply": "Multiplying decimals",
    "decimal-times-ten": "Multiplying decimals by 10 and 100",
    "decimal-times-decimal": "Multiplying decimals",
    "decimal-divide":
      "Dividing decimals by 1 to 9 when it comes out evenly, and by 10, 100 and 1 000",
    steps: "Sums with two or three steps, with or without brackets",
    "missing-add": "Finding the missing number in an adding or subtracting sum",
    "missing-take": "Finding the missing number in an adding or subtracting sum",
    "missing-times": "Finding the missing number in a multiplying sum",
    "missing-divide": "Finding the missing number in a dividing sum",
    equivalent: "Equivalent fractions",
    "compare-whole": "Comparing numbers with <, > and =",
    "compare-fractions": "Comparing fractions",
    "compare-decimals": "Comparing decimals",
    "square-cube": "Squares, cubes and their roots",
    power: "Powers",
    root: "Squares, cubes and their roots",
    integer: "Adding and subtracting with numbers below 0",
    round: "Rounding off",
    "round-decimal": "Rounding off decimals",
    simplify: "The simplest form of a fraction",
    units: "Changing units of length, mass and capacity, in whole numbers",
    "units-decimal": "Changing units of length, mass and capacity, with decimals",
    "time-weeks": "Changing weeks into days",
    "time-units": "Changing units of time into smaller ones, like hours into minutes",
    perimeter: "Perimeter of squares, rectangles and triangles",
    area: "Area of squares and rectangles",
    "area-triangle": "Area of triangles",
    volume: "Volume of a box",
    "hcf-lcm": "Highest common factor and lowest common multiple",
    "story-join": "Simple word sums with one step",
    "story-take": "Simple word sums with one step",
    "story-more": "Simple word sums with one step",
    "story-groups": "Simple word sums with one step",
    "story-share": "Simple word sums with one step",
    "story-pack": "Simple word sums with one step",
  } satisfies Record<Family, S>,
};
export type HomeworkKindWords = typeof en;

const af: HomeworkKindWords = {
  pickTitle: "Of kies hoe jou vraag lyk",
  back: "Tik eerder ’n som in",
  storyTitle: "Wat gebeur in jou woordsom?",
  know: "Wat weet ons?",
  mustFind: "Wat moet ons uitvind?",
  choose: "Kies",
  look: "Kyk na my vraag",
  isThis: "Is dit jou vraag?",
  which: "Watter som gaan jy doen?",
  minus: "Minusteken",
  form: {
    story: "’n Woordsom",
    round: "Rond ’n getal af",
    "round-decimal": "Rond ’n desimaal af",
    compare: "Watter een is groter?",
    simplify: "Eenvoudigste vorm van ’n breuk",
    units: "Skakel eenhede om",
    time: "Eenhede van tyd",
    perimeter: "Omtrek",
    area: "Oppervlakte",
    volume: "Volume van ’n boks",
    hcf: "Grootste gemene deler (GGD)",
    lcm: "Kleinste gemene veelvoud (KGV)",
  },
  field: {
    number: "Die getal",
    nearest: "Tot die naaste",
    places: "Hoeveel desimale plekke?",
    first: "Eerste getal",
    second: "Tweede getal",
    fraction: "Die breuk, soos 6/8",
    change: "Van watter eenheid na watter eenheid?",
    side: "Een sy",
    length: "Lengte",
    breadth: "Breedte",
    base: "Basis",
    height: "Hoogte",
    side1: "Sy 1",
    side2: "Sy 2",
    side3: "Sy 3",
  },
  shape: { square: "Vierkant", rectangle: "Reghoek", triangle: "Driehoek" },
  box: "Boks",
  perimeterAsk: "Hoe ver is dit heeltemal rondom?",
  areaAsk: "Wat is die oppervlakte?",
  volumeAsk: "Wat is die volume?",

  story: {
    join: { name: "Dinge word bymekaargesit", a: "Die eerste hoeveelheid", b: "Wat bykom" },
    take: { name: "Party gaan weg", a: "Hoeveel aan die begin", b: "Hoeveel weggaan" },
    more: {
      name: "Twee hoeveelhede word vergelyk",
      a: "Die groter hoeveelheid",
      b: "Die kleiner hoeveelheid",
    },
    groups: { name: "Gelyke groepe", a: "Hoeveel groepe", b: "Hoeveel in elke groep" },
    share: { name: "Gelykop gedeel", a: "Hoeveel dinge", b: "Tussen hoeveel word dit gedeel" },
    pack: { name: "In groepe gesit", a: "Hoeveel dinge", b: "Hoeveel in elke groep" },
  },
  find: {
    altogether: "Hoeveel altesaam?",
    left: "Hoeveel bly oor?",
    more: "Hoeveel meer?",
    each: "Hoeveel vir elkeen?",
    groups: "Hoeveel groepe?",
  },
  storyMore: (who, a, other, b, things) =>
    `${who} het ${a} ${things}. ${other} het ${b} ${things}. Hoeveel meer ${things} het ${who} as ${other}?`,
  storyPack: (n, things, d) =>
    `${n} ${things} word in sakkies gepak, ${d} in elke sakkie. Hoeveel vol sakkies is daar?`,
  anyLeft: "Bly daar iets oor?",
  weKnow: (a, b) => `Wat weet ons? ${a}. ${b}.`,
  weFind: (find) => `Wat moet ons uitvind? ${find}`,
  happensMore: "Ons wil die verskil weet, dus trek ons af.",
  happensPack: "Ons maak gelyke groepe, dus deel ons.",
  storyThink:
    "Lees weer jou woordsom. Sit jy bymekaar, neem jy weg, maak jy gelyke groepe of deel jy uit?",

  thenDo: "Doen dan hierdie deel:",
  leftToRight: "Tekens wat ewe sterk is: werk van links na regs.",
  roundTimes: (n, digit, zeros, by) => {
    const many = ["tiene", "honderde", "duisende"][zeros - 1];
    const one = ["tien", "honderd", "duisend"][zeros - 1];
    const mine = `${digit} ${digit === 1 ? one : many}`;
    return `${n} is ${mine}. Hoeveel ${many} is ${mine} × ${by}?`;
  },
  bothRound: (part) => `Begin met ${part}. Sit dan die nulle terug wat jy uitgelaat het.`,
  startWith: (part) => `Begin met hierdie deel: ${part}`,
  samePlaces: "Skryf altwee met ewe veel desimale plekke. Vergelyk dan.",
  compareIdea: "Maak eers die dele ewe groot. Vergelyk dan.",
  undo: (op) =>
    ({
      "−": "Iets word weggeneem. Watter bewerking sit dit terug?",
      "×": "Dit word vermenigvuldig. Watter bewerking is die teenoorgestelde?",
      "÷": "Dit word gedeel. Watter bewerking is die teenoorgestelde?",
    })[op],
  undoTaken:
    "Iets is weggeneem. Hoe ver is dit van die antwoord terug na die getal wat jy gehad het?",
  undoShared: "Hoeveel keer pas die antwoord in die getal wat jy gehad het?",
  whatTimes: (from, to) => `Hoe kom jy van ${from} by ${to}? Doen dieselfde bo en onder.`,
  bothDivide: "Watter getal deel in die boonste én in die onderste getal in?",
  timesItself: (base, exp) => `Skryf die getal ${base} neer, ${exp} keer, met × tussenin.`,
  between: (unit, n) =>
    `Tel in ${unit}’e. Tussen watter twee van daardie getalle is ${n}? Watter een is nader?`,
  listBoth: (hcf, a, b) =>
    hcf
      ? `Skryf die faktore van ${a} en van ${b} neer. Watter is in altwee lyste?`
      : `Skryf die veelvoude van ${a} en van ${b} neer. Watter is in altwee lyste?`,
  toSmall: "Die nuwe eenheid is kleiner, dus het jy meer daarvan nodig.",
  toBig: "Die nuwe eenheid is groter, dus het jy minder daarvan nodig.",
  oneTime: {
    "week-day": "week",
    "min-s": "minuut",
    "h-min": "uur",
    "day-h": "dag",
    "year-month": "jaar",
  },
  oneIs: (one, many) => `1 ${one} = ${many}`,
  sidesSquare: "’n Vierkant het 4 gelyke sye.",
  sidesRectangle: "’n Reghoek het 2 lengtes en 2 breedtes.",

  lesson: "Leer dit stap vir stap",
  repeat: "Jy hou aan probeer, en dis hoe ons leer. Wil jy nog sulkes oefen?",

  about: {
    add: "Optel",
    subtract: "Aftrek",
    multiply: "Vermenigvuldig",
    divide: "Deel",
    "divide-remainder": "Deel waar iets oorbly",
    "fraction-add-same": "Breuke met dieselfde noemer optel",
    "fraction-subtract-same": "Breuke met dieselfde noemer aftrek",
    "fraction-related": "Breuke met verskillende noemers optel en aftrek",
    "fraction-any": "Breuke met verskillende noemers optel en aftrek",
    "fraction-multiply": "Breuke vermenigvuldig",
    "fraction-of": "’n Breuk van ’n hoeveelheid",
    "percent-of": "’n Persentasie van ’n hoeveelheid",
    "decimal-add": "Desimale optel en aftrek",
    "decimal-multiply": "Desimale vermenigvuldig",
    "decimal-times-ten": "Desimale met 10 en 100 vermenigvuldig",
    "decimal-times-decimal": "Desimale vermenigvuldig",
    "decimal-divide": "Desimale deur 1 tot 9 deel as dit presies uitwerk, en deur 10, 100 en 1 000",
    steps: "Somme met twee of drie stappe, met of sonder hakies",
    "missing-add": "Die ontbrekende getal in ’n optel- of aftreksom kry",
    "missing-take": "Die ontbrekende getal in ’n optel- of aftreksom kry",
    "missing-times": "Die ontbrekende getal in ’n vermenigvuldigsom kry",
    "missing-divide": "Die ontbrekende getal in ’n deelsom kry",
    equivalent: "Ekwivalente breuke",
    "compare-whole": "Getalle vergelyk met <, > en =",
    "compare-fractions": "Breuke vergelyk",
    "compare-decimals": "Desimale vergelyk",
    "square-cube": "Kwadrate, derdemagte en hul wortels",
    power: "Magte",
    root: "Kwadrate, derdemagte en hul wortels",
    integer: "Optel en aftrek met getalle onder 0",
    round: "Afrond",
    "round-decimal": "Desimale afrond",
    simplify: "Die eenvoudigste vorm van ’n breuk",
    units: "Eenhede van lengte, massa en kapasiteit in heelgetalle omskakel",
    "units-decimal": "Eenhede van lengte, massa en kapasiteit met desimale omskakel",
    "time-weeks": "Weke na dae omskakel",
    "time-units": "Eenhede van tyd na kleiner eenhede omskakel, soos ure na minute",
    perimeter: "Omtrek van vierkante, reghoeke en driehoeke",
    area: "Oppervlakte van vierkante en reghoeke",
    "area-triangle": "Oppervlakte van driehoeke",
    volume: "Volume van ’n boks",
    "hcf-lcm": "Grootste gemene deler en kleinste gemene veelvoud",
    "story-join": "Eenvoudige woordsomme met één stap",
    "story-take": "Eenvoudige woordsomme met één stap",
    "story-more": "Eenvoudige woordsomme met één stap",
    "story-groups": "Eenvoudige woordsomme met één stap",
    "story-share": "Eenvoudige woordsomme met één stap",
    "story-pack": "Eenvoudige woordsomme met één stap",
  },
};
export const homeworkKindsFor = (language: unknown): HomeworkKindWords =>
  language === "af" ? af : en;
