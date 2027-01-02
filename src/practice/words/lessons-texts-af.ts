/**
 * DRAFT Afrikaans lessons for kinds-texts.ts, not yet read by a teacher or a first-language reader.
 */
import { ABOUT_A_LIFE, WHICH_KIND, WHICH_WORDS } from "./kinds-texts";
import { card, keep, mixed, tell, tryOut, type WordLesson } from "./lesson";

const band = "4-7";

export const TEXT_LESSONS_AF: WordLesson[] = mixed([
  {
    kind: "text-kind",
    band,
    when: (q) => !WHICH_KIND.test(q.prompt),
    prompt: "Wat maak hierdie teks 'n partytjie-uitnodiging?",
    steps: [
      tell(
        "Vra eers waarvoor die teks is. Lindiwe moet op die regte dag na 'n partytjie kom.",
        "Hallo Lindiwe! Kom na my partytjie!",
        "Saterdag, 2-uur, Proteastraat 12",
      ),
      tryOut("Watter een hoort by elke uitnodiging?", [
        card(
          "waarheen jy genooi word",
          true,
          "Daarsonder weet jy nie waarheen jy gaan nie. Daarom het elke uitnodiging dit.",
        ),
        card(
          "die naam Lindiwe",
          false,
          "Dit staan in hierdie een. Sou Lindiwe se naam op jou uitnodiging ook staan?",
        ),
        card("'n spyskaart met pryse", false, "Dit is vir 'n restaurant. En sien jy dit hier?"),
      ]),
      tell(
        "Twee klein vragies vir elke antwoord:",
        "Sien ek dit in hierdie teks?",
        "Sou 'n ander teks van hierdie soort dit ook hê?",
      ),
      tell("Nou jy. Waarvoor is jou teks? Vra dan die twee vragies oor elke antwoord."),
    ],
  },
  {
    kind: "text-kind",
    band,
    when: (q) => WHICH_KIND.test(q.prompt) && !ABOUT_A_LIFE(q),
    prompt: "'2 pasteie R30, 1 sap R12, totaal R42. Dankie!' Wat is dit?",
    steps: [
      tell(
        "Drie vrae help. Jy kan dit oor enige teks vra.",
        "Wie het dit gemaak, en vir wie?",
        "Waarvoor is dit?",
        "Hoe lyk dit?",
      ),
      keep("2 pasteie R30, 1 sap R12, totaal R42", "Wie het dit nodig, en waarvoor?", [
        card("Iemand wat die prys wil nagaan", true, "Ja: 'n kasregisterstrokie."),
        card("Iemand wat wil bak", false, "Dan het jy stappe nodig. Hier is net pryse."),
      ]),
      tell(
        "Waarvoor 'n teks is, bepaal hoe dit lyk.",
        "kyk wat ek betaal het → 'n lys met pryse en 'n totaal",
      ),
      tell("Nou jy. Wie sou dit gebruik, en waarvoor? Soek die naam wat daarby pas."),
    ],
  },
  {
    kind: "persuade",
    band,
    when: (q) => !WHICH_WORDS.test(q.prompt),
    prompt: "Hoekom wys die sopadvertensie 'n gesin wat om die tafel lag?",
    steps: [
      tell(
        "'n Advertensie wil iets van jou hê. Vra dit eerste.",
        "GLOED-SOP. Want jou gesin kom eerste.",
        "Dit wil hê jy moet [hierdie sop koop].",
      ),
      tryOut("Jy sien die gesin lag. Wat gebeur in jou kop?", [
        card(
          "Dit lyk lekker. Ek wil dit ook hê.",
          true,
          "So werk dit. Jy wil ook so gelukkig voel.",
        ),
        card(
          "Nou weet ek wat in die sop is.",
          false,
          "Kyk weer. Kan jy dit sien as jy na die gesin kyk?",
        ),
        card(
          "Nou weet ek wat dit kos.",
          false,
          "Daar is nêrens 'n prys nie. Die prent doen iets anders.",
        ),
      ]),
      tell(
        "Volg dus die pad van die prent of die woorde na jou toe.",
        "wat ek sien → wat ek voel of dink → wat ek dan doen",
      ),
      tell("Nou jy. Kyk weer na die woorde of die prent. Wat laat dit jou voel of dink?"),
    ],
  },
  {
    kind: "text-kind",
    band,
    when: (q) => WHICH_KIND.test(q.prompt) && ABOUT_A_LIFE(q),
    prompt: "'n Rivier wat raas, 'n vloed in die nuus, 'n brief aan Ouma: wat is die verskil?",
    steps: [
      tell(
        "Twee vrae help jou om sulke tekste uitmekaar te ken.",
        "Is dit waar, of uitgedink?",
        "Wie skryf: die persoon self, of iemand anders?",
      ),
      tryOut("Die eerste vraag. Watter een is uitgedink?", [
        card(
          "Die rivier het met die seun geraas.",
          true,
          "'n Rivier kan nie raas nie. Iemand het dit uitgedink.",
        ),
        card(
          "Die rivier het veertig huise oorstroom.",
          false,
          "Dit is nuus. Jy kan dit gaan nagaan.",
        ),
        card(
          "Liewe Ouma, ek het vandag die vloed gesien.",
          false,
          "Iemand vertel wat hy of sy regtig gesien het.",
        ),
      ]),
      tryOut("Die tweede vraag. Waar skryf iemand oor sy of haar eie dag?", [
        card("Liewe Ouma, ek het vandag die vloed gesien.", true, "'Ek' is die een wat skryf."),
        card(
          "Ben het die vloed gesien en twee mense gehelp.",
          false,
          "Ben se dag, maar iemand anders skryf.",
        ),
      ]),
      tell("Nou jy. Is dit waar of uitgedink? Het die persoon dit self geskryf, of iemand anders?"),
    ],
  },
  {
    kind: "persuade",
    band,
    when: (q) => WHICH_WORDS.test(q.prompt),
    prompt: "Watter woorde in hierdie broodadvertensie por jou aan om te koop?",
    steps: [
      tell(
        "'n Advertensie vertel jou dinge, maar dit por jou ook aan. Leer om die verskil te sien.",
        "Brood soos Ouma s'n! 7-uur gebak. R18 per brood.",
      ),
      tryOut("Watter woorde por jou aan?", [
        card("Brood soos Ouma s'n!", true, "Jy kan dit nie meet nie. Dit gee jou 'n warm gevoel."),
        card(
          "R18 per brood",
          false,
          "Jy kan die prys by die betaalpunt nagaan. Dit vertel jou net iets.",
        ),
        card("7-uur gebak", false, "Dit klink lekker, maar jy kan sewe-uur gaan kyk."),
      ]),
      tell(
        "Toets elke antwoord op dieselfde manier.",
        "ek kan dit nagaan, tel of meet → dit vertel my iets",
        "'n gevoel, 'n groot bewering, haas → dit por my aan",
      ),
      tell("Nou jy. Kan jy dit nagaan, of moet dit jou net 'n gevoel gee?"),
    ],
  },
  {
    kind: "stereotype",
    band,
    prompt: "Waar sit hierdie teks 'n hele groep mense in een boksie?",
    steps: [
      tell(
        "'n Stereotipe sê almal in 'n groep is dieselfde. Dit is nie regverdig teenoor hulle nie.",
        "'n hele groep + almal dieselfde = 'n stereotipe",
      ),
      tryOut("Watter sin doen dit?", [
        card("Oumas hou van brei.", true, "Dit praat van almal. Baie van hulle brei nooit."),
        card("My ouma brei elke aand.", false, "Dit gaan oor een mens, en dit kan waar wees."),
        card("Sommige oumas hardloop wedlope.", false, "'Sommige' laat plek vir die ander."),
      ]),
      tell(
        "Die woord 'alle' hoef nie daar te wees nie. Toets dit: ken jy iemand wat anders is?",
        "Oumas hou van brei. → Wat van [myne]?",
      ),
      tell("Nou jy. Watter antwoord praat van 'n hele groep asof hulle almal eenders is?"),
    ],
  },
  {
    kind: "real-or-not",
    band,
    prompt: "Watter ding in hierdie bokstorie sou jy eendag regtig kon sien?",
    steps: [
      tell(
        "In 'n storie kan enigiets gebeur. Toets elke ding: sou ek dit in die regte wêreld kon sien?",
      ),
      tryOut("Watter een sou jy regtig kon sien?", [
        card("'n Bok kou 'n koerant.", true, "Vreemd, maar bokke kou wel papier. Dit kan gebeur."),
        card("'n Bok lees 'n koerant.", false, "'n Bok kan daarna kyk, maar hy kan nie lees nie."),
        card(
          "'n Koerant vertel vir die bok 'n grap.",
          false,
          "Papier kan nie praat nie. Net in 'n storie.",
        ),
      ]),
      tell(
        "Vreemd is nie dieselfde as onmoontlik nie. Kyk wie doen wat.",
        "'n bok [kou]: ja   'n bok [lees]: nee",
      ),
      tell("Nou jy. Kyk wat die vraag vra: wat kan gebeur, of wat nie kan gebeur nie?"),
    ],
  },
]);
