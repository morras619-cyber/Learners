/**
 * DRAFT second ways of explaining more ideas of Natural Sciences, Afrikaans, 1 January 2027 (see
 * lessons-second-en.ts). Each one has something to do or to imagine, where the first way explains.
 * A teacher and a first-language reader must confirm each one.
 */
import { card, inOrder, tell, tryOut, type WordStep } from "./lesson";

export const SECOND_SUB_AF: Record<string, WordStep[]> = {
  "Jy roer sout in sop. Jy sien dit nie meer nie. Is dit weg?": [
    tell(
      "Nog 'n manier: speel dat jy kan krimp. Jy duik in die glas of die bak in.",
      "Tel die soorte goed wat by jou verbyswem.",
    ),
    tryOut("Jy duik in lemoengaskoeldrank. Wat swem by jou verby?", [
      card("water, suiker, kleur en gas", true, "Ja. Verskillende soorte saam: gemeng."),
      card("net een soort ding", false, "Kyk weer rond. Wat maak dit soet? Wat bruis?"),
    ]),
    tryOut("Nou duik jy in 'n fles met niks anders as suiwer water nie. En nou?", [
      card("een soort, oral", true, "Ja. Hier is niks gemeng nie."),
      card("baie soorte", false, "Alles om jou is water. Wat is daar nog?"),
    ]),
    tell("Nou duik jy in jou vraag in. Hoeveel soorte is daar, en sien jy elkeen nog?"),
  ],
  "'n Padda slaap onder 'n klip. Is die klip al wat die padda nodig het?": [
    tell(
      "Nog 'n manier: pak 'n tas vir 'n dier wat moet trek.",
      "kos · water · wegkruipplek · plek vir sy kleintjies",
    ),
    tryOut("Jy neem 'n wilde eend na 'n droë koppie. Wat kort hy?", [
      card(
        "amper alles",
        true,
        "Ja. Geen dam, geen waterplante, geen riete om in weg te kruip nie.",
      ),
      card("net 'n sagte bed", false, "En wat sal hy daar eet en drink? Kyk na die lys."),
    ]),
    tryOut("Hoe kies jy 'n beter plek vir die eend?", [
      card("merk die lys daar af", true, "Ja. 'n Plek waar al vier is, sal werk."),
      card(
        "vat die mooiste plek",
        false,
        "'n Eend kan nie 'n mooi uitsig eet nie. Gebruik die lys.",
      ),
    ]),
    tell("Nou vat jy die lys na jou vraag. Wat gee hierdie plek, en wie pas daar?"),
  ],
  "'n Motor staan stil met 'n vol tenk. Is daar energie in die motor?": [
    tell(
      "Nog 'n manier: dink aan 'n spaarbussie. Niks beweeg nie, maar jy kan dit nog uitgee.",
      "spaarbussie vol → jy kan iets koop",
      "spaarbussie leeg → jy kan niks daarmee doen nie",
    ),
    tryOut("Watter een is soos 'n vol spaarbussie?", [
      card("'n nuwe gasbottel", true, "Ja. Dit staan stil, maar jy kan nog daarmee kook."),
      card("'n hopie as", false, "Dit is 'n leë spaarbussie. Dit het klaar gebrand."),
    ]),
    tryOut(
      "'n Grootmens kook elke dag met die gasbottel. Dan gaan die vlam dood. Wat het gebeur?",
      [
        card("Alles is uitgegee", true, "Ja. Wat gespaar was, is gebruik."),
        card("Dit het gaan slaap", false, "Daar is niks meer in nie. Waarheen is dit?"),
      ],
    ),
    tell("Nou soek jy die spaarbussie in jou vraag. Is dit vol, en waarvoor kan dit betaal?"),
  ],
  "Blaas 'n ballon op en los dit sonder om dit toe te knoop. Wat doen dit?": [
    tell(
      "Nog 'n manier: verbeel jou jy sweef in die ruimte met 'n swaar sak in jou arms.",
      "Niks om jou om aan vas te hou nie.",
    ),
    tryOut("Jy gooi die sak hard van jou af weg. Wat doen jy?", [
      card("Ek sweef die ander kant toe", true, "Ja. Jy stoot die sak, en die sak stoot jou."),
      card(
        "Ek sweef agter die sak aan",
        false,
        "Voel dit: die gooi stoot jou terug, nie saam nie.",
      ),
    ]),
    tryOut("Daar bo is geen lug nie. Werk dit nog?", [
      card(
        "Ja, die sak is genoeg",
        true,
        "Ja. Jy het iets nodig om te gooi. Jy het nie lug nodig nie.",
      ),
      card("Nee, daar moet wind wees", false, "Jy het nie wind gebruik nie. Wat het jy gestoot?"),
    ]),
    tell("Nou jou vraag. Wat word uitgegooi, en watter kant toe gaan die res?"),
  ],
  "Mamma wil hê 'n aftrekselblokkie moet gou in die sop oplos. Wat kan sy doen?": [
    tell(
      "Nog 'n manier: water is 'n klomp klein mensies wat korrels wegdra.",
      "Hulle kan net 'n korrel vat as hulle daarby kom.",
    ),
    tryOut("Al die korrels sit in een groot klont. By wie kan hulle nie kom nie?", [
      card("die korrels in die middel", true, "Ja. Dié moet wag tot die buitekant weg is."),
      card("die korrels aan die buitekant", false, "Dié word eerste gevat. Wie is agter hulle?"),
    ]),
    tryOut("Hoe help jy die mensies om gou te werk?", [
      card("maak hulle warm en meng", true, "Ja. Hitte en beweging bring hulle by nuwe korrels."),
      card("los hulle in die koue", false, "Dan is hulle stadig en bly op een plek."),
    ]),
    tell("Nou soek jy die mensies in jou vraag. Kom hulle by meer korrels, of beweeg hulle meer?"),
  ],
  "Tamatie, tandepasta, petroleumjellie: drie groepe. Hoe sorteer jy hulle?": [
    tell(
      "Nog 'n manier: loop met drie bokse deur 'n huis.",
      "kombuis: goed soos suurlemoen → boks 1, sure",
      "onder die wasbak: goed soos seep → boks 2, basisse",
      "wat soos geen van die twee is nie → boks 3, neutraal",
    ),
    tryOut("Party mense skrop potte met houtas. Watter boks?", [
      card(
        "die een met seep",
        true,
        "Ja. As in water is 'n basis, soos seep. Dit kan jou vel brand: los dit vir grootmense.",
      ),
      card("die een met suurlemoen", false, "As is nie suur kos nie. Waarvoor gebruik hulle dit?"),
    ]),
    tryOut("Jy kry 'n nartjie. Dit is soet, maar ook so 'n bietjie skerp. Watter boks?", [
      card("die een met suurlemoen", true, "Ja. Dit is familie van die suurlemoen, soet of nie."),
      card("die derde boks", false, "Dink aan sy familie. Watter vrug is soos 'n nartjie?"),
    ]),
    tell("Nou loop jy met die drie bokse deur jou vraag. Moet nooit 'n skoonmaakmiddel proe nie!"),
  ],
  "'n Sambreel en 'n blik boontjies hou albei hul vorm. Doen hulle dit op dieselfde manier?": [
    tell(
      "Nog 'n manier: speel dat jy die buitekant kan uittrek, soos 'n jas.",
      "Staan dit nog? Dan was daar 'n raam binne.",
      "Hou niks dit nou op nie? Dan was dit 'n dop.",
    ),
    tryOut("Trek die seil van 'n tent af. Wat sien jy?", [
      card("pale wat nog staan", true, "Ja. 'n Tent is dus 'n raam met 'n vel oor."),
      card("niks nie", false, "Wie het die seil opgehou? Kyk daaronder."),
    ]),
    tryOut("Haal die buitekant van 'n tafeltennisbal weg. Wat bly oor?", [
      card("net lug", true, "Ja. Die buitekant het al die werk gedoen: 'n dop."),
      card("klein paaltjies", false, "Maak een oop en kyk. Daar is niks in nie."),
    ]),
    tell("Nou haal jy die buitekant in jou vraag af. Wat bly staan?"),
  ],
  "'n Slakdop, 'n muntstuk en 'n akker lê op 'n rak. Nie een beweeg nie. Is hulle dieselfde?": [
    tell(
      "Nog 'n manier: speel van elke ding 'n film. Eers agteruit, en dan vorentoe.",
      "agteruit → het dit geleef, of aan iets lewends behoort?",
      "vorentoe → kan dit nog groei of uitbroei?",
    ),
    tryOut("Speel die film van 'n houtliniaal agteruit. Wat sien jy?", [
      card("'n boom in 'n bos", true, "Ja. Dit was dus eers deel van iets wat leef."),
      card("'n liniaal in 'n myn", false, "Niemand grawe hout uit nie. Waar kom dit vandaan?"),
    ]),
    tryOut("Speel die film van 'n sonneblompit vorentoe, met reën. Wat sien jy?", [
      card("'n groen spruitjie", true, "Ja. Dit het net gewag. Dit leef nog."),
      card("vir ewig 'n pit", false, "Laat dit in jou film reën. Wat kom uit?"),
    ]),
    tell("Nou speel jy albei films vir jou vraag. Wat sien jy?"),
  ],
  "Badsout is in water opgelos, en blomblare dryf daarin. Hoe kry jy elkeen uit?": [
    tell(
      "Nog 'n manier: water vlieg weg as dit warm word. Wie kan saamvlieg?",
      "water → op in die lug in",
      "wat in die water was → bly agter",
    ),
    tryOut("Binne-in Ma se ketel sit 'n wit kors. Waar kom dit vandaan?", [
      card(
        "Dit was in die water",
        true,
        "Ja. Die water het as stoom weggevlieg. Die res het gebly.",
      ),
      card("Dit het van bo ingeval", false, "Die deksel was op. Wat was elke dag in die ketel?"),
    ]),
    tryOut("Kon jy daardie wit goed vooraf met 'n net vang?", [
      card(
        "Nee, dit glip deur",
        true,
        "Ja. Opgeloste stukkies is kleiner as die gaatjies in 'n net.",
      ),
      card(
        "Ja, met 'n skoon net",
        false,
        "Jy kon dit nie eers sien nie. Hoe groot is die gaatjies?",
      ),
    ]),
    tell("Nou jou vraag. Wie vlieg weg, wie bly, en wie glip deur die gaatjies?"),
  ],
  "Jy lê heelnag in die bed en doen niks nie. In die oggend is jy honger. Hoekom?": [
    tell(
      "Nog 'n manier: voel dit aan jouself. Sit baie stil en hou jou hand op jou bors.",
      "Tel wat nog beweeg.",
    ),
    tryOut("Jy sit so stil soos 'n klip. Wat voel jy?", [
      card("iets klop daarbinne", true, "Ja. Daardie werk hou nooit op nie, en dit kos brandstof."),
      card("niks nie", false, "Wag nog 'n bietjie en blaas stadig uit. En nou?"),
    ]),
    tryOut("Jou lyf is soos 'n taxi wat nooit afskakel nie. Wat moet telkens weer in?", [
      card("'n bord vol", true, "Ja. Dit is 'n lyf se brandstof."),
      card(
        "'n lekker was",
        false,
        "Dis aangenaam, maar 'n skoon taxi sonder brandstof staan stil.",
      ),
    ]),
    tell("Nou jou vraag. Wat werk hier, en waar kom die brandstof vandaan?"),
  ],
  "Termiete bou 'n hoop, en Pa bou 'n konynhok. Wat is anders aan die twee?": [
    tell(
      "Nog 'n manier: wees 'n bou-inspekteur. Jy het 'n vorm met drie reëls.",
      "Bouer: dier / natuur / mens",
      "Gemaak soos: 'n harde dop / pale en stokke",
      "Vir wie, en is dit groot genoeg?",
    ),
    tryOut("Jy staan voor 'n varkhok met 'n sinkdak. Wat skryf jy op reël 1?", [
      card("'n mens", true, "Ja. Geen vark kan saag en kap nie. Mensgemaak."),
      card("'n dier", false, "Wie het die hamer vasgehou? Die vark bly net daar."),
    ]),
    tryOut("Sou 'n koei in daardie varkhok kon slaap? Wat skryf jy op reël 3?", [
      card("Nee, heeltemal te klein", true, "Ja. Elke dier het 'n grootte nodig wat pas."),
      card("Ja, dit het 'n dak", false, "Probeer die koei daarin stoot. Wat sit vas?"),
    ]),
    tell("Nou vul jy die vorm vir jou vraag in, een reël op 'n slag."),
  ],
  "'n Sipresboom en 'n tamatieplant maak albei sade. Waar groei die sade?": [
    tell(
      "Nog 'n manier: wees 'n saad en kyk rond. Hoe lyk jou huis?",
      "houtagtige skubbe wat oopgaan as dit droog is → 'n keël",
      "sagte vrug of 'n peul, waar 'n blom was → 'n blom",
    ),
    tryOut("Jy is 'n pit in 'n koejawel. Hoe het jou huis begin?", [
      card("as 'n blom", true, "Ja. Die blom het afgeval, en die vrug het om jou gegroei."),
      card("as 'n keël", false, "'n Koejawel is sag en soet. Waar is die houtagtige skubbe?"),
    ]),
    inOrder("Sit die lewe van die koejawelpit se huis in volgorde.", [
      card("'n wit blom gaan oop", true, "Ja. Hier begin dit."),
      card("'n by kom kuier", true, "Ja. Nou kan 'n saad begin.", "Wat moet eers oopgaan?"),
      card("die vrug word groot", true, "Ja. Met jou daarin.", "Wie moet eers kom kuier?"),
    ]),
    tell("Nou is jy die saad in jou vraag. Woon jy in 'n keël, of was daar eers 'n blom?"),
  ],
  "Slakke en 'n waterplant leef in 'n toe fles in die lig. Hoe help hulle mekaar?": [
    tell(
      "Nog 'n manier: teken 'n winkel waar diere en plante sakke ruil.",
      "Elkeen bring die sak wat die ander een wil hê.",
    ),
    tryOut("Jy blaas jou asem teen 'n koue venster uit. Wie wil hê wat in jou asem is?", [
      card("die plante buite", true, "Ja. Hulle maak kos daarvan, in die lig."),
      card("die kat langs my", false, "Die kat bring dieselfde sak as jy. Wie ruil?"),
    ]),
    tryOut("'n Blaar het heeldag in die son kos gemaak. Wie wil die sak hê wat dit neersit?", [
      card("almal wat asemhaal", true, "Ja. Jy, die kat en die slak."),
      card("niemand nie", false, "Jy het daardie sak elke minuut nodig. Asem in!"),
    ]),
    tell("Nou staan jy in die winkel. Wie bring 'n sak in jou vraag, en wie vat een?"),
  ],
  "'n Katjie miaau hard en 'n leeu brom saggies. Watter een is hoër, en watter een is harder?": [
    tell(
      "Nog 'n manier: probeer dit met 'n liniaal op die rand van 'n tafel.",
      "Hou een punt vas en laat die ander punt veer.",
    ),
    tryOut("Laat dit eers saggies veer, en dan met meer krag. Wat hoor jy?", [
      card("dieselfde brom, sterker", true, "Ja. Meer krag gee 'n groter beweging: harder."),
      card("'n voëltjie se piep", false, "Jy het net die krag verander. Probeer dit nog 'n keer."),
    ]),
    tryOut("Trek die liniaal in, sodat net 'n kort stuk uitsteek. Wat hoor jy?", [
      card("'n dunner, hoër brom", true, "Ja. 'n Kort stuk beweeg vinniger heen en weer."),
      card("'n dieper brom", false, "Dit is 'n lang stuk. Probeer lank en kort."),
    ]),
    tell("Nou jou vraag. Is daar meer krag, of is die stuk korter of stywer gemaak?"),
  ],
  "Twee motors staan in die son. Watter sitplek word eerste warm: swart of wit?": [
    tell(
      "Nog 'n manier: sonskyn is 'n bal wat iemand teen 'n muur gooi.",
      "donker en dof → 'n muur van nat klei: die bal sit vas",
      "lig of blink → 'n harde muur: die bal spring terug",
    ),
    tryOut("Die bal sit in die muur vas. Wat beteken dit vir die hitte?", [
      card("Dit gaan in die ding in", true, "Ja. Die ding self word dus warm."),
      card("Dit gaan terug na die Son", false, "Dan sou dit teruggespring het. Het dit?"),
    ]),
    tryOut("'n Silwer ketel staan in die son. Waarheen gaan die bal?", [
      card(
        "van die ketel af weg",
        true,
        "Ja. Die hitte gaan terug, en die ketel neem min daarvan in.",
      ),
      card("diep in die ketel in", false, "Silwer is 'n harde muur. Wat doen 'n bal daar?"),
    ]),
    tell("Nou gooi jy die bal in jou vraag. Sit dit vas, of spring dit terug?"),
  ],
  "'n Naakslak het geen skulp nie. Watter soort dier is dit?": [
    tell(
      "Nog 'n manier: wees 'n wag by 'n deur. Jy laat diere in met twee vrae.",
      "1  Buig jou pote by 'n gewrig, soos 'n knie?",
      "2  Het jou lyf 'n harnas om?",
      "twee keer ja → Arthropoda",
      "sagte lyf, nie gewrigpote nie, dikwels 'n skulp → Mollusca",
      "wurms → nog 'n ander deur",
    ),
    tryOut("'n Kriek kom aangespring. Wat antwoord hy op jou twee vrae?", [
      card("ja en ja", true, "Ja. Sy knieë buig, en hy kraak: 'n harnas."),
      card("nee en nee", false, "Kyk na daardie agterpote. Hoe spring hy?"),
    ]),
    tryOut("'n Inkvis dryf verby. Wat voel jy?", [
      card("sag, en geen knieë nie", true, "Ja. Sy arms buig oral, nie by 'n gewrig nie."),
      card("'n harnas en knieë", false, "Druk saggies. Kraak dit?"),
    ]),
    tell("Nou staan jy by die deur. Watter twee antwoorde gee die dier in jou vraag?"),
  ],
};
