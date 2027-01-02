/**
 * DRAFT lessons for the Creative Arts, Grade 7, Afrikaans, 2 January 2027: one way of thinking each,
 * for many questions (the lists are in kinds-sub.ts). The examples are our own. A teacher must check
 * each one.
 */
import { card, tell, tryOut, type WordLesson } from "./lesson";

export const ARTS_LESSONS_AF: WordLesson[] = [
  {
    kind: "sub-dance-change",
    band: "4-7",
    prompt: "Lig een arm op. Lig hom nou weer op, maar anders. Wat het jy verander?",
    steps: [
      tell(
        "Een beweging kan op drie maniere verander.",
        "ruimte → waarheen dit gaan, hoe hoog, hoe groot",
        "tyd → hoe vinnig, hoe lank, wanneer",
        "krag → hoe hard of hoe saggies",
      ),
      tryOut("Jy lig jou arm net so hoog, maar nou duur dit tien tellings. Wat het verander?", [
        card("die tyd", true, "Ja. Dieselfde pad, ewe hoog, maar dit duur langer."),
        card("die ruimte", false, "Jou arm het na dieselfde plek gegaan. Wat het jy getel?"),
      ]),
      tryOut("Lig hom nou asof 'n vol emmer aan jou hand hang. Wat verander die meeste?", [
        card("die ruimte", false, "Die arm gaan waar hy tevore was. Wat voel jou spiere?"),
        card("die krag", true, "Ja. Jou spiere werk baie harder."),
      ]),
      tell("Nou jou vraag. Waarheen, hoe lank of hoe hard: wat verander, en wat bly?"),
    ],
    another: [
      tell(
        "Nog 'n manier: neem 'n dans af en kyk drie keer daarna.",
        "eers: teken die pad op papier",
        "dan: gebruik 'n stophorlosie",
        "laaste: voel in jou eie spiere hoe swaar dit is",
      ),
      tryOut("'n Danser hardloop 'n reusesirkel, en toe 'n piepklein een. Wat wys dit?", [
        card(
          "die tekening van die pad",
          true,
          "Ja. Op papier sien jy een groot ring en een kleintjie.",
        ),
        card(
          "die gevoel in jou spiere",
          false,
          "Dit wys hoe swaar dit is. Wat wys hoe groot dit is?",
        ),
      ]),
      tell("Nou kyk jy so na jou vraag. Watter een van die drie wys die verskil?"),
    ],
  },
  {
    kind: "sub-dance-place",
    band: "4-7",
    prompt: "Jy dans binne 'n hoepel op die vloer. Kom jy daaruit?",
    steps: [
      tell(
        "Jou lyf kan beweeg terwyl jy bly. Dit kan jou ook wegvat.",
        "lokomotories → die beweging vat jou weg",
        "nie-lokomotories → jy beweeg, maar jy bly daar",
      ),
      tryOut("Jy sluip soos 'n kat deur toe. Wat gebeur met jou en die hoepel?", [
        card("ek gaan uit die hoepel", true, "Ja. Om te sluip, vat jou dus weg."),
        card("ek bly in die hoepel", false, "Waar is die deur? Waar is jy aan die einde?"),
      ]),
      tryOut("Jy knik jou kop baie keer. En nou?", [
        card("ek gaan uit die hoepel", false, "Kyk na jou voete. Het hulle êrens heen gegaan?"),
        card("ek bly in die hoepel", true, "Ja. Jy beweeg, maar jy gaan nêrens heen nie."),
      ]),
      tell("Nou jou vraag. Staan in die hoepel en doen dit. Waar is jy aan die einde?"),
    ],
    another: [
      tell("Nog 'n manier: daar is nat verf onder jou skoene. Kyk agterna na die vloer."),
      tryOut("Jy sien een paar spore, en niks meer nie. Wat het die danser gedoen?", [
        card("op een plek beweeg", true, "Ja. Die arms of die kop was dalk baie besig."),
        card("deur die kamer beweeg", false, "Dan sou daar 'n hele ry spore wees."),
      ]),
      tell("Nou verf jy die skoene in jou vraag. Een paar spore, of 'n lang ry?"),
    ],
  },
  {
    kind: "sub-move-shows",
    band: "4-7",
    prompt: "Niemand praat op die verhoog nie. 'n Vrou kyk kort-kort na die deur. Wat wys dit?",
    steps: [
      tell(
        "'n Lyf praat ook. Vra wanneer jou eie lyf dit sou doen.",
        "ek vryf my hande → ek kry koud, of ek kan nie wag nie",
        "ek steek my gesig weg → ek is skaam of bang",
      ),
      tryOut("Die vrou loop op en af en kyk kort-kort na die deur. Wat kan dit wys?", [
        card("sy wag vir iemand", true, "Ja. Jy doen dit ook as iemand laat is."),
        card("sy slaap vas", false, "Sou sy dan loop? Wanneer kyk jy na 'n deur?"),
      ]),
      tryOut("Een beweging kan meer as een ding beteken. Wat help jou kies?", [
        card("die kleur van die gordyn", false, "Dit help min. Wat weet jy nog van haar?"),
        card("die res van die storie", true, "Ja. Kyk wat voor dit gebeur het, en wie by haar is."),
      ]),
      tell("Nou jou vraag. Wanneer sou jou eie lyf dit doen? Wat pas by die storie?"),
    ],
    another: [
      tell("Nog 'n manier: draai die beweging om en kyk wat verdwyn."),
      tryOut(
        "'n Man gee klein, vinnige treetjies. Draai dit om: lang, stadige treë. Wat is anders?",
        [
          card(
            "nou het hy baie tyd",
            true,
            "Ja. Die klein, vinnige treetjies sê dus: ek is haastig.",
          ),
          card("niks nie", false, "Loop self op albei maniere. Voel dit dieselfde?"),
        ],
      ),
      tell("Nou draai jy jou vraag om. Wat wys die teenoorgestelde? En wat wys hierdie een dus?"),
    ],
  },
  {
    kind: "sub-meter-name",
    band: "4-7",
    prompt: "'n Tweeling, 'n driewiel en 'n vierhoek: wat tel hul name?",
    steps: [
      tell(
        "Party name het 'n getal in.",
        "tweeling → twee kinders",
        "driewiel → drie wiele",
        "vierhoek → vier hoeke",
      ),
      tryOut("Jy klap STERK-sag-sag, STERK-sag-sag. Hoeveel klappe is in een rondte?", [
        card("drie", true, "Ja. Dan kom die sterk een weer."),
        card("twee", false, "Tel van een sterk klap tot by die volgende. Tel die sagtes ook."),
      ]),
      tell("Nou jou vraag. Tel een rondte. Watter naam het daardie getal in?"),
    ],
    another: [
      tell("Nog 'n manier: laat jou voete tel. Stamp op die sterk slag, en tik op die ander."),
      tryOut("Jou voete maak stamp-tik-tik-tik, stamp-tik-tik-tik. Hoe lank is een rondte?", [
        card("drie tikke", false, "Die stamp tel ook. Begin daarmee."),
        card("vier slae", true, "Ja. Een stamp en drie tikke."),
      ]),
      tell("Nou stamp en tik jy jou vraag. Hoeveel slae is in een rondte?"),
    ],
  },
  {
    kind: "sub-draw-sound",
    band: "4-7",
    prompt: "Jy wil die klank van 'n trok teken wat verbyry. Hoe lyk jou lyn?",
    steps: [
      tell("'n Tekening kan 'n klank wys. Die merk doen wat die klank doen."),
      tryOut("'n Trok kom van ver af, ry verby en is weg. Watter lyn pas?", [
        card("dun, dan dik, dan dun", true, "Ja. Die lyn groei en krimp saam met die klank."),
        card("heelpad ewe dik", false, "Luister in jou kop. Is dit heeltyd ewe hard?"),
      ]),
      tryOut("Iemand klop drie keer aan die deur. Wat teken jy?", [
        card("een lyn sonder 'n einde", false, "Hou die klop aan en aan? Klop op die tafel."),
        card(
          "drie los merke",
          true,
          "Ja. Tussen die kloppe is dit stil, en daarom is daar 'n gaping.",
        ),
      ]),
      tell("Nou jou vraag. Neurie of tik wat jy sien. Wat doen die klank?"),
    ],
    another: [
      tell("Nog 'n manier: die papier is 'n pad, en jou vinger is 'n kar."),
      tryOut("Jou vinger ry oor 'n leë stuk papier. Wat hoor ons?", [
        card("vir 'n oomblik niks", true, "Ja. Geen merk, geen klank. Maar jou vinger ry aan."),
        card("die hardste klank", false, "Is daar 'n merk? Wat sou jy daar speel?"),
      ]),
      tell("Nou ry jy oor die tekening in jou vraag. Wat verander onder jou vinger?"),
    ],
  },
  {
    kind: "sub-see-or-think",
    band: "4-7",
    prompt: "'n Foto wys een skoen op 'n strand. Wat sien jy, en wat dink jy?",
    steps: [
      tell(
        "'n Mens kan verskillende dinge oor 'n prent sê.",
        "beskryf → waarna jy kan wys",
        "vertolk → wat dit dalk beteken, met 'n rede",
        "beoordeel → hoe goed jy dit vind",
      ),
      tryOut("'Die sand is nat en donker.' Wat is dit?", [
        card("ek kan daarna wys", true, "Ja. Almal wat kyk, kan dit sien."),
        card(
          "ek dink dit beteken dalk iets",
          false,
          "Sit jou vinger op die foto. Kan jy daaraan raak?",
        ),
      ]),
      tryOut("'Dalk het 'n kind vir 'n golf weggehardloop.' En dit?", [
        card("ek kan daarna wys", false, "Is daar 'n kind op die foto? Waar kom die idee vandaan?"),
        card("ek dink dit beteken dalk dit", true, "Ja. Die foto het jou aan 'n storie laat dink."),
      ]),
      tell("Nou jou vraag. Kan jy daarna wys, of is dit 'n gedagte daaroor?"),
    ],
    another: [
      tell("Nog 'n manier: jy bel 'n maat wat nie die prent kan sien nie."),
      tryOut("Jou maat wil dit teken. Wat sê jy eerste?", [
        card(
          "Dit voel eensaam.",
          false,
          "Wat moet jou maat nou teken? Sê iets wat 'n mens kan teken.",
        ),
        card("Een skoen lê links onder.", true, "Ja. Nou kan die potlood begin."),
      ]),
      tryOut("Die tekening is klaar. Jou maat vra: 'En waaroor gaan dit?' Wat sê jy?", [
        card(
          "Iemand het haastig geloop, dink ek.",
          true,
          "Ja. Dit is nie in die lyne nie. Jy het dit uitgewerk.",
        ),
        card(
          "Die skoen het twee veters.",
          false,
          "Dit kan ook nog geteken word. Wat is die storie?",
        ),
      ]),
      tell("Nou bel jy met jou vraag. Kan 'n maat dit teken, of gaan dit oor die storie?"),
    ],
  },
  {
    kind: "sub-one-colour",
    band: "4-7",
    prompt: "Jy het een buisie pers, een wit en een swart. Wat kan jy verf?",
    steps: [
      tell(
        "Die woord sê dit vir jou: mono is een, chroma is kleur.",
        "een kleur + wit → 'n ligter een",
        "een kleur + swart → 'n donkerder een",
      ),
      tryOut("Jy het net pers, wit en swart. Wat kan jy verf?", [
        card("ligpers wolke", true, "Ja. Dit is pers met baie wit."),
        card("'n geel son", false, "Meng jou drie buisies in jou kop. Kom daar geel uit?"),
      ]),
      tryOut("'n Maat sit 'n rooi blom in jou pers prent. Is dit nog een kleur?", [
        card("nee, nou is daar twee", true, "Ja. Rooi kom nie uit die pers buisie nie."),
        card("ja, want dit is klein", false, "Klein tel nie. Uit watter buisie kom die rooi?"),
      ]),
      tell("Nou jou vraag. Kan alles uit een buisie kom, met wit en swart by?"),
    ],
    another: [
      tell("Nog 'n manier: hou 'n vel deursigtige pers plastiek voor jou oë."),
      tryOut("Jy kyk daardeur na die straat. Wat sien jy?", [
        card("elke kleur soos dit is", false, "Kyk weer. Wat doen die plastiek met die rooi bus?"),
        card("ligte pers en donker pers", true, "Ja. Daar is nog lig en donker, maar een kleur."),
      ]),
      tell("Nou kyk jy na jou vraag. Kan jy dit so deur een vel sien?"),
    ],
  },
  {
    kind: "sub-staff-letters",
    band: "4-7",
    prompt: "Een noot se naam is A. Wat is die volgende een boontoe se naam?",
    steps: [
      tell(
        "Lyne en spasies is soos die treë van 'n trap. Elke tree kry die volgende letter.",
        "A, B, C, D, E, F, G, en dan weer A",
      ),
      tryOut("'n Noot op 'n lyn is A. Watter letter is in die spasie net bokant hom?", [
        card("B", true, "Ja. Een tree op, een letter aan."),
        card("C", false, "Dit is twee letters aan. Tel die spasie ook."),
      ]),
      tell(
        "Die teken aan die begin gee jou eerste letter.",
        "diskantsleutel → sy krul gaan om die lyn van G",
        "bassleutel → sy twee kolletjies sit by die lyn van F",
      ),
      tell("Nou jou vraag. Teken die vyf lyne. Begin by daardie letter, en tel tree vir tree."),
    ],
    another: [
      tell(
        "Nog 'n manier: hou jou hand dwars voor jou.",
        "vyf vingers → die vyf lyne",
        "die gapings tussenin → die spasies",
      ),
      tryOut("Jy gaan van een vinger na die volgende vinger. Hoeveel letters skuif jy aan?", [
        card("een", false, "Daar is 'n gaping tussen die vingers. Dit het ook 'n letter."),
        card("twee", true, "Ja. Een vir die gaping, en een vir die vinger."),
      ]),
      tell("Nou gebruik jy jou hand vir jou vraag. Soek eers die sleutel se lyn, en raak en sê."),
    ],
  },
  {
    kind: "sub-music-word",
    band: "4-7",
    prompt: "Jy sing dieselfde wysie twee keer, maar nie eenders nie. Wat kan verander?",
    steps: [
      tell(
        "Elke musiekwoord vra een vraag.",
        "tempo → hoe vinnig?",
        "dinamiek → hoe hard of sag?",
        "toonhoogte → hoe hoog?",
        "tekstuur → hoeveel klanke saam?",
      ),
      tryOut("Jy draai die radio af omdat die baba slaap. Watter vraag is dit?", [
        card("hoe hard of sag?", true, "Ja. Die lied speel teen dieselfde spoed aan."),
        card("hoe vinnig?", false, "Duur die lied nou langer? Luister in jou kop."),
      ]),
      tryOut("'n Fluitjie gly van 'n lae klank na 'n skril een. Watter vraag is dit?", [
        card("hoeveel klanke saam?", false, "Daar is heeltyd een fluitjie. Wat doen dit?"),
        card("hoe hoog?", true, "Ja. Die klank klim."),
      ]),
      tell("Nou jou vraag. Wat verander of word beskryf? Watter een van die vier vra dit?"),
    ],
    another: [
      tell("Nog 'n manier: wees self die orkes. Wat moet jou lyf doen om dit te verander?"),
      tryOut("Jy trom net met jou vingerpunte, nie met jou hele hand nie. Wat hoor mense?", [
        card("'n ander spoed", false, "Jy kan net so vinnig met jou vingerpunte tik. Probeer dit."),
        card("minder klank", true, "Ja. Dit gaan dus oor hard en sag."),
      ]),
      tryOut("Drie maats hou op met sing, en jy gaan alleen aan. Wat is anders?", [
        card("daar is minder lae", true, "Ja. Een stem is oor waar daar vier was."),
        card("die lied moet vinniger gaan", false, "Jy kan dieselfde spoed hou. Wat is weg?"),
      ]),
      tell("Nou is jy die orkes in jou vraag. Wat doen jou lyf, en wat hoor mense?"),
    ],
  },
  {
    kind: "sub-two-rhythms",
    band: "4-7",
    prompt:
      "In 'n kar maak die ruitveërs swiesj, swiesj. Die flikkerlig maak tik-tik-tik. Pas dit?",
    steps: [
      tell("Elkeen het sy eie patroon, en jy hoor albei. In musiek is dit 'n poliritme."),
      tryOut("Nou is die flikkerlig af. Jy hoor net die ruitveërs. Is dit nog 'n poliritme?", [
        card("nee", true, "Reg. Een patroon is oor. Poli beteken baie."),
        card("ja", false, "Hoeveel patrone hoor jy nou?"),
      ]),
      tryOut("Tien karre se ruitveërs vee presies in pas. Hoor jy 'n poliritme?", [
        card("ja, want daar is tien karre", false, "Tel patrone, nie karre nie. Verskil hulle?"),
        card("nee, want daar is een patroon", true, "Ja. Baie spelers, maar een patroon."),
      ]),
      tell("Nou jou vraag. Tel die patrone. Verskil hulle, en klink hulle saam?"),
    ],
    another: [
      tell(
        "Nog 'n manier: skryf dit in rye, met die tyd van links na regs.",
        "ry 1:  x . . x . . x . . x . .",
        "ry 2:  x . x . x . x . x . x .",
      ),
      tryOut("Kyk na die twee rye. Is die kruisies altyd onder mekaar?", [
        card("altyd", false, "Kyk na die tweede kruisie in elke ry. Waar is dit?"),
        card("net partykeer", true, "Ja. Hulle ontmoet, en dan gaan hulle weer uitmekaar."),
      ]),
      tell("Nou teken jy rye vir jou vraag. Hoeveel rye het jy nodig, en verskil hulle?"),
    ],
  },
  {
    kind: "sub-shape-sort",
    band: "4-7",
    prompt: "'n Eetbord en 'n plas gemorste melk: watter een kan jy met 'n hulpmiddel teken?",
    steps: [
      tell(
        "Daar is twee families van vorms.",
        "geometries → 'n liniaal of 'n passer kan dit teken",
        "organies → jou hand moet dit vry volg",
      ),
      tryOut("Jy teken die rand van 'n modderpoel. Watter familie?", [
        card("organies", true, "Ja. Geen liniaal kan daardie rand volg nie."),
        card("geometries", false, "Probeer dit met 'n liniaal. Pas dit langs die rand?"),
      ]),
      tryOut("Jy teken 'n toe deur. Watter familie?", [
        card("organies", false, "Kyk na die rande. Is hulle reguit?"),
        card("geometries", true, "Ja. Vier lyne met 'n liniaal, en dit is klaar."),
      ]),
      tell("Nou jou vraag. Sou 'n liniaal of 'n passer help, of sou dit in die pad wees?"),
    ],
    another: [
      tell(
        "Nog 'n manier: wie het die vorm gemaak? Het dit gegroei of gevloei, of het iemand dit gemeet?",
      ),
      tryOut(
        "Twee aartappels lê by twee bakstene. Watter twee kan jy omruil sonder dat iemand dit sien?",
        [
          card(
            "die bakstene",
            true,
            "Ja. Hulle is gemeet. Elke aartappel het op sy eie manier gegroei.",
          ),
          card("die aartappels", false, "Kyk na hul knoppe. Is enige twee dieselfde?"),
        ],
      ),
      tell("Nou jou vraag. Het dit gegroei, of is dit gemeet?"),
    ],
  },
  {
    kind: "sub-body-or-voice",
    band: "4-7",
    prompt: "'n Maat luister oor die radio na jou toneelstuk. Wat gaan verlore?",
    steps: [
      tell(
        "'n Akteur werk met twee dinge.",
        "die lyf → mense sien dit (fisies)",
        "die stem → mense hoor dit (vokaal)",
      ),
      tryOut("Jy speel 'n soldaat en jy salueer. Weet jou maat by die radio dit?", [
        card("nee, 'n mens moet dit sien", true, "Ja. Om te salueer, is werk vir die lyf."),
        card(
          "ja, 'n mens kan dit hoor",
          false,
          "Maak jou oë toe. Hoe klink dit as iemand salueer?",
        ),
      ]),
      tryOut("Jy speel 'n robot en jy praat sonder enige gevoel. En nou?", [
        card("'n mens moet dit sien", false, "Maak jou oë toe en praat soos 'n robot. Is dit weg?"),
        card("'n mens kan dit hoor", true, "Ja. Die radio stuur dit saam."),
      ]),
      tell("Nou jou vraag. Maak jy dit met jou mond, of met die res van jou lyf?"),
    ],
    another: [
      tell("Nog 'n manier: staan voor die spieël met jou hande in jou sakke."),
      tryOut("Jy wil soos 'n by klink. Kan jy dit doen met jou hande in jou sakke?", [
        card("nee, ek het my hande nodig", false, "Probeer dit: zzzz. Wat het die klank gemaak?"),
        card("ja, my mond doen dit", true, "Ja. Dit is dus jou stem."),
      ]),
      tell("Nou doen jy jou vraag voor die spieël. Wat beweeg: jou mond, of iets anders?"),
    ],
  },
  {
    kind: "sub-story-part",
    band: "4-7",
    prompt: "'Een winter, hoog op 'n berg, verloor 'n bok haar klokkie.' Wat sê dit vir jou?",
    steps: [
      tell(
        "Elke deel van 'n storie antwoord een van hierdie vrae.",
        "met wie gebeur dit?",
        "waar en wanneer is dit?",
        "wat loop verkeerd?",
        "wat leer ons?",
      ),
      tryOut("'Een winter, hoog op 'n berg.' Watter vraag antwoord dit?", [
        card("waar en wanneer?", true, "Ja. Nou weet jy waar en wanneer dit gebeur."),
        card("wat loop verkeerd?", false, "Niks het nog gebeur nie. Wat weet jy nou?"),
      ]),
      tryOut("'n Bok verloor haar klokkie. Watter vraag antwoord dit?", [
        card("wat leer ons?", false, "Dit kom aan die einde. Wat is die moeilikheid hier?"),
        card("wat loop verkeerd?", true, "Ja. Nou het die storie 'n probleem."),
      ]),
      tell("Nou jou vraag. Watter een van die vier vrae antwoord die woorde?"),
    ],
    another: [
      tell("Nog 'n manier: jy gaan die storie op 'n verhoog sit. Wat moet jy regkry?"),
      tryOut("Jy hang 'n doek met sneeu en 'n maan op. Watter deel van die storie is dit?", [
        card("die les", false, "'n Doek kan dit nie leer nie. Wat wys die sneeu?"),
        card("waar dit is, en wanneer", true, "Ja. Jy sien 'n winternag."),
      ]),
      tell(
        "Nou sit jy jou vraag op die verhoog. Is dit 'n akteur, die doek, die moeilikheid of die einde?",
      ),
    ],
  },
];
