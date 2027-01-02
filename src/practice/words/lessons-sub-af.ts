/**
 * DRAFT lessons for Geography, History, Economic and Management Sciences, Technology, Life Skills and
 * the arts, Afrikaans, 1 January 2027. One lesson is one way of thinking (see kinds-sub.ts). The
 * examples are our own. A teacher and a first-language reader must check each one.
 */
import { usualLesson } from "./kinds-sub";
import { ARTS_LESSONS_AF } from "./lessons-arts-af";
import { EMS_LESSONS_AF } from "./lessons-ems-af";
import { LIFE_LESSONS_AF } from "./lessons-life-af";
import { MORE_LESSONS_AF } from "./lessons-more-af";
import { SUB_MORE_AF } from "./lessons-sub-more-af";
import { SUB_THIRD_AF } from "./lessons-sub-third-af";
import { card, inOrder, mixed, tell, tryOut, type Card, type WordLesson } from "./lesson";

const see = (show: string[], say: string, cards: Card[]) => ({ ...tryOut(say, cards), show });

const geld: WordLesson[] = [
  {
    kind: "sub-need-want",
    band: "4-7",
    when: usualLesson,
    prompt: "Hartpille vir Ouma, of 'n goue horlosie vir Themba?",
    steps: [
      tell(
        "Vra elke keer een ding: wat gebeur as jy dit nooit kry nie?",
        "dit gaan sleg met jou → 'n behoefte",
        "jou lewe gaan goed aan → 'n begeerte",
      ),
      tryOut("Die dokter gee vir Ouma hartpille. Wat gebeur as sy dit nooit kry nie?", [
        card("Sy word baie siek", true, "Ja. Sy kan nie daarsonder nie. Dit is 'n behoefte."),
        card(
          "Sy verveel haar 'n bietjie",
          false,
          "Haar hart het die pille nodig. Probeer die ander een.",
        ),
      ]),
      tryOut("Themba sien 'n goue horlosie. Wat gebeur as hy dit nooit kry nie?", [
        card("Dit gaan goed met hom", true, "Ja. Dit sou lekker wees, en dis al: 'n begeerte."),
        card("Hy word baie siek", false, "'n Horlosie hou niemand gesond nie. Dink weer."),
      ]),
      tell(
        "Daar is twee soorte behoeftes. Vra watter een eerste kom.",
        "daarsonder bly jy nie lewe nie → primêre behoefte",
        "daarsonder is elke dag swaar → sekondêre behoefte",
      ),
      tell("Nou jou vraag. Sê by elke ding: wat gebeur daarsonder?"),
    ],
    another: [
      tell(
        "Nog 'n manier: jy pak vir 'n winterkamp. Jy het een klein sakkie.",
        "eerste in die sak → behoeftes",
        "bly agter → begeertes",
      ),
      tryOut("Daar is plek vir nog een ding. Wat gaan saam?", [
        card("jou bril", true, "Ja. Daarsonder sien jy nie die paadjie goed nie."),
        card("die luidspreker", false, "Niemand kry swaar sonder musiek vir 'n rukkie nie."),
      ]),
      tryOut("Die sak is te swaar. Wat moet eerste uit?", [
        card("die boks speelgoed", true, "Ja. Jy sal daarna verlang, maar jy kom klaar."),
        card("die seep", false, "Jy moet jou hande was voor jy eet. Waarsonder kan jy klaarkom?"),
      ]),
      tell("Nou pak jy die dinge in jou vraag in. Wat gaan eerste in?"),
    ],
  },
  {
    kind: "sub-made-stage",
    band: "4-7",
    prompt: "'n Kleipot op 'n rak: wat was dit vantevore?",
    steps: [
      tell(
        "Volg 'n ding terug tot waar dit begin het. Het iemand dit langs die pad verander?",
        "niemand het dit nog verander nie → primêr",
        "in iets nuuts verwerk → vervaardig (sekondêr)",
      ),
      tryOut("'n Pottebakker grawe klei uit die rivierwal. Is daar al iets verander?", [
        card(
          "Nee, dis nog net so",
          true,
          "Ja. Dit is net uitgegrawe. Niemand het nog daaraan gewerk nie.",
        ),
        card("Ja, dis iets nuuts", false, "As jy grawe, maak jy nog niks nuuts nie. Kyk weer."),
      ]),
      inOrder("Sit die pot se reis in volgorde.", [
        card("klei in die rivierwal", true, "Ja. Hier begin dit."),
        card("'n nat pot op die wiel", true, "Ja. Werk maak dit iets nuuts.", "Grawe eers."),
        card("'n harde pot uit die oond", true, "Ja. Hitte verander dit weer.", "Vorm dit eers."),
        card("'n geverfde pot in die winkel", true, "Ja. Nou is dit klaar.", "Bak dit eers."),
      ]),
      tell(
        "By elke stap kom daar werk by, en dan styg die prys. Die verskil is wat bygekom het.",
        "klei R5 → pot R60",
        "60 - 5: waarde van R55 bygevoeg",
      ),
      tell("Nou jou vraag. Wat was dit vantevore, en wie het dit verander?"),
    ],
    another: [
      tell(
        "Nog 'n manier: speel die film agteruit. Kyk of daar nog iets vantevore was.",
        "pot ← nat pot ← klei ← die aarde",
      ),
      tryOut("Watter een kan nog 'n stap terug?", [
        card("'n vensterruit", true, "Ja. Dit was eers sand. Iemand het dit gesmelt."),
        card("sand op die strand", false, "Niemand het die sand gemaak nie. Hier begin die film."),
      ]),
      see(
        ["riet R10 → mandjie R90 → geverfde mandjie R110"],
        "Kyk na die twee pyltjies. Waar spring die prys die meeste?",
        [
          card("van riet na mandjie", true, "Ja. R80 meer: daar kom die meeste werk by."),
          card("by die verf", false, "Dit is R20 meer. Werk ook die ander sprong uit."),
        ],
      ),
      tell("Nou speel jy jou vraag agteruit. Waar begin dit?"),
    ],
  },
  {
    kind: "sub-money-way",
    band: "4-7",
    when: usualLesson,
    prompt: "'n Fietswinkel: wat doen elke bedrag geld?",
    steps: [
      tell(
        "Vra eers: beweeg daar nou geld, of besit of skuld die winkel iets?",
        "geld beweeg → in of uit",
        "geen geld beweeg nie → besit of skuld",
      ),
      tryOut("'n Klant betaal R80 vir 'n buiteband. Watter kant toe gaan die geld?", [
        card("in die winkel in", true, "Ja. Geld wat inkom, is inkomste."),
        card("uit die winkel uit", false, "Volg die R80. Wie het dit op die ou end?"),
      ]),
      tryOut("Die winkel betaal vir 'n nuwe slot. Watter kant toe gaan die geld nou?", [
        card("uit die winkel uit", true, "Ja. Geld wat uitgaan, is 'n uitgawe."),
        card("in die winkel in", false, "Dit is die winkel wat betaal. Volg weer die geld."),
      ]),
      tryOut("Die winkel het 'n pomp, en skuld 'n vriend R500. Watter een is 'n las?", [
        card("die R500", true, "Ja. Wat jy skuld, is 'n las. Wat jy besit, is 'n bate."),
        card("die pomp", false, "Die pomp behoort aan die winkel. Dit is 'n bate."),
      ]),
      tell(
        "Sit nou twee saam. Wat jy skuld, gaan af van wat jy besit.",
        "besit R3 000, skuld R500 → netto verdienste R2 500",
        "meer gaan uit as wat inkom → 'n verlies",
      ),
      tell("Nou jou vraag. Beweeg geld in of uit, of word iets besit of geskuld?"),
    ],
    another: [
      tell(
        "Nog 'n manier: teken die winkel as 'n huis met twee deure en twee lyste.",
        "voordeur: geld kom in",
        "agterdeur: geld gaan uit",
        "lys 1: dit is ons s'n",
        "lys 2: dit moet ons nog betaal",
      ),
      tryOut("'n Helper kry Vrydag haar loon. Waar teken jy dit?", [
        card("by die agterdeur", true, "Ja. Daardie geld gaan uit die huis uit."),
        card("op lys 1", false, "Die winkel hou dit nie. Iemand stap daarmee uit."),
      ]),
      tryOut("Ses fietse staan daar en is nog nie verkoop nie. Waar hoort hulle?", [
        card("op lys 1", true, "Ja. Hulle behoort aan die winkel."),
        card(
          "by die voordeur",
          false,
          "Niemand het nog betaal nie. Daar het geen geld ingekom nie.",
        ),
      ]),
      tell("Nou teken jy jou vraag: watter deur, of watter lys?"),
    ],
  },
];

const plekke: WordLesson[] = [
  {
    kind: "sub-farm-kind",
    band: "4-7",
    prompt: "Plaas A het twee bokke en Plaas B het 'n melkery. Waarvoor is elke plaas?",
    steps: [
      tell(
        "Moenie na die dier of die plant kyk nie. Vra wie die meeste kos kry.",
        "meestal die gesin → bestaansboerdery",
        "meestal mense wat koop → kommersiële boerdery",
      ),
      tryOut("Plaas A: die gesin drink die melk van hul eie bokke. Wie kry die kos?", [
        card("die gesin", true, "Ja. Dit is dus bestaansboerdery."),
        card("mense wat koop", false, "Niemand betaal vir hierdie melk nie. Wie drink dit?"),
      ]),
      tryOut("Plaas B: 'n vragmotor kom haal elke oggend die melk. Wie kry dit?", [
        card("mense wat koop", true, "Ja. Dit is dus kommersiële boerdery."),
        card("net een gesin", false, "Een gesin kan nie 'n vragmotor vol melk drink nie."),
      ]),
      tell(
        "Grootte is ook 'n leidraad. Wie baie verkoop, het groot lande en masjiene nodig.",
        "'n bietjie oor en verkoop → steeds meestal vir die gesin",
      ),
      tell("Nou jou vraag. Wie kry die meeste kos?"),
    ],
    another: [
      tell(
        "Nog 'n manier: teken pyle van die land af. 'n Dik pyl beteken baie kos.",
        "land ==> eie kombuis",
        "land --> 'n buurvrou",
      ),
      tryOut("Kyk na die dik pyl. Watter soort plaas het ek geteken?", [
        card("'n bestaansplaas", true, "Ja. Die meeste kos bly by die huis."),
        card("'n kommersiële plaas", false, "Jy het na die dun pyl gekyk. Volg die dik een."),
      ]),
      tryOut("Tien vragmotors vol kool ry van 'n land af weg. Waarheen gaan die dik pyl?", [
        card("na die mark", true, "Ja. Daardie kos is vir mense wat koop."),
        card("na die boer se pot", false, "Dis bietjie baie kool vir een pot!"),
      ]),
      tell("Nou teken jy die dik pyl in jou vraag. Waarheen gaan dit?"),
    ],
  },
  {
    kind: "sub-before-after",
    band: "4-7",
    prompt: "'n Heuwel se hang gly af: wat het vooraf gebeur, en wat daarna?",
    steps: [
      tell(
        "Teken die ramp in die middel van 'n lyn. Vra dan: vooraf, of daarna?",
        "oorsaak → die hang gly af → gevolg",
      ),
      tryOut("Die grond was nat en swaar ná tien dae se reën. Waar op die lyn?", [
        card("vooraf", true, "Ja. Dit het gehelp dat die hang afgly: 'n oorsaak."),
        card("daarna", false, "Eers was die grond nat. Wat het toe gebeur?"),
      ]),
      tryOut("Niemand kan meer by die kliniek uitkom nie. Waar op die lyn?", [
        card("daarna", true, "Ja. Dit het daaruit gekom: 'n gevolg."),
        card("vooraf", false, "Het die hang oor die kliniek afgegly? Draai dit om."),
      ]),
      tryOut("In 'n droë jaar plant mense bome teen die hang. Wat doen hulle?", [
        card("hulle maak gereed", true, "Ja. Voorbereiding kom vooraf. Dan is die skade kleiner."),
        card("hulle help agterna", false, "Niks het nog gegly nie. Kyk wanneer hulle plant."),
      ]),
      tell("Ná 'n ramp reageer mense: hulle help dadelik, en dan bou hulle weer op."),
      tell("Nou jou vraag. Sit elke antwoord op die lyn: vooraf, of daarna?"),
    ],
    another: [
      tell(
        "Nog 'n manier: wees 'n joernalis. Jy vra drie vrae.",
        "1  Wat het dit laat gebeur?",
        "2  Wat het dit aan mense en grond gedoen?",
        "3  Wat kan mense daaromtrent doen?",
      ),
      tryOut("'n Boer sê: 'My draad is weg en my koeie is uit.' Watter vraag is dit?", [
        card("vraag 2", true, "Ja. Hy vertel wat dit aan hom gedoen het."),
        card("vraag 1", false, "'n Stukkende draad laat nie 'n hang afgly nie."),
      ]),
      tryOut("'n Vrou sê: 'Ons het die kliniek op veiliger grond gebou.' Watter vraag is dit?", [
        card("vraag 3", true, "Ja. Dit is wat mense daaromtrent gedoen het."),
        card("vraag 2", false, "Die hang het dit nie gedoen nie. Mense het dit besluit."),
      ]),
      tell("Nou is jy die joernalis. Watter een van die drie vra jou vraag?"),
    ],
  },
  {
    kind: "sub-place-numbers",
    band: "4-7",
    prompt: "Waar op die wêreldkaart is 20° N, 50° W?",
    steps: [
      tell(
        "Twee lyne het die getal 0. Jy tel van hulle af weg.",
        "van die ewenaar: op (N) of af (S) → breedtegraad",
        "van Greenwich: regs (O) of links (W) → lengtegraad",
      ),
      tryOut("Kyk na die eerste deel: 20° N. Watter kant toe van die ewenaar af?", [
        card("boontoe", true, "Ja. N is noord, na die bokant van die kaart."),
        card("ondertoe", false, "Onder is S, na die suide. Watter letter sien jy?"),
      ]),
      tryOut("En die tweede deel: 50° W. Watter kant toe van Greenwich af?", [
        card("na links", true, "Ja. W is wes, na die linkerkant van die kaart."),
        card("na regs", false, "Regs is O, na die ooste. Watter letter sien jy?"),
      ]),
      tell(
        "Die letter sê watter helfte van die aarde. 'n Halwe aarde is 'n halfrond.",
        "N of S → die eerste helfte wat jy noem",
        "O of W → die tweede helfte wat jy noem",
        "die getal → hoe ver van 0 af",
      ),
      tell("Nou jou vraag. Eers N of S, dan O of W, en dan die getalle."),
    ],
    another: [
      tell(
        "Nog 'n manier: staan waar die twee lyne kruis, in die see langs Afrika.",
        "hier staan jy: 0°, 0°",
      ),
      tryOut("Jy vaar na Brasilië, by 10° S, 36° W. Hoe gaan jy?", [
        card("af en na links", true, "Ja. Suid is af, wes is links."),
        card("op en na regs", false, "So kom jy in Afrika uit. Lees weer die letters."),
      ]),
      tryOut("Een skip is by 15° O, 'n ander by 60° O. Watter een het verder gevaar?", [
        card("die een by 60°", true, "Ja. 'n Groter getal is verder van die lyn af."),
        card("die een by 15°", false, "Tel van 0 af. By watter getal kom jy laaste?"),
      ]),
      tell("Nou stap jy van 0°, 0° af na die plek in jou vraag."),
    ],
  },
  {
    kind: "sub-read-key",
    band: "4-7",
    prompt: "Zola se kaart het twee driehoekies langs 'n kronkellyn. Wat is daar?",
    steps: [
      tell(
        "'n Kaart het 'n blokkie wat sy tekens verduidelik. Kyk eerste daar.",
        "SLEUTEL",
        "^ = hut",
        "~ = spruit",
        "+ = hek",
      ),
      see(["SLEUTEL   ^ = hut   ~ = spruit   + = hek"], "Waarvoor staan die driehoekie ^ ?", [
        card("'n hut", true, "Ja. Die sleutel sê so."),
        card("'n berg", false, "Dit lyk so. Maar wat sê die sleutel?"),
      ]),
      see(["SLEUTEL   ^ = hut   ~ = spruit   + = hek", "KAART   ^ ^ ~ ~ ~   +"], "Wat is by ~ ?", [
        card("'n spruit by twee hutte", true, "Ja. Jy lees elke teken met die sleutel."),
        card("'n hek by twee hutte", false, "'n Hek is + op hierdie kaart. Kyk weer."),
      ]),
      tell(
        "Elke kaart kan ander tekens hê. Begin dus elke keer by die sleutel.",
        "'n klein prentjie: 'n skip",
        "'n letter: T",
        "'n kleur: rooi",
        "'n kolletjie wat vir baie dinge staan",
      ),
      tell("Nou jou vraag. Soek die teken in die sleutel, en dan op die kaart."),
    ],
    another: [
      tell(
        "Nog 'n manier: teken 'n kaart van jou klaskamer vir 'n maat.",
        "teken: 1 deur, 6 lessenaars, 1 asblik",
      ),
      tryOut("Jy teken 'n blokkie vir 'n lessenaar. Wat moet jy vir jou maat skryf?", [
        card("blokkie = lessenaar", true, "Ja. Daarsonder moet jou maat raai."),
        card(
          "my kaart",
          false,
          "Dit is 'n naam vir die kaart. Dit verduidelik nie die blokkie nie.",
        ),
      ]),
      tryOut("Jou maat sien ses blokkies by die venster. Wat weet jou maat nou?", [
        card("Daar staan ses lessenaars", true, "Ja. Elke blokkie is een lessenaar."),
        card("Ses vensters is oop", false, "Kyk wat jy geskryf het: blokkie = lessenaar."),
      ]),
      tell("Nou is jy die maat. Wat staan in die sleutel van jou kaart?"),
    ],
  },
  {
    kind: "sub-read-graph",
    band: "4-7",
    prompt: "'n Staafgrafiek wys die besoekers aan 'n museum. Wat vertel dit jou?",
    steps: [
      tell(
        "Lees eers die naam en die kante. Wat is getel?",
        "naam: besoekers aan die museum",
        "aan die kant: die maande",
        "lengte van die staaf: hoeveel",
      ),
      see(
        ["Maart  ■■  20", "April  ■■■■■■  60", "Mei    ■■■  30"],
        "Watter maand het die meeste besoekers gehad?",
        [
          card("April", true, "Ja. Dit het die langste staaf."),
          card("Maart", false, "Dit is die kortste staaf. Sit jou vinger op die punte."),
        ],
      ),
      see(
        ["Maart  ■■  20", "April  ■■■■■■  60", "Mei    ■■■  30"],
        "Hoeveel meer het in April gekom as in Mei?",
        [
          card("30 meer", true, "Ja. 60 - 30. 'Hoeveel meer' is die gaping tussen die stawe."),
          card("90 meer", false, "Dit is die twee maande saam. Soek die gaping."),
        ],
      ),
      tell(
        "Ander grafieke werk ook so.",
        "'n lyn wat vinnig styg → baie kom by in 'n kort tyd",
        "'n sny van 'n sirkel → 'n deel van alles",
        "klimaatgrafiek: stawe vir reën, 'n lyn vir temperatuur",
      ),
      tell("Nou jou vraag. Wat is getel, en wat sien jy?"),
    ],
    another: [
      tell(
        "Nog 'n manier: vertel die grafiek as 'n storie, van links na regs.",
        "water in die tenk",
        "Ma 50 liter   Di 45 liter   Wo 10 liter",
      ),
      see(
        ["Ma 50 liter   Di 45 liter   Wo 10 liter"],
        "Wat is die storie van Dinsdag tot Woensdag?",
        [
          card("Baie water is uit die tenk", true, "Ja. Dit het in een dag met 35 liter gesak."),
          card("Dit het hard gereën", false, "Dan sou daar meer in die tenk wees. Is daar?"),
        ],
      ),
      see(
        ["Ma 50 liter   Di 45 liter   Wo 10 liter"],
        "Kea sê: 'Woensdag was dit leeg.' Is dit so?",
        [
          card("Nee, daar was nog 10 liter", true, "Ja. Sê net wat die grafiek wys."),
          card("Ja, dit is die minste", false, "Die minste is nie niks nie. Lees die getal."),
        ],
      ),
      tell("Nou vertel jy die storie van jou grafiek. Watter antwoord pas daarby?"),
    ],
  },
  {
    kind: "sub-per-share",
    band: "4-7",
    prompt: "Twee plase het elk 60 skape. Waar staan die skape nader aan mekaar?",
    steps: [
      tell(
        "Verdeel eers alles in stukke wat ewe groot is. Dan kan jy vergelyk.",
        "Plaas A: 60 skape op 10 hektaar",
        "Plaas B: 60 skape op 3 hektaar",
      ),
      see(["Plaas A: 60 skape op 10 hektaar"], "Hoeveel skape is op elke hektaar van Plaas A?", [
        card("ses", true, "Ja. 60 ÷ 10 = 6."),
        card("seshonderd", false, "Jy het dit meer gemaak. Verdeel die 60 skape oor 10 stukke."),
      ]),
      see(["A: 6 op elkeen", "B: 60 ÷ 3 = 20 op elkeen"], "Waar staan hulle nader aan mekaar?", [
        card("op Plaas B", true, "Ja. Meer skape op elke stuk: 'n hoër digtheid."),
        card("op albei dieselfde", false, "Hulle het ewe veel skape, maar nie ewe veel grond nie."),
      ]),
      tell(
        "'Per 1 000 mense' werk net so. Maak eers groepe van 1 000.",
        "8 000 mense → 8 groepe",
        "16 babas ÷ 8 groepe = 2 per 1 000",
      ),
      tell("Nou jou vraag. Wat moet jy verdeel, en oor hoeveel stukke?"),
    ],
    another: [
      tell(
        "Nog 'n manier: twee plasies met ses skape elk. 'n Blok is 'n hektaar, 'n kol is 'n skaap.",
        "A   |..|..|..|",
        "B   |......|",
      ),
      see(["A   |..|..|..|", "B   |......|"], "Watter blok is voller?", [
        card("die blok van B", true, "Ja. Dieselfde ses kolle moet in een blok pas."),
        card("'n blok van A", false, "Tel die kolle in net een blok."),
      ]),
      tryOut("B kry twee blokke by, en geen skape nie. Wat gebeur in elke blok?", [
        card("minder kolle", true, "Ja. Meer plek en ewe veel skape: minder vol."),
        card("meer kolle", false, "Geen nuwe skape het gekom nie. Hulle versprei oor drie blokke."),
      ]),
      tell("Nou teken jy jou vraag. Hoeveel blokke, en hoeveel kolle in elkeen?"),
    ],
  },
  {
    kind: "sub-water-down",
    band: "4-7",
    prompt: "'n Stok val van 'n brug af in 'n rivier. Wie sien dit volgende?",
    steps: [
      tell(
        "'n Rivier loop van hoë grond na lae grond. Volg dit met jou vinger.",
        "hoë hange → vallei → plat land → see",
      ),
      tryOut("Daar is nog twee brûe. By watter een sal die stok verbykom?", [
        card("die laer brug", true, "Ja. Die water vat dit saam, met die rivier af."),
        card("die hoër brug", false, "Dan moet water teen 'n bult op loop."),
      ]),
      inOrder("Sit die stok se reis in volgorde.", [
        card("'n stroompie teen die hang", true, "Ja. Hier is dit hoog."),
        card(
          "die groot rivier in die vallei",
          true,
          "Ja. Die stroompie loop daarin.",
          "Begin hoog.",
        ),
        card("die see", true, "Ja. Laer as dit kan dit nie gaan nie.", "Wat kom voor die see?"),
      ]),
      tell(
        "Klein riviere loop in groter riviere in. Wat in die kleintjie is, gaan saam.",
        "stroom + stroom + stroom → rivier",
      ),
      tell("Nou jou vraag. Waar is dit hoog, waar is dit laag, en wie is laer af?"),
    ],
    another: [
      tell(
        "Nog 'n manier: frommel 'n vel papier op en maak dit half oop. Dit is jou berge.",
        "waar 'n vou hoog bo begin → bron",
        "'n klein vou wat by 'n grote aansluit → sytak",
        "waar die groot vou eindig → monding",
        "alle papier wat water na die groot vou stuur → opvanggebied",
      ),
      tryOut("Jy drup water daarop. Waar kom die water bymekaar?", [
        card("in die voue", true, "Ja. Elke vou vang die water van sy eie kante op."),
        card("bo-op die punte", false, "Probeer dit met drie druppels. Bly hulle daar bo?"),
      ]),
      tryOut("Jy drup ink hoog bo in een vou. Waar sien jy dit 'n rukkie later?", [
        card("laer in daardie vou", true, "Ja. Dit gaan saam met die water."),
        card("in al die voue", false, "Dit kan nie oor die punte na die ander kant klim nie."),
      ]),
      tell("Nou soek jy die vou in jou vraag. Watter kant toe loop die water?"),
    ],
  },
];

const verlede: WordLesson[] = [
  {
    kind: "sub-source-tells",
    band: "4-7",
    prompt: "Jy kry 'n bioskoopkaartjie uit 1962. Wat kan dit jou vertel?",
    steps: [
      tell(
        "Werk soos 'n speurder. Sê eers wat jy sien, en dan eers wat dit beteken.",
        "Ek sien ... → dus weet ek ... → maar ek weet nie ...",
      ),
      see(["BIOSKOOP BOKDORP   1962   Sitplek 14   20 sent"], "Wat sien jy op die kaartjie self?", [
        card("wat 'n sitplek gekos het", true, "Ja. 20 sent. Dit staan daar gedruk."),
        card("of die film goed was", false, "Kyk op die kaartjie. Staan dit daar?"),
      ]),
      see(["BIOSKOOP BOKDORP   1962   Sitplek 14   20 sent"], "Wat weet jy dus van Bokdorp?", [
        card("Daar was 'n bioskoop in 1962", true, "Ja. Jy kry dit uit wat jy sien."),
        card("Almal het elke week gegaan", false, "Een kaartjie kan jou nie van almal vertel nie."),
      ]),
      tell(
        "Geen bron vertel alles nie. Vra wie dit gemaak het, wanneer, en wat dit weglaat.",
        "die kaartjie: die prys, nie die film nie",
      ),
      tell("Nou jou vraag. Wat sien of lees jy, en wat volg daaruit?"),
    ],
    another: [
      tell(
        "Nog 'n manier: dit is die jaar 2150. Iemand grawe jou skooltas op.",
        "'n kosblik, 'n pen, 'n buskaartjie",
      ),
      tryOut("Wat kan daardie mens van ons sê?", [
        card(
          "Dié kind het waarskynlik bus gery",
          true,
          "Ja. Die buskaartjie wys daarop, vir hierdie een kind.",
        ),
        card("Alle kinders was lief vir pap", false, "Niks in die tas wys dit nie."),
      ]),
      tryOut("Daardie mens wil meer van ons weet. Wat help die beste?", [
        card("nog ander dinge soek", true, "Ja. Dan kan een ding 'n ander een steun."),
        card("die res uitdink", false, "'n Raaiskoot is nie 'n spoor uit die verlede nie."),
      ]),
      tell("Nou grawe jy die bron in jou vraag op. Wat wys dit regtig?"),
    ],
  },
];

const tegnologie: WordLesson[] = [
  {
    kind: "sub-stiff-shape",
    band: "4-7",
    when: usualLesson,
    prompt: "'n Rak hang af en 'n lamp val om. Wat laat hulle stewig staan?",
    steps: [
      tell(
        "Bind vier stokkies vas en druk teen 'n hoek. Doen dit dan met drie.",
        "vier kante → leun skuins",
        "drie kante → hou sy vorm: triangulering",
      ),
      tryOut("'n Rak teen die muur hang voor af. Wat kan jy daaronder sit?", [
        card("'n skuins stok", true, "Ja. Muur, rak en stok maak nou 'n driehoek."),
        card("'n langer rak", false, "Dit hang nog meer af. Maak 'n vorm met drie kante."),
      ]),
      tell(
        "Dun velle buig maklik. Gee vir hulle 'n ander vorm.",
        "opgerol → buise",
        "in riwwe of hoeke gebuig → vou",
      ),
      tryOut("'n Lamp op 'n dun paal val om. Wat help die meeste?", [
        card("'n breë, swaar voet", true, "Ja. Breed en swaar onder: dit bly staan."),
        card("'n swaar lampkap", false, "Nou is die gewig bo. Dit val gouer om."),
      ]),
      tell("Nou jou vraag. Leun dit, buig dit, of val dit om?"),
    ],
    another: [
      tell(
        "Nog 'n manier: toets dit. Jy het twee boeke, 'n vel papier en 'n muntstuk nodig.",
        "boek   ______   boek",
      ),
      tryOut("Die papier lê plat oor die gaping. Jy sit die muntstuk daarop. Wat gebeur?", [
        card("Die papier sak deur", true, "Ja. Plat papier het niks wat dit ophou nie."),
        card("Dit bly reguit", false, "Probeer dit. Die muntstuk trek die middel af."),
      ]),
      tryOut("Buig die papier se twee lang kante op, soos 'n geut. En nou?", [
        card("Dit dra die muntstuk", true, "Ja. Dieselfde papier, maar 'n ander vorm."),
        card("Dit is net so swak", false, "Probeer dit. Die kante wat regop staan, doen die werk."),
      ]),
      tell("Nou soek jy die vorm in jou vraag. Wat doen daardie vorm?"),
    ],
  },
];

const kuns: WordLesson[] = [
  {
    kind: "sub-eye-art",
    band: "4-7",
    prompt: "Een eend in 'n ry eende dra 'n hoed. Wat doen jou oë?",
    steps: [
      tell(
        "Kyk na 'n prent en hou jou eie oë dop.",
        "hulle spring na een ding toe → klem",
        "hulle sien telkens dieselfde → herhaling",
        "albei kante voel ewe swaar → balans",
      ),
      tryOut("Nege eende is gewoon. Een dra 'n hoed. Waarheen gaan jou oë eerste?", [
        card("na die hoed toe", true, "Ja. Die kunstenaar gee vir daardie eend klem."),
        card("na die laaste eend toe", false, "Maak jou oë toe en kyk weer. Wat roep jou?"),
      ]),
      tryOut("Nou is daar tien eende sonder hoede. Wat sien jy?", [
        card("dieselfde, tien keer", true, "Ja. Dit is herhaling. Dit maak 'n patroon."),
        card("een ding wat roep", false, "Geen eend is nou anders nie. Kyk na die hele ry."),
      ]),
      tell(
        "Daar is nog woorde vir wat jy sien.",
        "twee dinge verskil baie → kontras",
        "die groottes pas by mekaar → proporsie (verhouding)",
        "al die dele hoort bymekaar → eenheid, harmonie",
      ),
      tell("Nou jou vraag. Wat doen jou oë? Soek dan die woord."),
    ],
    another: [
      tell("Nog 'n manier: verander die prent in jou gedagtes, en kyk wat is weg."),
      tryOut("Hou jou hand oor die eend se hoed. Wat is nou anders?", [
        card("niks roep jou nie", true, "Ja. Die hoed het dus die klem gemaak."),
        card(
          "die eende is groter",
          false,
          "Jou hand verander geen groottes nie. Wat het die hoed gedoen?",
        ),
      ]),
      tryOut("Vou 'n tekening van 'n gesig in die middel af. Wat doen die helftes?", [
        card("hulle pas bymekaar", true, "Ja. Dit noem ons simmetrie."),
        card("hulle baklei", false, "Kyk na die oë: een aan hierdie kant, een aan daardie kant."),
      ]),
      tell("Nou verander jy een ding in jou vraag. Wat verloor die prent?"),
    ],
  },
  {
    kind: "sub-art-element",
    band: "4-7",
    prompt: "'n Kunstenaar teken 'n ou tou. Wat kan jy daaraan sien?",
    steps: [
      tell(
        "Vra een vraag op 'n slag oor die tekening.",
        "Waar loop dit? → lyn",
        "Hoe voel dit as jy daaraan raak? → tekstuur",
        "Hoe lig of donker is dit? → toonwaarde",
        "Hoe lyk sy buiterand? → vorm",
        "Watter rooi, blou of groen is dit? → kleur",
      ),
      tryOut("Die tou lyk stekelrig. Watter vraag het jy beantwoord?", [
        card("Hoe voel dit?", true, "Ja. Dit is die tekstuur."),
        card(
          "Hoe lig is dit?",
          false,
          "Stekelrig sê niks van lig nie. Raak in jou gedagtes daaraan.",
        ),
      ]),
      tryOut("Die tou loop in 'n lang krul. Watter vraag is dit?", [
        card("Waar loop dit?", true, "Ja. Jou vinger kan die lyn volg."),
        card("Hoe voel dit?", false, "Jy voel nie die krul nie. Jy volg dit."),
      ]),
      tell(
        "Nog twee dinge om voor te kyk.",
        "die oop deel om die tou → ruimte",
        "dik, met sykante → driedimensionele vorm (3D)",
      ),
      tell("Nou jou vraag. Watter een van hierdie vrae beantwoord dit?"),
    ],
    another: [
      tell("Nog 'n manier: maak jou oë toe. 'n Maat vertel jou van kunswerke."),
      tryOut("'Dit word al hoe donkerder na een kant toe.' Wat vertel jou maat vir jou?", [
        card("lig en donker: toonwaarde", true, "Ja. Jy sien die skadu in jou gedagtes."),
        card("wat jy kan voel: tekstuur", false, "Jou maat het nie aan iets geraak nie."),
      ]),
      tryOut("'Dit het 'n voorkant, 'n sykant en 'n bokant, soos 'n boks.' Wat is dit?", [
        card(
          "vol, nie plat nie: 3D",
          true,
          "Ja. 'n Vorm wat uit papier geknip is, is dun: dit het geen sykant nie.",
        ),
        card("plat, met 'n rand: 2D", false, "Iets plats het nie 'n sykant nie. Dié een het."),
      ]),
      tell("Nou lees jy jou vraag en maak jou oë toe. Wat sien of voel jy?"),
    ],
  },
  {
    kind: "sub-note-beats",
    band: "4-7",
    when: usualLesson,
    prompt: "'n Halfnoot en twee agstenote: hoeveel slae is dit?",
    steps: [
      tell(
        "Die name help jou. Hulle sê watter deel van die heelnoot dit is.",
        "heel → half → kwart → agste → sestiende",
      ),
      tryOut("'n Heelnoot duur vier kwartnootslae. Hoe lank duur 'n halfnoot?", [
        card("twee slae", true, "Ja. Die helfte van vier. Halveer weer vir die volgende een."),
        card("agt slae", false, "Dit is dubbel. Half beteken minder."),
      ]),
      tryOut("'n Agstenoot is dan 'n halwe slag. Hoeveel slae is 'n halfnoot en twee agstenote?", [
        card("drie slae", true, "Ja. 2 + ½ + ½ = 3. Klap dit."),
        card("vier slae", false, "Werk eers ½ + ½ uit. Tel dan die halfnoot by."),
      ]),
      tell(
        "'n Punt tel die helfte van die noot self by.",
        "net om te oefen, 10 slae met 'n punt: 10 + 5 = 15",
      ),
      tell("Nou skryf jy die slae bo elke noot in jou vraag. Tel bymekaar of vergelyk."),
    ],
    another: [
      tell(
        "Nog 'n manier: knip 'n strook papier. Die hele strook is 'n heelnoot.",
        "|---- heelnoot ----|",
      ),
      tryOut("Vou dit een keer. Wat is een helfte?", [
        card("'n halfnoot", true, "Ja. Twee daarvan is so lank soos die hele strook."),
        card("'n agstenoot", false, "Dié een is baie korter. Jy het net een keer gevou."),
      ]),
      tryOut("Vou weer. Elke deel is nou 'n kwartnoot. Hoeveel lê langs mekaar?", [
        card("vier dele", true, "Ja. En as jy nog een keer vou, kry jy die agstenote."),
        card("twee dele", false, "Jy het twee keer gevou. Maak die strook oop en tel."),
      ]),
      tell("Nou lê jy die note van jou vraag op die strook. Hoe lank is hulle?"),
    ],
  },
];

/** Dieselfde denkwerk vir albei graadbande. */
const gedeel = (band: WordLesson["band"]): WordLesson[] => [
  {
    kind: "sub-where-from",
    band,
    prompt: "Waar kom 'n strooihoed vandaan?",
    steps: [
      tell("Gaan stap vir stap terug. Wat was dit vantevore?", "strooihoed → droë gras → 'n plant"),
      tryOut("Hierdie kam is van horing gemaak. Wat het die horing gegee?", [
        card("'n dier", true, "Ja. Die horing het op 'n dier se kop gegroei."),
        card("'n plant", false, "Horing groei nie aan 'n stingel nie. Wat het horings?"),
      ]),
      tell(
        "Dit kan dus op drie plekke begin.",
        "dit het gegroei → 'n plant",
        "'n lewende lyf het dit gegee → 'n dier",
        "dit het nooit geleef nie en is uitgegrawe → die aarde",
      ),
      tell("Nou jou vraag. Gaan stap vir stap terug. Waar begin dit?"),
    ],
    another: [
      tell(
        "Nog 'n manier: speel ja of nee.",
        "Het dit aan 'n plant gegroei, of as deel daarvan?",
        "Kom dit van iets met oë en 'n bek?",
        "Is dit soos klip, uit die grond gegrawe?",
      ),
      tryOut("'n Visvinger. Watter vraag kry 'n ja?", [
        card("Dit kom van iets met oë", true, "Ja. Dit was eers 'n vis in die see."),
        card("Dit het aan 'n plant gegroei", false, "Kyk onder die krummels. Wat is binne?"),
      ]),
      tryOut("Rooibostee. Watter vraag kry 'n ja?", [
        card("Dit het gegroei", true, "Ja. Die tee was eers deel van 'n bossie."),
        card("Dit is uitgegrawe", false, "Tee lê nie onder die grond nie. Kyk in die sakkie."),
      ]),
      tell("Nou vra jy die drie vrae oor jou antwoorde. Waar is die ja?"),
    ],
  },
  {
    kind: "sub-dirty-what",
    band,
    prompt: "'n Masjien dreun heelnag langs die huise. Wat word bederf?",
    steps: [
      tell(
        "Vra: wat is nou bederf?",
        "wat ons inasem → lug",
        "damme en die see → water",
        "die grond → land",
        "rus en stilte → geraas",
      ),
      tryOut("Die masjien dreun heelnag. Wat is bederf?", [
        card("die stilte", true, "Ja. Dit is geraasbesoedeling."),
        card("die grond", false, "Niks lê op die grond nie. Wat hoor mense?"),
      ]),
      tryOut("Iemand laat paraffien in 'n dam loop. Wat is bederf?", [
        card("waarin visse swem", true, "Ja. Die water is dus vuil."),
        card("wat ons inasem", false, "Waarheen gaan die paraffien? Kyk in die dam."),
      ]),
      tell("Nou jou vraag. Wat is eers skoon, en daarna vuil?"),
    ],
    another: [
      tell(
        "Nog 'n manier: wie voel dit eerste?",
        "visse en paddas → water",
        "neuse en longe → lug",
        "ore → geraas",
        "kaal voete → land",
      ),
      tryOut("Iemand breek bottels in die park. Wie voel dit eerste?", [
        card("kaal voete", true, "Ja. Die land is dus vuil."),
        card("visse en paddas", false, "Daar is nie 'n dam in die storie nie. Wie loop daar?"),
      ]),
      tryOut("'n Vuur van ou skoene stink. Wie voel dit eerste?", [
        card("neuse en longe", true, "Ja. Die lug is dus vuil."),
        card("ore", false, "Jy kan 'n vuur hoor. Maar wat doen die stank?"),
      ]),
      tell("Nou jou vraag. Wie of wat voel dit eerste?"),
    ],
  },
];

const ouer: WordLesson[] = [
  {
    kind: "sub-germ-road",
    band: "4-7",
    prompt: "Bongani het verkoue. Hoe kom dit by sy suster uit?",
    steps: [
      tell(
        "Kieme kan nie loop nie. Hulle het 'n pad na die volgende lyf nodig. Soek daardie pad.",
        "siek lyf → pad → volgende lyf",
      ),
      tryOut("Bongani hoes in sy hand en leen vir sy suster 'n pen. Wat is die pad?", [
        card("hand, pen, hand", true, "Ja. En dan gaan haar hand na haar mond toe."),
        card(
          "die pen se ink",
          false,
          "Die ink bly in die pen. Waaraan het hy voor die pen geraak?",
        ),
      ]),
      tell(
        "Kieme gebruik hierdie paaie. Elke siekte het sy eie pad. Dit gebruik nie almal nie.",
        "lug wat iemand uitgeasem het",
        "hande, en alles waaraan hande raak",
        "vuil water, en kos",
        "insekte",
      ),
      tryOut("Ma sit vars kos op die tafel. Daar is vlieë naby. Hoe maak jy daardie pad toe?", [
        card(
          "maak dit toe voor hulle sit",
          true,
          "Ja. Nou bring die vlieë geen kieme daarheen nie.",
        ),
        card("wag tot hulle sit", false, "Dan is die kieme reeds daarop. Wat kom eerste?"),
      ]),
      tell("Nou jou vraag. Watter pad is dit, en wat maak daardie pad toe?"),
    ],
    another: [
      tell(
        "Nog 'n manier: speel dat kieme stof is. Sit 'n knippie meelblom of krytstof op een hand.",
        "speel vyf minute lank en kyk dan rond",
      ),
      tryOut("Waar kry jy nou die stof?", [
        card("op alles wat ek gevat het", true, "Ja. Met kieme is dit ook so, maar jy sien niks."),
        card("net op my hand", false, "Jy het 'n deur oopgemaak en 'n koppie gevat. Kyk ook daar."),
      ]),
      tryOut("Jy nies met daardie stof op jou hand, naby 'n maat. Wie kry daarvan?", [
        card("my maat ook", true, "Ja. Dit trek in klein stukkies deur die lug."),
        card("niemand nie", false, "Sien dit in jou gedagtes: 'n wit wolk. Waar val dit?"),
      ]),
      tell("Nou dink jy aan die stof in jou vraag. Waarheen gaan dit, en wat keer dit?"),
    ],
  },
  {
    kind: "sub-careful-use",
    band: "4-7",
    prompt: "Mense haal vuurmaakhout uit 'n klein bos. Sal daar hout vir hulle kinders wees?",
    steps: [
      tell(
        "Vergelyk twee dinge: hoe vinnig dit terugkom, en hoe vinnig mense dit vat.",
        "ons vat minder as wat terugkom → dit hou (volhoubaar)",
        "ons vat meer as wat terugkom → dit raak op",
      ),
      tryOut("Elke jaar word tien bome groot. Mense kap dertig. Wat gebeur met die bos?", [
        card("dit word kleiner", true, "Ja. Elke jaar is daar twintig minder."),
        card("dit bly dieselfde", false, "Tien kom by en dertig gaan weg. Werk die verskil uit."),
      ]),
      tryOut("Wat kan mense doen sodat daar altyd hout is?", [
        card("hoogstens tien per jaar kap", true, "Ja. Dan kan die bos byhou."),
        card("nou vinniger kap", false, "Dan raak dit gouer op. Vergelyk weer die twee."),
      ]),
      tell(
        "Party dinge raak nie op nie, maar word bederf. Dit tref die volgende mens ook.",
        "vuil, kaal of stukkend → skade",
        "min, skoon en versorg → sorg",
      ),
      tell("Nou jou vraag. Sal daar later nog genoeg wees, en sal dit skoon wees?"),
    ],
    another: [
      tell(
        "Nog 'n manier: dink aan 'n fles met 20 lekkers. Elke aand sit Ma twee by.",
        "+ 2 elke aand",
      ),
      tryOut("Jy eet vyf per dag. Wat sien jy ná 'n week?", [
        card("die bodem van die fles", true, "Ja. Jy vat vinniger as wat Ma kan volmaak."),
        card("'n vol fles", false, "Twee kom in en vyf gaan uit. Probeer dit met boontjies."),
      ]),
      tryOut("Hoeveel kan jy elke dag eet, die hele jaar lank?", [
        card("twee", true, "Ja. Dan raak die fles nooit leeg nie."),
        card("ses", false, "Ma sit net twee by. Wat bly dan oor?"),
      ]),
      tell("Nou soek jy die fles in jou vraag. Wat gaan in, en wat gaan uit?"),
    ],
  },
  {
    kind: "sub-reuse",
    band: "4-7",
    prompt: "Drie dinge gebeur met ou skoene. Wat noem ons elkeen?",
    steps: [
      tell(
        "Vra wat met die ding self gebeur.",
        "dieselfde ding, weer gebruik → hergebruik",
        "dieselfde ding, heelgemaak → herstel",
        "die ding is weg, net die materiaal word gebruik → herwin",
        "van die begin af minder gebruik → verminder",
      ),
      tryOut("'n Blom groei in 'n ou stewel. Wat het met die stewel gebeur?", [
        card("Dit is nog 'n stewel", true, "Ja. Dit het net 'n ander werk. Dit is hergebruik."),
        card("Dit is gesmelt", false, "Jy kan die stewel nog sien. Niks het gesmelt nie."),
      ]),
      tryOut("'n Fabriek maal ou sole fyn en maak 'n mat vir 'n speelpark. En nou?", [
        card("Die sole is weg", true, "Ja. Geen sool is oor nie, net die rubber."),
        card("Die sole is heel", false, "Hulle is fyngemaal. Kan jy hulle nog dra?"),
      ]),
      tell("Nou jou vraag. Is dit nog dieselfde ding, heelgemaak, of iets nuuts?"),
    ],
    another: [
      tell(
        "Nog 'n manier: vra wie die werk doen.",
        "ek gebruik dit weer → hergebruik",
        "ek, of iemand anders, maak dit heel → herstel",
        "'n fabriek breek dit eers op → herwin",
      ),
      tryOut("Ntombi plak haar skoen se hak weer vas. Wie werk, en waaraan?", [
        card("sy maak haar eie skoen heel", true, "Ja. Dit is herstel."),
        card("'n fabriek maak matte", false, "Jy het nie 'n fabriek nodig vir 'n bietjie gom nie."),
      ]),
      tryOut("Haar sussie speel winkel met die leë skoenboks. Wat is dit?", [
        card("dieselfde boks, nuwe werk", true, "Ja. Dit is hergebruik."),
        card("'n nuwe boks", false, "Niemand het 'n boks gemaak nie. Sy vat die een wat daar was."),
      ]),
      tell("Nou jou vraag. Wie doen die werk, en wat kom daaruit?"),
    ],
  },
];

const jonk: WordLesson[] = [
  {
    kind: "sub-germ-road",
    band: "1-3",
    when: usualLesson,
    prompt: "Mia het verkoue. Hoe kom die kieme by jou?",
    steps: [
      tell(
        "Kieme ry saam op hande en goed.",
        "hand → potlood → hand → mond",
        "'n hoes of nies → die lug → jou neus",
        "Daarom drink elkeen uit sy eie beker.",
      ),
      tryOut("Mia vee haar neus af. Dan leen sy vir jou haar potlood. Waar is die kieme?", [
        card("saam na my toe", true, "Ja. Van haar hand na die potlood, en dan na jou."),
        card("op die Maan", false, "Hulle bly op wat sy gevat het. Wie het dit nou?"),
      ]),
      tryOut("Wat kan Mia doen voor sy die potlood leen?", [
        card("haar hande met seep was", true, "Ja. Seep haal die meeste kieme af."),
        card("haar hande wegsteek", false, "Die kieme is nog daar. Wat haal hulle af?"),
      ]),
      tell("Nou jou vraag. Waar is die kieme, en wat keer hulle?"),
    ],
    another: [
      tell("Nog 'n manier: speel dat kieme rooi verf is. Een vinger is vol verf."),
      tryOut("Jy vat aan die deur, jou neus en jou brood. Waar is die verf?", [
        card("op al drie", true, "Ja. Kieme maak ook so."),
        card("net op die deur", false, "Waaraan het jou vinger nog gevat?"),
      ]),
      tryOut("Jy wil nie verf op jou brood hê nie. Wat kom eerste?", [
        card("seep en water, dan brood", true, "Ja. Eers skoon, en dan vat jy dit."),
        card("brood, dan seep en water", false, "Dan is die verf al op die brood."),
      ]),
      tell("Nou jou vraag. Waar sou jy die verf sien?"),
    ],
  },
  {
    kind: "sub-water-care",
    band: "1-3",
    prompt: "Zinzi maak 'n glas vol en kyk by die venster uit. Wat doen die water?",
    steps: [
      tell("Kyk na die water. Doen dit 'n werk, of loop dit net weg?"),
      tryOut("Die glas is vol, maar die water loop nog. Wat doen daardie water?", [
        card("niks nie", true, "Ja. Dit help niemand nie. Dit is vermors."),
        card("'n werk", false, "Wie drink dit? Wie gebruik dit? Kyk weer."),
      ]),
      tryOut("Ma spoel rys in 'n bak af. Wat kan daardie water nog doen?", [
        card("'n boom help", true, "Ja. Nou doen dit twee werke. So spaar ons water."),
        card("net wegloop", false, "Dan doen dit net een werk. Wie is buite dors?"),
      ]),
      tell("Nou jou vraag. Doen die water 'n werk, of loop dit weg?"),
    ],
    another: [
      tell("Nog 'n manier: party kinders dra hul water huis toe. Speel dat jy ook."),
      tryOut("Hoeveel vat jy elke keer uit?", [
        card("net wat ek nodig het", true, "Ja. Dan hoef jy nie gou weer te loop nie."),
        card("baie, vir die pret", false, "O, dan moet jy weer water aandra!"),
      ]),
      tryOut("Daar is 'n gat in jou emmer. Wat doen jy?", [
        card("maak dit vandag reg", true, "Ja. 'n Klein gaatjie verloor baie water."),
        card("los dit", false, "Hoeveel is oor as jy by die huis kom?"),
      ]),
      tell("Nou jou vraag. Wat sou jy doen as jy die water moes dra?"),
    ],
  },
  {
    kind: "sub-safe-water",
    band: "1-3",
    prompt: "Daar is water in 'n ou bad buite. Mag ons dit drink?",
    steps: [
      tell(
        "Moenie net na die water kyk nie. Vra: waar was dit?",
        "deur 'n grootmens gekook, en toe gehou → veilig",
        "uit 'n rivier, al is dit toe → nie veilig nie",
        "enigiets kan inkom → nie veilig nie",
        "nie seker nie? → vra 'n grootmens",
      ),
      tryOut("Die ou bad staan buite. Wat kan daar inkom?", [
        card("stof en insekte", true, "Ja. Daarom drink ons nie daaruit nie."),
        card("niks nie", false, "Dit is oop aan die bokant. Kyk op!"),
      ]),
      tryOut("'n Beker het 'n deksel. Wat doen die deksel?", [
        card("dit hou stof uit", true, "Ja. So bly die water skoon."),
        card("dit maak water soet", false, "'n Deksel is nie suiker nie. Wat val anders in?"),
      ]),
      tell("Nou jou vraag. Waar was die water, en kan iets inkom?"),
    ],
    another: [
      tell("Nog 'n manier: wees 'n vuil vliegie. Jy wil op die water gaan sit."),
      tryOut("Waar kan jy inkom?", [
        card("'n koppie wat oop is", true, "Ja. En jou vuil pootjies gaan saam!"),
        card("'n bottel wat toe is", false, "Boems! Daar kan jy nie in nie."),
      ]),
      tryOut("Die vlieg het in die koppie gesit. Nou is dit weg. Mag jy drink?", [
        card("nee, kry ander water", true, "Ja. Wat aan sy pootjies was, is nog daarin."),
        card("ja, dit is weg", false, "Die vlieg is weg. Maar waar was sy pootjies?"),
      ]),
      tell("Nou jou vraag. Kan die vlieg by die water kom?"),
    ],
  },
  {
    kind: "sub-plant-doctor",
    band: "1-3",
    prompt: "Sipho het twee boompies in blikke. Een lyk siek. Hoekom?",
    steps: [
      tell("Wees 'n plantdokter. Kyk wat elkeen kry, en wat een nie kry nie."),
      {
        ...tryOut("Een blik staan in 'n kas. Wat kort daar?", [
          card("die Son", true, "Ja. Die Son kan nie daar inkom nie."),
          card("'n maat", false, "'n Plant soek nie geselskap nie. Wat kan dit nie kry nie?"),
        ]),
        show: ["blik 1: by die venster", "blik 2: in die kas"],
      },
      tryOut("Nou staan albei by die venster. Een kry weke lank niks te drinke nie. Wat gebeur?", [
        card("sy kop hang", true, "Ja. Dit is dors."),
        card("dit kry 'n blom", false, "'n Dors plant kan nie blomme maak nie."),
      ]),
      tell("Nou jou vraag. Wat kry die plant, en wat kort?"),
    ],
    another: [
      tell("Nog 'n manier: wees 'n saadjie. Jy sit in die grond en wil uitkom."),
      tryOut("Die grond is hard en droog. Waarvoor roep jy?", [
        card("reën", true, "Ja. Dan word jou vel sag en 'n wortel kom uit."),
        card("'n klip", false, "'n Klip is ook hard. Jy is dors!"),
      ]),
      tryOut("Jou eerste blaar kom op. Waar kan dit werk?", [
        card("buite in die son", true, "Ja. Daarmee maak dit sy kos."),
        card("in 'n toe boks", false, "Kan die Son daar inkom?"),
      ]),
      tell("Nou is jy die plant in jou vraag. Waarvoor sou jy roep?"),
    ],
  },
  {
    kind: "sub-reuse",
    band: "1-3",
    prompt: "Wat kan met 'n ou sokkie gebeur?",
    steps: [
      tell(
        "Kyk na die ding. Is dit nog dieselfde ding?",
        "ja, met 'n nuwe werk → hergebruik",
        "nee, 'n fabriek het dit verander → herwin",
      ),
      tryOut("Pa maak sy fiets skoon met 'n ou sokkie. Is dit nog 'n sokkie?", [
        card("ja, nog 'n sokkie", true, "Ja. Dit het net 'n nuwe werk. Dit is hergebruik."),
        card(
          "nee, dit is verander",
          false,
          "Kyk: 'n hak en 'n toon. Niemand het dit verander nie.",
        ),
      ]),
      tryOut("'n Fabriek smelt ou blikkies. 'n Pot kom uit. Is dit nog blikkies?", [
        card("nee, dit is verander", true, "Ja. Dit het iets nuuts geword: herwinning."),
        card("ja, nog blikkies", false, "Kan jy daaruit drink? Hulle is gesmelt."),
      ]),
      tell("Nou jou vraag. Is dit nog dieselfde ding, of is dit verander?"),
    ],
    another: [
      tell("Nog 'n manier: wie doen die werk? Jy by die huis, of 'n groot fabriek?"),
      tryOut("Jy plant 'n saadjie in 'n ou stewel. Wie het dit gedoen?", [
        card("ek, by die huis", true, "Ja. Dit is hergebruik."),
        card("'n fabriek", false, "Geen masjien het dit gedoen nie. Dit was jou eie twee hande."),
      ]),
      tryOut("Ou blikkies word 'n nuwe graaf. Wie kan dit doen?", [
        card("'n fabriek met vuur", true, "Ja. Dit is herwinning."),
        card("ek, in my kamer", false, "Jy sal 'n baie warm vuur nodig hê!"),
      ]),
      tell("Nou jou vraag. Jy by die huis, of 'n fabriek?"),
    ],
  },
  {
    kind: "sub-which-bin",
    band: "1-3",
    prompt: "'n Pampoenskil en 'n verjaarsdagkaartjie: waarheen moet elkeen gaan?",
    steps: [
      tell(
        "Vra twee dinge. Is dit afval wat vrot? Is dit skoon?",
        "kombuis- en tuinafval wat vrot → komposhoop",
        "skoon, en 'n fabriek kan dit gebruik → herwin",
        "gebruik of vuil, en al die res → gewone asblik",
      ),
      tryOut("'n Pampoenskil. Is dit afval wat vrot?", [
        card("ja", true, "Ja. Dit kan dus vrot en die grond voed."),
        card("nee", false, "Dink aan 'n ou pampoen. Hoe lyk dit ná 'n maand?"),
      ]),
      tryOut("'n Skoon verjaarsdagkaartjie. Waarvan is dit gemaak?", [
        card("papier", true, "Ja. 'n Fabriek kan skoon papier weer gebruik."),
        card("glas", false, "Kan jy glas vou? Voel die kaartjie in jou gedagtes."),
      ]),
      tell("Nou jou vraag. Vrot dit? Is dit skoon? Waarvan is dit gemaak?"),
    ],
    another: [
      tell("Nog 'n manier: los dit 'n jaar lank in die grond. Grawe dit dan uit."),
      tryOut("Jy grawe 'n sny brood ná 'n jaar uit. Wat kry jy?", [
        card("net donker grond", true, "Ja. Dit het gevrot. Dit is goed vir plante."),
        card("vars brood", false, "Wurms en klein diertjies was 'n jaar lank daar besig!"),
      ]),
      tryOut("Jy grawe 'n albaster ná 'n jaar uit. Wat kry jy?", [
        card("dieselfde albaster", true, "Ja. Dit vrot nie."),
        card("donker grond", false, "Geen wurm kan 'n albaster eet nie."),
      ]),
      tell("Nou jou vraag. Is dit afval wat vrot, iets skoons, of gebruik en vuil?"),
    ],
  },
  {
    kind: "sub-food-job",
    band: "1-3",
    prompt: "Daar is net pasta op 'n bord. Watter werk word nie gedoen nie?",
    steps: [
      tell(
        "Elke kos het 'n werk in jou lyf.",
        "pasta → om te hardloop en speel (koolhidrate)",
        "lensies → om te groei (proteïene)",
        "pampoen → om gesond te bly (vitamiene)",
        "maas → om te groei, en sterk bene (suiwel)",
      ),
      tryOut("Daar is net pasta op die bord. Watter werk doen niemand nie?", [
        card("die groeiwerk", true, "Ja. Pasta help jou hardloop. Wat bou jou lyf?"),
        card("die hardloopwerk", false, "Pasta doen daardie een. Kyk na die ander werke."),
      ]),
      tryOut("Wat kan langs die pasta kom, vir die groeiwerk?", [
        card("lensies", true, "Ja. Nou word twee werke gedoen."),
        card("nog pasta", false, "Dit is weer dieselfde werk. Soek 'n nuwe een."),
      ]),
      tell("Nou jou vraag. Watter werk doen elke kos?"),
    ],
    another: [
      tell(
        "Nog 'n manier: jou lyf is soos 'n taxi.",
        "petrol → om te ry (koolhidrate)",
        "nuwe dele → om te groei en heel te word (proteïene)",
        "sterk raam → sterk bene (suiwel)",
        "goed nagaan → om gesond te bly (vitamiene)",
      ),
      tryOut("Die taxi het petrol, maar sy dele is oud. Wat het dit nodig?", [
        card("nuwe dele", true, "Ja. In jou lyf doen lensies en vleis dit."),
        card("nog petrol", false, "Die tenk is vol. Wat is oud?"),
      ]),
      tryOut("Die taxi kry al vier. Hoe ry hy?", [
        card("hy ry goed", true, "Ja. 'n Goeie bord kos het dus iets van elkeen."),
        card("hy gaan staan", false, "Niks kort nou nie. Wat doen 'n goeie taxi?"),
      ]),
      tell("Nou jou vraag. Watter deel van die taxi is elke kos?"),
    ],
  },
];

export const SUB_LESSONS_AF: WordLesson[] = mixed([
  ...geld,
  ...plekke,
  ...verlede,
  ...tegnologie,
  ...kuns,
  ...gedeel("1-3"),
  ...gedeel("4-7"),
  ...ouer,
  ...jonk,
  ...SUB_MORE_AF,
  ...SUB_THIRD_AF,
  ...LIFE_LESSONS_AF,
  ...ARTS_LESSONS_AF,
  ...EMS_LESSONS_AF,
  ...MORE_LESSONS_AF,
]);
