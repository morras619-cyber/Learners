/**
 * Afrikaans words for the Grade 6 decimals questions (D2, DRAFT; AI-checked only, for teacher
 * review). Same shape as dpack-en.ts. Terms follow KABV IF Wiskunde: "desimale breuke",
 * "tiendes", "honderdstes", the decimal comma.
 */
import type { DpackMessages } from "./dpack-en";

type S = string;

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
    fractionShaded: "Die hele rooster is 1. Watter breuk van die rooster is ingekleur?",
  },
  hint: {
    compare: "Skryf albei getalle met twee desimale plekke. Vergelyk dan die honderdstes.",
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
  zoomed: (from: S, to: S) => `Daaronder, die deel van ${from} tot ${to} groter gemaak.`,
};
