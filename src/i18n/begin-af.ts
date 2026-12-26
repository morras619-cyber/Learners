/**
 * DRAFT Afrikaans words for "Wys my hoe" when no example is safe. Same shape as begin-en.ts, written
 * as Afrikaans. Needs a first-language Afrikaans reader and a teacher.
 */
import type { BeginMessages } from "./begin-en";

export const beginAf: BeginMessages = {
  oneMore: (n) => [
    "Een meer beteken die volgende getal wanneer jy tel.",
    `Begin by ${n} en tel een aan.`,
  ],
  oneLess: (n) => [
    "Een minder beteken die getal net daarvoor as jy tel.",
    `Begin by ${n} en tel een terug.`,
  ],
  more: (n) => [
    "Steek 'n vinger op vir elke een wat bykom.",
    `Begin by ${n}. Tel aan, een getal vir elke vinger.`,
  ],
  less: (n) => [
    "Steek 'n vinger op vir elke een wat jy wegneem.",
    `Begin by ${n}. Tel terug, een getal vir elke vinger.`,
  ],
  countOn: (row, last) => [
    `Sê die getalle hardop: ${row}. Hoe ver is dit van elkeen na die volgende een?`,
    `Maak weer so 'n sprong van ${last} af.`,
  ],
  countAll: [
    "Raak een keer aan elke prentjie. Sê elke keer een getal.",
    "Die laaste getal wat jy sê, wys hoeveel daar is.",
  ],
  countSticks: [
    "Soek eers die groot bondels, dan die kleintjies, en dan die los stokkies.",
    "Die vraag sê hoeveel stokkies in elke soort bondel is. Tel van die grotes af aan.",
  ],
  goRoundSides: "Sit jou vinger op een sy. Gaan om die vorm en tel elke sy een keer.",
  goRoundCorners: "Sit jou vinger op een hoek. Gaan om die vorm en tel elke hoek een keer.",
  groupsAgain: "Tel een groep of ry op 'n slag by. Stop as niks oor is nie.",
  nextStage: "Doen dit totdat jy by die stap is waarna die vraag vra. Tel dan alles.",
  mode: "Kyk na elke getal. Watter een sien jy meer as die ander?",
  median:
    "Sit hulle eers in volgorde. Trek dan aan elke kant een dood, totdat die middelste oorbly.",
  mean: "Verdeel die totaal dan gelykop tussen al die getalle.",
  rightAngle: "'n Regte hoek is die hoek van 'n bladsy. Hoeveel grade is dit?",
  share: [
    "Gee elke kind 1. Gee dan elke kind nog 1. Hou so aan.",
    "Is daar te min vir nog 'n rondte? Stop. Tel wat een kind het.",
  ],
  fractionOf: (n) => [
    `Verdeel ${n} in gelyke dele. Die naam van die breuk sê hoeveel dele.`,
    "Die boonste getal sê hoeveel van daardie dele jy neem. Tel wat daarin is.",
  ],
  wordFraction: (n) => [
    `Verdeel ${n} in gelyke dele. Die naam van die breuk sê hoeveel dele.`,
    "Die eerste woord van die breuk sê hoeveel van daardie dele jy neem. Tel wat daarin is.",
  ],
  unitFraction: (n) => [
    `Verdeel ${n} in gelyke dele. Die naam van die breuk sê hoeveel dele.`,
    "Tel wat in een deel is.",
  ],
  smallerParts: (cut) => [
    cut,
    "Sny elke deel in die kleiner dele. Tel hoeveel klein dele ingekleur is.",
  ],
  drawFraction: (n, d) => `Teken 'n hele. Verdeel dit in ${d} gelyke dele. Kleur ${n} daarvan in.`,
  drawAny: "Teken 'n hele. Verdeel dit in gelyke dele en kleur die breuk in wat jy ken.",
  allSmallParts: (cut) => [
    cut,
    "Sny elke deel in gelyke kleiner dele, totdat soveel ingekleur is as wat die boonste getal sê.",
    "Tel al die klein dele in die hele.",
  ],
  percent: (p) => [
    `% beteken uit elke honderd. Hoeveel keer pas ${p} in die hele honderd?`,
    "Verdeel die bedrag in soveel gelyke dele. Kyk na een deel.",
  ],
  percentStep: (p) => [
    "% beteken uit elke honderd. Verdeel die bedrag in honderd gelyke dele: dit is 1%.",
    `Neem soveel van daardie dele as wat ${p} sê.`,
  ],
  pie: (name) => [
    "Die sirkel is al die leerders. Verdeel hulle gelykop tussen die dele.",
    `Tel die dele vir ${name}. Tel die leerders in daardie dele bymekaar.`,
  ],
  codeBreaker: [
    "In die eerste reël is al die vorms dieselfde. Verdeel die totaal gelykop tussen hulle.",
    "Sit daardie getal in die tweede reël. Wat oorbly, is die ander vorm.",
  ],
  round: [
    "Soek die twee ronde getalle waartussen jou getal lê.",
    "Soek die getal halfpad tussen hulle. Voor halfpad: gaan af. Halfpad of verby: gaan op.",
  ],
  roundDone: [
    "'n Afgeronde getal eindig op nulle: soveel as die getal waarna jy afrond.",
    "Kyk na die einde van jou getal. Is daar nog iets om te verander?",
  ],
  tally: [
    "Elke bondel het vier strepies en een wat dwars lê. Tel die strepies in die bondels.",
    "Tel dan die los strepies by.",
  ],
  tallyMore: "Doen dit vir albei. Kyk dan hoeveel meer die groter een het.",
  week: [
    "Sê die dae in volgorde. Begin by Maandag en steek 'n vinger op vir elke dag.",
    "Stop net voordat jy weer Maandag sê. Tel jou vingers.",
  ],
  year: [
    "Sê die maande in volgorde. Begin by Januarie en maak 'n strepie vir elke maand.",
    "Stop net voordat jy weer Januarie sê. Tel jou strepies.",
  ],
  day: [
    "Die kort wyser gaan twee keer per dag om: een keer voor die middag, een keer daarna.",
    "Tel die ure in een rondte. Verdubbel dit dan.",
  ],
  marks: [
    "Kyk na die klein strepies om 'n horlosie. Die wyser gaan in een rondte by almal verby.",
    "Tel hulle in vywe, van een groot getal na die volgende, heeltemal om.",
  ],
  everyOne: "Is daar meer as een? Doen dit vir elkeen. Tel dan alles op.",
  kilo: (small, big) => [
    "Kilo- beteken dieselfde getal in kilometer, kilogram en kiloliter. Watter een ken jy?",
    `Sê hoeveel ${small} in een ${big} pas.`,
  ],
  milli: (small, big) => [
    `'n Klein medisynelepel hou 5 ${small}. 'n Groot karton melk hou een ${big}.`,
    `Dink aan 'n meter. Hoeveel millimeter is daarin? In een ${big} is net soveel ${small}.`,
  ],
  ruler: (small, big) => [
    `Kyk na een ${big} op 'n liniaal of 'n maatband.`,
    `Tel hoeveel ${small} daarin pas.`,
  ],
  toSmall: "Doen dit vir elke groot een in die vraag, en tel op.",
  toBig: "Vergelyk dit met die getal in die vraag. Hoeveel keer pas dit daarin?",
  square: [
    "Kyk eers na die sye. Hoeveel is daar? Is hulle almal ewe lank?",
    "Kyk dan na die hoeke. Pas die hoek van 'n bladsy in elkeen?",
  ],
  factor: [
    "'n Faktor pas presies in die getal, met niks oor nie.",
    "Probeer elke keuse. Kan jy gelyke groepe daarvan maak, met niks oor nie?",
  ],
  triangleArea: [
    "Teken 'n reghoek om die driehoek, met dieselfde basis en dieselfde hoogte.",
    "Die driehoek bedek die helfte van daardie reghoek. Bereken eers die reghoek en neem dan die helfte.",
  ],
  volume: [
    "Volume sê hoeveel klein kubusse die boks vol maak. Pak die onderste laag: lengte × breedte.",
    "Die hoogte sê hoeveel lae daar is. Tel die kubusse in al die lae.",
  ],
  prism: {
    faces: [
      "Vlakke is die plat oppervlakke. Tel die een bo en die een onder.",
      "Gaan dan om die kante en tel elke plat oppervlak een keer.",
    ],
    edges: [
      "Rande is waar vlakke bymekaarkom. Tel hulle om die bokant, en dan om die onderkant.",
      "Tel dan dié wat van bo na onder loop.",
    ],
    vertices: [
      "Hoekpunte is die hoeke. Tel die hoekpunte om die bokant.",
      "Tel dan die hoekpunte om die onderkant.",
    ],
  },
  pyramid: {
    faces: [
      "Vlakke is die plat oppervlakke. Begin by die basis.",
      "Gaan dan om en tel elke driehoek wat van die basis af opgaan.",
    ],
    edges: [
      "Rande is waar vlakke bymekaarkom. Tel hulle om die basis.",
      "Tel dan dié wat na die punt toe opgaan.",
    ],
    vertices: [
      "Hoekpunte is die hoeke. Tel die hoekpunte om die basis.",
      "Tel dan die punt heel bo.",
    ],
  },
  anyKind: [
    "Sê in jou eie woorde wat die vraag vra. Wat weet jy al?",
    "Teken dit, of doen die eerste klein deel. Kyk dan wat nog kort.",
  ],
};
