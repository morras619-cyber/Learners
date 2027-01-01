/**
 * DRAFT Afrikaans lessons for the Natural Sciences and Technology ideas of Grade 4 (ideas.ts), not yet
 * read by a teacher or a first-language reader. The example is never the one in the child's question, and the lesson leaves
 * the last step, from the example to the question, to the child.
 */
import { card, tell, tryOut, type WordLesson } from "./lesson";
import type { IdeaKind } from "./ideas";

const idea = (kind: IdeaKind, prompt: string, ...steps: WordLesson["steps"]): WordLesson => ({
  kind,
  band: "4-7",
  prompt,
  steps,
});

export const G4_IDEAS_AF: WordLesson[] = [
  idea(
    "idea-alive",
    "'n Opwenspeelding loop self. Lewe dit dus?",
    tell(
      "Om te beweeg, is nie genoeg nie. Vra nog vrae.",
      "Eet dit, of maak dit voedsel?",
      "Groei dit?",
      "Kan dit kleintjies van sy eie soort kry?",
    ),
    tryOut("Vra dit oor 'n sampioen. Wat vind jy uit?", [
      card(
        "Dit kry voedsel, groei en maak nuwe sampioene.",
        true,
        "'n Sampioen is dus 'n lewende ding, al bly dit op een plek.",
      ),
      card(
        "Dit loop nie, dus lewe dit nie.",
        false,
        "Loop is net een manier om te beweeg. Vra ook die ander vrae.",
      ),
    ]),
    tell("Nou jy. Vra al die vrae, nie net een nie. Is elke antwoord ja?"),
  ),
  idea(
    "idea-once-alive",
    "'n Slakdop, 'n muntstuk en 'n akker lê op 'n rak. Nie een beweeg nie. Is hulle dieselfde?",
    tell(
      "Vra twee vrae oor elkeen.",
      "Was dit ooit deel van 'n lewende ding?",
      "Kan dit nog wakker word en groei?",
    ),
    tryOut("Wat sê jy van die leë slakdop?", [
      card(
        "Dit was deel van 'n slak, maar kan nie weer groei nie.",
        true,
        "Dit kom dus van iets wat gelewe het, en dit is nou dood.",
      ),
      card(
        "Dit was nooit deel van iets wat lewe nie.",
        false,
        "Wie het die dop gemaak en rondgedra?",
      ),
    ]),
    tell("Die akker is anders. Dit rus, en wag vir water en warmte.", "akker → eikeboom"),
    tell("Nou jy. Was dit ooit deel van iets wat lewe? Kan dit nog wakker word?"),
  ),
  idea(
    "idea-plant-parts",
    "Jy eet 'n patat, 'n stuk suikerriet en spinasie. Watter deel van die plant is elkeen?",
    tell(
      "Vra waar die deel sit en wat dit doen.",
      "neem water uit die grond op",
      "hou die plant regop",
      "vang die sonlig",
    ),
    tryOut("Jy grawe 'n patat uit die grond. Wat het dit daar gedoen?", [
      card(
        "Dit het water opgeneem en voedsel gebêre.",
        true,
        "Jy eet dus die deel wat in die grond woon.",
      ),
      card("Dit het die sonlig gevang.", false, "Onder die grond is dit donker."),
    ]),
    tell("Kyk ook binne-in. 'n Appel is sag en soet, maar wat is in die middel versteek?"),
    tell("Nou jy. Waar sit hierdie deel, en watter werk doen dit?"),
  ),
  idea(
    "idea-same-different",
    "'n Madeliefie en 'n sonneblom het albei blomme. Is hulle dus dieselfde?",
    tell(
      "Vergelyk een ding op 'n slag. Dan sien jy wat dieselfde is en wat nie.",
      "grootte? vorm? kleur? waarmee is dit bedek?",
    ),
    tryOut("Vergelyk 'n arend en 'n suikerbekkie net volgens grootte. Wat sê jy?", [
      card(
        "'n Arend is baie groter.",
        true,
        "Albei is voëls met vere, maar een is baie groter as die ander.",
      ),
      card(
        "Een is bruin en die ander blink.",
        false,
        "Dit is waar, maar dit gaan oor kleur. Ons het oor grootte gevra.",
      ),
    ]),
    tell(
      "Dieselfde soort deel kan anders lyk, en ook 'n ander werk doen.",
      "'n mol se pote grawe, 'n haas se pote hardloop",
    ),
    tell("Nou jy. Wat vergelyk jy? Kyk by elkeen net na daardie een ding."),
  ),
  idea(
    "idea-plant-needs",
    "Drie tamatieplante lyk siek, elkeen om 'n ander rede. Hoe vind jy uit hoekom?",
    tell(
      "'n Plant het verskeie dinge gelyk nodig. Kyk een vir een.",
      "Staan dit in die lig?",
      "Is die grond klam?",
      "Kan dit asemhaal, of is dit toegemaak?",
    ),
    tryOut("Een plant staan in die son, in grond so droog soos stof. Waarvan het dit te min?", [
      card("water", true, "Dit het baie lig, maar lig kan nie water se werk doen nie."),
      card("nog son", false, "Dit het genoeg son. Voel weer die grond."),
    ]),
    tell("Meer van die een help nie as 'n ander een ontbreek nie. Die plant het almal nodig."),
    tell("Nou jy. Gaan deur die lys. Wat het hierdie plant, en waarvan het dit te min?"),
  ),
  idea(
    "idea-cutting",
    "Ouma breek 'n takkie van haar malva af en gee dit vir jou. Wat kan jy daarmee doen?",
    tell(
      "So 'n takkie heet 'n steggie. Sit dit in klam grond. Ná 'n paar weke het dit sy eie wortels.",
      "takkie → wortels → 'n hele nuwe malva",
    ),
    tryOut("Het jy hiervoor 'n saad nodig gehad?", [
      card(
        "Nee, die takkie het self verder gegroei.",
        true,
        "Die takkie het sy eie wortels gemaak. Niemand het 'n saad geplant nie.",
      ),
      card(
        "Ja, een was in die takkie versteek.",
        false,
        "Sade word in blomme en vrugte gemaak, nie in 'n takkie nie.",
      ),
    ]),
    tell("Watter manier jy ook al kies, die nuwe plant is dieselfde soort as die oue."),
    tell("Nou jy. Watter stuk van die plant het jy? Kan daar 'n nuwe plant uit kom?"),
  ),
  idea(
    "idea-seed-wakes",
    "Ouma het die hele winter ertjiesade in 'n fles gehou. Hoekom het hulle nie daar begin groei nie?",
    tell(
      "'n Saad rus totdat twee dinge bymekaarkom.",
      "Dit kan water opneem.",
      "Dit is nie te koud nie.",
    ),
    tryOut("Jy sit ertjies in 'n nat lap in die vrieskas. Sal hulle begin groei?", [
      card(
        "Nee, dit is heeltemal te koud.",
        true,
        "Hulle het nou water, maar hulle is nog te koud.",
      ),
      card("Ja, hulle het water.", false, "Kyk weer na die lys. Water is net een van die twee."),
    ]),
    tell(
      "Daar is voedsel binne-in 'n saad. Eers later, as die plantjie bo die grond is, het dit lig nodig.",
    ),
    tell("Nou jy. Kyk na albei dinge. Is albei daar?"),
  ),
  idea(
    "idea-habitat",
    "'n Padda slaap onder 'n klip. Is die klip al wat die padda nodig het?",
    tell(
      "Volg die padda 'n hele dag lank.",
      "Hy eet insekte naby die dam.",
      "Hy kruip in die riete vir 'n reier weg.",
      "Die padda lê eiers in die water.",
    ),
    tryOut("Waar woon die padda dus?", [
      card(
        "in en om die hele dam",
        true,
        "Al wat hy nodig het, is daar: kos, water, wegkruipplek en plek vir sy eiers.",
      ),
      card("net onder sy klip", false, "Daar sou hy honger wees. Waar kry hy sy kos?"),
    ]),
    tell("Elke soort plek lyk anders: hoe nat, hoe warm, hoeveel bome."),
    tell("Nou jy. Hoe lyk hierdie plek? Wat kry 'n plant of dier daar?"),
  ),
  idea(
    "idea-shelter",
    "Termiete bou 'n hoop, en Pa bou 'n konynhok. Wat is anders aan die twee?",
    tell("Vra eers: wie het dit gemaak?", "'n Dier, of die natuur self", "'n Mens, vir 'n dier"),
    tryOut("Wie het 'n mol se tonnel onder die grond gemaak?", [
      card(
        "die mol self",
        true,
        "Geen mens het gehelp nie, dus hoort dit by die dinge uit die natuur.",
      ),
      card(
        "'n mens met 'n graaf",
        false,
        "Niemand grawe gate vir 'n mol nie. Hy grawe met sy eie pote.",
      ),
    ]),
    tell(
      "Kyk dan hoe dit gemaak is. En pas dit by die dier?",
      "een harde bedekking: 'n dop",
      "baie dun dele wat verbind is: 'n raam",
    ),
    tell("Nou jy. Wie het dit gemaak, hoe is dit gemaak, en watter dier moet daarin pas?"),
  ),
  idea(
    "idea-solid-liquid-gas",
    "Sit 'n lepel, sap en jou asem elkeen in 'n ballon. Wat doen elkeen?",
    tell(
      "Die lepel bly 'n lepel. Die sap loop af en lê onder. Jou asem maak alles vol.",
      "vaste stof: hou sy vorm",
      "vloeistof: loop na onder",
      "gas: maak al die plek vol",
    ),
    tryOut("Heuning beweeg baie stadig. Soos watter een is dit?", [
      card(
        "soos die sap",
        true,
        "Stadig of vinnig, dit loop steeds af en neem die fles se vorm aan.",
      ),
      card("soos die lepel", false, "Sou 'n druppel heuning op 'n bord 'n ronde druppel bly?"),
      card("soos jou asem", false, "Dan sou dit vanself uit die fles sweef."),
    ]),
    tell("As dit uit klein stukkies bestaan, kyk net na een stukkie. Wat doen dit?"),
    tell("Nou jy. Hou dit sy vorm, loop dit na onder, of maak dit al die plek vol?"),
  ),
  idea(
    "idea-heat-cool",
    "Jy blaas asem op 'n koue venster en dit word dof. Later is dit weer skoon. Wat het gebeur?",
    tell(
      "Vra eers: word dit warmer of kouer?",
      "Jou warm asem raak aan koue glas: dit koel af.",
      "Die son maak die wasem warm: dit word verhit.",
    ),
    tryOut("Waar het die wasem vandaan gekom?", [
      card(
        "van water in my asem",
        true,
        "Jy kon dit nie sien toe dit 'n gas was nie. Die koue glas het dit in druppeltjies verander.",
      ),
      card("van buite, deur die glas", false, "Water kan nie deur glas kom nie."),
    ]),
    tell(
      "Dit is steeds dieselfde stof, net in 'n ander vorm. En dit kan terugverander.",
      "hitte: vaste stof → vloeistof → gas",
      "koue: gas → vloeistof → vaste stof",
    ),
    tell("Nou jy. Word dit warmer of kouer? Wat was dit voor die tyd, en wat is dit daarna?"),
  ),
  idea(
    "idea-right-material",
    "Sou jy 'n braaipan van sjokolade maak? Hoekom nie?",
    tell(
      "Dink eers aan die werk. Vra dan hoe die materiaal moet wees.",
      "'n Pan se werk: op 'n warm stoof staan",
      "Dus mag dit nie smelt nie",
    ),
    tryOut("Jy soek iets om op te sit. Hoe moet 'n kussing wees?", [
      card(
        "Dit moet sag wees.",
        true,
        "Ons sê hoe dit is, nie wat dit kos of wie dit gemaak het nie.",
      ),
      card(
        "Dit moet goedkoop wees.",
        false,
        "Dit gaan oor die prys. Dink hoe dit is om daarop te sit.",
      ),
    ]),
    tell(
      "Dieselfde materiaal kan reg wees vir een werk en sleg vir 'n ander.",
      "Spons: goed om mee te was, sleg vir 'n boot",
    ),
    tell("Nou jy. Wat is die werk? Hoe moet die materiaal wees om dit te doen?"),
  ),
  idea(
    "idea-folded-strong",
    "'n Eierdoos is net dun karton. Hoe kan dit so baie eiers dra?",
    tell("Kyk van die kant af daarna. Dit is vol bulte en voue. Dit maak dit styf."),
    tryOut(
      "Hou 'n speelkaart aan een punt vas, met 'n muntstuk op die ander. Buig dit soos 'n geut. Wat gebeur?",
      [
        card(
          "Die gebuigde kaart hou die muntstuk beter.",
          true,
          "Dit is dieselfde kaart. Net sy vorm is anders.",
        ),
        card(
          "Dit maak geen verskil nie.",
          false,
          "Probeer dit met 'n ou kaart. Die plat een hang af.",
        ),
      ],
    ),
    tell(
      "Jy het dus nie meer papier nodig nie. Jy het 'n ander vorm nodig.",
      "lank en dun, of wyd en hol",
      "tel die sye: drie, vier of rond",
    ),
    tell("Nou jy. Is dit nog plat? Indien nie, watter vorm het dit gekry?"),
  ),
  idea(
    "idea-stiff-frame",
    "Heg vier kartonstroke met splitpenne by die hoeke aan mekaar. Druk teen een hoek. Wat gebeur?",
    tryOut("Wat sien jy?", [
      card(
        "Dit leun oor en word skeef.",
        true,
        "Die hoeke kan draai, dus hou vier stroke nie hul vorm nie.",
      ),
      card("Dit bly net soos dit was.", false, "Probeer dit met kartonstroke. Die hoeke draai."),
    ]),
    tell("Heg nou net drie stroke aan mekaar en druk. Niks draai nie. Geen hoek kan beweeg nie."),
    tell(
      "'n Raam met vier sye kan dus gehelp word. Wat moet jy byvoeg om vorms met drie sye te kry?",
    ),
    tell("Nou jy. Tel die sye van elke vorm in die raam. Watter een kan nie skeef word nie?"),
  ),
  idea(
    "idea-body-energy",
    "Jy lê heelnag in die bed en doen niks nie. In die oggend is jy honger. Hoekom?",
    tryOut("Wat het jou liggaam heelnag gedoen?", [
      card(
        "Dit het asemgehaal en my hart het aangehou klop.",
        true,
        "Jou liggaam het dus gewerk, selfs terwyl jy geslaap het.",
      ),
      card("Glad niks nie.", false, "Voel aan jou bors. Rus jou hart ooit?"),
    ]),
    tell(
      "'n Liggaam werk heeltyd, soms hard en soms net 'n bietjie.",
      "slaap: 'n bietjie",
      "teen 'n bult uitklim: baie",
    ),
    tell(
      "Daardie werk gebruik jou aandete op. Water en slaap is goed vir jou, maar dit is nie brandstof nie.",
    ),
    tell("Nou jy. Werk 'n liggaam hier, al is dit min? Wat hou dit aan die gang?"),
  ),
  idea(
    "idea-energy-chain",
    "Jy drink 'n glas melk. Waar het die energie in die melk begin?",
    tell("Gaan een stap op 'n slag terug.", "melk ← koei ← blare ← ?"),
    tryOut("Die blare het niks geëet nie. Hoe het hulle dus energie gekry?", [
      card(
        "Hulle het lig van bo af gevang.",
        true,
        "Blare kan met lig hul eie voedsel maak. Geen dier kan dit doen nie.",
      ),
      card(
        "Hulle het die grond geëet.",
        false,
        "Blare het nie 'n mond nie. Dink wat heeldag op 'n blaar val.",
      ),
    ]),
    tell(
      "In 'n ketting wys die pyl na die een wat die energie kry.",
      "blare → ruspe → janfrederik",
    ),
    tell("Nou jy. Gaan terug na die heel eerste stap. Of volg die pyle: wie gee, en wie kry?"),
  ),
  idea(
    "idea-in-out",
    "'n Haardroër zoem en blaas warm lug. Wat gaan in, en wat wil jy daaruit kry?",
    tell("Teken twee pyle, een wat ingaan en een wat uitkom.", "in → haardroër → uit"),
    tryOut("Wat gaan in, sodat dit kan werk?", [
      card(
        "elektrisiteit uit die prop",
        true,
        "As die krag af is, doen dit niks. Dit is dus wat ingaan.",
      ),
      card("warm lug", false, "Dit kom voor uit. Wat het dit nodig voordat dit kan blaas?"),
    ]),
    tell(
      "Meer as een ding kan uitkom. Vra: waarvoor het ek dit aangeskakel?",
      "warm lug: ja, dit is hoekom",
      "die gezoem: nee, niemand het dit nodig nie",
    ),
    tell("Nou jy. Wat gaan in, en waarvandaan? Wat kry jy daaruit?"),
  ),
  idea(
    "idea-vibrate",
    "Hou 'n liniaal op die tafelrand vas, buig die punt af en los dit. Hoekom zoem dit?",
    tryOut("Kyk na die punt van die liniaal terwyl dit zoem. Wat sien jy?", [
      card(
        "Dit gaan baie vinnig op en af.",
        true,
        "Daardie vinnige beweging is wat die klank maak.",
      ),
      card("Dit beweeg nie.", false, "Buig en los dit weer en kyk van 'n entjie af."),
    ]),
    tell(
      "Die liniaal laat dit wat langs hom is, skud. So gaan die skudding stukkie vir stukkie tot by jou oor.",
    ),
    tell(
      "Dit laat alles rondom skud, nie net aan een kant nie.",
      "Oor op die tafel, 'n maat tik ver weg: jy hoor dit ook",
    ),
    tell("Nou jy. Wat beweeg hier? Wat lê tussen dit en die oor?"),
  ),
  idea(
    "idea-loud-high",
    "'n Katjie miaau hard en 'n leeu brom saggies. Watter een is hoër, en watter een is harder?",
    tell(
      "Dit is twee verskillende vrae.",
      "Hoe hard? 'n Fluistering of 'n geskree",
      "Hoe hoog? 'n Voël se piep of 'n koei se bulk",
    ),
    tryOut("Jy tik ewe hard teen twee bottels, een klein en een groot. Wat is anders?", [
      card(
        "Die klein een klink hoër.",
        true,
        "Klein dinge vibreer vinniger. Vinniger vibrasies maak 'n hoër klank.",
      ),
      card("Die klein een klink dieper.", false, "Dink aan 'n muis en 'n koei. Watter een piep?"),
    ]),
    tell(
      "Klap saggies hande, en dan met meer krag. Net een van die twee vrae kry 'n nuwe antwoord.",
    ),
    tell("Nou jy. Het die krag verander, of die ding self: hoe groot, lank of styf dit is?"),
  ),
  idea(
    "idea-noise",
    "'n Deur klap een keer toe. Langsaan boor iemand van die oggend tot die aand. Watter een is erger?",
    tell("Vra twee vrae oor 'n klank.", "Is dit hard of onaangenaam?", "Hou dit aan en aan?"),
    tryOut("Wat sê jy van die deur?", [
      card(
        "Dit was hard, maar dadelik verby.",
        true,
        "Net een antwoord is ja. By die boor is albei ja.",
      ),
      card("Dit is net so erg soos die boor.", false, "Hoe lank het die slag geduur?"),
    ]),
    tell(
      "Diep in jou oor voel piepklein deeltjies klank. Te veel geraas breek hulle, en hulle groei nooit weer aan nie.",
    ),
    tell("Nou jy. Is dit hard, en hou dit lank aan? Wat kan dit aan 'n oor doen?"),
  ),
  idea(
    "idea-globe",
    "Jy kyk uit 'n ruimtetuig na ons planeet. Wat sien jy?",
    tell(
      "Van daar bo sien jy wat ons van die grond af nie kan sien nie.",
      "nêrens 'n rand nie, waar jy ook al vlieg",
      "wit wolke",
      "groot blou dele, en 'n bietjie bruin en groen",
    ),
    tryOut("Waarvan sien jy die meeste?", [
      card("blou", true, "Daarom noem mense dit die blou planeet. Wat is dit wat so blou lyk?"),
      card("bruin en groen", false, "Draai 'n aardbol stadig om. Watter kleur sien jy die meeste?"),
    ]),
    tell(
      "Grawe op enige plek diep genoeg, selfs op die seebodem, en jy kom by iets hards.",
      "Reg rondom: 'n smal blou waas. Wat kan dit wees?",
    ),
    tell(
      "Nou jy. Stel jou voor jy kyk uit die ruimte. Wat sien jy, en wat is daaronder of rondom?",
    ),
  ),
  idea(
    "idea-land-sea",
    "Jy vaar met 'n boot om Robbeneiland en kom weer uit waar jy begin het. Wat sê dit vir jou?",
    tryOut("Wat lê aan elke kant van Robbeneiland?", [
      card("die see", true, "Daarom kon jy reg rondom die eiland vaar."),
      card("nog land", false, "Dan sou jou boot op 'n strand vasgeloop het."),
    ]),
    tell(
      "Vra dan hoe groot dit is. Jy kan in omtrent 'n uur oor Robbeneiland stap.",
      "Die vasteland Afrika: weke met die motor van punt tot punt",
    ),
    tell("Nou jy. Is dit land of water? Wat lê daaromheen? Hoe groot is dit?"),
  ),
  idea(
    "idea-own-light",
    "In 'n donker kamer sien jy 'n kers en 'n spieël. Albei lyk helder. Wat is anders?",
    tryOut("Jy blaas die kers dood. Wat gebeur met die spieël?", [
      card(
        "Dit word ook donker.",
        true,
        "Die spieël het nie eie lig gehad nie. Dit het net die kers se lig teruggegee.",
      ),
      card("Dit hou aan skyn.", false, "Dink weer. Waar sou sy lig vandaan kom?"),
    ]),
    tell(
      "In die ruimte is dit net so. Party dinge gee hul eie lig. Ander word verlig, soos die spieël.",
      "eie lig: sterre",
      "verlig: planete en mane",
    ),
    tell(
      "En party dinge lyk net klein omdat hulle ver weg is.",
      "'n groot trok, ver af in die pad: so klein soos 'n speelding",
    ),
    tell("Nou jy. Maak dit sy eie lig? Hoe ver is dit? Wanneer kan ons dit sien?"),
  ),
  idea(
    "idea-just-right",
    "Jy maak jou hande by 'n vuur warm. Waar staan jy?",
    tryOut("Jy staan teenaan die vlamme. Wat gebeur?", [
      card("Ek brand.", true, "Te naby is sleg. Te ver is ook sleg, want dan bly jy koud."),
      card("Ek word lekker warm.", false, "Nie lank nie! So naby is dit gevaarlik."),
    ]),
    tell(
      "Daar is dus 'n goeie plek tussenin. Waar dink jy lê ons planeet?",
      "Mercurius, naby die Son: bedags warmer as 'n oond",
      "Neptunus, ver weg: kouer as enige vrieskas",
    ),
    tell(
      "Warmte alleen is nie genoeg nie. Sonder lig kan geen plant voedsel maak nie, en dan het niemand kos nie.",
    ),
    tell(
      "Nou jy. Wat kry hierdie lewende ding van die Son? Wat as dit baie meer kry, of baie minder?",
    ),
  ),
  idea(
    "idea-visit-moon",
    "'n Ruimtevaarder stap op die Maan. Hoekom dra sy 'n pak met 'n tenk op haar rug?",
    tryOut("Wat is in die tenk?", [
      card(
        "iets om in te asem",
        true,
        "Sy kry dit nie op die Maan nie, dus moet sy dit saambring.",
      ),
      card(
        "lig, want die Maan is donker",
        false,
        "Sy staan in helder sonskyn. Dink wat haar liggaam nodig het.",
      ),
    ]),
    tell("Sy kan hoog spring, en niks waai rond nie. Haar voetspore bly baie, baie jare daar."),
    tell(
      "Van die Aarde af sien ons die plek waar sy staan eers verlig, dan donker, dan weer verlig.",
      "die hele Maan: vol, half, dun skyfie, donker, weer vol",
      "Die Son verlig altyd die helfte. Ons sien meer of minder.",
    ),
    tell("Nou jy. Dink hoe sy daar staan. Wat is nie op die Maan nie? Waar kom die lig vandaan?"),
  ),
  idea(
    "idea-rocket",
    "Blaas 'n ballon op en los dit sonder om dit toe te knoop. Wat doen dit?",
    tryOut("Die lug jaag aan een kant uit. Waarheen gaan die ballon?", [
      card(
        "na die ander kant toe",
        true,
        "Die ballon druk die lug een kant toe uit, en die lug druk die ballon die ander kant toe.",
      ),
      card(
        "saam met die lug",
        false,
        "Probeer dit en kyk na die opening. Dit is altyd aan die stert.",
      ),
    ]),
    tell(
      "Net die ballon en sy lug het dit gedoen. Agter die ballon het niks gestaan om teen te druk nie.",
    ),
    tell(
      "Hoog bo ons is daar nie lug nie. Vlerke en propellers het lug nodig, dus werk hulle nie daar nie.",
    ),
    tell(
      "Nou jy. Wat gee die stoot? Watter kant toe gaan dit? Sou dit werk waar daar nie lug is nie?",
    ),
  ),
];
