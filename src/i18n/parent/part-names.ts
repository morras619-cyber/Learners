/**
 * What a kind of question is called for a parent ("Subtracting"), in English and Afrikaans, for the
 * parts of a topic (src/evidence/parts.ts). It names only what the questions ask; it never explains
 * why something goes wrong. Every kind of question needs a name in both languages (part-names.test).
 *
 * DRAFT wording: a teacher and a first-language Afrikaans reviewer still read it.
 */
import type { ParentLanguage } from "@/learning/engine/parent-words";
import type { TemplateKey } from "@/practice/templates";

const NAMES: Record<TemplateKey, readonly [en: string, af: string]> = {
  "count-on": ["Counting on and back", "Aan- en terugtel"],
  "compare-numbers": ["Which number is bigger", "Watter getal is groter"],
  "odd-even": ["Odd and even numbers", "Onewe en ewe getalle"],
  "place-value": ["Place value", "Plekwaarde"],
  "round-off": ["Rounding off", "Afronding"],
  "missing-addend": ["Missing number in a plus sum", "Ontbrekende getal in 'n plussom"],
  "add-zero": ["Adding 0", "0 bytel"],
  add: ["Adding", "Optel"],
  subtract: ["Subtracting", "Aftrek"],
  multiply: ["Multiplying", "Vermenigvuldig"],
  "multiple-of": ["Multiples", "Veelvoude"],
  "factor-of": ["Factors", "Faktore"],
  divide: ["Dividing", "Deel"],
  "add-fractions": ["Adding fractions", "Breuke optel"],
  "count-objects": ["Counting objects", "Voorwerpe tel"],
  "number-neighbours": ["Numbers just before and after", "Getalle net voor en ná"],
  "order-numbers": ["Putting numbers in order", "Getalle in volgorde rangskik"],
  "compare-symbol": ["Comparing with <, > and =", "Vergelyk met <, > en ="],
  "number-names": ["Number names", "Getalname"],
  "expand-number": ["Breaking up numbers", "Getalle opbreek"],
  ordinal: ["First, second, third", "Eerste, tweede, derde"],
  "add-subtract-within": ["Adding and subtracting, mixed", "Optel en aftrek deurmekaar"],
  "times-table": ["Times tables", "Tafels"],
  "divide-remainder": ["Dividing with a remainder", "Deel met 'n res"],
  "word-problem": ["Story sums", "Woordsomme"],
  "missing-number": ["Finding the missing number", "Die ontbrekende getal vind"],
  "number-properties": [
    "Different ways to the same answer",
    "Verskillende maniere, dieselfde antwoord",
  ],
  "order-of-operations": ["Order of operations", "Volgorde van bewerkings"],
  "prime-composite": ["Prime and composite numbers", "Priemgetalle en saamgestelde getalle"],
  "prime-factors": ["Prime factors", "Priemfaktore"],
  "lcm-hcf": [
    "Lowest common multiple, highest common factor",
    "Kleinste gemene veelvoud, grootste gemene faktor",
  ],
  "number-pattern": ["Number patterns", "Getalpatrone"],
  "flow-diagram": ["Flow diagrams", "Vloeidiagramme"],
  "table-rule": ["Tables with a rule", "Tabelle met 'n reël"],
  "geometric-pattern": ["Patterns with pictures", "Patrone met prente"],
  "name-fraction": ["Naming fractions", "Breuke benoem"],
  "compare-fractions": ["Comparing fractions", "Breuke vergelyk"],
  "equivalent-fraction": ["Equal fractions", "Ekwivalente breuke"],
  "simplify-fraction": ["Simplifying fractions", "Breuke vereenvoudig"],
  "add-subtract-fractions": ["Adding and subtracting fractions", "Breuke optel en aftrek"],
  "share-equally": ["Sharing equally", "Gelyk verdeel"],
  "fraction-of": ["A fraction of an amount", "'n Breuk van 'n hoeveelheid"],
  "multiply-fractions": ["Multiplying fractions", "Breuke vermenigvuldig"],
  "percent-of": ["Percentages of an amount", "Persentasies van 'n bedrag"],
  "fraction-decimal-percent": [
    "Fractions, decimals and percentages",
    "Breuke, desimale en persentasies",
  ],
  "decimal-compare": ["Comparing decimals", "Desimale vergelyk"],
  "decimal-place-value": ["Place value in decimals", "Plekwaarde in desimale"],
  "decimal-calc": ["Calculating with decimals", "Bewerkings met desimale"],
  integers: ["Numbers below zero", "Getalle onder nul"],
  "squares-cubes": ["Squares, cubes and roots", "Vierkante, derdemagte en wortels"],
  exponents: ["Powers", "Magte"],
  "scientific-notation": ["Scientific notation", "Wetenskaplike notasie"],
  "ratio-rate": ["Ratio and rate", "Verhouding en koers"],
  "simple-interest": ["Simple interest", "Enkelvoudige rente"],
  "solve-equation": ["Solving equations", "Vergelykings oplos"],
  substitute: ["Putting a value in for x", "'n Waarde vir x invul"],
  "powers-mixed": ["Calculations with powers and roots", "Bewerkings met magte en wortels"],
  "read-clock": ["Reading a clock", "'n Horlosie lees"],
  "time-24h": ["12-hour and 24-hour time", "12-uur- en 24-uurtyd"],
  "time-interval": ["How long from one time to another", "Hoe lank van een tyd tot 'n ander"],
  "time-units": ["Changing units of time", "Tydeenhede omskakel"],
  calendar: ["Days, weeks and months", "Dae, weke en maande"],
  "convert-units": ["Changing units of measurement", "Meeteenhede omskakel"],
  "convert-decimal-units": ["Changing units with decimals", "Eenhede met desimale omskakel"],
  "compare-measures": ["Comparing measurements", "Afmetings vergelyk"],
  "longest-shortest": ["Longest and shortest", "Langste en kortste"],
  "measure-story": ["Story sums with measurements", "Woordsomme met afmetings"],
  money: ["Money: totals and change", "Geld: totale en kleingeld"],
  perimeter: ["Perimeter", "Omtrek"],
  "area-count": ["Area by counting squares", "Oppervlakte deur blokkies te tel"],
  "area-formula": ["Working out area", "Oppervlakte uitwerk"],
  volume: ["Volume", "Volume"],
  "surface-area": ["Surface area", "Buiteoppervlakte"],
  "name-shape": ["Naming flat shapes", "Plat vorms benoem"],
  "count-sides": ["Sides and corners of shapes", "Sye en hoeke van vorms"],
  symmetry: ["Lines of symmetry", "Simmetrielyne"],
  "name-solid": ["Naming 3-D objects", "3D-voorwerpe benoem"],
  "solid-properties": [
    "Faces, edges and corners of 3-D objects",
    "Vlakke, rande en hoekpunte van 3D-voorwerpe",
  ],
  "angle-type": ["Kinds of angles", "Soorte hoeke"],
  "triangle-type": ["Kinds of triangles", "Soorte driehoeke"],
  "unknown-angle": ["Finding an unknown angle", "'n Onbekende hoek bereken"],
  "shape-property-problem": [
    "Unknown sides and angles of shapes",
    "Onbekende sye en hoeke van vorms",
  ],
  "circle-part": ["Parts of a circle", "Dele van 'n sirkel"],
  "name-lines": ["Kinds of lines", "Soorte lyne"],
  transformation: ["Slide, flip and turn", "Skuif, omkeer en draai"],
  enlargement: ["Making shapes bigger and smaller", "Vorms vergroot en verklein"],
  position: ["Position words", "Posisiewoorde"],
  "read-bar-graph": ["Reading a bar graph", "'n Staafgrafiek lees"],
  "read-pictograph": ["Reading a pictograph", "'n Piktogram lees"],
  tally: ["Tally tables", "Telmerktabelle"],
  "pie-chart": ["Pie charts", "Sirkelgrafieke"],
  "data-summary": ["Mean, median, mode and range", "Gemiddelde, mediaan, modus en variasiewydte"],
  chance: ["Chance", "Kans"],
  outcomes: ["Possible outcomes", "Moontlike uitkomste"],
  "read-double-bar-graph": ["Reading a double bar graph", "'n Dubbelstaafgrafiek lees"],
  "puzzle.number-chain": ["Number chain puzzles", "Getalkettingraaisels"],
  "puzzle.code-breaker": ["Code puzzles", "Koderaaisels"],
  "puzzle.number-square": ["Number square puzzles", "Getalvierkantraaisels"],
  "puzzle.balance": ["Balance puzzles", "Weegskaalraaisels"],
  "ems.profit-loss": ["Profit and loss", "Wins en verlies"],
  "ems.net-worth": ["Net worth", "Netto waarde"],
  "ems.budget": ["Budgets", "Begrotings"],
  "ems.trading-profit": ["Profit from buying and selling", "Wins uit koop en verkoop"],
  "ems.total-cost": ["Total costs", "Totale koste"],
  "repeated-addition": ["Adding the same number again", "Dieselfde getal herhaaldelik optel"],
  "shape-pattern": ["Patterns with shapes", "Patrone met vorms"],
  "time-passed": ["How much time has passed", "Hoeveel tyd verby is"],
  "compare-collections": ["More, fewer and the same", "Meer, minder en ewe veel"],
};

export const kindName = (kind: string, language: ParentLanguage): string | null =>
  NAMES[kind as TemplateKey]?.[language === "af" ? 1 : 0] ?? null;

/** Longer than this is no name any more but a paragraph of the school plan. */
const LONGEST = 60;
/** A heading that says when, or what sort of work, and not what the work is about. */
const NOT_A_NAME =
  /^\W*(weeks?|weke?|day|dag|maandag|monday|hersien|revision|consolidation|konsolidasie|word level|woordvlak|sentence level|sinsvlak|introduc|readiness|baseline|diagnostic|number range|getalgebied)\b/i;
const asName = (x: string) => {
  const line = x
    .trim()
    // "Week 2: People and food" is about people and food.
    .replace(/^(weeks?|weke?)\s*[\d–-]+\s*:\s*/i, "")
    .replace(/^[–-]\s*/, "")
    .replace(/[\s:;.,]+$/, "");
  return line.length > 2 && line.length <= LONGEST && !line.includes("\n") && !NOT_A_NAME.test(line)
    ? `${line.charAt(0).toUpperCase()}${line.slice(1)}`
    : null;
};

/** In the language subjects a line is often only the week's words, or how long a lesson takes. */
const WORD_LIST = /^[^,]{1,14}(,\s*[^,]{1,14}){2,}$/;
const TIMETABLE = /\b(minut|minuut|per week|times a week|maal per)/i;

/**
 * An objective's own words from the school plan, only where they are short enough to be a name:
 * never reworded and never cut off. Null: it has no short name, and the page says so plainly.
 */
export function objectiveName(o: { code: string; concept: string; text: string }) {
  const name = asName(o.text) ?? asName(o.concept);
  if (!name || TIMETABLE.test(name)) return null;
  return /^(ENG|AFR)/.test(o.code) && WORD_LIST.test(name) ? null : name;
}
