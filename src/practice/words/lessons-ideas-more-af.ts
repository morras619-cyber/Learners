/**
 * DRAFT Afrikaans lessons for more science ideas of Grades 5 to 7 (ideas.ts), not yet read by a
 * teacher or a first-language reader. The same examples as in English (lessons-ideas-more-en.ts).
 */
import { card, tell, tryOut, type WordLesson } from "./lesson";
import type { IdeaKind } from "./ideas";

const idea = (kind: IdeaKind, prompt: string, ...steps: WordLesson["steps"]): WordLesson => ({
  kind,
  band: "4-7",
  prompt,
  steps,
});

export const MORE_IDEAS_AF: WordLesson[] = [
  idea(
    "idea-diet",
    "'n Maat sê 'Ek is op dieet.' 'n Dokter vra 'Hoe lyk jou dieet?' Is dit dieselfde?",
    tell(
      "Een woord, twee gebruike. In die wetenskap gebruik ons dit soos die dokter.",
      "Maat: ek eet 'n rukkie lank minder.",
      "Dokter: sê vir my wat jy dag na dag eet.",
    ),
    tryOut("'n Kat kry elke dag korrels, en vang nou en dan 'n akkedis. Het hy 'n dieet?", [
      card("Ja", true, "Korrels en akkedisse: dit is wat hy dag na dag eet."),
      card("Nee, hy probeer nie maer word nie.", false, "So gebruik die maat die woord."),
    ]),
    tell("Nou jy. Hoe word die woord hier gebruik: soos die maat, of soos die dokter?"),
  ),
  idea(
    "idea-moon-spin",
    "'n Perd loop een keer om 'n ronde baan. Draai sy lyf ook?",
    tell(
      "Hou sy neus dop terwyl hy loop.",
      "Aan die begin: dit wys noord",
      "Halfpad: dit wys suid",
      "Terug by die begin: weer noord",
    ),
    tryOut("Hy het een rondte geloop. Wat het sy lyf gedoen?", [
      card(
        "Dit het een volle draai gemaak.",
        true,
        "Noord, suid, weer noord: dit is 'n volle draai.",
      ),
      card(
        "Dit het glad nie gedraai nie.",
        false,
        "Dan sou sy neus heeltyd noord wys. Halfpad sou hy agteruit loop.",
      ),
    ]),
    tell("Die Maan gaan om ons soos die perd om die baan. Een rondte duur omtrent vier weke."),
    tell("Nou jy. Wat doen die perd se lyf in een rondte? Is dit by die Maan anders?"),
  ),
  idea(
    "idea-moon-orbit",
    "Phobos is 'n klein maan van Mars. Watter een beweeg om die ander een?",
    tell(
      "Vra watter een baie swaarder is. Sy swaartekrag hou die ander een vas.",
      "Mars: 'n planeet, baie swaar",
      "Phobos: 'n rots so groot soos 'n stad",
    ),
    tryOut("Watter een beweeg om die ander een?", [
      card("Phobos beweeg om Mars.", true, "Die swaar planeet hou die klein maan in sy baan."),
      card(
        "Mars beweeg om Phobos.",
        false,
        "Phobos is veels te lig om 'n hele planeet vas te hou.",
      ),
    ]),
    tell("Ons Maan se reis duur omtrent so lank soos van een volmaan tot die volgende: vier weke."),
    tell("Nou jy. Watter een is swaarder? En vier weke: hoeveel dae is dit?"),
  ),
  idea(
    "idea-moon-sun",
    "Jy hardloop heeltyd in kringe om jou ma terwyl sy winkel toe stap. Waar kom jy uit?",
    tell("Twee bewegings kan saam gebeur.", "Jy: al in die rondte om jou ma", "Jou ma: winkel toe"),
    tryOut("Sy is nou by die winkel. Waar is jy?", [
      card(
        "Ook by die winkel",
        true,
        "Jy het die hele pad om haar gedraai. So het jy haar reis ook gemaak.",
      ),
      card(
        "Nog by die huis",
        false,
        "Dan sou jy opgehou het om om haar te draai. Jy het heelpad by haar gebly.",
      ),
    ]),
    tell("Nou jy. Wie draai om wie? En wie gaan saam op die langer reis?"),
  ),
  idea(
    "idea-ecosystem",
    "'n Nat, vrot stomp in die woud is 'n klein ekosisteem. Wie het daar wat nodig?",
    tell(
      "Maak twee lyste: wat leef daar, en wat leef nie?",
      "Lewend: mos, kewers, paddastoele",
      "Nie-lewend: water, lug, lig, grond",
    ),
    tryOut("Die stomp droog uit. Wie word geraak?", [
      card(
        "Die mos, die kewers en die voëls",
        true,
        "Elkeen het 'n ander een nodig. So raak een verandering almal.",
      ),
      card("Net die mos", false, "Die kewers kruip in klam hout weg, en voëls eet die kewers."),
      card(
        "Niemand: water leef nie.",
        false,
        "Reg, dit leef nie. Maar kan die mos en kewers daarsonder klaarkom?",
      ),
    ]),
    tell("Nou jy. Wat leef daar, wat leef nie, en wie het wat nodig?"),
  ),
  idea(
    "idea-less-power",
    "'n Gesin stort korter. Wat verander ver weg, by die kragstasie?",
    tell(
      "Volg dit terug, stap vir stap.",
      "minder warm water → die geiser is korter aan",
      "→ dit gebruik minder elektrisiteit",
      "→ die kragstasie hoef minder te maak",
    ),
    tryOut(
      "Die meeste van ons elektrisiteit kom van kragstasies wat brandstof verbrand. Wat gebeur daar?",
      [
        card(
          "Hulle verbrand 'n bietjie minder.",
          true,
          "Minder elektrisiteit om te maak, dus minder brandstof.",
        ),
        card(
          "Niks, dit is te ver weg.",
          false,
          "Die drade verbind hulle. Wat ons gebruik, moet daar gemaak word.",
        ),
      ],
    ),
    tell("Kyk ook by die huis. Die meter tel alles wat ons gebruik."),
    tell(
      "Nou jy. Word meer gebruik, of minder? Wat doen dit by die kragstasie, en aan wat ons betaal?",
    ),
  ),
  idea(
    "idea-rock-kind",
    "Moddersteen en beton is albei hard en grys. Watter een is 'n sedimentêre gesteente?",
    tell(
      "Vra hoe elkeen gemaak is.",
      "Moddersteen: modderlae in 'n ou meer, baie lank gepers",
      "Beton: deur mense gemeng en gegiet",
    ),
    tryOut("Watter een is 'n sedimentêre gesteente?", [
      card("moddersteen", true, "Lae wat die natuur oor 'n baie lang tyd saamgepers het."),
      card(
        "beton",
        false,
        "Dit is so hard soos 'n rots, maar mense maak dit binne 'n dag of twee.",
      ),
    ]),
    tell("Nou jy. Het die natuur dit uit lae gepers? Dikwels sê die naam waarvan dit gemaak is."),
  ),
  idea(
    "idea-any-stage",
    "Tien eendjies broei uit. Sal al tien oud word?",
    tell(
      "Kyk wat met drie van hulle gebeur.",
      "Een word in sy eerste week deur 'n kraai gevang.",
      "Een gaan dood aan 'n siekte net nadat hy volgroeid is.",
      "Een leef twaalf jaar lank.",
    ),
    tryOut("Watter sin pas by hierdie eende?", [
      card(
        "Nie elke lewe haal die laaste stadium nie.",
        true,
        "Siekte, gevaar of honger kan dit beëindig.",
      ),
      card("Elkeen leef totdat hy oud is.", false, "Kyk weer na die eerste twee."),
    ]),
    tell("Nou jy. Moet iets eers oud word voordat sy lewe kan eindig?"),
  ),
  idea(
    "idea-element",
    "Goud en water is albei suiwer. Watter een kan in iets eenvoudigers afgebreek word?",
    tell(
      "Wetenskaplikes het dit met albei probeer.",
      "water → waterstof en suurstof",
      "goud → goud, maak nie saak wat hulle doen nie",
    ),
    tryOut("Net die eenvoudigste stowwe het 'n plek op die Periodieke Tabel. Watter een is daar?", [
      card("goud", true, "Niks eenvoudigers kom daaruit nie, en daarom het dit 'n eie plek."),
      card("water", false, "Twee eenvoudiger stowwe kom daaruit. Daardie twee het elk 'n plek."),
    ]),
    tell(
      "Nou jy. Kan dit in iets eenvoudigers afgebreek word? Of is dit verskillende stowwe wat gemeng is?",
    ),
  ),
  idea(
    "idea-boiling",
    "'n Plas water droog in die son op. Het die water gekook?",
    tell(
      "Albei kere word water 'n gas. Kyk hoe dit gebeur.",
      "Plas: stadig, net van bo af",
      "Pot op die stoof: vinnig, met borrels dwarsdeur",
    ),
    tryOut("Watter een kook?", [
      card("die pot", true, "Dit is so warm dat gas oral in die water vorm, selfs heel onder."),
      card(
        "die plas",
        false,
        "Dit het nooit so warm geword nie. Dit het stadig van bo af verdamp.",
      ),
    ]),
    tell(
      "Elke vloeistof het sy eie temperatuur hiervoor. Gesmelte goud s'n is baie hoër as water s'n.",
    ),
    tell("Nou jy. Waarvan verander dit, en waarin? En is dit warm genoeg vir daardie vloeistof?"),
  ),
  idea(
    "idea-same-tilt",
    "Jy stap om 'n tafel met 'n sambreel wat noord leun. Na watter kant leun dit later?",
    tell(
      "Laat dit die hele pad noord leun.",
      "Aan hierdie kant van die tafel: noord",
      "Agter die tafel: noord",
    ),
    tryOut("Jy het beweeg. Wat het met die sambreel gebeur?", [
      card(
        "Net sy plek het verander.",
        true,
        "Dit leun nog net so skuins, en nog na dieselfde kant.",
      ),
      card(
        "Dit leun altyd na die tafel toe.",
        false,
        "Dan sou jy dit moes omdraai terwyl jy stap. Jy het dit nie gedoen nie.",
      ),
    ]),
    tell("Nou jy. Die Aarde beweeg om die Son. Verander sy kanteling, of net sy plek?"),
  ),
  idea(
    "idea-flower-job",
    "Hael slaan al die bloeisels van 'n perskeboom af. Wat sal in die somer kort?",
    tell(
      "Volg een bloeisel deur die jaar.",
      "bloeisel → perske → pit",
      "'n Pit kan 'n nuwe boom word.",
    ),
    tryOut("Wat sal kort?", [
      card("perskes met pitte", true, "Hulle groei uit die bloeisels. Geen bloeisels, geen pitte."),
      card("groen blare", false, "Blare groei nie uit die bloeisels nie. Nuwes kan nog kom."),
    ]),
    tell("Nou jy. Wat groei uit 'n blom, en waarvoor is dit?"),
  ),
  idea(
    "idea-inherited",
    "'n Ma het krulhare en praat vier tale. Wat kan haar baba by geboorte van haar kry?",
    tell("Party dinge word in die liggaam oorgedra. Ander dinge moet elke mens self weer leer."),
    tryOut("Watter een kan in die liggaam oorgedra word?", [
      card("krulhare", true, "Die baba se liggaam het instruksies daarvoor, van albei ouers."),
      card(
        "vier tale",
        false,
        "'n Baba leer praat deur te luister. Niemand word daarmee gebore nie.",
      ),
      card(
        "'n letsel op haar knie",
        false,
        "Dit kom van 'n val. Dit is nie deel van die instruksies nie.",
      ),
    ]),
    tell(
      "Nou jy. Het dit van die ouers af in die liggaam gekom? Is dit geleer? Of is dit 'n besering?",
    ),
  ),
  idea(
    "idea-mixture",
    "Jy roer sout in sop. Jy sien dit nie meer nie. Is dit weg?",
    tell(
      "Vra wat elke deel nog doen.",
      "die sop: nog warm, oranje en nat",
      "die sout: jy sien dit nie, maar ...",
    ),
    tryOut("Hoe vind jy uit of die sout nog daar is?", [
      card(
        "Proe die sop.",
        true,
        "Dit smaak sout. Die sout het sy smaak behou, in baie klein stukkies.",
      ),
      card(
        "Soek die korrels.",
        false,
        "Hulle is nou te klein om te sien. Dit beteken nie hulle is weg nie.",
      ),
    ]),
    tell(
      "Elkeen behou wat aan hom behoort. So kan ons hulle weer uitmekaar kry.",
      "grootte, wat oplos, wat 'n magneet aantrek",
    ),
    tell("Nou jy. Is daar meer as een stof? Wat doen elkeen nog?"),
  ),
  idea(
    "idea-all-directions",
    "Vier kinders sit in 'n kring om 'n vuur. Wie voel die hitte?",
    tell(
      "Trek strepe van die vuur af na elke kant.",
      "vorentoe, agtertoe, na albei kante, en boontoe",
    ),
    tryOut("Wie voel die hitte?", [
      card("al vier", true, "Die vuur kies nie 'n kant nie."),
      card(
        "net die een na wie die wind waai",
        false,
        "Rook gaan met die wind saam. Warmte gaan na elke kind toe.",
      ),
    ]),
    tell("'n Kind ver weg voel min: die meeste hitte gaan verby, na ander plekke toe."),
    tell("Nou jy. Dink aan die Son in die plek van die vuur, en die planete in die kring."),
  ),
  idea(
    "idea-backbone",
    "'n Paling is lank en glad, soos 'n erdwurm. Hoort hulle in dieselfde groep?",
    tell(
      "Die buitekant sê dit nie vir jou nie. Vra wat binne-in die rug is.",
      "Paling: 'n ruggraat binne-in, van kop tot stert",
      "Erdwurm: sag, dwarsdeur",
    ),
    tryOut("Watter een is 'n werweldier?", [
      card("die paling", true, "Hy het 'n ruggraat. Dit is waaroor die woord gaan."),
      card("die erdwurm", false, "Daar is nie een been in hom nie. Hy het dus geen ruggraat nie."),
      card(
        "albei, want hulle lyk eenders",
        false,
        "Die buitekant kan jou flous. Vra na die bene binne-in.",
      ),
    ]),
    tell("Nou jy. Hoe dit lyk, tel nie. Is daar 'n ruggraat binne-in?"),
  ),
  idea(
    "idea-day-length",
    "'n Winkel maak om 08:00 oop en om 17:00 toe. Hoe is 'n dag soos 'n winkel?",
    tell(
      "Sonop maak die dag oop en sononder maak dit toe. Tel dus die ure tussenin.",
      "winkel: 08:00 → 17:00, 9 uur oop",
    ),
    tryOut("Nou maak die winkel later oop en vroeër toe. Wat gebeur met die ure?", [
      card("Die winkel is minder ure oop.", true, "Ja. Aan albei kante gaan daar 'n stukkie af."),
      card("Niks verander nie.", false, "Probeer dit: van 09:00 tot 16:00. Tel weer."),
    ]),
    tell(
      "Dink nou aan jou eie dae, eers in 'n koue maand en dan in 'n warm een.",
      "Wanneer sit julle tuis die ligte aan?",
      "Is dit al lig as jy wakker word?",
    ),
    tell("Nou jy. Wanneer maak die Son die dag oop, en wanneer maak dit die dag toe?"),
  ),
];
