/**
 * Strategy lessons for Geography, History and Life Skills, Grades 4 to 7 (DRAFT, 2 January 2027),
 * in Afrikaans. Each has a second way that thinks in another picture. The questions are in
 * kinds-society.ts. Not read by a teacher yet.
 */
import { card, tell, tryOut, type WordLesson } from "./lesson";

export const SOC_LESSONS_AF: WordLesson[] = [
  {
    kind: "soc-front-doors",
    band: "4-7",
    prompt: "Een plek het 3 voordeure, 'n ander het 3 000. Wat is anders daar?",
    steps: [
      tell(
        "Tel die voordeure. Hoe meer mense, hoe meer het hulle nodig.",
        "baie min deure → oral oop grond",
        "'n klompie deure → mense deel een winkel",
        "duisende deure → hoë geboue, busse, toeters",
      ),
      tryOut("Twintig gesinne woon naby mekaar. Wat deel hulle waarskynlik?", [
        card("'n kliniek of 'n winkel", true, "Ja. So min mense het nie meer as dit nodig nie."),
        card("tien banke", false, "Wie sal in tien banke staan? Tel weer die gesinne."),
      ]),
      tryOut("Al hoe meer mense kom woon daar. Wat raak minder?", [
        card("verkeer", false, "Meer mense bring ook meer motors en taxi's."),
        card("oop grond", true, "Ja. Nou staan daar huise, winkels en paaie."),
      ]),
      tell("Nou jou vraag. Dink aan die voordeure in elke plek, van die minste tot die meeste."),
    ],
    another: [
      tell(
        "Nog 'n manier: staan stil in die plek en luister.",
        "net koeie en wind → amper geen mense nie",
        "kinders, een winkeldeur → 'n klompie mense",
        "toeters en sirenes → baie, baie mense",
      ),
      tryOut("Jy hoor die hele dag een trekker, en geen bure nie. Hoeveel mense woon daar?", [
        card("een of twee gesinne", true, "Ja. Daar is baie grond en min mense."),
        card("duisende", false, "Duisende mense maak meer geraas as een trekker."),
      ]),
      tell("Nou luister jy in elke plek van jou vraag. Wat hoor jy daar?"),
    ],
  },
  {
    kind: "soc-work-needs",
    band: "4-7",
    prompt: "'n Byeboer, 'n vensterwasser en 'n haarkapper: waar werk elkeen?",
    steps: [
      tell(
        "Vra waarsonder die werk nie kan nie.",
        "grond, plante of diere → buite in die oopte",
        "masjiene, hoë geboue, baie kopers → groot plekke",
        "mense wat hulp nodig het → amper oral",
      ),
      tryOut("'n Byeboer het blomme vir sy bye nodig. Waar werk hy?", [
        card("tussen lande en bome", true, "Ja. Daar kry die bye hulle blomme."),
        card("op die tiende vloer", false, "Wat sal die bye daar kry om te eet?"),
      ]),
      tryOut(
        "Mense in groot en klein plekke moet hulle hare laat sny. Waar kan 'n haarkapper werk?",
        [
          card("net waar die geboue hoog is", false, "Groei hare net waar die geboue hoog is?"),
          card("in amper enige plek", true, "Ja. Waar mense ook al woon, sny iemand hare."),
        ],
      ),
      tell("Nou jou vraag. Wat moet daar om elke werker wees om die werk te doen?"),
    ],
    another: [
      tell("Nog 'n manier: kyk wat die werker in die hande het."),
      tryOut("Iemand hou 'n raam vol heuningkoek vas. Wat moet naby wees?", [
        card("byekorwe", true, "Ja. Wat in die hande is, wys waar die werk is."),
        card("'n kasregister", false, "Dit is vir geld. Waar kom die heuning vandaan?"),
      ]),
      tell("Nou kyk jy na die hande in jou vraag. Waar kry jy die ding wat hulle vashou?"),
    ],
  },
  {
    kind: "soc-in-and-out",
    band: "4-7",
    prompt: "Jy kan nie die naambord op 'n gebou lees nie. Hoe vind jy uit waarvoor dit is?",
    steps: [
      tell(
        "Staan by die deur en kyk.",
        "Wie of wat gaan in?",
        "Wat gebeur binne?",
        "Wie of wat kom uit?",
      ),
      tryOut("Vuil wasgoed gaan in, skoon wasgoed kom uit. Wat gebeur binne?", [
        card("klere word gewas", true, "Ja. Wat binne verander het, wys jou die werk."),
        card("klere word gemaak", false, "Dit was klaar klere. Wat het verander?"),
      ]),
      tryOut("Hooi gaan in, en jy hoor iets runnik. Vir wie is hierdie gebou?", [
        card("mense wat lees", false, "Wie eet hooi, en wie runnik?"),
        card("perde", true, "Ja. Nie elke gebou is vir mense nie."),
      ]),
      tell("Nou jou vraag. Staan by elke deur. Wat gaan in, en wat kom uit?"),
    ],
    another: [
      tell("Nog 'n manier: maak die plek 'n week lank toe. Wie sit met 'n probleem?"),
      tryOut("Die wassery is toe. Wie staan daar met 'n probleem?", [
        card("mense met vuil wasgoed", true, "Ja. Wie vashaak, wys jou waarvoor die plek was."),
        card("mense met tandpyn", false, "Hulle het iemand anders nodig. Wat was hulle daar?"),
      ]),
      tell(
        "Nou maak jy elke plek in jou vraag toe. Wie kan nie doen waarvoor hulle gekom het nie?",
      ),
    ],
  },
  {
    kind: "soc-stays-there",
    band: "4-7",
    prompt: "'n Maat moet jou tent by 'n groot kamp kry. Waarna sê jy moet sy soek?",
    steps: [
      tell(
        "'n Goeie teken langs die pad slaag twee toetse.",
        "1  Sal dit môre nog daar wees?",
        "2  Kan 'n vreemdeling dit maklik sien?",
      ),
      tryOut("Watter een sal môre nog daar wees?", [
        card(
          "'n hond wat by die paadjie slaap",
          false,
          "Honde staan op en loop. Dan het jou maat niks.",
        ),
        card("die vlagpaal op die koppie", true, "Ja. Dit bly daar, en sy sien dit van ver af."),
      ]),
      tryOut(
        "Party tekens is gebou, ander het vanself gegroei of ontstaan. Wat van die vlagpaal?",
        [
          card("deur mense gebou", true, "Ja. Iemand het dit gemaak en regop gesit."),
          card("vanself ontstaan", false, "Groei 'n paal met 'n tou en 'n vlag daar?"),
        ],
      ),
      tell("Nou jou vraag. Toets elke ding: bly dit daar, kan ek dit sien, wie het dit gemaak?"),
    ],
    another: [
      tell("Nog 'n manier: kom ná 'n jaar in jou gedagtes terug, as al die mense weg is."),
      tryOut("Jy soek die vlagpaal en die hond wat slaap. Wat kry jy?", [
        card("albei", false, "Sal die hond 'n hele jaar daar lê?"),
        card("net die vlagpaal", true, "Ja. Gebruik dus dit wanneer jy die pad verduidelik."),
      ]),
      tell("Nou gaan jy terug na die dinge in jou vraag. Wat is nog daar? Het mense dit gebou?"),
    ],
  },
  {
    kind: "soc-turn-body",
    band: "4-7",
    prompt: "Jy ry op jou fiets wes en draai regs. In watter rigting ry jy nou?",
    steps: [
      tell(
        "Links en regs hoort by jou lyf. Staan op, en draai saam.",
        "Lig die hand waarmee jy skryf. Links of regs?",
        "Jou voete wys waarheen jy gaan.",
        "Draai eers, en kyk dan weer.",
      ),
      tryOut("Kyk wes. Noord is dan by jou regterhand. Jy draai regs. Waarheen wys jou voete?", [
        card("noord", true, "Ja. Jy kyk nou na waar jou regterhand gewys het."),
        card("suid", false, "Suid was by jou ander hand. Draai na jou regterhand toe."),
      ]),
      tryOut("'n Dam is links van jou. Jy draai om en ry terug. Aan watter kant is dit nou?", [
        card("nog steeds links", false, "Draai regtig om. Watter hand is die naaste aan die dam?"),
        card("aan my ander kant", true, "Ja. Die dam het gebly, maar jy het gedraai."),
      ]),
      tell("Nou jou vraag. Staan op en maak elke draai met jou hele lyf."),
    ],
    another: [
      tell("Nog 'n manier: teken die pad, en draai die papier sodat jy altyd van jou af weggaan."),
      tryOut(
        "Jou pad loop op teen die blad en draai na jou linkerkant. Wat doen jy met die papier?",
        [
          card(
            "draai dit tot die nuwe pad boontoe loop",
            true,
            "Ja. Nou is links en regs op papier ook joune.",
          ),
          card("los dit, en raai", false, "Dan verskil jou linkerhand dalk van links op papier."),
        ],
      ),
      tell("Nou teken jy die pad in jou vraag. Draai die papier by elke hoek."),
    ],
  },
  {
    kind: "soc-clear-way",
    band: "4-7",
    prompt: "Iemand bel: 'Waar is die kraan by julle kamp?' Wat sê jy?",
    steps: [
      tell(
        "Die ander een kan nie jou vinger sien nie. Jou woorde moet al die werk doen.",
        "Waar begin ek?",
        "Waar draai ek, en na watter kant?",
        "Hoe ver, en wat sien ek daar?",
        "Hoe weet ek dat ek daar is?",
      ),
      tryOut("Watter woorde help iemand oor die foon?", [
        card(
          "Daar anderkant, verby daardie ding.",
          false,
          "Watter ding? Oor die foon sien niemand jou wys nie.",
        ),
        card(
          "Draai regs by die rooi hek.",
          true,
          "Ja. Dit sê waar sy moet draai, en na watter kant.",
        ),
      ]),
      tryOut("Jy sê ook vir haar dat jy vandag moeg is. Help dit haar om die kraan te kry?", [
        card("ja, dit wys die pad", false, "Kan sy nou beter loop omdat sy dit weet?"),
        card("nee, los dit uit", true, "Reg. Sê net wat haar daar bring."),
      ]),
      tell("Nou jou vraag. Maak jou oë toe, en loop dit met net daardie woorde."),
    ],
    another: [
      tell("Nog 'n manier: wees 'n klein robot wat net doen wat hy hoor."),
      tryOut("Die robot hoor: 'Gaan 'n entjie aan.' Wat doen hy?", [
        card(
          "hy stop, want hy weet nie hoe ver nie",
          true,
          "Ja. 'n Robot het 'n plek, 'n kant of 'n afstand nodig.",
        ),
        card("hy kry self die kraan", false, "Het iemand hom gesê waar om te stop?"),
      ]),
      tell(
        "Nou gee jy jou vraag se woorde een vir een vir die robot. Waar begin hy, en waar stop hy?",
      ),
    ],
  },
  {
    kind: "soc-four-sides",
    band: "4-7",
    prompt: "Die Son kom agter 'n koppie op. Hoe teken jy dit op 'n kaart?",
    steps: [
      tell(
        "Die vier rigtings staan altyd in dieselfde kring. Sê hulle soos 'n horlosie draai.",
        "N → O → S → W → en weer N",
        "N en S is regoor mekaar",
        "O en W is regoor mekaar",
      ),
      tryOut("Jy weet waar W op 'n blad is. Waar soek jy O?", [
        card("reg oorkant dit", true, "Ja. Daardie twee is altyd regoor mekaar."),
        card("langs dit", false, "Kyk na die kring. Wie staan reg oorkant W?"),
      ]),
      tryOut("'n Blad lê skeef, en N wys af na jou voete. Waar is S nou?", [
        card(
          "nog steeds daar onder",
          false,
          "Daardie kant is vol. Draai die hele kring saam met die blad.",
        ),
        card("bo", true, "Ja. As een draai, draai almal saam."),
      ]),
      tell("Nou jou vraag. Teken die kring, sit N waar die kaart sê, en lees die res af."),
    ],
    another: [
      tell(
        "Nog 'n manier: staan met jou arms oop en jou neus na N.",
        "regterarm → O, waar die Son opkom",
        "linkerarm → W, waar die Son ondergaan",
        "jou rug → S",
      ),
      tryOut("Jy staan soggens so. Watter hand is aan die kant van die sonsopkoms?", [
        card("die regterhand", true, "Ja. Dit is O. Nou het jy die ander drie ook."),
        card("die linkerhand", false, "Dié een is aan die kant waar die Son ondergaan."),
      ]),
      tell("Nou lê jy in jou gedagtes op die kaart in jou vraag, neus na N. Wat lê by elke arm?"),
    ],
  },
  {
    kind: "soc-without-it",
    band: "4-7",
    prompt: "'n Gesin gaan kampeer en vergeet goed by die huis. Wat mis hulle regtig?",
    steps: [
      tell(
        "Haal 'n ding weg, en vra wat loop verkeerd in die lyf of die huis.",
        "niks om te drink of te eet nie → mense raak swak",
        "geen dak nie → nat, koud of van die son gebrand",
        "niemand wat gesond maak of troos nie → dit bly sleg",
        "niks om mee te kook of te sien nie → koud en donker",
      ),
      tryOut("Hulle het die skaakstel vergeet. Wat loop verkeerd?", [
        card("hulle raak swak", false, "Het mense skaak nodig om te bly lewe?"),
        card(
          "niks ergs nie, net minder pret",
          true,
          "Ja. Dit is lekker om te hê, maar nie nodig om te lewe nie.",
        ),
      ]),
      tryOut("Hulle het die gas vir die stofie vergeet. Wat loop verkeerd?", [
        card("aandete bly rou, en dit is donker", true, "Ja. Gas gee hitte en lig."),
        card("hulle raak dors", false, "Wat het die gas elke aand vir hulle gedoen?"),
      ]),
      tell("Nou jou vraag. Haal die ding weg. Wat loop verkeerd, en wat maak dit reg?"),
    ],
    another: [
      tell("Nog 'n manier: iets waarsonder mense nie kan nie, kan op baie maniere kom."),
      tryOut(
        "In een kamp steek mense 'n vuur aan, in 'n ander sit hulle 'n lamp aan. Wat kry albei?",
        [
          card("iets om te drink", false, "Kan jy 'n lamp of 'n vuur drink? Wat gee hulle?"),
          card("lig", true, "Ja. 'n Ander manier, maar dieselfde nut."),
        ],
      ),
      tell("Nou vra jy van elke ding in jou vraag: wat kry mense daarvan?"),
    ],
  },
  {
    kind: "soc-from-above",
    band: "4-7",
    prompt: "'n Kers staan op 'n tafel. Wat sien 'n vlieg teen die plafon?",
    steps: [
      tell(
        "Sit eers jou oog op die regte plek, en teken dan.",
        "oog bo die ding → jy sien die bokant, nie hoe hoog nie",
        "oog langs die ding → jy sien hoe hoog, nie die bokant nie",
      ),
      tryOut("Die vlieg kyk reguit af op die kers. Wat teken hy?", [
        card(
          "'n klein ring met 'n kol in",
          true,
          "Ja. Die ring is die rand, en die kol is die pit.",
        ),
        card("'n lang, dun stok", false, "Dit sien jy van die tafel af. Waar is die vlieg?"),
      ]),
      tryOut("Jy teken die vlam, die was en die piering onder mekaar. Waar is jou oog?", [
        card("bo die kers", false, "Van daar af sou die vlam alles onder dit bedek."),
        card("langs die kers", true, "Ja. So sien jy wat hoog is en wat laag is."),
      ]),
      tell("Nou jou vraag. Waar is die oog? Wat kan dit van daar af sien, en wat nie?"),
    ],
    another: [
      tell("Nog 'n manier: sit goed op papier en trek met 'n potlood om hulle."),
      tryOut("Jy trek om die kers en haal dit weg. Wat is op die papier?", [
        card("'n ronde lyntjie", true, "Ja. So 'n lyn is amper soos van bo af kyk."),
        card("hoe hoog die kers was", false, "Kry jy die hoogte êrens op die papier?"),
      ]),
      tell("Nou trek jy in jou gedagtes om elke ding in jou vraag. Wat bly op die papier?"),
    ],
  },
  {
    kind: "soc-how-food",
    band: "4-7",
    prompt: "Vyf mense kom met kos by die huis. Hoe het elkeen dit gekry?",
    steps: [
      tell(
        "Vra in hierdie volgorde, en stop by die eerste ja.",
        "Het hulle iemand daarvoor betaal?",
        "Het hulle dit eers geplant en versorg?",
        "Het dit geswem, of het dit weggehardloop?",
        "As dit nie so is nie: hulle het gepluk wat vanself groei.",
      ),
      tryOut("Ayanda bring turksvye uit die veld. Watter vraag kry 'n ja?", [
        card("sy het dit eers geplant", false, "Dit het jare gelede vanself daar opgekom."),
        card("sy het gepluk wat vanself groei", true, "Ja. Sy moes dit net kry."),
      ]),
      tryOut(
        "Ruth het in Oktober pampoenpitte gesaai en in Maart pampoen geëet. Watter een is dit?",
        [
          card(
            "sy het dit geplant en versorg",
            true,
            "Ja. Sy het maande lank gewerk voor sy kon eet.",
          ),
          card(
            "sy het iemand daarvoor betaal",
            false,
            "Is daar geld betaal, of was dit haar eie werk?",
          ),
        ],
      ),
      tell("Nou jou vraag. Vra die vrae een vir een, en stop by die eerste ja."),
    ],
    another: [
      tell(
        "Nog 'n manier: vra wat die mens saamgeneem het.",
        "geld, of 'n graaf en saad",
        "'n stok of 'n net",
        "'n spies, en 'n hond om die spore te volg",
        "net 'n mandjie",
      ),
      tryOut("Iemand stap met net 'n leë mandjie die veld in. Wat sal later daarin wees?", [
        card(
          "wat in die natuur groei",
          true,
          "Ja. Sy het niks saamgeneem om te plant, betaal of vang nie.",
        ),
        card("brood en melk", false, "Sy het nie geld nie, en die veld het nie 'n winkel nie."),
      ]),
      tell("Nou kyk jy wat die mense in jou vraag saamgeneem het. Wat het hulle daarmee gedoen?"),
    ],
  },
  {
    kind: "soc-farm-animals",
    band: "4-7",
    prompt: "'n Boer hou ganse, donkies en alpakkas aan. Hoe sorteer ons hulle?",
    steps: [
      tell(
        "'Vee' is diere op 'n plaas, nie plante nie. Vra twee dinge.",
        "Het dit vere? → die woord vir plaasvoëls",
        "Geen vere nie, en omtrent so groot soos jy? → klein",
        "Geen vere nie, en baie swaarder as 'n grootmens? → groot",
      ),
      tryOut("'n Gans lê eiers en het vere. Waar hoort dit?", [
        card("by die plaasvoëls", true, "Ja. Die vere besluit, nie die grootte nie."),
        card(
          "by die klein diere met vier pote",
          false,
          "Hoeveel pote het 'n gans? Wat is op sy lyf?",
        ),
      ]),
      tryOut("'n Boer plant net uie. Hou hy vee aan?", [
        card("ja, want dit is 'n plaas", false, "Wat loop daar rond? Uie loop nie."),
        card("nee, dit is plante", true, "Reg. Wat in die grond groei, is 'n gewas."),
      ]),
      tell("Nou jou vraag. Soek eers die dier. Vere? Klein of groot?"),
    ],
    another: [
      tell("Nog 'n manier: laai die diere op. Wat het jy nodig?"),
      tryOut("Jy moet 'n donkie na 'n ander plaas neem. Wat het jy nodig?", [
        card("'n sterk sleepwa", true, "Ja. Jy kan hom nie optel nie. Hy hoort by die grotes."),
        card("'n kratjie onder jou arm", false, "Dit werk vir 'n hen. Kan jy 'n donkie dra?"),
      ]),
      tell(
        "Nou laai jy elke dier in jou vraag op. Het jy 'n krat, twee sterk mense of 'n sleepwa nodig?",
      ),
    ],
  },
  {
    kind: "soc-water-does",
    band: "4-7",
    prompt: "'n Karwas, 'n ysbaan en 'n vistenk gebruik almal water. Wat doen dit by elkeen?",
    steps: [
      tell(
        "Haal die water weg. Wat kan nou nie meer gebeur nie?",
        "niemand drink nie, en niks groei nie → lewende dinge",
        "niks word skoon nie → was",
        "niks word gemaak nie → fabrieke en masjiene",
        "niemand speel nie → pret",
      ),
      tryOut("Daar is geen water by die karwas nie. Wat kan nie meer gebeur nie?", [
        card("motors word skoon", true, "Ja. Daar is die water dus om mee te was."),
        card("motors groei", false, "Waarvoor het mense hulle motors daarheen gebring?"),
      ]),
      tryOut("'n Pottebakker kan nie sonder water koppies maak nie. Waarvoor was die water?", [
        card("om pret te hê", false, "Hy geniet dit dalk. Maar wat kom uit sy werkwinkel?"),
        card("om iets te maak", true, "Ja. Sonder water bly die klei hard."),
      ]),
      tell("Nou jou vraag. Haal die water weg. Wat hou daar op?"),
    ],
    another: [
      tell("Nog 'n manier: volg een druppel, en kyk waar dit beland."),
      tryOut("Die druppel gaan in 'n goudvistenk in. Wat doen dit daar?", [
        card("dit hou diere aan die lewe", true, "Ja. Die druppel se laaste plek wys sy werk."),
        card("dit was 'n motor", false, "Wie woon waar die druppel nou is?"),
      ]),
      tell("Nou volg jy 'n druppel in jou vraag. In wat, op wat of om wie beland dit?"),
    ],
  },
  {
    kind: "soc-dam-to-tap",
    band: "4-7",
    prompt: "Brood gaan in stappe van 'n koringland na jou tafel. Wat as een stap breek?",
    steps: [
      tell(
        "Water reis ook in stappe na 'n huis. Elke stap het sy eie werk.",
        "1  hou 'n rivier se water terug",
        "2  maak die water skoon",
        "3  hou die skoon water gereed",
        "4  dra dit na elke straat",
      ),
      tryOut("Hoekom kom stap 2 voor stap 3?", [
        card(
          "sodat net skoon water gereed staan",
          true,
          "Ja. Anders kom vuil water by die huise aan.",
        ),
        card("sodat die rivier stop", false, "Wie het die rivier klaar gestop? Kyk na stap 1."),
      ]),
      tryOut("Die broodvragmotor breek ná die bakkery. Wie kom dit agter?", [
        card("die koringland", false, "Die koring is lankal daar weg. Kyk verder aan."),
        card("die winkel wat vir brood wag", true, "Ja. Wat ná die breekplek kom, kry niks."),
      ]),
      tell("Nou jou vraag. By watter stap is ons? Wat was voor dit, en wat kom daarna?"),
    ],
    another: [
      tell("Nog 'n manier: agt maats staan in 'n ry en gee emmers aan na 'n tuin."),
      tryOut("Maat 5 gaan sit om te rus. Wie kry nie water nie?", [
        card("maats 1 tot 4", false, "Hulle kry nog emmers. Wie staan ná maat 5?"),
        card(
          "maats 6 tot 8 en die tuin",
          true,
          "Ja. Voor die gaping gaan alles aan, daarna kom niks.",
        ),
      ]),
      tell("Nou sit jy jou vraag se stappe in 'n ry. Wie gee vir wie aan, en waar is die gaping?"),
    ],
  },
  {
    kind: "soc-under-feet",
    band: "4-7",
    prompt: "Dit reën op droë sand, en gou is daar geen plas meer nie. Waar is die water heen?",
    steps: [
      tell(
        "Dit het ingesink. Onder jou voete staan dit tussen die klippe en die sand.",
        "reën sink in → dit word stadig vol",
        "mense grawe of boor → hulle kom by dit uit",
        "iets moet dit lig → anders bly dit daar onder",
      ),
      tryOut("Jy grawe diep op die strand, en water staan in die gat. Waar kom dit vandaan?", [
        card("uit die sand rondom en onder", true, "Ja. Jou gat het net 'n pad na dit oopgemaak."),
        card("uit die lug, nou net", false, "Die lug is blou. Kyk na die kante van die gat."),
      ]),
      tryOut("Tien kinders skep heeldag uit daardie gat. Wat gebeur met die water daarin?", [
        card("dit staan al hoe laer", true, "Ja. Meer gaan uit as wat kan insypel."),
        card(
          "dit bly presies so hoog",
          false,
          "Dit sypel stadig in. Hoe vinnig skep tien kinders?",
        ),
      ]),
      tell("Nou jou vraag. Teken die grond oopgesny. Waar is die water, en hoe kom dit op?"),
    ],
    another: [
      tell("Nog 'n manier: maak 'n glas vol klippies en gooi water by."),
      tryOut(
        "Van die kant sien jy water tussen die klippies. Hoe kry jy dit sonder om die glas te kantel?",
        [
          card("druk 'n strooitjie in en suig", true, "Ja. 'n Smal pad af, en iets wat dit lig."),
          card("wag tot dit uitspring", false, "Dit lê stil daar onder. Wat kan dit lig?"),
        ],
      ),
      tell(
        "Nou soek jy die strooitjie in jou vraag. Hoe diep en hoe wyd is dit, en wie of wat suig?",
      ),
    ],
  },
  {
    kind: "soc-fit-holder",
    band: "4-7",
    prompt: "Jy mag 'n teelepel, 'n fles of 'n bad op 'n staptog saamneem. Watter een?",
    steps: [
      tell(
        "Dink wat jy wil doen, en toets dan elke ding.",
        "Hou dit die water binne, en die vuil buite?",
        "Is dit groot genoeg vir almal wat dit nodig het?",
        "Kan ek dit skuif, as ek moet?",
      ),
      tryOut("Jy stap 'n hele dag lank. Wat pas?", [
        card("die fles", true, "Ja. Dit maak toe, dit hou genoeg, en jy kan dit dra."),
        card("die bad", false, "Dit hou baie. Maar wie dra dit teen die bult op?"),
      ]),
      tryOut("Iemand het 'n papiersak vir jou water. Wat gebeur?", [
        card("dit word sag en breek", true, "Ja. Kyk dus ook waarvan dit gemaak is."),
        card("dit hou die water heeldag binne", false, "Wat doen papier as dit nat word?"),
      ]),
      tell(
        "Nou jou vraag. Wie het die water nodig, hoeveel, en vir hoe lank? Toets dan elke ding.",
      ),
    ],
    another: [
      tell("Nog 'n manier: tel hoeveel glase daarin pas."),
      tryOut("Jy gooi 'n vol fles water in glase. En 'n teelepel?", [
        card(
          "die fles maak meer glase vol",
          true,
          "Ja. So kan jy dinge volgens glase in 'n ry sit.",
        ),
        card(
          "die teelepel maak meer glase vol",
          false,
          "Hoeveel keer moet jy vir net een glas skep?",
        ),
      ]),
      tell("Nou tel jy glase vir jou vraag. Hoeveel pas in, vir wie, en bly dit skoon?"),
    ],
  },
  {
    kind: "soc-far-from-tap",
    band: "4-7",
    prompt: "Die hysbak in 'n hoë gebou is stukkend. Wat verander vir die mense daar bo?",
    steps: [
      tell(
        "As die gewone pad weg is, kry mense 'n ander pad. Vra twee dinge.",
        "Hoekom werk die gewone pad nie hier nie?",
        "Wat kos die ander pad: tyd, krag, wag?",
      ),
      tryOut("Die hysbak staan stil. Wie moet nou 'n ander pad kry?", [
        card(
          "net mense op die grondvloer",
          false,
          "Hulle het nooit die hysbak nodig gehad nie. Wie woon hoër?",
        ),
        card(
          "mense op die boonste vloere",
          true,
          "Ja. Die gewone pad kom nie meer by hulle uit nie.",
        ),
      ]),
      tryOut("Hulle dra hulle inkopies teen die trappe op. Wat kos dit hulle?", [
        card("tyd en krag", true, "Ja. Dit werk, maar dit is swaarder as voorheen."),
        card("niks nie", false, "Loop in jou gedagtes tien vloere op met twee vol sakke."),
      ]),
      tell("Nou jou vraag. Bring 'n pyp daar water? So nie, hoe kom dit, en wat kos dit mense?"),
    ],
    another: [
      tell("Nog 'n manier: teken die reis van die water tot by die beker."),
      tryOut(
        "Tekening 1 wys net 'n kraan. Tekening 2 wys 'n tou, 'n vragmotor en 'n swaar kan. Wat sien jy?",
        [
          card("die tweede pad het meer stappe", true, "Ja. By elke stap kan dit langer vat."),
          card("albei paaie is ewe vinnig", false, "Tel die dinge in elke tekening."),
        ],
      ),
      tell("Nou teken jy die reis in jou vraag. By watter stap kan dit lank vat of verkeerd loop?"),
    ],
  },
  {
    kind: "soc-land-words",
    band: "4-7",
    prompt: "'n Skool het klasse, 'n heining en 'n kantoor. Wat het 'n land wat so werk?",
    steps: [
      tell(
        "Plekke pas in mekaar, soos bokse.",
        "Afrika → 'n baie groot boks met baie kleiner bokse in",
        "'n land → het sy eie regering",
        "'n stad → een plek binne 'n land",
      ),
      tryOut("Die skoolkantoor is dalk 'n klein kamer. Hoekom is dit steeds die hoofkantoor?", [
        card(
          "dit is die grootste kamer",
          false,
          "Die saal is groter. Wat doen mense in die kantoor?",
        ),
        card(
          "die skool word van daar af bestuur",
          true,
          "Ja. Die werk maak dit die vernaamste, nie die grootte nie.",
        ),
      ]),
      tryOut("Ons land hou op, en ons bure se land begin. Wat kan daardie plek merk?", [
        card(
          "'n rivier of 'n heining",
          true,
          "Ja. Op 'n kaart is daar 'n streep, en in die veld iets regtigs.",
        ),
        card("net 'n stad", false, "Moet daar huise wees waar 'n land ophou?"),
      ]),
      tell(
        "Nou jou vraag. Oor watter boks gaan dit? Gaan dit oor grootte, oor 'n werk, of oor waar iets ophou?",
      ),
    ],
    another: [
      tell("Nog 'n manier: sit die woord in 'n sin oor 'n reis."),
      tryOut("Jy sê: 'Ek ry uit Lesotho uit, en ek wys my paspoort.' Waaroor het jy gery?", [
        card(
          "die plek waar een land ophou",
          true,
          "Ja. Aan die ander kant is daar 'n ander regering.",
        ),
        card(
          "die middel van 'n dorp",
          false,
          "Wie wil in die middel van 'n dorp jou paspoort sien?",
        ),
      ]),
      tell("Nou maak jy so 'n sin met elke woord in jou vraag. Maak dit sin?"),
    ],
  },
  {
    kind: "soc-walk-inland",
    band: "4-7",
    prompt: "Jy begin op die strand en stap weg van die see af. Wanneer raak jou bene moeg?",
    steps: [
      tell(
        "Die strand is trap 0, vir almal in die wêreld. Van daar af tel ons boontoe.",
        "by die golwe → 0 m",
        "die strook agter die strand → laag",
        "'n steil muur van berge → op, op, op",
        "agter dit → hoog, maar weer amper gelyk",
      ),
      tryOut("Jy is 1 500 m bo die golwe, en 'n bal rol nie weg nie. Wat sê dit vir jou?", [
        card("hoë grond kan ook gelyk wees", true, "Ja. Hoog en steil is twee verskillende dinge."),
        card("jy is terug op die strand", false, "Die strand is 0 m. Hoe ver het jy geklim?"),
      ]),
      tryOut("Een hut is op 200 m en 'n ander op 1 800 m. Watter een is nader aan die wolke?", [
        card("die een op 200 m", false, "Tel van die golwe af op. Watter getal is verder van 0?"),
        card(
          "die een op 1 800 m",
          true,
          "Ja. Ons tel albei van dieselfde plek af, en so kan ons vergelyk.",
        ),
      ]),
      tell("Nou jou vraag. Stap van die see af in. Waar klim jy, en waar is dit gelyk?"),
    ],
    another: [
      tell(
        "Nog 'n manier: bou dit met boeke op 'n tafel.",
        "die tafelblad → die see",
        "een dun boek op die rand → die lae strook",
        "'n dik stapel agter dit → die hoë binneland",
      ),
      tryOut("'n Mier loop van die tafelblad oor jou boeke na die middel. Wat doen hy?", [
        card(
          "hy klim, en dan loop hy gelyk",
          true,
          "Ja. En as hy teruggaan, kom hy teen dieselfde muur af.",
        ),
        card(
          "hy gaan die hele pad af",
          false,
          "Die stapel is in die middel. Is dit hoër of laer as die tafel?",
        ),
      ]),
      tell("Nou soek jy die plek in jou vraag. Is dit op die tafel, die dun boek of die stapel?"),
    ],
  },
  {
    kind: "soc-wall-in-river",
    band: "4-7",
    prompt: "Kinders bou 'n muur van klippe dwarsoor 'n stroompie. Wat verander aan elke kant?",
    steps: [
      tell(
        "Kyk apart na die twee kante van die muur.",
        "bo die muur → water stop, sprei uit en staan stil",
        "onder die muur → wat die muur deurlaat",
      ),
      tryOut("'n Blaar dryf af en kom by die muur. Wat gebeur daarmee?", [
        card("dit bly bo die muur", true, "Ja. Wat die water dra, word ook daar gestop."),
        card("dit swem oor die muur", false, "'n Blaar gaan waar die water gaan. Waar stop dit?"),
      ]),
      tryOut("'n Mierhoop staan net bo die muur. Wat gebeur daarmee as die water styg?", [
        card("dit droog uit", false, "Waar gaan die water heen wat nie kan verbykom nie?"),
        card("dit kom onder water te staan", true, "Ja. Wat daar grond was, is nou onder water."),
      ]),
      tell("Nou jou vraag. Gaan dit oor bo die muur, onder die muur, of iets wat wil verbykom?"),
    ],
    another: [
      tell(
        "Nog 'n manier: hou jou hand dwars in die geut as dit reën.",
        "een kant word vol",
        "die ander kant kry net 'n bietjie",
      ),
      tryOut("Sand rol in die geut saam. Waar kry jy dit ná vyf minute?", [
        card("op 'n hopie teen jou hand", true, "Ja. Stil water laat val wat dit gedra het."),
        card("alles aan die ander kant", false, "Hoe sou dit by jou hand verbykom?"),
      ]),
      tell("Nou hou jy jou hand in die rivier van jou vraag. Wie of wat is aan watter kant?"),
    ],
  },
  {
    kind: "soc-one-tool",
    band: "4-7",
    prompt:
      "Jy het 'n skaal, 'n liniaal en 'n stophorlosie. Watter een sê hoe vinnig jy gehardloop het?",
    steps: [
      tell(
        "Elke instrument voel net een ding, en gee 'n getal of 'n rigting daarvoor.",
        "Waaraan raak dit, wat vang dit, waarmee draai dit?",
        "Wat kan dit dus vir my sê, en wat nie?",
      ),
      tryOut("'n Skaal wys 2 kg vir jou tas. Wat weet jy nou?", [
        card("hoe swaar dit is", true, "Ja. Een ding, en niks oor die kleur of die prys nie."),
        card("hoe swaar en hoe oud dit is", false, "Voel 'n skaal jare? Dit voel net gewig."),
      ]),
      tryOut("Iemand leun op die skaal terwyl jy die tas weeg. Wat is fout met die getal?", [
        card("dit wys meer as die tas", true, "Ja. Niks anders mag dus raak aan wat jy meet nie."),
        card("niks nie", false, "Wie se gewig voel die skaal nou ook?"),
      ]),
      tell("Nou jou vraag. Wat gebeur in die lug? Wat voel of vang dit, en kan iets dit bederf?"),
    ],
    another: [
      tell("Nog 'n manier: wees die instrument, en sê: 'Ek voel net ...'"),
      tryOut("'n Stophorlosie sê: 'Ek voel net tyd.' Iemand vra wie die swaarste was. Wat sê hy?", [
        card(
          "die een met die hoogste getal",
          false,
          "Daardie getal is sekondes. Kan sekondes swaar wees?",
        ),
        card("dit kan ek nie weet nie", true, "Ja. 'n Groot getal sê net meer van sy eie ding."),
      ]),
      tell(
        "Nou laat jy elke ding in jou vraag sê: 'Ek voel net ...' Is dit weer? Wat beteken sy getal?",
      ),
    ],
  },
  {
    kind: "soc-wind-from",
    band: "4-7",
    prompt: "'n Besoeker van Durban is 'n Durbanse besoeker. En 'n wind wat in die suide begin?",
    steps: [
      tell(
        "'n Wind kry sy naam van die plek waar hy vandaan kom, net soos 'n besoeker.",
        "begin in die suide → 'n suidewind",
        "hy waai verder na die ander kant toe",
      ),
      tryOut("'n Suidewind waai jou hoed af. Na watter kant vlieg die hoed?", [
        card("noord", true, "Ja. Die wind begin in die suide en gaan verder noord."),
        card("terug suid", false, "Daar het die wind vandaan gekom. Waarheen gaan hy?"),
      ]),
      tryOut("Jou lang serp waai uit. Wat wys die los punt?", [
        card("waarheen die wind gaan", true, "Ja. Die wind kom dus van die teenoorgestelde kant."),
        card("waar die wind vandaan kom", false, "Kan iets wat los is, teen die wind in vlieg?"),
      ]),
      tell("Nou jou vraag. Sit jou vinger waar die wind begin. Watter kant is dit?"),
    ],
    another: [
      tell("Nog 'n manier: draai jou gesig tot jy die wind op jou neus voel."),
      tryOut("Jy voel die wind op jou neus. Waarna kyk jy?", [
        card("die kant waar hy vandaan kom", true, "Ja. Daardie kant gee die wind sy naam."),
        card("die kant waarheen hy gaan", false, "Dan sou jy hom op jou rug voel."),
      ]),
      tell("Nou staan jy in jou vraag. Waar is jou neus as jy daardie wind voel?"),
    ],
  },
  {
    kind: "soc-today-or-years",
    band: "4-7",
    prompt: "Jou maat is vanoggend kwaad. Beteken dit dat sy altyd kwaad is?",
    steps: [
      tell(
        "Een oggend is nie 'n hele lewe nie. So werk dit ook met die lug buite.",
        "nou, vandag, hierdie week → weer",
        "gewoonlik, oor baie jare → klimaat",
      ),
      tryOut(
        "'Die roomysman verkoop baie in Desember.' Is dit een dag, of hoe dit gewoonlik gaan?",
        [
          card("een dag", false, "Sê dit watter dag? Of gebeur dit jaar ná jaar?"),
          card("hoe dit gewoonlik gaan", true, "Ja. Jy kan volgende jaar ook daarvolgens beplan."),
        ],
      ),
      tryOut("Een winterdag is so warm soos 'n somerdag. Wat het verander?", [
        card("net die weer", true, "Ja. Een dag in dertig jaar verander baie min."),
        card(
          "die klimaat van die plek",
          false,
          "Sit daardie dag langs dertig jaar. Hoeveel is dit?",
        ),
      ]),
      tell("Nou jou vraag. Soek die tyd: is dit nou, of is dit gewoonlik?"),
    ],
    another: [
      tell(
        "Nog 'n manier: dink aan jou klere.",
        "wat ek vandag aantrek → weer",
        "wat jare lank in my kas bly → klimaat",
      ),
      tryOut("Iemand trek vir tien jaar hierheen en vra wat om saam te bring. Wat help?", [
        card("hoe die lug vandag lyk", false, "Dit help vir een dag. Hulle bly tien jaar."),
        card(
          "hoe somers en winters gewoonlik is",
          true,
          "Ja. Hulle het die patroon nodig, nie een dag nie.",
        ),
      ]),
      tell("Nou vra jy van elke sin in jou vraag: help dit my vandag, of help dit my jare lank?"),
    ],
  },
  {
    kind: "soc-fit-to-place",
    band: "4-7",
    prompt: "'n Eend het swempote en 'n ysbeer het 'n dik pels. Hoekom nie andersom nie?",
    steps: [
      tell(
        "Noem eers die probleem van die plek. Soek dan wat dit oplos.",
        "te min water → kry dit, hou dit, of wag daarvoor",
        "te warm → koel af, of bly uit die son",
        "te veel reën → laat dit afloop",
        "te min lig → kom op tot waar die lig is",
      ),
      tryOut("Wat is die probleem vir 'n ysbeer?", [
        card("die koue", true, "Ja. En die dik pels los dit op."),
        card("die hitte", false, "Waar woon hy, en wat lê daar op die grond?"),
      ]),
      tryOut("Sou daardie dik pels ook op 'n warm, droë vlakte help?", [
        card("ja, 'n goeie pels help oral", false, "Wat sal jy in 'n winterjas in die son voel?"),
        card(
          "nee, daar is die probleem 'n ander een",
          true,
          "Reg. Wat op een plek help, kan op 'n ander plek skade doen.",
        ),
      ]),
      tell("Nou jou vraag. Wat is die probleem daar? Watter antwoord pas by daardie probleem?"),
    ],
    another: [
      tell("Nog 'n manier: stuur 'n plant na die verkeerde plek, en kyk wat loop skeef."),
      tryOut(
        "'n Waterlelie met groot, breë blare gaan na 'n plek met amper geen reën nie. Wat gebeur?",
        [
          card(
            "dit droog uit",
            true,
            "Ja. Groot blare verloor baie water. Daar is iets anders nodig.",
          ),
          card("dit groei nog vinniger", false, "Wat kry dit daar elke week om te drink?"),
        ],
      ),
      tell(
        "Nou stuur jy elke lewende ding in jou vraag na daardie plek. Wat hou dit daar aan die gang?",
      ),
    ],
  },
  {
    kind: "soc-land-work",
    band: "4-7",
    prompt: "Waar sou jy 'n skaatsplankpark bou: op sand, teen 'n krans of op harde, gelyk grond?",
    steps: [
      tell(
        "Die werk vra iets, en die grond gee iets. Hulle moet pas.",
        "Wat het die werk nodig: water, gelyk grond, diep see?",
        "Wat gee die grond, en wat kort daar?",
      ),
      tryOut("'n Rysboer het lande nodig wat onder water staan. Waar werk dit?", [
        card("in 'n lae, nat vallei", true, "Ja. Die grond gee wat die werk vra."),
        card("op 'n droë heuweltop", false, "Waarheen loop water: na bo of na onder?"),
      ]),
      tryOut("'n Plek kry min reën, maar die boer bring water van ver af. Wat wys dit?", [
        card("mense kan byvoeg wat kort", true, "Ja. Maar dan moet hulle dit elke seisoen bring."),
        card("reën is glad nie nodig nie", false, "Hoekom sou iemand dan water aanbring?"),
      ]),
      tell("Nou jou vraag. Wat het elke werk nodig, en watter plek gee dit?"),
    ],
    another: [
      tell("Nog 'n manier: probeer dit verkeerd om, en kyk wat loop skeef."),
      tryOut("Jy plant rys op die droë heuweltop. Wat loop eerste skeef?", [
        card(
          "die plante word dors",
          true,
          "Ja. Die probleem wys jou dus wat daardie werk nodig het.",
        ),
        card("die plante verdrink", false, "Is daar so baie water bo-op 'n droë heuwel?"),
      ]),
      tell("Nou ruil jy die plekke in jou vraag om. Wat loop skeef? Waar hoort elkeen dus?"),
    ],
  },
  {
    kind: "soc-good-spot",
    band: "4-7",
    prompt: "Dit is lank gelede. Julle groep stap met beeste en soek 'n blyplek. Waar stop julle?",
    steps: [
      tell(
        "Stap oor die grond en vra oor elke dag.",
        "Kan ons drink, en kan ons diere drink?",
        "Kan ons plant, of op 'n ander manier kos kry?",
        "Kan ons hier bou, en is dit veilig?",
        "Kan ander by ons uitkom, en ons by hulle?",
      ),
      tryOut(
        "Die eerste plek het 'n mooi uitsig, maar die naaste water is 'n dag se stap ver. Bly julle?",
        [
          card("nee, ons stap verder", true, "Reg. Sonder daardie een ding bly niemand lank nie."),
          card("ja, vir die uitsig", false, "Wat drink die kinders en die beeste vanaand?"),
        ],
      ),
      tryOut("By die tweede plek kruis twee paaie, en daar is 'n put. Wie sal verbykom?", [
        card("niemand", false, "Waar wil mense wat reis, graag rus?"),
        card(
          "reisigers wat wil rus en goed ruil",
          true,
          "Ja. So kan 'n klein plek 'n groot een word.",
        ),
      ]),
      tell(
        "Nou jou vraag. Woon 'n dag lank in jou gedagtes daar. Wat help jou, en wat maak dit moeilik?",
      ),
    ],
    another: [
      tell(
        "Nog 'n manier: gee die plek punte.",
        "+1 vir alles wat die lewe makliker maak",
        "–1 vir alles wat dit moeiliker maak",
      ),
      tryOut("Diep modder heeljaar, maar volop vis. Wat skryf jy neer?", [
        card("net +1", false, "Probeer 'n huis in diep modder bou. Wat skryf jy daarvoor?"),
        card("+1 en –1", true, "Ja. Die meeste plekke het iets van albei."),
      ]),
      tell("Nou gee jy die plekke in jou vraag punte. Waar bly baie mense, en waar net min?"),
    ],
  },
  {
    kind: "soc-how-deep",
    band: "4-7",
    prompt: "Een lekker lê bo-op die koek, 'n ander lê diep binne-in. Hoe haal jy elkeen uit?",
    steps: [
      tell(
        "Vra hoe diep dit lê. Dit besluit hoe jy daarby uitkom.",
        "net onder die bokant → haal die bokant af",
        "baie diep → maak 'n smal pad ondertoe",
        "Uithaal is een werk. Wat jy daarvan maak, is 'n ander.",
      ),
      tryOut("Die lekker lê onder 'n dun lagie versiersel. Wat is die vinnigste?", [
        card(
          "krap die versiersel af",
          true,
          "Ja. Daar is min om te skuif, maak dus die bokant oop.",
        ),
        card(
          "druk 'n lang pyp reg deur",
          false,
          "Dit is baie moeite vir iets wat jy amper kan sien.",
        ),
      ]),
      tryOut("Jy het die lekker. Nou versier jy 'n beskuitjie daarmee. Haal jy dit nog uit?", [
        card("ja, dit is dieselfde lekker", false, "Dit was klaar uit die koek. Wat doen jy nou?"),
        card("nee, dit is die volgende werk", true, "Reg. Wat daarna gebeur, het sy eie naam."),
      ]),
      tell("Nou jou vraag. Hoe diep lê dit? En is iemand nog besig om dit uit te haal?"),
    ],
    another: [
      tell("Nog 'n manier: tel wat jy moet skuif voor jy daarby uitkom."),
      tryOut("In een veld lê dit 2 m diep, in 'n ander 2 km. Waar kan 'n laaigraaf alles afhaal?", [
        card("by 2 m", true, "Ja. Niemand kan twee kilometer rots afhaal nie."),
        card("by 2 km", false, "Dink aan 'n gat so diep as 'n halfuur se stap."),
      ]),
      tell("Nou tel jy vir jou vraag. Wat lê bo-op, en wat kom uit na die lig?"),
    ],
  },
  {
    kind: "soc-dust-and-water",
    band: "4-7",
    prompt: "Jy skud 'n sak meel by die venster uit. Wie kry wit kolle?",
    steps: [
      tell(
        "Vuilheid bly nie waar dit gemaak is nie. Soek wat dit dra.",
        "fyn en droog → die wind neem dit saam",
        "in water → dit gaan waar die water gaan",
        "toegemaak, nat of skoongemaak → dit bly agter",
      ),
      tryOut("Die wind waai, en die bure se wasgoed hang buite. Wat gebeur met die meel?", [
        card("dit bly by jou venster", false, "Blaas op meel in jou hand. Waar gaan dit heen?"),
        card("dit val op die wasgoed", true, "Ja. Iemand ver weg sit dus met die moeilikheid."),
      ]),
      tryOut("Jy wil die volgende sak sonder moeilikheid uitskud. Wat help?", [
        card(
          "maak die meel eers 'n bietjie nat",
          true,
          "Ja. Nat meel is swaar, en dan kan die wind dit nie vat nie.",
        ),
        card("skud harder", false, "Dan gaan nog meer op. Wat kan dit onder hou?"),
      ]),
      tell("Nou jou vraag. Wat dra die vuilheid daar, wie kry dit, en wat sou dit keer?"),
    ],
    another: [
      tell("Nog 'n manier: jy is 'n korreltjie vuilheid. Reis tot jy stop."),
      tryOut("Jy val ná die reën in 'n sloot. Waarheen gaan jy?", [
        card(
          "nêrens nie, want 'n sloot staan stil",
          false,
          "Dit het nou net gereën. Wat doen die water in die sloot?",
        ),
        card(
          "saam, na 'n rivier en na ander mense",
          true,
          "Ja. Wat in daardie water leef, kry jou eerste.",
        ),
      ]),
      tell("Nou wees jy die vuilheid in jou vraag. Wie kry jy langs die pad, en wat kan jou keer?"),
    ],
  },
  {
    kind: "soc-guard-body",
    band: "4-7",
    prompt: "'n Byeboer dra 'n net oor sy gesig en dik handskoene. Hoekom albei?",
    steps: [
      tell(
        "Noem die gevaar, en vra dan waar dit aan die lyf raak.",
        "val van bo af → ?",
        "sweef in die lug → ?",
        "maak jou warm en dors → ?",
        "Elke gevaar het sy eie beskerming nodig.",
      ),
      tryOut("Bye steek. Wat doen die net, en wat nie?", [
        card(
          "dit beskerm die gesig, nie die hande nie",
          true,
          "Ja. Daarom het hy ook handskoene nodig.",
        ),
        card("dit beskerm hom teen alles", false, "Kyk na sy hande. Is daar 'n net oor?"),
      ]),
      tryOut("Iemand moet hom kom haal as iets verkeerd loop. Wat moet hy doen voor hy gaan?", [
        card("vir iemand sê waar hy is", true, "Ja. Ander mense kan ook beskerming wees."),
        card("stil en alleen gaan", false, "Wie sou weet dat hy hulp nodig het?"),
      ]),
      tell(
        "Nou jou vraag. Wat is die gevaar daar onder? Waar kom dit by die lyf, en wat kom tussenin?",
      ),
    ],
    another: [
      tell("Nog 'n manier: haal een beskerming weg, en kyk wat seerkry."),
      tryOut("Hy vergeet sy handskoene. Wat kry seer?", [
        card("sy voete", false, "Wat het die handskoene bedek?"),
        card("sy hande", true, "Ja. So weet jy presies waarvoor die handskoene was."),
      ]),
      tell("Nou haal jy elke beskerming in jou vraag een vir een weg. Wat loop dan verkeerd?"),
    ],
  },
  {
    kind: "soc-town-grows",
    band: "4-7",
    prompt:
      "'n Filmspan werk twee jaar lank in 'n piepklein dorpie, en ry dan weg. Wat gebeur daar?",
    steps: [
      tell(
        "Volg die werk. Waar werk is, kom mense, en hulle het ander dinge nodig.",
        "werk → mense wat daarvoor kom",
        "mense → winkels, huise, skole, 'n garage",
        "werk weg → mense soek dit êrens anders",
      ),
      tryOut("Vyftig mense kom aan die film werk. Wie kry nou ook werk?", [
        card(
          "niemand anders nie",
          false,
          "Vyftig mense moet eet, slaap en was. Wie doen dit vir hulle?",
        ),
        card("die bakker en die gastehuis", true, "Ja. Een werk bring ander werk saam."),
      ]),
      tryOut("Die film is klaar, en die span gaan weg. Wat kom die bakker agter?", [
        card("hy verkoop minder brood", true, "Ja. So kan die dorpie weer kleiner word."),
        card("hy verkoop net so baie", false, "Wie het twee jaar lank al daardie brood geëet?"),
      ]),
      tell(
        "Nou jou vraag. Watter werk bring mense daarheen? Wat gebeur as die werk of die pad weg is?",
      ),
    ],
    another: [
      tell(
        "Nog 'n manier: teken 'n kring met die werk in die middel.",
        "ring 1 → wie doen die werk",
        "ring 2 → wie gee hulle kos en blyplek",
        "ring 3 → wie verkoop aan almal",
      ),
      tryOut("Jy vee die middel van jou tekening uit. Wat gebeur met ring 1?", [
        card("dit bly net so", false, "Waarvoor het daardie mense gekom?"),
        card("sy mense trek stadig weg", true, "Ja. En dan voel ringe 2 en 3 dit ook."),
      ]),
      tell(
        "Nou teken jy die ringe vir jou vraag. Kom iets in die middel in, of word dit uitgevee?",
      ),
    ],
  },
  {
    kind: "soc-atlas-page",
    band: "4-7",
    prompt: "'n Kookboek het 'n lys voor en 'n lys agter. Watter een kry 'pannekoek' gou?",
    steps: [
      tell(
        "'n Groot boek het twee soorte helpers.",
        "die lys voorin → hoofstukke, soos die boek loop",
        "die lys agterin → elke naam, A tot Z",
        "Die bladsye self wys elkeen een soort ding.",
      ),
      tryOut("Jy soek een resep, en jy ken die naam. Watter lys?", [
        card("die lys agterin", true, "Ja. Kyk onder P, en dit gee jou die bladsy."),
        card(
          "lees al die bladsye",
          false,
          "Dit werk, maar hoe lank gaan dit vat? Jy ken die naam.",
        ),
      ]),
      tryOut("Die boek is verlede jaar gedruk. Kan dit sê wat melk vandag kos?", [
        card("ja, as dit 'n goeie boek is", false, "Kan 'n gedrukte bladsy vanaand verander?"),
        card("nee, dit kan dit nie weet nie", true, "Reg. Dit hou wat lank waar bly."),
      ]),
      tell("Nou jou vraag. Soek ek 'n plek, of 'n soort feit? Watter helper of bladsy het dit?"),
    ],
    another: [
      tell("Nog 'n manier: jy staan in 'n groot winkel. Hoe kry jy die kerse?"),
      tryOut("Die borde hang bo die rye: 'Bak', 'Skoonmaak'. Soos wat in 'n boek is hulle?", [
        card("die lys voorin", true, "Ja. Hulle gaan volgens groepe, soos jy loop."),
        card("die lys van A tot Z", false, "Staan die rye in die volgorde van die alfabet?"),
      ]),
      tell(
        "Nou stap jy deur die atlas in jou vraag. Soek jy borde, die lang A tot Z-lys of 'n rak?",
      ),
    ],
  },
  {
    kind: "soc-zoom",
    band: "4-7",
    prompt:
      "Twee foto's van 'n mier is albei so groot soos jou hand. Hoekom sien jy net op een sy oë?",
    steps: [
      tell(
        "Die papier bly ewe groot. Jy moet dus kies.",
        "van naby → dinge is GROOT geteken → groot skaal",
        "van ver → dinge is KLEIN geteken → klein skaal",
      ),
      tryOut("Jy sien elke haartjie op die mier. Hoeveel van die tuin is op daardie foto?", [
        card(
          "amper niks nie",
          true,
          "Ja. Baie detail beteken 'n klein stukkie van die regte wêreld.",
        ),
        card("die hele tuin", false, "Is daar nog plek op die foto langs so 'n groot mier?"),
      ]),
      tryOut("Op die ander foto sien jy die hele tuin. Hoe groot is die mier nou?", [
        card(
          "net so groot soos voorheen",
          false,
          "Die hele tuin moet op dieselfde papier pas. En die mier?",
        ),
        card(
          "'n piepklein kolletjie",
          true,
          "Ja. Baie grond beteken klein tekeninge en min detail.",
        ),
      ]),
      tell("Nou jou vraag. Is 'n huis daar groot geteken, 'n kolletjie, of glad nie daar nie?"),
    ],
    another: [
      tell("Nog 'n manier: maak asof jy met 'n ballon van jou skool af opstyg."),
      tryOut("Jy is net bo die dak. Wat kan jy goed teken?", [
        card(
          "elke deur en venster",
          true,
          "Ja. Alles lyk vir jou groot, dus is dit 'n groot skaal.",
        ),
        card("die hele land", false, "Jy sien net wat reg onder jou is."),
      ]),
      tell(
        "Nou vra jy vir elke kaart in jou vraag: hoe hoog hang die ballon? Hoe hoër, hoe kleiner die skaal.",
      ),
    ],
  },
  {
    kind: "soc-jump-count",
    band: "4-7",
    prompt: "Op 'n skatkaart is 1 cm 7 treë. Die boom is 4 cm weg. Hoe ver loop jy?",
    steps: [
      tell(
        "Trek twee lyne onder mekaar, en spring op albei tegelyk.",
        "op die kaart, in cm:  1 → 2 → 3 → 4",
        "in regte treë:  7 → 14 → 21 → ?",
      ),
      tryOut("Nog een sprong op die kaart is nog een sprong van 7. Wat staan onder 4 cm?", [
        card("28 treë", true, "Ja. 7 + 7 + 7 + 7, of 4 × 7."),
        card("11 treë", false, "Dit is 4 + 7. Maar elke sentimeter is 7 treë werd."),
      ]),
      tryOut("'n Ander plek is 35 treë weg. Hoeveel sentimeter is dit op die kaart?", [
        card("245 cm", false, "Is jou kaart twee meter breed? Tel hoeveel sewes in 35 pas."),
        card("5 cm", true, "Ja. Van regtig na kaart tel ons hoeveel spronge daarin pas."),
      ]),
      tell("Nou jou vraag. Wat is een sprong werd? Gaan jy van kaart na regtig, of terug?"),
    ],
    another: [
      tell("Nog 'n manier: skat eers, en vra dan of jou antwoord waar kan wees."),
      tryOut("Jy het 11 treë gekry. 1 cm is klaar 7 treë. Kan 4 cm net 11 wees?", [
        card("nee, 2 cm is al meer as dit", true, "Reg. So 'n vinnige toets vang baie foute."),
        card("ja, dit is reg", false, "Hoe ver is 2 cm? En dan is jy eers halfpad."),
      ]),
      tell("Nou skat jy vir jou vraag: meer of minder as een sprong? Omtrent hoeveel? En m of km?"),
    ],
  },
  {
    kind: "soc-stretch-map",
    band: "4-7",
    prompt:
      "'n Foto word twee keer so groot gemaak. Dit wys 'n liniaal en 'n nota: '1 cm is 10 cm'. Wat klop nog?",
    steps: [
      tell(
        "'n Skaal kan in woorde geskryf word, of as 'n balkie met merke geteken word.",
        "woorde: '1 cm is 5 m'",
        "balkie: |—5—|—10—|—15—|",
      ),
      tryOut("Jy rek 'n bladsy. Wat gebeur met 'n balkie wat daarop geteken is?", [
        card("dit word saam met alles langer", true, "Ja. Sy merke pas dus nog by die prent."),
        card("dit bly soos dit was", false, "Dit is ink op dieselfde bladsy. Wat doen die bladsy?"),
      ]),
      tryOut("'n Nota sê: '1 cm is 10 m'. Watter balkie sê dieselfde?", [
        card(
          "merke by 1 m, 2 m en 3 m, elk 1 cm uitmekaar",
          false,
          "Een sentimeter langs daardie balkie, en hoeveel meter is dit?",
        ),
        card(
          "merke by 10 m, 20 m en 30 m, elk 1 cm uitmekaar",
          true,
          "Ja. Elke sentimeter is 10 m werd, in die woorde en op die balkie.",
        ),
      ]),
      tell(
        "Nou jou vraag. Is daardie skaal in woorde, of is dit 'n balkie? Toets dit met een sentimeter.",
      ),
    ],
    another: [
      tell("Nog 'n manier: teken 2 cm op 'n rekkie, en trek."),
      tryOut("Jy trek die rekkie tot dit twee keer so lank is. Hoe lank is jou lyn van 2 cm nou?", [
        card("nog 2 cm", false, "Het net die rekker gerek, en nie die ink daarop nie?"),
        card("4 cm", true, "Ja. Wat op die rekkie geteken is, rek saam."),
      ]),
      tell(
        "Nou trek jy so aan die skaal in jou vraag, of lê 'n liniaal daarlangs. Wat sê elke sentimeter?",
      ),
    ],
  },
  {
    kind: "soc-crow-road",
    band: "4-7",
    prompt: "'n By en 'n kewer gaan albei van die kraan na die hek. Wie gaan verder?",
    steps: [
      tell(
        "Daar is twee maniere om tussen twee punte te meet.",
        "die by vlieg oor alles → een reguit lyn",
        "die kewer volg die paadjie → elke draai tel",
      ),
      tryOut("Die paadjie draai om 'n groot boom. Wie voel daardie draai?", [
        card("die kewer", true, "Ja. Draaie maak net die pad langs die paadjie langer."),
        card("die by", false, "Wat maak 'n boom saak vir iets wat daaroor vlieg?"),
      ]),
      tryOut("Jy wil die kewer se pad op 'n tekening meet. Wat gebruik jy?", [
        card(
          "iets wat reguit en styf is",
          false,
          "Lê dit langs die draaie neer. Lê dit op die paadjie?",
        ),
        card("iets sags wat saambuig", true, "Ja. Daarna trek jy dit reguit en meet dit."),
      ]),
      tell(
        "Nou jou vraag. Gaan dit soos die by of soos die kewer? Van watter punt na watter punt?",
      ),
    ],
    another: [
      tell("Nog 'n manier: trek 'n stukkie wol styf tussen twee kolletjies."),
      tryOut("Jy los die wol, en dit lê in krulle tussen die kolletjies. Hoeveel wol is dit nou?", [
        card(
          "net so veel, maar dit kom minder ver",
          true,
          "Ja. Met draaie het jy meer wol vir dieselfde twee kolletjies nodig.",
        ),
        card(
          "dit het meer wol geword",
          false,
          "Jy het dit net gelos. Waar sou meer wol vandaan kom?",
        ),
      ]),
      tell(
        "Nou dink jy aan wol in jou vraag. Is dit styf getrek tussen twee punte, of volg dit draaie?",
      ),
    ],
  },
  {
    kind: "soc-over-border",
    band: "4-7",
    prompt:
      "Julle klas ruil strokiesprente met die klas langsaan. Gaan 'n strokie uit of kom dit in?",
    steps: [
      tell(
        "Dit hang af wie die storie vertel. Staan op een plek, en kyk na die deur.",
        "dit gaan weg van my kant af → uit",
        "dit kom na my kant toe → in",
      ),
      tryOut("Julle klas gee sy strokie weg. Hoe sien die klas langsaan dit?", [
        card("iets kom in", true, "Ja. Een strokie: uit vir julle, en in vir hulle."),
        card("iets gaan uit", false, "Staan in hulle kamer. Watter kant toe beweeg die strokie?"),
      ]),
      tryOut("Nou ruil jy 'n strokie vir 'n pen in jou eie klas. Is dit in of uit?", [
        card(
          "nie een van die twee nie",
          true,
          "Reg. Dit is 'n ruil, maar niks gaan by die kamer uit nie.",
        ),
        card("uit by die kamer", false, "Waar is die strokie ná die ruil?"),
      ]),
      tell("Nou jou vraag. In watter land staan jy? Kom die goedere na jou toe, of gaan dit weg?"),
    ],
    another: [
      tell(
        "Nog 'n manier: teken twee sirkels en een pyl.",
        "die pyl begin hier → hierdie land stuur dit uit",
        "die pyl eindig hier → hierdie land kry dit in",
      ),
      tryOut("Jy teken 'n pyl van Kenia na Frankryk vir rose. Waar staan Frankryk?", [
        card(
          "waar die pyl begin",
          false,
          "Wie het die rose gekweek, en wie het dit in 'n vaas gesit?",
        ),
        card("waar die pyl eindig", true, "Ja. Vir Frankryk kom die rose dus in."),
      ]),
      tell(
        "Nou teken jy die pyl vir jou vraag. Sit jou vinger op die land waaroor dit vra. Begin of einde?",
      ),
    ],
  },
  {
    kind: "soc-fair-trade",
    band: "4-7",
    prompt:
      "'n Serp kos net R10 in die winkel. Iemand het twee dae daaraan gebrei. Wat wil jy weet?",
    steps: [
      tell(
        "'n Prys sê wat jy betaal. Dit sê nie wat die maker gekry het nie.",
        "Het die maker genoeg verdien om van te lewe?",
        "Is die werk veilig, en is die ure draaglik?",
        "Wie dra wat die lae prys uitlaat?",
      ),
      tryOut(
        "Die breier het R8 vir wol betaal, en R5 vir die serp gekry. Hoe het dit met haar gegaan?",
        [
          card("sy het R5 gewen", false, "Trek eers af wat die wol gekos het. Wat bly oor?"),
          card(
            "sy het geld op haar eie werk verloor",
            true,
            "Ja. Iemand het dus vir die lae prys betaal, en dit was sy.",
          ),
        ],
      ),
      tryOut(
        "Die kopers belowe om haar R60 vir elke serp te betaal, vanjaar en volgende jaar. Wat verander?",
        [
          card(
            "sy kan beplan, en koop wat sy nodig het",
            true,
            "Ja. Dan kan haar hele gesin en dorpie dit voel.",
          ),
          card(
            "niks nie, want 'n serp is 'n serp",
            false,
            "Wat kan sy met R60 doen wat sy nie met R5 kon doen nie?",
          ),
        ],
      ),
      tell(
        "Nou jou vraag. Gaan eers na die maker, en dan eers na die winkel. Wat kry of verloor daardie mens?",
      ),
    ],
    another: [
      tell("Nog 'n manier: ruil plekke met die mens wat dit gemaak het."),
      tryOut(
        "Jy werk tot laat in die nag aan klere, en vir die laaste ure kry jy niks. Wat sê jy?",
        [
          card(
            "dit is my ure, en ek wil betaal word",
            true,
            "Ja. Werk wat nie betaal word nie, maak iemand anders ryk.",
          ),
          card("die koper is bly, dus is ek ook", false, "Wat het jy self ná daardie ure?"),
        ],
      ),
      tell("Nou ruil jy plekke met elke mens in jou vraag. Sou jy so goed kon lewe?"),
    ],
  },
  {
    kind: "soc-roots-hold",
    band: "4-7",
    prompt: "Jy trek al die gras teen 'n skuinste uit. Dan giet dit. Wat kry jy die volgende dag?",
    steps: [
      tell(
        "Plante doen baie stil werk. Haal hulle weg, en daardie werk hou op.",
        "blare → breek die val van die reën",
        "wortels → hou die grond bymekaar",
        "dooie blare → verrot en voed weer die grond",
        "takke → 'n huis en kos vir diere",
      ),
      tryOut("Dit giet op jou kaal skuinste. Wat loop af na die paadjie?", [
        card(
          "bruin water vol grond",
          true,
          "Ja. Niks het die grond gehou nie, en niks het die water gerem nie.",
        ),
        card("net helder water", false, "Wat het die grond gehou voor jy die gras uitgetrek het?"),
      ]),
      tryOut("'n Wewer het sy nes in jou enigste boom gehad, en die boom is weg. Wat nou?", [
        card("die voël weef 'n nes in die lug", false, "Waaraan hang 'n nes?"),
        card(
          "die voël moet weg, of hy broei nie",
          true,
          "Ja. Een boom weg, en meer as 'n boom is verlore.",
        ),
      ]),
      tell("Nou jou vraag. Watter stil werk het daar opgehou? Wat volg daaruit?"),
    ],
    another: [
      tell("Nog 'n manier: gooi water op twee skinkborde, een met gras en een met kaal grond."),
      tryOut("Jy hou albei skinkborde skeef. Van watter een loop die water stadig af?", [
        card("die een met gras", true, "Ja. Die gras rem dit, en party sink in."),
        card("die kaal een", false, "Wat kan die water op kaal grond rem?"),
      ]),
      tell("Nou gooi jy die water oor jou vraag. Wat hou dit daar terug, en wat gaan saam?"),
    ],
  },
  {
    kind: "soc-move-to-town",
    band: "4-7",
    prompt:
      "Voëls verlaat 'n droë vlei en vlieg na 'n vol dam. Twee dinge het hulle laat gaan. Watter twee?",
    steps: [
      tell(
        "Wie trek, het redes aan albei kante.",
        "moeilikheid by die ou plek → dit stoot jou weg",
        "iets goeds by die nuwe plek → dit trek jou",
        "op die land = baie oop grond, mense ver uitmekaar",
        "in die stad = naby mekaar, baie strate",
      ),
      tryOut("Die vlei is droog. Stoot dit die voëls weg, of trek dit hulle nader?", [
        card("dit stoot hulle weg", true, "Ja. Dit is iets by die plek wat hulle verlaat."),
        card("dit trek hulle nader", false, "Is die droë vlei die ou plek, of die nuwe een?"),
      ]),
      tryOut("Jy ry 'n uur lank en sien net beeste en twee hekke. Waar is jy?", [
        card("in die stad", false, "Hoeveel strate het jy in daardie uur gesien?"),
        card(
          "op die land, op die platteland",
          true,
          "Ja. Daar is baie oop grond tussen die mense.",
        ),
      ]),
      tell("Nou jou vraag. Hoe lyk dit daar? Is daardie rede by die ou plek, of by die nuwe een?"),
    ],
    another: [
      tell("Nog 'n manier: pak 'n tas, en skryf twee briewe."),
      tryOut("Jy skryf aan die ou plek: 'Ek het weggegaan omdat ...' Wat kom daar?", [
        card(
          "daar geen werk meer was nie",
          true,
          "Ja. En in die ander brief: 'Ek het gekom omdat ...'",
        ),
        card(
          "die nuwe skool so naby is",
          false,
          "Gaan dit oor die plek wat jy verlaat het, of die een waarheen jy gekom het?",
        ),
      ]),
      tell("Nou skryf jy albei briewe vir jou vraag. Watter sin hoort in watter brief?"),
    ],
  },
  {
    kind: "soc-earth-inside",
    band: "4-7",
    prompt: "Niemand was nog ooit in die middel van die Aarde nie. Hoe kan jy dit tog voorstel?",
    steps: [
      tell(
        "Dink aan 'n perske, en gaan van buite af in.",
        "die skil → dun, en ons woon daarop",
        "die vleis → die dikste van almal, warm, beweeg baie stadig",
        "die pit → metaal, in twee dele",
        "die buitenste deel van die pit vloei, die middel nie",
      ),
      tryOut("Jy sny die perske deur. Wat neem die meeste plek op?", [
        card("die skil", false, "Jy kan dit met jou naels aftrek. Wat is daaronder?"),
        card("die vleis", true, "Ja. Die skil is net 'n baie dun lagie daarom."),
      ]),
      tryOut("Die heel middel is die warmste, maar dit is solied. Wat hou die metaal bymekaar?", [
        card("alles bo dit druk daarop", true, "Ja. Soveel gewig druk die metaal styf vas."),
        card("die koue daar onder", false, "Dit word warmer as jy ingaan. Wat rus op die middel?"),
      ]),
      tell("Nou jou vraag. Teken die perske. Begin by die skil, en gaan stap vir stap in."),
    ],
    another: [
      tell("Nog 'n manier: ry in 'n hysbak af na die middel, en roep uit wat jy sien."),
      tryOut("Die hysbak het pas van ons voete af weggetrek. Wat gaan eerste verby, en hoe lank?", [
        card(
          "rots waarop ons staan, net vir 'n oomblik",
          true,
          "Ja. Daarna kom 'n baie lang rit deur warm rots.",
        ),
        card(
          "vloeibare metaal, ure lank",
          false,
          "Dit is baie dieper. Wat is reg onder jou skoene?",
        ),
      ]),
      tell("Nou ry jy met die hysbak in jou vraag. Is jy bo, in die lang deel of naby die middel?"),
    ],
  },
  {
    kind: "soc-plates-meet",
    band: "4-7",
    prompt: "'n Groot pot dik pap kook stadig, met stukke vel bo-op. Waar sien jy beweging?",
    steps: [
      tell(
        "Die grond is soos daardie stukke vel. Hulle lê op iets warms wat stadig beweeg.",
        "twee stukke druk → een gaan onder in, of hulle vou op",
        "twee stukke skei → warm goed styg in die gaping op",
        "twee stukke skuur verby → hulle haak vas, en ruk dan",
      ),
      tryOut("Waar op die pot gebeur die meeste?", [
        card(
          "by die rande van die stukke",
          true,
          "Ja. In die middel van 'n groot stuk bly dit meestal stil.",
        ),
        card("in die middel van elke stuk", false, "Waar raak, haak en skeur die stukke?"),
      ]),
      tryOut("Wat laat die stukke vel beweeg?", [
        card(
          "hulle besluit dit self",
          false,
          "Haal die pot van die hitte af. Wat doen die stukke dan?",
        ),
        card("die warm pap wat onder hulle draai", true, "Ja. Hitte van onder af dra hulle saam."),
      ]),
      tell(
        "Nou jou vraag. Is daar 'n rand daar? Druk die stukke, skei hulle of skuur hulle verby mekaar?",
      ),
    ],
    another: [
      tell("Nog 'n manier: lê twee velle papier teen mekaar op 'n tafel."),
      tryOut("Jy stoot hulle stadig na mekaar toe. Waar buig hulle?", [
        card("waar hulle ontmoet", true, "Ja. En jy voel 'n ruk as hulle skielik glip."),
        card("by die punte ver weg", false, "Kyk waar jou twee velle aan mekaar raak."),
      ]),
      tell("Nou skuif jy die twee velle soos die plate in jou vraag. Wat gaan oop, vou of glip?"),
    ],
  },
  {
    kind: "soc-in-minus-out",
    band: "4-7",
    prompt: "Mense kom by een deur van 'n saal in en gaan by die ander uit. Raak dit voller?",
    steps: [
      tell(
        "Een deur alleen sê niks. Kyk na die verskil.",
        "in → babas wat gebore word, mense wat hierheen trek",
        "uit → mense wat sterf, mense wat wegtrek",
        "in minus uit → hoeveel voller dit raak",
      ),
      tryOut("In 'n uur kom 50 in en gaan 42 uit. Wat gebeur in die saal?", [
        card("92 mense meer", false, "Het dié wat uitgegaan het, dit ook voller gemaak?"),
        card("8 mense meer", true, "Ja. Ons trek af wat uitgegaan het."),
      ]),
      tryOut("Saal A: 90 in en 85 uit. Saal B: 30 in en 10 uit. Watter een word vinniger vol?", [
        card(
          "saal A, want 90 is die meeste",
          false,
          "Werk eers albei verskille uit. Wat bly in A agter?",
        ),
        card("saal B", true, "Ja. B kry 20 meer, en A net 5."),
      ]),
      tell("Nou jou vraag. Wat kom in, wat gaan uit, en wat is die verskil?"),
    ],
    another: [
      tell("Nog 'n manier: dink aan 'n bad met die kraan oop en die prop uit."),
      tryOut("Die kraan loop soos voorheen, maar die propgat word wyer. Wat doen die water?", [
        card(
          "dit styg stadiger, of dit sak",
          true,
          "Ja. Daarvoor hoef jy nie eens aan die kraan te raak nie.",
        ),
        card("dit styg vinniger", false, "Wat gaan nou vinniger uit?"),
      ]),
      tell(
        "Nou soek jy die kraan en die propgat in jou vraag. Watter een het verander? Wat doen die water?",
      ),
    ],
  },
  {
    kind: "soc-average-life",
    band: "4-7",
    prompt:
      "Die flitse van een fabriek brand gemiddeld 10 uur lank. Gaan elke flits ná presies 10 uur uit?",
    steps: [
      tell(
        "'n Gemiddelde sit baie verskillende getalle in een getal.",
        "4 h, 9 h, 17 h → saam 30 h",
        "30 h oor 3 flitse verdeel → 10 h",
        "Nie een van hulle het presies 10 uur gebrand nie.",
      ),
      tryOut("Iemand sê: 'Die gemiddelde is 10, dus brand geen flits langer nie.' Is dit reg?", [
        card("ja, 10 is die einde", false, "Kyk na die derde flits. Hoe lank het dit gebrand?"),
        card(
          "nee, party brand baie langer",
          true,
          "Reg. Ander brand korter, en so maak dit gelyk.",
        ),
      ]),
      tryOut(
        "Volgende jaar gaan baie meer flitse al op die eerste dag uit. Wat gebeur met die gemiddelde?",
        [
          card("dit daal", true, "Ja. Baie kort tye trek dit af, al bly die goeies goed."),
          card("dit bly 10", false, "Sit 'n paar nulle in die som en verdeel weer."),
        ],
      ),
      tell("Nou jou vraag. Wat is getel? Watter mense trek daardie getal op of af?"),
    ],
    another: [
      tell("Nog 'n manier: sit blokkies in stapels, en maak al die stapels ewe hoog."),
      tryOut("Stapels van 2, 5 en 8. Jy maak hulle ewe hoog. Hoe hoog is elkeen?", [
        card("5 blokkies", true, "Ja. 5 is die gemiddelde, maar daar was ook 'n 2 en 'n 8."),
        card("8 blokkies", false, "Het jy genoeg blokkies vir drie stapels van 8?"),
      ]),
      tell(
        "Nou sien jy die stapels in jou vraag. Is daar meer baie lae stapels, of minder? Wat doen die gemiddelde?",
      ),
    ],
  },
  {
    kind: "soc-fewer-die",
    band: "4-7",
    prompt:
      "'n Dorp sit 'n lig by 'n donker kruising. 'n Jaar later kry minder mense seer. Hoe het dit gewerk?",
    steps: [
      tell(
        "Maak 'n ketting, en sê 'dus' tussen die skakels.",
        "iets nuuts → dus word 'n gevaar kleiner",
        "→ dus word minder mense siek of sterf minder",
        "→ dus leef mense langer, en is daar meer mense",
      ),
      tryOut("Die lig skyn. Wat is die volgende skakel in die ketting?", [
        card(
          "dus sien bestuurders wie oorstap",
          true,
          "Ja. Die volgende skakel moet uit die vorige een volg.",
        ),
        card("dus word meer babas gebore", false, "Wat verander 'n lig by 'n kruising eerste?"),
      ]),
      tryOut("As minder mense sterf en net so baie gebore word, wat gebeur met die getal mense?", [
        card("dit groei vinniger", true, "Ja. Meer mense bly, dus is daar meer."),
        card(
          "dit word kleiner",
          false,
          "Wie val uit die telling? Is dit nou meer of minder mense?",
        ),
      ]),
      tell("Nou jou vraag. Maak die ketting skakel vir skakel. Is daar 'n sprong sonder 'n 'dus'?"),
    ],
    another: [
      tell("Nog 'n manier: draai dit om, en haal die goeie ding weg."),
      tryOut("Die lig breek, en dit bly 'n jaar lank donker. Wat verwag jy?", [
        card("meer mense kry weer seer", true, "Ja. So weet jy wat die lig al die tyd gedoen het."),
        card(
          "niemand kom dit agter nie",
          false,
          "Wat het die bestuurders gesien voor daar 'n lig was?",
        ),
      ]),
      tell(
        "Nou haal jy elke ding in jou vraag weg. Sou meer mense siek word, of sou niks verander nie?",
      ),
    ],
  },
  {
    kind: "soc-visit-nature",
    band: "4-7",
    prompt:
      "Honderd besoekers per dag wil jou geheime waterval sien. Waaroor wil jy eers saamstem?",
    steps: [
      tell(
        "Sit twee dinge op die skaal, en vra dan wie dit doen.",
        "Bly die natuur heel, of word dit beter?",
        "Kry die mense wat daar woon, iets daaruit?",
        "bure wat saam vir die natuur werk, of gaste wat betaal?",
      ),
      tryOut("'n Maatskappy van ver af bou 'n groot parkeerplek bo-op die fontein. Wat is fout?", [
        card(
          "niks nie, want gaste moet parkeer",
          false,
          "Kyk na die fontein, en dan wie die geld kry.",
        ),
        card(
          "die natuur verloor, en die mense daar ook",
          true,
          "Ja. Dit slaag nie een van die twee vrae nie.",
        ),
      ]),
      tryOut(
        "Nog 'n plan: min gaste, 'n paadjie van planke, en mense van die dorpie wys die pad. Slaag dit?",
        [
          card("ja, albei vrae", true, "Ja. Die varings bly heel, en die dorpie verdien daaruit."),
          card(
            "nee, want gaste is altyd sleg",
            false,
            "Kyk na die plante, en wie die pad wys. Wat loop verkeerd?",
          ),
        ],
      ),
      tell(
        "Nou jou vraag. Die natuur: heel of beskadig? Die mense daar: wen of verloor? Gaste, of bure?",
      ),
    ],
    another: [
      tell("Nog 'n manier: kom ná tien jaar terug. Wat kry jy?"),
      tryOut("Hulle het die bome vir 'n uitsig afgekap. Wat kry jy ná tien jaar?", [
        card(
          "minder voëls, en dan minder gaste",
          true,
          "Ja. Dit waarvoor mense gekom het, is opgebruik.",
        ),
        card("meer voëls as ooit", false, "Waar sou hulle nou sit en nes maak?"),
      ]),
      tell("Nou kyk jy tien jaar vooruit in jou vraag. Wat is nog daar, en wie is bly daaroor?"),
    ],
  },
  {
    kind: "soc-why-fence",
    band: "4-7",
    prompt:
      "In 'n hoek van die skoolterrein staan 'n bord: 'Los hierdie gras. Lewerikke broei hier.' Hoekom daar?",
    steps: [
      tell(
        "Soek drie dinge: wat daar leef, wat dit skade doen, en wat die skade keer.",
        "wat daar leef → lewerikke op die grond",
        "wat skade doen → voete en grassnyers",
        "wat dit keer → 'n bord, 'n tou, 'n reël",
      ),
      tryOut("Hoekom staan die bord nie by die parkeerplek nie?", [
        card(
          "geen lewerik broei daar nie",
          true,
          "Ja. Ons beskerm die plek waar die ding self is.",
        ),
        card("niemand kan daar lees nie", false, "Waarvoor is die bord? Waar is die neste?"),
      ]),
      tryOut("Honde is die moeilikheid, en nie voete nie. Wat help nou?", [
        card(
          "'n bord vir die grassnyer",
          false,
          "Jaag die grassnyer die lewerikke? Die antwoord moet by die probleem pas.",
        ),
        card(
          "'n reël: honde hier aan 'n leiband",
          true,
          "Ja. Kry eers wat skade doen, en kies dan wat dit keer.",
        ),
      ]),
      tell(
        "Nou jou vraag. Wat leef daar, wat doen dit skade, en watter antwoord pas by daardie skade?",
      ),
    ],
    another: [
      tell("Nog 'n manier: jy bewaar Ouma se laaste blik beskuit vir die hele familie."),
      tryOut("Wat doen jy sodat daar volgende week nog beskuit is?", [
        card(
          "sluit dit toe, sodat niemand ooit kry nie",
          false,
          "Waarvoor is dit dan? Mense mag dit gebruik, maar hoe?",
        ),
        card(
          "almal kry 'n paar, en ons bak weer",
          true,
          "Ja. Sorg daarvoor, gebruik min, en laat dit weer aankom.",
        ),
      ]),
      tell("Nou dink jy so aan jou vraag. Wat wil mense vir later hou, en hoe?"),
    ],
  },
  {
    kind: "soc-living-source",
    band: "4-7",
    prompt: "Jy wil alles oor 'n vissersdorpie weet. Lees jy, grawe jy, of gaan bly jy daar?",
    steps: [
      tell(
        "Elke pad gee iets anders.",
        "goed wat in die grond agterbly → kan baie, baie oud wees",
        "wat iemand geskryf het → net van toe mense dit geskryf het",
        "mense wat nou daar woon → gaan saam, kyk en luister",
      ),
      tryOut("Jy bly 'n maand in die dorpie en gaan saam op die bote uit. By wie leer jy?", [
        card("by mense wat nou leef", true, "Ja. Jy sien wat hulle doen en hoor wat hulle sê."),
        card("by bene in die grond", false, "Wie sit langs jou in die boot?"),
      ]),
      tryOut(
        "'n Vishoek van been lê in die sand. Die eerste boek oor die dorpie kom baie later. Wat is ouer?",
        [
          card("die boek", false, "Wie kon oor die dorpie skryf voor iemand daar kon skryf?"),
          card("die vishoek", true, "Ja. Dinge kan baie ouer wees as die eerste woorde daaroor."),
        ],
      ),
      tell(
        "Nou jou vraag. Lees iemand daar, grawe iemand daar, of leef iemand saam met die mense?",
      ),
    ],
    another: [
      tell("Nog 'n manier: kyk in die sak van die een wat wil weet."),
      tryOut("In die sak is 'n pen, 'n notaboek en 'n slaapmat. Wat is die plan?", [
        card(
          "om by mense te bly en neer te skryf wat gebeur",
          true,
          "Ja. Die sak wys watter pad gekies is.",
        ),
        card("om 'n diep gat te grawe", false, "Is daar 'n graaf in die sak?"),
      ]),
      tell(
        "Nou pak jy die sak vir elke mens in jou vraag. 'n Graaf, 'n biblioteekkaart of 'n slaapmat?",
      ),
    ],
  },
  {
    kind: "soc-share-hunt",
    band: "4-7",
    prompt:
      "Ses maats kampeer sonder 'n yskas. Vandag vang een 'n vis so lank soos 'n arm. Wat nou?",
    steps: [
      tell(
        "Dink twee dae vooruit.",
        "vandag → een het te veel, vyf het niks",
        "môre → die res van die vis is sleg",
        "oormôre → iemand anders vang een, of niemand nie",
      ),
      tryOut("Die maat eet alleen en steek die res weg. Môre vang hy niks. Wie help hom?", [
        card("almal, met graagte", false, "Hoe het hulle gister gevoel toe hulle niks kry nie?"),
        card("dalk niemand nie", true, "Ja. Om vandag te gee is dus later ook hulp vir jouself."),
      ]),
      tryOut("Almal weet vooraf hoe elke vangs verdeel word. Wat spaar dit hulle?", [
        card(
          "'n stryery by elke ete",
          true,
          "Ja. Niemand hoef te wonder of dit regverdig sal wees nie.",
        ),
        card(
          "die werk om vis te vang",
          false,
          "Hulle moet nog visvang. Wat gebeur nie meer by aandete nie?",
        ),
      ]),
      tell("Nou jou vraag. Wat sou in so 'n groep gebeur as een mens alles hou?"),
    ],
    another: [
      tell("Nog 'n manier: speel dit met ses bekers en 'n sak boontjies."),
      tryOut(
        "Elke dag kry 'n ander beker al die boontjies. Hoe maak jy seker dat geen beker leeg bly nie?",
        [
          card(
            "gooi elke keer 'n paar in elke beker",
            true,
            "Ja. Dan maak dit nie saak wie se beurt gelukkig was nie.",
          ),
          card(
            "gee die sterkste beker die meeste",
            false,
            "Kyk na die swak bekers op die dae tussenin.",
          ),
        ],
      ),
      tell("Nou lê jy die boontjies vir jou vraag. Wie kry, en wat bly daardeur weg?"),
    ],
  },
  {
    kind: "soc-lent-land",
    band: "4-7",
    prompt: "Jy het 'n biblioteekboek by die huis. Mag jy dit lees? Mag jy dit verkoop?",
    steps: [
      tell(
        "Om iets te mag gebruik, is nie dieselfde as om dit te besit nie.",
        "gebruik → ek mag daarmee werk of dit lees",
        "besit → ek mag dit ook verkoop",
        "gebruik → as ek klaar is, gaan dit terug vir ander",
      ),
      tryOut("Jy trek na 'n ander dorp. Wat gebeur met die biblioteekboek?", [
        card(
          "dit gaan terug, en iemand anders kry dit",
          true,
          "Ja. Dit was vir almal daar, en jou beurt is verby.",
        ),
        card(
          "dit is myne, want ek het dit gelees",
          false,
          "Wie het die boek vir al die lesers bewaar?",
        ),
      ]),
      tryOut("Wie se boeke is dit in so 'n biblioteek?", [
        card(
          "dit behoort aan al die lesers saam",
          true,
          "Ja. En een mens sorg dat elkeen 'n beurt kry.",
        ),
        card(
          "dit behoort aan wie die vinnigste lees",
          false,
          "Neem 'n vinnige leser die boeke vir altyd huis toe?",
        ),
      ]),
      tell(
        "Nou jou vraag. Was dit om te gebruik of om te besit? Wie het gesorg dat almal 'n beurt kry?",
      ),
    ],
    another: [
      tell("Nog 'n manier: dink aan die sokkerveld by die skool."),
      tryOut("Jou span speel elke Vrydag daar. Wat mag jou span nie doen nie?", [
        card("daarop hardloop", false, "Daarvoor gebruik julle dit. Wat mag net 'n eienaar doen?"),
        card(
          "'n stuk daarvan verkoop",
          true,
          "Reg. Julle het 'n beurt daarop, maar dit is nie julle s'n nie.",
        ),
      ]),
      tell(
        "Nou dink jy so aan elke ding in jou vraag. Wie mag dit gebruik, en wie mag dit verkoop?",
      ),
    ],
  },
  {
    kind: "soc-side-by-side",
    band: "4-7",
    prompt: "Twee klubs deel twintig jaar lank een sportveld. Wat kry jy aan die einde?",
    steps: [
      tell(
        "Mense wat 'n plek deel, bly nie vreemdelinge nie. Soek 'n paar dinge.",
        "hulle gee wat hulle het vir wat hulle nodig het",
        "elkeen leer by die ander",
        "party gaan oor, of begin saam 'n gesin",
        "en soms is daar moeilikheid",
      ),
      tryOut("Albei klubs wil die veld Saterdag hê. Wat gebeur daar?", [
        card("nou en dan moeilikheid", true, "Ja. Dit hoort ook by naby mekaar woon."),
        card(
          "hulle sien mekaar nooit nie",
          false,
          "Hulle gebruik elke week dieselfde hek en dieselfde kraan.",
        ),
      ]),
      tryOut("Ná twintig jaar het een klub spelers van albei. Wat wys dit?", [
        card(
          "die ander klub het in 'n week verdwyn",
          false,
          "Hoe lank het dit gevat, en wie speel nog daar?",
        ),
        card(
          "mense het stadig deel van mekaar se lewe geword",
          true,
          "Ja. Dit het bietjie vir bietjie gegaan, nie in een dag nie.",
        ),
      ]),
      tell(
        "Nou jou vraag. Wat kon elke groep gee? Wat het goed gegaan, wat was moeilik, en hoe vinnig was dit?",
      ),
    ],
    another: [
      tell("Nog 'n manier: hou 'n jaar lank die hekkie tussen twee tuine dop."),
      tryOut(
        "In die lente gaan 'n bak tamaties deur, en in die winter kom 'n sak hout terug. Wat is dit?",
        [
          card(
            "elkeen gee wat die ander nodig het",
            true,
            "Ja. Niemand het alles nie, en so bly die hekkie besig.",
          ),
          card(
            "hulle praat nooit met mekaar nie",
            false,
            "Wie het die tamaties en die hout deur die hekkie gedra?",
          ),
        ],
      ),
      tell(
        "Nou staan jy by die hekkie in jou vraag. Wat gaan deur, wie gaan deur, en waaroor stry hulle?",
      ),
    ],
  },
  {
    kind: "soc-homestead",
    band: "4-7",
    prompt: "Jou gesin en jou oom se gesin kampeer in die natuur. Hoe slaan julle die tente op?",
    steps: [
      tell(
        "Vra twee dinge oor die plan.",
        "Wat is ons die meeste werd? → hou dit waar almal dit sien",
        "Wie hoort bymekaar? → slaap naby mekaar",
        "Een tent, 'n kring tente, 'n paar kringe: dit groei.",
      ),
      tryOut("Snags hoor julle bobbejane. Waar kom die kis met al die kos?", [
        card("in die middel van die kring", true, "Ja. Daar kan almal dit uit elke tent dophou."),
        card("ver weg agter die bosse", false, "Wie sou dit hoor as die bobbejane kom?"),
      ]),
      tryOut("'n Week later staan nog drie kringe tente naby julle. Wat noem jy dit alles saam?", [
        card("een tent", false, "Tel die tente. Is dit die kleinste deel, of baie meer?"),
        card("'n hele kamp", true, "Ja. Klein dele saam maak iets groters met sy eie naam."),
      ]),
      tell(
        "Nou jou vraag. Wat was vir daardie mense die meeste werd? En watter deel pas binne watter?",
      ),
    ],
    another: [
      tell("Nog 'n manier: teken kringe in mekaar, met die kleinste eerste."),
      tryOut("Jy teken 'n bed, 'n tent daarom, en 'n kring tente daarom. Wat teken jy volgende?", [
        card("iets wat baie sulke kringe in het", true, "Ja. Elke nuwe kring hou al die voriges."),
        card("'n kleiner bed", false, "Gaan jy in of uit? Die kringe word groter."),
      ]),
      tell("Nou teken jy die kringe vir jou vraag. Wat lê heel in die middel, en wat kom daarom?"),
    ],
  },
  {
    kind: "soc-river-year",
    band: "4-7",
    prompt:
      "Elke Januarie staan Ouma se lae land onder water, en daarna is dit die beste land van almal. Hoe so?",
    steps: [
      tell(
        "Stap deur die jaar, en vra by elke stop: wat kan mense nou doen?",
        "water oor die land → geen skoffel nie, ander werk",
        "water gaan weg → sagte, ryk modder bly agter",
        "plante groei en word ryp → bring die kos in",
      ),
      tryOut("Dit is Januarie, en die land is 'n meer. Wat doen Ouma?", [
        card(
          "sy skoffel die land",
          false,
          "Kan jy 'n meer skoffel? Wat kan sy op droë grond doen?",
        ),
        card(
          "sy maak haar dak reg en help ander",
          true,
          "Ja. As een werk rus, het mense tyd vir 'n ander.",
        ),
      ]),
      tryOut("Jy sit 'n papierbootjie op 'n rivier. Watter kant toe gaan dit vanself?", [
        card(
          "met die stroom, af na die see",
          true,
          "Ja. Om weer op te kom het jy wind, spane of 'n tou nodig.",
        ),
        card("teen die stroom op", false, "Dra water jou op, of af?"),
      ]),
      tell(
        "Nou jou vraag. Watter tyd van die jaar is dit, of waarheen gaan hulle? Wat gee die rivier?",
      ),
    ],
    another: [
      tell("Nog 'n manier: haal die rivier weg, en kyk wat oorbly."),
      tryOut("Ouma se rivier droog vir altyd op. Wat verloor sy eerste?", [
        card("net 'n mooi uitsig", false, "Wat het die rivier elke jaar op haar land agtergelaat?"),
        card(
          "water en die ryk modder vir haar plante",
          true,
          "Ja. En daarna die kos, die vis en die reise per boot.",
        ),
      ]),
      tell("Nou haal jy die rivier uit jou vraag. Wat is daar weg, en wat sou mense nog hê?"),
    ],
  },
  {
    kind: "soc-few-at-top",
    band: "4-7",
    prompt:
      "'n Groot seilskip het een kaptein en tagtig matrose. Wie gaan sit en skryf die kos op?",
    steps: [
      tell(
        "Vra twee dinge oor elke groep aan boord.",
        "Wie gee bevele, en wie voer dit uit?",
        "Hoeveel van hulle is daar?",
        "bo: een mens → dan 'n paar helpers",
        "→ dan wie kan lees en tel → dan die baie",
      ),
      tryOut("Daar is tagtig matrose en een kaptein. Waar is die meeste mense?", [
        card("heel bo", false, "Hoeveel kapteins het een skip?"),
        card(
          "heel onder",
          true,
          "Ja. Daardie baie doen die swaar werk wat almal laat eet en vaar.",
        ),
      ]),
      tryOut("Iemand moet neerskryf hoeveel sakke aan boord kom. Wat moet daardie mens kan doen?", [
        card(
          "lees, skryf en tel",
          true,
          "Ja. Min mense kon dit lank gelede doen, en daarom was dit belangrik.",
        ),
        card("teen die mas opklim", false, "Hoe sou klim met 'n lys van sakke help?"),
      ]),
      tell(
        "Nou jou vraag. Sit elke groep op sy trap. Wie regeer, wie help, wie skryf, wie werk met hulle hande?",
      ),
    ],
    another: [
      tell("Nog 'n manier: volg een sak meel deur die skip."),
      tryOut("Wie het dit gedra, wie het dit neergeskryf, en wie het besluit wat daarmee gebeur?", [
        card("drie verskillende mense", true, "Ja. Elkeen het sy eie plek op die trappe gehad."),
        card("die kaptein het alles alleen gedoen", false, "Sou hy self tagtig sakke dra?"),
      ]),
      tell("Nou volg jy een sak in jou vraag. Deur wie se hande gaan dit, van onder tot bo?"),
    ],
  },
  {
    kind: "soc-fair-vote",
    band: "4-7",
    prompt:
      "Julle klas stem: 'n uitstappie na die dam of na die museum. Hoe maak julle dit regverdig?",
    steps: [
      tell(
        "Toets die stemming met vier vrae.",
        "Tel almal ewe veel?",
        "Kan niemand sien of straf wat ek gekies het nie?",
        "Tel iemand wat niks daaruit kry nie?",
        "Mag ons volgende keer weer dink?",
      ),
      tryOut(
        "Die klas moet sy keuse uitroep, en die grootste seun staar elkeen aan. Wat loop verkeerd?",
        [
          card("mense roep uit wat hy wil hê", true, "Ja. Wie bang is, kies nie meer vry nie."),
          card(
            "niks nie, want almal het 'n beurt gehad",
            false,
            "Sou jy reg langs hom iets anders uitroep?",
          ),
        ],
      ),
      tryOut("Wie moet die briefies tel?", [
        card(
          "die een wat na die dam wil gaan",
          false,
          "Wat kan daardie mens doen as die museum meer kry?",
        ),
        card(
          "iemand wat nie saamgaan nie",
          true,
          "Ja. Daardie mens kry niks uit een van die antwoorde nie.",
        ),
      ]),
      tell(
        "Nou jou vraag. Stel die vier vrae daaraan. Wie besluit, en mag mense sê wat hulle dink?",
      ),
    ],
    another: [
      tell("Nog 'n manier: breek een reël, en kyk wie word kwaad."),
      tryOut("Vanjaar se wenners sê: 'Ons wen volgende jaar ook, sonder briefies.' Wat is weg?", [
        card(
          "die kans om weer te kies",
          true,
          "Ja. Sonder 'n volgende keer hoef niemand meer na jou te luister nie.",
        ),
        card("niks belangriks nie", false, "Sê nou jy wil volgende jaar na die museum gaan?"),
      ]),
      tell("Nou breek jy die reël in elke antwoord van jou vraag. Sou die mense nog kies?"),
    ],
  },
  {
    kind: "soc-body-learns",
    band: "4-7",
    prompt: "'n Doelwagter oefen heelweek met sagte skote. Saterdag kom 'n harde een. Wat nou?",
    steps: [
      tell(
        "Die liggaam kan ook oefen, voor die regte ding kom.",
        "iets baie swakkers wat daarna lyk → oefening",
        "die liggaam onthou hoe dit lyk",
        "die regte siekte kom → die liggaam is gereed",
      ),
      tryOut("Wanneer help die oefening die doelwagter die meeste?", [
        card(
          "voor die wedstryd",
          true,
          "Ja. Dit is dus nie medisyne vir iemand wat al siek is nie.",
        ),
        card("ná die wedstryd", false, "Dan is die bal klaar in die net."),
      ]),
      tryOut("Elke span kry 'n doelwagter wat daardie skoot keer. Wat gebeur met die skoot?", [
        card("dit gaan al hoe meer in", false, "Wie laat dit nog deur?"),
        card(
          "dit gaan amper nooit in nie, en mense los dit",
          true,
          "Ja. Wat nêrens 'n oop doel kry nie, kan verdwyn.",
        ),
      ]),
      tell(
        "Nou jou vraag. Wat was die oefening daar, en wanneer was dit: voor die siekte, of daarna?",
      ),
    ],
    another: [
      tell(
        "Nog 'n manier: teken twee lyne van dae.",
        "lyn 1:  oefening → siekte kom → ?",
        "lyn 2:  siekte kom → ?",
      ),
      tryOut("Op watter lyn weet die liggaam al wat om te doen?", [
        card("op lyn 1", true, "Ja. Dit het die siekte geken voor die siekte gekom het."),
        card("op lyn 2", false, "Op daardie lyn sien die liggaam dit vir die eerste keer."),
      ]),
      tell("Nou sit jy die mense van jou vraag op 'n lyn. Wat het hulle liggame al geken?"),
    ],
  },
  {
    kind: "soc-too-small-to-see",
    band: "4-7",
    prompt:
      "Jy maak twee blompotte vol skoon grond. Later is een vol onkruid. Waar kom dit vandaan?",
    steps: [
      tell(
        "Iets kan te klein vir jou oë wees, en tog baie doen.",
        "dit kom in → met wind, hande of gereedskap",
        "dit groei daar → dan sien ons wat dit doen",
        "mense kan dit dus: sien, keer of doodmaak",
      ),
      tryOut(
        "Een pot het 'n glasplaat oor gehad, en daar het geen onkruid opgekom nie. Wat wys dit?",
        [
          card(
            "die grond maak self onkruid",
            false,
            "Albei potte het dieselfde grond gehad. Wat was anders?",
          ),
          card(
            "die onkruidsaad het ingewaai",
            true,
            "Ja. Die glas was die enigste verskil, dus het dit van buite gekom.",
          ),
        ],
      ),
      tryOut(
        "Lank gelede het niemand 'n sterk vergrootglas gehad nie. Wat kon mense nie weet nie?",
        [
          card(
            "dat piepklein saadjies op hulle hande lê",
            true,
            "Ja. Hulle kon dus nie weet hoekom skoon hande help nie.",
          ),
          card("dat onkruid groen is", false, "Dit sien jy met jou eie oë. Wat sien jy nie?"),
        ],
      ),
      tell(
        "Nou jou vraag. Wat is die piepklein ding daar? Hoe het dit ingekom, en wat het mense toe daarvan geweet?",
      ),
    ],
    another: [
      tell("Nog 'n manier: wees 'n speurder, en verander net een ding."),
      tryOut("Jy wil weet of dit jou hande is wat die saad bring. Wat doen jy?", [
        card(
          "een pot met gewaste hande, een daarsonder",
          true,
          "Ja. Al die res bly dieselfde, dus sê die verskil dit vir jou.",
        ),
        card("raai, en vra wie stem saam", false, "Kan baie mense saam ook verkeerd raai?"),
      ]),
      tell(
        "Nou wees jy die speurder in jou vraag. Wat was anders tussen die twee, en wat volg daaruit?",
      ),
    ],
  },
  {
    kind: "soc-do-or-have",
    band: "4-7",
    prompt:
      "Amina fluit soos 'n voël, en sy het 'n silwer fluitjie. Watter een kan niemand by haar wegneem nie?",
    steps: [
      tell(
        "Vra oor elke ding: hoe het dit by jou gekom?",
        "iemand het dit gekoop of gegee → ek het dit",
        "dit is maar net so (my ouderdom, my straat) → ek het dit",
        "ek oefen dit, doen dit of wys dit → ek kan dit doen",
      ),
      tryOut("Sy verloor die silwer fluitjie. Wat het sy nog?", [
        card("niks nie", false, "Wat kan haar mond sonder die fluitjie doen?"),
        card("haar eie gefluit", true, "Ja. Dit gaan oral saam met haar, sonder enige ding."),
      ]),
      tryOut(
        "Sy het haar boetie weke lank een deuntjie leer fluit. Niemand het hande geklap nie. Het sy iets gedoen?",
        [
          card(
            "ja, dit was haar eie moeite",
            true,
            "Ja. Dit het nie 'n beker of 'n groot skare nodig om te tel nie.",
          ),
          card("nee, want sy het niks gewen nie", false, "Wie het week ná week daarvoor gewerk?"),
        ],
      ),
      tell("Nou jou vraag. Het die mens dit gedoen, of het die mens dit gekry of gehad?"),
    ],
    another: [
      tell("Nog 'n manier: trek na 'n eiland, met niks in jou hande nie."),
      tryOut("Jy het 'n pet, 'n sak en 'n manier om mense te laat lag. Wat kom saam?", [
        card("die pet", false, "Jou hande is leeg. Wat het geen hande nodig nie?"),
        card("mense laat lag", true, "Ja. Dit is in jou, en nie in jou sak nie."),
      ]),
      tell(
        "Nou jou vraag. Wat gaan saam na die eiland omdat die mens dit geoefen of self reggekry het?",
      ),
    ],
  },
  {
    kind: "soc-now-or-one-day",
    band: "4-7",
    prompt:
      "Ravi bak platbrood, is mal oor flieks van die see, en wonder oor later. Is dit drie keer dieselfde?",
    steps: [
      tell(
        "Drie dinge, en drie verskillende vrae.",
        "kan → werk dit vandag?",
        "hou daarvan → gaan jy terug, al vra niemand jou nie?",
        "eendag dalk → kan dit later werk, as jy aanhou?",
      ),
      tryOut("Ravi kyk elke fliek oor die see, maar hy kan nie swem nie. Wat is dit?", [
        card("iets wat hy kan doen", false, "Kan hy dit vandag doen, of kyk hy graag daarna?"),
        card(
          "iets waarvan hy hou",
          true,
          "Ja. Jy kan mal wees oor iets wat jy nog nie kan doen nie.",
        ),
      ]),
      tryOut(
        "Hy neem swemlesse, sodat hy dalk eendag 'n duiker kan wees. Wat sê 'dalk eendag' vir jou?",
        [
          card(
            "dit kan nog kom, dit is nog nie so nie",
            true,
            "Ja. Dit lê voor, en die lesse bring dit nader.",
          ),
          card("hy is klaar 'n duiker", false, "Kyk na die woord 'dalk'. Is dit vandag?"),
        ],
      ),
      tell(
        "Nou jou vraag. Sit elke sin onder vandag, onder 'hou daarvan' of onder 'dalk later'. Help hulle mekaar?",
      ),
    ],
    another: [
      tell(
        "Nog 'n manier: teken 'n plant.",
        "wat nou bo die grond staan",
        "die son wat dit optrek",
        "die hoogte wat dit nog kan haal",
      ),
      tryOut("Ravi bak brood wat almal met smaak eet. Watter deel van die tekening is dit?", [
        card(
          "wat nou daar staan",
          true,
          "Ja. Dit werk al. Die res is wat hom trek, en wat dalk kom.",
        ),
        card(
          "die hoogte wat dit nog kan haal",
          false,
          "Gaan hy dit nog leer, of doen hy dit vandag?",
        ),
      ]),
      tell(
        "Nou teken jy die plant vir jou vraag. Wat is daar, wat trek dit op, en wat kan nog kom?",
      ),
    ],
  },
  {
    kind: "soc-own-label",
    band: "4-7",
    prompt: "In die skuur staan 'n limonadebottel met iets helders in. Wat is dit?",
    steps: [
      tell(
        "Jy kan dit nie sien nie, en jy toets dit nooit self nie. Vra drie dinge.",
        "Is dit gemaak om te eet of te drink?",
        "Is dit in sy eie bottel, met sy eie woorde op?",
        "Is dit vir my bedoel, en kan klein handjies daarby kom?",
      ),
      tryOut("Die bottel sê 'limonade', maar dit staan langs die verfkwaste. Wat doen jy?", [
        card(
          "ek los dit en vra 'n grootmens",
          true,
          "Ja. Die buitekant sê dalk iets wat nie waar is nie.",
        ),
        card(
          "ek vat 'n klein slukkie om uit te vind",
          false,
          "Sê nou dit is nie limonade nie? 'n Sluk kan jy nie terugneem nie.",
        ),
      ]),
      tryOut("Jou niggie is twee en kan nie lees nie. Wat hou haar veilig?", [
        card(
          "'n groot woord op die bottel",
          false,
          "Hoe help 'n woord iemand wat nie kan lees nie?",
        ),
        card(
          "'n hoë kas wat gesluit is",
          true,
          "Ja. Waar klein handjies nie bykom nie, kan hulle niks oopmaak nie.",
        ),
      ]),
      tell("Nou jou vraag. Stel die drie vrae aan elke ding. Waar kry een van hulle 'n 'nee'?"),
    ],
    another: [
      tell("Nog 'n manier: kyk na die kamer deur die oë van 'n tweejarige."),
      tryOut("Die kind sien 'n mooi bottel op die vloer. Wat dink die kind?", [
        card(
          "iets lekkers om te drink",
          true,
          "Ja. 'n Klein kind het dus grootmense nodig wat vooruit dink.",
        ),
        card("ek moet eers die etiket lees", false, "Hoe oud is die kind? Kan die kind al lees?"),
      ]),
      tell(
        "Nou kyk jy met daardie oë na jou vraag. Wat kan vir iets lekkers aangesien word, en wat keer dit?",
      ),
    ],
  },
  {
    kind: "soc-water-leaves",
    band: "4-7",
    prompt: "'n Gieter het 'n gat onder in. Hoe keer jy dat dit leeg word?",
    steps: [
      tell(
        "Jou liggaam is meestal water. Vra wat gaan uit, en wat kom in.",
        "meer uit as in → die liggaam droog uit",
        "tekens daarvan → wat nat is, word droog",
        "net so veel in as uit → die liggaam kan aangaan",
      ),
      tryOut("Water loop heeltyd uit die gieter. Iemand sê: 'Hou dan op gooi!' Wat gebeur?", [
        card("die gat gaan toe", false, "Gee die gat om of jy gooi?"),
        card(
          "die gieter word gouer leeg",
          true,
          "Ja. Wat uitgaan, hou aan, en niks kom meer in nie.",
        ),
      ]),
      tryOut("'n Plant in 'n pot kry te min water. Wat sien jy?", [
        card(
          "slap blare en droë grond",
          true,
          "Ja. Wat nat moet wees, is droog, en die plant hang.",
        ),
        card("die plant spring rond", false, "Het dit die krag daarvoor, met so min water?"),
      ]),
      tell(
        "Nou jou vraag. Wat verloor die liggaam daar? Wat het dit dus nodig, en hoe sou jy dit sien?",
      ),
    ],
    another: [
      tell(
        "Nog 'n manier: hou met glase op papier boek.",
        "vandag verloor: 6 glase",
        "vandag gedrink: 2 glase",
      ),
      tryOut("Wat sê hierdie telling vir jou?", [
        card("die liggaam kort vier glase", true, "Ja. Dit het dus meer nodig as op ander dae."),
        card(
          "die liggaam het vier glase te veel",
          false,
          "Wat uitgegaan het, was meer. Watter kant toe gaan die telling?",
        ),
      ]),
      tell("Nou maak jy so 'n telling vir jou vraag. Wat gaan uit, wat kom in, en wat kort?"),
    ],
  },
  {
    kind: "soc-behind-choice",
    band: "4-7",
    prompt: "Drie kinders dra almal groen skoene, elkeen om 'n ander rede. Hoe kry jy die rede?",
    steps: [
      tell(
        "Vra oor elke kind: wat het hierdie keuse gemaak, en nie 'n ander nie?",
        "die winkel het net dié gehad, of hierdie prys",
        "iemand naby my dra dit",
        "ons doen dit altyd so by die huis",
        "ek het dit op 'n skerm gesien, of net so gevoel",
      ),
      tryOut(
        "Kind 1: 'Die winkel het geen ander skoene in my grootte gehad nie.' Wat het die keuse gemaak?",
        [
          card("wat die winkel gehad het", true, "Ja. Daar was niks anders om uit te kies nie."),
          card("'n vriend", false, "Sê die kind iets van 'n vriend?"),
        ],
      ),
      tryOut("Kind 2: 'My beste maat het ook groenes.' En nou?", [
        card("die prys", false, "Lees weer. Praat die kind van geld, of van 'n mens?"),
        card("iemand na aan die kind", true, "Ja. Dieselfde skoene, maar 'n heel ander rede."),
      ]),
      tell(
        "Nou jou vraag. Wat sê of doen die mens? Watter rede staan daaragter, en watter een nie?",
      ),
    ],
    another: [
      tell("Nog 'n manier: verander een ding, en kyk of die keuse ook verander."),
      tryOut("Kind 2 se maat dra nou rooi skoene. Kind 2 wil ook rooies hê. Wat was die rede?", [
        card("die maat", true, "Ja. Die maat het verander, en die keuse saam."),
        card(
          "die grootte van die skoen",
          false,
          "Het die grootte verander? Wat was hierdie keer anders?",
        ),
      ]),
      tell(
        "Nou verander jy een ding in jou vraag. Sou die mens nog dieselfde kies? Wat was die rede dus?",
      ),
    ],
  },
];
