/**
 * KONSEP-lesse vir Geskiedenis, Lewensvaardighede (die kunste), Tegnologie en EBW, Afrikaans,
 * 1 Januarie 2027. Sien lessons-sub-third-en.ts. Die voorbeelde is ons eie. Die terme kom uit die
 * KABV en die vrae self. 'n Onderwyser moet elkeen nagaan (docs/open-questions.md, 625).
 */
import { ownLesson } from "./kinds-sub";
import { card, inOrder, tell, tryOut, type Card, type WordLesson } from "./lesson";

const see = (show: string[], say: string, cards: Card[]) => ({ ...tryOut(say, cards), show });
const band = "4-7" as const;

export const SUB_THIRD_AF: WordLesson[] = [
  {
    kind: "sub-then-now",
    band,
    prompt: "Ouma het op 'n plaas sonder krag grootgeword. Hoe het sy die melk koel gehou?",
    steps: [
      tell(
        "Merk eers die tyd. Toets dan elke antwoord met twee vrae.",
        "1  Het mense dit toe al gehad?",
        "2  Pas dit by hierdie mense en hierdie plek?",
      ),
      see(
        ["Ouma se plaas: geen krag · 'n diep put · 'n koelteboom"],
        "Kon sy die melk in 'n yskas sit?",
        [
          card(
            "Nee, dit sou nie werk nie",
            true,
            "Ja. 'n Yskas het krag nodig, en daar was nie krag nie.",
          ),
          card("Ja, net soos ons", false, "Kyk op die bord. Waarmee sou die yskas werk?"),
        ],
      ),
      tryOut("Watter antwoord kry by albei vrae 'n ja?", [
        card("hang dit in die koel put", true, "Ja. Die put was daar, en diep onder is dit koel."),
        card("bestel ys met 'n app", false, "Wie het 'n app gehad toe Ouma klein was?"),
      ]),
      tell(
        "Party ou dinge word nog gebruik. Kyk dus na die tyd in die vraag.",
        "'n kers: lank gelede en nou",
        "'n app: net nou",
      ),
      tell("Nou jou vraag. Soek die tyd en die plek, en toets elke antwoord met albei vrae."),
    ],
    another: [
      tell(
        "'n Ander manier: jy kyk 'n fliek oor die verlede na. Niks mag daar wees wat nie pas nie.",
      ),
      see(
        ["mandjies · 'n donkie · 'n winkeltrollie · kleipotte"],
        "Die fliek wys 'n mark 300 jaar gelede. Wat moet uit die prent?",
        [
          card("die winkeltrollie", true, "Ja. Niemand het toe al een gemaak nie."),
          card("die kleipotte", false, "Mense het dit lank voor daardie tyd al gemaak. Kyk weer."),
        ],
      ),
      tryOut("'n Vrou in die fliek koop 'n mandjie. Wat mag nie in haar hand wees nie?", [
        card("'n bankkaart", true, "Ja. Niemand het toe al een gehad nie."),
        card("'n munt", false, "Munte is ouer as dit. Soek iets wat later gekom het."),
      ]),
      tell("Nou verfilm jy jou vraag. Wie is daar, wanneer is dit, en wat moet uit die prent?"),
    ],
  },
  {
    kind: "sub-first-ones",
    band,
    prompt: "Iemand bou die heel eerste robot wat skottelgoed was. Hoe sal hy wees?",
    steps: [
      tell(
        "Die eerste een van iets is dikwels nie soos dié wat later kom nie. Vra:",
        "Hoe groot en hoe vinnig is dit?",
        "Wat kos dit?",
        "Wat moet mense nog met die hand doen?",
      ),
      tryOut("Die uitvinder bou een robot met die hand. Wat sal hy waarskynlik kos?", [
        card("baie geld", true, "Ja. Om een met die hand te bou, vat lank."),
        card("so min soos 'n lepel", false, "Wie betaal vir al daardie maande se werk?"),
      ]),
      tryOut("Sal die heel eerste een alles vanself doen?", [
        card(
          "waarskynlik nie",
          true,
          "Ja, so gaan dit dikwels. Mense verbeter iets stap vir stap.",
        ),
        card("ja, van dag een af", false, "Dinge word bietjie vir bietjie beter. Wat kom later?"),
      ]),
      tell("Vra ook wat daar toe nog nie was nie. Dít kon die eerste een nie gebruik nie."),
      tell("Nou terug na die eerstes in jou vraag. Wat kon hulle al doen, en wat nog nie?"),
    ],
    another: [
      tell(
        "'n Ander manier: teken 'n trap. Vandag s'n staan bo, en die eerste een staan heel onder.",
        "lamp teen die muur",
        "paraffienlamp",
        "kers",
        "vuur",
      ),
      tryOut("Jy stap met die trap van lig af ondertoe. Wat verloor jy eerste?", [
        card("die skakelaar", true, "Ja. 'n Paraffienlamp het nie 'n skakelaar of 'n draad nie."),
        card("die vlam", false, "Die vlam is daar op die onderste trappe. Wat is net bo?"),
      ]),
      tryOut("Wat moet mense op die onderste trappe self doen?", [
        card("aansteek en oppas", true, "Ja. Laer af doen mense meer van die werk."),
        card("niks nie", false, "Wie sorg dat die vlam nie uitgaan nie?"),
      ]),
      tell("Nou teken jy die trap vir jou vraag. Stap af na die eerste een. Wat is daar weg?"),
    ],
  },
  {
    kind: "sub-what-moves",
    band,
    prompt: "'n Vlieër, 'n speelgoedmotor en 'n elektriese hek: wat laat elkeen beweeg?",
    steps: [
      tell(
        "Soek wat stoot of trek. Waar kom daardie stoot vandaan?",
        "mense of diere",
        "lug of water wat beweeg",
        "'n enjin wat brandstof verbrand",
        "elektrisiteit",
      ),
      tryOut("Daar is geen motor in 'n vlieër nie. Wat hou hom in die lug?", [
        card("lug wat beweeg", true, "Ja. Staan die lug stil, kom die vlieër af."),
        card("brandstof", false, "'n Vlieër het nie 'n tenk nie. Waarvoor wag jy?"),
      ]),
      tryOut("Die hek het 'n elektriese motor. Die krag gaan af. Wat gebeur?", [
        card("hy bly net daar staan", true, "Ja. Geen krag, geen stoot. Dít het hy dus nodig."),
        card("hy gaan vinniger oop", false, "Wat stoot die hek as die motor stilstaan?"),
      ]),
      tell(
        "Elke manier het sy eie probleem.",
        "brandstof: dit raak op, en die enjin gee dampe af",
        "lug: party dae staan dit stil",
      ),
      tell("Nou soek jy die stoot in jou vraag. Waar kom dit vandaan, en wat het dit nodig?"),
    ],
    another: [
      tell("'n Ander manier: jy is 'n werktuigkundige. Almal bring vir jou iets wat nie loop nie."),
      tryOut("'n Speelgoedmotor. Onder is 'n deurtjie vir batterye. Wat kyk jy na?", [
        card("die batterye", true, "Ja. Sy stoot kom daarvandaan."),
        card("die petrol", false, "Daar is nie 'n tenk nie. Wat hoort agter die deurtjie?"),
      ]),
      tryOut("'n Kruiwa. Dit het 'n wiel en twee handvatsels. Wat kort hier?", [
        card("iemand wat stoot", true, "Ja. Daar is geen motor in nie. 'n Mens is die motor."),
        card("'n nuwe battery", false, "Waar sou jy dit insit? Kyk na die handvatsels."),
      ]),
      tell(
        "Nou bring jy jou vraag na die werkswinkel. Soek 'n motor, 'n tenk of iemand se spiere.",
      ),
    ],
  },
  {
    kind: "sub-load-road",
    band,
    prompt: "Veertig bokke moet oor 'n breë rivier. Watter voertuig kies jy?",
    steps: [
      tell(
        "Vra drie dinge voordat jy kies.",
        "Wat moet saam? Hoeveel, en hoe swaar?",
        "Waaroor? Land, water of lug?",
        "Hoe gou moet dit daar wees?",
      ),
      tryOut("Veertig bokke, 'n breë rivier en geen brug nie. Wat kan jy eerste doodtrek?", [
        card("wat nie oor water kan nie", true, "Ja. 'n Bakkie gaan staan by die rivier."),
        card("wat stadig is", false, "Die bokke is nie haastig nie. Wat lê in die pad?"),
      ]),
      tryOut("'n Plat skuit kan oor die water. Wat kyk jy nog na?", [
        card("of veertig bokke inpas", true, "Ja. Dit moet ook groot en sterk genoeg wees."),
        card("of dit geverf is", false, "Gee die bokke om? Dink weer aan die vrag."),
      ]),
      tell(
        "Nou sit jy drie dinge langs mekaar: die vrag, die pad en hoe gou dit daar moet wees. Wat pas?",
      ),
    ],
    another: [
      tell(
        "'n Ander manier: wees self die voertuig. Sê waarmee jy goed is.",
        "Ek is 'n kruiwa: klein vrag, kort pad, stadig",
      ),
      tryOut("Jy is 'n motorfiets met 'n boks agterop. Watter werk vat jy?", [
        card("medisyne deur die stad", true, "Ja. Klein, lig en haastig: dis jy."),
        card("'n klavier plaas toe", false, "Voel hoe swaar dit is. Wat kan jou boks hou?"),
      ]),
      tryOut("Jy is 'n kruiwa. Wanneer sê jy: nie vir my nie?", [
        card("sand vir die volgende dorp", true, "Ja. Dit is veels te ver vir een mens."),
        card("sand vir die tuin", false, "Dit is 'n klein vrag en 'n kort pad: net reg."),
      ]),
      tell("Nou is jy elke voertuig in jou vraag. Wat sê dit van die vrag en die pad?"),
    ],
  },
  {
    kind: "sub-message-way",
    band,
    prompt: "Die skoolklok lui. Wat kom na jou toe, en wat bring dit?",
    steps: [
      tell(
        "Vra drie dinge oor 'n boodskap.",
        "Wat gaan saam: woorde, 'n stem, beelde, 'n teken?",
        "Wat dra dit, en wat het dít nodig?",
        "Hoe gou, en hoeveel mense kry dit?",
      ),
      tryOut("Die klok lui. Wat gaan saam na die kinders toe?", [
        card("'n teken: tyd om in te gaan", true, "Ja. Almal weet wat die teken beteken."),
        card("die skoolhoof se stem", false, "Luister weer. Hoor jy 'n mens of 'n klok?"),
      ]),
      tryOut("Wat dra die gelui na jou ore toe?", [
        card("die lug", true, "Ja. Daarom hoor almal wat naby is, dit dadelik."),
        card("'n vel papier", false, "Niemand bring vir jou iets nie. Wat is tussen julle?"),
      ]),
      tell("Nou vra jy die drie dinge oor jou vraag. Wat kan hierdie boodskap doen, en wat nie?"),
    ],
    another: [
      tell("'n Ander manier: wees self die boodskap, en gaan saam op reis."),
      tryOut("Jy is 'n briefie wat in die klas aangegee word. Hoe kom jy daar?", [
        card("van hand tot hand", true, "Ja. Jy is papier, dus moet iemand jou dra."),
        card("dadelik by almal", false, "Daar is net een van jou. Wie hou jou nou vas?"),
      ]),
      tryOut("Jy is 'n skree oor die speelgrond. Wie kry jou?", [
        card(
          "almal wat naby staan",
          true,
          "Ja. Vinnig, en vir baie. Maar nie vir iemand ver weg nie.",
        ),
        card("een maat in 'n ander dorp", false, "Hoe ver kom 'n skree?"),
      ]),
      tell("Nou is jy die boodskap in jou vraag. Wie of wat dra jou, en hoe lank vat dit?"),
    ],
  },
  {
    kind: "sub-source-kind",
    band,
    prompt: "'n Ou knoop, 'n skoolrapport en 'n wiegelied: hoe kom die verlede by jou uit?",
    steps: [
      tell(
        "'n Bron is enigiets wat ons iets vertel. Vra hoe dit by jou uitkom.",
        "gemaak of gebruik: jy kan dit vashou",
        "geteken of geverf: jy kyk daarna",
        "geskryf: jy lees dit",
        "vertel of gesing: jy luister",
        "mense wat nou leef: jy kyk en vra",
      ),
      tryOut("Ouma sing haar eie ouma se lied. Niemand het dit neergeskryf nie. Is dit 'n bron?", [
        card("ja, ek luister daarna", true, "Ja. Dit is van mond tot mond oorgedra."),
        card(
          "nee, daar is geen papier nie",
          false,
          "Dit kom tog van lank gelede. Hoe het jy dit gekry?",
        ),
      ]),
      tryOut("Jy kry 'n knoop van 'n ou jas. Wat doen jy daarmee?", [
        card("vashou en mooi kyk", true, "Ja. Iemand het dit gemaak en iemand het dit gedra."),
        card("die woorde daarop lees", false, "Daar is nie woorde nie. Waarvan is dit gemaak?"),
      ]),
      tell("Nou vra jy van elke ding in jou vraag: vashou, kyk, lees, luister, of mense dophou?"),
    ],
    another: [
      tell(
        "'n Ander manier: sorteer alles in 'n kamer met vier tafels en 'n deur.",
        "tafel 1: dinge om vas te hou · tafel 2: prente",
        "tafel 3: woorde om te lees · tafel 4: 'n stem wat vertel",
        "die deur: gaan kyk hoe mense vandag leef",
      ),
      tryOut("Jy het 'n verroeste sleutel van 'n ou huis. Waar pas dit?", [
        card("op tafel 1", true, "Ja. Dit is iets wat mense gebruik het."),
        card("op tafel 4", false, "'n Sleutel het nie 'n stem nie. Wat kan jy daarmee doen?"),
      ]),
      tryOut("Jy het 'n lys name uit 1920. Waar pas dit?", [
        card("op tafel 3", true, "Ja. Iemand het dit geskryf, en jy kan dit lees."),
        card("by die deur uit", false, "Die name kom uit 1920. Wat staan op die papier?"),
      ]),
      tell("Nou dra jy alles in jou vraag die kamer in. Waar pas dit, en hoekom daar?"),
    ],
  },
  {
    kind: "sub-count-years",
    band,
    prompt: "In watter eeu was die jaar 650?",
    steps: [
      tell(
        "Ons tel van die jaar 1 af. 'n Eeu is 100 jaar.",
        "jaar 1 tot 100: die 1ste eeu",
        "jaar 101 tot 200: die 2de eeu",
      ),
      tryOut("In watter eeu was die jaar 650?", [
        card("die 7de", true, "Ja. Ses honderde is vol, en die sewende het begin."),
        card("die 6de", false, "Die 6de hou by die jaar 600 op. Waar is 650?"),
      ]),
      tell(
        "Hoeveel tyd lê tussen twee jare? Trek die kleiner een van die groter een af.",
        "van 650 tot 850: 850 − 650 = 200 jaar",
      ),
      tryOut("In geskiedenis sê ons dikwels 'omtrent'. Watter een is omtrent 200 jaar?", [
        card("190 jaar", true, "Ja. Dit is naby aan 200."),
        card("20 000 jaar", false, "Tel die nulle. Dit is honderd keer so lank."),
      ]),
      tell("Nou skryf jy jou jare op 'n lyn. Tel die honderde, en kyk goed na die nulle."),
    ],
    another: [
      tell(
        "'n Ander manier: stap terug in die tyd. Een tree is 100 jaar, langer as die meeste mense leef.",
        "10 treë: 1 000 jaar",
        "10 000 treë: 1 000 000 jaar",
      ),
      tryOut("Jy gee vyf treë terug. Hoe lank gelede is dit?", [
        card("500 jaar", true, "Ja. Vyf keer honderd."),
        card("50 jaar", false, "Dit is net 'n halwe tree. Tel in honderde."),
      ]),
      tryOut("Jy wil 'n miljoen jaar terug. Hoe kom jy daar?", [
        card("ure lank stap", true, "Ja. Tienduisend treë. Konings en dorpe lê baie nader."),
        card("so tien treë gee", false, "Tien treë is 1 000 jaar. Vergelyk die nulle."),
      ]),
      tell("Nou stap jy na die tyd in jou vraag. Is dit 'n paar treë, dosyne, of baie duisende?"),
    ],
  },
  {
    kind: "sub-change-same",
    band,
    prompt: "'n Skool in 1960 en dieselfde skool nou: wat is nuut, en wat het dieselfde gebly?",
    steps: [
      tell(
        "Sit toe en nou langs mekaar. Vergelyk een ding op 'n slag.",
        "toe: 80 kinders · twee klaskamers · 'n klok",
        "nou: 600 kinders · twintig klaskamers · 'n klok",
      ),
      see(
        ["toe: twee klaskamers · 'n klok", "nou: twintig klaskamers · 'n klok"],
        "Wat is dieselfde in albei reëls?",
        [
          card("die klok", true, "Ja. Dit was toe daar, en dit is nou daar."),
          card("die klaskamers", false, "Tel hulle in albei reëls. Wat sien jy?"),
        ],
      ),
      tryOut("Die skool het agttien klaskamers bygebou. Wat wys dit vir jou?", [
        card("meer kinders het gekom", true, "Ja. Wat jy vind, wys hoe die lewe verander het."),
        card("almal het weggegaan", false, "Wie bou nou klaskamers vir niemand?"),
      ]),
      tell("Albei kan tegelyk waar wees. Nuwe kinders kom, en die klok lui steeds."),
      tell(
        "Nou maak jy twee reëls vir jou vraag: vroeër en later. Wat is nuut, en wat bly dieselfde?",
      ),
    ],
    another: [
      tell(
        "'n Ander manier: wees 'n groot boom op die skoolgrond. Jy staan honderd jaar lank daar.",
      ),
      tryOut("Wat sien jy elke liewe jaar?", [
        card("kinders wat speel", true, "Ja. Elke keer ander kinders, maar die spelery hou aan."),
        card("dieselfde kinders", false, "Hulle word groot en gaan weg. Wat sien jy weer?"),
      ]),
      tryOut("Een jaar is daar 'n hek, en een mens besluit wie inkom. Wat is nuut?", [
        card("wie besluit", true, "Ja. Vantevore het almal net ingestap."),
        card("dat kinders kom", false, "Hulle het altyd gekom. Wat was verlede jaar nie daar nie?"),
      ]),
      tell("Nou is jy die boom in jou vraag. Wat sien jy heeltyd, en wat is skielik nuut?"),
    ],
  },
  {
    kind: "sub-food-way",
    band,
    prompt: "Een gesin vang vis, een hou bokke aan, een plant pampoene. Hoe leef elkeen?",
    steps: [
      tell(
        "Vra eers hoe mense hul kos kry. Baie van hul lewe volg daaruit.",
        "uit die natuur: hulle gaan waar die kos is",
        "van troppe: hulle gaan waar die gras is",
        "van lande: hulle bly naby hul gewasse",
      ),
      tryOut("Die gras is klaar waar die bokgesin bly. Wat doen hulle?", [
        card("trek na nuwe gras", true, "Ja. Hul diere moet vreet, dus trek hulle saam."),
        card("sit en wag vir pampoene", false, "Hulle leef van bokke. Wat het bokke nodig?"),
      ]),
      tryOut("Die pampoene is nog groen. Hoekom bly daardie gesin daar?", [
        card("die plante het sorg nodig", true, "Ja. Niemand kan 'n land saamdra nie."),
        card("hulle volg die bokke", false, "Dit is die ander gesin. Wat groei hier?"),
      ]),
      tell("Mense het ook gemeng en by mekaar geleer. Kyk wat vir hulle die belangrikste was."),
      tell("Nou vra jy oor die mense in jou vraag: natuur, troppe of lande? Wat volg daaruit?"),
    ],
    another: [
      tell("'n Ander manier: help 'n gesin pak. Vat net wat pas by hoe hulle leef."),
      tryOut("Hierdie gesin leef van veldkos en stap ver. Wat laat jy agter?", [
        card("'n ploeg", true, "Ja. Hulle plant niks nie, en dit is swaar om te dra."),
        card("'n sak vir bessies", false, "Dit gebruik hulle elke dag. Wat gebruik hulle nooit?"),
      ]),
      tryOut("Hierdie gesin leef van skape. Waarna kyk hulle eerste as hulle trek?", [
        card("die diere", true, "Ja. Melk en wol kom albei van hulle."),
        card("die tuin", false, "Die grond bly agter. Wat stap saam met hulle?"),
      ]),
      tell("Nou pak jy vir die mense in jou vraag. Wat gaan saam, en wat sou hulle nooit hê nie?"),
    ],
  },
  {
    kind: "sub-heritage",
    band,
    prompt: "'n Ou vuurtoring, 'n klapspeletjie en 'n waterval: is almal erfenis?",
    steps: [
      tell(
        "Erfenis kom van voor ons tyd, en ons wil dit hou. Vra watter soort dit is.",
        "deur mense gemaak, jy kan dit aanraak: tasbaar",
        "mense sing, vertel of doen dit: nie-tasbaar",
        "deur die natuur gemaak: natuurlik",
      ),
      tryOut("Kinders leer mekaar 'n klapspeletjie. Kan jy dit in 'n boks sit?", [
        card("nee, jy moet dit doen", true, "Ja. Dit leef omdat mense aanhou om dit te doen."),
        card("ja, in 'n tas", false, "Jy kan 'n foto hou. Maar waar is die speletjie self?"),
      ]),
      tryOut("Wie het die waterval gemaak?", [
        card("die natuur", true, "Ja. Ons het dit nie gebou nie, maar ons kan dit oppas."),
        card(
          "'n bouer, lank gelede",
          false,
          "Water en rots het hier gewerk. Niemand het 'n plan geteken nie.",
        ),
      ]),
      tell(
        "Ons onthou mense ook vir wat hulle gedoen het.",
        "'n verpleegster wat die eerste kliniek begin het",
      ),
      tell("Nou vra: kan ek dit aanraak, doen mense dit, is dit natuur, of het iemand dit bereik?"),
    ],
    another: [
      tell("'n Ander manier: hoe red jy dit, sodat dit oor honderd jaar nog daar is?"),
      tryOut("Die ou vuurtoring staan in wind en reën. Wat het dit nodig?", [
        card("iemand wat dit regmaak", true, "Ja. Klip en hout verweer."),
        card(
          "iemand wat dit leer",
          false,
          "Jy kan nie 'n muur uit jou kop leer nie. Wat doen reën?",
        ),
      ]),
      tryOut("Mense vergeet die klapspeletjie. Wat het dit nodig?", [
        card("kinders wat dit speel", true, "Ja. Dit moet van een mens na die volgende gaan."),
        card("'n slot aan die deur", false, "Agter slot leer niemand dit nie. Dan is dit weg."),
      ]),
      tell(
        "Nou red jy wat in jou vraag is. Maak dit reg, gee dit aan, bewaar die grond, of vertel daarvan?",
      ),
    ],
  },
  {
    kind: "sub-why-trade",
    band,
    prompt: "Een dorpie het baie vis, die volgende een baie heuning. Wat gebeur?",
    steps: [
      tell(
        "Goedere gaan van waar daar baie is na waar mense dit wil hê.",
        "dorpie A: baie vis, geen heuning nie",
        "dorpie B: baie heuning, geen vis nie",
      ),
      see(["A: baie vis", "B: baie heuning"], "Wat gaan uit dorpie A?", [
        card("vis", true, "Ja. Hulle het meer as wat hulle nodig het."),
        card("heuning", false, "Waar sou A dit kry? Kyk waarvan hulle baie het."),
      ]),
      tryOut("Zodwa koop vis in A vir 5 skulpe en verkoop dit in B vir 8. Wat kry sy daaruit?", [
        card("3 skulpe", true, "Ja. Sy het dit gedra na waar mense dit wil hê."),
        card("niks nie", false, "Sy het 5 gegee en 8 gekry. Wat bly in haar hand oor?"),
      ]),
      tell("Ander kan ook iets kry: wie die goedere dra, en wie oor die pad en die mark regeer."),
      tell("Nou vra jy waarvan elke plek in jou vraag baie het. Watter kant toe gaan elke ding?"),
    ],
    another: [
      tell("'n Ander manier: laai 'n kar. Dit mag nie leeg ry nie, nie soontoe en nie terug nie."),
      tryOut("Jou dorpie maak mandjies. Die dorp by die see het skulpe. Wat laai jy tuis?", [
        card("mandjies", true, "Ja. In die dorp het mense dit nie."),
        card("skulpe", false, "Jy het nie skulpe tuis nie. Waar lê hulle?"),
      ]),
      tryOut("Die mandjies is verkoop. Wat laai jy vir die pad terug?", [
        card("skulpe", true, "Ja. Tuis is dit skaars, dus wil mense dit hê."),
        card("dieselfde mandjies", false, "Tuis het almal dit. Wie sal dit wil hê?"),
      ]),
      tell("Nou laai jy die kar in jou vraag. Wat gaan soontoe, wat kom terug, en wie verdien?"),
    ],
  },
  {
    kind: "sub-led-to",
    band,
    prompt: "In 1950 kry 'n klein dorp 'n treinstasie. Wat het daartoe gelei, en wat het gevolg?",
    steps: [
      tell(
        "'n Oorsaak kom eerste en help dat iets gebeur. 'n Gevolg kom daaruit voort.",
        "oorsaak → wat gebeur het → gevolg",
      ),
      tryOut("In 1948 maak 'n myn daar naby oop. Die erts moet daar wegkom. Waar pas dit?", [
        card(
          "dit is 'n oorsaak",
          true,
          "Ja. Dit was eerste, en dit het mense 'n rede gegee om te bou.",
        ),
        card("dit is 'n gevolg", false, "Kyk na die jare. Wat was daar voor die stasie?"),
      ]),
      tryOut("Teen 1960 is daar winkels om die stasie. Waar pas dit?", [
        card("dit is 'n gevolg", true, "Ja. Mense het per trein gekom, en toe kom die winkels."),
        card("dit is 'n oorsaak", false, "Was daardie winkels in 1950 daar? Kyk na die jare."),
      ]),
      tryOut("Die burgemeester het in 1949 getrek. Is dit ook 'n oorsaak?", [
        card("nee, vroeër is nie genoeg nie", true, "Ja. Die stasie sou ook daarsonder gekom het."),
        card("ja, dit was vroeër", false, "Het die stasie gekom omdat hy of sy getrek het?"),
      ]),
      tell("Nou vra jy van elke antwoord: voor of ná, en het dit regtig gehelp dat dit gebeur?"),
    ],
    another: [
      tell("'n Ander manier: vra oor en oor twee klein vragies.", "← hoekom?          en toe? →"),
      tryOut("In 'n droë jaar trek mense uit 'n dorpie weg. Vra: hoekom?", [
        card("die putte was leeg", true, "Ja. En hoekom was hulle leeg? So kan jy aanhou vra."),
        card(
          "die skool het toegemaak",
          false,
          "Dit het gebeur nadat hulle weg is. Kyk die ander kant toe.",
        ),
      ]),
      tryOut("Die mense is weg. Vra: en toe?", [
        card("niemand gebruik die lande nie", true, "Ja. Een ding lei tot die volgende."),
        card(
          "dit het nie gereën nie",
          false,
          "Dit was al voor die tyd so. Vra wat daarna gebeur het.",
        ),
      ]),
      tell("Daar is dikwels meer as een rede.", "geen water · werk in die stad · familie daar"),
      tell("Nou kyk: vra jou vraag 'hoekom?' of 'en toe?' Gaan daardie kant toe, en net soontoe."),
    ],
  },
  {
    kind: "sub-law-who",
    band,
    prompt: "'n Sokkerliga het 'n hoofreëlboek, 'n komitee en 'n skeidsregter. Wie doen wat?",
    steps: [
      tell(
        "Vra drie dinge oor 'n wet of 'n reël.",
        "Wie maak dit?",
        "Wie besluit of dit oortree is?",
        "Wie moet daarby hou?",
      ),
      tryOut("'n Speler sê: 'Dit was nie vals spel nie!' Wie besluit?", [
        card(
          "die skeidsregter",
          true,
          "Ja. Dié skryf nie die reëls nie, maar oordeel oor wat gebeur het.",
        ),
        card("die komitee", false, "Hulle skryf die reëls. Wie oordeel tydens die wedstryd?"),
      ]),
      tryOut("Die komitee wil 'n reël hê wat teen die hoofreëlboek ingaan. Mag hulle?", [
        card("nee, die boek staan hoër", true, "Ja. Elke nuwe reël moet daarby pas."),
        card("ja, hulle maak die reëls", false, "Dis waar, maar hulle moet ook by die boek hou."),
      ]),
      tryOut("Wie moet by die reël oor stewels hou?", [
        card(
          "elke speler in die liga",
          true,
          "Ja, die ster ook. Maar nie mense in die straat nie.",
        ),
        card(
          "net die nuwe spelers",
          false,
          "Is dit regverdig? Dan geld dit nie vir almal dieselfde nie.",
        ),
      ]),
      tell("Nou vra jy die drie dinge oor jou vraag. En watter een staan bo die ander?"),
    ],
    another: [
      tell(
        "'n Ander manier: volg 'n uitgedinkte wet: 'Elke fiets moet 'n klokkie hê.'",
        "kantoor 1: mense praat daaroor en stem",
        "kantoor 2: mense sorg dat dit gebeur",
        "kantoor 3: mense luister na albei kante en besluit",
      ),
      tryOut("Iemand sê: 'My toeter is ook 'n klokkie!' By watter kantoor hoort dit?", [
        card("by kantoor 3", true, "Ja. Die wet is al daar. Nou moet iemand oordeel."),
        card("by kantoor 1", false, "Daar maak hulle nuwe wette. Hierdie wet bestaan al."),
      ]),
      tryOut("Ma sê: 'Geen fietse in ons kombuis nie!' Het dit 'n kantoor nodig?", [
        card("nee, dis vir ons huis", true, "Ja. Dit geld net in ons huis."),
        card("ja, dis vir almal", false, "Moet jou buurman ook daarby hou?"),
      ]),
      tell("Nou neem jy jou vraag na die regte kantoor, of jy laat dit tuis. Wie moet daarby hou?"),
    ],
  },
  {
    kind: "sub-tool-solves",
    band,
    prompt: "Waarvoor is 'n kruiwa? Kyk hoe dit gemaak is.",
    steps: [
      tell(
        "Kyk na die ding en vra twee vrae.",
        "Wat was moeilik daarsonder?",
        "Wat kan dit doen, omdat dit so gemaak is?",
      ),
      tryOut(
        "'n Kruiwa het 'n wiel, 'n diep bak en twee handvatsels. Wat was moeilik daarsonder?",
        [
          card("swaar vragte skuif", true, "Ja. Die wiel dra, en die bak hou alles bymekaar."),
          card("sien hoe laat dit is", false, "Kyk na die dele. Wat doen 'n diep bak?"),
        ],
      ),
      tryOut("'n Sif is 'n bak vol klein gaatjies. Watter probleem los dit op?", [
        card("klonte uithaal", true, "Ja. Die fynes val deur, en die klonte bly agter."),
        card("water dra", false, "Kyk na die gaatjies. Wat sou die water doen?"),
      ]),
      tell("Nou stel jy die twee vrae oor jou vraag. Hoe is die ding, en waarmee help dit?"),
    ],
    another: [
      tell("'n Ander manier: vat die ding weg, en kyk wat verkeerd loop."),
      tryOut("Jy vat die tou en die emmer by 'n diep put weg. Wat loop verkeerd?", [
        card(
          "niemand kan water kry nie",
          true,
          "Ja. Dit was hul werk: om water van diep onder af op te bring.",
        ),
        card("die put droog op", false, "Die water is nog daar. Wat kan mense nou nie doen nie?"),
      ]),
      tryOut("Jy vat die deksel van 'n blik beskuit af. Wat loop verkeerd?", [
        card("dit word klam en pap", true, "Ja. Die deksel hou dus klam lug en miere uit."),
        card("dit rol weg", false, "Dit lê stil. Wat kan nou inkom?"),
      ]),
      tell("Nou vat jy elke ding in jou vraag weg. Wat kan mense dan nie meer doen nie?"),
    ],
  },
  {
    kind: "sub-sound-made",
    band,
    prompt: "'n Kitaar, 'n ghong en 'n ou bak: hoe maak elkeen klank?",
    steps: [
      tell("Vra wat jou hande of jou mond moet doen.", "slaan · skud · tokkel · blaas"),
      tryOut("'n Kitaar het ses snare. Wat doen jou vingers?", [
        card("hulle tokkel die snare", true, "Ja. Dan tril die snare, en jy hoor hulle."),
        card("hulle skud die hele kitaar", false, "Niks ratel daarbinne nie. Kyk na die snare."),
      ]),
      tryOut("Watter een uit die kombuis klink nog ná 'n tikkie?", [
        card("'n staalbak", true, "Ja. Dit is hard en kan vry tril."),
        card("'n gevoude lap", false, "Dit is sag en kan nie tril nie. Jy hoor byna niks."),
      ]),
      tryOut("Kan jy 'n hele wysie op een ghong speel?", [
        card("nee, dit het een noot", true, "Ja. 'n Wysie het note van laag tot hoog nodig."),
        card("ja, enige wysie", false, "Sing 'n wysie wat jy ken. Bly dit op een noot?"),
      ]),
      tell("Nou speel jy alles in jou vraag in die lug. Wat doen jou hande of jou mond?"),
    ],
    another: [
      tell("'n Ander manier: maak jou oë toe terwyl iemand speel. Luister hoe die klank begin."),
      tryOut("Eers hoor jy 'n asem, en dan 'n lang noot. Wat was dit?", [
        card("iets wat jy blaas", true, "Ja. Die speler se asem laat die lug klink."),
        card("iets wat jy skud", false, "Dit gee baie klein klikkies. Wat was eerste?"),
      ]),
      tryOut("Jy hoor baie klein klikkies, soos reën op 'n dak. Wat was dit?", [
        card("iets wat jy skud", true, "Ja. Klein goedjies binne-in stamp teen mekaar."),
        card("iets met snare", false, "'n Snaar neurie nog. Hierdie klikkies is kort."),
      ]),
      tell("Nou luister jy in jou gedagtes na alles in jou vraag. Hoe begin elke klank?"),
    ],
  },
  {
    kind: "sub-beats-bar",
    band,
    prompt: "'n Lied is in 5/4-maat. Hoe tel jy dit?",
    steps: [
      tell(
        "Kyk na die getalle. Die boonste getal tel die slae. 'n 4 onder beteken kwartnootslae.",
        "5/4:  | tik tik tik tik tik | tik tik ..",
      ),
      tryOut("Wanneer begin jy dus weer by een?", [
        card("ná vyf", true, "Ja. Dan is die maat vol, en 'n nuwe een begin."),
        card("ná elke reël", false, "'n Reël musiek kan baie mate hê. Kyk na die 5."),
      ]),
      tryOut("Daar is twee halfnote in 'n maat van 5/4. Wat kan jy nog bysit?", [
        card("nog een slag", true, "Ja. 2 + 2 + 1 = 5. Nou is die maat vol."),
        card("niks meer nie", false, "'n Halfnoot duur twee slae. Tel op: is dit al vyf?"),
      ]),
      tell("Nou tel jy jou vraag hardop. Laat jou stem swaarder val elke keer as jy by een begin."),
    ],
    another: [
      tell(
        "'n Ander manier: dink aan eierbokse. Elke boks is 'n maat, en elke gaatjie is een slag.",
        "5/4: elke boks het vyf gaatjies",
      ),
      tryOut("'n Halfnoot vul twee gaatjies. Hoeveel halfnote pas in 'n boks met vyf gaatjies?", [
        card("twee, en een bly oop", true, "Ja. 'n Korter noot moet daardie gaatjie vul."),
        card("vyf", false, "Elkeen vat twee gaatjies. Vul die boks en tel."),
      ]),
      tryOut("Jy marsjeer terwyl jy die bokse vul. By watter gaatjie stamp jy jou voet?", [
        card("die eerste van elke boks", true, "Ja. So hoor almal waar die maat begin."),
        card("die laaste van elke boks", false, "Probeer dit: waar voel jy 'n nuwe begin?"),
      ]),
      tell("Nou kry jy bokse met die regte getal gaatjies vir jou vraag. Vul hulle en tel."),
    ],
  },
  {
    kind: "sub-listen-for",
    band,
    prompt: "'n Muskiet vlieg al nader aan jou oor. Wat verander in sy klank?",
    steps: [
      tell(
        "'n Klank kan op baie maniere verander. Vra oor een ding op 'n slag.",
        "hoog of laag?  ·  hard of sag?",
        "vinnig of stadig?  ·  lank of kort?",
        "apart of verbind?",
      ),
      tryOut("Die muskiet vlieg nader. Wat verander die meeste?", [
        card("dit word harder", true, "Ja. En jou hart klop vinniger: klanke laat jou iets voel."),
        card("dit word langer", false, "Dit het heeltyd gezoem. Wat is anders van naby af?"),
      ]),
      tryOut("Jy stap egalig en klap die name Sam en No-ma-thi. Wat verander nooit nie?", [
        card("jou treë", true, "Ja. Jou hande klap 'n patroon bo-oor daardie treë."),
        card("jou klappe", false, "Een naam het meer klappe as die ander. En jou voete?"),
      ]),
      tell("'n Klank kan ook 'n prent skilder. Dan maak dit na wat die regte ding doen."),
      tell("Nou vra jy dit oor die klanke in jou vraag. Wat doen hulle, of wat skilder hulle?"),
    ],
    another: [
      tell(
        "'n Ander manier: laat jou hand die klank in die lug teken.",
        "hand bo: hoog · hand oop: hard · hand vinnig: vinnig",
      ),
      tryOut("'n Moeë by zoem al hoe laer en stadiger. Wat doen jou hand?", [
        card("sak stadig", true, "Ja. Twee dinge het verander, en jou hand het albei gewys."),
        card("spring vinnig op", false, "Zoem dit self. Gaan dit op of af?"),
      ]),
      tryOut("Iemand loop op sy tone oor droë blare. Watter klank teken dit?", [
        card("papier, saggies gefrommel", true, "Ja. Sag en kort, net soos die treë."),
        card("een lang trommelgeroffel", false, "Dit is hard en lank. Hoe klink sagte treë?"),
      ]),
      tell("Nou teken jy die klanke in jou vraag in die lug. Wat doen jou hand?"),
    ],
  },
  {
    kind: "sub-colour-wheel",
    band,
    prompt: "Twee kleure op die kleurwiel: is hulle bure, of staan hulle oorkant mekaar?",
    steps: [
      tell(
        "Teken 'n sirkel met ses skywe. Sit die drie primêre kleure in, en slaan elke keer een skyf oor.",
        "rooi · ? · geel · ? · blou · ?",
        "elke ? is die mengsel van die twee weerskante daarvan",
      ),
      tryOut("Jy staan op een skyf. Hoeveel skywe verder is die een reg oorkant jou?", [
        card("drie", true, "Ja. Kleure reg oorkant mekaar is komplementêr."),
        card("een", false, "Dit is jou buurman. Stap aan na die ander kant van die sirkel."),
      ]),
      tryOut("Wat deel twee kleure wat langs mekaar lê?", [
        card("van dieselfde verf", true, "Ja. Daarom lyk hulle na mekaar. Hulle is verwant."),
        card("niks nie", false, "Een van hulle is met die ander gemeng. Kyk na die sirkel."),
      ]),
      tell(
        "Kleure oorkant mekaar op die wiel verskil die meeste. Sit hulle in 'n prent langs mekaar: albei staan sterk uit.",
      ),
      tell("Nou vul jy jou sirkel self in. Waar staan die kleure van jou vraag?"),
    ],
    another: [
      tell("'n Ander manier: vergeet die sirkel. Vat drie potte verf.", "rooi · geel · blou"),
      tryOut("Jy meng twee, en een pot bly toe. Wat is daardie kleur vir jou mengsel?", [
        card("sy teenoorgestelde", true, "Ja. Jou mengsel het niks daarvan in nie: komplementêr."),
        card("sy buurman", false, "'n Buurman is in die mengsel. Hierdie pot het toe gebly."),
      ]),
      tryOut("Hoe vind jy uit of twee kleure verwant is?", [
        card(
          "kyk of een in die ander gemeng is",
          true,
          "Ja. Dan is hulle bure, en hulle lyk na mekaar.",
        ),
        card("kyk watter een mooier is", false, "Mense verskil daaroor. Vra wat in elkeen is."),
      ]),
      tell("Nou maak jy die potte vir jou vraag oop. Wat gaan in elke kleur, en wat bly toe?"),
    ],
  },
  {
    kind: "sub-note-beats",
    band,
    when: ownLesson("note values"),
    prompt: "'n Kwartnoot, 'n kwartnootrus en nog 'n kwartnoot: hoe lank duur hulle saam?",
    steps: [
      tell(
        "Die kwartnoot is ons slag: een tik met jou voet. Meet elke ander noot daaraan.",
        "'n vlaggie aan die stok: half so lank",
        "'n oop noot met 'n stok: twee keer so lank",
        "'n oop noot sonder 'n stok: weer twee keer so lank",
      ),
      tryOut("Iemand sing 'n noot met 'n vlaggie. Wanneer begin die volgende noot?", [
        card("voor die volgende tik", true, "Ja. Die vlaggie maak die noot korter as een tik."),
        card("ná baie tikke", false, "Dan is dit een van die lang note. Kyk na die vlaggie."),
      ]),
      tryOut("'n Kwartnoot, 'n kwartnootrus en nog 'n kwartnoot: hoe lank is dit?", [
        card("drie: die rus tel ook", true, "Ja. 1 + 1 + 1. 'n Rus is stil, maar dit vat tyd."),
        card(
          "net so lank as wat ek dit hoor",
          false,
          "Tik saam met jou voet. Hou jou voet op by die rus?",
        ),
      ]),
      tell("Nou skryf jy die slae bo elke noot of rus in jou vraag. Begin by die kwartnoot."),
    ],
    another: [
      tell(
        "'n Ander manier: pak repies papier op 'n tafel. 'n Kwartnootrepie is so lank soos jou vinger.",
        "korter note: vou die repie",
        "langer note: pak nog repies in 'n ry",
      ),
      tryOut("Jy soek 'n repie vir 'n noot met 'n vlaggie. Wat doen jy?", [
        card(
          "vou die kwartnootrepie",
          true,
          "Ja. 'n Vlaggie maak 'n noot korter, dus word die repie korter.",
        ),
        card("sit 'n repie langsaan", false, "Dit maak dit langer. Wat doen 'n vlaggie?"),
      ]),
      tryOut("Daar is 'n rus in die musiek. Wat pak jy neer?", [
        card("'n gaping, net so lank", true, "Ja. Jy hoor niks nie, maar die tyd loop aan."),
        card("niks, ek skuif toe", false, "Dan kom die volgende noot te gou."),
      ]),
      tell("Nou pak jy die repies vir jou vraag in 'n ry. Hoeveel vingers lank is die ry?"),
    ],
  },
  {
    kind: "sub-design-stage",
    band,
    prompt: "Themba maak 'n hoed vir sy babasussie. Wat kom eerste, en wat kom daarna?",
    steps: [
      tell(
        "Van idee tot produk is 'n reis met stopplekke.",
        "vind uit → beplan → maak → toets → wys",
      ),
      inOrder("Tik op die stappe van Themba se reis in die regte volgorde.", [
        card("meet haar kop", true, "Ja. Vind eers uit wat nodig is."),
        card("teken die hoed", true, "Ja. Nou is daar 'n plan.", "Hy weet nog nie hoe groot nie."),
        card("knip en stik dit", true, "Ja. Nou maak hy dit.", "Waar moet hy knip sonder 'n plan?"),
        card(
          "pas dit vir haar aan",
          true,
          "Ja. Nou sien hy of dit werk.",
          "Daar is nog geen hoed nie.",
        ),
      ]),
      tryOut("Die hoed val oor haar oë. Wat nou?", [
        card(
          "gaan terug en verander dit",
          true,
          "Ja. 'n Toets wys na watter stopplek jy moet terug.",
        ),
        card("sê dit is klaar", false, "Dan was die toets verniet. Wat het dit gewys?"),
      ]),
      tell("Die maak self het ook 'n volgorde.", "steek die garing in → stik → knip die draad af"),
      tell("Nou soek jy die stopplek in jou vraag. Wat is al gedoen, en wat moet volgende kom?"),
    ],
    another: [
      tell("'n Ander manier: luister wat iemand sê. Dit verklap hoe ver hulle is."),
      tryOut("'Hoe lyk ander hoede, en wat loop verkeerd met hulle?' Hoe ver is sy?", [
        card("sy vind nog uit", true, "Ja. Sy wil leer by wat al daar is."),
        card("sy toets haar eie", false, "Sy het nog nie een nie. Waaroor vra sy?"),
      ]),
      tryOut("'Waar is my lap, en waar is my skêr?' Hoe ver is sy?", [
        card("sy begin maak", true, "Ja. Om alles reg te kry, hoort by die maak."),
        card("sy wys dit vir ander", false, "Daar is nog niks om te wys nie. Wat soek sy?"),
      ]),
      tell(
        "Nou luister jy na jou vraag. Is iemand besig om te vra, te beplan, te werk of te oordeel?",
      ),
    ],
  },
  {
    kind: "sub-brief-spec",
    band,
    prompt: "'Ontwerp 'n voëltafel.' 'Dit moet 2 kg dra.' 'Ons het R50.' Is dit alles dieselfde?",
    steps: [
      tell(
        "Hierdie sinne lyk eners, maar elkeen het sy eie werk. Vra wat dit doen.",
        "die hele taak → ontwerpopdrag",
        "iets om aan die produk na te gaan → spesifikasie",
        "'n grens aan tyd, geld of materiaal → beperking",
      ),
      tryOut("'Ontwerp 'n voëltafel vir die ouetehuis.' Wat doen hierdie sin?", [
        card(
          "dit gee die hele taak",
          true,
          "Ja. Jy weet wat, en vir wie dit is. Nog geen besonderhede nie.",
        ),
        card("dit gee een presiese mate", false, "Soek 'n getal. Daar is nie een nie."),
      ]),
      tryOut("'Dit moet 2 kg saad en water dra.' Wat kan jy met hierdie een doen?", [
        card(
          "dit met 'n skaal nagaan",
          true,
          "Ja. Aan die einde kan jy sê: dit werk, of dit werk nie.",
        ),
        card("net raai", false, "Sit 2 kg op die tafel. Wat sien jy?"),
      ]),
      tryOut("'Ons het net R50.' Wat doen hierdie een?", [
        card("dit stel 'n grens", true, "Ja. Dit gaan nie oor die tafel nie, maar oor wat jy het."),
        card(
          "dit sê vir wie dit is",
          false,
          "Hier word niemand genoem nie. Wat mag jy nie doen nie?",
        ),
      ]),
      tell(
        "Nou vra jy wat elke sin in jou vraag doen: hele taak, iets om na te gaan, of 'n grens?",
      ),
    ],
    another: [
      tell("'n Ander manier: jy bel 'n skrynwerker. Speel die oproep in jou gedagtes."),
      tryOut("Wat sê jy eerste?", [
        card("wat ek soek, en vir wie", true, "Ja. Daarsonder weet sy nie waar om te begin nie."),
        card("vat 3 cm-skroewe", false, "Skroewe vir wat? Sy weet nog niks van die tafel nie."),
      ]),
      tryOut("Sy vra: 'Hoe sal ons sien of dit goed is?' Watter antwoord help haar?", [
        card("dit mag nie omval nie", true, "Ja. Dit kan sy probeer."),
        card("dit moet baie mooi wees", false, "Wat is mooi? Gee haar iets om na te gaan."),
      ]),
      tell(
        "Nou sit jy die sinne van jou vraag in die oproep. Watter een kom eerste? Watter kan sy nagaan?",
      ),
    ],
  },
  {
    kind: "sub-fit-purpose",
    band,
    prompt:
      "Watter skoen is die beste vir stap op nat rotse: die netjiesste, die nuutste of die een met die beste greep?",
    steps: [
      tell(
        "Moenie vra waarvan jy hou nie. Vra wat dit moet doen.",
        "Wie gebruik dit, waar, en waarvoor?",
        "Wat kan daar verkeerd loop?",
      ),
      tryOut("Jy stap op nat rotse. Wat moet die skoen eerste doen?", [
        card("goeie greep op die rots hê", true, "Ja. Dit is waar dit kan verkeerd loop."),
        card("by my hemp pas", false, "Die rotse sien nie jou hemp nie. Wat kan daar gebeur?"),
      ]),
      tryOut("Hierdie skoen het goeie greep, maar dit weeg 4 kg. Is dit goed vir die staptog?", [
        card(
          "nee, dink aan die stap",
          true,
          "Ja. Een goeie punt is nie genoeg nie. Gaan almal na.",
        ),
        card("ja, dit het goeie greep", false, "Lig nou jou voet duisend keer. En dan?"),
      ]),
      tryOut("'n Maat sê: 'Dit is vervelig.' Help dit die maker?", [
        card("nee, gee 'n rede", true, "Ja. 'Dit gly op nat klip' help. Dit kan 'n mens regmaak."),
        card("ja, dit is genoeg", false, "Wat moet die maker verander? Niemand weet nie."),
      ]),
      tell("Nou lys jy wat die ding in jou vraag moet doen. Hou elke antwoord teen daardie lys."),
    ],
    another: [
      tell("'n Ander manier: stuur die ding 'n dag lank werk toe, en kyk wat daarmee gebeur."),
      tryOut("'n Papiersak moet inkopies in die reën huis toe dra. Wat sien jy?", [
        card(
          "die onderkant skeur",
          true,
          "Ja. Dit is goed vir brood, maar nie vir hierdie werk nie.",
        ),
        card("dit word sterker", false, "Wat doen water aan papier? Kyk na die onderkant."),
      ]),
      tryOut("Twee sakke wil die werk hê. Hoe kies jy regverdig?", [
        card(
          "gee albei dieselfde toets",
          true,
          "Ja. Dieselfde vrag, dieselfde reën, dieselfde pad.",
        ),
        card("vat die nuutste sak", false, "Dra 'n nuwe sak beter? Toets dit."),
      ]),
      tell(
        "Nou stuur jy die ding in jou vraag werk toe. Wat gaan daar goed, en wat loop verkeerd?",
      ),
    ],
  },
  {
    kind: "sub-drawing-job",
    band,
    prompt: "Jy wil 'n konynhok bou. Wat moet jou tekening wys?",
    steps: [
      tell(
        "Elke tekening het sy eie taak. Vra wie die tekening nodig het, en wanneer.",
        "jy, heel aan die begin: gou en rof",
        "iemand wat dit wil sien: met diepte",
        "iemand wat dit moet bou: plat, met elke mate",
      ),
      tryOut("Die skrynwerker moet die planke saag. Wat het sy op papier nodig?", [
        card("die presiese mates", true, "Ja. Daarmee kan sy begin."),
        card("gras en konyne", false, "Dit is mooi, maar waar moet sy saag?"),
      ]),
      tryOut("Jou maat wil sien hoe diep die hok is. Wat teken jy?", [
        card(
          "skuins lyne agtertoe",
          true,
          "Ja. Die voorkant bly plat, en die diepte loop skuins weg.",
        ),
        card("net die voorkant", false, "Van voor af kan niemand sien hoe diep dit is nie."),
      ]),
      tell(
        "Nou vra jy wie die tekening in jou vraag nodig het, en waarvoor. Wat moet daarop wees?",
      ),
    ],
    another: [
      tell("'n Ander manier: hou 'n klein boksie voor een oog."),
      tryOut("Jy sien net een kant daarvan. Hoe sou jy dit teken?", [
        card("plat, soos 'n venster", true, "Ja. Lank en hoog, maar geen diepte nie."),
        card("met skuins lyne", false, "Jy sien nog niks wat skuins is nie. Draai die boks."),
      ]),
      tryOut("Jy draai die boks 'n bietjie. Wat sien jy nou wat jy nie voorheen gesien het nie?", [
        card("hoe diep dit is", true, "Ja. Nou is daar 'n derde rigting in jou tekening."),
        card(
          "hoeveel cm dit is",
          false,
          "Niemand kan dit sien nie. Iemand moet meet en dit opskryf.",
        ),
      ]),
      tell("Nou hou jy die ding in jou vraag so. Een kant of diepte? Rof of gemeet?"),
    ],
  },
  {
    kind: "sub-structure",
    band,
    prompt: "'n Wasgoedrak, 'n tafeltennisbal en 'n baksteen: wat hou elkeen se vorm?",
    steps: [
      tell(
        "Vra hoe dit gebou is. Sny dit in jou gedagtes oop.",
        "aparte dele, aan mekaar vas → raam",
        "'n dun buitekant, hol binne → dop",
        "vol tot in die middel → solied",
      ),
      tryOut("'n Tafeltennisbal is dun, met net lug binne. Hoe is dit gebou?", [
        card("soos 'n dop", true, "Ja. Die dun buitekant doen al die werk."),
        card("soos 'n baksteen", false, "'n Baksteen is vol. Wat is binne-in hierdie bal?"),
      ]),
      tryOut("'n Wasgoedrak is stawe met lug tussenin. Is dit swak oor die gapings?", [
        card(
          "nee, die stawe dra dit",
          true,
          "Ja. Hulle is aan mekaar vas, dus hou hulle mekaar regop.",
        ),
        card("ja, dit moet vol wees", false, "Dit dra nat wasgoed. Wat doen daardie werk?"),
      ]),
      tell("Die natuur bou ook so.", "'n slak se huis · 'n geraamte · 'n rots"),
      tell(
        "Nou sny jy elke ding in jou vraag in jou gedagtes oop. Dele, 'n dun buitekant, of vol?",
      ),
    ],
    another: [
      tell("'n Ander manier: bou 'n huisie op drie maniere. Hoe voel elkeen?"),
      tryOut("Jy bind stokkies met tou aan mekaar vas. Wat het jy?", [
        card("iets waardeur jy kan sien", true, "Ja. Soos 'n geraamte, en lig om te dra."),
        card("'n swaar klont", false, "Daar is lug tussen die stokkies. Tel dit op."),
      ]),
      tryOut("Jy maak dit uit een groot klont klei, sonder 'n kamer binne. Wat het jy?", [
        card("iets swaar en vol", true, "Ja. Dit is sterk omdat daar so baie van is."),
        card("iets dun en hol", false, "Jy het nie 'n kamer gelos nie. Wat is binne?"),
      ]),
      tell(
        "Nou vra jy hoe jy die dinge in jou vraag sou namaak: stokkies, 'n dun vel of 'n klont?",
      ),
    ],
  },
  {
    kind: "sub-push-pipe",
    band,
    prompt: "Jy druk 'n toe bottel, eers met water in en dan met lug in. Wat voel jy?",
    steps: [
      tell(
        "Vra twee dinge oor 'n stoot deur 'n pyp.",
        "1  Wat is binne: lug (pneumaties) of vloeistof?",
        "2  Watter kant is wyer?",
      ),
      tryOut("Die bottel is styf toe. Wanneer kan jy dit meer indruk?", [
        card("met lug binne", true, "Ja. Lug kan saamgepers word. Water amper nie."),
        card("met water binne", false, "Probeer dit. Water los nie plek om te druk nie."),
      ]),
      tryOut("Jy gooi 'n smal glas water in 'n wye bak. Hoe hoog staan die water?", [
        card("laer as in die glas", true, "Ja. Dieselfde water, maar uitgesprei. Dit styg minder."),
        card("net so hoog", false, "Die bak is baie wyer. Waarheen gaan die water?"),
      ]),
      tell("Met vloeistof ruil jy: wat jy aan afstand verloor, wen jy aan krag. Nooit albei nie."),
      tell("Nou vra jy die twee dinge oor jou vraag. Wat gebeur langs die pad met die stoot?"),
    ],
    another: [
      tell("'n Ander manier: stoot 'n ry speelblokkies oor die tafel. Die laaste een moet beweeg."),
      tryOut("Die blokkies raak almal aan mekaar. Jy stoot die eerste. Wat doen die laaste?", [
        card(
          "dit beweeg dadelik",
          true,
          "Ja. Daar is geen gaping nie, dus gaan die stoot reguit deur.",
        ),
        card("dit wag 'n bietjie", false, "Daar is nêrens 'n gaping nie. Waarvoor sou dit wag?"),
      ]),
      tryOut("Jy sit 'n sagte spons tussen die blokkies. Wat doen die laaste een nou?", [
        card("beweeg later en minder", true, "Ja. Eers gee die spons mee."),
        card("beweeg verder", false, "'n Deel van jou stoot gaan in die spons in. Wat bly oor?"),
      ]),
      tryOut("Een emmer water gaan in 'n smal pyp en een in 'n wye pyp. Waar is dit die diepste?", [
        card(
          "in die smal pyp",
          true,
          "Ja. In die wye een styg dit minder, maar daar stoot dit teen meer.",
        ),
        card("in die wye pyp", false, "Daar het dit meer plek sywaarts. Hoe hoog is dit dus?"),
      ]),
      tell("Nou jou vraag: wat in die pyp gee mee soos 'n spons, en is 'n kant smal of wyd?"),
    ],
  },
  {
    kind: "sub-magnet-pick",
    band,
    prompt: "'n Magneet beweeg oor Ouma se naaldwerkkissie. Wat spring op, en wat bly lê?",
    steps: [
      tell(
        "'n Magneet trek nie elke metaal nie. Vra waarvan die ding gemaak is.",
        "yster in → die magneet trek dit",
        "geen yster in nie → die meeste metale bly net lê",
      ),
      tryOut("Die spelde spring op. Ouma se goue ring bly lê. Wat vertel dit jou?", [
        card(
          "daar is yster in die spelde",
          true,
          "Ja. Albei is metaal, maar net een het yster in.",
        ),
        card("die ring is te swaar", false, "Dit is lig. Waarvan is dit gemaak?"),
      ]),
      tryOut("Die spelde moet terugval in die kissie. Wat moet jy met die magneet kan doen?", [
        card("dit afskakel", true, "Ja. Dan is die trekkrag weg, en alles val."),
        card("dit sterker maak", false, "Dan hou dit die spelde nog beter vas."),
      ]),
      tell("Nou vra: waarvan is die ding in my vraag gemaak, en moet die magneet kan los?"),
    ],
    another: [
      tell(
        "'n Ander manier: wees self die magneet. Allerhande rommel gaan op 'n band by jou verby.",
      ),
      tryOut("'n Glasfles, 'n foeliebakkie en 'n verroeste bout gaan verby. Wat gryp jy?", [
        card("die verroeste bout", true, "Ja. Roes is 'n teken van yster."),
        card("die foeliebakkie", false, "Dit is metaal, maar sonder yster. Jy voel niks."),
      ]),
      tryOut("Jy hang met jou bout oor die regte drom. Hoe kom dit daarin?", [
        card("iemand skakel my af", true, "Ja. Daarom is so 'n magneet so nuttig."),
        card("ek trek harder", false, "Dan sit dit nog stywer vas. Wat moet ophou?"),
      ]),
      tell("Nou is jy die magneet in jou vraag. Wat voel jy, wat nie, en wie skakel jou af?"),
    ],
  },
  {
    kind: "sub-make-use",
    band,
    prompt:
      "Gogo maak gordyne, en mnr. Adams gaan stap met honde. Wie maak, wie koop, en wat kry jy?",
    steps: [
      tell(
        "Vra twee dinge.",
        "Wie maak of doen dit? Produseer beteken maak.",
        "Wie koop en gebruik dit? Verbruik beteken opgebruik.",
      ),
      tryOut("Gogo maak gordyne om te verkoop. Vandag koop sy gare. Watter een is sy vandag?", [
        card(
          "die een wat koop",
          true,
          "Ja. Gister het sy gemaak, vandag koop sy. 'n Mens kan albei wees.",
        ),
        card("die een wat verkoop", false, "Dit was gister. Wat doen sy nou in die winkel?"),
      ]),
      tryOut("Mnr. Adams gaan stap met jou hond. Wat kan jy daarna in jou sak sit?", [
        card("niks, dit was werk", true, "Ja. Jy het vir werk betaal. Jy dra niks huis toe nie."),
        card("die stappie", false, "Dit het gebeur, en toe is dit verby. Waarvoor het jy betaal?"),
      ]),
      tell("Nou vra jy oor jou vraag: wie maak of doen, wie gebruik? Kan dit in 'n sak?"),
    ],
    another: [
      tell(
        "'n Ander manier: teken twee pyle tussen twee mense.",
        "geld →",
        "← die ding of die werk",
      ),
      tryOut("Jy betaal 'n buurman om jou gras te sny. Wie kry die geld?", [
        card("die buurman", true, "Ja. Die geld gaan na die een wat die werk doen."),
        card(
          "die een met die grasperk",
          false,
          "Dit is jy, en jy betaal. Watter kant toe wys die pyl?",
        ),
      ]),
      tryOut("Kan die buurman vandag jou gras sny en daardie werk op 'n rak hou?", [
        card("nee, dit gebeur nou", true, "Ja. Jy kan 'n graaf bêre, maar nie die snyery nie."),
        card("ja, langs die graaf", false, "Die graaf is 'n ding. Hoe lyk die werk op 'n rak?"),
      ]),
      tell("Nou teken jy die twee pyle vir jou vraag. Wie staan by elke punt, en wat gaan saam?"),
    ],
  },
  {
    kind: "sub-barter",
    band,
    prompt: "Jy het eiers en jy soek 'n kombers. Daar is nêrens geld nie. Wat nou?",
    steps: [
      tell(
        "Sonder geld maak mense dinge self, of hulle ruil. Dan moet drie dinge uitwerk.",
        "Wil die ander een hê wat ek het?",
        "Hoeveel eiers vir een kombers?",
        "Hou my eiers tot dan?",
      ),
      tryOut("Die wewer wil nie eiers hê nie. Wat kan jy doen?", [
        card("soek iemand anders", true, "Ja. En dit kan lank vat."),
        card("gee haar 'n munt", false, "Daar is nie munte in hierdie storie nie. Wat het jy?"),
      ]),
      tryOut("Nou is daar geld. Wat kan dit doen wat 'n eier nie kan nie?", [
        card("'n jaar in 'n blik lê", true, "Ja. En elke winkel vat dit."),
        card("op die vloer breek", false, "Dit is wat die eier doen. Wat is beter van geld?"),
      ]),
      tell(
        "Geld het drie werke. Vra in elke storie watter een dit doen.",
        "jy betaal · jy bêre dit · jy sien wat duurder is",
      ),
      tell(
        "Nou kyk jy na jou vraag. Ruil mense of betaal hulle, en wat maak dit maklik of moeilik?",
      ),
    ],
    another: [
      tell(
        "'n Ander manier: speel met kaarte: seep, skoene, brood. Die eerste ronde het geen geld nie.",
      ),
      tryOut("Jy het 'seep' en soek 'brood'. Die een met 'brood' soek 'skoene'. Wat nou?", [
        card("ruil eers vir skoene", true, "Ja. Vir een wens moet jy twee keer ruil."),
        card("vat net die brood", false, "Sy wil iets daarvoor hê. Wat soek sy?"),
      ]),
      tryOut("In ronde twee het almal ook speelgeld. Wat gebeur?", [
        card("die spel gaan vinniger", true, "Ja. Almal vat dit, dus is een keer ruil genoeg."),
        card("niemand kan speel nie", false, "Jy het nou meer om aan te bied. Probeer weer."),
      ]),
      tell("Nou speel jy jou vraag. Is dit ronde een of ronde twee? Hoe kan jy sien?"),
    ],
  },
  {
    kind: "sub-in-out-make",
    band,
    prompt: "'n Springmieliestalletjie: wat gaan in, en wat kom uit?",
    steps: [
      tell(
        "Teken een pyl in en een pyl uit.",
        "in: mielies, 'n pot, iemand wat werk",
        "uit: wat hulle verkoop",
      ),
      tryOut("By watter pyl hoort die pot?", [
        card(
          "die pyl in",
          true,
          "Ja. Hulle gebruik dit om springmielies te maak. Hulle verkoop dit nie.",
        ),
        card("die pyl uit", false, "Gaan die kliënt met die pot huis toe?"),
      ]),
      tryOut(
        "Een sak mielies het 50 pakkies gegee. Nou brand minder, en dit gee 60. Wat is beter?",
        [
          card("meer uit, dieselfde in", true, "Ja. Hulle kry meer uit wat hulle gebruik."),
          card(
            "meer in, dieselfde uit",
            false,
            "Dit was albei kere een sak. Wat het wel verander?",
          ),
        ],
      ),
      tryOut("Die stalletjie koop 'n springmieliemasjien. Wat is waar?", [
        card(
          "dit het 'n goeie en 'n moeilike kant",
          true,
          "Ja. Vra wat makliker word, en wat moeiliker word.",
        ),
        card("dit het niks nodig nie", false, "Wat gaan in, en wie skakel dit aan?"),
      ]),
      tell("Nou teken jy die twee pyle vir jou vraag. Wat gaan in, wat kom uit, wat verander?"),
    ],
    another: [
      tell("'n Ander manier: staan by die hek van 'n truiwerkswinkel. Kyk wat in- en uitry."),
      tryOut("'n Lorrie vol wol ry in. Waarvoor is die wol?", [
        card("om iets daarvan te maak", true, "Ja. Dit word binne in die werkswinkel opgebruik."),
        card("dit is reg om te dra", false, "Kan jy 'n bol wol aantrek?"),
      ]),
      tryOut("Daar is 'n nuwe breimasjien. Wat kan jy dalk by die hek sien?", [
        card("meer truie gaan uit", true, "Ja. Tel wat voor en ná die tyd uitgaan."),
        card("geen wol gaan meer in nie", false, "'n Masjien kan nie sonder wol brei nie."),
      ]),
      tell("Nou staan jy by die hek in jou vraag. Wat ry in, wat ry uit, en hoeveel?"),
    ],
  },
  {
    kind: "sub-profit-left",
    band,
    prompt: "Lindi se blik is vol geld van haar suurlemoensap. Is dit alles hare om te hou?",
    steps: [
      tell(
        "Moenie net kyk wat inkom nie. Trek eers alles af wat dit gekos het.",
        "wat kliënte betaal het − al die koste = wat oorbly",
      ),
      see(
        ["kliënte het R120 betaal", "suurlemoene R40 · bekers R20 · taxi R10"],
        "Hoeveel bly vir Lindi oor?",
        [
          card("R50", true, "Ja. 120 − 40 − 20 − 10 = 50. Dit mag sy hou."),
          card("R120", false, "Sy moet nog vir die suurlemoene, die bekers en die taxi betaal."),
        ],
      ),
      tryOut("Môre wil sy hê daar moet meer oorbly. Wat help?", [
        card(
          "goeie suurlemoene wat minder kos",
          true,
          "Ja. Laer koste los meer oor, as mense nog koop.",
        ),
        card("'n prys van R1 'n beker", false, "'n Beker kos haar meer as dit. Wat bly dan oor?"),
      ]),
      tell("Nog iets: 'n vol beker op die tafel bring niks in nie. 'n Kliënt wel."),
      tell("Nou soek jy in jou vraag wat inkom en wat betaal moet word. Wat bly oor, en wanneer?"),
    ],
    another: [
      tell(
        "'n Ander manier: vat twee flesse. Een is vir wat kliënte betaal, een vir al die rekeninge.",
      ),
      tryOut("Jy betaal elke rekening uit die eerste fles. Daar is nog munte in. Wie s'n is dit?", [
        card("myne, ek het dit verdien", true, "Ja. Die koste is gedek, en dit bly oor."),
        card("die suurlemoenboer s'n", false, "Daardie rekening is reeds betaal. Almal is betaal."),
      ]),
      tryOut(
        "Volgende week is die eerste fles leeg, en een rekening lê nog daar. Wat het gebeur?",
        [
          card("dit het meer gekos as ingebring", true, "Ja. Daar het meer uitgegaan as ingekom."),
          card(
            "daar was te veel geld",
            false,
            "Die fles is leeg. Wat was meer: rekeninge of munte?",
          ),
        ],
      ),
      tell("Nou vul jy die twee flesse vir jou vraag. Wat hoort in watter een, en wat is meer?"),
    ],
  },
];
