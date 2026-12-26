/** Konsep: die Afrikaans by how-to-9-en.ts, in dieselfde vorm. Nog deur geen onderwyser nagegaan nie. */
import type { HowTo9Messages } from "./how-to-9-en";

export const howTo9Af: HowTo9Messages = {
  lines: {
    promptOne: "Is dit 'n lyn, 'n straal of 'n lynstuk?",
    altOne: "'n Reguit lyn. By 'n kolletjie hou dit op, en by 'n pyltjie gaan dit aan.",
    look: "Kyk na albei kante. 'n Kolletjie beteken stop. 'n Pyltjie beteken dit gaan vir altyd aan.",
    askSides: "Aan watter kant gaan dit vir altyd aan?",
    neither: "Aan geen kant nie",
    one: "Aan een kant",
    both: "Aan albei kante",
    lookSides: "Kyk na elke kant. By 'n kolletjie stop dit. By 'n pyltjie gaan dit aan.",
    goesOn: {
      segment: "Dit stop aan albei kante.",
      ray: "Dit stop aan een kant, en aan die ander kant gaan dit vir altyd aan.",
      line: "Dit gaan aan albei kante vir altyd aan.",
    },
    names: (segment, ray, line) =>
      `Elke soort het sy naam: ${segment}, ${ray} en ${line}. Vergelyk die kolletjies en pyltjies.`,
    askName: "Watter een van die drie lyk soos ons s'n?",
    so: (name) => `Ons s'n is dus 'n ${name}.`,
    yoursOne: "Nou jy. Kyk na albei kante. Waar stop dit, en waar gaan dit aan?",

    altThree: "Drie reguit lyne onder mekaar: met twee kolletjies, met een, en met geen nie.",
    draw: (segment) => `Nog 'n manier: teken hulle. Begin hier en stop daar: 'n ${segment}.`,
    tapOn: "Tik om aan te gaan sonder om te stop.",
    goOn: (ray, line) =>
      `Moenie aan die een kant stop nie: 'n ${ray}. Moet aan geen kant stop nie: 'n ${line}.`,
    askRuler: "Watter een kan 'n liniaal van punt tot punt meet?",
    first: "Die eerste",
    second: "Die tweede",
    third: "Die derde",
    noEnd: "Daardie een gaan vir altyd aan. Geen liniaal kom by die einde uit nie.",
    measured: (segment) =>
      `Net die ${segment} het twee eindpunte. Net daardie een het dus 'n lengte.`,
    yoursRuler: "Nou jy. Kan 'n liniaal joune van punt tot punt meet? Indien nie, begin dit êrens?",

    promptPairs: "Watter lyne is ewewydig, en watter is loodreg: paar A of paar B?",
    answerPairs: (a, b) => `A: ${a}. B: ${b}.`,
    altPairs: "Paar A: twee lyne. Paar B: twee lyne.",
    pair: (p) => `Paar ${p}`,
    two: "Twee pare lyne. Ons vra twee dinge: ontmoet hulle, en met watter hoek?",
    askNever: "Maak al die lyne langer. Watter paar ontmoet nooit nie?",
    crosses: (p) => `Die lyne van paar ${p} kruis klaar. Kyk na die ander paar.`,
    never: (p, name) =>
      `Die lyne van paar ${p} bly ewe ver van mekaar af. Hulle ontmoet nooit nie: ${name}.`,
    tapPaper: "Tik om die hoek van 'n vel papier daar neer te sit.",
    fits: (p, name) => `By paar ${p} pas die hoek presies. Dit is 'n regte hoek: ${name}.`,
    altSlant: "Twee lyne wat skuins kruis, met die hoek van 'n vel papier daarop.",
    askSlant: (name) => `Hierdie lyne kruis ook. Is dit ${name}?`,
    yes: "Ja",
    no: "Nee",
    lookPaper: "Kyk na die papier. Lê albei sy kante op 'n lyn?",
    slant: "Nee. Die hoek pas nie. Om te kruis is nie genoeg nie: dit moet 'n regte hoek wees.",
    yoursPairs: "Nou jy. Ontmoet jou lyne? As hulle ontmoet, watter hoek maak hulle?",

    altPencil: "Paar A en paar B, elkeen met 'n potlood op een van die lyne.",
    pencil: "Nog 'n manier: sit 'n potlood op een lyn, en skuif dit na die ander lyn.",
    askMove: (p) => `Paar ${p}: hoe kom die potlood op die ander lyn?`,
    slide: "Skuif dit net",
    turn: "Draai dit ook",
    lookWay: "Waarheen wys die potlood nou? Wys die ander lyn in dieselfde rigting?",
    slid: (name) => `Ons skuif dit net. Albei lyne wys in dieselfde rigting: ${name}.`,
    turned: (name) => `Dit moet 'n kwartdraai maak, en dit is 'n regte hoek: ${name}.`,
    yoursPencil: "Nou jy. Sit 'n potlood op een van jou lyne. Moet jy net skuif, of ook draai?",
  },
};
