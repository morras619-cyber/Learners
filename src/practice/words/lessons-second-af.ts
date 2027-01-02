/**
 * DRAFT second ways of explaining, Afrikaans, not yet read by a teacher or a first-language reader
 * (open question 607). The same idea as lessons-second-en.ts.
 */
import { card, inOrder, inTheText, tell, tryOut, type Card, type WordStep } from "./lesson";
import { SECOND_LANGUAGE_AF } from "./second-language-af";
import { SECOND_SCIENCE_AF } from "./second-science-af";
import { SECOND_SCIENCE_MORE_AF } from "./second-science-more-af";
import { SECOND_AFR_AF } from "./second-afr-af";
import { SECOND_AFR_TERMS_AF } from "./second-afr-terms-af";
import { SECOND_SUB_AF } from "./second-sub-af";

const see = (show: string[], say: string, cards: Card[], frame?: string): WordStep => ({
  ...tryOut(say, cards, frame),
  show,
});

const KOS = ["Palesa laat val haar kos.", "'n Seun sien dit.", "Hy gee vir haar van sy brood."];
const HEK = [
  "Sam het die hek gesluit.",
  "[Vroeër] het hy die hond kos gegee.",
  "[Toe] hardloop hy na die bus.",
];

export const SECOND_WAYS_AF: Record<string, WordStep[]> = {
  ...SECOND_LANGUAGE_AF,
  ...SECOND_SCIENCE_AF,
  ...SECOND_SCIENCE_MORE_AF,
  ...SECOND_AFR_AF,
  ...SECOND_AFR_TERMS_AF,
  ...SECOND_SUB_AF,
  "Sit die storie in volgorde.": [
    see(KOS, "Nog 'n manier: hoe eindig die storie?", [
      card("Hulle deel die brood.", true, "Ja. Dit is die laaste ding wat gebeur."),
      card("Palesa het nie kos nie.", false, "Dit is die probleem. Stories begin dikwels daarmee."),
    ]),
    see(KOS, "Twee kaarte is oor. Watter een is die begin?", [
      card("'n Seun sien haar.", false, "Wat sien hy? Iets het voor dit gebeur."),
      card("Palesa het nie kos nie.", true, "Ja. Die ander kaart kom in die middel."),
    ]),
    tell("Nou jy. Soek eers die einde van jou storie. Soek dan die begin."),
  ],
  "Sit die gebeure in volgorde.": [
    see(HEK, "Nog 'n manier: neem net twee kaarte. Watter een het eerste gebeur?", [
      card("Sam sluit die hek.", false, "Kyk na 'vroeër'. Dit gaan oor die hond."),
      card("Sam gee die hond kos.", true, "Ja. 'Vroeër' wys dat die hond eerste kos gekry het."),
    ]),
    see([HEK[2]], "Nou die derde kaart: Sam hardloop na die bus. Waar pas dit?", [
      card("voor albei", false, "Hy moes nog die hek sluit. Kyk na 'toe'."),
      card("tussen die twee", false, "'Toe' wys wat daarna gebeur. Eers sluit hy die hek."),
      card("ná albei", true, "Ja. 'Toe' sit dit ná die hek, dus ook ná die hond."),
    ]),
    tell("Nou jy. Begin met twee kaarte. Soek dan 'n plek vir elkeen van die ander."),
  ],
  "Skryf in die lydende vorm: 'Die bok vreet die mielies.'": [
    inOrder("Nog 'n manier: bou dit, met die mielies voor. Tik in volgorde.", [
      card("Die mielies", true, "Hulle kom eerste. Die sin gaan nou oor hulle."),
      card("word", true, "'Word' wys dat dit nou gebeur.", "Wat word gevreet? Dit kom eerste."),
      card(
        "deur die bok",
        true,
        "Ná 'deur' staan wie dit doen.",
        "Eers die mielies, en dan die hulpwoord.",
      ),
      card(
        "gevreet.",
        true,
        "Die werkwoord met 'ge' staan heel agter.",
        "Hierdie deel staan heel aan die einde.",
      ),
    ]),
    tell(
      "Nou jy. Bou jou sin: met wie of wat dit gebeur, hulpwoord, deur wie, werkwoord. Hou die tyd dieselfde.",
    ),
  ],
  "Skryf in die bedrywende vorm: 'Die mielies word deur die bok gevreet.'": [
    inOrder("Nog 'n manier: bou dit, met die bok voor. Tik in volgorde.", [
      card("Die bok", true, "Die bok doen dit, dus kom hy eerste."),
      card("vreet", true, "Een werkwoord is nou genoeg.", "Wie doen dit? Dit kom eerste."),
      card(
        "die mielies.",
        true,
        "Laaste kom wat hy vreet. 'Deur' is weg.",
        "Eers wie dit doen, en dan wat hy doen.",
      ),
      card("word", false, "Die bok doen dit self. Hier is nie 'word' nodig nie."),
    ]),
    tell(
      "Nou jy. Begin met wie dit doen. Is dit verby? Dan kom 'het', en die werkwoord heel agter.",
    ),
  ],
  "Kagiso het verkoue, ___ hy sing pragtig.": [
    tell(
      "Nog 'n manier: lees tot by elke voegwoord en stop. Wat moet dan kom?",
      "verkoue, want ... → hoe hy dit gekry het",
      "verkoue, daarom ... → wat dit hom laat doen",
      "verkoue, maar ... → iets wat jy nie verwag nie",
    ),
    tryOut("Hy sing pragtig. Watter een van die drie is dit?", [
      card("hoe hy dit gekry het", false, "Van sing kry 'n mens nie verkoue nie."),
      card("wat dit hom laat doen", false, "Verkoue maak sing moeiliker, nie mooier nie."),
      card("iets wat ek nie verwag nie", true, "Ja. 'Maar' is die woord wat daarheen lei."),
    ]),
    tell("Nou jy. Lees met elke woord tot by die gaping. Wat moet dan kom?"),
  ],
  "Die bus ry stadig. Die pad is nat. Maak een sin.": [
    tryOut("Nog 'n manier: lees net die deel ná die gaping. Is dit 'n goeie sin op sy eie?", [
      card("die pad is nat", true, "Ja, dit staan op sy eie. Dan pas 'want'."),
      card("die pad nat is", false, "Nee, die werkwoord staan agter. Dan pas 'omdat'."),
    ]),
    tell("Nou jy. Lees jou deel alleen. Klink dit soos 'n gewone sin?"),
  ],
  "Die kraan is stukkend, ___ haal ons water by die rivier.": [
    tell(
      "Nog 'n manier: lees tot by elke voegwoord en stop. Wat moet dan kom?",
      "stukkend, want ... → wie of wat dit gebreek het",
      "stukkend, maar ... → iets wat jy nie verwag nie",
      "stukkend, daarom ... → wat ons toe moet doen",
    ),
    tryOut("Ons haal water by die rivier. Watter een van die drie is dit?", [
      card("wie of wat dit gebreek het", false, "Die kraan breek nie omdat ons water haal nie."),
      card("iets wat ek nie verwag nie", false, "Geen kraan, geen water. Ek verwag dit."),
      card("wat ons toe moet doen", true, "Ja. 'Daarom' is die woord wat daarheen lei."),
    ]),
    tell("Nou jy. Lees met elke woord tot by die gaping. Wat moet dan kom?"),
  ],
  "Maak die sin ontkennend: 'Lwazi eet vis.'": [
    inOrder("Nog 'n manier: antwoord met nee. 'Eet Lwazi vis?' Tik op die dele in volgorde.", [
      card("Nee, Lwazi eet", true, "So begin die antwoord."),
      card("nie", true, "Die eerste 'nie' kom ná die werkwoord.", "Begin eers die antwoord."),
      card("vis", true, "Dan kom wat hy nie eet nie.", "Daar kom nog iets voor die vis."),
      card("nie.", true, "En die tweede 'nie' sluit die sin.", "Die punt wys dit is die einde."),
    ]),
    tell("Nou jy. Maak van jou sin 'n vraag. Antwoord dan met nee."),
  ],
  "Maak die sin ontkennend: 'Zodwa het iets gesien.'": [
    inOrder("Nog 'n manier: antwoord met nee. 'Het Zodwa iets gesien?'", [
      card("Nee, Zodwa het", true, "So begin die antwoord."),
      card("niks", true, "Dit is die nee-woord van 'iets'.", "Begin eers die antwoord."),
      card("gesien", true, "Dan kom die werkwoord.", "Eers die nee-woord, dan dit."),
      card("nie.", true, "Een 'nie' sluit die sin.", "Die punt wys dit is die einde."),
    ]),
    tell("Nou jy. Maak van jou sin 'n vraag. Antwoord dan met nee."),
  ],
  "Almal is uit die huis. Watter ontkennende sin sê dieselfde?": [
    see(
      ["Almal is uit die huis."],
      "Nog 'n manier: maak 'n prentjie in jou kop van die eerste sin. Wie sien jy binne?",
      [
        card("geen mens nie", true, "Ja. Die kamers is stil. Dit is wat 'niemand' sê."),
        card("net een mens", false, "'Almal' is uit. Daar bly nie eens een agter nie."),
      ],
    ),
    tell("Nou jy. Watter sin pas by presies dieselfde prentjie?"),
  ],
  "Dit is ons bal. Die bal is ___.": [
    tryOut(
      "Nog 'n manier: toets met 'n naam.",
      [
        card("Hanna se", false, "Hanna se wat? Dit soek nog 'n ding."),
        card("Hanna s'n", true, "Dit kan alleen staan."),
      ],
      "Die bal is ___.",
    ),
    tell("Nou jy. Pas 'se' of 's'n' in jou gaping? Kies dan die woord wat dieselfde werk doen."),
  ],
  "Die kind ___ skoen weg is, huil.": [
    tell("Nog 'n manier: maak twee sinne.", "Die kind huil.", "Die kind [se] skoen is weg."),
    tell("Nou jy. Staan daar 'se' in jou tweede sin? Dan pas 'wie se'."),
  ],
  "Wie vra, en wie vertel?": [
    tryOut("Nog 'n manier: probeer antwoord. Op watter een kan jy antwoord?", [
      card("Wanneer eet ons", true, "Ek kan sê: om een. Dit vra dus."),
      card("Ons eet om een", false, "Hier is niks om te antwoord nie. Dit vertel dus."),
    ]),
    tell("Nou jy. Wag jou sin vir 'n antwoord? Dan vra dit."),
  ],
  "Eina, dit is seer: watter teken?": [
    tryOut("Nog 'n manier: sê 'Eina, dit is seer' op twee maniere. Watter een klink eg?", [
      card("soos 'n robot", false, "'n Robot voel niks nie. Maar hierdie is seer!"),
      card("soos met 'n seer toon", true, "Ja. So 'n groot gevoel kry 'n uitroepteken."),
    ]),
    tell("Nou jy. Sê jou sin op albei maniere. Watter een klink eg?"),
  ],
  "lwazi woon in polokwane: waar kom hoofletters?": [
    inTheText("Nog 'n manier: wie of wat het 'n eie naam? Tik op daardie woorde.", [
      card("lwazi", true, "Ja. So noem ons hom. Groot L."),
      card("woon", false, "Dit is wat hy doen. Dit is nie 'n naam nie."),
      card("polokwane", true, "Ja. So noem ons daardie plek. Groot P."),
    ]),
    tell("Nou jy. Soek die name. Die eerste woord kry ook 'n hoofletter."),
  ],
  "matte koppies en borde: waar kom die komma?": [
    see(
      ["[matte] ... [koppies] en [borde]"],
      "Nog 'n manier: sit jou vinger tussen elke twee dinge. Waar is daar nie 'en' nie?",
      [
        card("tussen matte en koppies", true, "Ja. Daar is nie 'en' nie, dus kom 'n komma daar."),
        card("tussen koppies en borde", false, "Daar staan 'en' reeds tussen die twee."),
      ],
    ),
    tell("Nou jy. Sit jou vinger tussen elke twee dinge. Geen 'en' nie? Dan kom 'n komma."),
  ],
  "kl + ap: watter woord is dit?": [
    tryOut("Nog 'n manier: begin agter. Sê ap. Sit nou die k en die l voor.", [
      card("lap", false, "Hier is net die l voor. Waar is die k?"),
      card("klap", true, "Ja. Kl, en dan ap: klap."),
      card("kap", false, "Hier is net die k voor. Waar is die l?"),
    ]),
    tell("Nou jy. Sê eers die laaste deel. Sit dan die eerste deel voor."),
  ],
  "deur + mat: watter woord is dit?": [
    tryOut("Nog 'n manier: sny die nuwe woord in twee woorde. Waar sny jy deurmat?", [
      card("deu | rmat", false, "'Deu' en 'rmat' is nie woorde nie."),
      card("deur | mat", true, "Ja. 'n Mat by die deur. Niks het weggeraak nie."),
    ]),
    tell("Nou jy. Die antwoord is een woord. Sny dit. Is albei jou woorde heel?"),
  ],
  "Watter meervoud is reg gespel?": [
    see(
      ["roos → rose"],
      "Nog 'n manier: soek 'n woord wat rym of eenders klink. Een boot, twee ...",
      [
        card("bote", true, "Ja. Roos en boot klink ewe lank: een o bly oor."),
        card("botte", false, "Kyk na rose. Daar is net een s."),
      ],
    ),
    see(["sok → sokke"], "Pot het dieselfde kort klank as sok. Een pot, twee ...", [
      card("pote", false, "Kyk na sokke. Daar is twee k's."),
      card("potte", true, "Ja. Sokke, potte: twee dieselfde letters."),
    ]),
    tell("Nou jy. Klink joune lank soos roos, of kort soos sok? Maak dit net so."),
  ],
  "Meer as een lip: een p of twee?": [
    see(["pit → pitte"], "Nog 'n manier: dink aan 'n woord wat jy ken. Een lip, twee ...", [
      card("lipe", false, "Kyk na pitte. Daar is twee t's."),
      card("lippe", true, "Ja. Pitte, lippe: twee dieselfde letters."),
    ]),
    see(["week → weke"], "Reep het dieselfde lang klank as week. Een reep, twee ...", [
      card("repe", true, "Ja. Weke, repe: net een e voor die k of p."),
      card("reepe", false, "Kyk na weke. Een e het weggeval."),
    ]),
    tell("Nou jy. Klink joune kort soos pit, of lank soos week? Maak dit net so."),
  ],
  "Meer as een: kom -e of -s by?": [
    see(["lepel → lepel[s]"], "Nog 'n manier: dink aan 'n woord wat jy ken. Een ketel, twee ...", [
      card("ketele", false, "Ons sê ook nie 'lepele' nie."),
      card("ketels", true, "Ja. Lepels, ketels: albei eindig op -el en kry 'n s."),
    ]),
    see(["berg → berg[e]"], "Berg het net een klap. Een wolk, twee ...", [
      card("wolks", false, "Kyk na berge. Daar kom -e by."),
      card("wolke", true, "Ja. Berge, wolke: woorde met een klap kry dikwels -e."),
    ]),
    tell("Nou jy. Klap jou woord. Klink dit soos lepel, of soos berg?"),
  ],
  "Jou voete is op 'n warmwatersak in die bed. Hoe kom die hitte by hulle?": [
    tell(
      "Nog 'n manier: dink aan 'n bal. Daar is drie maniere om dit by 'n maat te kry.",
      "Julle staan teen mekaar en jy gee dit aan: geleiding",
      "Iemand stap daarmee oor: konveksie",
      "Jy gooi dit oor: straling",
    ),
    tryOut("Jou voete raak aan die sak. Watter een is die meeste soos dit?", [
      card(
        "iemand stap daarmee oor",
        false,
        "Geen lug of water hoef die hitte na jou voete te dra nie.",
      ),
      card("jy gee dit aan", true, "Ja. Hulle raak aan mekaar, dus gaan die hitte reguit oor."),
      card("jy gooi dit oor", false, "Dit is vir wanneer daar 'n ruimte tussen hulle is."),
    ]),
    tell(
      "Hitte is nie 'n bal nie. Dit is energie. Net die manier waarop dit oorgaan, is soos by die bal.",
    ),
    tell("Nou jy. Word die hitte aangegee, deur iets saamgedra, of oorgegooi?"),
  ],
  "Hoekom is dit in Februarie warm in Suid-Afrika, maar koel in Augustus?": [
    tell(
      "Nog 'n manier: sit papier plat neer. Skyn met 'n flits reguit van bo af daarop, en dan skuins.",
      "Reguit af: 'n klein, helder kol",
      "Skuins: 'n lang, flou kol",
    ),
    tryOut("In Februarie leun ons helfte na die Son toe. Watter kol is soos ons lig?", [
      card(
        "die klein, helder kol",
        true,
        "Ja. Dieselfde lig op minder grond, dus word dit warmer.",
      ),
      card("die lang, flou kol", false, "So val die lig in Augustus op ons."),
    ]),
    tell("Nou jy. Is die lig daar soos die klein kol, of soos die lang kol?"),
  ],
  "Jy hou 'n ysblokkie vas. In watter rigting gaan die hitte?": [
    tryOut(
      "Nog 'n manier: 'n pyp verbind 'n vol fles en 'n amper leë fles onder. Waarheen vloei die water?",
      [
        card("na die vol fles", false, "Water klim nie vanself op in 'n voller fles nie."),
        card("na die amper leë fles", true, "Ja, totdat albei ewe hoog staan. Dan hou dit op."),
      ],
    ),
    tell(
      "Hitte is nie water nie. Maar dit gaan ook vanself: van die warmer een na die kouer een.",
      "die vol fles → jou warm hand",
      "die amper leë fles → die ysblokkie",
    ),
    tell("Nou jy. Watter een is warmer? Dit is jou vol fles. Wanneer sal dit ophou?"),
  ],
  "Trek 'n potlood aan jou?": [
    tryOut(
      "Nog 'n manier: staan op Mars op 'n badkamerskaal. Dit wys minder as hier. Wat trek jou ondertoe?",
      [
        card("Mars self", true, "Ja. Mars het massa, dus trek dit."),
        card("niks", false, "Dan sou die skaal 0 wys."),
      ],
    ),
    tell(
      "Mars trek jou dus swakker as die Aarde. Kyk na die massa.",
      "Mars: minder massa, 'n swakker trekkrag",
      "Die Aarde: meer massa, 'n sterker trekkrag",
      "'n Potlood: baie min massa, jy voel die trekkrag nie",
    ),
    tell("Nou jy. Wat trek? Het dit baie massa, of min?"),
  ],
  "Hoekom word dit elke aand donker, terwyl die Son aanhou skyn?": [
    tryOut(
      "Nog 'n manier: kyk na 'n helder venster. Draai stadig om. Wanneer is jou gesig in die donker?",
      [
        card("as my rug na die venster wys", true, "Ja. Die venster skyn nog. Jy het weggedraai."),
        card("as die venster ophou skyn", false, "Die venster bly die hele tyd helder."),
      ],
    ),
    tell("Jy is die Aarde, en die venster is die Son. Een draai is een dag en nag."),
    tell("Nou jy. Wys daardie plek na die venster, of het dit weggedraai?"),
  ],
  "'n Speelgoedtrein het sy hele spoor nodig. Wat as jy een stuk uithaal?": [
    tryOut(
      "Nog 'n manier: dink aan 'n fietsketting. Dit loop heel rondom. Een skakel breek. En nou?",
      [
        card(
          "Die wiel draai stadiger.",
          false,
          "As die ketting breek, kan jou trap die wiel glad nie meer laat draai nie.",
        ),
        card(
          "Jy trap, maar die wiel word nie gedryf nie.",
          true,
          "Ja. Een breuk, en alles hou op.",
        ),
      ],
    ),
    tell(
      "'n Stroombaan moet ook heel rondom gaan. Maar die drade beweeg nie.",
      "jou bene → die battery of die kragstasie",
      "die ketting → die pad",
      "die wiel → die gloeilamp",
    ),
    tell("Nou jy. Gaan die pad heel rondom, soos die ketting, of eindig dit êrens?"),
  ],
  "Maak 'n trui jou warm?": [
    tryOut(
      "Nog 'n manier: draai een ysblokkie in 'n trui toe. Los een op 'n bord. Watter een smelt eerste?",
      [
        card("die een in die trui", false, "'n Trui het geen eie hitte om te gee nie."),
        card(
          "die een op die bord",
          true,
          "Ja. Die trui laat die hitte van die kamer net stadig in.",
        ),
      ],
    ),
    tell("Dit is dieselfde trui. By jou gaan hitte stadig uit, en by die ys gaan hitte stadig in."),
    tell("Nou jy. Waar is die hitte? Moet dit deurkom, of moet dit daar bly?"),
  ],
};
