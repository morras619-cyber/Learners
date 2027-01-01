/**
 * DRAFT Afrikaans lessons for finding, comparing and stage directions (kinds-scan.ts), not yet read
 * by a teacher or a first-language reader.
 */
import { inPoints, SAYS_A_LINE } from "./kinds-scan";
import { card, inTheText, mixed, tell, tryOut, type WordLesson } from "./lesson";

const band = "4-7";
const TIMES = /\b(helfte|dubbel|keer soveel)\b/i;
const MOST = /\b(warmste|droogste)\b/i;

export const SCAN_LESSONS_AF: WordLesson[] = mixed([
  {
    kind: "read-find",
    band,
    when: inPoints,
    prompt: "Hoe lank moet die gom droog word?",
    steps: [
      tell(
        "Hierdie teks het genommerde punte. Jy hoef nie elke woord te lees nie. Kies een soekwoord.",
        "Hoe lank moet die [gom] droog word?",
      ),
      inTheText("Laat jou oë teen die punte afgly. Watter een gee die antwoord?", [
        card(
          "1. Sny die boks oop en druk dit 'n minuut lank plat.",
          false,
          "'n Tyd, maar geen gom nie.",
        ),
        card(
          "2. Smeer gom aan die vier rande.",
          false,
          "Gom, maar nog geen tyd nie. Kyk na die volgende een.",
        ),
        card(
          "3. Wag tien minute tot dit droog is.",
          true,
          "'Dit' is die gom. Tien minute is 'n tyd.",
        ),
        card("4. Verf die buitekant.", false, "Dit is wat jy daarna doen."),
      ]),
      tell(
        "Die woord gom was in punt 2. Die antwoord was net daaronder. Lees een punt verder.",
        "2. ... [gom] ...",
        "3. Wag [tien minute] ...",
      ),
      tell("Nou jy. Kies jou soekwoord. Lees dan ook die punte net voor en net ná daardie woord."),
    ],
  },
  {
    kind: "read-compare",
    band,
    when: (q) => !TIMES.test(q.prompt) && !MOST.test(q.prompt),
    prompt: "Waar of onwaar: Die biblioteek het Maandag minder boeke uitgeleen as Vrydag.",
    steps: [
      tell(
        "Watter twee dinge word vergelyk? Watter woord vergelyk hulle?",
        "[Maandag] ... [minder] as ... [Vrydag]",
      ),
      {
        ...tryOut("Watter twee getalle het jy nodig?", [
          card("34 en 28", true, "Ja. Maandag is 34 en Vrydag is 28. Net hierdie twee tel."),
          card("41 en 28", false, "41 is Woensdag. Die sin sê niks van Woensdag nie."),
          card("34 en 41", false, "41 is Woensdag. Watter dag kom ná 'as'?"),
        ]),
        show: ["Maandag: 34   Woensdag: 41", "Vrydag: 28"],
      },
      tell("Sit die getalle in die sin, in dieselfde volgorde.", "[34] is minder as [28]?"),
      tell(
        "34 is meer as 28, nie minder nie. Hierdie sin is dus onwaar.",
        "Die regte getalle, maar die verkeerde vergelyking.",
      ),
      tell("Nou jy. Sit jou twee getalle in die sin, in volgorde. Is die sin waar?"),
    ],
  },
  {
    kind: "read-compare",
    band,
    when: (q) => TIMES.test(q.prompt),
    prompt: "Waar of onwaar: Die winkel het drie keer soveel pasteie as broodrolletjies verkoop.",
    steps: [
      tell(
        "Soek die twee getalle. Soek dan die woorde wat vir jou 'n som gee.",
        "pasteie: 24   broodrolletjies: 8",
        "[drie keer soveel]",
      ),
      tryOut("Wat kan jy uitwerk om dit na te gaan?", [
        card(
          "3 × 8",
          true,
          "Ja. Drie keer die broodrolletjies gee 24, en dit is die getal pasteie.",
        ),
        card("24 - 8", false, "Dit sê hoeveel meer. Die sin sê hoeveel keer."),
        card("24 + 8", false, "Dit sê hoeveel altesaam. Niemand het dit gevra nie."),
      ]),
      tell(
        "24 is dieselfde as die getal pasteie. Hierdie sin is dus waar.",
        "dubbel = 2 keer",
        "die helfte = deel deur 2",
        "drie keer soveel = 3 keer",
      ),
      tell("Nou jy. Werk dit eers uit. Vergelyk dan jou getal met die een in die teks."),
    ],
  },
  {
    kind: "read-compare",
    band,
    when: (q) => MOST.test(q.prompt),
    prompt: "Waar of onwaar: Dinsdag was die winderigste dag van die week.",
    steps: [
      tell(
        "'n Woord met -ste kies net een dag uit. Soek jy die grootste of die kleinste getal?",
        "winderig[ste] = die meeste wind = die grootste getal",
      ),
      {
        ...tryOut("Kyk na elke getal. Watter dag het die meeste wind gehad?", [
          card("Maandag", false, "15 lê in die middel. Twee dae het meer gehad."),
          card("Dinsdag", false, "30 is groot, maar het jy na elke dag gekyk?"),
          card(
            "Donderdag",
            true,
            "35 is die grootste getal. Dit kan op enige plek in die lys staan.",
          ),
        ]),
        show: ["Maandag: 15   Dinsdag: 30", "Woensdag: 10   Donderdag: 35"],
      },
      tell(
        "Die teks wys Donderdag, maar die sin sê Dinsdag. Dit is dus onwaar.",
        "die teks: [Donderdag]",
        "die sin: [Dinsdag]",
      ),
      tell("Nou jy. Grootste of kleinste? Kyk na elke getal. Kyk dan watter naam daarby staan."),
    ],
  },
  {
    kind: "stage-notes",
    band,
    when: (q) => !SAYS_A_LINE.test(q.prompt),
    prompt: "Hoekom het 'n toneelstuk woorde tussen hakies?",
    steps: [
      tell(
        "Hier is een reël uit 'n toneelstuk. Lees dit asof jy op 'n verhoog staan.",
        "SIPHO (fluister): Is hier iemand?",
      ),
      tryOut("Wat hoor die gehoor wanneer Sipho praat?", [
        card("Is hier iemand?", true, "Net dit. Dit kom ná die dubbelpunt."),
        card("Fluister. Is hier iemand?", false, "Probeer dit. Sou 'n bang seun 'fluister' sê?"),
        card("Sipho. Is hier iemand?", false, "Sy naam wys net wie se beurt dit is."),
      ]),
      tell(
        "Wie het dan die woord tussen hakies nodig? Sipho lees dit, en dan maak hy sy stem sag.",
        "(fluister) → jy hoor 'n sagte stem",
        "(waai) → jy sien hoe hy waai",
        "Niemand hoor die woorde tussen hakies nie.",
      ),
      tell("Nou jy. Lees jou reël in jou kop. Wat sou jy hoor, en wat sou jy sien?"),
    ],
  },
  {
    kind: "stage-notes",
    band,
    when: (q) => SAYS_A_LINE.test(q.prompt),
    prompt: "Hoe moet die akteur wat Ouma speel, sê: 'Wie het die hek oopgelos?'",
    steps: [
      tell(
        "Soek eers die reël in die toneelstuk. Kyk dan na die woorde net daarvoor.",
        "OUMA [(kwaai)]: Wie het die hek oopgelos?",
        "MUSA (kyk af): Dit was ek, Ouma.",
      ),
      tryOut("Hoe moet Ouma klink?", [
        card("kwaad", true, "Ja. Die hakies in Ouma se eie reël sê dit."),
        card("skaam", false, "Musa kyk af. Dit is sy reël, nie hare nie."),
        card("vaak", false, "Niks in haar reël sê dit nie."),
      ]),
      tell(
        "Kyk of die hakies by dieselfde persoon hoort. Sê dan die reël so.",
        "OUMA ( ... ): haar reël",
      ),
      tell(
        "Nou jy. Soek jou reël en lees die hakies daarin. Sê dan net die gesproke woorde hardop.",
      ),
    ],
  },
]);
