/** The eleventh set of draft "how to" words in Afrikaans. AI-written, AI-checked only. */
import type { HowTo11Messages } from "./how-to-11-en";

export const howTo11Af: HowTo11Messages = {
  story: {
    whole: "Die geheel",
    part: "'n Deel",
    askLook: "Wat soek ons?",
    partsKnown: (a, b) => `Ons ken albei dele: ${a}, en nog ${b}.`,
    wholeKnown: (n) => `Ons ken die geheel: eers was daar ${n}.`,
    left: (n, k) => `Die hele staaf is ${n}. Die blou ${k} is weg. Ons soek die deel wat oorbly.`,
    askSum: "Watter som pas by die storie?",
    moreCame: "Dit neem weg. In die storie kom daar by.",
    wentAway: "Dit word meer. In die storie gaan daar weg.",
    startWhole: (n) => `Begin met wat eerste daar was: ${n}.`,
    askRows: "Watter som pas by die rye?",
    countsGroups: (a, b) => `${a} tel die groepe. Tel elke groep se ${b} by.`,
    countsPens: (a, b) => `${a} tel die penne. Tel elke pen se ${b} by.`,
    joinsOnce: (a, b) => `Plus sit ${a} en ${b} net een keer bymekaar. Ons het ${a} keer ${b}.`,
    sharedOut: "Dit word baie meer. In die storie deel ons dit uit.",
    onlyOnce: (k, r) => `Dit neem net een rondte van ${k} weg. Daar was ${r} rondtes.`,
    askEach: (who) => `Hoeveel het elke ${who} gekry?`,
    askRand: (who) => `Hoeveel rand het elke ${who} gekry?`,
    isSharers: (k, many) => `${k} is hoeveel ${many} daar is.`,
    isAll: (n) => `${n} is alles, voordat ons gedeel het.`,
    rounds: (r, left) => `Ná ${r} rondtes bly ${left} oor.`,
    askMore: (one) => `Kan elke ${one} nog 1 kry?`,
    yes: "Ja",
    no: "Nee",
    tooFew: (k, many, left) => `Daar is ${k} ${many}, maar net ${left} bly oor.`,
    askSee: "Waar sien jy die antwoord?",
    land: "Waar ons geland het",
    far: "Hoe ver ons gespring het",
    jumps: "Hoeveel spronge",
    onlyCame: (k) => `Ons het ${k} gespring. Dit is net wat bygekom het.`,
    wasFirst: (n) => `Ons het op ${n} geland. Dit was eers daar.`,
    isGroups: (a) => `Daar is ${a} spronge. Dit is hoeveel groepe daar is.`,
    isPens: (a) => `Daar is ${a} spronge. Dit is hoeveel penne daar is.`,
    notAll: (n, one) => `${n} is vir almal, nie vir een ${one} nie.`,
    knowTimes: (a, b) => `Ons weet: ${a} gelyke groepe, en ${b} in elke groep.`,
    knowShare: (n, k, many) => `Ons weet: ${n} om gelykop te deel, en ${k} ${many}.`,
    soSum: (sum) => `Die som is ${sum}.`,
    askTwo: (b, pens) =>
      pens ? `1 pen kos ${b}. Hoeveel kos 2 penne?` : `1 sakkie het ${b}. Hoeveel is in 2 sakkies?`,
    twoOf: (b, all, pens) =>
      pens
        ? `Begin klein. 2 penne kos ${b} + ${b} = ${all}.`
        : `Begin klein. 2 sakkies het ${b} + ${b} = ${all}.`,
    countsTwo: (b, pens) =>
      pens
        ? `Die 2 tel die penne. Elke pen kos ${b}.`
        : `Die 2 tel die sakkies. Elke sakkie het ${b}.`,
    onlyOne: (pens) => (pens ? "Dit is net 1 pen." : "Dit is net 1 sakkie."),
    allBags: "Al die sakkies saam",
    oneBag: "Een sakkie",
    allPens: "Al die penne saam",
    onePen: "Een pen",
    oneKnown: (b, pens) => (pens ? `Ons ken een pen: ${b}.` : `Ons ken een sakkie: ${b}.`),
    everyOne: (a, b, sum, pens) =>
      pens
        ? `Elke pen kos nog ${b}. Dus kos ${a} penne ${a} keer ${b}: ${sum}.`
        : `Elke sakkie bring nog ${b}. Dus het ${a} sakkies ${a} keer ${b}: ${sum}.`,
    turned: (sum, other) => `Draai dit om: ${sum} is dieselfde as ${other}.`,
    round: (one, each, k, all) =>
      `Gee elke ${one} ${each}: dit vat ${k}. Hoeveel keer ${k} maak ${all}?`,
    oneRound: (one, each, k) => `Gee elke ${one} ${each}: dit vat ${k}.`,
    yoursOne: (pens) =>
      pens
        ? "Jou storie: hoeveel kos 1? En 2? Sê dan die som vir al die penne."
        : "Jou storie: hoeveel is in 1 sakkie? In 2? Sê dan die som vir al die sakkies.",
    wholeBar: "Die hele staaf",
    onePart: "Een deel",
    askBar: (n, k) => `Die staaf is ${n}, in ${k} gelyke dele gesny. Wat soek ons?`,
    barKnown: (n) => `Ons ken die hele staaf: ${n}.`,
    partFor: (k, one) => `Een deel vir elke ${one}: ${k} gelyke dele. Ons soek een deel.`,
    askBack: (k) => `Sit die ${k} dele weer bymekaar. Hoeveel is dit saam?`,
    isParts: (k) => `${k} is hoeveel dele daar is.`,
    partsBack: (whole, sum) => `Dus: ${whole}. Die deel in die blokkie is ${sum}.`,
    yoursPart: "Jou storie: wat is die geheel? Hoeveel gelyke dele? Sê dan die som.",
    altGroups: (a, b) => `${a} gelyke blokke in 'n ry, met ${b} in elke blok.`,
    altParts: (n, k) => `Een lang staaf van ${n}, in ${k} gelyke dele gesny.`,
  },
};
