/**
 * DRAFT Afrikaans lessons for the language concepts of Grades 4 to 7 (kinds-language.ts), not yet
 * read by a teacher. Written in Afrikaans, with Afrikaans examples and rules: not a translation of
 * the English ones.
 */
import type { Ask } from "./kinds";
import { asks } from "./kinds-language";
import {
  card,
  inOrder,
  inTheText,
  keep,
  mixed,
  tell,
  tryOut,
  type Card,
  type WordLesson,
  type WordStep,
} from "./lesson";

const young = (q: Ask) => q.grade <= 5;
const older = (q: Ask) => q.grade >= 6;
/** Every one of these must hold. */
const both =
  (...rules: ((q: Ask) => boolean)[]) =>
  (q: Ask) =>
    rules.every((r) => r(q));

// ---- beeldspraak: die voorbeeld is nooit die een wat die kind moet vind nie
const askSimile = asks("name simile", "find simile");
const askOther = (q: Ask) => !askSimile(q);
const figureTests: WordStep = tell(
  "Drie vrae help jou. Begin bo. Stop by die eerste ja.",
  "Word iets vergelyk met [soos]? → vergelyking",
  "[Is] een ding sommer 'n ander ding? → metafoor",
  "Doen 'n ding iets wat [mense] doen? → personifikasie",
);
const figureEnd = tell("Nou jy. Vra die drie vrae by elke sin wat jy sien. Stop by die eerste ja.");

/** Andersom: van die gewone betekenis na die prentjie. */
const plainFirst = (line: string, cards: Card[], ...pictures: string[]): WordStep[] => [
  keep(line, "'n Ander manier: sê dit sonder die prentjie. Wat sê dit regtig?", cards),
  tell("Kyk nou hoe die prentjie daarby gekom het.", ...pictures),
  tell("Nou jy. Wat gebeur regtig? Kyk dan hoe die prentjie daarby gekom het."),
];
const figure: WordLesson[] = [
  {
    kind: "figure",
    band: "4-7",
    prompt: "'Die hondjie volg my soos 'n skaduwee.' Watter beeldspraak is dit?",
    when: both(young, askOther),
    steps: [
      figureTests,
      tryOut("'Die hondjie volg my soos 'n skaduwee.' Toets dit. Wat is hier waar?", [
        card(
          "Iets word vergelyk met 'soos'.",
          true,
          "Die hondjie en 'n skaduwee staan langs mekaar, en 'soos' verbind hulle. Vergelyking.",
        ),
        card(
          "Die hondjie IS 'n skaduwee.",
          false,
          "Dit staan nie daar nie. Hy volg net soos een. Sonder 'soos' was dit 'n metafoor.",
        ),
        card(
          "'n Ding doen iets wat mense doen.",
          false,
          "'n Hondjie kan regtig agter jou aan loop. Daar is niks snaaks daaraan nie.",
        ),
      ]),
      tryOut("Nou verander ons dit. Waar doen 'n ding iets wat mense doen?", [
        card(
          "My skaduwee wink vir my.",
          true,
          "Net mense wink vir iemand. Nou lyk die skaduwee soos 'n mens: personifikasie.",
        ),
        card(
          "Die hondjie is my skaduwee.",
          false,
          "Hier IS hy sommer 'n skaduwee, sonder 'soos'. Dit is 'n metafoor.",
        ),
        card(
          "Die hondjie loop agter my aan.",
          false,
          "Dit is net wat gebeur. Daar is geen prentjie in die woorde nie.",
        ),
      ]),
      figureEnd,
    ],
    another: plainFirst(
      "Die hondjie volg my soos 'n skaduwee.",
      [
        card(
          "Die hondjie loop oral agter my aan.",
          true,
          "Dit is die gewone betekenis. Die skaduwee is die prentjie.",
        ),
        card("Dit word donker.", false, "Jy dink aan 'n regte skaduwee. Dit gaan oor die hondjie."),
      ],
      "volg my [soos] 'n skaduwee → vergelyking",
      "[is] my skaduwee → metafoor",
      "my skaduwee [wink] → personifikasie",
    ),
  },
  {
    kind: "figure",
    band: "4-7",
    prompt: "'Die ou yskas kla die hele nag.' Watter beeldspraak is dit?",
    when: both(young, askSimile),
    steps: [
      figureTests,
      tryOut("'Die ou yskas kla die hele nag.' Toets dit. Wat is hier waar?", [
        card(
          "'n Ding doen iets wat mense doen.",
          true,
          "Mense kla as hulle moeg is. 'n Yskas maak net geraas. Personifikasie.",
        ),
        card(
          "Iets word vergelyk met 'soos'.",
          false,
          "Soek die woord 'soos'. Dit is nie daar nie.",
        ),
        card(
          "Die yskas IS iets anders.",
          false,
          "Die sin sê wat hy doen. Dit noem hom nie 'n ander ding nie.",
        ),
      ]),
      tryOut("Nou verander ons dit. Waar word twee dinge met 'n woordjie vergelyk?", [
        card(
          "Die yskas brom soos 'n beer.",
          true,
          "'Soos' sit die yskas langs 'n beer. Nou word hulle vergelyk.",
        ),
        card(
          "Die yskas is 'n ou beer.",
          false,
          "Hier IS hy sommer 'n beer. Daar is geen 'soos' nie. Metafoor.",
        ),
        card("Die yskas raas baie.", false, "Dit is net waar. Daar is geen prentjie nie."),
      ]),
      figureEnd,
    ],
    another: plainFirst(
      "Die ou yskas kla die hele nag.",
      [
        card(
          "Die yskas maak geraas.",
          true,
          "Dit is wat regtig gebeur. Die gekla is die prentjie.",
        ),
        card("Die yskas is ongelukkig.", false, "'n Yskas voel niks nie. Dit is te letterlik."),
      ],
      "brom [soos] 'n beer → vergelyking",
      "[is] 'n ou beer → metafoor",
      "die yskas [kla] → personifikasie",
    ),
  },
  {
    kind: "figure",
    band: "4-7",
    prompt: "'Die stilte val soos 'n kombers oor die dorp.' Watter beeldspraak is dit?",
    when: both(older, askOther),
    steps: [
      figureTests,
      tryOut("'Die stilte val soos 'n kombers oor die dorp.' Watter vraag kry 'n ja?", [
        card(
          "Word iets vergelyk met 'soos'?",
          true,
          "Ja, die stilte met 'n kombers. Albei maak alles toe. Vergelyking.",
        ),
        card(
          "Is een ding sommer 'n ander ding?",
          false,
          "Die sin sê nie die stilte is 'n kombers nie. Dit val net soos een.",
        ),
        card(
          "Doen 'n ding iets wat mense doen?",
          false,
          "'n Kombers val ook, en dit is nie 'n mens nie.",
        ),
      ]),
      tryOut("Dieselfde idee, anders gesê. Waar word die stilte 'n mens?", [
        card(
          "Die stilte klop aan elke deur.",
          true,
          "Mense klop aan 'n deur. Hier doen die stilte dit. Personifikasie.",
        ),
        card(
          "Die stilte is 'n dik kombers.",
          false,
          "Hier IS dit sommer 'n kombers, sonder 'soos'. Metafoor.",
        ),
        card(
          "Dit is stil in die dorp.",
          false,
          "Dit is net wat gebeur. Daar is geen prentjie nie.",
        ),
      ]),
      tell(
        "'Soos' vergelyk nie altyd nie. Staan daar twee verskillende dinge langs mekaar?",
        "[Soos] ek gesê het, dit is stil. → geen prentjie",
      ),
      figureEnd,
    ],
    another: plainFirst(
      "Die stilte val soos 'n kombers oor die dorp.",
      [
        card(
          "Dit word oral baie stil.",
          true,
          "Dit is die gewone betekenis. Die kombers is die prentjie.",
        ),
        card(
          "Die mense gaan slaap.",
          false,
          "Jy dink aan 'n regte kombers. Dit gaan oor die stilte.",
        ),
      ],
      "val [soos] 'n kombers → vergelyking",
      "[is] 'n kombers → metafoor",
      "die stilte [klop] aan deure → personifikasie",
    ),
  },
  {
    kind: "figure",
    band: "4-7",
    prompt: "'Hierdie toets is 'n doolhof.' Watter beeldspraak is dit?",
    when: both(older, askSimile),
    steps: [
      figureTests,
      tryOut("'Hierdie toets is 'n doolhof.' Watter vraag kry 'n ja?", [
        card(
          "Is een ding sommer 'n ander ding?",
          true,
          "Die toets word 'n doolhof genoem. In albei verdwaal jy maklik. Metafoor.",
        ),
        card(
          "Word iets vergelyk met 'soos'?",
          false,
          "Lees weer. Tussen die toets en die doolhof staan net 'is'.",
        ),
        card(
          "Doen 'n ding iets wat mense doen?",
          false,
          "Die toets doen hier niks. Die sin sê net wat dit is.",
        ),
      ]),
      tryOut("Verander dit. Waar wys 'n woordjie nou dat jy vergelyk?", [
        card(
          "Die toets lyk soos 'n doolhof.",
          true,
          "Nou staan 'soos' tussen die twee. Die prentjie het gebly, die manier het verander.",
        ),
        card("Die toets lag vir my.", false, "Net mense lag vir iemand. Dit is personifikasie."),
        card("Die toets is moeilik.", false, "Dit is die gewone betekenis, sonder 'n prentjie."),
      ]),
      figureEnd,
    ],
    another: plainFirst(
      "Hierdie toets is 'n doolhof.",
      [
        card(
          "Die toets is baie moeilik.",
          true,
          "Dit is die gewone betekenis. Die doolhof is die prentjie.",
        ),
        card(
          "Ons skryf dit buite.",
          false,
          "Jy dink aan 'n regte doolhof. Dit gaan oor hoe die toets voel.",
        ),
      ],
      "lyk [soos] 'n doolhof → vergelyking",
      "[is] 'n doolhof → metafoor",
      "die toets [lag] vir my → personifikasie",
    ),
  },
];

// ---- die betekenis van 'n woord in 'n teks
/** Die woord word gevra soos dit hier gebruik word: die kind ken dalk 'n ander betekenis. */
const twoMeanings = both(older, (q) => /\bhier\b|in hierdie sin\b|in die sin\b/i.test(q.prompt));
const wordMeaning: WordLesson[] = [
  {
    kind: "word-meaning",
    band: "4-7",
    prompt: "Wat beteken 'vasgeklem'?",
    when: (q) => !twoMeanings(q),
    steps: [
      tell(
        "Hou jou vinger oor die moeilike woord. Lees wat rondom dit staan.",
        "Ouma het haar sak [ ... ].",
      ),
      inTheText("Watter sin wys die beste wat Ouma met haar sak gedoen het?", [
        card(
          "Die taxi was propvol.",
          false,
          "Dit sê hoekom sy versigtig was, nie wat sy gedoen het nie.",
        ),
        card(
          "Ouma het haar sak vasgeklem.",
          false,
          "Hier is die woord self. Soek hulp in die ander sinne.",
        ),
        card(
          "Niemand kon dit wegtrek nie.",
          true,
          "Die sak was dus in haar hande, en dit het daar gebly. Dit is jou leidraad.",
        ),
      ]),
      tryOut(
        "Probeer elkeen in die gaping. Pas dit by die leidraad?",
        [
          card("styf vasgehou", true, "Dit bly in haar hande. Dit pas."),
          card("oopgemaak", false, "Die sin klink reg, maar 'n oop sak is nie veilig nie."),
          card("verloor", false, "Dan was dit nie meer in haar hande nie."),
        ],
        "Sy het dit ___.",
      ),
      tell(
        "Toets 'n betekenis twee keer.",
        "1. Pas dit [in die sin]?",
        "2. Pas dit by [die leidraad]?",
      ),
      tell("Nou jy. Soek jou leidraad. Sit dan elke antwoord in die woord se plek."),
    ],
    another: [
      tryOut("'n Ander manier: speel dit. Jy is Ouma in die vol taxi. Wat doen jou hande?", [
        card(
          "Hulle hou die sak vas.",
          true,
          "Voel dit: jou vingers maak toe. Sê nou in jou eie woorde wat jy gedoen het.",
        ),
        card(
          "Hulle waai vir 'n vriend.",
          false,
          "Dan hang die sak los. Maar niemand kon dit wegtrek nie.",
        ),
        card(
          "Hulle soek geld.",
          false,
          "Dan is die sak oop. Dit is nie veilig in 'n vol taxi nie.",
        ),
      ]),
      tell("Jou eie woorde is al klaar die betekenis.", "my hande [hou vas] → vasgeklem"),
      tell(
        "Nou jy. Lees rondom jou woord. Maak of jy daar is. Sê dit self. Watter antwoord kom naaste?",
      ),
    ],
  },
  {
    kind: "word-meaning",
    band: "4-7",
    prompt: "Wat beteken 'swaar' hier?",
    when: twoMeanings,
    steps: [
      tell(
        "Jy ken dalk die woord, en tog vang dit jou. Baie woorde het meer as een betekenis.",
        "Ouma se skooljare was [swaar].",
      ),
      inTheText("Watter sin wys hoe haar skooljare was?", [
        card(
          "Ouma vertel van haar skooljare.",
          false,
          "Dit sê waaroor sy praat, nie hoe dit was nie.",
        ),
        card(
          "Ouma se skooljare was swaar.",
          false,
          "Hier is die woord self. Soek hulp in die ander sinne.",
        ),
        card(
          "Sy moes elke dag ver en honger skool toe loop.",
          true,
          "Honger wees en ver loop is nie maklik nie. Dit is jou leidraad.",
        ),
      ]),
      tryOut(
        "Probeer elkeen in die gaping. Pas dit by die leidraad?",
        [
          card("moeilik", true, "Honger skool toe loop is moeilik. Dit pas by albei."),
          card("nie lig nie", false, "'n Swaar sak kan jy weeg. Jare kan jy nie weeg nie."),
          card("lekker", false, "Die sin klink reg, maar honger wees is nie lekker nie."),
        ],
        "Dit was ___.",
      ),
      tell(
        "Die betekenis wat jy die beste ken, kan jou vang. Laat die teks besluit.",
        "pas in die [sin] en pas by die [leidraad]",
      ),
      tell("Nou jy. Lees wat rondom jou woord staan. Probeer dan elke antwoord in sy plek."),
    ],
    another: [
      tryOut(
        "'n Ander manier: soek nog 'n sin met 'swaar'. Waar beteken dit dieselfde as by Ouma?",
        [
          card(
            "Dit was 'n swaar jaar vir die span.",
            true,
            "Die jaar was moeilik, net soos Ouma se skooljare. Dieselfde betekenis.",
          ),
          card("Die sak is swaar.", false, "Hier gaan dit oor gewig. Jare kan jy nie weeg nie."),
          card(
            "Die trok is te swaar vir die brug.",
            false,
            "Weer gewig. By Ouma se skooljare pas dit nie.",
          ),
        ],
      ),
      tell(
        "Een woord kan verskillende dinge beteken. Kyk wat daarby staan.",
        "'n swaar [jaar] → moeilik",
        "'n swaar [sak] → weeg baie",
      ),
      tell(
        "Nou jy. Sê nog 'n sin met jou woord. Dieselfde betekenis? Indien nie, volg die teks, nie jou sin nie.",
      ),
    ],
  },
];

// ---- wat 'n sin doen
const sentenceJob: WordLesson = {
  kind: "sentence-job",
  band: "4-7",
  prompt: "Iemand het my liniaal gevat. Watter soort sin is elkeen?",
  steps: [
    tell(
      "Sê dit hardop en vra: wat moet die luisteraar doen?",
      "[antwoord] → vraagsin",
      "iets [doen] → bevelsin",
      "saam [voel], of oppas → uitroepsin",
      "dit net [weet] → stelsin",
    ),
    tryOut("Die leestekens is weg. Watter een wag vir 'n antwoord?", [
      card(
        "Wie het my liniaal gevat",
        true,
        "Jy moet 'n naam sê. Dit is 'n vraagsin en eindig met ?",
      ),
      card(
        "Ek wonder wie dit gevat het",
        false,
        "'Wie' staan daar, maar ek vertel net wat ek dink. Dit is 'n stelsin.",
      ),
      card(
        "Bring my liniaal terug",
        false,
        "Jy moet iets doen, nie antwoord nie. Dit is 'n bevelsin.",
      ),
    ]),
    tryOut("In watter een bars 'n sterk gevoel uit?", [
      card(
        "Sjoe, maar dit is koud vandag",
        true,
        "Jy hoor die gevoel, en niemand hoef te antwoord nie. Uitroepsin, met 'n !",
      ),
      card("Is dit koud vandag", false, "Nou moet iemand antwoord. Dit is 'n vraagsin."),
      card("Dit word vandag koud", false, "Dit vertel jou net iets. Dit is 'n stelsin."),
    ]),
    tell(
      "'Asseblief' maak nie 'n vraag nie. Dit maak 'n bevel net vriendelik.",
      "Maak asseblief jou potlood skerp. → jy moet iets [doen]",
    ),
    tell("Nou jy. Sê dit hardop. Moet die luisteraar antwoord, iets doen, saamvoel of net weet?"),
  ],
  another: [
    tell("'n Ander manier: wees self die luisteraar. Wat sou jy doen of terugsê?"),
    tryOut("Iemand sê: 'Haal julle boeke uit.' Wat doen jy?", [
      card(
        "Ek haal my boek uit.",
        true,
        "Jy doen iets en hoef niks te sê nie. Dit was 'n bevelsin.",
      ),
      card(
        "Ek sê: 'Ja, ek het.'",
        false,
        "Dit antwoord 'Het jy dit uitgehaal?', en dit is 'n vraagsin.",
      ),
      card("Ek sê: 'O, ek sien.'", false, "Dit sê jy as iemand jou net iets vertel."),
    ]),
    tell("Nou jy. Luister na jou sin. Wat sou jy doen of terugsê?"),
  ],
};

// ---- dele van 'n woord
const wordParts: WordLesson[] = [
  {
    kind: "word-parts",
    band: "4-7",
    prompt: "Wat is die stamwoord van 'onveiligheid'?",
    when: asks("stem"),
    steps: [
      tell("Die stamwoord sit binne-in. Haal af wat voor en agter aangelas is.", "onveiligheid"),
      tryOut("Wat kan jy voor afhaal?", [
        card("on", true, "'On-' beteken 'nie'. 'Veiligheid' bly oor, en dit is 'n woord."),
        card(
          "onv",
          false,
          "Dan bly 'eiligheid' oor. Dit is nie 'n woord nie. Jy het te veel gevat.",
        ),
      ]),
      tryOut("'Veiligheid' bly oor. Wat kan jy agter afhaal?", [
        card("heid", true, "'Veilig' bly oor. Dit is 'n woord, en die betekenis is nog daar."),
        card(
          "igheid",
          false,
          "'Veil' bly oor, soos in 'veiling'. Dit gaan oor verkoop, nie oor veilig wees nie.",
        ),
        card("eid", false, "'Veiligh' bly oor. Dit is nie 'n woord nie."),
      ]),
      tell(
        "Toets ná elke sny. Twee keer ja? Probeer dan nog 'n stukkie afhaal.",
        "1. Is dit 'n [regte woord]?",
        "2. Is die [betekenis] nog daar?",
      ),
      tell("Nou jy. Hou aan sny, voor en agter. Stop as die volgende sny die betekenis breek."),
    ],
    another: [
      tryOut("'n Ander manier: soek die familie. Watter woord hoort by 'onveiligheid'?", [
        card("beveilig", true, "Dit beteken 'maak veilig'. 'Veilig' sit in albei."),
        card("veiling", false, "Dit lyk na familie, maar by 'n veiling word iets verkoop."),
        card("eiland", false, "'n Paar letters lyk eenders. Die betekenis is heeltemal anders."),
      ]),
      tell(
        "Wat die hele familie deel, is die stamwoord.",
        "on[veilig]heid",
        "be[veilig]",
        "[veilig]e",
      ),
      tell("Nou jy. Dink aan nog twee woorde uit die familie. Wat deel hulle almal?"),
    ],
  },
  {
    kind: "word-parts",
    band: "4-7",
    prompt: "Wat beteken die voorvoegsel 'mede-' in 'medespeler'?",
    when: asks("part"),
    steps: [
      tell(
        "'n Voorvoegsel staan voor, 'n agtervoegsel staan agter. Elkeen verander die woord.",
        "[mede] + speler",
        "teken + [ing]",
      ),
      tryOut("'Mede-' sit ook in 'medeleerder'. Wie is jou medeleerder?", [
        card("iemand wat saam met my leer", true, "Ja. 'Mede-' bring dus die idee van 'saam'."),
        card("iemand wat my leer", false, "Dit is jou onderwyser. 'n Medeleerder sit langs jou."),
        card("iemand wat baie leer", false, "'Mede-' sê niks van baie of min nie."),
      ]),
      tryOut("Dieselfde stukkie doen gewoonlik dieselfde werk. Wie is jou medespeler?", [
        card("iemand wat saam met my speel", true, "Weer 'saam', soos by die medeleerder."),
        card("iemand wat die beste speel", false, "'Mede-' sê nie hoe goed iemand is nie."),
        card("iemand wat nie speel nie", false, "Dan moes die woord met iets soos 'nie-' begin."),
      ]),
      tryOut("Is iets regtig aangelas? Haal dit af en kyk. Waar is 'n agtervoegsel?", [
        card(
          "tekening",
          true,
          "Haal '-ing' af, en 'teken' bly oor. '-ing' kan nie alleen staan nie.",
        ),
        card(
          "honger",
          false,
          "Dit eindig op -er, maar 'hong' is nie 'n woord nie. Niks is aangelas nie.",
        ),
        card(
          "kopdoek",
          false,
          "Dit is twee hele woorde saam: kop en doek. Dit is 'n samestelling.",
        ),
      ]),
      tell("Nou jy. Dink aan nog 'n woord met dieselfde stukkie. Wat deel hulle?"),
    ],
    another: [
      keep(
        "speler → [mede]speler",
        "'n Ander manier: sê die woord met en sonder die stukkie. Wat het verander?",
        [
          card(
            "Nou is daar meer as een.",
            true,
            "'n Speler kan alleen speel. 'n Medespeler speel saam met iemand.",
          ),
          card(
            "Nou speel hy beter.",
            false,
            "Goed of sleg het nie verander nie. 'Mede-' sê niks daarvan nie.",
          ),
          card("Nou speel hy nie meer nie.", false, "Hy speel nog. 'Mede-' beteken nie 'nie' nie."),
        ],
      ),
      tell(
        "Wat in die betekenis verander, is die stukkie se werk.",
        "teken → teken[ing]: dit wat jy geteken het",
      ),
      tell("Nou jy. Sê jou woord met die stukkie en daarsonder. Wat het verander?"),
    ],
  },
];

// ---- idiome en spreekwoorde
const saying: WordLesson = {
  kind: "saying",
  band: "4-7",
  prompt: "'Kabelo eet sy pap met lang tande.' Wat beteken dit?",
  steps: [
    tell(
      "Party uitdrukkings beteken nie wat die woorde sê nie. Toets eers die woorde.",
      "Hy eet met [lang tande].",
    ),
    inTheText("Kan sy tande regtig langer word? Watter sin help jou?", [
      card(
        "Kabelo sit voor sy bord pap.",
        false,
        "Dit sê waar hy is, nie hoe hy daaroor voel nie.",
      ),
      card("Hy eet met lang tande.", false, "Hier is die uitdrukking. Kyk nou wat hy doen."),
      card(
        "Hy vat klein happies en sug.",
        true,
        "So eet iemand wat nie lus is nie. Dit is jou leidraad.",
      ),
    ]),
    tryOut("Watter betekenis pas by die klein happies en die sug?", [
      card(
        "Hy eet, maar hy wil nie.",
        true,
        "Dit pas by albei. So gebruik ons hierdie uitdrukking.",
      ),
      card("Sy tande is baie groot.", false, "Dit is woord vir woord. Hoekom sou hy dan sug?"),
      card("Hy is verskriklik honger.", false, "Dan sou hy groot happe vat en nie sug nie."),
    ]),
    tell(
      "'n Uitdrukking werk soos een lang woord. Jy leer die hele ding se betekenis.",
      "[met lang tande eet] = eet sonder dat jy wil",
    ),
    tell("Nou jy. Watter antwoord vat die woorde te letterlik? Wanneer sê mense dit?"),
  ],
  another: [
    tryOut("'n Ander manier: gebruik dit self. Wie eet nog met lang tande?", [
      card(
        "Sipho sukkel met sy koue kool.",
        true,
        "Hy hou nie daarvan nie, maar hy eet. Die uitdrukking pas by hom.",
      ),
      card("Lebo vra nog roomys.", false, "Sy eet met lus. Dit is net die teenoorgestelde."),
      card("Oupa het tandpyn.", false, "Dit gaan oor 'n regte tand. Die uitdrukking nie."),
    ]),
    tell("Die woorde bly dieselfde. Net die mens en die kos verander."),
    tell("Nou jy. Wie sou jou uitdrukking sê, en wanneer? Wat wil daardie mens vertel?"),
  ],
};
const proverb: WordLesson = {
  kind: "proverb",
  band: "4-7",
  prompt: "Wat beteken die spreekwoord 'Wat jy saai, sal jy maai'?",
  steps: [
    tell(
      "'n Spreekwoord is 'n klein storie met raad in. Kyk eers na die storie.",
      "Wat jy saai, sal jy maai.",
      "maai = oes",
    ),
    tryOut("'n Boer saai niks en slaap die hele lente. Wat kan hy later maai?", [
      card("niks", true, "Wat jy in die grond sit, bepaal wat jy later kry."),
      card("'n land vol koring", false, "Waar sou dit vandaan kom? Hy het niks gesaai nie."),
      card("meer as sy buurman", false, "Die buurman het gewerk en gesaai. Hy kry meer."),
    ]),
    tryOut("Vat nou die plaas weg. By wie sien jy dieselfde raad?", [
      card(
        "Thandi help almal. Nou help almal haar.",
        true,
        "Geen koring nie, maar dieselfde idee: wat sy gee, kom na haar toe terug.",
      ),
      card(
        "Oom Piet koop 'n nuwe trekker.",
        false,
        "Dit gaan oor 'n plaas, maar die raad is nie daar nie.",
      ),
      card(
        "Sizwe oefen nooit, maar wil wen.",
        false,
        "Hy wil maai sonder om te saai. Dit is die teenoorgestelde.",
      ),
    ]),
    tell(
      "Die raad pas dus by baie mense, nie net by 'n boer nie.",
      "prentjie → [raad] → my eie lewe",
    ),
    tell("Nou jy. Wat gebeur in die prentjie? Watter raad bly oor sonder die prentjie?"),
  ],
};
const image: WordLesson[] = [
  {
    kind: "image",
    band: "4-7",
    prompt: "'Oupa se stem is 'n donderslag.' Wat beteken dit?",
    when: asks("meaning"),
    steps: [
      tell(
        "Twee dinge word langs mekaar gesit. Soek hulle eers.",
        "[Oupa se stem]  en  ['n donderslag]",
      ),
      keep(
        "[Oupa se stem]  en  ['n donderslag]",
        "Wat deel hulle? Vat iets wat van albei waar is.",
        [
          card("Dit is baie hard.", true, "'n Donderslag laat jou skrik, en Oupa se stem ook."),
          card(
            "Dit kom saam met weerlig.",
            false,
            "Waar van 'n donderslag. Maar Oupa maak nie weerlig nie.",
          ),
          card("Dit vertel stories.", false, "Waar van Oupa. 'n Donderslag vertel niks nie."),
        ],
      ),
      tryOut("Vat dit terug na die sin toe. Wat sê die sin dan?", [
        card("Oupa praat baie hard.", true, "Dit is wat die twee deel. Dit is die betekenis."),
        card("Daar kom 'n storm.", false, "Dit is te letterlik. Die weer is net die prentjie."),
        card("Oupa fluister vir ons.", false, "Is 'n donderslag sag? Nee, dan deel hulle dit nie."),
      ]),
      tell("Nou jy. Watter twee dinge word langs mekaar gesit? Wat is van albei waar?"),
    ],
  },
  {
    kind: "image",
    band: "4-7",
    prompt: "Die nat vloer is so glad soos ___.",
    when: asks("finish"),
    steps: [
      tell(
        "Kyk watter woord tussen 'so' en 'soos' staan. Daaroor gaan die vergelyking.",
        "so [glad] soos ...",
      ),
      tryOut(
        "Waarvan is dit ook waar? Vra elke keer: is dit glad?",
        [
          card("seep", true, "Nat seep gly uit jou hand. Dit is glad, net soos die nat vloer."),
          card(
            "skuurpapier",
            false,
            "Skuurpapier krap jou vingers. Dit is die teenoorgestelde van glad.",
          ),
          card(
            "'n boom",
            false,
            "'n Boom se bas voel gewoonlik grof. Mense dink nie aan glad nie.",
          ),
        ],
        "Die vloer is so glad soos ___.",
      ),
      tell(
        "Die beste keuse is iets wat almal só ken. Dan sien hulle dadelik die prentjie.",
        "Almal weet: seep is [glad].",
      ),
      tell("Nou jy. Watter woord staan tussen 'so' en 'soos'? Waarvan is dit die meeste waar?"),
    ],
  },
];

// ---- dele van 'n sin
const clauses: WordLesson[] = [
  {
    kind: "clauses",
    band: "4-7",
    prompt: "'Neo hark die werf en Zodwa skil aartappels.' Watter soort sin is dit?",
    when: asks("compound", "simple"),
    steps: [
      tell(
        "Soek eers die werkwoorde. Vra by elkeen wie dit doen.",
        "Neo [hark] die werf en Zodwa [skil] aartappels.",
      ),
      tryOut("Knip die sin by 'en'. Wat kry jy?", [
        card(
          "twee sinne wat elk klaar is",
          true,
          "Neo hark die werf. Zodwa skil aartappels. Dit is 'n saamgestelde sin.",
        ),
        card(
          "een sin en 'n los stukkie",
          false,
          "Sê die tweede deel hardop: Zodwa skil aartappels. Dit is ook klaar.",
        ),
      ]),
      tryOut("'En' alleen is nie genoeg nie. Waar is daar twee sinne aanmekaar?", [
        card(
          "Neo hark, maar die wind waai alles terug.",
          true,
          "Neo hark. Die wind waai. Twee werkwoorde, elk met sy eie onderwerp.",
        ),
        card(
          "Neo en Zodwa hark die werf.",
          false,
          "Hier verbind 'en' twee mense. Daar is net een werkwoord: een sin.",
        ),
        card(
          "Neo hark die groot werf ná ete.",
          false,
          "Dit is lank, maar daar is net een werkwoord. Lank is nie saamgestel nie.",
        ),
      ]),
      tell(
        "Tel dus nie woorde nie. Tel wie iets doen.",
        "een keer [wie + doen] → enkelvoudig",
        "twee keer [wie + doen], en elke deel is klaar → saamgestel",
      ),
      tell("Nou jy. Het elke werkwoord sy eie 'wie' of 'wat'? Kan elke deel alleen staan?"),
    ],
  },
  {
    kind: "clauses",
    band: "4-7",
    prompt: "'Neo hark die werf, omdat dit vol blare is.' Watter deel is die bysin?",
    when: asks("complex", "waiting"),
    steps: [
      tell(
        "Hier is twee dele. Elke deel het 'n werkwoord.",
        "Neo [hark] die werf,",
        "omdat dit vol blare [is].",
      ),
      tryOut("Sê elke deel alleen, asof jy net dit sê. Watter een is nie klaar nie?", [
        card(
          "omdat dit vol blare is",
          true,
          "Jy wag nog: wat gebeur dan? Dit kan nie alleen staan nie. Dit is die bysin.",
        ),
        card(
          "Neo hark die werf",
          false,
          "Dit is klaar. Jy wag vir niks meer nie. Dit is die hoofsin.",
        ),
      ]),
      tryOut("Kyk waar die werkwoord staan. In watter sin is daar ook 'n bysin?", [
        card(
          "Zodwa lag, omdat die hond nies.",
          true,
          "Ná 'omdat' staan die werkwoord heel agter: 'nies'. Die deel kan nie alleen staan nie.",
        ),
        card(
          "Zodwa lag en die hond nies.",
          false,
          "Zodwa lag. Die hond nies. Albei kan alleen staan. Geen bysin nie.",
        ),
        card("Zodwa lag vir die hond.", false, "Hier is net een werkwoord, dus net een deel."),
      ]),
      tell(
        "Twee toetse vir 'n bysin. 'n Sin met 'n bysin noem ons 'n komplekse sin.",
        "Dit kan [nie alleen staan] nie",
        "Die werkwoord staan gewoonlik [agter]",
      ),
      tell("Nou jy. Sê elke deel alleen. Watter een laat jou wag?"),
    ],
    another: [
      tell("'n Ander manier: skuif die voegwoord met sy deel na voor."),
      tryOut("Watter een is dan nog 'n goeie sin?", [
        card(
          "Omdat dit vol blare is, hark Neo die werf.",
          true,
          "Die deel kan skuif, want dit leun teen die ander deel. Dit is die bysin.",
        ),
        card(
          "En die hond nies, Zodwa lag.",
          false,
          "Dit breek. 'En', 'maar' en 'want' staan tussen twee hoofsinne en bly in die middel.",
        ),
      ]),
      tell("Nou jy. Begin een deel met 'n voegwoord? Kan dit met sy voegwoord na voor skuif?"),
    ],
  },
];
const LINE = "My tannie [verkoop] warm vetkoek by die stasie.";
const sinsdele = (gesegde: boolean): WordLesson => ({
  kind: "who-does",
  band: "4-7",
  prompt: "'My tannie verkoop warm vetkoek by die stasie.' Soek die sinsdele.",
  when: gesegde ? asks("verb", "all") : asks("subject", "object"),
  steps: [
    tell("Begin by die werkwoord. Wat gebeur?", LINE),
    keep(LINE, "Vra met die werkwoord: wie of wat verkoop?", [
      card("my tannie", true, "Sy doen dit. Sy is die onderwerp."),
      card("warm vetkoek", false, "Verkoop die vetkoek iets? Nee, iemand verkoop dit."),
      card("die stasie", false, "Dit is net die plek. Die stasie doen niks nie."),
    ]),
    keep(LINE, "Vra nou: sy verkoop wat?", [
      card("warm vetkoek", true, "Dit word verkoop. Dit is die voorwerp."),
      card(
        "by die stasie",
        false,
        "Dit antwoord 'waar?'. Vir die voorwerp vra jy 'wat?' of 'wie?'.",
      ),
      card("my tannie", false, "Sy verkoop. Sy word nie verkoop nie!"),
    ]),
    gesegde
      ? keep("Sy het vetkoek verkoop.", "Die gesegde is al die werkwoorde saam. Wat is dit hier?", [
          card(
            "het verkoop",
            true,
            "'Het' help 'verkoop'. Hulle staan ver uitmekaar, maar hoort saam.",
          ),
          card("verkoop", false, "Dit is net die helfte. Soek ook die hulpwerkwoord."),
          card("vetkoek verkoop", false, "'Vetkoek' is wat verkoop word. Dit is die voorwerp."),
        ])
      : keep(
          "Vanoggend [verkoop] my tannie vetkoek.",
          "Die onderwerp staan nie altyd eerste nie. Wie verkoop hier?",
          [
            card(
              "my tannie",
              true,
              "Sy staan nou ná die werkwoord, maar sy doen dit nog. Onderwerp.",
            ),
            card("vanoggend", false, "Dit sê wanneer. Vanoggend verkoop niks nie."),
            card("vetkoek", false, "Dit word verkoop. Dit is die voorwerp."),
          ],
        ),
    tell(
      "Begin altyd by die werkwoord. Vra dan die regte vraag, soos: sy verkoop wat?",
      "[wie of wat] + werkwoord? → onderwerp",
      ...(gesegde ? ["al die [werkwoorde] saam → gesegde"] : []),
      "onderwerp + werkwoord + [wie of wat]? → voorwerp",
    ),
    tell("Nou jy. Soek die werkwoord. Watter vraag moet jy vra?"),
  ],
  another: gesegde
    ? [
        keep(
          "Gister het my tannie vetkoek verkoop.",
          "'n Ander manier: skuif die sin na gister. Wat het verander?",
          [
            card(
              "die werkwoord",
              true,
              "'Verkoop' het 'het verkoop' geword. Wat met die tyd saam verander, is die gesegde.",
            ),
            card("my tannie", false, "Sy is nog net soos sy was. Sy is die onderwerp."),
            card("vetkoek", false, "Dit is nog dieselfde vetkoek. Dit is die voorwerp."),
          ],
        ),
        tell(
          "Die tyd verander net die gesegde. Die ander dele bly.",
          "sy [verkoop] → sy [het] vetkoek [verkoop]",
        ),
        tell("Nou jy. Sê jou sin vir vandag en vir gister. Watter woorde verander?"),
      ]
    : [
        keep(LINE, "'n Ander manier: gebruik klein woordjies. Watter deel kan jy met 'sy' ruil?", [
          card(
            "my tannie",
            true,
            "Sy verkoop warm vetkoek. 'Ek', 'hy' en 'sy' staan in die onderwerp se plek.",
          ),
          card("warm vetkoek", false, "My tannie verkoop sy? Nee, ons sê: my tannie verkoop dit."),
        ]),
        tell(
          "Die klein woordjie wys jou die werk.",
          "[ek, hy, sy] → onderwerp",
          "[my, hom, haar] → voorwerp",
        ),
        tell("Nou jy. Ruil elke deel met 'hy' of 'sy', en dan met 'hom' of 'haar'. Wat pas?"),
      ],
});
const whoDoes = [sinsdele(false), sinsdele(true)];
const passive: WordLesson[] = [
  {
    kind: "passive",
    band: "4-7",
    prompt: "Skryf in die lydende vorm: 'Die bok vreet die mielies.'",
    when: asks("passive", "judge"),
    steps: [
      tell(
        "Kyk eers wat gebeur. Een doen iets, en met die ander een gebeur iets.",
        "Die bok [vreet] die mielies.",
      ),
      keep("Die bok [vreet] die mielies.", "Wat word gevreet?", [
        card("die mielies", true, "Hulle word gevreet. In die lydende vorm begin jy met hulle."),
        card("die bok", false, "Die bok doen dit. In die bedrywende vorm staan hy eerste."),
      ]),
      tryOut("Begin met die mielies. Watter sin vertel dieselfde storie?", [
        card(
          "Die mielies word deur die bok gevreet.",
          true,
          "Die bok vreet nog steeds. 'Deur' wys wie dit doen, en dit gebeur nou.",
        ),
        card(
          "Die mielies vreet die bok.",
          false,
          "Die woorde het plek geruil. Nou vreet die mielies!",
        ),
        card(
          "Die mielies is deur die bok gevreet.",
          false,
          "Amper. Maar 'is gevreet' is verby, en 'vreet' is nou. Die tyd moet bly.",
        ),
      ]),
      tell(
        "So lyk die lydende vorm. Kyk na die tyd.",
        "Waarmee dit gebeur, staan [eerste]",
        "nou: [word] deur die bok gevreet",
        "verby: [is] deur die bok gevreet",
      ),
      tell("Nou jy. Wie doen dit, en met wie of wat gebeur dit? Watter een staan eerste?"),
    ],
  },
  {
    kind: "passive",
    band: "4-7",
    prompt: "Skryf in die bedrywende vorm: 'Die mielies word deur die bok gevreet.'",
    when: asks("active"),
    steps: [
      tell("Soek 'deur'. Daarna staan wie dit doen.", "Die mielies word [deur die bok] gevreet."),
      keep("Die mielies word [deur die bok] gevreet.", "Wie vreet hier?", [
        card(
          "die bok",
          true,
          "Deur die bok. In die bedrywende vorm staan die een wat dit doen eerste.",
        ),
        card("die mielies", false, "Hulle staan eerste, maar hulle word gevreet."),
      ]),
      tryOut("Begin met die bok. Watter sin vertel dieselfde storie?", [
        card(
          "Die bok vreet die mielies.",
          true,
          "Die bok vreet, en dit gebeur nou. 'Word' en 'deur' is weg.",
        ),
        card("Die bok word gevreet.", false, "Nou vreet iemand die bok! Kyk weer wie dit doen."),
        card(
          "Die bok het die mielies gevreet.",
          false,
          "Dit is verby. 'Word gevreet' gebeur nou. Die tyd moet bly.",
        ),
      ]),
      tell(
        "Kyk na die hulpwoord. Dit wys die tyd.",
        "[word] gevreet → nou: vreet",
        "[is] gevreet → verby: het gevreet",
      ),
      tell("Nou jy. Wie staan ná 'deur'? Begin met daardie een, en hou die tyd dieselfde."),
    ],
  },
];

// ---- woordeboek
const abc: WordLesson[] = [
  {
    kind: "abc",
    band: "4-7",
    prompt: "Sit in alfabetiese volgorde: gras, geld, glas.",
    when: asks("order"),
    steps: [
      tell(
        "Al drie begin met g, dus help die g nie. Kyk na die volgende letter.",
        "g[r]as",
        "g[e]ld",
        "g[l]as",
      ),
      inOrder("Watter een kom eerste? Tik in die regte volgorde op elkeen.", [
        card("geld", true, "Die e kom voor l en r. Hierdie een is dus eerste."),
        card(
          "glas",
          true,
          "Dan kom die l.",
          "Kyk na die tweede letter: l. Daar is 'n woord met 'n vroeër letter.",
        ),
        card(
          "gras",
          true,
          "Die r kom ná die l. Hierdie een is laaste.",
          "Die r kom laat in die alfabet. Die ander twee kom voor dit.",
        ),
      ]),
      tryOut("Nou is drie letters dieselfde. Watter woord kom eerste?", [
        card("braai", true, "Eers b, r en a, net soos in 'brand'. Dan kom a voor n."),
        card(
          "brand",
          false,
          "Die eerste drie letters is dieselfde. Dan staan hier 'n n. Kyk na die ander een.",
        ),
      ]),
      tell(
        "Die eerste letter wat verskil, tel, nie die lengte nie. Hou een woord eerste op? Dan kom hy eerste.",
        "bra[a]i → bra[n]d",
        "vis → vis[ser]",
      ),
      tell("Nou jy. Sit jou vinger op die eerste letter wat nie dieselfde is nie."),
    ],
  },
  {
    kind: "abc",
    band: "4-7",
    prompt: "Watter woord staan tussen 'melk' en 'mier' in die woordeboek?",
    when: asks("page"),
    steps: [
      tell(
        "Bo-aan die bladsy staan die eerste en die laaste woord. Dit is die rigwoorde (of kopwoorde).",
        "[melk]  ...  [mier]",
        "Die tweede letter is e, en dan i.",
      ),
      tryOut("Vergelyk letter vir letter. Watter woord pas tussenin?", [
        card("meel", false, "m-e-e kom voor m-e-l. Dit staan dus vroeër in die woordeboek."),
        card("mes", true, "m-e-s kom ná m-e-l, want s kom ná l. En dit is voor m-i."),
        card("muur", false, "m-u kom ná m-i. Dit staan dus later in die woordeboek."),
      ]),
      tell(
        "Doen dus twee toetse met elke woord.",
        "Kom dit [ná] die eerste woord?",
        "Kom dit [voor] die laaste woord?",
      ),
      tell("Nou jy. Doen albei toetse met elke keuse, letter vir letter."),
    ],
  },
];
const splitWord: WordLesson[] = [
  {
    kind: "split-word",
    band: "4-7",
    prompt: "Hoeveel lettergrepe het 'lappieskombers'?",
    when: asks("count"),
    steps: [
      tell("'n Lettergreep is 'n slag wat jy hoor. Moenie die letters tel nie.", "lappieskombers"),
      tell(
        "Sê dit stadig. Hou jou hand onder jou ken: dit sak een keer vir elke deel.",
        "lappieskombers",
      ),
      tryOut("Hoeveel keer het jou ken gesak?", [
        card("4", true, "Lap, pies, kom, bers. Vier slae, dus vier lettergrepe."),
        card("14", false, "Dit is die letters. Jy hoor baie minder slae."),
        card(
          "2",
          false,
          "Dit is twee woorde saam, lappies en kombers. Maar elkeen het self twee slae.",
        ),
      ]),
      tell(
        "Toets dit: in elke deel hoor jy een klinker. Twee letters kan een klank maak.",
        "d[a]k → 1 deel",
        "b[oo]m · t[a]k → 2 dele",
      ),
      tell("Nou jy. Sê jou woord stadig, met jou hand onder jou ken. Tel die slae."),
    ],
    another: [
      tell(
        "'n Ander manier: moenie na die slae luister nie. Soek die klinkers wat jy hoor.",
        "l[a]pp[ie]sk[o]mb[e]rs",
      ),
      tryOut("Klinkers langs mekaar is dikwels een klank. Hoeveel klinkerklanke het 'boomhuis'?", [
        card(
          "twee klanke",
          true,
          "'Oo' is een klank en 'ui' is een klank. Dus twee dele: boom, huis.",
        ),
        card(
          "vier klanke",
          false,
          "Jy het vier letters getel. Sê dit hardop: jy hoor net twee klanke.",
        ),
        card("agt klanke", false, "Dit is al die letters. Tel net die klinkers wat jy hoor."),
      ]),
      tell("Nou jy. Sê jou woord en tel die klinkerklanke. Is dit net soveel as die slae?"),
    ],
  },
  {
    kind: "split-word",
    band: "4-7",
    prompt: "Hoe verdeel ons 'muskiete' in lettergrepe?",
    when: asks("split"),
    steps: [
      tell("Sê dit stadig en klap. Hoeveel slae?", "muskiete → 3 slae"),
      tryOut("Sê nou elke stukkie hardop, net soos dit daar staan. Watter een klink reg?", [
        card("mus-kie-te", true, "Mus, kie, te. So hoor jy dit as jy stadig praat."),
        card("musk-ie-te", false, "Nou begin die tweede stukkie met ie. Maar jy hoor 'kie'."),
        card("mus-kiet-e", false, "Die laaste stukkie is net 'n e. Maar jy hoor 'te'."),
      ]),
      tryOut("Twee letters dieselfde langs mekaar? Probeer 'ballon'.", [
        card("bal-lon", true, "Een l aan elke kant. So verdeel ons dubbele medeklinkers."),
        card("ba-llon", false, "Albei het na een kant gegaan. Geen gewone woord begin met ll nie."),
        card("ball-on", false, "Albei het na een kant gegaan. Gee elke kant een."),
      ]),
      tell(
        "Luister eers. Kyk dan na die medeklinkers in die middel.",
        "twee: gewoonlik een na elke kant → mu[s-k]ie",
        "met l of r agteraan: dikwels saam → fa-[br]iek",
        "maar eers die heel woorde: eet-lus",
        "een: gaan saam met wat volg → kie-[t]e",
      ),
      tell("Nou jy. Klap die slae. Sê dan elke stukkie hardop. Klink almal reg?"),
    ],
  },
];

// ---- dieselfde, die teenoorgestelde
const sameMeaning: WordLesson = {
  kind: "same-meaning",
  band: "4-7",
  prompt: "Watter woord is 'n sinoniem van 'gesond'?",
  steps: [
    tell("Maak self 'n sin met die woord. Sien dit in jou kop.", "Ouma is weer [gesond]."),
    tryOut(
      "Ruil die woord. By watter een bly die prentjie dieselfde?",
      [
        card("fris", true, "Ouma makeer niks nie. Die prentjie bly dieselfde. Dit is sinonieme."),
        card("siek", false, "Nou lê Ouma in die bed. Dit is die teenoorgestelde."),
        card(
          "jonk",
          false,
          "Jong mense is dikwels gesond. Maar 'jonk' gaan oor hoe oud iemand is.",
        ),
      ],
      "Ouma is weer ___.",
    ),
    tell(
      "Woorde wat dikwels saam voorkom, is nie altyd sinonieme nie.",
      "jonk: hoe [oud]?",
      "gesond: hoe [voel] jy?",
    ),
    tell("Nou jy. Maak 'n sin met jou woord. Ruil dit. Bly die prentjie dieselfde?"),
  ],
};
const oppositeMeaning: WordLesson = {
  kind: "opposite-meaning",
  band: "4-7",
  prompt: "Watter woord is die teenoorgestelde van 'nat'?",
  steps: [
    tell(
      "Vra eers: waaroor gaan die woord?",
      "Die wasgoed is [nat].",
      "→ hoeveel [water] is daarin?",
    ),
    tryOut(
      "'n Teenoorgestelde gaan oor dieselfde ding, maar staan aan die ander kant. Probeer elkeen.",
      [
        card("droog", true, "Geen water nie. Dit gaan ook oor water, maar aan die ander kant."),
        card(
          "skoon",
          false,
          "Dit gaan oor vuilheid, nie oor water nie. Skoon wasgoed kan nat wees.",
        ),
        card(
          "klam",
          false,
          "Dit gaan oor water, maar dit is nog effens nat. Dit staan aan dieselfde kant.",
        ),
      ],
      "Die wasgoed is nie nat nie. Dit is ___.",
    ),
    tell(
      "Sit hulle op 'n lyn. Die teenoorgestelde staan heel aan die ander punt.",
      "[nat] — klam — [droog]",
    ),
    tell("Nou jy. Waaroor gaan jou woord? Watter woord staan aan die ander punt?"),
  ],
};
const compare: WordLesson = {
  kind: "compare",
  band: "4-7",
  prompt: "Hierdie tou is ___ as daardie een.",
  steps: [
    tell(
      "Vra eers: met hoeveel vergelyk ek?",
      "met een ander → [-er], met 'as' of 'nog'",
      "met al die ander → die ... [-ste]",
    ),
    tryOut(
      "Twee toue. Watter woord pas?",
      [
        card("sterk", false, "Dit sê hoe een tou is. 'As' wys dat jy vergelyk."),
        card("sterker", true, "Twee toue, en 'as' tussen hulle. Die woord kry -er."),
        card("sterkste", false, "Dit is vir een uit drie of meer. Hier is net twee."),
      ],
      "Hierdie tou is ___ as daardie een.",
    ),
    tryOut(
      "Nou is daar tien toue. Watter woord pas?",
      [
        card("sterkste", true, "Een bo al die ander: 'die' en -ste."),
        card("sterker", false, "Dit vergelyk met net een ander tou. Hier is tien."),
        card(
          "mees sterkste",
          false,
          "'Mees' en -ste doen dieselfde werk. Gebruik net een van hulle.",
        ),
      ],
      "Van al tien toue is hierdie een die ___.",
    ),
    tell(
      "Party woorde se vorm verander. Kyk na die einde: -ste wys nog een bo almal.",
      "laag → la[er] → laag[ste]",
      "min → min[der] → min[ste]",
    ),
    tell("Nou jy. Vergelyk jy met een ander, of met al die ander?"),
  ],
};

// ---- voegwoorde
const jobs = [
  "'n rede → want, omdat",
  "'n gevolg → daarom, dus",
  "'n verrassing of verskil → maar",
  "'n doel → sodat",
  "'n keuse → of",
];
const joining: WordLesson[] = [
  {
    kind: "joining",
    band: "4-7",
    prompt: "Kagiso het verkoue, ___ hy sing pragtig.",
    when: asks("want", "of", "daarom", "sodat", "omdat", "dus"),
    steps: [
      tell(
        "Maak die gaping toe. Lees albei dele. Hoe hoort hulle saam?",
        "Kagiso het verkoue.",
        "Hy sing pragtig.",
      ),
      tryOut("Het jy die tweede deel verwag?", [
        card(
          "Nee, dit verras my.",
          true,
          "As jy verkoue het, sing jy gewoonlik sleg. Die tweede deel verras jou dus.",
        ),
        card(
          "Ja, die verkoue help hom.",
          false,
          "'n Verkoue maak dit moeiliker om te sing, nie makliker nie.",
        ),
        card("Hy moet kies.", false, "Niks laat hom tussen twee dinge kies nie."),
      ]),
      tryOut(
        "Watter woord wys daardie verrassing? Probeer almal.",
        [
          card("maar", true, "'Maar' waarsku jou: hier kom iets wat jy nie verwag het nie."),
          card("want", false, "'Want' bring 'n rede. Hy het nie verkoue gekry omdat hy sing nie."),
          card("of", false, "'Of' gee 'n keuse. Hier gebeur albei dinge."),
        ],
        "Kagiso het verkoue, ___ hy sing pragtig.",
      ),
      tell("Elke voegwoord doen sy eie werk.", ...jobs),
      tell("Nou jy. Wat gee die tweede deel: 'n rede, gevolg, verrassing, doel of keuse?"),
    ],
  },
  {
    kind: "joining",
    band: "4-7",
    prompt: "Die kraan is stukkend, ___ haal ons water by die rivier.",
    when: asks("maar"),
    steps: [
      tell(
        "Maak die gaping toe. Lees albei dele. Hoe hoort hulle saam?",
        "Die kraan is stukkend.",
        "Ons haal water by die rivier.",
      ),
      tryOut("Wat gee die tweede deel vir jou?", [
        card("wat toe gebeur", true, "Eers breek die kraan. Daarna moet ons rivier toe loop."),
        card(
          "hoekom die kraan breek",
          false,
          "Water haal breek nie 'n kraan nie. Dit kom eers daarna.",
        ),
        card("'n verrassing", false, "Geen kraan nie, dus ander water. Dit is net wat jy verwag."),
      ]),
      tryOut(
        "Watter woord wys dit?",
        [
          card(
            "daarom",
            true,
            "'Daarom' bring die gevolg. Die werkwoord kom dadelik daarna: daarom haal ons.",
          ),
          card(
            "want",
            false,
            "'Want' bring 'n rede. Water haal breek nie 'n kraan nie. Dit sou wees: want ons haal.",
          ),
          card("of", false, "'Of' gee 'n keuse. Hier gebeur albei dinge."),
        ],
        "Die kraan is stukkend, ___ haal ons water.",
      ),
      tell("Elke voegwoord doen sy eie werk.", ...jobs),
      tell("Nou jy. Wat gee die tweede deel: 'n rede, gevolg, verrassing, doel of keuse?"),
    ],
  },
  {
    kind: "joining",
    band: "4-7",
    prompt: "Die bus ry stadig. Die pad is nat. Maak een sin.",
    when: asks("verb-place"),
    steps: [
      tell(
        "'Want' en 'omdat' gee albei 'n rede. Kyk waar die werkwoord dan staan.",
        "want sy [is] moeg",
        "omdat sy moeg [is]",
      ),
      tryOut("Watter stukke is reg gebou? Daar is twee.", [
        card("want die pad is nat", true, "Ná 'want' bly die sin soos hy was: die pad is nat."),
        card(
          "omdat die pad is nat",
          false,
          "Ná 'omdat' staan 'is' agter. Hier staan dit nog voor.",
        ),
        card("omdat die pad nat is", true, "Ná 'omdat' staan die werkwoord agter. Daar is dit."),
        card("want die pad nat is", false, "'Want' skuif niks nie. 'Is' moes op sy plek bly."),
      ]),
      tryOut("Wys my die plek. Waar kom 'waai' in 'omdat die wind so hard ...'?", [
        card("heel aan die einde", true, "Omdat die wind so hard waai. So klink dit reg."),
        card("ná 'die wind'", false, "Dan kry jy: omdat die wind waai so hard. Dit pas by 'want'."),
      ]),
      tell("Nou jy. Waar staan die werkwoord ná jou gaping: op sy gewone plek, of agter?"),
    ],
  },
];

// ---- hoog, hoë
const adjForm: WordLesson[] = [
  {
    kind: "adj-form",
    band: "4-7",
    prompt: "Die kat spring oor die ___ muur.",
    when: asks("long"),
    steps: [
      tell(
        "Kyk waar die woord staan: ná 'is', of voor die ding?",
        "Die muur is [hoog].",
        "die [...] muur",
      ),
      tryOut(
        "Sê dit hardop. Watter vorm pas voor 'muur'?",
        [
          card("hoog", false, "So klink dit ná 'is': die muur is hoog. Voor 'muur' verander dit."),
          card("hoë", true, "Voor die ding kry die woord 'n -e, en die g val weg: die hoë muur."),
          card("hoër", false, "Dit vergelyk twee mure: hoër as daardie een. Hier is net een muur."),
        ],
        "Die kat spring oor die ___ muur.",
      ),
      tryOut("Nog een: die mes is stomp. Wat is reg?", [
        card("die stomp mes", true, "Hierdie woord bly dieselfde. Nie alle woorde kry 'n -e nie."),
        card("die stompe mes", false, "Dit klink vreemd. Party woorde bly net soos hulle is."),
      ]),
      tell(
        "Kyk na die laaste letter. Kort woorde op -g of -d verander dikwels voor die ding.",
        "is droog → die dro[ë] pad",
        "is breed → die bre[ë] rivier",
        "is vars → die [vars] brood",
      ),
      tell("Nou jy. Staan jou woord voor die ding? Sê dit hardop met elke vorm."),
    ],
  },
  {
    kind: "adj-form",
    band: "4-7",
    prompt: "My oom is nog jonk. Hy is 'n ___ man.",
    when: (q) => asks("short")(q) && q.right[0] === "ou",
    steps: [
      tell(
        "Kyk waar die woord staan: ná 'is', of voor die mens?",
        "Hy is nog [jonk].",
        "'n [...] man",
      ),
      tryOut(
        "Sê dit hardop. Watter vorm pas voor 'man'?",
        [
          card("jonk", false, "So klink dit ná 'is': hy is jonk. Voor 'man' verander dit."),
          card("jong", true, "Voor die mens: 'n jong man. Hier kom geen -e by nie."),
          card("jonge", false, "Baie woorde kry 'n -e, maar hierdie een nie. Sê dit hardop."),
        ],
        "Hy is 'n ___ man.",
      ),
      tell(
        "'n Paar woorde het so twee vorme. Leer hulle in pare.",
        "Hy is [jonk].",
        "'n [jong] man",
      ),
      tell("Nou jy. Staan jou woord ná 'is', of voor 'n mens, dier of ding?"),
    ],
  },
  {
    kind: "adj-form",
    band: "4-7",
    prompt: "Die brug is oud. Ons loop oor die ___ brug.",
    when: (q) => asks("short")(q) && q.right[0] === "jong",
    steps: [
      tell(
        "Kyk waar die woord staan: ná 'is', of voor die ding?",
        "Die brug is [oud].",
        "die [...] brug",
      ),
      tryOut(
        "Sê dit hardop. Watter vorm pas voor 'brug'?",
        [
          card("oud", false, "So klink dit ná 'is': die brug is oud. Voor 'brug' verander dit."),
          card("ou", true, "Voor die ding val die d weg: die ou brug."),
          card("oue", false, "Baie woorde kry 'n -e, maar hierdie een nie. Sê dit hardop."),
        ],
        "Ons loop oor die ___ brug.",
      ),
      tell(
        "'n Paar woorde het so twee vorme. Leer hulle in pare.",
        "Die brug is [oud].",
        "die [ou] brug",
      ),
      tell("Nou jy. Staan jou woord ná 'is', of voor 'n mens, dier of ding?"),
    ],
  },
];

// ---- hele tekste
const factOpinion: WordLesson = {
  kind: "fact-opinion",
  band: "4-7",
  prompt: "Feit of mening: 'Ons brug is 40 meter lank'?",
  steps: [
    tell(
      "Vra by elke sin: hoe kan ek dit nagaan?",
      "Ek kan dit meet, tel of opsoek → ['n feit]",
      "Iemand dink of voel so → ['n mening]",
    ),
    tryOut("Jy het 'n maatband. Watter een kan jy nagaan?", [
      card(
        "Ons brug is 40 meter lank.",
        true,
        "Meet dit. Almal kry dieselfde getal. Dit is 'n feit.",
      ),
      card(
        "Dit is die mooiste brug van almal.",
        false,
        "Mooi vir wie? Dit kan jy nie meet nie. Dit is 'n mening.",
      ),
      card(
        "Almal moet daaroor stap.",
        false,
        "Dit sê wat iemand graag wil hê. Jy kan dit nie nagaan nie. Mening.",
      ),
    ]),
    keep("Dit is die mooiste brug.", "Watter woord wys dat iemand oordeel?", [
      card(
        "mooiste",
        true,
        "Iemand anders kies dalk 'n ander brug. Daardie woord maak dit 'n mening.",
      ),
      card("brug", false, "Almal kan sien dit is 'n brug. Niemand stry daaroor nie."),
    ]),
    tell("Pasop: 'n mening kan baie seker klink, en baie mense kan saamstem. Kan jy dit nagaan?"),
    tell("Nou jy. Hoe sou jy dit nagaan? Soek ook woorde wat oordeel."),
  ],
};
const mainIdea: WordLesson = {
  kind: "main-idea",
  band: "4-7",
  prompt: "Waaroor gaan die teks oor die vlieërklub?",
  steps: [
    tell(
      "Lees hierdie kort teks. Waaroor gaan elke sin?",
      "Graad 5 het 'n nuwe vlieërklub.",
      "Hulle kom Vrydae bymekaar.",
      "Verlede week was hul twintig vlieërs in die lug.",
    ),
    tryOut("Watter antwoord pas by al drie sinne?", [
      card(
        "die nuwe vlieërklub",
        true,
        "Wie kom bymekaar? Die klub. Wie se vlieërs? Die klub s'n. Al drie pas.",
      ),
      card(
        "wat Vrydae gebeur",
        false,
        "Dit is waar, maar net een sin gaan daaroor. Dit is 'n klein deel.",
      ),
      card("hoekom vlieërs lekker is", false, "Jy dink dalk so, maar geen sin praat daarvan nie."),
      card("klubs by skole", false, "Te wyd. Die teks gaan oor net een klub."),
    ]),
    tell(
      "'n Antwoord kan dus op drie maniere mis wees.",
      "te [klein]: net een sin",
      "te [wyd]: baie meer as die teks",
      "[nie daar nie]",
    ),
    tell("Nou jy. Hou elke antwoord langs elke sin. Is dit te klein of te wyd?"),
  ],
};

// ---- hoofletters, aanhalingstekens, ontkenning
const capitals: WordLesson = {
  kind: "capitals",
  band: "4-7",
  prompt: "'in junie het ons hond wagter weggeloop.' Watter woorde kry 'n hoofletter?",
  steps: [
    tell(
      "Vra by elke woord: is dit die eerste woord, of die eie naam van een?",
      "in junie het ons hond wagter weggeloop.",
    ),
    keep(
      "in junie het ons hond wagter weggeloop.",
      "Toets elke woord. Watter woorde kry 'n hoofletter? Daar is drie.",
      [
        card("in", true, "Dit is die eerste woord van die sin. Dus: In."),
        card(
          "junie",
          true,
          "Dit is die naam van een maand. Dae en maande kry altyd 'n hoofletter: Junie.",
        ),
        card("hond", false, "Enige hond is 'n hond. Dit is nie 'n eie naam nie."),
        card("wagter", true, "So heet net hierdie hond. Dus: Wagter."),
      ],
    ),
    tryOut("Begin die sin met 'n? Dan is daar 'n ekstra reël. Watter een is reg?", [
      card(
        "'n Vlieër hang in die boom.",
        true,
        "Die 'n bly altyd klein. Die woord daarna kry die hoofletter.",
      ),
      card(
        "'N vlieër hang in die boom.",
        false,
        "Die 'n word nooit groot geskryf nie, ook nie voor in 'n sin nie.",
      ),
      card(
        "'n vlieër hang in die boom.",
        false,
        "Nou het die sin geen hoofletter nie. Gee dit aan die woord ná 'n.",
      ),
    ]),
    tell("Nou jy. Eerste woord? Of die eie naam van 'n mens, dier, plek, taal, dag of maand?"),
  ],
};
const quotes: WordLesson = {
  kind: "quotes",
  band: "4-7",
  prompt: "Naledi sê: Wag vir my. Waar kom die aanhalingstekens?",
  steps: [
    tell("Dink aan 'n spraakborrel. Net wat uit die mond kom, staan daarin.", "Naledi: ( ... )"),
    tryOut("Wat hoor Naledi se maats haar sê?", [
      card(
        "Wag vir my.",
        true,
        "Dit is haar presiese woorde. Die tekens kom rondom hulle, soos die borrel.",
      ),
      card("Naledi sê", false, "Dit sê sy nie. Die skrywer vertel ons wie praat."),
      card(
        "Naledi sê: Wag vir my.",
        false,
        "Sou sy haar eie naam so sê? Net die laaste deel is hare.",
      ),
    ]),
    tryOut("In watter sin staan net haar woorde tussen die tekens?", [
      card(
        'Naledi sê: "Wag vir my."',
        true,
        "Die tekens begin voor 'Wag' en eindig ná die punt. Net haar woorde is binne.",
      ),
      card(
        '"Naledi sê: Wag vir my."',
        false,
        "Nou is 'Naledi sê' ook in die borrel. Dit het sy nie gesê nie.",
      ),
      card('Naledi "sê: Wag vir my."', false, "'Sê' is die skrywer se woord. Dit hoort buite."),
    ]),
    tell(
      "Die punt, vraagteken of uitroepteken van haar woorde bly binne.",
      'Naledi vra: "Wag jy vir my[?]"',
      '"Wag vir my[,]" sê Naledi.',
    ),
    tell("Nou jy. Teken die borrel in jou kop. Watter presiese woorde is daarin?"),
  ],
  another: [
    tell("'n Ander manier: lees dit met 'n maat. Een is die spreker, een is die verteller."),
    keep("Maak gou, roep Sipho, die taxi is hier.", "Watter woorde lees die verteller?", [
      card(
        "roep Sipho",
        true,
        "Dit sê wie praat. Die tekens sluit voor 'roep' en begin weer ná 'Sipho'.",
      ),
      card("Maak gou", false, "Dit roep Sipho self. Dit hoort by die spreker."),
      card("die taxi is hier", false, "Dit sê Sipho ook. Dit hoort by die spreker."),
    ]),
    tell(
      "Alles wat die spreker lees, staan tussen die tekens.",
      '["Maak gou,"] roep Sipho, ["die taxi is hier."]',
    ),
    tell("Nou jy. Lees dit met twee stemme. Die tekens staan waar die stem verander."),
  ],
};
const negative: WordLesson[] = [
  {
    kind: "negative",
    band: "4-7",
    prompt: "Maak die sin ontkennend: 'Lwazi eet vis.'",
    when: asks("nie"),
    steps: [
      tell("Afrikaans sê gewoonlik twee keer 'nie'. Soek eers die werkwoord.", "Lwazi [eet] vis."),
      keep("Lwazi eet vis.", "Waar kom die twee nie's? Probeer elkeen.", [
        card(
          "Lwazi eet nie vis nie.",
          true,
          "Die eerste 'nie' staan hier ná die werkwoord. Die tweede sluit die sin.",
        ),
        card(
          "Lwazi eet nie vis.",
          false,
          "Die sin is nog oop. Sit nog 'n 'nie' heel aan die einde.",
        ),
        card(
          "Lwazi nie eet vis nie.",
          false,
          "Die eerste 'nie' kom te vroeg. 'Eet' moet eerste staan.",
        ),
      ]),
      keep("Lwazi het vis geëet.", "En met 'het'? Watter een is reg?", [
        card(
          "Lwazi het nie vis geëet nie.",
          true,
          "Nou staan die eerste 'nie' ná 'het', en die tweede sluit weer die sin.",
        ),
        card(
          "Lwazi het vis geëet nie.",
          false,
          "Hier is net die laaste 'nie'. Die eerste een makeer ná 'het'.",
        ),
        card("Lwazi het nie vis geëet.", false, "Die sin is nog oop. Die laaste 'nie' makeer."),
      ]),
      tell(
        "As niks meer ná die eerste 'nie' kom nie, is net een 'nie' genoeg.",
        "Lwazi eet [nie].",
        "Lwazi eet [nie] vis [nie].",
      ),
      tell("Nou jy. Die eerste 'nie' kom gewoonlik ná die werkwoord of 'het'. Sluit dan die sin."),
    ],
  },
  {
    kind: "negative",
    band: "4-7",
    prompt: "Maak die sin ontkennend: 'Zodwa het iets gesien.'",
    when: asks("word"),
    steps: [
      tell(
        "Party woorde het hul eie nee-woord. Dit begin dikwels met n.",
        "iets → [n]iks",
        "ooit → [n]ooit",
        "êrens → [n]êrens",
      ),
      tryOut("Ruil 'iets'. Watter sin is heeltemal reg?", [
        card(
          "Zodwa het niks gesien nie.",
          true,
          "'Niks' neem die eerste 'nie' se plek. Die laaste 'nie' sluit steeds die sin.",
        ),
        card("Zodwa het niks gesien.", false, "Die sin is nog oop. Die laaste 'nie' makeer."),
        card(
          "Zodwa het nie iets gesien nie.",
          false,
          "So praat ons gewoonlik nie. 'Iets' het sy eie nee-woord.",
        ),
      ]),
      tell("So tel jy: een nee-woord, en een 'nie' aan die einde.", "[niks] gesien [nie]"),
      tell(
        "Nou jy. Watter woord in jou sin het 'n eie nee-woord? Ruil dit. Sluit dan die sin met 'nie'.",
      ),
    ],
  },
  {
    kind: "negative",
    band: "4-7",
    prompt: "Almal is uit die huis. Watter ontkennende sin sê dieselfde?",
    when: asks("same"),
    steps: [
      tell(
        "Party nee-woorde gaan oor mense, ander oor goed.",
        "niemand → geen mens nie",
        "niks → geen ding nie, ook nie 'n druppel nie",
      ),
      keep("Almal is uit die huis.", "Watter sin sê dieselfde?", [
        card("Niemand is in die huis nie.", true, "Geen mens is daar nie."),
        card("Niks is in die huis nie.", false, "Dit gaan oor goed. Die meubels is dalk nog daar."),
        card("Iemand is nie in die huis nie.", false, "Dan is net een mens uit."),
      ]),
      tell("Nou jy. Gaan jou sin oor mense of oor goed? Hoeveel: geen, een of meer?"),
    ],
  },
];

export const LANGUAGE_LESSONS_AF: WordLesson[] = mixed([
  ...figure,
  ...wordMeaning,
  sentenceJob,
  ...wordParts,
  saying,
  proverb,
  ...image,
  ...clauses,
  ...whoDoes,
  ...passive,
  ...abc,
  ...splitWord,
  sameMeaning,
  oppositeMeaning,
  compare,
  ...joining,
  ...adjForm,
  factOpinion,
  mainIdea,
  capitals,
  quotes,
  ...negative,
]);
