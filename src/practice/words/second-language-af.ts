/**
 * DRAFT second ways of explaining language and reading, Afrikaans, January 2027 (see lessons-second-en.ts).
 * A teacher must confirm each one (open question 607).
 */
import { card, emoji, pic, tell, tryOut, type Card, type WordStep } from "./lesson";
import type { PictureWord } from "@/questions/pictures";

const see = (show: string[], say: string, cards: Card[], frame?: string): WordStep => ({
  ...tryOut(say, cards, frame),
  show,
});
const p = (word: PictureWord, fits: boolean, reply: string) => pic(word, "af", fits, reply);

/** Start and end of a word get a place on the body: the mix-up is hearing the sound at the start. */
const opArm = (word: PictureWord, line: string): WordStep => ({
  ...tell("Nog 'n manier: sê die woord teen jou arm af. Die einde is by jou hand.", line),
  emoji: emoji(word),
});
const ARM = tell("Nou jy. Sê elke woord teen jou arm af. Wat is by jou hand?");

/** Put the sound in the word: only a word that has it already stays the same. */
const ruil = (word: PictureWord, sound: string, line: string): WordStep => ({
  ...tell(`Nog 'n manier: sit ${sound} in die middel. Is dit nog dieselfde woord?`, line),
  emoji: emoji(word),
});
const RUIL = tell(
  "Nou jy. Vat elke woord stukkie vir stukkie. Sit jou klank in. Watter stukkie bly dieselfde?",
);

const HENNE = ["Tumi het twee henne.", "Die henne slaap in 'n hok."];
const BUS = ["In die week vertrek die bus om ses.", "Op Sondae vertrek dit 'n uur later."];
const VLIEERS = [
  "Graad 5 het 'n nuwe vlieërklub.",
  "Hulle kom Vrydae bymekaar.",
  "Verlede week was hul twintig vlieërs in die lug.",
];
const KONSERT = [
  "Nandi moet vanaand sing.",
  "Vanoggend is haar stem weg.",
  "Mia leer die lied en sing in haar plek.",
];
const PAK = ["Ayesha pak 'n flits en twee appels in.", "Haar reënjas bly tuis. Die lug is blou."];
const TOUE = ["tou A hou 10 kg", "tou B hou 30 kg", "tou C hou 50 kg"];

export const SECOND_LANGUAGE_AF: Record<string, WordStep[]> = {
  "Watter een eindig met s?": [
    opArm("cat", "skouer: k   elmboog: a   hand: [t]"),
    tryOut("Nou hierdie twee. Watter een het s by jou hand?", [
      p("sun", false, "S is by my skouer. By my hand hoor ek n."),
      p("house", true, "H is by my skouer. S is by my hand. Ja!"),
    ]),
    ARM,
  ],
  "Watter een eindig met n?": [
    opArm("tree", "skouer: b   elmboog: oo   hand: [m]"),
    tryOut("Nou hierdie twee. Watter een het n by jou hand?", [
      p("moon", true, "M is by my skouer. N is by my hand. Ja!"),
      p("nose", false, "N is by my skouer. By my hand hoor ek s."),
    ]),
    ARM,
  ],
  "Watter een eindig met rt?": [
    {
      ...tryOut("Nog 'n manier: laat 'n klank weg. Sê hart sonder die r. Wat hoor jy?", [
        card("hat", true, "Ja. Dit is nie meer hart nie. Die r moet daar wees."),
        card("hart", false, "Die r is nog daar. Sê net: ha, t."),
      ]),
      emoji: emoji("heart"),
    },
    tryOut("Laat nou die t weg. Wat hoor jy?", [
      card("hat", false, "Hier is die t nog daar. Die r is weg."),
      card("har", true, "Ja. Ook nie hart nie. Hart het r en t nodig."),
    ]),
    tell("Nou jy. Sê elke woord. Is altwee klanke daar, of is een weg?"),
  ],
  "Watter een eindig met lk?": [
    {
      ...tryOut("Nog 'n manier: laat 'n klank weg. Sê melk sonder die l. Wat hoor jy?", [
        card("melk", false, "Die l is nog daar. Sê net: me, k."),
        card("mek", true, "Ja. Dit is nie meer melk nie. Die l moet daar wees."),
      ]),
      emoji: emoji("milk"),
    },
    tryOut("Laat nou die k weg. Wat hoor jy?", [
      card("mel", true, "Ja. Ook nie melk nie. Melk het l en k nodig."),
      card("mek", false, "Hier is die k nog daar. Die l is weg."),
    ]),
    tell("Nou jy. Sê elke woord. Is altwee klanke daar, of is een weg?"),
  ],
  "In watter een hoor jy a?": [
    ruil("fish", "a", "v[i]s met a: v[a]s. Dit is nie meer vis nie."),
    tryOut("Sit a in hierdie twee. Watter een bly dieselfde?", [
      p("goat", false, "Met a sê ek bak. Dit is nie meer bok nie."),
      p("cat", true, "Met a bly dit kat. Die a was al daar. Ja!"),
    ]),
    RUIL,
  ],
  "In watter een hoor jy o?": [
    ruil("bus", "o", "b[u]s met o: b[o]s. Dit is nie meer bus nie."),
    tryOut("Sit o in hierdie twee. Watter een bly dieselfde?", [
      p("sun", true, "Met o bly dit son. Die o was al daar. Ja!"),
      p("fish", false, "Met o sê ek vos. Dit is nie meer vis nie."),
    ]),
    RUIL,
  ],
  "In watter een hoor jy oe?": [
    ruil("dress", "oe", "r[o]k met oe: r[oe]k. Dit is nie meer rok nie."),
    tryOut("Sit oe in hierdie twee. Watter een bly dieselfde?", [
      p("leg", false, "Met oe sê ek boen. Dit is nie meer been nie."),
      p("book", true, "Met oe bly dit boek. Die oe was al daar. Ja!"),
    ]),
    RUIL,
  ],
  "In watter een hoor jy aa?": [
    ruil("ball", "aa", "b[a]l met aa: b[aa]l. Dit is nie meer bal nie."),
    tryOut("Sit aa in hierdie twee. Watter een bly dieselfde?", [
      p("cheese", true, "Met aa bly dit kaas. Die aa was al daar. Ja!"),
      p("tree", false, "Met aa sê ek baam. Dit is nie meer boom nie."),
    ]),
    RUIL,
  ],
  "Waar of onwaar? Die henne slaap in 'n boom.": [
    see(HENNE, "Nog 'n manier: maak dit 'n vraag. Waar slaap die henne?", [
      card("in 'n hok", true, "Ja. Dit is wat die storie sê."),
      card("in 'n boom", false, "Die storie sê dit nie. Lees die laaste sin."),
    ]),
    tryOut("Die sin sê: in 'n boom. Is dit jou antwoord ook?", [
      card("ja", false, "My antwoord was hok. 'n Hok is nie 'n boom nie."),
      card("nee", true, "Die storie sê hok. Die sin is dus onwaar."),
    ]),
    tell("Nou jy. Maak dit 'n vraag. Laat die storie eerste antwoord."),
  ],
  "Waar of onwaar? Tumi het henne.": [
    see(HENNE, "Nog 'n manier: teken die storie in jou kop. Wat sien jy?", [
      card("Tumi sonder henne", false, "Lees weer die eerste sin. Teken die henne by."),
      card("Tumi en twee henne", true, "Ja. Dit is die prent van hierdie storie."),
    ]),
    tryOut("Soek dit nou in jou prent: Tumi het henne. Is dit daar?", [
      card("ja", true, "Ek sien Tumi. Ek sien henne. Dit is dus waar."),
      card("nee", false, "Hoeveel henne het jy geteken? Dit is hare."),
    ]),
    tell("Nou jy. Teken net wat jou storie sê. Is die sin daarin?"),
  ],
  "nes, jas, web: watter woord kom eerste?": [
    see(
      ["a b c d e f g h i j k l m", "n o p q r s t u v w x y z"],
      "Nog 'n manier: sny die alfabet in twee. Watter woord hoort in die boonste helfte?",
      [
        card("web", false, "W is in die onderste helfte, naby die einde."),
        card("jas", true, "Ja. J is in die boonste helfte. Jas is eerste."),
        card("nes", false, "Die onderste helfte begin met n. Kyk in die boonste ry."),
      ],
    ),
    see(["n o p q r s t u v w x y z"], "Twee bly oor. Watter een kom nou?", [
      card("nes", true, "Ja. Hierdie helfte begin met n. Web is laaste."),
      card("web", false, "W is naby die einde. N kom voor w."),
    ]),
    tell("Nou jy. Soek elke woord se helfte. Almal in een helfte? Sê net daardie helfte op."),
  ],
  "bok, bring, vaak: watter een is die selfstandige naamwoord?": [
    tryOut(
      "Nog 'n manier: sê elke woord hier. Watter een noem iets?",
      [
        card("vaak", false, "Die vaak wat? Daar kort nog iets."),
        card("bok", true, "Daar is die bok! Dit is die naam van 'n dier."),
        card("bring", false, "Die bring? Hier is dit nie die naam van iets nie."),
      ],
      "Daar is die ___!",
    ),
    tell(
      "'n Selfstandige naamwoord is 'n naam. Party kan jy sien, en party nie.",
      "ek sien dit: die [bok]",
      "ek voel dit: [blydskap]",
    ),
    tell("Nou jy. Watter een pas by 'daar is die', en nie by 'ek kan' nie?"),
  ],
  "klim, lepel, modderig: watter een is die werkwoord?": [
    tell("Nog 'n manier: vertel van gister. Dan kry baie werkwoorde ge.", "Gister het ek [ge]was."),
    tryOut(
      "Watter een pas hier?",
      [
        card("lepel", false, "In die boom gelepel? Hier is 'n lepel 'n ding."),
        card("klim", true, "In die boom geklim. Ja, hier is dit die werkwoord!"),
        card("modderig", false, "In die boom gemodderig? Nee. Modderig sê hoe iets is."),
      ],
      "Gister het ek in die boom ge___.",
    ),
    tell("Nou jy. Vertel met elke woord van gister. Watter een pas?"),
  ],

  "Waar of onwaar? Die Sondagbus vertrek om ses.": [
    see(BUS, "Nog 'n manier: maak 'n vraag daarvan. Hoe laat vertrek die Sondagbus?", [
      card("om ses", false, "Dit is die bus in die week. Lees ook die tweede sin."),
      card("om sewe", true, "Ja. Ses-uur, en dan 'n uur later."),
      card("die teks sê nie", false, "Jy kan dit uitwerk: 'n uur later as ses."),
    ]),
    tryOut("Kyk nou weer na die stelling: 'om ses'. Is dit jou antwoord?", [
      card(
        "Nee, dit verskil.",
        true,
        "Dus is dit onwaar. Jy het eers self gesoek, en toe vergelyk.",
      ),
      card("Ja, dit klop.", false, "Jy het sewe gekry. Die stelling sê ses."),
    ]),
    tell("Nou jy. Maak 'n vraag van die stelling. Soek die antwoord in die teks, en vergelyk dan."),
  ],
  "Waar of onwaar? Besoekers mag nie die eende voer nie.": [
    see(
      ["Hou asseblief jou brood vir jouself."],
      "Nog 'n manier: sê ook die teenoorgestelde. Watter een van die twee bots met die teks?",
      [
        card(
          "Besoekers mag die eende voer.",
          true,
          "Ja. As jy hulle voer, hou jy nie jou brood vir jouself nie.",
        ),
        card(
          "Besoekers mag nie die eende voer nie.",
          false,
          "Dit bots nie. Jy hou jou brood, en die eende kry niks.",
        ),
      ],
    ),
    tell(
      "Albei kan nie waar wees nie. Die teenoorgestelde is onwaar, dus is die stelling waar.",
      "mag voer → [bots] met die teks",
      "mag nie voer nie → [pas] by die teks",
    ),
    tell("Nou jy. Sê jou stelling met 'nie' en sonder 'nie'. Watter een bots met die teks?"),
  ],
  "Wat beteken die spreekwoord 'Wat jy saai, sal jy maai'?": [
    see(["Wat jy saai, sal jy maai."], "Wanneer sê Ouma dit?", [
      card("Ek weet nie hoe om te plant nie.", false, "Ouma praat nie regtig van plant nie."),
      card(
        "Ek het niks geleer nie, en nou is die toets moeilik.",
        true,
        "Ja. Sy wil hê jy moet sien waar dit vandaan kom.",
      ),
      card("Dit reën op my verjaardag.", false, "Jy het nie die reën gemaak nie."),
    ]),
    tryOut("Wat wil Ouma vir jou sê?", [
      card(
        "Koop vir jou saad.",
        false,
        "Saad help nie met 'n toets nie. Soek die raad, nie die prentjie nie.",
      ),
      card("Dit kom van wat jy self doen.", true, "Ja. Dit is die betekenis, sonder die plaas."),
    ]),
    tell("Nou jy. Wanneer sal iemand jou spreekwoord sê? Wat wil hy of sy daarmee sê?"),
  ],
  "Die nat vloer is so glad soos ___.": [
    tryOut(
      "Nog 'n manier: begin agter, by die ding. Watter woord pas by skuurpapier?",
      [
        card("glad", false, "Dink hoe dit voel. Dit krap jou vingers."),
        card("grof", true, "Ja. Dit is waarvoor almal skuurpapier ken."),
      ],
      "so ___ soos skuurpapier",
    ),
    tryOut(
      "En watter woord pas by nat seep?",
      [
        card("glad", true, "Ja. En 'glad' is die woord in ons sin. Dus pas seep."),
        card("grof", false, "Nat seep krap nie. Dit gly uit jou hand."),
      ],
      "so ___ soos seep",
    ),
    tell("Nou jy. Gee vir elke antwoord sy eie woord. Watter een kry die woord in jou sin?"),
  ],
  "Sit in alfabetiese volgorde: gras, geld, glas.": [
    see(["g[r]as", "g[e]ld"], "Nog 'n manier: vat net twee woorde. Watter een kom eerste?", [
      card("geld", true, "Ja. E kom voor r. Hierdie twee het nou hul plek."),
      card("gras", false, "Albei begin met g. Dan kom r eers ná e."),
    ]),
    see(["geld ... gras"], "Nou glas. Waar pas dit?", [
      card("voor geld", false, "L kom ná e, dus kom glas ná geld."),
      card("tussen die twee", true, "Ja. L kom ná e, maar voor r."),
      card("ná gras", false, "R kom ná l, dus kom glas voor gras."),
    ]),
    tell("Nou jy. Vergelyk net twee woorde op 'n slag. Watter een kom elke keer eerste?"),
  ],
  "Watter woord is 'n sinoniem van 'gesond'?": [
    tryOut("Nog 'n manier: gebruik die teenoorgestelde. Wat is die teenoorgestelde van 'gesond'?", [
      card("oud", false, "'Oud' is die teenoorgestelde van 'jonk'. Ons soek iets oor hoe jy voel."),
      card("siek", true, "Ja. Hou daardie woord. Dit gaan jou help kies."),
    ]),
    tryOut("Watter een se teenoorgestelde is ook 'siek'?", [
      card("fris", true, "Ja. Dieselfde teenoorgestelde, en albei sê jy makeer niks."),
      card("jonk", false, "Die teenoorgestelde daarvan is 'oud'. Dit pas dus nie by 'gesond' nie."),
    ]),
    tell(
      "Nou jy. Wat is jou woord se teenoorgestelde? Watter antwoord deel dit? Geen? Sê wat jou woord beteken.",
    ),
  ],
  "Watter woord is die teenoorgestelde van 'nat'?": [
    tryOut("Nog 'n manier: vat een handdoek. Wat kan dit nooit tegelyk wees nie?", [
      card("nat en skoon", false, "Dit kan. Dink aan 'n handdoek wat pas gewas is."),
      card("nat en droog", true, "Ja. Die een sluit die ander uit."),
      card("nat en klam", false, "Klam is al 'n bietjie nat. Hulle sluit mekaar nie uit nie."),
    ]),
    tryOut("Nog 'n toets. Die handdoek is glad nie nat nie. Wat moet dit dan wees?", [
      card("skoon", false, "Nie altyd nie. Dit kan vol stof wees en tog nie nat nie."),
      card("droog", true, "Ja. Albei toetse pas, dus is dit die teenoorgestelde."),
    ]),
    tell(
      "Nou jy. Kan iets albei tegelyk wees? Dan pas dit nie. Twee oor? Kies die een wat die meeste verskil.",
    ),
  ],
  "Hierdie tou is ___ as daardie een.": [
    see(TOUE, "Nog 'n manier: sit drie toue in 'n ry. Watter woord kan net een van hulle kry?", [
      card("sterkste", true, "Ja, net C. Geen tou in die ry hou meer nie."),
      card("sterker", false, "B is sterker as A, en C is sterker as B. Dit is twee toue."),
    ]),
    see(TOUE, "'Hierdie tou is ___ as daardie een.' Kan dit oor B gaan?", [
      card("Nee, net oor C.", false, "Die sin sit net twee toue langs mekaar. Kyk na A en B."),
      card(
        "Ja, B teen A.",
        true,
        "B is sterker as A, maar nie as almal nie. Dus is die woord 'sterker'.",
      ),
    ]),
    tell("Nou jy. Gaan jou sin oor die wenner van almal, of net oor een teenoor 'n ander?"),
  ],
  "Feit of mening: 'Ons brug is 40 meter lank'?": [
    see(
      ["Ben: Die brug is mooi.", "Zodwa: Die brug is lelik."],
      "Nog 'n manier: laat twee maats verskil. Moet een van hulle verkeerd wees?",
      [
        card("Nee", true, "Elkeen mag voel soos hy of sy wil. Albei gee dus 'n mening."),
        card(
          "Ja",
          false,
          "Elkeen sê wat hy of sy voel. Niemand kan bewys dat die ander verkeerd is nie.",
        ),
      ],
    ),
    see(
      ["Ben: Dit is 40 meter lank.", "Zodwa: Dit is 50 meter lank."],
      "En nou? Moet een van hulle verkeerd wees?",
      [
        card("Nee", false, "Dieselfde brug kan nie 40 en 50 meter lank wees nie."),
        card("Ja", true, "'n Brug het een lengte. Meet dit: 40. Ben se sin is dus 'n feit."),
      ],
    ),
    tell("Nou jy. Laat iemand van jou sin verskil. Kan julle nagaan wie reg is?"),
  ],
  "Waaroor gaan die teks oor die vlieërklub?": [
    see(VLIEERS, "Nog 'n manier: bedek die sin oor Vrydae. Pas die ander twee nog bymekaar?", [
      card("Ja", true, "Vrydag is dus net 'n klein deel. Die teks kan daarsonder klaarkom."),
      card("Nee", false, "Lees hulle: 'n nuwe klub, en hul vlieërs. Dit pas nog."),
    ]),
    see(VLIEERS.slice(1), "Nou is die klub weg. Wat gebeur?", [
      card("Niks verander nie.", false, "Wie is 'hulle'? Wie se vlieërs is dit?"),
      card(
        "Ek weet nie wie 'hulle' is nie.",
        true,
        "Ja. Alles draai om die klub. Daaroor gaan die teks.",
      ),
    ]),
    tell("Nou jy. Haal elke antwoord uit die teks. Sonder watter een val die res uitmekaar?"),
  ],
  "Op watter dag het Kabelo die minste voëls gesien?": [
    see(
      ["Maandag: ● ● ● ● ● ●", "Dinsdag: ● ● ● ● ● ● ● ● ● ● ●", "Woensdag: ● ● ● ●"],
      "Nog 'n manier: teken 'n kol vir elke voël. Watter dag het die kortste ry?",
      [
        card(
          "Woensdag",
          true,
          "Ja. Die kortste ry is die minste. Die naam daarby is die antwoord.",
        ),
        card("Maandag", false, "Dit staan eerste, maar daar is 'n korter ry."),
        card("Dinsdag", false, "Dit is die langste ry. Toe het Kabelo die meeste voëls gesien."),
      ],
    ),
    tell("In 'n tekening sien jy dit dadelik.", "langste ry → meeste", "kortste ry → minste"),
    tell("Nou jy. Sit elke getal op 'n lyn, die kleinste links. Watter kant het jy nodig?"),
  ],
  "Kies AL die dinge wat Ayesha vir die staptog inpak.": [
    see(PAK, "Nog 'n manier: maak jou eie lys. Wat gaan in?", [
      card("flits, appels, reënjas", false, "Waar bly die reënjas? Lees weer die tweede sin."),
      card("flits", false, "Dit is 'n begin. Lees daardie sin tot aan die einde."),
      card("flits, appels", true, "Ja. Dit is die hele lys, en dit kom uit die teks."),
    ]),
    tryOut("Kyk nou na die antwoorde: kaart, appels, reënjas, flits. Watter antwoorde merk jy?", [
      card(
        "'n kaart ook",
        false,
        "'n Kaart is handig op 'n staptog. Maar dit is nie op jou lys nie.",
      ),
      card(
        "net wat op my lys is",
        true,
        "Ja: appels en flits. 'n Antwoord kan ander woorde daarvoor gebruik.",
      ),
    ]),
    tell("Nou jy. Bedek die antwoorde. Maak jou eie lys. Merk dan wat daarop is."),
  ],
  "Wat beteken 'gepruttel'?": [
    see(
      ["Die bakkie het [ ... ].", "Dit het twee keer geruk en gaan staan. Die tenk was leeg."],
      "Nog 'n manier: bedek die woord en die antwoorde. Wat sou jy daar skryf?",
      [
        card(
          "gehoes en geskud",
          true,
          "Ja. Soek nou die antwoord wat die naaste aan jou eie woorde is.",
        ),
        card("vinnig weggery", false, "Met 'n leë tenk? Lees weer die tweede sin."),
      ],
    ),
    see(
      ["Pa se bene was twee nat noedels."],
      "Is dit 'n prentjie? Beeld dit uit. Staan op noedelbene. Wat gebeur?",
      [
        card("Ek word honger.", false, "Niemand eet hier nie. Voel wat jou bene doen."),
        card("Ek sak inmekaar.", true, "Ja, hulle is te slap om jou te dra. So het Pa gevoel."),
      ],
    ),
    tell("Nou jy. Bedek die woorde, of beeld hulle uit. Watter antwoord is die naaste aan joune?"),
  ],
  "Wat is die probleem in die storie oor die konsert?": [
    see(KONSERT, "Nog 'n manier: begin by die einde. Mia sing. Hoekom was dit nodig?", [
      card("Nandi kon nie sing nie.", true, "Ja. Mia maak dit reg. Dit was dus die probleem."),
      card(
        "Mia het 'n mooi stem.",
        false,
        "Dalk. Maar dit is nie 'n rede om Nandi se plek in te neem nie.",
      ),
    ]),
    tryOut("Toets dit. Nandi word wakker en haar stem is reg. Wat bly van die storie oor?", [
      card("Dieselfde storie.", false, "Sou Mia dan nog die lied moes leer?"),
      card(
        "Amper niks. Sy sing net.",
        true,
        "Ja. Sonder die probleem is daar niks om reg te maak nie.",
      ),
    ]),
    tell(
      "Nou jy. Haal elke antwoord uit die storie. Wanneer is daar niks meer om reg te maak nie?",
    ),
  ],
  "Ons ___ vandag Ouma se verjaardag.": [
    see(
      ["Ons [fier] vandag Ouma se verjaardag."],
      "Nog 'n manier: lees presies wat die letters sê. Wat staan nou hier?",
      [
        card("Ons hou vandag fees.", false, "So klink dit vir jou oor. Maar 'fier' beteken trots."),
        card(
          "Ons trots vandag.",
          true,
          "Ja. Dit is nie 'n sin nie. Dus is dit die verkeerde woord.",
        ),
      ],
    ),
    tryOut("Watter letters sê dat ons fees hou?", [
      card("fier", false, "Daardie letters sê 'trots'."),
      card("vier", true, "Ja. Nou sê die letters en die sin dieselfde."),
    ]),
    tell("Nou jy. Skryf elke woord in. Wat sê daardie letters regtig? Pas dit?"),
  ],
};
