/**
 * DRAFT second ways for Afrikaans lessons that had only one (1 January 2027, UEI6). Not yet read by
 * a teacher or a first-language reader. Each takes the same example another way: say it instead of
 * looking at it, turn it round, or build it. The key is the prompt of the lesson it belongs to.
 */
import { card, tell, tryOut, type Card, type WordStep } from "./lesson";

const see = (show: string[], say: string, cards: Card[]): WordStep => ({
  ...tryOut(say, cards),
  show,
});

export const SECOND_AFR_AF: Record<string, WordStep[]> = {
  // ---- Grades 1 to 3
  "'n Klein tong: hoe sê ons dit?": [
    see(["slang → slang[etjie]"], "Nog 'n manier: soek 'n woord wat rym. Tong rym met long.", [
      card("longkie, tonkie", false, "Sê dit hardop. So sê ons dit nie."),
      card("longetjie, tongetjie", true, "Rymwoorde kry hier dieselfde stukkie by."),
    ]),
    tell("Nou jy. Watter woord rym met joune? Sê albei klein."),
  ],
  "'n Klein doring: hoe sê ons dit?": [
    see(["do · rin · kie"], "Nog 'n manier: klap die klein woord. Hoeveel klappe?", [
      card("drie", true, "Do-rin-kie. Dit is maklik om te sê. Ons hoor nk."),
      card("vyf", false, "Klap weer stadig saam met die bord."),
    ]),
    tell("Nou jy. Klap elke keuse. Watter een is maklik om te sê?"),
  ],
  "'n Klein wurm: hoe sê ons dit?": [
    see(["wurm: my lippe is toe"], "Nog 'n manier: voel jou mond. Hoe is jou lippe by die m?", [
      card("oop", false, "Sê mmm. Jou lippe druk teen mekaar."),
      card("toe", true, "Die p maak jy ook met toe lippe. Dus: wurmpie."),
    ]),
    tell("Nou jy. Sê jou woord en stop. Watter stukkie volg maklik?"),
  ],
  "'n Klein lap: hoe sê ons dit?": [
    see(
      ["lap · pie", "la · pie"],
      "Nog 'n manier: klap albei. Watter een klink soos 'n klein lap?",
      [
        card("lap-pie", true, "Die a bly kort. Daarom staan daar twee p's."),
        card("la-pie", false, "Hier word die a lank. Dit klink anders."),
      ],
    ),
    tell("Nou jy. Klap elke keuse. Waar bly die klank kort?"),
  ],
  "hout, hand, hek: watter woord kom eerste?": [
    see(
      ["h ou t", "h an d", "h e k"],
      "Nog 'n manier: bedek die h. Watter letter staan nou eerste in hand?",
      [
        card("h", false, "Die h is onder jou vinger."),
        card("a", true, "A kom voor e en o. Hand is dus eerste."),
      ],
    ),
    tell("Nou jy. Bedek die letters wat almal het. Kyk na die volgende letter."),
  ],
  "Op watter bladsy is die woord naald?": [
    see(["a ... m [n] o ... z"], "Nog 'n manier: dink waar in die boek dit is. Waar is die n?", [
      card("naby die middel", true, "Die boek loop soos die alfabet. Maak dit in die middel oop."),
      card("heel voor", false, "Heel voor is die a."),
    ]),
    tell("Nou jy. Is jou letter voor, in die middel of agter in die alfabet?"),
  ],
  // ---- one and more than one, Grades 4 to 7
  "Wat is die meervoud van 'lid'?": [
    see(["Die span het tien ..."], "'n Ander manier: gebruik dit in 'n sin en vertrou jou oor.", [
      card("lids", false, "Dit klink vreemd. Die klank in die middel het nie verander nie."),
      card("lede", true, "Die i word 'n lang ee-klank, geskryf met een e, want le- is oop."),
    ]),
    tell("Nou jy. Sit elke keuse in 'n sin met 'baie'. Watter een het jy al gehoor?"),
  ],
  "Wat is die meervoud van 'vlag'?": [
    see(
      ["vlag + e → vla(g)e → vlae"],
      "'n Ander manier: bou dit stap vir stap. Wat gebeur met die g tussen twee klinkers?",
      [
        card("Dit val weg.", true, "Jou mond slaan dit oor. Ons skryf dit dan ook nie."),
        card("Dit word twee g's.", false, "Dan sou dit 'vlagge' wees, en so sê ons dit nie."),
      ],
    ),
    tell("Nou jy. Sit 'e' by jou woord. Hoor jy nog die g as jy dit vinnig sê?"),
  ],
  "Wat is die meervoud van 'nooi'?": [
    see(
      ["nooi + e", "nooi + s", "nooi + ens"],
      "'n Ander manier: toets elke einde in 'twee ...'. Watter een klink reg?",
      [
        card("twee nooie", false, "Sê dit hardop. So sê ons dit nie."),
        card("twee nooiens", true, "Dit is 'n ou vorm. Leer dit saam met die woord, soos 'n paar."),
      ],
    ),
    tell("Nou jy. Toets elke einde hardop ná 'twee'. Leer die regte een as 'n paar."),
  ],
  "Skryf ons 'radio's' of 'radios'?": [
    see(
      ["radi[os]: soos in 'kos'?"],
      "'n Ander manier: lees dit sonder die teken. Wat kan verkeerd loop?",
      [
        card("Mens lees die o kort.", true, "Die teken sê: die o bly lank, en die s kom net by."),
        card(
          "Die woord word te lank.",
          false,
          "Dit gaan oor die klank, nie oor hoe lank die woord is nie.",
        ),
      ],
    ),
    tell("Nou jy. Eindig dit op o, i of u? Dan kom die teken. Ná 'n sagte a net 'n s."),
  ],
  "Wat is die meervoud van 'emmer'?": [
    see(
      ["sagte einde + s: lepels, susters, besems"],
      "'n Ander manier: soek 'n woord met dieselfde einde wat jy al ken. Waarby pas 'emmer'?",
      [
        card("stoel → stoele", false, "Stoel is een klap. Emmer eindig sag op -er."),
        card("suster → susters", true, "Albei eindig sag op -er. Doen dus dieselfde: emmers."),
      ],
    ),
    tell("Nou jy. Watter bekende woord eindig soos joune? Gee dit dieselfde einde."),
  ],
  "Pas die meervoude: tak, vlag, smid.": [
    see(
      ["takke", "vlae", "smede"],
      "'n Ander manier: werk agteruit. Vat 'n meervoud en sê 'net een ...'. Wat is 'een' van 'vlae'?",
      [
        card("vlag", true, "Die g het in die meervoud weggeval. By een is dit weer daar."),
        card("vla", false, "Vla is nagereg. Hier wapper iets."),
      ],
    ),
    tell("Nou jy. Begin by die meervoude. Sê by elkeen: net een ..."),
  ],
  // ---- small things
  "Wat is die verkleinwoord van 'perd'?": [
    see(
      ["perd", "tand → tandjie"],
      "'n Ander manier: volg 'n woord met dieselfde einde. Wat is die patroon?",
      [
        card("d + tjie", false, "Dan staan d en t langs mekaar. Kyk weer na tandjie."),
        card("d + jie", true, "Die d is klaar daar. Net jie kom by: perdjie."),
      ],
    ),
    tell("Nou jy. Soek 'n bekende woord met dieselfde laaste letter. Volg sy patroon."),
  ],
  "Wat is die verkleinwoord van 'raam'?": [
    see(
      ["duim → duimpie", "besem → besempie"],
      "'n Ander manier: sê m en dan tjie. Wat wil jou lippe doen?",
      [
        card("Hulle maak 'n p.", true, "Ná m is jou lippe toe. Daarom is pie makliker: raampie."),
        card("Hulle maak 'n k.", false, "'n K maak jy agter in jou mond, nie met jou lippe nie."),
      ],
    ),
    tell("Nou jy. Sê die laaste klank en hou jou mond so. Watter stukkie volg maklik?"),
  ],
  "Wat is die verkleinwoord van 'kam'?": [
    see(
      ["kam · me · tjie"],
      "'n Ander manier: klap dit. Hoeveel lettergrepe het die verkleinwoord?",
      [
        card("twee", false, "Klap weer: kam-me-tjie. Daar is nog een in die middel."),
        card("drie", true, "Die ekstra -e- hou die a kort. Daarom staan daar ook twee m'e."),
      ],
    ),
    tell("Nou jy. Klap elke keuse. In watter een bly die klank so kort soos in jou woord?"),
  ],
  "Wat is die verkleinwoord van 'lepel'?": [
    see(
      ["tafel → tafeltjie", "venster → venstertjie"],
      "'n Ander manier: kyk watter deel van die woord verander.",
      [
        card(
          "Niks; tjie kom net by.",
          true,
          "Skryf die hele woord en sit tjie agteraan: lepeltjie.",
        ),
        card(
          "Die l word twee keer geskryf.",
          false,
          "Dit gebeur ná 'n kort klank met klem, soos in balletjie.",
        ),
      ],
    ),
    tell("Nou jy. Skryf die woord eers heel. Sê dan: moet daar iets in die middel bykom?"),
  ],
  "Wat is die verkleinwoord van 'vat'?": [
    see(
      ["vat", "vate", "vaatjie"],
      "'n Ander manier: begin by die meervoud. Hoe klink die a in 'vate'?",
      [
        card("kort, soos in 'kat'", false, "Sê dit hardop: va-te. Jy kan die a aanhou."),
        card(
          "lank, soos in 'maat'",
          true,
          "In vaatjie is die a ook lank, maar nou met twee a's geskryf.",
        ),
      ],
    ),
    tell("Nou jy. Sê eers die meervoud. Is die klank daar lank? Hou dit dan lank."),
  ],
  // ---- the form of the word, and its place
  "Die kat spring oor die ___ muur.": [
    see(
      ["Die muur is hoog.", "Die muur is hoër as die hek.", "..."],
      "'n Ander manier: skuif die woord. Watter vorm staan direk voor 'muur'?",
      [
        card("die hoë muur", true, "Nou staan dit voor die ding. Die g val weg en 'n ë kom by."),
        card("die hoër muur", false, "Hoër vergelyk twee mure. Hier is net een."),
      ],
    ),
    tell("Nou jy. Sê eers '... is ...'. Skuif dan die woord voor die ding en luister."),
  ],
  "My oom is nog jonk. Hy is 'n ___ man.": [
    see(
      ["ná 'is': jonk", "voor die mens: ..."],
      "'n Ander manier: ruil die sin om. 'Die man is jonk' word 'die ... man'.",
      [
        card("jonk", false, "Dit is die vorm vir ná 'is'."),
        card("jong", true, "Voor 'n mens of dier sê ons dit so: die jong man."),
      ],
    ),
    tell("Nou jy. Sê die sin albei kante toe: '... is ...' en 'die ... ...'."),
  ],
  "Die brug is oud. Ons loop oor die ___ brug.": [
    see(
      ["ná 'is': oud", "voor die ding: ..."],
      "'n Ander manier: ruil die sin om. 'Die brug is oud' word 'die ... brug'.",
      [
        card("ou", true, "Voor die ding val die d weg: die ou brug."),
        card("oud", false, "Dit is die vorm vir ná 'is'."),
      ],
    ),
    tell("Nou jy. Sê dit albei kante toe: '... is ...' en 'die ... ...'."),
  ],
  "Watter woordorde is reg: 'Vanaand kook Pa' of 'Vanaand Pa kook'?": [
    see(
      ["1: Vanaand   2: ...   3: Pa"],
      "'n Ander manier: teken blokkies. In 'n gewone sin woon die werkwoord in blokkie 2. Wat kom daar?",
      [
        card("Pa", false, "Dan moet die werkwoord na blokkie 3 trek. Dit mag nie."),
        card("kook", true, "Vanaand kook Pa. Pa skuif om, want die werkwoord bly waar dit is."),
      ],
    ),
    tell(
      "Nou jy. Nommer die dele. Is een werkwoord in blokkie 2? Wag 'n tweede een tot heel laaste?",
    ),
  ],
  "Watter woordorde is reg: 'vandag met die trein' of 'met die trein vandag'?": [
    see(
      ["Sy ry ... ... ..."],
      "'n Ander manier: bou die sin met een vraag op 'n slag. Begin met 'Sy ry'. Wat kom eerste by?",
      [
        card(
          "vandag",
          true,
          "Wanneer? Vandag. Dan: hoe? Met die trein. Laaste: waarheen? Stad toe.",
        ),
        card("stad toe", false, "Die plek kom gewoonlik laaste."),
      ],
    ),
    tell("Nou jy. Begin met wie en wat. Voeg dan wanneer, hoe en waar by, een vir een."),
  ],
  "Maak 'n vraagsin van: 'Pa kook kos.'": [
    see(
      ["Ja, Pa kook kos."],
      "'n Ander manier: begin by die antwoord. Watter vraag kry hierdie 'ja'?",
      [
        card("Wat kook Pa?", false, "Daarop antwoord jy 'kos', nie 'ja' nie."),
        card("Kook Pa kos?", true, "Pa en kook het omgeruil. Nou kan iemand ja of nee sê."),
      ],
    ),
    tell("Nou jy. Wat sou die antwoord wees: ja, of 'n stukkie nuus? Kies die vraag daarby."),
  ],
  "Eergister ___ ons gewerk.": [
    see(
      ["Eergister [het] ons gewerk.", "Oormôre [sal] ons werk."],
      "'n Ander manier: verander die dag en kyk wat saam verander. Watter werkwoord pas by 'eergister'?",
      [
        card("gewerk", true, "Ge- wys dat dit verby is. Soek nou die helper wat daarby pas."),
        card("werk", false, "Sonder ge- pas dit by 'oormôre'."),
      ],
    ),
    tell("Nou jy. Verander die dag in jou sin. Watter helper sou jy dan gebruik? En nou?"),
  ],
  "Die besem staan ___ die oop deur.": [
    see(
      ["jy   deur   besem"],
      "'n Ander manier: teken dit van die kant af. Jy staan voor die deur. Waar is die besem?",
      [
        card("aan my kant van die deur", false, "Dan sou jy die besem sien. Dit is weggesteek."),
        card("aan die ander kant van die deur", true, "Daarvoor sê ons: agter die deur."),
      ],
    ),
    tell("Nou jy. Teken albei dinge van die kant af. Watter woord sê waar die eerste een is?"),
  ],
  // ---- words and sounds
  "Watter een is 'n abstrakte selfstandige naamwoord: 'woede', 'hamer' of 'woedend'?": [
    see(
      ["sien, hoor, ruik, proe, voel met jou hande"],
      "'n Ander manier: gebruik jou vyf sintuie. Watter een kan jy noem, maar nie sien of vat nie?",
      [
        card("hamer", false, "Jy kan dit sien en vat. Dit is konkreet."),
        card(
          "woede",
          true,
          "Jy sien 'n kwaai gesig, maar nooit die woede self nie. Dit is abstrak.",
        ),
      ],
    ),
    tell("Nou jy. Pas 'die' voor die woord? Kan jou sintuie dit raakvat, of net jou gedagtes?"),
  ],
  "Watter soort kort vorm is 'TV'?": [
    see(
      ["TV ← televisie", "kilo ← kilogram", "bl. ← bladsy"],
      "'n Ander manier: skryf die volle woord neer. Wat het van 'kilogram' oorgebly in 'kilo'?",
      [
        card("die voorste stuk", true, "Die res is afgeknip. Daar is nie los letters nie."),
        card("net die eerste letter", false, "Dan sou ons net 'k' sê."),
      ],
    ),
    tell("Nou jy. Skryf die volle woord. Merk wat oorbly: een stuk, los letters of begindele?"),
  ],
  "Waarvoor staan 'Sept.'?": [
    see(
      ["Die skool sluit op 24 Sept."],
      "'n Ander manier: lees die woorde rondom. Wat kom gewoonlik ná 24?",
      [
        card("'n naam van 'n mens", false, "Ná 'n getal in 'n datum kom nie 'n mens nie."),
        card("'n maand", true, "Dit is 'n datum. Watter maand begin met Sept? September."),
      ],
    ),
    tell("Nou jy. Waar sien mens hierdie kort vorm? Watter volle woord pas daar?"),
  ],
  "Watter woord rym met 'reis'?": [
    see(
      ["My broer gaan op reis,", "en eet onderweg net ..."],
      "'n Ander manier: maak 'n rympie. Watter woord laat die tweede reël lekker klink?",
      [
        card("brood", false, "Dit maak sin, maar dit rym nie."),
        card("ys", true, "Reis, ys. Die spelling verskil, maar die klank is dieselfde."),
      ],
    ),
    tell("Nou jy. Maak 'n rympie met jou woord. Sit elke antwoord aan die einde en luister."),
  ],
  "'Die tyd vlieg.' Het tyd vlerke?": [
    see(
      ["Die tyd vlieg.", "Die voël vlieg."],
      "'n Ander manier: toets dit met jou sintuie. Wat kan jy regtig sien, net soos dit daar staan?",
      [
        card("Die voël vlieg.", true, "Jy kan opkyk en dit sien gebeur: letterlik."),
        card("Die tyd vlieg.", false, "Niemand sien tyd met vlerke nie. Dit is figuurlik."),
      ],
    ),
    tell(
      "Nou jy. Kan jy dit regtig sien, hoor of voel, net soos dit daar staan? Dan is dit letterlik.",
    ),
  ],
  // ---- reading
  "Wat is die boodskap van die storie oor Zinhle se ketel?": [
    see(
      ["Zinhle hou haar ketel geheim. → koue tee", "Sy vertel vir Pa. → dit is gou reg"],
      "'n Ander manier: wat sou die hoofkarakter volgende keer anders doen?",
      [
        card("gouer iemand vertel", true, "Wat sy geleer het, is die boodskap: vra gouer hulp."),
        card("nooit weer tee drink nie", false, "Tee was nie die probleem nie. Stilbly was."),
      ],
    ),
    tell("Nou jy. Wat het die hoofkarakter geleer? Sê dit sonder name, vir almal."),
  ],
  "Watter woord beskryf Musa die beste?": [
    see(
      ["'n Mens wat dadelik moed opgee ...", "Musa: 'Môre probeer ek weer.'"],
      "'n Ander manier: dink aan iemand wat heeltemal anders is. Wat sou so iemand gesê het?",
      [
        card(
          "'Los dit, ek gaan huis toe.'",
          true,
          "Musa doen juis die teenoorgestelde. Hy is dus vasberade.",
        ),
        card("'Ek kom môre terug.'", false, "Dit is presies soos Musa."),
      ],
    ),
    tell("Nou jy. Toets elke woord: sou so iemand regtig doen wat in die teks staan?"),
  ],
  "Wat is die doel van die teks oor die weggeraakte kat?": [
    see(
      ["Jy lees dit by die winkel."],
      "'n Ander manier: wees die leser. Wat sou jy nou doen as jy gister 'n grys kat gesien het?",
      [
        card("'n kat koop", false, "Niemand verkoop hier iets nie."),
        card(
          "'n grootmens vra om mev. Naidoo te bel",
          true,
          "Presies wat die skrywer wou hê. Dit is die doel.",
        ),
      ],
    ),
    tell("Nou jy. Jy het dit pas gelees. Wat sou jy nou doen of weet? Dit wys die doel."),
  ],
  "Hoekom staan 'STOP!' op die swembadplakkaat in groot rooi letters?": [
    see(
      ["stop. stort voordat jy swem.", "[STOP!] Stort voordat jy swem."],
      "'n Ander manier: vergelyk twee plakkate. By watter een loop mense maklik verby?",
      [
        card(
          "die eerste een",
          true,
          "Alles lyk eenders. Groot letters laat jou stilstaan. Dit is hul werk.",
        ),
        card("die tweede een", false, "Jou oog val juis daarop."),
      ],
    ),
    tell("Nou jy. Sê nou die teks is oral eenders gedruk. Wat raak dan weg?"),
  ],
  "Wat maak hierdie teks 'n partytjie-uitnodiging?": [
    see(
      ["Hallo Lindiwe! Kom na my partytjie!", "Saterdag, 2-uur"],
      "'n Ander manier: haal iets uit en kyk of dit nog werk. Wat het ek nou weggelaat?",
      [
        card(
          "die adres",
          true,
          "Nou weet Lindiwe nie waarheen nie. 'n Uitnodiging het dit dus nodig.",
        ),
        card("'n grappie", false, "Sonder 'n grappie kan sy steeds kom."),
      ],
    ),
    tell("Nou jy. Haal elke ding in jou gedagtes uit die teks. Werk dit dan nog vir die leser?"),
  ],
  "'2 pasteie R30, 1 sap R12, totaal R42. Dankie!' Wat is dit?": [
    see(
      ["2 pasteie R30", "1 sap R12", "totaal R42"],
      "'n Ander manier: waar sou jy hierdie papiertjie kry?",
      [
        card("in 'n storieboek", false, "Daar is geen karakters en geen storie nie."),
        card(
          "by 'n winkel se betaalpunt",
          true,
          "Jy kry dit nadat jy betaal het. Dit is 'n strokie.",
        ),
      ],
    ),
    tell("Nou jy. Waar sou jy so iets sien? Wat noem mense dit daar?"),
  ],
};
