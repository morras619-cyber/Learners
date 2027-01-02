/** Die woorde van die vyfde stel konseplesse. KI-geskryf: nog nie deur 'n onderwyser gelees nie. */
import type { HowTo5Messages } from "./how-to-5-en";

/** "1 kolom", "3 kolomme". */
const some = (n: string, one: string, more: string) => `${n} ${n === "1" ? one : more}`;

export const howTo5Af: HowTo5Messages = {
  // ---------- Omtrek ----------
  perimeter: {
    prompt: (l, b) => `'n Reghoek is ${l} cm by ${b} cm. Wat is sy omtrek in cm?`,
    prompt3: (a, b, c) =>
      `Die sye van 'n driehoek is ${a} cm, ${b} cm en ${c} cm. Wat is sy omtrek in cm?`,
    promptEqual: (n, side) => `'n Vorm het ${n} gelyke sye van ${side} cm. Wat is sy omtrek in cm?`,
    alt: (sides) => `'n Vorm met sye van ${sides} cm. Sye geloop: {n}.`,
    altString: (sides) =>
      `'n Vorm met sye van ${sides} cm, met 'n reguit tou daaronder. Stukke: {n}.`,
    walk: "Die omtrek is die hele pad om die buitekant. Ons loop dus langs elke sy.",
    tapSide: "Tik om langs elke sy te loop.",
    round: "Ons is terug by die begin. Ons het een keer langs elke sy geloop.",
    ask: "Hoe ver het ons geloop? Watter som pas?",
    halfway: "Dit is net halfpad om. Twee sye is nog oor.",
    oneLeft: "Een sy is nog oor. Ons het geloop tot ons terug was by die begin.",
    howMany: "Hier is die aantal sye bygetel. Ons soek net hoe ver ons geloop het.",
    onlyTimes: "Ons het langs al die sye geloop. Ons tel dus hulle lengtes bymekaar.",
    inside: "Dit tel die blokkies binne-in. Ons het om die buitekant geloop.",
    sum: (sum, total) => `${sum}. Dit is dus ${total} cm reg rondom.`,
    pairs: (first, second, total) =>
      `Sit gelyke sye saam om dit maklik te maak: ${first} en ${second}. Weer ${total}.`,
    equal: (sum) => `Al die sye is ewe lank. Vermenigvuldig is dus vinniger: ${sum}.`,
    twoFirst: (first, all) => `Tel eers twee sye bymekaar: ${first}. Dan die laaste een: ${all}.`,
    yours: "Begin by een hoek. Tel elke sy een keer by, tot jy terug is. Gelyke sye tel ook.",
    string: "'n Ander manier: 'n tou lê om die vorm. Ons trek dit reguit.",
    tapString: "Tik om een sy op 'n slag neer te lê.",
    laid: (stops) => `Elke sy maak die tou langer: ${stops}.`,
    long: (total) => `Die hele tou het een keer rondom gegaan. Die omtrek is dus ${total} cm.`,
    yoursString: "Lê jou sye agter mekaar neer, soos 'n tou. Tel een sy op 'n slag by.",
  },

  // ---------- Oppervlakte: tel blokkies ----------
  areaCount: {
    prompt: "Hoeveel blokkies bedek hierdie vorm?",
    alt: (rows, short, long) =>
      `'n Vorm van blokkies: ${rows} rye van ${short} en een ry van ${long}. Rye getel: {n}.`,
    altFull: (rows, long) => `Dieselfde vorm, volgemaak tot ${rows} rye van ${long}.`,
    rows: "Oppervlakte is hoeveel blokkies 'n vorm bedek. Ons tel ry vir ry, dan mis ons niks.",
    ask: "Die boonste rye is ewe lank. Hoeveel blokkies het een van hulle?",
    bottom: "Dit is die onderste ry. Dié een is 1 langer. Kyk na die boonste ry.",
    howManyRows: "Dit is hoeveel rye daar is. Tel die blokkies in een ry.",
    inRow: (short) => `Elke boonste ry het ${short}. Ons hoef dus nie elke blokkie te tel nie.`,
    tapRow: "Tik op elke ry om dit te tel.",
    total: (top, sum) => `Die boonste rye: ${top}. Dan die onderste ry: ${sum}.`,
    yours: "Is al jou rye ewe lank? Vermenigvuldig dan. As een langer is, tel dit apart by.",
    altPlain: (rows, cols) => `${rows} rye van ${cols} blokkies. Rye getel: {n}.`,
    altUp: (cols, rows) => `${cols} kolomme van ${rows} blokkies. Kolomme getel: {n}.`,
    askRow: "Hoeveel blokkies is daar in een ry?",
    countAgain: "Sit jou vinger op die eerste blokkie. Tel net daardie ry.",
    everyRow: (n) => `Elke ry het ${n}. Ons hoef dus nie elke blokkie te tel nie.`,
    rowsOf: (rows, n, sum) => `${rows} rye van ${n}: ${sum}.`,
    yoursPlain: "Hoeveel blokkies is daar in een van jou rye? Hoeveel rye is daar? Vermenigvuldig.",
    columns: "'n Ander manier: tel van bo na onder, een kolom op 'n slag.",
    tapColumn: "Tik op elke kolom om dit te tel.",
    columnsOf: (cols, n, sum) => `${cols} kolomme van ${n}: ${sum}.`,
    bothWays: (sum) => `Dit is dieselfde blokkies, dus is die antwoord dieselfde: ${sum}.`,
    yoursColumns:
      "Hoeveel blokkies is daar in een van jou kolomme? Hoeveel kolomme is daar? Vermenigvuldig.",
    fill: "'n Ander manier: maak die leë hoek vol. Dan is al die rye ewe lank.",
    tapFill: "Tik om die hoek vol te maak.",
    full: (sum) => `Nou is dit 'n hele reghoek: ${sum}.`,
    away: (missing, sum) => `Maar ${missing} van daardie blokkies is nie ons s'n nie: ${sum}.`,
    yoursFill:
      "Maak joune 'n hele reghoek en maal. Was daar 'n leë hoek? Trek daardie blokkies weer af.",
  },

  // ---------- Oppervlakte van 'n reghoek en 'n driehoek ----------
  area: {
    altRows: (l, b) => `'n Reghoek van ${l} by ${b} cm wat vol blokkies van 1 cm word.`,
    altPieces: (l, b) => `'n Reghoek van ${l} by ${b} cm, in twee stukke gesny.`,
    altHalf: (l, b) => `'n Driehoek met 'n basis van ${l} cm en 'n hoogte van ${b} cm.`,
    cover: "Oppervlakte is hoeveel 'n vorm bedek. Ons bedek dit met blokkies van 1 cm by 1 cm.",
    tapRow: "Tik om die eerste ry te pak.",
    row: (l) => `Die sy is ${l} cm lank. Daar pas dus presies ${l} blokkies in een ry.`,
    ask: (b, l) => `Daar is plek vir ${b} sulke rye van ${l}. Watter som tel al die blokkies?`,
    halfRound: "Dit tel net twee sye bymekaar. Ons soek al die blokkies binne-in.",
    round: "Dit is die pad om die buitekant. Ons soek die blokkies binne-in.",
    times: (b, l, sum) => `${b} rye van ${l} blokkies. Ons het dus ${sum} nodig.`,
    split: (first, second, sum) => `Breek dit op: ${first} en ${second}. Saam is dit ${sum} cm².`,
    known: (sum, all) => `${sum}. ${all} blokkies van 1 cm bedek dit dus. Ons skryf ${all} cm².`,
    yours: "Hoeveel blokkies pas langs een sy? En hoeveel sulke rye is daar? Vermenigvuldig.",
    cut: "'n Ander manier: sny die reghoek eers in twee maklike stukke.",
    tapCut: "Tik om te sny. Tik dan op elke stuk.",
    pieces: (l, one, two, first, second) =>
      `${l} cm is ${one} cm en ${two} cm. Die stukke: ${first} en ${second}.`,
    together: (sum) => `Die stukke saam bedek die hele reghoek: ${sum} cm².`,
    yoursCutTen: "Sny 'n lang sy in 10 en die res. Werk albei stukke uit en tel hulle bymekaar.",
    yoursCutFive: "Sny 'n lang sy in 5 en die res. Werk albei stukke uit en tel hulle bymekaar.",
    yoursCutSmall: "Joune is klein. Watter tafel is dit? Of teken die blokkies en tel ry vir ry.",
    half: "Dit is moeilik om 'n driehoek vol blokkies te pak. Ons soek dus 'n reghoek.",
    tapCopy: "Tik om dieselfde driehoek onderstebo langsaan te sit.",
    copy: (l, b) => `Twee gelyke driehoeke maak 'n reghoek van ${l} cm by ${b} cm.`,
    askHalf: (sum) => `Die reghoek is ${sum} cm². Hoeveel daarvan is ons driehoek?`,
    wholeOne: "Dit is die hele reghoek: albei driehoeke. Ons het net een.",
    twice: "Dit is twee keer die reghoek. Die driehoek is kleiner as die reghoek.",
    halfOf: (sum) => `Die driehoeke is gelyk. Ons s'n is dus die helfte: ${sum} cm².`,
    yoursHalf:
      "Vermenigvuldig eers die basis met die hoogte: dit is die reghoek. Wat is die helfte daarvan?",
    fold: "'n Ander manier: sny die boonste deel af, halfpad boontoe.",
    tapTurn: "Tik om te sny. Tik dan om die boonste stuk om te draai.",
    turned: (l, h) => `Niks gaan verlore nie. Nou is dit 'n reghoek van ${l} cm by ${h} cm.`,
    low: (sum) => `Dit is net half so hoog soos die driehoek: ${sum} cm².`,
    yoursTurn:
      "Halveer eers jou hoogte. Vermenigvuldig dit dan met die basis. (Of halveer die basis, as dit makliker is.)",
  },

  // ---------- Heelgetalle (Graad 7) ----------
  integers: {
    prompt: (a, b) => `Wat is groter: ${a} of ${b}?`,
    altLine: (a, b) => `'n Getallelyn met 0 daarop, en plekke vir ${a} en ${b}.`,
    altDegrees: (a, b) => `Twee termometers: een by ${a} grade, een by ${b} grade.`,
    leftOfZero: "Getalle met 'n minus lê links van 0. Elke tree na links is 1 minder.",
    rightOfZero: "Elke tree na regs is 1 meer. Elke tree na links is 1 minder.",
    tapLine: "Tik om albei op die lyn te sit.",
    placed: (a, b) => `Hier is ${a} en ${b}. Tel die treë van 0 af.`,
    askRight: "Watter een lê verder na regs?",
    left: (n) => `${n} lê verder na links. Elke tree na links is 1 minder.`,
    furtherLeft: (n) => `${n} is verder van 0 af, maar na links. Dit is dus minder, nie meer nie.`,
    right: (n) => `Verder na regs is altyd meer. Dus is ${n} groter.`,
    yours: "Teken 'n lyn met 0. Waar kom joune? Watter een lê verder na regs?",
    degrees: "'n Ander manier: dink aan grade. Onder 0 vries dit.",
    tapDegrees: "Tik op elke termometer om dit te laat styg.",
    bothCold: "Albei is onder 0. Hoe laer die rooi, hoe kouer is dit.",
    bothWarm: "Albei is bo 0. Hoe hoër die rooi, hoe warmer is dit.",
    coldAndWarm: "Een is onder 0 en een is bo 0.",
    warmer: (big, small) => `${big}° is warmer as ${small}°. Dus is ${big} groter.`,
    yoursDegrees: "Lees joune as grade. Op watter dag is dit warmer?",
    altJumps: (a, t) => `'n Getallelyn. Ons begin by ${a} en spring na ${t}.`,
    start: (a) => `Die eerste getal sê waar ons staan: by ${a}.`,
    askWay: "Watter kant toe gaan ons nou?",
    toLeft: "na links",
    toRight: "na regs",
    gotMore: "Na links word dit minder. Hier word dit meer.",
    gotLess: "Na regs word dit meer. Hier word dit minder.",
    addPlus: (n) => `Ons tel ${n} by. Dit word dus meer. Ons gaan na regs.`,
    addMinus: (n) =>
      `Om −${n} by te tel, is soos om R${n} skuld te kry. Dit word minder: na links.`,
    takePlus: (n) => `Ons neem ${n} weg. Dit word dus minder. Ons gaan na links.`,
    takeMinus: (n) =>
      `Om −${n} weg te neem, is soos R${n} skuld wat wegval. Dit word meer: na regs.`,
    tapJump: "Tik om te spring.",
    overZero: (one, two, t) =>
      `Eers ${one} tot by 0. Dan is daar nog ${two} oor. Ons land op ${t}.`,
    oneJump: (n, t) => `Dit is ${n} treë. Ons land op ${t}.`,
    yoursJump:
      "Staan op jou eerste getal. Gaan jy na links of na regs? As jy verby 0 gaan, stop eers daar.",
    altChips: (a, b) => `Tellers vir ${a} en vir ${b}: geel is plus 1, blou is minus 1.`,
    altTake: (a, b) => `Tellers vir ${a}. Dan word ${b} weggeneem.`,
    chips: (a) => `'n Ander manier: tellers. Geel is +1 en blou is −1. Dit is ${a}.`,
    tapPairs: (b) => `Tik om ${b} by te sit. Tik dan op die pare.`,
    tapChips: (b) => `Tik om ${b} by te sit.`,
    pairs: (n) => `+1 en −1 saam is 0. Daar val dus ${n} pare weg.`,
    sameKind: (a, b, minus) =>
      `Almal is ${minus ? "blou" : "geel"}. Niks val weg nie: ${a} en nog ${b}.`,
    left_: (n, minus, t) =>
      `Nou is daar ${n} ${minus ? "blou" : "geel"} tellers oor. Die antwoord is dus ${t}.`,
    yoursChips:
      "Is albei joune dieselfde kleur? Sit hulle saam. As dit nie so is nie, neem die pare weg.",
    tapLend: (n) => `Tik om ${n} pare van +1 en −1 by te sit.`,
    lent: (n, minus, pairs) =>
      `Ons moet ${n} ${minus ? "blou" : "geel"} tellers wegneem. Sit dus ${pairs} pare by. Elke paar is 0.`,
    tapTake: (b) => `Tik om ${b} weg te neem.`,
    took: (n, minus) => `Nou kan die ${n} ${minus ? "blou" : "geel"} tellers weg.`,
    yoursTake:
      "Is daar genoeg van daardie kleur om weg te neem? Indien nie, sit eers pare van +1 en −1 by. Wat bly?",
  },

  // ---------- Watter desimale getal is groter? ----------
  decimalOrder: {
    heads: ["E", "t", "h", "d"],
    tens: "T",
    names: ["eenhede", "tiendes", "honderdstes", "duisendstes"],
    one: ["eenheid", "tiende", "honderdste", "duisendste"],
    altTable: (a, b) => `${a} en ${b} onder mekaar, met die kommas in een lyn.`,
    altLine: (a, b) => `'n Getallelyn van ${a} tot ${b}, in tien treë gesny.`,
    under: "Skryf die kommas reg onder mekaar. Dan staan tiendes onder tiendes.",
    tapZero: "Tik om die leë plek vol te maak.",
    zeros: (a, b) => `'n Leë plek beteken 0. ${b} is net soveel as ${a}.`,
    ask: "Lees van links af. Watter plek verskil eerste?",
    theSame: (d) => `Daar het albei ${d}. Gaan een plek na regs.`,
    earlier: "Daar is 'n plek verder na links wat verskil. Dié een tel meer.",
    firstOther: (place, big, small) => `Die ${place}: ${big} is meer as ${small}.`,
    enough: (one, next, big) =>
      `1 ${one} is 10 ${next} werd. Wat daarna kom, kan dus nie inhaal nie: ${big} is groter.`,
    lastPlace: (big) => `Al die plekke daarvoor is dieselfde. Dus is ${big} groter.`,
    yours: "Sit die kommas onder mekaar. Lees van links af. Watter plek verskil eerste?",
    zoom: (a, b, one) => `'n Ander manier: kyk van ${a} tot ${b}. Elke tree is 1 ${one}.`,
    tapLine: "Tik om albei op die lyn te sit.",
    steps_: (...two) =>
      two.map(([t, k, past]) => `${t} is ${past ? "net verby" : "by"} tree ${k}.`).join(" "),
    right: (big) => `Verder na regs is meer. Dus is ${big} groter.`,
    yoursLine: "Tussen watter twee getalle lê joune? Sny daardie stuk in tien en sit albei daarop.",
  },

  // ---------- Breuk, desimale getal, persentasie ----------
  hundredths: {
    altGrid: (d, each) =>
      `'n Blok van 100 blokkies, in ${d} dele van ${each} gesny. Stappe klaar: {n}.`,
    altColoured: (h) => `'n Blok van 100 blokkies met ${h} ingekleur.`,
    altColumns: (t, o) =>
      `'n Blok van 100 blokkies. ${some(t, "kolom", "kolomme")} word ingekleur${o === "0" ? "" : `, en nog ${o} blokkies`}.`,
    altGrow: (a) => `${a}, en langsaan dieselfde hoeveelheid met 100 onder.`,
    altShrink: (a) => `${a}, stap vir stap eenvoudiger gemaak.`,
    altCents: "Een rand is 100 sent. Die hoeveelheid is daaronder in sent geskryf.",
    percentMeans: "Persent beteken: uit elke 100. Ons vat dus 'n blok van 100 blokkies.",
    hundredthMeans: "'n Blok van 100 blokkies is die hele. Elke klein blokkie is dus 1 honderdste.",
    askPart: (d) => `Verdeel die 100 blokkies in ${d} gelyke dele. Hoeveel is in elke deel?`,
    takenAway: (d) => `Hier is ${d} afgetrek. Ons verdeel in ${d} gelyke dele.`,
    thatIsParts: "Dit is hoeveel dele daar is. Hoeveel blokkies kry een deel?",
    tooMany: (d, n) => `${d} dele van ${n} is meer as 100 blokkies.`,
    perPart: (sum, one) => `${sum}. Elke deel het ${one} blokkies.`,
    tapParts: (n) => (n === "1" ? "Tik om 1 deel in te kleur." : `Tik om ${n} dele in te kleur.`),
    colour: (n, one, sum) => `${n} dele van ${one} blokkies: ${sum}.`,
    colourOne: (one) => `Ons het 1 deel nodig. Dit is ${one} blokkies.`,
    isPercent: (h, p) => `${h} van die 100 blokkies is ingekleur. Dit is ${p}.`,
    isDecimal: (h, d) => `${h} blokkies is ${h} honderdstes. Ons skryf dit as ${d}.`,
    isTenths: (h, t, d) => `${h} honderdstes is ${t} vol kolomme: ${t} tiendes. Ons skryf ${d}.`,
    yoursPercent:
      "Verdeel 100 in soveel dele as jou onderste getal. Vat dan soveel as jou boonste getal.",
    yoursDecimal:
      "Verdeel 100 blokkies in soveel dele as jou onderste getal. Hoeveel honderdstes vat jy?",
    makeHundred: "'n Ander manier: maak die onderste getal 100. Dan kan ons die antwoord lees.",
    tapGrow: "Tik onder. Tik dan bo.",
    grown: (below, above) => `Onder: ${below}. Bo moet dit net soveel keer groei: ${above}.`,
    readPercent: (a, p) => `${a} beteken soveel uit 100. Dit is dus ${p}.`,
    readDecimal: (a, d) => `${a} beteken soveel honderdstes. Dit is dus ${d}.`,
    yoursGrowPercent:
      "Met wat moet jy jou onderste getal maal om 100 te kry? Doen bo dieselfde. Lees dit dan as %.",
    yoursGrowDecimal:
      "Met wat moet jy jou onderste getal maal om 100 te kry? Doen bo dieselfde. Lees dan die honderdstes.",
    percentIs: (p, h) => `${p} beteken ${h} uit elke 100. Hier is 100 blokkies.`,
    decimalIs: (d, h) => `${d} is ${h} honderdstes. Hier is hulle: ${h} van die 100 blokkies.`,
    tenthsAre: (d, t, h) =>
      `${d} is ${t} tiendes: ${t} kolomme van 10. Dit is ${h} van 100 blokkies.`,
    tapGroups: "Tik om gelyke groepe te teken.",
    groups: (g, d) => `Groepe van ${g} pas presies. Die hele blok is ${d} sulke groepe.`,
    askPartOf: "Watter deel van die blok is ingekleur?",
    againstWhite: "Dit vergelyk ingekleur met wit. Die onderste getal tel al die groepe.",
    whiteOnes: "Dit is die wit groepe. Ons soek die ingekleurdes.",
    upsideDown: "Dit is onderstebo. Al die groepe saam hoort onder.",
    partOf: (n, d, a) => `${n} van die ${d} groepe is ingekleur. Dit is dus ${a}.`,
    partOfOne: (d, a) => `1 van die ${d} groepe is ingekleur. Dit is dus ${a}.`,
    yoursFromPercent: "Hoeveel uit 100 is joune? Watter gelyke groepe pas in albei getalle?",
    yoursFromDecimal: "Hoeveel honderdstes is joune? Watter gelyke groepe pas in albei getalle?",
    divide: (x, a) => `'n Ander manier: ${x} is ${a}. Nou maak ons daardie getalle kleiner.`,
    tapDivide: "Tik om te deel.",
    divided: (by) =>
      `Ons deel bo en onder deur ${by.length > 1 ? `dieselfde getal: deur ${by.join(", dan deur ")}` : by[0]}. Dit bly dus ewe veel.`,
    nothingMore: (n, d, a) => `Geen getal groter as 1 pas in ${n} en in ${d} nie. Klaar: ${a}.`,
    yoursDivide: "Skryf joune oor 100. Watter getal pas in albei? Deel tot niks meer pas nie.",
    startDecimal: (d, t, o) =>
      `${d} is ${some(t, "tiende", "tiendes")} en ${some(o, "honderdste", "honderdstes")} van 'n hele blok.`,
    startTenths: (d, t) => `${d} is ${t} tiendes van 'n hele blok.`,
    tapColumns: "Tik om die kolomme in te kleur, en dan die blokkies.",
    tapOnlyColumns: "Tik om die kolomme in te kleur.",
    columns: (t, o, sum) =>
      `${some(t, "kolom", "kolomme")} van 10 en nog ${some(o, "blokkie", "blokkies")}: ${sum}.`,
    columnsOnly: (t, h) => `${t} kolomme van 10 blokkies. Dit is ${h} blokkies.`,
    askPercent: "Watter persentasie van die blok is ingekleur?",
    askDecimal: "Hoe skryf ons dit as 'n desimale getal?",
    overWhole: "100% is die hele blok. Net 'n deel van ons s'n is ingekleur.",
    onlySquares: (t) => `Dit is net ${t} blokkies. Ons het ${t} vol kolomme.`,
    countSquares: (h) => `Persent tel die blokkies uit 100. Ons het ${h} daarvan.`,
    moreThanOne: (t) =>
      `Dit is ${some(t, "hele blok", "hele blokke")} en meer. Ons het nie eens 1 hele blok nie.`,
    noTenths: (t) => `Dit sê 0 tiendes. Maar ${some(t, "vol kolom", "vol kolomme")} is ingekleur.`,
    yoursToPercent: "Hoeveel honderdstes het joune? Dit is hoeveel uit 100.",
    yoursToDecimal: "Hoeveel kolomme van 10 het joune? Dit is die tiendes, reg ná die komma.",
    money: "'n Ander manier: dink aan 1 rand. Dit is 100 sent.",
    tapCents: "Tik om dit in sent te verander, en terug.",
    centsOf: (h) => `Soveel van 'n rand is ${h} sent. Persent tel die sent uit elke 100.`,
    percentOfRand: (h) => `Van elke 100 sent vat ons ${h}. Dit is ${h} sent.`,
    randWhole: (d, short) =>
      short
        ? `In rand is dit ${d}. 'n 0 aan die einde verander niks nie. Dus: ${short}.`
        : `In rand is dit ${d}. Dit is die desimale getal.`,
    yoursMoneyPercent: "Lees joune as rand. Hoeveel sent uit 100 is dit?",
    yoursMoneyDecimal: "Lees joune as sent. Hoe skryf jy dit in rand, met 'n komma?",
  },

  // ---------- Vierkantsgetalle, derdemagte en wortels ----------
  powers: {
    altRows: (n) => `Rye van ${n} blokkies onder mekaar. Rye bygesit: {n}.`,
    altGrow: (n) => `'n Vierkant van blokkies wat groei tot elke sy ${n} is.`,
    altLayers: (n) => `'n Vierkant wat rand vir rand groei tot elke sy ${n} is.`,
    altCube: (n) => `Lae van ${n} by ${n} blokke bo-op mekaar. Lae bygesit: {n}.`,
    altTries: "Getalle wat een vir een probeer word.",
    altWork: "Die som, een reël op 'n slag.",
    squareName: (n) =>
      `Die klein 2 sê: gebruik ${n} twee keer in 'n vermenigvuldigsom. Dit maak 'n vierkant.`,
    askSmall: (n, small) => `Watter som beteken ${n}${small}?`,
    notDouble: (n, sum) => `Dit is ${n} twee keer bymekaargetel: net ${sum}, net twee rye.`,
    notPlus: "Die klein 2 word nie bygetel nie. Dit sê hoeveel keer ons die getal gebruik.",
    squareMeans: (sum) => `${sum}: net soveel rye as wat daar blokkies in 'n ry is.`,
    tapRows: "Tik om die rye by te sit.",
    rows: (n, sum) => `${n} rye van ${n}: ${sum}.`,
    yoursSquare: "Hoeveel rye het joune? En hoeveel is in elke ry? Vermenigvuldig.",
    knownSquare: (sum) => `'n Ander manier: begin met 'n vierkant wat jy ken: ${sum}.`,
    tapGrow: "Tik om dit een groter te maak.",
    grow: (n) => `'n Nuwe kolom van ${n}, 'n nuwe ry van ${n}, en 1 in die hoek.`,
    grown: (sum, n) => `${sum}. Nou is elke sy ${n}.`,
    yoursGrow: "Watter vierkant net onder joune ken jy? Tel sy sy twee keer by, en nog 1.",
    rootBack: (nn) => `Die teken √ vra terug: watter getal maal homself maak ${nn}?`,
    askRoot: (root) => `Wat vra ${root}? In elke blokkie kom dieselfde getal.`,
    notHalf: "Dit is die helfte daarvan. 'n Vierkant is 'n getal maal homself.",
    alreadySquare: (nn) => `${nn} is klaar die hele vierkant. Ons soek sy sy.`,
    rootMeans: (nn) => `Die sy maal homself moet ${nn} wees.`,
    tapTry: "Tik om getalle te probeer.",
    tried: (low, lowSquare, n, nn) =>
      `Met ${low} kry ons ${lowSquare}: te min. Met ${n} kry ons presies ${nn}.`,
    found: (root, n) => `Dus: ${root} is ${n}.`,
    yoursRoot:
      "Raai 'n getal en maal dit met homself. Te veel of te min? Probeer die volgende een.",
    build: (nn) => `'n Ander manier: bou 'n vierkant tot dit ${nn} klein blokkies het.`,
    tapLayer: "Tik om 'n nuwe rand om te sit.",
    built: (nn) => `Elke rand maak die vierkant een groter. Stop by ${nn}.`,
    sideIs: (n, root) => `Tel een sy: ${n} blokkies. Dus is ${root} gelyk aan ${n}.`,
    yoursBuild:
      "Teken 'n vierkant en maak dit groter. Hoe lank is die sy as dit genoeg blokkies het?",
    cubeName: (n) =>
      `Die klein 3 sê: gebruik ${n} drie keer in 'n vermenigvuldigsom. Dit maak 'n kubus.`,
    notTriple: (n, sum) => `Dit is ${n} drie keer bymekaargetel: net ${sum}.`,
    onlyLayer: "Dit is net een laag. 'n Kubus is ook hoog.",
    cubeMeans: (sum) => `${sum}: lank, breed en hoog.`,
    tapLayers: "Tik om die lae by te sit.",
    layers: (n, nn, sum) => `Een laag het ${nn} blokke. Met ${n} lae: ${sum}.`,
    yoursCube: "Hoeveel blokke lê in een laag van joune? En hoeveel lae is daar?",
    twoSteps: (sum) => `'n Ander manier: doen ${sum} stap vir stap, nie alles gelyk nie.`,
    tapLines: "Tik om dit reël vir reël te doen.",
    inSteps: (nn, tens, ones) =>
      `Eers die vierkant: ${nn}. Breek ${nn} dan op in ${tens} en ${ones}.`,
    inStepsSmall: (nn, n) => `Eers die vierkant: ${nn}. Dan nog een keer maal ${n}.`,
    together: (sum, cube, all) => `Saam: ${sum}. Dus is ${cube} gelyk aan ${all}.`,
    soIs: (cube, all) => `Dus is ${cube} gelyk aan ${all}.`,
    yoursTwoSteps:
      "Vermenigvuldig eers twee van hulle. Vermenigvuldig daardie antwoord dan nog een keer. Breek dit op as dit groot is.",
    cubeRootBack: (n) =>
      `Die teken ∛ vra terug: watter getal maak ${n} as jy dit drie keer gebruik?`,
    twoOnly: "Dit is 'n vierkant: net lank en breed. Die klein 3 vra ook vir hoog.",
    notThird: "Dit is 'n derde daarvan. 'n Kubus is 'n vermenigvuldigsom.",
    cubeRootMeans: (n) => `Dieselfde getal, drie keer in 'n vermenigvuldigsom, moet ${n} wees.`,
    triedCubes: (n, all) => `Ons stop by ${n}, want dit maak presies ${all}.`,
    yoursCubeRoot:
      "Begin met 'n klein getal en gebruik dit drie keer. Te min? Probeer die volgende getal.",
    test: (n, all) => `'n Ander manier: toets 'n getal deur te deel. Kom ons toets ${n} op ${all}.`,
    threeTimes: (n) => `Ons kon presies drie keer deur ${n} deel, en ons eindig by 1.`,
    yoursTest: "Raai 'n getal. Deel joune drie keer daardeur. Eindig jy by 1? Dan is dit reg.",
  },

  // ---------- 'n Produk van priemfaktore ----------
  primes: {
    altTree: (n) =>
      `'n Boom wat ${n} in faktore verdeel. Priemgetalle is in 'n geel sirkel. Verdeel: {n}.`,
    altLadder: (n) => `${n} deur priemgetalle gedeel, reël vir reël.`,
    split: (n) =>
      `'n Priemgetal het net 1 en homself as faktore. Ons verdeel ${n} tot net priemgetalle oor is.`,
    tapSplit: "Tik om 'n getal in twee faktore te verdeel.",
    first: (sum) => `${sum}. Enige twee faktore is goed om mee te begin.`,
    askDone: "Is ons klaar?",
    yes: "ja",
    no: "nee",
    canSplit: (n) => `Kyk na ${n}. Ander getalle as 1 en ${n} pas daarin.`,
    cannot: "Kyk weer: pas iets anders as 1 en homself in hierdie twee?",
    notDone: (xs) =>
      `${xs.join(" en ")} is nie ${xs.length > 1 ? "priemgetalle" : "'n priemgetal"} nie. Ons verdeel dus verder.`,
    isDone: (a, b) => `${a} en ${b} is albei priemgetalle. Niks kan verder verdeel word nie.`,
    allPrime: (ps) => `Die geles is almal priemgetalle: ${ps.join(", ")}.`,
    product: (sum) =>
      `Vermenigvuldig om te kontroleer: ${sum}. Elkeen tel, ook as dit weer voorkom.`,
    yours:
      "Kontroleer twee dinge: is elke getal daarin 'n priemgetal? Vermenigvuldig hulle. Kry jy jou getal?",
    ladder: "'n Ander manier: deel aanhoudend deur die kleinste priemgetal wat pas: 2, 3, 5, 7 ...",
    tapDivide: "Tik om te deel.",
    divided: (p) =>
      `Ons begin met ${p}. As 'n priemgetal nie meer pas nie, probeer die volgende. Stop by 1.`,
    collected: (sum) => `Die getalle waardeur ons gedeel het, is die priemfaktore: ${sum}.`,
    yoursLadder:
      "Deel deur 2 solank dit pas. Probeer dan 3, 5, 7, 11 … Is die laaste getal 'n priemgetal? Stop dan.",
  },

  // ---------- Skuif, spieël of draai ----------
  moves: {
    prompt: "Hoe het die blou vorm by die geel plek gekom?",
    alt: "'n Blou vorm soos 'n L, en dieselfde vorm in geel: waarheen dit gegaan het.",
    altPaper: "'n Stuk deurskynende papier met die blou vorm daarop, oor die geel vorm gelê.",
    three:
      "'n Vorm kan skuif, draai of omslaan. Dit bly ewe groot. Kyk dus watter kant toe dit wys.",
    askSame: "Staan die geel een net soos die blou een?",
    yes: "ja",
    no: "nee",
    lookSame: "Kyk na die voet onderaan. By albei wys dit na dieselfde kant.",
    lookOther: "Kyk na die voet onderaan. Dit wys nie na dieselfde kant nie.",
    sameWay: "Dit wys na dieselfde kant. Dit het dus nie gedraai of omgeslaan nie.",
    otherWay: "Dit wys na 'n ander kant. Dit het dus nie net geskuif nie.",
    askHow: "Hoe kan die blou een daar kom?",
    turning: "deur te draai, soos 'n wiel",
    flipping: "deur om te slaan, soos 'n bladsy",
    notFlip: "As dit omgeslaan het, sou dit nog regop staan. Hierdie een lê op sy sy.",
    notTurn:
      "As dit gedraai het, sou dit nie regop staan nie. Hierdie een staan regop, maar die voet wys terug.",
    byTurning: "Dit lê nou op sy sy. Dit het dus gedraai.",
    byFlipping:
      "Dit is soos 'n prentjie in 'n spieël: links het regs geword. Dit het dus omgeslaan.",
    tapMove: "Tik om dit te laat beweeg.",
    watch: {
      translation: (name) => `Elke hoek gaan ewe ver, na dieselfde kant: ${name}.`,
      rotation: (name) => `Dit gaan om een punt, die oranje een: ${name}.`,
      reflection: (name) => `Dit gaan oor die stippellyn, soos 'n bladsy: ${name}.`,
    },
    yours:
      "Wys dit na dieselfde kant? Geskuif. Soos 'n spieël? Omgeslaan. Anders, maar nie soos 'n spieël nie? Gedraai.",
    paper: "'n Ander manier: teken die blou vorm op deurskynende papier. Beweeg die papier.",
    tapPaper: "Tik om die papier te beweeg.",
    slid: "skuif",
    turned: "skuif en draai",
    flipped: "draai die papier om",
    fits: {
      translation: "Dit pas dadelik, sonder om die papier te draai.",
      rotation: "Net skuif pas nie. As ons die papier draai, pas dit.",
      reflection: "Skuif en draai pas nie. Die papier moet omgedraai word, agterkant bo.",
    },
    so: (name) => `Wat ons met die papier gedoen het, het die vorm gedoen: ${name}.`,
    yoursPaper: "Teken joune op dun papier. Wat moet jy met die papier doen sodat dit pas?",
  },
};
