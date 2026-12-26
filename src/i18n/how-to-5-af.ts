/** Die woorde van die vyfde stel konseplesse. KI-geskryf: nog nie deur 'n onderwyser gelees nie. */
import type { HowTo5Messages } from "./how-to-5-en";

export const howTo5Af: HowTo5Messages = {
  // ---------- Omtrek ----------
  perimeter: {
    prompt: (l, b) => `'n Reghoek is ${l} cm by ${b} cm. Wat is sy omtrek in cm?`,
    alt: (l, b) => `'n Reghoek met sye van ${l}, ${b}, ${l} en ${b} cm. Sye geloop: {n}.`,
    altString: (l, b) =>
      `'n Reghoek van ${l} by ${b} cm, met 'n reguit tou daaronder. Stukke: {n}.`,
    walk: "Die omtrek is die hele pad om die buitekant. Ons loop dus langs elke sy.",
    tapSide: "Tik om langs elke sy te loop.",
    round: "Ons is terug by die begin. Ons het een keer langs elke sy geloop.",
    ask: "Hoe ver het ons geloop? Watter som pas?",
    halfway: "Dit is net halfpad om. Twee sye is nog oor.",
    inside: "Dit tel die blokkies binne-in. Ons het om die buitekant geloop.",
    sum: (sum, total) => `${sum}. Dit is dus ${total} cm reg rondom.`,
    pairs: (first, second, total) =>
      `Sit gelyke sye saam om dit maklik te maak: ${first} en ${second}. Weer ${total}.`,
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
    yours: "Is al jou rye ewe lank? Maal dan. As een langer is, tel dit apart by.",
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
    known: (sum, all) => `${sum}. So ${all} blokkies van 1 cm bedek dit. Ons skryf ${all} cm².`,
    yours: "Hoeveel blokkies pas langs een sy? En hoeveel sulke rye is daar? Maal dit.",
    cut: "'n Ander manier: sny die reghoek eers in twee maklike stukke.",
    tapCut: "Tik om te sny. Tik dan op elke stuk.",
    pieces: (l, one, two, first, second) =>
      `${l} cm is ${one} cm en ${two} cm. Die stukke: ${first} en ${second}.`,
    together: (sum) => `Die stukke saam bedek die hele reghoek: ${sum} cm².`,
    yoursCutTen: "Sny 'n lang sy in 10 en die res. Werk albei stukke uit en tel hulle bymekaar.",
    yoursCutFive: "Sny 'n lang sy in 5 en die res. Werk albei stukke uit en tel hulle bymekaar.",
    yoursCutSmall: "Joune is klein. Watter tafel is dit? Of teken die blokkies en tel ry vir ry.",
    half: "'n Driehoek is moeilik om vol blokkies te pak. Ons soek dus 'n reghoek.",
    tapCopy: "Tik om dieselfde driehoek onderstebo langsaan te sit.",
    copy: (l, b) => `Twee gelyke driehoeke maak 'n reghoek van ${l} cm by ${b} cm.`,
    askHalf: (sum) => `Die reghoek is ${sum} cm². Hoeveel daarvan is ons driehoek?`,
    wholeOne: "Dit is die hele reghoek: albei driehoeke. Ons het net een.",
    twice: "Dit is twee keer die reghoek. Die driehoek is kleiner as die reghoek.",
    halfOf: (sum) => `Die driehoeke is gelyk. Ons s'n is dus die helfte: ${sum} cm².`,
    yoursHalf: "Maal eers die basis en die hoogte: dit is die reghoek. Wat is die helfte daarvan?",
    fold: "'n Ander manier: sny die boonste stuk halfpad op af.",
    tapTurn: "Tik om te sny. Tik dan om die boonste stuk om te draai.",
    turned: (l, h) => `Niks gaan verlore nie. Nou is dit 'n reghoek van ${l} cm by ${h} cm.`,
    low: (sum) => `Dit is net half so hoog as die driehoek: ${sum} cm².`,
    yoursTurn:
      "Halveer eers jou hoogte. Maal dit dan met die basis. (Of halveer die basis, as dit makliker is.)",
  },
};
