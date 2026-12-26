/**
 * DRAFT Afrikaans words for "Wys my hoe" lessons that teach HOW. Same shape as how-to-en.ts.
 * Needs a first-language Afrikaans reader and a teacher before any real child depends on it.
 */
import type { HowToMessages } from "./how-to-en";

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const howToAf: HowToMessages = {
  anotherWay: "Wys my 'n ander manier",
  firstWay: "Terug na die eerste manier",

  order: {
    count: "Tel die syfers in elke getal. Meer syfers beteken 'n groter getal.",
    shorter: (n, place) =>
      `${n} het geen ${place} nie. Die ander twee het wel. Dus is ${n} die kleinste.`,
    left: (digits) =>
      `Die ander twee het albei ${digits} syfers. Begin links. Daardie syfer is die meeste werd.`,
    tie: (place, d) => `${place}: ${d} en ${d}. Dieselfde. Skuif een plek na regs.`,
    ask: (place, x, y, smaller) =>
      `${place}: ${x} en ${y}. Watter syfer is ${smaller ? "kleiner" : "groter"}?`,
    decide: (lowDigit, highDigit, place, n, smaller) =>
      smaller
        ? `${lowDigit} ${place} is minder as ${highDigit} ${place}. Dus is ${n} kleiner. Jy kan hier stop.`
        : `${highDigit} ${place} is meer as ${lowDigit} ${place}. Dus is ${n} groter. Jy kan hier stop.`,
    write: (up) => `Skryf hulle nou neer, die ${up ? "kleinste" : "grootste"} eerste.`,
    yours: "Nou jou getalle. Tel eers die syfers. Ewe lank? Begin links.",
    line: "Dink aan 'n getallelyn. Getalle word groter as jy na regs gaan.",
    walk: (from, digit, place, n) =>
      `Begin by ${from}. Gaan ${digit} ${place} verder, en dan nog 'n bietjie. Dit is ${n}.`,
    walkOnes: (from, digit, n) => `Begin by ${from}. Gaan ${digit} verder. Dit is ${n}.`,
    further: (n) => `${n} lê verder na regs. Dus is ${n} groter.`,
    farLeft: (n, from) => `${n} kom voor ${from}. Dus is ${n} die kleinste.`,
    yoursLine: (up) =>
      `Dink aan jou getalle op 'n lyn. Watter een lê die verste na ${up ? "links" : "regs"}?`,
    say: (a, b, c) => `Tel van 0 af. Luister vir ${a}, ${b} en ${c}.`,
    first: (n) => `Jy sê ${n} eerste. Dus is ${n} die kleinste.`,
    then: (n) => `Dan sê jy ${n}.`,
    last: (n) => `Jy sê ${n} laaste. Dus is ${n} die grootste.`,
    yoursSay: "Nou jy. Tel, en luister vir jou getalle.",
    bars: "Maak 'n staaf vir elke getal. 'n Groter getal het 'n langer staaf.",
    shortest: (n) => `Die staaf vir ${n} is die kortste. Dus is ${n} die kleinste.`,
    longest: (n) => `Die staaf vir ${n} is die langste. Dus is ${n} die grootste.`,
    yoursBars: "Nou jy. Teken 'n staaf vir elkeen van jou getalle.",
  },

  near: {
    after: "Net na beteken die volgende getal wat jy sê.",
    runAfter: (run, n) => `Begin 'n bietjie voor ${n}. Tel: ${run}.`,
    isAfter: (n, a) => `Wat sê jy volgende? ${a}. Dus kom ${a} net na ${n}.`,
    yoursAfter: "Nou jy. Begin 'n bietjie voor jou getal. Wat sê jy volgende?",
    before: "Net voor beteken die getal wat jy reg voor dit sê.",
    runBefore: (run, n) => `Tel tot by ${n} en stop: ${run}.`,
    isBefore: (n, a) => `Wat het jy reg voor ${n} gesê? ${a}.`,
    yoursBefore: "Nou jy. Tel tot by jou getal. Wat het jy reg voor dit gesê?",
    between: "Tussen beteken in die middel van twee getalle.",
    runBetween: (run) => `Begin by die eerste getal. Tel: ${run}.`,
    isBetween: (a, n, b) => `Na ${a} sê jy ${n}. Dan sê jy ${b}. Dus is ${n} tussenin.`,
    yoursBetween: "Nou jy. Begin by jou eerste getal. Wat sê jy volgende?",
    more: (n) => `Meer beteken tel aan. Sit jou vinger op ${n}.`,
    less: (n) => `Minder beteken tel terug. Sit jou vinger op ${n}.`,
    firstJump: (n, to) => `Moenie ${n} tel nie. Die eerste sprong land op ${to}.`,
    jumps: (k, run) => `Maak ${count(k, "sprong", "spronge")}: ${run}.`,
    isMore: (k, n, a) => `Dus is ${k} meer as ${n} gelyk aan ${a}.`,
    isLess: (k, n, a) => `Dus is ${k} minder as ${n} gelyk aan ${a}.`,
    yoursJump: "Nou jy. Begin by jou getal. Tel die spronge, nie die begin nie.",
    tensOnes: (t, o) =>
      t === 0
        ? count(o, "een", "ene")
        : o === 0
          ? count(t, "tien", "tiene")
          : `${count(t, "tien", "tiene")} en ${count(o, "een", "ene")}`,
    make: (n, parts) => `Maak ${n} met stokkies: ${parts}.`,
    addTens: (k, t) =>
      `${k} is ${count(t, "tien", "tiene")}. Sit ${t === 1 ? "dit" : "hulle"} by die tiene. Die ene bly dieselfde.`,
    takeTens: (k, t) =>
      `${k} is ${count(t, "tien", "tiene")}. Vat ${t === 1 ? "dit" : "hulle"} weg van die tiene. Die ene bly dieselfde.`,
    addOnes: (k) => `Sit nog ${count(k, "stokkie", "stokkies")} by die ene.`,
    newTen: "Nou is daar 10 los stokkies of meer. Bind 10 saam. Dit is 'n nuwe tien.",
    openTen: "Daar is nie genoeg los stokkies nie. Maak een tien los. Dit gee 10 ene.",
    takeOnes: (k) => `Vat ${count(k, "los stokkie", "los stokkies")} weg.`,
    now: (parts, a) => `Tel wat jy nou het: ${parts}. Dit is ${a}.`,
    yoursSticks: "Nou jy. Dink aan jou getal as tiene en ene.",
    yoursFingers: "Nou jy. Gebruik stokkies of jou vingers vir jou getal.",
    lineTens: (n) => `Begin by ${n}. Elke sprong is 10.`,
    runTens: (k, t, run) =>
      `${k} is ${count(t, "tien", "tiene")}, so maak ${count(t, "sprong", "spronge")}: ${run}.`,
  },

  sum: {
    bigFirst: (big) => `Begin by die groter getal, ${big}. Dan is daar minder om te tel.`,
    back: (n) => `Wegneem beteken gaan terug. Begin by ${n}.`,
    first: (n, to) => `Moenie ${n} tel nie. Die eerste sprong land op ${to}.`,
    jumps: (k, run) => `Maak ${count(k, "sprong", "spronge")}: ${run}.`,
    so: (s) => `Waar het jy geland? ${s}.`,
    yoursJump: "Nou jy. Tel die spronge, nie die getal waar jy begin nie.",
    split: (b, parts, add) =>
      `${b} is ${parts}. ${add ? "Tel een deel op 'n slag by" : "Neem een deel op 'n slag weg"}.`,
    tensPart: (place, s) => `Doen eers die ${place}: ${s}.`,
    toRound: (k, round, s) => `Dan bring ${k} jou by ${round}: ${s}.`,
    rest: (ones, k, left, s) => `${ones} is ${k} en ${left}. Daar is dus nog ${left}: ${s}.`,
    yoursSplit: "Nou jy. Breek die tweede getal op. Doen eers die grootste deel.",
    make: (n, t, o) => `Maak ${n} met stokkies: ${t} tiene en ${o} ene.`,
    notEnough: (need, have) => `Ons moet ${need} ene wegneem. Daar is net ${have}.`,
    open: (t, o, n) =>
      `Maak een tien los. Dit gee 10 ene. Nou: ${count(t, "tien", "tiene")} en ${o} ene. Dit is steeds ${n}.`,
    takeOnes: (s) => `Nou is daar genoeg ene: ${s}.`,
    takeTens: (s) => `Dan die tiene: ${s}.`,
    together: (parts, a) => `Sit die dele bymekaar: ${parts} = ${a}.`,
    yoursOpen: "Nou jy. Begin by die ene. Nie genoeg nie? Maak een tien los.",
    apart: (x, y) => `Breek ${x} en ${y} op. Skryf die honderde, tiene en ene apart.`,
    openLine: (newTens, newOnes) =>
      `Vat 10 van die tiene. Dan bly ${newTens} oor. Gee dit vir die ene: nou ${newOnes}.`,
    hundreds: (s) => `Laaste die honderde: ${s}.`,
    addOnes: (s) => `Begin by die ene: ${s}.`,
    makeTen: (s) => `Dit is meer as 9 ene. Ruil 10 ene vir een tien: ${s}.`,
    addTens: (s) => `Nou die tiene. Onthou die nuwe een: ${s}.`,
    yoursAdd: "Nou jy. Begin by die ene. 10 of meer? Maak 'n nuwe tien.",
  },

  fraction: {
    sameSize: (names) => `Die onderste getal sê hoe groot die stukke is. Albei is ${names}.`,
    colour: (a) => `Kleur ${a} in.`,
    moreSame: (b) => `Kleur nou nog ${b} in. Die stukke is ewe groot.`,
    takeSame: (b) => `Neem ${b} weg. Die stukke is ewe groot.`,
    countPieces: (total) => `Tel die ingekleurde stukke: ${total}.`,
    keep: (names, d) => `Die stukke is steeds ${names}. Dus bly die onderste getal ${d}.`,
    yoursSame: "Nou jy. Dieselfde onderste getal? Tel die stukke bo.",
    yoursWhole: "Joune het ook heelgetalle. Hou die heles en die stukke apart.",
    different: (x, y, add) =>
      `${x} en ${y} is nie ewe groot nie. Ons kan nog nie ${add ? "bymekaartel" : "aftrek"} nie.`,
    cut: (piece, k, names) =>
      `Sny elke ${piece} in ${k} gelyke stukke. Nou is die stukke ${names}.`,
    sameAmount: (x, y) => `Dus is ${x} net so veel soos ${y}. Dit is net kleiner gesny.`,
    addPieces: (x, y, t) => `Nou is die stukke ewe groot. ${x} en ${y} maak ${t}.`,
    takePieces: (x, y, t) => `Nou is die stukke ewe groot. ${x} min ${y} is ${t}.`,
    yoursCut: "Nou jy. Is die stukke ewe groot? Indien nie, sny tot hulle ewe groot is.",
    lists: (p, ps, q, qs, d) =>
      `Tel in ${p}'e: ${ps}. Tel in ${q}'e: ${qs}. Albei kom by ${d} uit.`,
    times: (from, to, k) =>
      `${from} het ${to} geword. Dit is × ${k}. Doen ook bo × ${k}, sodat dit ewe veel bly.`,
    tops: (s, add) =>
      `Die onderste getalle is nou dieselfde. ${add ? "Tel net die boonstes bymekaar" : "Trek net die boonstes af"}: ${s}.`,
    yoursLists: "Nou jy. Tel in elke onderste getal. Stop as albei by dieselfde getal uitkom.",
    line: (d) => `Teken 'n lyn van 0 tot 1. Maak ${d} gelyke spronge daarop.`,
    walk: (a) => `Gaan ${a} vorentoe.`,
    walkMore: (b, t) => `Gaan nog ${b} verder. Jy land op ${t}.`,
    walkBack: (b, t) => `Gaan ${b} terug. Jy land op ${t}.`,
    yoursLine: "Nou jy. Hoeveel gelyke spronge van 0 tot 1? Dit is jou onderste getal.",
  },

  story: {
    subKnow: (whole, part) => `Ons weet twee dinge: ${whole} aan die begin, en ${part} is weg.`,
    subPicture: (whole, part) =>
      `Die lang staaf is al ${whole}. Die blou deel is die ${part} wat weg is.`,
    subWhy: (s) => `Die ? is wat oorbly. Die geheel min die blou deel: ${s}.`,
    subCheck: (s) => `Kontroleer: sit dit terug. ${s}. Dit pas by die storie.`,
    addKnow: (a, b) => `Ons weet twee dele: ${a} aan die begin, en nog ${b}.`,
    addPicture: (a, b) => `Blou is die ${a}. Oranje is die ${b}. Ons soek die hele staaf.`,
    addWhy: (s) => `Die twee dele saam maak die geheel: ${s}.`,
    addCheck: (t, a) => `Kontroleer: ${t} is meer as ${a}. Dit moet, want daar het nog bygekom.`,
    yoursBar: "Nou jou storie. Teken 'n staaf. Moet jy die geheel kry, of 'n deel?",
    timesKnow: (a, b) => `Ons weet twee dinge: ${a} groepe, en ${b} in elke groep.`,
    timesPicture: (b) => `Teken 'n ry vir elke groep. Sit ${b} in elke ry.`,
    timesWhy: (b, a, s) => `Elke ry is dieselfde. Tel dus ${b}, ${a} keer: ${s}.`,
    timesSign: (s) => `Die kort manier om dit te skryf, is ${s}.`,
    yoursTimes: "Nou jou storie. Hoeveel groepe? Hoeveel in elke groep?",
    shareKnow: (n, k) => `Ons weet twee dinge: ${n} om te deel, en ${k} kinders.`,
    shareRound: (k) => `Gee vir elke kind 1. Daardie rondte gebruik ${k}.`,
    shareAgain: (r, n) => `Gaan weer rond totdat al ${n} op is. Dit is ${r} rondtes.`,
    shareWhy: (r) => `Elke rondte gee vir elke kind 1. Dus is ${r} rondtes ${r} elk.`,
    shareCheck: (s) => `Kontroleer: gee alles terug. ${s}.`,
    yoursShare: "Nou jou storie. Hoeveel gebruik een rondte? Hoeveel rondtes kan jy maak?",
    yoursLeft: "Nie genoeg vir nog 'n rondte nie? Stop. Dit is wat oorbly.",
    upFrom: (part, whole) => `Begin by die ${part} wat weg is. Hoe ver is dit tot by ${whole}?`,
    onFrom: (a, b) => `Begin by ${a}. Ons moet ${b} verder gaan.`,
    jumpTo: (k, to) => `Spring ${k}. Jy land op ${to}.`,
    jumpsMake: (s) => `Sit die spronge bymekaar: ${s}.`,
    landed: (n) => `Jy het op ${n} geland. Dit is die geheel.`,
    yoursLine: "Nou jou storie. Teken 'n lyn en spring eers tot by 'n ronde getal.",
    groupJumps: (b, a) => `Elke groep is een sprong van ${b}. Maak ${a} spronge.`,
    shareJumps: (k, n) => `Een rondte is 'n sprong van ${k}. Spring tot by ${n}.`,
    countJumps: (r) => `Tel die spronge: ${r}. Elke kind kry dus ${r}.`,
    yoursJumps: "Nou jou storie. Hoe groot is een sprong?",
  },
};
