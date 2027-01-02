/** Konsep: die Afrikaans by how-to-9-en.ts, in dieselfde vorm. Nog deur geen onderwyser nagegaan nie. */
import type { HowTo9Messages, MeasureKind } from "./how-to-9-en";

const wins = (k: MeasureKind, x: string) =>
  ({ mass: `is ${x} swaarder`, length: `is ${x} langer`, capacity: `is ${x} meer` })[k];

export const howTo9Af: HowTo9Messages = {
  measures: {
    or: (question, a, b) => `${question.replace(/\?$/, ":")} ${a} of ${b}?`,
    altSame: (a, b) => `${a} as blokke, en ${b} daaronder.`,
    start: (big, small) =>
      `Een hoeveelheid is in ${big} en ${small}, die ander net in ${small}. Ons skryf eers albei in ${small}.`,
    tapOpen: (big, small) => `Tik om 1 ${big} in ${small} te skryf.`,
    opened: (one, all) => (one === all ? `${one}.` : `${one}. Dus is ${all}.`),
    askAll: (a, small) => `Hoeveel ${small} is daar in ${a}?`,
    sideBySide: (n, rest, whole) => `Dit is ${n} en ${rest} langs mekaar geskryf. Maar ${whole}.`,
    added: (sum, n, big) => `Dit is ${sum}. Maar die ${n} tel ${big}.`,
    restLeftOut: (whole, rest) => `Dit is net ${whole}. Tel ${rest} ook by.`,
    all: (sum) => `${sum}.`,
    askMore: (small) => `Nou is albei in ${small}. Watter een is meer?`,
    fewerDigits: (x, y) => `${x} het minder syfers as ${y}, dus is dit minder.`,
    differ: (place, x, y) => `Van links af verskil die ${place} eerste: ${x} is minder as ${y}.`,
    more: (x, y) => `${x} is meer as ${y}.`,
    so: (k, x) => `Dus ${wins(k, x)}. Die stawe wys dit ook.`,
    yours: (small) => `Nou jy. Skryf albei in ${small}. Vergelyk dan die syfers van links af.`,

    altLine: (a, b) => `'n Lyn met 'n merkie by elke hele een, vir ${a} en ${b}.`,
    line: (big, one) => `'n Ander manier: 'n lyn met 'n merkie by elke ${big}. ${one}.`,
    askWhere: (b) => `Waar lê ${b} op die lyn?`,
    between: (x, y) => `tussen ${x} en ${y}`,
    tooFar: (mark, b) => `${mark}. Dit is reeds meer as ${b}.`,
    tooNear: (mark, b) => `${mark}. ${b} is meer as dit.`,
    lies: (b, parts, x, y) => `${b} is ${parts}. Dit lê dus tussen ${x} en ${y}.`,
    first: (b, one, big) => `${b} is minder as ${one}. Dit lê dus voor die merkie van ${big}.`,
    tapPut: (a) => `Tik om ${a} op die lyn te sit.`,
    put: (a, x, y) => `${a} lê tussen ${x} en ${y}.`,
    askDecides: (big, small) => `Waarna moet ons hier kyk: die ${big} of die ${small}?`,
    the: (unit) => `Die ${unit}`,
    sameBig: (n) => `Albei het ${n}. Daaraan sien ons nog nie watter een meer is nie.`,
    smallLater: (rest, big) => `${rest} is minder as 1 ${big}. Kyk dus eers na die ${big}.`,
    bigDecides: (k, less, more, x) =>
      `${less} is minder as ${more}. Dus ${wins(k, x)}, maak nie saak wat oorbly nie.`,
    smallDecides: (k, n, less, more, x) =>
      `Albei het ${n}. En ${less} is minder as ${more}. Dus ${wins(k, x)}.`,
    // "4 cm 2 mm is langer", on its own.
    wins: (k, x) => wins(k, x).replace(/^is (.+) (\p{L}+)$/u, "$1 is $2"),
    yoursLine: (big, small) =>
      `Nou jy. Hoeveel volle ${big} is daar in die hoeveelheid met net ${small}? Vergelyk dit eerste.`,
  },

  flow: {
    prompt: (n, ops) =>
      ops.length === 1
        ? `${n} gaan in die blokkie ${ops[0]} in. Wat kom uit?`
        : `${n} gaan in die blokkie ${ops[0]} in, en dan in ${ops[1]}. Wat kom uit?`,
    altFlow: (n, ops) => `'n Vloeidiagram: ${n} gaan in, dan ${ops}.`,
    start: (n, op) =>
      `${n} gaan in die blokkie in. Die blokkie doen dieselfde met elke getal: ${op}.`,
    askDo: (n, op) => `Wat maak die blokkie ${op} van ${n}?`,
    makes: (sign, k, n) =>
      sign === "×" ? `${k} keer ${n}` : `${k} ${sign === "+" ? "meer" : "minder"} as ${n}`,
    other: (meaning, sum, op) => `${meaning} is ${sum}. Hierdie blokkie sê ${op}.`,
    does: (meaning, sum) => `Die blokkie maak ${meaning}. Ons werk dus ${sum} uit.`,
    askOut: "Wat kom uit?",
    otherSum: (sum, op) => `Dit is ${sum}. Die blokkie sê ${op}.`,
    countOn: (n, next) => `Tel aan van ${n} af: die eerste getal wat jy sê, is ${next}.`,
    countBack: (n, next) => `Tel terug van ${n} af: die eerste getal wat jy sê, is ${next}.`,
    out: (sum) => `${sum}. Dit kom uit.`,
    back: (sum, n) => `Toets: gaan terug deur die blokkie. ${sum}. En ${n} het ingegaan.`,
    yours: "Nou jy. Wat maak die blokkie: meer, minder, of soveel keer? Doen dit met jou getal.",
    startTwo: (n) => `${n} gaan in die eerste blokkie in. Daarna kom 'n tweede blokkie.`,
    tapFirst: (n) => `Tik om ${n} deur die eerste blokkie te stuur.`,
    first: (sum) => `Die eerste blokkie: ${sum}.`,
    askNext: "Watter getal gaan in die tweede blokkie in?",
    changed: (n, mid) => `Die eerste blokkie het ${n} verander. Dit het as ${mid} uitgekom.`,
    next: (mid) => `${mid} gaan in. Die tweede blokkie kry wat uit die eerste kom.`,
    askEnd: "Wat kom aan die einde uit?",
    skipped: (sum) => `Dit is ${sum}. Die eerste blokkie is oorgeslaan.`,
    halfWay: (mid) => `${mid} het uit die eerste blokkie gekom. Die tweede een moet nog werk.`,
    end: (sum) => `Die tweede blokkie: ${sum}. Dit kom aan die einde uit.`,
    backTwo: (one, two) => `Toets: gaan van die einde af terug. ${one}, en ${two}. Dit klop.`,
    yoursTwo: "Nou jy. Een blokkie op 'n slag. Wat uit die eerste kom, gaan in die tweede in.",
    altDots: (n, ops) => `${n} tellers, en wat die blokkies daarmee doen: ${ops}.`,
    dots: (n) => `'n Ander manier: gebruik tellers. ${n} gaan in.`,
    tapDo: (op) => `Tik om te doen wat die blokkie sê: ${op}.`,
    lay: (op, k, total) => `${op} pak dieselfde tellers ${k} keer uit. Nou is daar ${total}.`,
    add: (op, k, total) => `${op} sit nog ${k} by. Nou is daar ${total}.`,
    take: (op, k, total) => `${op} neem ${k} weg. Nou is daar ${total}.`,
    askExtra: "Nou gaan 1 teller meer in. Hoeveel meer kom uit as tevore?",
    timesToo: (op, k) => `Die blokkie ${op} pak die ekstra teller ook ${k} keer uit.`,
    addAnyway: (k) =>
      `Die blokkie sit in elk geval ${k} by, hoeveel ook al ingaan. Dit verander nie.`,
    takeAnyway: (k) =>
      `Die blokkie neem in elk geval ${k} weg, hoeveel ook al ingaan. Dit verander nie.`,
    comesToo: "Die ekstra teller gaan ook deur die blokkie.",
    extraTimes: (k) => `Die ekstra teller word ${k} keer uitgepak. Daar kom dus ${k} meer uit.`,
    extraOne: "Net die ekstra teller is nuut. Daar kom dus 1 meer uit.",
    yoursDots: "Nou jy. Dink aan tellers. Wat doen elke blokkie daarmee?",
  },
};
