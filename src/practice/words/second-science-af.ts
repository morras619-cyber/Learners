/**
 * DRAFT second ways of explaining Natural Sciences ideas, Afrikaans, January 2027 (see lessons-second-en.ts).
 * A teacher must confirm each one (open question 607).
 */
import { card, inOrder, tell, tryOut, type Card, type WordStep } from "./lesson";

const see = (show: string[], say: string, cards: Card[]): WordStep => ({
  ...tryOut(say, cards),
  show,
});

export const SECOND_SCIENCE_AF: Record<string, WordStep[]> = {
  "'n Tol en 'n atleet op 'n baan gaan albei in die rondte. Is dit dieselfde?": [
    tell(
      "Nog 'n manier: wees self die Aarde. Sit 'n stoel in die middel van die kamer.",
      "die stoel → die Son",
      "jy → die Aarde",
    ),
    tryOut(
      "Staan op een plek en draai een keer stadig om. Jy sien die stoel verbykom. Wat is dit?",
      [
        card("een verjaardag", false, "Jy is nog nie om die stoel nie. Jy staan op een plek."),
        card(
          "van een oggend tot die volgende",
          true,
          "Ja. Die Son kom te voorskyn, gaan weg en kom weer terug.",
        ),
      ],
    ),
    tryOut("Loop om die stoel en draai stadig. Hou op as jy duiselig word. Wat is eerste klaar?", [
      card("een draai", true, "Ja. Jy draai baie keer voordat jy terug is waar jy begin het."),
      card(
        "die hele stap",
        false,
        "Dit is die lang een. Hoeveel keer het jy langs die pad gedraai?",
      ),
    ]),
    tell(
      "Jy word gou duiselig. Die Aarde draai honderde kere op een so 'n stap.",
      "'n draai op een plek → van een oggend tot die volgende",
      "die stap om die stoel → een verjaardag",
    ),
    tell("Nou jy. Watter een is dit: die draai op een plek, of die lang stap?"),
  ],
  "Om twaalfuur die middag bereik die see die hawetrappe. Wanneer sal hulle droog wees?": [
    tell(
      "Nog 'n manier: dink aan die see as 'n jas om die Aarde. Die Maan trek dit eiervormig.",
      "die punt naby die Maan: hoog",
      "die verste punt, waar die trekkrag die swakste is: ook hoog",
      "die kante van die eier: laag",
    ),
    tryOut(
      "Die Aarde draai binne-in die eier. Jou strand is naby die Maan. En 'n kwartdraai later?",
      [
        card("Dit is by die verste punt.", false, "Dit is 'n halwe draai, dus omtrent twaalf uur."),
        card("Dit is by 'n kant, en laag.", true, "Ja. 'n Kwartdraai duur omtrent ses uur."),
      ],
    ),
    tell(
      "Die regte eier is amper rond. By Nuwemaan en Volmaan maak die Son dit langer.",
      "'n langer eier: hoër punte, laer kante",
    ),
    tell("Nou jy. Waar op die eier is die strand? Wat trek aan die eier?"),
  ],
  "Jy klap jou hande en hou dan op. Waarheen het die energie gegaan?": [
    tryOut("Nog 'n manier: skink 'n glas water in twee koppies. Die glas is leeg. En die water?", [
      card("Dit is weg.", false, "Kyk langs die glas. Alles is in die koppies."),
      card(
        "Dit is nou in die koppies.",
        true,
        "Ja. Die glas is dit kwyt, maar die koppies het dit.",
      ),
    ]),
    tryOut("Sit nou een koppie in die vrieskas. Wat is nou anders?", [
      card("Net die vorm.", true, "Ja. Dit is nou ys, maar niks het weggeraak of bygekom nie."),
      card("Daar is minder.", false, "Geen druppel het weggeraak nie. Dit lyk net anders."),
    ]),
    tell(
      "Jy kan energie nie sien of skink nie. Maar dit gaan ook oor, en verander ook van vorm.",
      "van die glas na die koppies → na iets anders",
      "van water na ys → na 'n ander vorm",
    ),
    tell("Nou jy. Watter ding is die glas hier? Watter dinge is die koppies?"),
  ],
  "'n Haardroër droog jou hare en zoem. Is al sy energie nuttig?": [
    tryOut("Nog 'n manier: jy het R50 vir 'n boek. Die taxi kos R20. Hoeveel mag die boek kos?", [
      card("R50", false, "Die taxi kry 'n deel daarvan. Daarsonder kom jy nie by die winkel nie."),
      card("hoogstens R30", true, "Ja. Wat jy wil koop, kry nooit al die geld nie."),
      card("R70", false, "Niemand het langs die pad vir jou meer geld gegee nie."),
    ]),
    tell(
      "'n Masjien is soos daardie dag by die winkel.",
      "die R50 → al die energie wat ingaan",
      "die boek → waarvoor ons die masjien wil hê",
      "die taxi → die energie wat ons 'vermors' noem",
    ),
    tryOut("Is die taxigeld nou vir altyd weg?", [
      card(
        "Nee, die bestuurder het dit.",
        true,
        "Ja. Vermorste energie is ook nog êrens. Dit het net ontsnap.",
      ),
      card("Ja, dit is weg.", false, "Jy het dit nie meer nie. Maar wie het dit nou?"),
    ]),
    tell("Nou jy. Wat is die boek hier, en wat is die taxi?"),
  ],
  "'n Haardroër zoem en blaas warm lug. Wat gaan in, en wat wil jy daaruit kry?": [
    tryOut("Nog 'n manier: dink aan 'n sapmasjien. Jy gooi 'n muntstuk in. Wat wil jy uitkry?", [
      card("die sap", true, "Ja. Jy het die muntstuk gegee om die sap te kry."),
      card("die muntstuk", false, "Dit het jy ingegooi. Jy wil iets anders daarvoor hê."),
      card("die gezoem", false, "Dit zoem dalk, maar niemand gee 'n muntstuk daarvoor nie."),
    ]),
    tryOut("'n Windpomp pomp water vir die koeie. Wat is sy 'muntstuk'?", [
      card("die water", false, "Dit is die sap: dit is wat die boer wil hê."),
      card("die wind wat waai", true, "Ja. Geen wind, geen water nie. Dit moet eers ingaan."),
    ]),
    tell(
      "'n Muntstuk word nooit sap nie. Maar die energie wat ingaan, verander wel in die energie wat uitkom.",
      "muntstuk → wat ingaan",
      "sap → wat ons wil uitkry",
    ),
    tell("Nou jy. Wat is die muntstuk hier, en wat is die sap?"),
  ],
  "Hoekom hou ys sy vorm, maar loop water oor die hele tafel?": [
    tryOut(
      "Nog 'n manier: een toe plastiekbottel is vol lug, een is vol water. Watter een kan jy indruk?",
      [
        card(
          "die een met water",
          false,
          "Sy deeltjies is reeds naby mekaar. Hulle kan nie nader kom nie.",
        ),
        card("die een met lug", true, "Ja. Daar is leë ruimte tussen sy deeltjies."),
      ],
    ),
    tryOut("'n Klip kan jy ook nie indruk nie. Maar water vloei, en 'n klip nie. Hoekom?", [
      card(
        "Sy deeltjies hou hul plekke.",
        true,
        "Ja. Hulle bewe (vibreer), maar ruil nooit plekke nie.",
      ),
      card(
        "'n Klip het nie deeltjies nie.",
        false,
        "Alles hier bestaan uit deeltjies, klippe ook.",
      ),
    ]),
    tell(
      "Twee toetse vertel jou dus van die deeltjies.",
      "Jy kan dit indruk: baie leë ruimte, deeltjies vlieg rond",
      "Dit vloei, maar druk nie in nie: naby, hulle ruil plekke",
      "Nie een van die twee nie: naby, elkeen op sy eie plek",
    ),
    tell(
      "Pasop vir hierdie twee.",
      "'n spons: die lug in sy gaatjies word uitgedruk",
      "sand: elke korrel hou sy eie vorm",
    ),
    tell("Nou jy. Kan jy dit indruk? Vloei dit? Wat doen sy deeltjies dan?"),
  ],
  "Hoe sou jy die teeblare uit die tee haal?": [
    tryOut(
      "Nog 'n manier: 'n vergiettes keer noedels. Jy gooi soutwater daarin. Wat doen die sout?",
      [
        card(
          "Dit bly agter.",
          false,
          "Die sout is opgelos. Gaatjies kan sulke klein deeltjies nie keer nie.",
        ),
        card("Dit loop ook deur.", true, "Ja. Dieselfde ding werk dus nie vir elke mengsel nie."),
      ],
    ),
    tryOut("Los die soutwater in 'n bak in die son. Wat sal net die water doen?", [
      card(
        "Dit gaan die lug in.",
        true,
        "Ja, en die sout kan nie. Dit is die verskil wat ons soek.",
      ),
      card("Dit sak af.", false, "Sout en water bly gemeng. Dink aan 'n plas op 'n warm dag."),
    ]),
    tell(
      "Toets die dele in jou kop.",
      "Gaan dit deur gaatjies? Dryf dit? Droog dit op?",
      "Spring dit na 'n magneet? Kan ek dit sien en uithaal?",
    ),
    tell("Nou jy. Wat sal een deel doen wat die ander deel nie sal doen nie?"),
  ],
  "Swael is 'n geel vaste stof. Is dit 'n metaal?": [
    tell(
      "Nog 'n manier: stap langs een ry van die Periodieke Tabel, van links na regs.",
      "silwer, tin: blink, en jy kan dit buig",
      "antimoon: blink, maar bros",
      "jodium: donker, verkrummel; dan xenon: 'n gas",
    ),
    tryOut("Wat gebeur met die leidrade vir metale op jou staptog?", [
      card("Hulle word al hoe minder.", true, "Ja. Daarom is die plek in die ry ook 'n leidraad."),
      card("Hulle bly dieselfde.", false, "Silwer buig. Sal 'n gas buig?"),
    ]),
    tryOut("Antimoon blink soos tin en breek soos jodium. Wat is dit dus?", [
      card(
        "half tin, half jodium",
        false,
        "Daar is geen tin daarin nie. Dit is 'n element op sy eie.",
      ),
      card("iets tussenin", true, "Ja. Kyk ook waar dit in die ry staan."),
    ]),
    tell("Nou jy. Waar in die ry sou dit staan? Soos watter bure lyk dit?"),
  ],
  "Is 'n mopshond en 'n skaaphond dieselfde spesie?": [
    tell(
      "Nog 'n manier: volg twee families.",
      "'n perd en 'n donkie → 'n muil → amper nooit vullens nie",
      "'n groot perd en 'n klein ponie → 'n vul → weer vullens",
    ),
    tryOut("'n Perd en 'n donkie lyk baie eenders. Wat sê hul muil vir jou?", [
      card(
        "Hulle is twee spesies.",
        true,
        "Ja. Hulle kan 'n muil kry, maar daar hou die familie op.",
      ),
      card("Hulle is een spesie.", false, "Dan sou die muil ook kleintjies kon kry, en so aan."),
    ]),
    tryOut("Die groot perd en die klein ponie lyk baie verskillend. En hulle?", [
      card("twee spesies", false, "Kyk weer na die familie. Hou dit êrens op?"),
      card("een spesie", true, "Ja. Die familie gaan aan en aan. Grootte maak nie saak nie."),
    ]),
    tell("Nou jy. Sou die familie aangaan, ophou, of nooit begin nie?"),
  ],
  "Is 'n vlermuis 'n voël of 'n soogdier?": [
    see(
      ["Boks A, woon in water: eend, padda, krap", "Boks B, het vere: eend, duif, volstruis"],
      "Nog 'n manier: daar is 'n nuwe dier in elke boks. Jy sien hulle nie. Watter boks vertel jou meer?",
      [
        card("Boks A", false, "Jy weet waar dit woon. Maar het dit pote, skubbe of 'n dop?"),
        card("Boks B", true, "Ja. Ek kan raai: 'n snawel, twee pote, en dit lê eiers."),
      ],
    ),
    tell(
      "In 'n goeie boks kan jy meer raai. Daarom gebruik wetenskaplikes nie sommer enige boks nie.",
    ),
    tryOut(
      "'n Otter swem by die visse. Dit het pels, en melk vir sy kleintjies. Wie is in sy boks?",
      [
        card("die koei en die muis", true, "Ja. Hulle het ook hare en gee ook melk."),
        card("die visse", false, "Hulle deel die rivier. Maar het 'n vis pels, of melk?"),
      ],
    ),
    tell("Nou jy. Maak 'n goeie boks. Wie pas daarin, en wat sal hulle almal hê?"),
  ],
  "Hoe kom 'n pampoenblom se stuifmeel by 'n ander blom?": [
    tell(
      "Nog 'n manier: jy wil vir 'n maat 'n briefie stuur, maar jy kan nie loop nie. Twee planne:",
      "Gooi briefies in die wind.",
      "Laat iemand een saamneem.",
    ),
    tryOut("Jy gooi hulle in die wind. Hoeveel briefies het jy nodig?", [
      card("net een", false, "Dit kan enige plek val. Sal dit by jou maat se deur val?"),
      card("'n groot hoop", true, "Ja. Amper almal val op die verkeerde plek."),
    ]),
    tryOut("Iemand moet een saamneem. Wat help?", [
      card(
        "'n helder bordjie en iets om te eet",
        true,
        "Ja. Hulle moet jou sien, en 'n rede hê om te kom.",
      ),
      card(
        "'n groot hoop briefies",
        false,
        "Hulle het net een nodig. Hoekom sou hulle by jou stop?",
      ),
    ]),
    tell(
      "'n Blom beplan niks nie. Maar dit is vir een van hierdie maniere gebou.",
      "die briefie → die stuifmeel (op die wind, of soms op water)",
      "die bordjie en die kos → blomblare, geur, nektar",
    ),
    tell("Nou jy. Pas hierdie blom by die eerste plan, of by 'n besoeker? Watter besoeker?"),
  ],
  "Hoe kom daar ertjies in die peul van 'n ertjieplant?": [
    tryOut(
      "Nog 'n manier: Ouma het 'n halwe foto. Die ander helfte kom met die pos. Is die foto nou heel?",
      [
        card(
          "Ja, dit het aangekom.",
          false,
          "Dit is nog in die koevert. Wat moet Ouma daarmee doen?",
        ),
        card("Nog nie.", true, "Ja. Dit het aangekom, maar die helftes is nog nie aanmekaar nie."),
      ],
    ),
    tell(
      "'n Blom het ook twee helftes nodig: 'n manlike sel en 'n eiersel.",
      "die koevert kom aan → [bestuiwing]",
      "die helftes word een → [bevrugting]",
      "die foto is heel → nou kan 'n ertjie groei",
    ),
    tryOut("Die pos bring per ongeluk die helfte van 'n vreemde se foto. En nou?", [
      card("Dit pas nie.", true, "Ja. Die stuifmeel moet dus van dieselfde soort plant kom."),
      card("Enige helfte is reg.", false, "'n Halwe huis en 'n halwe gesig maak nie 'n foto nie."),
    ]),
    tell("Nou jy. Gaan dit oor die koevert wat aankom, of oor die helftes wat een word?"),
  ],
  "'n Jakkals eet 'n haas. Waar het die jakkals se energie begin?": [
    inOrder(
      "Nog 'n manier: dink die Son weg. Wie se kos raak eerste op, en wie s'n laaste? Tik in volgorde.",
      [
        card(
          "die gras",
          true,
          "Ja. Sonder lig kan dit nie voedsel maak nie, ook nie vir homself nie.",
        ),
        card(
          "die haas",
          true,
          "Gou is daar nie meer vars gras om te eet nie.",
          "Dit kan nog knabbel aan wat oor is. Wie hou dadelik op om voedsel te maak?",
        ),
        card(
          "die jakkals",
          true,
          "Hy is laaste. As die hase weg is, is sy kos ook weg.",
          "Hy kan nog 'n haas vang. Wat eet daardie haas?",
        ),
      ],
    ),
    tell(
      "Die jakkals het nooit lig geëet nie. Tog word hy honger. Sy energie het dus ook so gekom.",
      "lig → gras → haas → jakkals",
    ),
    tell("Nou jy. Dink die Son weg. Wie voel dit eerste, en wie voel dit later?"),
  ],
  "Party boere kweek slaai in water, sonder enige grond. Hoe kan dit groei?": [
    tryOut(
      "Nog 'n manier: 'n boer ry 100 vragte pampoene van een land af. Wat gebeur met die grond?",
      [
        card("Daar is 'n groot gat.", false, "Kyk na 'n land ná die oes. Is daar 'n gat?"),
        card("Dit is nog daar.", true, "Ja. Net 'n klein bietjie is weg."),
      ],
    ),
    tryOut("Waaruit is die meeste van die pampoene dan gemaak?", [
      card("water en lug", true, "Ja. Die blare bou voedsel daaruit, en lig gee die energie."),
      card("grond", false, "Dan sou daar 'n groot gat in die land wees."),
    ]),
    tell(
      "En daardie bietjie? Dit is minerale, soos 'n knypie sout in die kos.",
      "'n knypie is nodig, maar dit is nie die ete nie",
    ),
    tell("Nou jy. Gaan dit oor die ete, of oor die knypie? Waar word die ete gemaak?"),
  ],
  "'n Opwenspeelding loop self. Lewe dit dus?": [
    tryOut(
      "Nog 'n manier: 'n speelgoedhond en 'n jong boom staan 'n jaar lank buite. Watter een het gegroei?",
      [
        card(
          "die speelgoedhond",
          false,
          "Dit het net vuil geword. Niks daarin kan dit groter maak nie.",
        ),
        card(
          "die jong boom",
          true,
          "Ja. Dit het water en lug ingeneem, voedsel gemaak en gegroei.",
        ),
      ],
    ),
    tryOut("Sy takke leun nou na die sonkant toe. Wie het dit gedoen?", [
      card("die boom self", true, "Ja. Dit het die lig gevoel en stadig daarheen gegroei."),
      card(
        "niemand, bome beweeg nie",
        false,
        "Hulle beweeg wel, maar so stadig dat jy dit nie sien nie.",
      ),
    ]),
    tell(
      "Wag nog 'n paar jaar.",
      "die boom: sade, en klein nuwe boompies",
      "die speelgoedhond: nooit 'n hondjie nie",
    ),
    tell("Nou jy. Dink 'n paar jaar vorentoe. Sal dit voedsel kry, groei en kleintjies kry?"),
  ],
  "Jy wen 'n speelgoedmuis op en sit hom neer. Hoekom hardloop hy sonder 'n battery?": [
    tryOut(
      "Nog 'n manier: druk 'n wasgoedpennetjie oop en hou dit so. Niks beweeg nie. Wat voel jy?",
      [
        card("Dit druk terug.", true, "Ja. Wat jy ingesit het, wag daar in die veer."),
        card("niks nie", false, "Hou dit 'n bietjie langer. Wat maak jou vingers moeg?"),
      ],
    ),
    tryOut("Hou jou ander hand weg en laat los. Klap! Waar kom die energie daarvoor vandaan?", [
      card(
        "Dit kom van nêrens af nie.",
        false,
        "Energie kom nooit uit niks nie. Wie het die pennetjie oopgedruk?",
      ),
      card("van my eie vingers", true, "Ja. Jy het dit ingesit, en die veer het dit teruggegee."),
    ]),
    tell(
      "Hoe meer jy insit, hoe meer kry jy terug.",
      "'n bietjie oop → 'n sagte klap",
      "wyd oop → 'n harde klap",
    ),
    tell("Nou jy. Waar is die veer of rek? Wie het energie ingesit, en is dit al gelos?"),
  ],
  "Hou 'n liniaal op die tafelrand vas, buig die punt af en los dit. Hoekom zoem dit?": [
    tryOut("Nog 'n manier: sit jou vingers op jou keel en neurie. Wat voel jy?", [
      card(
        "niks nie",
        false,
        "Laat rus jou vingers liggies daar en neurie 'n diep noot. Voel jy dit nou?",
      ),
      card("Dit bewe.", true, "Ja. En as jy stilbly, is die bewing ook weg."),
    ]),
    tryOut(
      "Maats staan hand aan hand. Elkeen druk die volgende een se hand. Wat kom heel agter uit?",
      [
        card(
          "die druk van die hand",
          true,
          "Ja. Niemand het geloop nie. Elkeen het net die volgende een gedruk.",
        ),
        card("die eerste maat", false, "Hy het gebly waar hy was. Net die druk het verder gegaan."),
      ],
    ),
    tell(
      "Klank gaan ook so van stukkie tot stukkie. Maar dit bly nie in een ry nie.",
      "die eerste druk → wat bewe (vibreer)",
      "die maats → wat tussenin is",
    ),
    tell("Nou jy. Wat bewe eerste? Wat gee dit aan?"),
  ],
  "Hoe het sonlig in 'n stuk steenkool gekom?": [
    tryOut(
      "Nog 'n manier: 'n sonkraglampie skyn middernag in die tuin. Waar kom daardie energie vandaan?",
      [
        card("uit die naglug", false, "Los dit die hele dag in 'n donker kas. Sal dit skyn?"),
        card("van die vorige dag", true, "Ja. Toe het dit sonlig gevang en in 'n battery gehou."),
      ],
    ),
    tell(
      "Steenkool is 'n bietjie soos 'n baie, baie ou battery.",
      "groen blare vang sonlig → dit word gevul",
      "onder die grond begrawe → dit word gehou",
      "in 'n vuur gebrand → die energie kom uit, net een keer",
    ),
    tryOut(
      "Wat doen modder bo-op? Tien swaar komberse lê op 'n hoop. Watter een is die platste gedruk?",
      [
        card(
          "die een heel onder",
          true,
          "Ja. Dit dra al die ander. Blare onder modder is 'n bietjie so.",
        ),
        card("die een heel bo", false, "Niks lê daarop nie. Watter een dra al die ander?"),
      ],
    ),
    tell("Nou jy. Gaan dit oor die volmaak, die saampers, of die energie wat uitkom?"),
  ],
  "'n Kat loop oor nat sement en verloor 'n nael daarin. Wat laat hy agter?": [
    tryOut("Nog 'n manier: 'n akkedis kom sy goed haal. Wat pas weer aan hom?", [
      card(
        "die gat wat hy gegrawe het",
        false,
        "Hy het die gat gemaak. Dit het nooit aan hom gegroei nie.",
      ),
      card("sy stertbeentjie", true, "Ja. Daardie beentjie was eens 'n deel van die akkedis."),
      card(
        "sy pootmerke in die sand",
        false,
        "Hy het dit gemaak toe hy loop. Dit was nooit deel van hom nie.",
      ),
    ]),
    tell(
      "Daardie toets gee jou die naam.",
      "Dit pas weer aan: dit kom van die [liggaam].",
      "Dit was nooit deel daarvan nie: dit is 'n [spoor].",
    ),
    tryOut("Duisende jare gaan verby. Wat is heel waarskynlik nog daar?", [
      card("die akkedis se tande", true, "Ja. Hulle is hard, dus vrot hulle nie so maklik nie."),
      card("die akkedis se tong", false, "Dit is sag. Dit word gou geëet, of dit vrot."),
    ]),
    tell("Nou jy. Die dier of plant kom terug. Sou hierdie ding weer aan hom pas?"),
  ],
  "'n Swaai word hoog vasgehou en dan gelos. Wat gebeur met sy energie?": [
    tryOut(
      "Nog 'n manier: 'n glyrit kos vier blokkies energie. Thabo sit nog stil daar bo. Hoeveel het hy?",
      [
        card("niks, hy beweeg nie", false, "Hoe kan hy later vinnig gaan? Hy moet hulle al hê."),
        card("al vier", true, "Ja. Almal is daar bo in hom gestoor: potensiële energie."),
      ],
    ),
    see(
      ["bo: 4 potensieel, 0 kineties", "halfpad: 2 potensieel, 2 kineties"],
      "Nou gly hy. Wat gebeur met die blokkies?",
      [
        card(
          "Hulle verander een vir een.",
          true,
          "Ja. Gestoorde blokkies word kineties terwyl hy vinniger gaan.",
        ),
        card("Hy kry nuwes by.", false, "Tel hulle halfpad. Daar is nog steeds vier."),
      ],
    ),
    tell("Op 'n regte glyplank word 'n paar blokkies ook hitte en klank. Hulle verdwyn nie."),
    tell(
      "Nou jy. Stop die film op daardie oomblik. Beweeg dit vinnig, of is die blokkies gestoor?",
    ),
  ],
  "Kan ons al die wind opgebruik? En al die steenkool?": [
    tryOut(
      "Nog 'n manier: jy drink uit 'n stroompie en uit 'n bottel. Watter een is môre weer net so vol?",
      [
        card("die stroompie", true, "Ja. Nuwe water kom af, of jy nou gedrink het of nie."),
        card("die bottel", false, "Niemand maak dit vol nie. Wat jy gedrink het, is weg."),
      ],
    ),
    tryOut("Dink nou aan 'n bottel so groot soos 'n huis. Is dit nou 'n stroompie?", [
      card(
        "Ja, dit raak nooit leeg nie.",
        false,
        "Niks kom in nie. Elke sluk maak dit steeds leër.",
      ),
      card(
        "Nee, dit hou net langer.",
        true,
        "Ja. 'Baie' is nie dieselfde as 'dit hou aan om te kom' nie.",
      ),
    ]),
    tell(
      "Die natuur drup wel bietjies in die groot bottel. Maar een druppel neem langer as wat die mens al bestaan.",
      "'n stroompie: [hernubaar]",
      "'n bottel: [nie-hernubaar]",
    ),
    tell("Nou jy. Is dit 'n stroompie, of 'n groot bottel?"),
  ],
  "'n Fietslamp skyn net terwyl jy trap. Hoekom gaan dit dood as jy ophou?": [
    tryOut(
      "Nog 'n manier: 'n bakkery het goeie oonde, maar die meel is op. Hoeveel brood kan hy bak?",
      [
        card(
          "net soveel soos altyd",
          false,
          "Waarvan sou die brood gemaak word? 'n Oond is nie genoeg nie.",
        ),
        card("niks", true, "Ja. 'n Bakker maak brood van meel. Hy kan nie met niks bak nie."),
      ],
    ),
    tryOut("Die bakker langsaan het nie koringmeel nie. Sy het mieliemeel. Kan sy brood bak?", [
      card(
        "Ja, mieliebrood.",
        true,
        "Ja. Sy het iets nodig om mee te bak, maar nie altyd dieselfde nie.",
      ),
      card("Nee, net koring werk.", false, "Het jy al mieliebrood geëet? Dit is ook brood."),
    ]),
    tell(
      "Jy kan energie nie soos meel vashou nie. Maar dit moet ook iewers vandaan kom.",
      "die bakkery → die kragstasie",
      "die brood → die elektrisiteit",
    ),
    tell("Nou jy. Wat is die meel hier? Kan dit met 'n ander soort 'meel' ook werk?"),
  ],
  "Jy kyk uit 'n ruimtetuig na ons planeet. Wat sien jy?": [
    tryOut(
      "Nog 'n manier: staan op die strand. 'n Skip vaar ver weg. Watter deel verdwyn eerste?",
      [
        card(
          "die onderste deel",
          true,
          "Ja. Die see buig, en die buiging steek die onderste deel eerste weg.",
        ),
        card("alles tegelyk", false, "Kyk na die boonste deel. Jy sien dit nog as die res weg is."),
      ],
    ),
    tryOut("Sny die buitekant van 'n aardbol in tien ewe groot stukke. Hoeveel is blou?", [
      card("omtrent drie", false, "So baie is bruin en groen. Tel die ander."),
      card("omtrent sewe", true, "Ja. Jy kan daaroor vaar sonder om ooit 'n veld te sien."),
    ]),
    tell(
      "Maak nou twee reise.",
      "Af: onder die grond en die see kom jy by iets hards.",
      "Op: gou kan jy nie meer asemhaal nie.",
    ),
    tell("Nou jy. Wat help: die skip, die tien stukke, die reis af of die reis op?"),
  ],
  "Waar of onwaar? Alle voëls kan vlieg.": [
    tryOut("Nog 'n manier: sê wanneer die sin onwaar sou wees. Wat is genoeg daarvoor?", [
      card("Geen voël kan vlieg nie.", false, "Dit is te veel. Jy het hulle nie almal nodig nie."),
      card(
        "Een soort voël kan nie vlieg nie.",
        true,
        "Ja. Net een soort, en 'alle' is nie meer waar nie.",
      ),
    ]),
    tryOut("Gaan soek dan daardie een. Watter een is dit?", [
      card("'n pikkewyn", true, "Ja. Dit is 'n voël, maar sy vlerke is om mee te swem."),
      card("'n duif wat sit", false, "Dit kan vlieg, maar dit rus. Soek een wat nooit kan nie."),
    ]),
    tell(
      "Nou jy. Sê eers wat dit onwaar sou maak. Soek dan daarna. Kry jy niks? Dan kan dit waar wees.",
    ),
  ],
  "Waar of onwaar? Alle insekte het ses pote.": [
    tell(
      "Nog 'n manier: party dinge is net gewoonlik so. Ander dinge hoort by wat iets is.",
      "gewoonlik: honde het sterte",
      "wat dit is: 'n driehoek het drie sye",
    ),
    tryOut("Hoekom sal jy nooit 'n soort insek met agt pote kry nie?", [
      card(
        "Niemand het goed gesoek nie.",
        false,
        "Mense het al na baie gekyk. Daar is 'n beter rede.",
      ),
      card(
        "Ses pote hoort by die naam.",
        true,
        "Ja. Met agt pote sou ons dit nie 'n insek noem nie.",
      ),
    ]),
    tell(
      "Nou jy. Moet dit so wees, of is dit net gewoonlik so? Nie seker nie? Soek een wat anders is.",
    ),
  ],
  "'n Winkel maak om 08:00 oop en om 17:00 toe. Hoe is 'n dag soos 'n winkel?": [
    tell(
      "Nog 'n manier: 'n lamp is die Son en 'n bal is die Aarde. Plak 'n kol op die bal.",
      "die kol: tussen die middel en die bokant",
    ),
    tryOut("Die bokant leun na die lamp toe. Draai die bal een keer. Waar is die kol die meeste?", [
      card("in die lig", true, "Ja. Die kleiner deel van die draai is in die donker."),
      card("in die donker", false, "Draai dit stadig. Wanneer skyn die lamp op die kol?"),
    ]),
    tryOut("Laat die bokant nou van die lamp af wegleun. Draai weer een keer. Wat verander?", [
      card("die bal draai vinniger", false, "Jy draai dit net soos voorheen. Kyk na die kol."),
      card(
        "meer van die draai is donker",
        true,
        "Ja. Die bal draai net so vinnig. Net die kant waarheen dit leun, is anders.",
      ),
    ]),
    tell("Nou jy. Ons helfte leun ook. Wanneer leun dit na die Son toe, en wanneer weg?"),
  ],
};
