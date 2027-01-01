/**
 * Afrikaans words for the D-pack questions (D2 decimals, D3 `ops`, D1 `pv`; DRAFT, AI-checked
 * only, for teacher review by a first-language speaker). Same shape as dpack-en.ts. Terms follow KABV IF Wiskunde: "desimale breuke",
 * "tiendes", "honderdstes", the decimal comma.
 */
import type { DpackMessages, Sign } from "./dpack-en";

type S = string;
const LENGTE = { "<": "te kort", "=": "net reg", ">": "te lank" };
const HOEVEELHEID = { "<": "te min", "=": "net genoeg", ">": "te veel" };
/** "1 tien", "2 tiene"; "1 een", "3 ene" (review N1: never "1 tiene"). */
const tiene = (t: S) => `${t} ${t === "1" ? "tien" : "tiene"}`;
const ene = (o: S) => `${o} ${o === "1" ? "een" : "ene"}`;

export const dpackAf: DpackMessages = {
  q: {
    whichBigger: "Watter een is groter?",
    whichOrder: "Watter lys gaan van kleinste tot grootste?",
    hundredthsIn: (a: S) => `Hoeveel honderdstes is ${a}?`,
    whichShaded: "Die hele rooster is 1. Watter desimale breuk is ingekleur?",
    digitValue: (d: S, a: S) => `Wat is die waarde van die syfer ${d} in ${a}?`,
    between: (a: S, b: S) => `Watter getal lê tussen ${a} en ${b}?`,
    heavier: (p: S, a: S, q: S, b: S) =>
      `${p} se sak lemoene het 'n massa van ${a} kg. ${q} se sak het 'n massa van ${b} kg. Wie se sak is swaarder?`,
    longer: (p: S, a: S, q: S, b: S) =>
      `${p} het 'n lint wat ${a} m lank is. ${q} het 'n lint wat ${b} m lank is. Wie se lint is langer?`,
    more: (p: S, a: S, q: S, b: S) =>
      `${p} se bottel hou ${a} liter water. ${q} se bottel hou ${b} liter. Wie se bottel hou meer?`,
    tenthsToHundredths: (t: S) => `Hoeveel honderdstes is dieselfde as ${t} tiendes?`,
    hundredthsToTenths: (h: S) => `Hoeveel tiendes is dieselfde as ${h} honderdstes?`,
    whichSigns: "Watter een is reg?",
    saysSame: (a: S, b: S) => `${a} is dieselfde as ${b}.`,
    saysBigger: (a: S, b: S) => `${a} is groter as ${b}.`,
    whoIsRight: (p: S, a: S, q: S, b: S) => `${p} sê: "${a}"\n${q} sê: "${b}"\nWie is reg?`,
    both: "Albei van hulle",
    only: (p: S) => `Net ${p}`,
    neither: "Nie een van hulle nie",
    jumps: (p: S, a: S, q: S, b: S, r: S, c: S) =>
      `Verspring: ${p} spring ${a} m, ${q} spring ${b} m en ${r} spring ${c} m. Wie spring net so ver soos ${p}, en wie spring verder?`,
    sameAndFurther: (same: S, further: S) => `Net so ver: ${same}. Verder: ${further}.`,
    and: " en ",
    nobody: "niemand",
    plank: {
      ask: (need: S, a: S, b: S) =>
        `'n Rak het 'n plank van presies ${need} m nodig. Plank A is ${a} m lank. Plank B is ${b} m lank. Wat is reg?`,
      choice: (a: Sign, b: Sign) => `Plank A is ${LENGTE[a]}. Plank B is ${LENGTE[b]}.`,
    },
    flour: {
      ask: (need: S, a: S, b: S) =>
        `'n Bakker het presies ${need} kg meel nodig. Sak A het ${a} kg. Sak B het ${b} kg. Wat is reg?`,
      choice: (a: Sign, b: Sign) => `Sak A het ${HOEVEELHEID[a]}. Sak B het ${HOEVEELHEID[b]}.`,
    },
    fractionShaded: "Die hele rooster is 1. Watter breuk van die rooster is ingekleur?",
  },
  hint: {
    compare:
      "As die ene dieselfde is, skryf albei getalle met twee desimale plekke. Vergelyk dan die honderdstes.",
    compareAll: "Skryf al die getalle met twee desimale plekke. Vergelyk dan die honderdstes.",
    hundredths: "Elke tiende is 10 honderdstes.",
    shaded: "Tel die ingekleurde kolomme (tiendes), dan die enkele blokkies (honderdstes).",
    digit: "Kyk na die plek van die syfer: ene, tiendes of honderdstes.",
    between: "Skryf die twee getalle met twee desimale plekke. Watter honderdstes lê tussen hulle?",
    tenths: "Een tiende is dieselfde as 10 honderdstes.",
  },
  step: {
    compare: (a2: S, b2: S, big: S) =>
      `Skryf albei met twee desimale plekke: ${a2} en ${b2}. Vergelyk plek vir plek. ${big} is groter.`,
    order: (list: S) => `Skryf almal met twee desimale plekke en vergelyk: ${list}.`,
    orderHundredths: (list: S) => `Skryf almal in honderdstes en vergelyk: ${list}.`,
    hundredths: (a: S, n: S) => `${a} is ${n} honderdstes.`,
    shaded: (n: S, a: S) => `${n} van die 100 blokkies is ingekleur: dit is ${a}.`,
    digit: (d: S, place: S, v: S) => `Die ${d} staan in die ${place}, dus is dit ${v} werd.`,
    between: (a: S, lo: S, hi: S) => `${a} is meer as ${lo} en minder as ${hi}.`,
    story: (a2: S, b2: S, who: S) =>
      `Skryf albei met twee desimale plekke: ${a2} en ${b2}. ${who} s'n is meer.`,
    signs: (list2: S, right: S) =>
      `Skryf almal met twee desimale plekke: ${list2}. Dus is ${right} reg.`,
    whoIsRight: (a: S, a0: S, more: S, less: S, who: S) =>
      `Skryf hulle met twee desimale plekke. ${a} is ${a0}, dus is ${a} en ${a0} dieselfde. ${more} is meer as ${less}. Reg: ${who}.`,
    threeStory: (list2: S, right: S) => `Skryf almal met twee desimale plekke: ${list2}. ${right}`,
    tenths: (t: S, h: S) => `Elke tiende is 10 honderdstes, dus is ${t} tiendes ${h} honderdstes.`,
    hundredthsToTenths: (h: S, t: S) =>
      `10 honderdstes maak 1 tiende, dus is ${h} honderdstes ${t} tiendes.`,
    fractionShaded: (n: S) => `${n} van die 100 blokkies is ingekleur: ${n}/100.`,
    fractionCompare: (a: S, b: S, big: S) =>
      `Skryf albei in honderdstes: ${a} en ${b}. ${big} is groter.`,
  },
  places: { tenthsPlace: "tiendeplek", hundredthsPlace: "honderdsteplek" },
  line: (from: S, to: S, marks: S) =>
    `'n Getallelyn van ${from} tot ${to}${marks ? `, gemerk by ${marks}` : ""}.`,
  zoomed: (from: S, to: S) => `Daaronder, die deel van ${from} tot ${to} vergroot.`,
  ops: {
    q: {
      workOut: (e: S) => `Werk uit: ${e}`,
      sameAs: (e: S) => `Watter een is dieselfde as ${e}?`,
      first: (e: S) => `Wat werk jy eerste uit in ${e}?`,
      earns: (p: S, a: S, b: S, c: S) =>
        `${p} het R${a}. ${p} verdien R${c} vir elk van ${b} take. Hoeveel geld het ${p} nou?`,
      buys: (p: S, a: S, b: S, c: S) =>
        `${p} het R${a}. ${p} koop ${b} penne teen R${c} elk. Hoeveel geld bly oor?`,
      whichCalc: (story: S) => `${story} Watter berekening vertel hierdie storie?`,
      earnsShort: (p: S, a: S, b: S, c: S) =>
        `${p} het R${a} en verdien R${c} vir elk van ${b} take.`,
      buysShort: (p: S, a: S, b: S, c: S) => `${p} het R${a} en koop ${b} penne teen R${c} elk.`,
    },
    hint: {
      terms: "× en ÷ maak een bedrag: werk hulle eerste uit. Dan + en −.",
      leftToRight: "Net + en −: werk van links na regs.",
      story: "Watter bedrag word deur vermenigvuldiging gemaak? Werk dit eerste uit.",
    },
    step: {
      terms: (e: S, parts: S, v: S) => `${e}: eers ${parts}. Die antwoord is ${v}.`,
      leftToRight: (e: S, v: S) => `${e}: werk van links na regs. Die antwoord is ${v}.`,
      sameAs: (e: S, b: S) => `In ${e} is die ×- of ÷-deel een bedrag, dus ${b}.`,
      first: (e: S, f: S) => `In ${e} is ${f} een bedrag, dus kom dit eerste.`,
      story: (calc: S, v: S) => `${calc} = ${v}.`,
    },
  },
  pv: {
    q: {
      digitWorth: (n: S, d: S) => `${n}. Hoeveel is die ${d} werd?`,
      howManySticks: "Hoeveel stokkies?",
      tensOnes: (t: S, o: S) => `${tiene(t)} en ${ene(o)}. Hoeveel?`,
      story: (p: S, t: S, o: S) =>
        `${p} het ${t} ${t === "1" ? "pakkie" : "pakkies"} van 10. En nog ${o}. Hoeveel?`,
      whichNumber: "Watter getal is dit?",
      sameAs: (n: S) => `Watter een is dieselfde as ${n}?`,
      tensIn: (n: S) => `Hoeveel tiene is daar in ${n}?`,
      howMany: "Hoeveel?",
      howManyDots: "Hoeveel kolletjies?",
    },
    hint: {
      tens: "Elke bondel is 10. Tel die tiene, dan die ene.",
      digit: "Die eerste syfer sê hoeveel tiene. Die laaste sê hoeveel ene.",
      count: "Raak aan elkeen terwyl jy tel. Die laaste getal sê hoeveel.",
    },
    step: {
      worth: (d: S, v: S) => `Die ${d} staan vir ${v}.`,
      tensOnes: (t: S, o: S, n: S) => `${tiene(t)} maak ${t}0. ${t}0 en ${o} maak ${n}.`,
      tensIn: (n: S, t: S) => `${n} het ${tiene(t)}.`,
      sameAs: (n: S, s: S) => `${n} is ${s}.`,
      counted: (n: S) => `Tel hulle almal: ${n}.`,
    },
  },
};
