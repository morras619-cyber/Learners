/**
 * KONSEP-lesse vir Lewensvaardigheid, Afrikaans, 2 Januarie 2027: dieselfde denke as
 * lessons-life-en.ts, in eie Afrikaans geskryf. Net kennis en denke: niks oor gevoelens, gesin,
 * geloof, maniere of 'n kind se eie gewoontes nie. Die voorbeelde is ons eie. 'n Eerstetaalleser en
 * 'n onderwyser moet elkeen nagaan.
 */
import { card, tell, tryOut, type WordLesson } from "./lesson";

const jonk: WordLesson[] = [
  {
    kind: "sub-who-works",
    band: "1-3",
    prompt: "Daar is 'n gat in Bheki se skoen. Wie kan dit heelmaak?",
    steps: [
      tell(
        "Mense leer om 'n werk te doen. Hulle het ook die regte goed daarvoor.",
        "verwer → 'n kwas, 'n leer",
        "haarkapper → 'n skêr, 'n kam",
      ),
      tryOut("Wie kan die gat in die skoen toemaak?", [
        card("'n skoenmaker", true, "Ja. Vir daardie werk het jy gom en 'n sterk naald nodig."),
        card("'n verwer", false, "Kyk na die verwer se goed. Sal verf 'n gat toemaak?"),
      ]),
      tell("Nou jou vraag. Wat moet gedoen word? Wie het die regte goed daarvoor?"),
    ],
    another: [
      tell("Nog 'n manier: wys 'n werk sonder woorde. 'n Maat raai wie jy is."),
      tryOut("Jy spuit water op rye jong boompies. Wie is jy?", [
        card("'n verwer", false, "Kyk na jou hande. Is dit 'n kwas?"),
        card("'n tuinier", true, "Ja. Wat jy doen, wys jou werk."),
      ]),
      tell("Nou wys jy die werk in jou vraag. Wat hou jy vas, en wat doen jy?"),
    ],
  },
  {
    kind: "sub-place-for",
    band: "1-3",
    prompt: "Jy sien stoele, skêre en groot spieëls. Watter plek is dit?",
    steps: [
      tell("'n Plek is vir iets gemaak. Die goed daarin wys waarvoor."),
      tryOut("Hoekom kom mense na die plek met skêre en spieëls?", [
        card("om hul hare te laat sny", true, "Ja. Daarvoor is daardie goed."),
        card("om te swem", false, "Daarvoor het jy diep water nodig. Sien jy water?"),
      ]),
      tell("Nou jou vraag. Wat is in daardie plek? Wat doen mense daarmee?"),
    ],
    another: [
      tell("Nog 'n manier: dink aan wat jy nodig het. Stap dan in jou kop daarheen."),
      tryOut("Die petrol in Pa se motor is amper op. Wat moet die regte plek hê?", [
        card("'n ry beddens", false, "Wie lê daar in 'n bed? Wat het die motor nodig?"),
        card("petrolpompe", true, "Ja. Hy ry dus na 'n vulstasie."),
      ]),
      tell("Nou stap jy in jou kop. Wat het jy nodig, en waar sien jy dit?"),
    ],
  },
  {
    kind: "sub-travel-way",
    band: "1-3",
    prompt: "'n Vlot, 'n stootfiets en 'n sweeftuig: waar gaan elkeen?",
    steps: [
      tell(
        "Kyk hoe elkeen gemaak is.",
        "vlot → plat, en dit dryf",
        "stootfiets → klein wiele wat rol",
        "sweeftuig → breë, ligte vlerke",
      ),
      tryOut("Jy sit die stootfiets op 'n dam. Wat gebeur?", [
        card("dit sink", true, "Ja. Klein wiele kan dit nie laat dryf nie."),
        card("dit dryf", false, "Is dit plat en lig, soos 'n vlot?"),
      ]),
      tell("Nou jou vraag. Hoe is elkeen gemaak? Wie of wat pas daarin?"),
    ],
    another: [
      tell("Nog 'n manier: speel met 'n boks. Jy verander dit vir elke rit."),
      tryOut("Jou boks moet veertig kinders dra. Wat verander jy?", [
        card("die kleur van die boks", false, "Tel nou die sitplekke. Kan almal sit?"),
        card("maak dit lank, met baie sitplekke", true, "Ja. Nou pas almal in."),
      ]),
      tryOut("Nou moet jou boks deur die lug gaan. Wat het dit nodig?", [
        card(
          "iets wat dit in die lug hou",
          true,
          "Ja. Vlerke kan dit doen. Daar is ook ander maniere.",
        ),
        card(
          "nog vier wiele",
          false,
          "Wiele het grond onder hulle nodig. Is daar grond in die lug?",
        ),
      ]),
      tell("Nou bou jy elkeen in jou vraag uit 'n boks. Wat kort dit?"),
    ],
  },
  {
    kind: "sub-six-legs",
    band: "1-3",
    prompt: "Is 'n skerpioen 'n insek? Tel eers!",
    steps: [
      tell(
        "Klein is nie genoeg nie. 'n Insek het twee dinge. Tel hulle.",
        "ses bene",
        "'n lyf met drie dele",
      ),
      tryOut("'n Skerpioen het agt bene en twee knypers. Is dit 'n insek?", [
        card("nee", true, "Reg, jy het goed getel. Agt is te veel."),
        card("ja, want dit is klein", false, "Klein tel nie. Hoeveel bene is daar?"),
      ]),
      tell("Nou jou vraag. Tel elkeen se bene in jou kop."),
    ],
    another: [
      tell("Nog 'n manier: maak 'n insek van klei. Rol drie balletjies in 'n ry."),
      tryOut("Jy het stokkies vir bene. Hoeveel kom aan elke kant?", [
        card("vier", false, "Vier en vier is agt. Dit is te veel."),
        card("drie", true, "Ja. Drie en drie is ses."),
      ]),
      tell("Nou maak jy die diere in jou vraag. Wie lyk soos jou insek?"),
    ],
  },
  {
    kind: "sub-sun-up",
    band: "1-3",
    prompt: "Ma vat 'n flits om die bok te soek. Waar is die son?",
    steps: [
      tell(
        "Die son maak dit vir ons dag. Ons draai daarvan weg, en dit word donker.",
        "son kom op → dag → son gaan onder → donker",
      ),
      tryOut("Ma het buite 'n flits nodig. Waar is die son nou?", [
        card("onder", true, "Ja. Ons sien dit nie, daarom is dit donker."),
        card("hoog bo", false, "Dan sou dit lig wees. Sou Ma 'n flits nodig hê?"),
      ]),
      tell("Nou jou vraag. Is die son op of onder? Wat sien jy buite?"),
    ],
    another: [
      tell("Nog 'n manier: teken 'n geel boks en 'n donkerblou boks."),
      tryOut("Jou skaduwee speel saam met jou op die gras. Watter boks?", [
        card(
          "die donkerblou boks",
          false,
          "'n Skaduwee het sterk lig nodig. Waar kom dit vandaan?",
        ),
        card("die geel boks", true, "Ja. Die son het jou skaduwee gemaak."),
      ]),
      tell("Nou sit jy jou vraag in 'n boks. Watter kleur, en hoekom?"),
    ],
  },
  {
    kind: "sub-weather-wear",
    band: "1-3",
    prompt: "Daar is ys op die gras. Watter sokkies vat jy?",
    steps: [
      tell("Vra eers oor die weer.", "Is dit warm of koud?", "Is dit nat of droog? Waai die wind?"),
      tryOut("Daar is ys op die gras. Watter sokkies help jou voete?", [
        card("dik wolsokkies", true, "Ja. Hulle hou jou eie warmte binne."),
        card("dun sokkies", false, "Jou warmte gaan daardeur uit. Probeer die ander."),
      ]),
      tell("Nou jou vraag. Hoe is die weer? Wat het jou lyf dan nodig?"),
    ],
    another: [
      tell("Nog 'n manier: jy het 'n papierpop. Maak haar reg om uit te gaan."),
      tryOut("Haar hande is yskoud. Wat help hulle?", [
        card("'n oop venster", false, "Dan kom daar nog koue lug in. Wat hou dit weg?"),
        card("diep sakke", true, "Ja. Daarin bly haar eie warmte by haar."),
      ]),
      tell("Nou sit jy die pop in jou vraag. Kry sy warm of koud? Word sy nat?"),
    ],
  },
  {
    kind: "sub-animal-home",
    band: "1-3",
    prompt: "'n Wesp, 'n vlakvark en 'n waterskilpad: hoe kry elkeen 'n huis?",
    steps: [
      tell(
        "Diere kry op drie maniere 'n huis. Kyk wat die dier doen.",
        "wesp → kou hout en maak 'n huis",
        "vlakvark → trek in 'n ou gat in",
        "waterskilpad → sy huis gaan op sy rug saam",
      ),
      tryOut("'n Rysmier bring nat grond, bietjie vir bietjie, en stapel dit op. Wat doen hy?", [
        card("hy trek in 'n ou huis in", false, "Was die hoop voorheen daar? Wie het dit gemaak?"),
        card("hy maak 'n huis", true, "Ja. Bietjie vir bietjie word dit groot."),
      ]),
      tell("Nou jou vraag. Is hierdie dier soos die wesp, die vlakvark of die waterskilpad?"),
    ],
    another: [
      tell("Nog 'n manier: jy is die dier. Kyk na jou lyf. Wat kan dit doen?"),
      tryOut("Jy het sterk voorkloue. Wat kan jy met sand doen?", [
        card("daarin grawe", true, "Ja. Daarvoor is kloue goed."),
        card("daaroor vlieg", false, "Voel jy vlerke? Kyk na jou kloue."),
      ]),
      tryOut("Jy het geen kloue en geen snawel nie. Dit is koud. Wat soek jy?", [
        card("'n snawel om te leen", false, "Niemand leen dit uit nie. Wat is klaar daar vir jou?"),
        card("'n plek wat klaar daar is", true, "Ja. Jy kan nie een maak nie, dus soek jy rond."),
      ]),
      tell("Nou is jy die dier in jou vraag. Wat kan jou lyf doen?"),
    ],
  },
  {
    kind: "sub-who-feeds",
    band: "1-3",
    prompt: "'n Hamster, 'n donkie en 'n jakkals is honger. Wie gee elkeen kos?",
    steps: [
      tell(
        "Vra wie die dier versorg.",
        "hamster → mense by die huis",
        "donkie → die boer",
        "jakkals → niemand: hy soek sy eie kos",
      ),
      tryOut("'n Ystervark grawe snags wortels in die veld uit. Wie gee hom kos?", [
        card("niemand", true, "Ja. Hy sorg vir homself. Ons los hom in die veld."),
        card("'n boer", false, "Het 'n boer die wortels gebring? Wie het gegrawe?"),
      ]),
      tell("Nou jou vraag. Wie versorg elke dier? Hoeveel plek het hy nodig?"),
    ],
    another: [
      tell("Nog 'n manier: teken 'n erf, 'n plaas en die oop veld."),
      tryOut("'n Vlakvark hou van modder en baie plek. Waar teken jy hom?", [
        card("op 'n klein erf", false, "Waar sal hy hardloop, grawe en rol? Soek meer plek."),
        card("in die oop veld", true, "Ja. Daar het hy plek, en niemand voer hom nie."),
      ]),
      tell("Nou teken jy die diere in jou vraag. Waar kan elkeen goed lewe?"),
    ],
  },
  {
    kind: "sub-pet-needs",
    band: "1-3",
    prompt: "Zinzi se hamster bly in 'n hok. Wat moet sy vir hom doen?",
    steps: [
      tell(
        "'n Troeteldier in 'n hok kan homself nie help nie.",
        "Hy kan nie die kraan oopdraai nie.",
        "Hy kan nie die sak saad oopmaak nie.",
        "Hy kan nie sy hok uitvee nie.",
      ),
      tryOut("Die strooi in die hok is nat en dit ruik sleg. Wie kan dit vervang?", [
        card("die hamster", false, "Kan hy nuwe strooi gaan haal? Wie kan?"),
        card("Zinzi", true, "Ja. Daarvoor het die hamster haar nodig."),
      ]),
      tell("Nou jou vraag. Wat het die dier nodig? Kan hy dit self kry?"),
    ],
    another: [
      tell("Nog 'n manier: jy is een dag lank die troeteldier."),
      tryOut("Jou hok is so klein soos 'n skoenboks. Wat kort jy?", [
        card("plek om te hardloop", true, "Ja. Jou bene wil beweeg."),
        card("'n kleiner hok", false, "Probeer jou bene strek. Pas dit?"),
      ]),
      tell("Nou is jy die dier in jou vraag. Hoe voel jy, en wat help?"),
    ],
  },
  {
    kind: "sub-plant-body",
    band: "1-3",
    prompt: "Jy trek 'n onkruid uit en kyk daarna. Waarvoor is elke stuk?",
    steps: [
      tell(
        "Kyk van onder na bo na die onkruid.",
        "onder in die grond → dit drink en hou vas",
        "die lang middelstuk → dit dra water op",
        "plat en groen → dit maak kos in die son",
      ),
      tryOut("Jy sny die onkruid middeldeur. Wat kry die boonste stuk nou nie meer nie?", [
        card("water", true, "Ja. Dit kan nie meer boontoe kom nie."),
        card("son", false, "Die son skyn nog daarop. Wat kom van onder af?"),
      ]),
      tell("Nou jou vraag. Waar aan die onkruid is daardie stuk? Wat doen dit?"),
    ],
    another: [
      tell("Nog 'n manier: jy is 'n plant. Staan stil met jou tone in die sand."),
      tryOut("Die wind stoot jou. Wat hou jou aan die grond vas?", [
        card("my hare", false, "Jou hare waai rond. Watter deel is in die sand?"),
        card("my voete", true, "Ja. Hulle hou vas, diep onder."),
      ]),
      tryOut("Jy maak jou hande in die son oop. Watter stuk van die plant is dit?", [
        card("'n plat, groen een", true, "Ja. Dit vang die lig."),
        card("een in die donker grond", false, "Is daar son onder die grond? Kyk boontoe."),
      ]),
      tell("Nou wys jy jou vraag met jou eie lyf. Waar is dit?"),
    ],
  },
  {
    kind: "sub-seed-round",
    band: "1-3",
    prompt: "Daar is plat, wit goedjies binne-in 'n pampoen. Wat kan hulle word?",
    steps: [
      tell("Sade gaan al in die rondte.", "saad → jong plant → groot plant → vrug → nuwe sade"),
      tryOut("Jy plant een van die plat, wit goedjies. Wat sien jy ná twee weke?", [
        card("'n groot, ryp pampoen", false, "Dit neem maande. Wat kom eerste?"),
        card("'n klein groen plantjie", true, "Ja. Daardie plat ding was dus 'n saad."),
      ]),
      tell("Nou jou vraag. Waar in die rondte is jy? Wat was daar eers, en wat daarna?"),
    ],
    another: [
      tell("Nog 'n manier: jy is 'n speurder. Is dit 'n saad, of lyk dit net so?"),
      tryOut("Jy kry 'n kraal en 'n droë ertjie. Hoe vind jy uit?", [
        card("plant albei en wag", true, "Ja. 'n Saad kan groei. 'n Kraal kan nie."),
        card("kyk watter een rond is", false, "Albei is rond. Wat kan net 'n saad doen?"),
      ]),
      tell("Nou is jy 'n speurder met jou vraag. Wat sal groei, en wat nie?"),
    ],
  },
  {
    kind: "sub-mostly-sugar",
    band: "1-3",
    prompt: "'n Mielie en 'n suigstokkie: watter een voed jou lyf?",
    steps: [
      tell(
        "Kyk wat in die kos is.",
        "mielie → daar is baie in wat jou help groei",
        "suigstokkie → amper net suiker",
      ),
      tryOut("Fudge word met baie suiker gemaak. By watter een pas dit?", [
        card("die suigstokkie", true, "Ja. Dit is nou en dan lekker. Dit is nie 'n ete nie."),
        card("die mielie", false, "Proe dit in jou kop. Waarvan is dit vol?"),
      ]),
      tell("Nou jou vraag. Wat is in elkeen? Wat help jou lyf groei?"),
    ],
    another: [
      tell("Nog 'n manier: jy het twee flesse. Een is groot en een is klein."),
      tryOut("Die klein fles is vir nou en dan. Wat gaan daarin?", [
        card("spinasie", false, "Spinasie help jou om gesond te bly. Jy mag dit dikwels eet."),
        card("fudge", true, "Ja. 'n Bietjie nou en dan is in orde."),
      ]),
      tell("Nou sit jy die kos in jou vraag in 'n fles. Hoekom daardie een?"),
    ],
  },
  {
    kind: "sub-keep-fresh",
    band: "1-3",
    prompt: "Gaar pasta en droë pasta staan in die kombuis. Watter een word eerste sleg?",
    steps: [
      tell(
        "Kieme maak kos sleg. Kieme leef, en daarom het hulle sekere dinge nodig.",
        "warm en nat → baie meer kieme",
        "koud → kieme groei amper nie",
        "droog → kieme kan nie drink nie",
      ),
      tryOut("Die gaar pasta staan die hele dag in die warm kombuis. Wat gebeur?", [
        card("kieme groei daarin", true, "Ja. Dit is warm en nat. Dit kan jou siek maak."),
        card("dit bly goed", false, "Dit is warm en nat. Wie hou daarvan?"),
      ]),
      tell("Nou jou vraag. Is daardie kos nat of droog? Waar groei kieme amper nie?"),
    ],
    another: [
      tell("Nog 'n manier: jy is 'n kiem. Jy wil 'n groot familie hê."),
      tryOut("Waarheen gaan jy?", [
        card(
          "in 'n sak droë meel in",
          false,
          "Daar is niks om te drink nie. Jy kan nie groei nie.",
        ),
        card("in warm, oop sop in", true, "Ja. Warm en nat: 'n partytjie vir kieme."),
      ]),
      tryOut("Iemand sit jou sop waar dit yskoud is. En nou?", [
        card("ek groei amper nie", true, "Ja. Jy sit daar, styf en koud."),
        card("ek groei vinniger", false, "Jy voel styf en koud. Wil jy nog groei?"),
      ]),
      tell("Nou is jy die kiem in jou vraag. Waar sou jy nie wou bly nie?"),
    ],
  },
  {
    kind: "sub-house-test",
    band: "1-3",
    prompt: "Jy bou buite 'n speelhuis van lakens. Wat kan die weer doen?",
    steps: [
      tell(
        "Die weer toets 'n huis.",
        "wind → dit stoot",
        "reën → dit soek 'n pad na binne",
        "koue → dit kruip deur dun goed",
      ),
      tryOut("Jy het 'n laken en 'n kombers. Watter een keer die koue die beste?", [
        card("die laken", false, "Hou dit teen die lig. Is dit dik of dun?"),
        card("die kombers", true, "Ja. Die koue kruip nie so maklik daardeur nie."),
      ]),
      tell("Nou jou vraag. Wat doen die weer? Wat sal dit keer?"),
    ],
    another: [
      tell("Nog 'n manier: bou 'n huis vir 'n pop. Dan is jy die weer."),
      tryOut("Jy blaas hard, en die muur van sneesdoekies val om. Wat nou?", [
        card(
          "gebruik iets wat styf en swaar is",
          true,
          "Ja. Nou kan jou wind dit nie omstoot nie.",
        ),
        card("gebruik 'n dunner sneesdoekie", false, "Blaas weer. Staan dit, of val dit?"),
      ]),
      tell("Nou toets jy die huis in jou vraag. Blaas daarop, en maak dit nat."),
    ],
  },
  {
    kind: "sub-sign-says",
    band: "1-3",
    prompt: "'n Bord wys klippe wat van 'n berg af val. Wat sê dit?",
    steps: [
      tell("'n Bord kan sonder woorde praat. Kyk na die prent. Dink wat kan gebeur."),
      tryOut("Klippe val in die prent van die berg af. Wat sê die bord?", [
        card("Hier is klippe te koop.", false, "Kyk weer. Waarheen gaan die klippe?"),
        card("Pas op vir klippe.", true, "Ja. Die prent wys wat hier kan gebeur."),
      ]),
      tell("Nou jou vraag. Wat is in die prent? Met wie praat die bord?"),
    ],
    another: [
      tell("Nog 'n manier: jy teken die bord. Iemand wat nie kan lees nie, moet dit verstaan."),
      tryOut("Daar is diep modder op die paadjie. Wat teken jy?", [
        card("'n man tot by sy knieë in modder", true, "Ja. Almal sien wat kan gebeur."),
        card("'n groot glimlag", false, "'n Glimlag sê dit is pret. Sou mense inloop?"),
      ]),
      tell("Nou dink jy aan wie jou bord geteken het. Wat wou hulle sê?"),
    ],
  },
  {
    kind: "sub-heart-works",
    band: "1-3",
    prompt: "Jy teken 'n prent. Dan hop jy tien keer. Wat doen jou hart?",
    steps: [
      tell(
        "Jou lyf hou daarvan om te werk. Dan bly dit sterk.",
        "groot bewegings → die hart klop vinnig",
        "sit stil → die hart klop stadig",
      ),
      tryOut("Themba stoot sy rolstoel vinnig teen 'n helling op. Wat werk hard?", [
        card("sy arms en sy hart", true, "Ja. Dit is goed vir albei."),
        card("niks, want hy sit", false, "Kyk na sy arms. Wat doen hulle?"),
      ]),
      tell("Nou jou vraag. Wat werk daar? Sou jou hart vinniger klop?"),
    ],
    another: [
      tell("Nog 'n manier: sit 'n hand op jou bors en voel."),
      tryOut("Wanneer gaan dit baie vinnig doef-doef-doef?", [
        card("wanneer jy teken", false, "Jou hand beweeg net 'n bietjie. Probeer iets groters."),
        card("nadat jy tien keer gehop het", true, "Ja. Jou hart moes werk."),
      ]),
      tell("Nou doen jy jou vraag in jou kop. Is dit soos teken, of soos hop?"),
    ],
  },
  {
    kind: "sub-then-now",
    band: "1-3",
    prompt: "Die krag is 'n hele dag af. Wat kan jy nog doen?",
    steps: [
      tell(
        "Die meeste huise het lank gelede nie krag of enjins gehad nie. Vra hoe iets werk.",
        "met die hand, met vuur of met 'n dier → dit het toe gewerk",
        "met 'n prop, 'n battery of petrol → dit het later gekom",
      ),
      tryOut("Jy vee met 'n bossie droë gras. Kon mense dit lank gelede doen?", [
        card("nee", false, "Soek 'n prop of 'n battery. Is daar een?"),
        card("ja", true, "Ja. Dit het net 'n hand nodig."),
      ]),
      tell("Nou jou vraag. Hoe werk elke ding? Wat het dit nodig?"),
    ],
    another: [
      tell("Nog 'n manier: maak of dit 'n dag is sonder proppe, sonder batterye en sonder petrol."),
      tryOut("Jy wil op daardie dag musiek hê. Wat doen jy?", [
        card("sing en klap hande", true, "Ja. Mense het dit nog altyd gedoen."),
        card(
          "skakel 'n radio aan",
          false,
          "Dit het 'n prop of 'n battery nodig. Wat het niks nodig nie?",
        ),
      ]),
      tell("Nou sit jy jou vraag in daardie dag. Wat werk, en wat werk nie?"),
    ],
  },
  {
    kind: "sub-star-or-not",
    band: "1-3",
    prompt: "'n Groot, koue klip vlieg deur die ruimte. Is dit 'n ster?",
    steps: [
      tell(
        "Vra twee dinge oor 'n lig in die lug.",
        "Is dit baie warm en maak dit sy eie lig? → 'n ster",
        "Kry dit net lig van 'n ster af? → nie 'n ster nie",
      ),
      tryOut("Die klip is koud. Lig van ver af val daarop. Is dit 'n ster?", [
        card("nee", true, "Reg. 'n Koue klip maak nie self lig nie."),
        card("ja", false, "Kan 'n koue klip lig maak? Vra die eerste ding weer."),
      ]),
      tell("Nou jou vraag. Watter is warm en maak lig? Watter kry net lig?"),
    ],
    another: [
      tell("Nog 'n manier: speel dit in die donker. Jy staan in die middel met 'n flits."),
      tryOut("'n Maat stap met 'n bal om jou. Wat laat die bal skyn?", [
        card("die bal self", false, "Skakel die flits af. Sien jy nog die bal?"),
        card("my flits", true, "Ja. Die bal kry net lig van jou af."),
      ]),
      tell("Nou soek jy hulle in jou vraag. Wie is die flits? Wie is die bal?"),
    ],
  },
  {
    kind: "sub-soil-grains",
    band: "1-3",
    prompt: "Jy druk nat grond in jou hand. Bly dit bymekaar?",
    steps: [
      tell(
        "Grond is klein stukkies, of korrels. Hoe groot is hulle?",
        "sand → groot stukkies wat los lê",
        "klei → piepklein stukkies wat vasklou",
      ),
      tryOut("Jy rol nat grond tot 'n lang slang. Dit breek nie. Watter stukkies is daarin?", [
        card("groot, los stukkies", false, "Dié val uitmekaar. Wat klou aan mekaar vas?"),
        card("piepklein stukkies", true, "Ja. Hulle klou aan mekaar vas as hulle nat is."),
      ]),
      tell("Nou jou vraag. Groot of piepklein stukkies? Wat sou jou vingers voel?"),
    ],
    another: [
      tell("Nog 'n manier: vat 'n bietjie sout en 'n bietjie meel. Vryf dit."),
      tryOut("Watter een voel soos sand?", [
        card("die sout", true, "Ja. Jy kan elke stukkie voel."),
        card("die meel", false, "Dit voel glad. Kan jy een enkele stukkie voel?"),
      ]),
      tryOut("Jy drup water op albei. Watter een kan jy knie?", [
        card("die sout", false, "Die stukkies gly weg van mekaar. Probeer die ander."),
        card("die meel", true, "Ja. Piepklein stukkies met water klou vas."),
      ]),
      tell("Nou jou vraag. Is dit meer soos die sout, of meer soos die meel?"),
    ],
  },
  {
    kind: "sub-sense-part",
    band: "1-3",
    prompt: "Jou oë is toe. Jy weet dat die klip koud is. Hoe?",
    steps: [
      tell("Ons vind op verskillende maniere dinge uit.", "kyk, luister, ruik, proe, voel"),
      tryOut("Jou oë is toe, en die klip is koud. Hoe weet jy?", [
        card("ek het dit gehoor", false, "Koue maak nie 'n geluid nie. Waaraan raak die klip?"),
        card("ek het dit gevoel", true, "Ja. Jou vel het dit gesê."),
      ]),
      tell("Nou jou vraag. Doen dit, of dink daaraan. Watter deel werk?"),
    ],
    another: [
      tell("Nog 'n manier: maak of een deel rus."),
      tryOut("Jy het dik sokkies oor jou hande. Wat is nou moeilik?", [
        card("om 'n knoop vas te maak", true, "Ja. Die dik sokkies is in die pad."),
        card("om 'n liedjie te sing", false, "Sing jy met jou hande? Probeer dit."),
      ]),
      tell("Nou laat jy 'n deel in jou vraag rus. Wat is dan moeilik?"),
    ],
  },
];

/** Dieselfde denke vir albei graadgroepe. */
const albei = (band: WordLesson["band"]): WordLesson[] => [
  {
    kind: "sub-dirt-meets",
    band,
    prompt: "Iemand gooi ou kleurstof in 'n stroom. Wie kry dit volgende?",
    steps: [
      tell(
        "Vuilheid bly nie op een plek nie. Volg dit.",
        "kleurstof → stroom → 'n koei drink daar",
        "modder → skoene → die vloer → die baba se hande",
      ),
      tryOut("Die stroom met die kleurstof loop by die koeie verby. Wat drink hulle?", [
        card("skoon water", false, "Waarheen is die kleurstof? Volg die stroom."),
        card(
          "water met kleurstof in",
          true,
          "Ja. Die koeie het niks gedoen nie, maar hulle kry dit.",
        ),
      ]),
      tell("Nou jou vraag. Waarheen gaan die vuilheid? Wie of wat kry dit?"),
    ],
    another: [
      tell("Nog 'n manier: laat een druppel ink in 'n glas water val."),
      tryOut("Jy wag 'n bietjie. Waar is die ink nou?", [
        card("deur die hele glas", true, "Ja. Dit versprei vanself."),
        card("nog in een druppel", false, "Kyk na die kleur van die water. Wat het gebeur?"),
      ]),
      tryOut("Jy wil die ink weer uithaal. Hoe maklik is dit?", [
        card("baie moeilik", true, "Ja. Dit is dus beter as dit nooit inkom nie."),
        card("maklik, met my vingers", false, "Die ink is oral. Kan jy dit vashou?"),
      ]),
      tell("Nou soek jy die ink in jou vraag. Waarheen versprei dit?"),
    ],
  },
  {
    kind: "sub-use-less",
    band,
    prompt: "Neo kook 'n vol ketel vir een koppie tee. Wat is te veel?",
    steps: [
      tell(
        "Vra twee dinge oor wat ons gebruik.",
        "Het iemand dit nou nodig?",
        "Kan dit met minder werk?",
      ),
      tryOut("Sop kook in 'n oop pot, en die hitte vlieg weg. Wat vra minder krag?", [
        card("die deksel op die pot", true, "Ja. Die hitte bly in, en die stoof werk minder."),
        card("'n warmer stoof", false, "Dan vlieg nog meer hitte weg. Hoe hou jy dit in?"),
      ]),
      tell("Nou jou vraag. Wat word daar gebruik? Het iemand alles nodig?"),
    ],
    another: [
      tell("Nog 'n manier: tel. Wat lê aan die einde in die vullis of die drein?"),
      tryOut("Jy draai 'n geskenk in een vel papier toe, of in drie. Wat maak minder rommel?", [
        card("drie velle", false, "Tel daarna die velle. Hoeveel lê daar?"),
        card("een vel", true, "Ja. Dit is dieselfde geskenk, met een vel om weg te gooi."),
      ]),
      tell("Nou tel jy in jou vraag. Wat is aan die einde vermors?"),
    ],
  },
];

const ouer: WordLesson[] = [
  {
    kind: "sub-clear-goal",
    band: "4-7",
    prompt: "'Ek wil goed wees in skaak.' Hoe sal jy weet wanneer jy dit bereik het?",
    steps: [
      tell(
        "'n Wens is nog nie 'n plan nie. Drie vrae maak dit een.",
        "Wat presies gaan ek doen?",
        "Hoeveel, of hoe dikwels?",
        "Wanneer kyk ek of dit werk?",
      ),
      tryOut("Watter sin oor skaak kan jy Woensdag afmerk?", [
        card("Wees 'n skaakster.", false, "Hoe sou jy Woensdag weet? Wat sou jy afmerk?"),
        card("Speel hierdie week twee potte skaak.", true, "Ja. Jy kan tel: twee potte, of nie."),
      ]),
      tryOut("Zola skryf: 'Speel teen môre 500 potte.' Dit is duidelik. Wat is die probleem?", [
        card("niemand kan dit doen nie", true, "Ja. Een dag is te kort. Maak dit kleiner."),
        card("sy kan dit nie tel nie", false, "Potte kan sy tel. Is daar genoeg tyd?"),
      ]),
      tell("Nou jou vraag. Kan jy dit tel, betyds doen, en later weer kyk?"),
    ],
    another: [
      tell(
        "Nog 'n manier: beplan saam met 'n maat 'n staptog.",
        "waarheen → hoe ver elke dag → wanneer ons op die kaart kyk",
      ),
      tryOut("Jy sê net: 'Ons stap eendag 'n bietjie.' Wat vra jou maat?", [
        card("waarheen, en wanneer?", true, "Ja. Daarsonder begin niemand stap nie."),
        card("niks, alles is duidelik", false, "Probeer jou maat ontmoet. Waar gaan jy wag?"),
      ]),
      tryOut("Ná twee uur wys die kaart dat julle op 'n ander pad is. Wat nou?", [
        card(
          "stap aan, 'n plan is 'n plan",
          false,
          "Elke tree vat julle verder weg. Waarvoor is die kaart?",
        ),
        card("verander die roete", true, "Ja. Daarom kyk julle op pad na die kaart."),
      ]),
      tell("Nou teken jy jou vraag as 'n staptog. Wat kort nog, of wat pas waar?"),
    ],
  },
  {
    kind: "sub-water-hides",
    band: "4-7",
    prompt: "Jy sien 'n foto van 'n bruin dam. Hoe diep is dit?",
    steps: [
      tell("Water steek goed weg. Vra elke keer wat jy sien, en wat jy nie sien nie."),
      tryOut("Kyk na die bruin dam op die foto. Wat weet jy verseker?", [
        card(
          "dat die water bruin is",
          true,
          "Ja. En dit is al. Wat onder lê, kan jy nie weet nie.",
        ),
        card("dat dit vlak is", false, "Kan jy die bodem sien? Hoe weet jy dit?"),
      ]),
      tryOut("In 'n film val 'n blaar op 'n rivier wat kalm lyk. Dit is weg. Wat sê dit?", [
        card("die blaar kan swem", false, "'n Blaar beweeg nie vanself nie. Wat het dit beweeg?"),
        card("die water beweeg vinnig", true, "Ja. Al lyk dit kalm, is dit nie altyd veilig nie."),
      ]),
      tell("Nou jou vraag. Wat steek die water daar weg? Wie sou moeilikheid betyds sien?"),
    ],
    another: [
      tell(
        "Nog 'n manier: drie vrae voordat enigiemand naby water kom.",
        "Wat kan ek nie sien nie?",
        "Wat kan vinnig verander?",
        "Wie is daar om te help?",
      ),
      tryOut("Die lug is swart oor die berg waar die rivier begin. Watter vraag is dit?", [
        card(
          "Wat kan vinnig verander?",
          true,
          "Ja. Die rivier kan styg, al is dit hier nog droog.",
        ),
        card("Wie is daar om te help?", false, "Dit gaan oor mense. Wat doen reën met 'n rivier?"),
      ]),
      tell("Nou vra jy die drie vrae oor jou vraag. Watter een help jou die meeste?"),
    ],
  },
];

export const LIFE_LESSONS_AF: WordLesson[] = [...jonk, ...albei("1-3"), ...albei("4-7"), ...ouer];
