/**
 * DRAFT Afrikaans lessons for the reading skills of kinds-comprehension.ts, not yet read by a
 * teacher or a first-language reviewer. Each has a very small text of its own and teaches a way to
 * read that works on any text: it never says anything about the child's own passage or answer.
 */
import { card, inTheText, keep, mixed, tell, tryOut, type WordLesson } from "./lesson";

const words: WordLesson = {
  kind: "read-words",
  band: "4-7",
  prompt: "Wat beteken 'gepruttel'?",
  steps: [
    tell(
      "Lees ook wat rondom die woorde staan. Dit is jou leidrade.",
      "Die bakkie het [gepruttel].",
      "Dit het twee keer geruk en gaan staan. Die tenk was leeg.",
    ),
    tryOut("Sit elke betekenis in die plek van 'gepruttel'. Watter een pas nog in die storie?", [
      card(
        "kort, rukkerige geluide gemaak",
        true,
        "Die bakkie het kort, rukkerige geluide gemaak en toe gaan staan. Elke leidraad pas.",
      ),
      card(
        "baie vinnig gery",
        false,
        "Hoekom het dit dan geruk en gaan staan? Die leidrade sê iets anders.",
      ),
      card(
        "rooi geword",
        false,
        "'n Bakkie kan rooi wees. Maar geen leidraad hier gaan oor kleur nie.",
      ),
    ]),
    keep(
      "Pa se bene was twee nat noedels.",
      "Dit is nie regtig waar nie. Hoe is die twee eenders?",
      [
        card(
          "Albei is slap en bewerig.",
          true,
          "Sy bene kan nie stewig staan nie. Dit is wat die skrywer wil hê jy moet sien.",
        ),
        card("Albei is kos.", false, "Bene is nie kos nie! Soek iets wat van albei waar is."),
        card(
          "Pa het noedels geëet.",
          false,
          "Dan vat jy die woorde te letterlik op. Hulle sê hoe sy bene voel.",
        ),
      ],
    ),
    tell("Nou jy. Lees die sinne rondom die woorde. Probeer dan elke antwoord in hulle plek."),
  ],
};
const shows: WordLesson = {
  kind: "read-shows",
  band: "4-7",
  prompt: "Wat wys die storie oor Amina?",
  steps: [
    inTheText("Hoe voel Amina? Tik op die sinne wat 'n leidraad gee.", [
      card(
        "Amina staan voor die spanlys.",
        false,
        "Dit sê waar sy is en dat die span haar interesseer, maar nog nie hoe sy voel nie.",
      ),
      card(
        "Sy lees dit vir die vyfde keer.",
        true,
        "Vyf keer! Dit is vir haar baie belangrik. Dit is 'n leidraad.",
      ),
      card(
        "Toe spring sy op en gee vir Ouma 'n druk.",
        true,
        "Mense spring en gee drukke as iets goeds gebeur. Nog 'n leidraad.",
      ),
    ]),
    tryOut("Jy ken mense. Wat wys die leidrade?", [
      card(
        "Sy is dolbly.",
        true,
        "Sy kyk oor en oor, en spring dan van blydskap. Sy is seker in die span!",
      ),
      card(
        "Sy kan nie goed lees nie.",
        false,
        "Dit kan die vyf keer verklaar. Maar hoekom dan die druk?",
      ),
    ]),
    tell(
      "Dit werk ook vir die weer, diere en dinge.",
      "'n leidraad in die woorde of die prent",
      "+ wat ek klaar weet",
      "= wat dit wys",
    ),
    tell(
      "Nou jy. Watter woord, of deel van die prent, is die sterkste leidraad? Wat wys dit gewoonlik?",
    ),
  ],
  another: [
    keep("Sipho kyk grond toe en fluister.", "Doen dit self. Wanneer maak jy so?", [
      card(
        "as ek skaam of jammer is",
        true,
        "Jou lyf weet dit. Die woorde wys dit sonder om dit te sê.",
      ),
      card("as ek 'n wedloop gewen het", false, "Dan kyk jy op en juig. Probeer dit!"),
    ]),
    tell("Nou speel jy die woorde in jou vraag uit, of sien dit voor jou. Wat sou jy dink?"),
  ],
};
const mood: WordLesson = {
  kind: "read-mood",
  band: "4-7",
  prompt: "Wat is die stemming van die gedig oor beurtkrag?",
  steps: [
    inTheText(
      "Die stemming of atmosfeer is die gevoel wat 'n teks gee. Tik op reëls wat 'n gevoel gee.",
      [
        card("Kerse knipoog op die vensterbank,", true, "'Knipoog' is vriendelik. Dit voel warm."),
        card("Ouma neurie en die ketel sing,", true, "Neurie, sing: iemand voel tuis."),
        card(
          "die horlosie wys halfnege.",
          false,
          "Dit is net die tyd. Daar sit geen gevoel in nie.",
        ),
      ],
    ),
    tryOut("Die ligte is af. Watter stemming is dit?", [
      card("knus", true, "Knipoog, neurie, sing: warm en veilig, selfs in die donker."),
      card(
        "grillerig",
        false,
        "Donker kan grillerig wees. Maar watter woord hier maak jou bang? Nie een nie.",
      ),
      card("gejaagd", false, "Niemand is haastig nie. 'n Mens neurie rustig."),
    ]),
    tell(
      "Kyk na die woorde, nie net na die onderwerp nie. Dieselfde donker kan anders voel.",
      "Die kerse [knipoog]. → knus",
      "Die skadu's [kruip]. → grillerig",
    ),
    tell(
      "Nou jy. Lees die deel waaroor die vraag gaan. Watter woorde gee 'n gevoel? Watter antwoord pas?",
    ),
  ],
};
const setting: WordLesson = {
  kind: "read-setting",
  band: "4-7",
  prompt: "Waar en wanneer speel Themba se storie af?",
  steps: [
    tell(
      "Die ruimte (milieu) is waar en wanneer die storie afspeel. Soek leidrade vir albei.",
      "Wit ryp lê oor die kraal.",
      "Themba blaas op sy vingers en roep sy bok.",
    ),
    keep("Wit ryp lê oor die kraal.", "Watter antwoord sê waar en wanneer?", [
      card("die platteland, 'n koue dag", true, "'Kraal' sê waar. 'Ryp' sê wanneer."),
      card("Themba en sy bok", false, "Dit is wie in die storie is: die karakters."),
      card("Themba soek sy bok", false, "Dit is wat gebeur: die gebeure."),
    ]),
    tell(
      "Die teks noem nie altyd die plek of die tyd nie. Klein dingetjies verklap dit.",
      "kraal → die platteland",
      "ryp → 'n koue dag",
    ),
    tell(
      "Nou jy. Watter woorde sê waar? Is daar ook woorde wat sê wanneer? Kies wat by jou leidrade pas.",
    ),
  ],
};
const problem: WordLesson = {
  kind: "read-problem",
  band: "4-7",
  prompt: "Wat is die probleem in die storie oor die konsert?",
  steps: [
    tell(
      "Vra twee dinge: wat wil of moet iemand doen, en wat staan in die pad?",
      "Nandi moet vanaand sing.",
      "Vanoggend is haar stem weg.",
      "Mia leer die lied en sing in haar plek.",
    ),
    tryOut("Watter een is die probleem?", [
      card(
        "Nandi moet sing, maar sy het nie 'n stem nie.",
        true,
        "Sy moet sing, maar haar stem is weg. Dit staan in die pad.",
      ),
      card("Mia sing die lied.", false, "Dit is hoe die probleem opgelos word."),
      card(
        "Daar is 'n konsert.",
        false,
        "Dit is waaroor die storie gaan. Niks is nog verkeerd nie.",
      ),
    ]),
    tell(
      "Die hoofprobleem heet ook die konflik. Dit kan met iemand wees, met die natuur, of binne-in jouself.",
      "iemand wil ...",
      "maar ...",
      "of: iemand moet kies",
    ),
    tell("Nou jy. Wie wil of moet iets doen, of het iets nodig? Wat staan in die pad?"),
  ],
};
const teller: WordLesson = {
  kind: "read-teller",
  band: "4-7",
  prompt: "Wie vertel die storie oor die verlore sleutel?",
  steps: [
    keep(
      '[Ek] laat die sleutel val. "Kyk daar!" sê [my] broer.',
      "Kyk buite die aanhalingstekens. Wie vertel hier?",
      [
        card(
          "die kind wat die sleutel laat val",
          true,
          "'Ek' en 'my': die verteller is in die storie. Ons noem dit die eerste persoon.",
        ),
        card(
          "die broer",
          false,
          "Hy praat net tussen die aanhalingstekens. Die res kom nie van hom af nie.",
        ),
      ],
    ),
    keep("[Sy] laat die sleutel val. [Haar] broer lag.", "Dieselfde storie. Wie vertel dit nou?", [
      card(
        "'n stem van buite",
        true,
        "Sy, haar, hy: die verteller is nie een van hulle nie. Dit is die derde persoon.",
      ),
      card("die meisie", false, "Sy sou 'ek' en 'my' sê."),
    ]),
    tell(
      "Die skrywer en die verteller is nie altyd dieselfde nie. 'n Grootmens kan soos 'n kind vertel.",
      "ek, my, ons → iemand in die storie",
      "net hy, sy, hulle → 'n stem van buite",
    ),
    tell("Nou jy. Los wat die mense sê. Sê die verteller ek en my? Indien nie: 'n stem van buite."),
  ],
};
const summary: WordLesson = {
  kind: "read-summary",
  band: "4-7",
  prompt: "Watter sin is die beste opsomming van die storie oor die stewels?",
  steps: [
    tell(
      "'n Opsomming gee die hoofpunte van die hele teks in 'n paar woorde.",
      "Sam se stewels sit vas in die modder. Hy trek en trek.",
      "'n Boer kom verby met 'n tou.",
      "Gou is Sam los, en hulle deel 'n koeldrank.",
    ),
    tryOut("Watter een gee die hoofpunte van die hele storie?", [
      card(
        "Sam sit vas, en 'n boer help hom uit.",
        true,
        "Wie, wat verkeerd loop, en hoe dit eindig. Niks ekstra nie.",
      ),
      card(
        "Hulle deel 'n koeldrank.",
        false,
        "Net 'n klein stukkie. Daarsonder bly die storie dieselfde.",
      ),
      card("Sam kom nooit uit die modder nie.", false, "Gaan dit na: die storie sê hy is los."),
    ]),
    tell(
      "Drie toetse vir elke antwoord:",
      "Gaan dit oor die hele teks?",
      "Laat dit klein besonderhede uit?",
      "Is elke deel daarvan waar?",
    ),
    tell(
      "Nou jy. Sê in een asem waaroor jou hele teks gaan. Watter antwoord kom die naaste daaraan?",
    ),
  ],
};
const design: WordLesson = {
  kind: "read-design",
  band: "4-7",
  prompt: "Hoekom staan 'STOP!' op die swembadplakkaat in groot rooi letters?",
  steps: [
    tell("Iemand het gekies hoe dit lyk. Wat sien jy eerste?", "[STOP!]", "Stort voordat jy swem."),
    tryOut("Wat doen die groot rooi letters vir die leser?", [
      card("Jy kyk eerste daar.", true, "Al loop jy net verby, sien jy daardie een woord."),
      card(
        "Die woord word langer.",
        false,
        "Dit is steeds vier letters. Net die voorkoms verander.",
      ),
      card("Dit word 'n naam.", false, "'n Naam kry een hoofletter. Hier is die hele woord groot."),
    ]),
    tell(
      "Letters, kleure en prente doen almal 'n werk. Wat sou sonder hulle verander?",
      "GROOT LETTERS → jy sien dit raak, of hoor dit hard",
      "'n prent → jy sien waaroor dit gaan, of voel iets",
      "ander vorms of spasies → jy lees dit op 'n ander manier",
    ),
    tell("Nou jy. Dink aan gewone letters, of aan geen prent nie. Wat sou die leser dan mis?"),
  ],
};

export const COMPREHENSION_LESSONS_AF: WordLesson[] = mixed([
  words,
  shows,
  mood,
  setting,
  problem,
  teller,
  summary,
  design,
]);
