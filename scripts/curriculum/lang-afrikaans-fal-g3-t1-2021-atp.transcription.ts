/**
 * Word-for-word transcription of the 2021 Revised Annual Teaching Plan: Afrikaans First Additional Language: Grade 3, Term 1
 * (Afrikaans Eerste Addisionele Taal), from docs/sources/2021_ATP_Afrikaans_FAL_Grade_3_Term_1.pdf.
 *
 * No newer plan for this subject and grade was on the DBE website when this was made, so the
 * 2021 revised plan is used. It is clearly labelled as such.
 *
 * The plan is a week grid. Each 'CAPS Topic' band is one topic, titled as printed; each cell under
 * it is one objective, word for word, with its week(s) (and the row's name) as the concept.
 * Guidelines, resources, assessment and other notes are in WEEKLY_NOTES (spreadsheet only, not
 * imported). Everything here is DRAFT until a qualified teacher has checked it against the PDF.
 *
 * Made by reading the PDF's ruled table lines with a script (rows and columns from the rules,
 * cells spanning several weeks kept together), checking pages against the page images, and
 * checking by script that every printed word is kept. This file is only used to build the review
 * spreadsheet.
 */
import type { Flag, TopicRow, WeeklyNote } from "./g4-maths-2026-atp.transcription";

export const SOURCE = {
  curriculumVersion: "2026 ATP",
  documentName:
    "2021 Revised Annual Teaching Plan: Afrikaans First Additional Language: Grade 3, Term 1",
  documentVersion: "2021 revised ATP",
  documentYear: 2021,
  documentFile: "docs/sources/2021_ATP_Afrikaans_FAL_Grade_3_Term_1.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsFP.aspx",
  subject: "Afrikaans Eerste Addisionele Taal",
  subjectCode: "AFRFAL",
  grade: 3,
};

const HOURS = "Not given per topic (see the topic note)";

export const TOPICS: TopicRow[] = [
  {
    code: "AFRFAL-G3-T1-01",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Tema",
    atpPages: "2",
    objectives: [
      { concept: "Weeks 1-6", text: "Konsolidasieprogram en Basislynassessering", atpPage: 2 },
      { concept: "Weeks 7-8", text: "Wat is vriendskap", atpPage: 2 },
      { concept: "Week 9", text: "Vasberadenheid (Voorgestel)", atpPage: 2 },
      { concept: "Week 10", text: "Vasberadenheid (Voorgestel)", atpPage: 2 },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G3-T1-02",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LUISTER EN PRAAT",
    atpPages: "2-5",
    note: "Behandel op Maandae, Woensdae en Vrydae\n– Begin met 'n groetvorm\n– Liedjie\n– Oop vraag (Vraag met geen verkeerde antwoord nie)\n– Woordeskat vir die dag, en die sig woorde",
    objectives: [
      {
        concept: "Week 1",
        text: "Groet\nOnderwyseres vra 3 – 4 leerders individueel. a. Onderwyseres: Goeiemôre! Hoe gaan dit? b. Leerder: Dit gaan goed, dankie, en met jou?",
        atpPage: 2,
      },
      {
        concept: "Week 2",
        text: "Groet\nOnderwyseres vra 3 – 4 leerders individueel. a. Onderwyseres: Goeiemôre. Hoe voel jy vandag? b. Leerder: Goeiemôre, Ek voel bly / Ek voel hartseer.",
        atpPage: 2,
      },
      {
        concept: "Week 3",
        text: "Groet\nOnderwyseres vra 3 – 4 leerders individueel. a. Onderwyseres: Hallo, waar bly jy?? b. Leerder: Hallo, ek bly in __.",
        atpPage: 2,
      },
      {
        concept: "Week 4",
        text: "Groet\nOnderwyseres vra 3 – 4 leerders individueel. a. Onderwsyeres: Hallo, wat is jou naam? b. Leerder: Hallo, my naam is __. c. Onderwyseres: Goed om jou te ontmoet. d. Leerder: Goed om jou ook te ontmoet.",
        atpPage: 2,
      },
      { concept: "Week 5", text: "Groet\nLaat twee leerders mekaar groet.", atpPage: 2 },
      {
        concept: "Week 6",
        text: "Groet\n1. Vra 3 – 4 leerders individueel. a. Onderwyseres: Goeiedag, hoe lyk die weer vandag? b. Leerder: Goeiedag, vandag se weer lyk__.\n2. Vra die leerders om na mekaar te DRAAI EN GESELS en oefen om mekaar te groet.",
        atpPage: 2,
      },
      { concept: "Week 7", text: "Groet", atpPage: 2 },
      { concept: "Week 8", text: "Groet", atpPage: 2 },
      {
        concept: "Week 9",
        text: "Groet\nVra verskillende leerders: “Hoe oud is jy?” Laat die leerder reageer met: “Ek is …. jaar oud.”.",
        atpPage: 2,
      },
      { concept: "Week 10", text: "Groet", atpPage: 2 },
      {
        concept: "Weeks 1-2 (Liedjies/ Rympies)",
        text: "Speel ‘n speletjie om aandag te trek:\nJuffrou sê\n1. Sê aan leerders om op te staan.\n2. Verduidelik dat julle verskillende bewegings gaan doen, soos: vat aan jou kop; wikkel jou neus; spring drie keer; ens. 3, Indien jy sê, “juffou sê” moet die leerders die aksie uitvoer.\n4. Indien jy nie sê “Juffrou sê” nie, moet die leerders stil staan.\n5. Wanneer ‘n leerder die aksie uitvoer wanneer jy nie gesê het “Juffrou sê” nie, is die leerder uit en moet gaan sit.\n6. Die wenner is die laaste leerder wat bly staan, of wanneer tyd om is.",
        atpPage: 3,
      },
      {
        concept: "Weeks 3-4 (Liedjies/ Rympies)",
        text: 'Leer \'n AANDAG SOEKER, bv..:\n1-2-3 OË OP MY.\n1-2-3 OË OP JOU!\n2. Gee leerders opdrag om met hul maats te praat.\n3. Wanneer hulle hoor "1-2-3 OË OP MY" moet hulle OPHOU PRAAT.\n4. Hulle moet sê, "1-2-3 OË OP JOU.”\n5. Hulle moet dan stil sit met hul oë op die onderwyser.',
        atpPage: 3,
      },
      {
        concept: "Weeks 5-6 (Liedjies/ Rympies)",
        text: 'Leer \'n NUWE AANDAG TREKKER, bv.:\nAs jy my kan hoor, klap een keer.\n(klap)\n2. Gee leerders opdrag om met hul maats te praat.\n3. Wanneer hulle hoor "AS JY MY KAN HOOR KLAP EEN KEER" moet hulle ophou praat.\n4. Hulle moet een keer hande klap.\n5. Doen dit met verskillende getalle totdat jy die aandag van al die leerders het.\n6. Hulle moet stil in hul sitplek sit met hul oë op die onderwyser.',
        atpPage: 3,
      },
      {
        concept: "Week 7 (Liedjies/ Rympies)",
        text: "Lirieke | Aksies\nVyf klein duifies sit in ‘n ry. | Hou vyf vingers in die lug.\nDie een sê: Koer, koer, ek moet gaan. | Hou hande bak voor die mond.\nWeg vlieg hy | Swaai arms en maak of jy weg vlieg\nVier klein duifies sit in ‘n ry. | Vat een vinger we gen wys vier vingers\nHerhaal vir vier, drie, twee en een.",
        atpPage: 3,
      },
      {
        concept: "Week 8 (Liedjies/ Rympies)",
        text: "Lirieke | Aksies\nDruk, druk, druk jou maat | Hou jouself vas en wieg heen en weer\nAl lyk hul ook hoe snaaks | Wys na verskille nde maats\nSpring en help en speel en lag | Maak of jy spring, help, speel en lag\nDruk hul almal vas! | Gee ‘n maat ‘n drukkie (of maak of jy iemand ‘n drukkie gee)",
        atpPage: 3,
      },
      {
        concept: "Week 9 (Liedjies/ Rympies)",
        text: "Lirieke | Aksies\nTrenry: Sakke pakke | Haak arms in en beweeg vorentoe en agtertoe soos ‘n trein (of maak net arm beweging vorentoe en agtertoe)\nSout en peper | Hou aan met arm beweging\nGeen my stoom | Hou aan met arm beweging\nDan loop ek beter | Hou aan met arm beweging",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Liedjies/ Rympies)",
        text: "Lirieke | Aksies\nWas jou hande skoon. Silwersko on, blink en skoon. | Doen aksie van hande was.\nWas jou hande skoon. Was die kieme af. | Doen aksie van hande was\nWas die handpal ms, bokante, tussen-in jou vingers in. | Vryf hande teen mekaar, bokante en tussen vingers.\nWas jou hande skoon en spoel die skuim dana f. | Aksie van hande was en spoel hande af met water.",
        atpPage: 3,
      },
      {
        concept: "Week 1 (Vraag van die dag)",
        text: "Verdeel jou klas in 6 groepe (gemengde vermoë). Hulle moet weet in watter groep hulle is (bv. kleure, diere, blomme ens.) vir die VRAAG VAN DIE DAG. Op\nMaandae, Woensdae en Vrydae sal jy 'n vraag skryf (wat verband hou met jou tema) en met geen verkeerde antwoorde op die bord nie. Die leerders moet weet in watter groep hulle is. Bel 'n groep om te staan, te sit, ens.",
        atpPage: 3,
      },
      {
        concept: "Week 2 (Vraag van die dag)",
        text: "Herinner die leerders aan die VRAAG VAN DIE DAG groepe. a. Speel ‘n speleltjie met die leerders deur verskillende groepe, verskillende aktiwiteite te laat doen bv.:\n– Rooi groep: staan op\n– Oranje groep: klap drie keer hande\n– Groen groep: draai in die rondte.",
        atpPage: 3,
      },
      {
        concept: "Week 3 (Vraag van die dag)",
        text: '1. Trek die volgende vraag en grafiek op die skryfbord: Wat is jou gunstelingkleur?\noranje | rooi | pers\n1. Gebruik DEMONSTRASIE om vir leerders te wys hoe om die vraag te beantwoord. Voldoen aan sosiale distansiëring, indien nodig, en vra \'n groep om te staan en leerders antwoord van hul lessenaar. Indien sosiale distansiëring nie meer nodig is nie, kan die leerders na die bord geroep word. Die doel is vir leerders om te praat. Nadat \'n leerder byvoorbeeld geantwoord het "My gunstelingkleur is groen" vra die klas: "Wat is haar/sy gunsteling kleur?"',
        atpPage: 3,
      },
      {
        concept: "Week 4 (Vraag van die dag)",
        text: '1. Skryf die volgende vraag en grafiek op die skryfbord getrek word: Wat is jou gunsteling vrugte? appel | lemoen | perske\n1. Gebruik DEMONSTRASIE om vir leerders te wys hoe om die vraag te beantwoord. Voldoen aan sosiale distansiëring, indien nodig, en vra \'n groep om te staan en leerders antwoord van hul lessenaar. Indien sosiale distansiëring nie meer nodig is nie, kan die leerders na die bord geroep word. Die doel is vir leerders om te praat. Nadat \'n leerder byvoorbeeld geantwoord het "My gunsteling vrugte is appels" vra die klas: "Wat is haar/sy gunsteling vrugte?"',
        atpPage: 3,
      },
      {
        concept: "Week 5 (Vraag van die dag)",
        text: '1. Skryf die volgende vraag en grafiek op die skryfbord: Wat is jou gunsteling dier? kat | hond | voël\n1. Gebruik\nDEMONSTRA SIE om vir leerders te wys hoe om die vraag te beantwoord. Voldoen aan sosiale distansiëring, indien nodig, en vra \'n groep om te staan en leerders antwoord van hul lessenaar. Indien sosiale distansiëring nie meer nodig is nie, kan die leerders na die bord geroep word. Die doel is vir leerders om te praat. Nadat \'n leerder byvoorbeeld geantwoord het "My gunsteling dier is \'n hond" vra die klas: "Wat is haar/sy gunsteling dier?"',
        atpPage: 3,
      },
      {
        concept: "Week 6 (Vraag van die dag)",
        text: 'Oefen die vraag van die dag deur \'n vraag te hê soos "Waarvan hou jy die meeste, Vleis, groente of vrugte?"',
        atpPage: 3,
      },
      {
        concept: "Week 7 (Vraag van die dag)",
        text: "Plaas 'n vraag op die bord wat verband hou met jou tema met geen verkeerde antwoord nie. Die doel is vir leerders om die taal te praat. Vra hulle die vraag, hulle reageer en daarna vra jy die klas om te herhaal",
        atpPage: 3,
      },
      {
        concept: "Week 8 (Vraag van die dag)",
        text: "Plaas 'n vraag op die bord wat verband hou met jou tema met geen verkeerde antwoord nie. Die doel is vir leerders om die taal te praat.",
        atpPage: 3,
      },
      {
        concept: "Week 9 (Vraag van die dag)",
        text: "Skryf 'n vraag op die bord wat verband hou met die tema en laat 'n groep antwoord. Daar is geen verkeerde of regte antwoorde nie. Byvoorbeeld, Waarvan hou jy die meeste om te eet op jou verjaarsdag; koek of roomys?",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Vraag van die dag)",
        text: "Skryf 'n vraag op die bord wat verband hou met die tema en laat 'n groep antwoord. Daar is geen verkeerde of regte antwoorde nie.",
        atpPage: 3,
      },
      {
        concept: "Week 2 (Voorgestelde Woordeskat)",
        text: "Leer leerders die woord: dieselfde. a. Deel leerderboeke uit. b. Teken 'n EENVOUDIGE",
        atpPage: 4,
      },
      {
        concept: "Week 3 (Voorgestelde Woordeskat)",
        text: "Leer leerders die woord: anders a. Hou 1-5 vingers in die lug. b. Verduidelik dat leerders 'n ANDER",
        atpPage: 4,
      },
      {
        concept: "Week 4 (Voorgestelde Woordeskat)",
        text: "Dieselfde of anders. a. Versamel 'n paar voorwerpe, soos: 2 DBE werkboeke, 'n potlood, 2 stukke",
        atpPage: 4,
      },
      {
        concept: "Week 5 (Voorgestelde Woordeskat)",
        text: "Leer leerders die woord: meer. a. Teken 'n streep af in die middel van die skryfbord. b. Teken VIER",
        atpPage: 4,
      },
      {
        concept: "Week 6 (Voorgestelde Woordeskat)",
        text: "Leer leerders die woord: minder. a. Gee OPDRAG AAN DRIE leerders om aan die een kant van jou te kom",
        atpPage: 4,
      },
      {
        concept: "Week 7 (Voorgestelde Woordeskat)",
        text: "vriendskap, betroubaar, eerlik, vriendelik, beste vriend, geheim, belofte, fluister, terg, verdedig,",
        atpPage: 4,
      },
      {
        concept: "Week 8 (Voorgestelde Woordeskat)",
        text: "vriendelike, skaam, uitgaande, ontmoet, deurdagte, vrygewige, geduldig, eienskap, positief, negatief, vergewe,",
        atpPage: 4,
      },
      {
        concept: "Week 9 (Voorgestelde Woordeskat)",
        text: "vasberadenheid, vasbeslote, belangrik, talent, prys, resies, lint, trofee, versperring, gratis, eienaar, kaal",
        atpPage: 4,
      },
      {
        concept: "Week 10 (Voorgestelde Woordeskat)",
        text: "vooruit, agter, dankbaar, skenk, houding, besluit, besluit, doel, ignoreer, kla, los, energie",
        atpPage: 4,
      },
      {
        concept: "Week 2 (van die gekose tema.)",
        text: "vorm op die bord. c. Verduidelik dat leerders DIESELFDE vorm in hul eie boek moet teken. d. Herhaal 4-5 keer.",
        atpPage: 5,
      },
      {
        concept: "Week 3 (van die gekose tema.)",
        text: "aantal vingers moet hou. c. Herhaal 4-5 keer",
        atpPage: 5,
      },
      {
        concept: "Week 4 (van die gekose tema.)",
        text: "kryt, 'n uitveër. b. Wys leerders enige twee van die voorwerpe. c. Verduidelik dat indien die voorwerpe dieselfde is, leerders DUIME OP moet wys. d. As die voorwerpe nie dieselfde is nie, moet hulle DUIME AF wys.",
        atpPage: 5,
      },
      {
        concept: "Week 5 (van die gekose tema.)",
        text: "SIRKELS aan die een kant. c. Teken TWEE SIRKEL aan die ander kant. d. Vra leerders watter kant meer het. e. HERHAAL met verskillende getalle sirkels.",
        atpPage: 5,
      },
      {
        concept: "Week 6 (van die gekose tema.)",
        text: "staan. b. Gee EEN leerder opdrag om aan die ander kant van u te kom staan. c. Vra leerders: Watter groep het MINDER leerders? D. HERHAAL met verskillende getalle leerders.",
        atpPage: 5,
      },
      { concept: "Week 7 (van die gekose tema.)", text: "onvriendelik, dreig", atpPage: 5 },
      { concept: "Week 8 (van die gekose tema.)", text: "avontuurlustig", atpPage: 5 },
      { concept: "Week 7 (Sigwoorde)", text: "kom ons, gaan, walvis, wat, boelie", atpPage: 5 },
      { concept: "Week 8 (Sigwoorde)", text: "elke, gemaak, van, dan, nag", atpPage: 5 },
      { concept: "Week 9 (Sigwoorde)", text: "gelukkig, sal, klein, want, gaan", atpPage: 5 },
      { concept: "Week 10 (Sigwoorde)", text: "kinders, kyk, wat, baie, het gekom", atpPage: 5 },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G3-T1-03",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LEES - GROEP BEGELEIDE LEES",
    atpPages: "6",
    note: "Behandel Maandae, Dinsdae, Woensdae, Donderdae, Vrydae",
    objectives: [
      {
        concept: "Week 1",
        text: "Basislyn-assessering:\n– Mondelinge leesvlotheid om leesgroepe te bepaal.\n– Lees die storie in die basislyn-assessering en beantwoord die vrae.",
        atpPage: 6,
      },
      {
        concept: "Weeks 2-4",
        text: "Roep leerders individueel na u om hul leesgroep te bepaal. Probeer om jou klas in 5 groepe te verdeel. Hou 3 tekste gereed (Een gemiddelde, een makliker, een moeiliker. - of die EGRA instrument).\nGroep 1: Hierdie leerder ken geen of baie min woorde. Dit lyk nie of die leerder letterklankverhoudings herken nie\nGroep 2: Hierdie leerder ken net 'n paar algemene woorde. Dit lyk nie of hy/sy letterklankverhoudings herken nie. Hierdie leerder het baie hulp nodig om voorheen onsigbare woorde te lees.\nGroep 3: Hierdie leerder ken 'n paar algemene woorde. Hierdie leerder het hulp nodig om voorheen onsigbare woorde te dekodeer. Groep 4: Hierdie leerder ken baie algemene woorde en kan die meeste woorde dekodeer. Hierdie leerder het soms hulp nodig om woorde te dekodeer.\nGroep 5: Hierdie leerder ken baie algemene woorde en kan voorheen onsigbare woorde dekodeer. Hy/sy lees met vlotheid en uitdrukking. Dit is een van die beste lesers in die klas.",
        atpPage: 6,
      },
      {
        concept: "Weeks 5-6",
        text: "1. Leer roetines vir Groep begeleide lees. a. Stel monitors aan om leerders stil te hou. b. Stel boekmonitors aan. c. Verduidelik die toilet permit.\n2. Leer leerders hoe om werkkaarte te gebruik wanneer jy met 'n groep leerders/leerder besig is.",
        atpPage: 6,
      },
      {
        concept: "Weeks 7-10",
        text: "Luister na een groep op 'n dag terwyl die res van die klas ander aktiwiteite soos werkkaarte kan doen.\nKies teks wat geskik is vir die groep.\nHersien eers die sigwoorde van die week.\nVra individuele leerders om vir jou te lees. Voldoen aan sosiale distansiëring indien nodig en bel leerders een vir een om vir jou te kom lees. Laat hulle net in 'n klein groepie sit en lees, indien geen sosiale distansiëring meer vereis word nie.",
        atpPage: 6,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G3-T1-04",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LEES - GEDEELDE LEES",
    atpPages: "6",
    note: "Behandel Dinsdae en Donderdae",
    objectives: [
      {
        concept: "Weeks 1-6",
        text: "Basislynassessering: Beantwoord eenvoudige vrae oor die storie.\nBegrip aktiwiteite",
        atpPage: 6,
      },
      { concept: "Week 7", text: "Dinsdag 1 – Pre-Lees\nDonderdag – Eerste Lees", atpPage: 6 },
      { concept: "Week 8", text: "Dinsdag – Tweede Lees Donderdag-Post-Lees", atpPage: 6 },
      { concept: "Week 9", text: "Dinsdag 1 – Pre-Lees\nDonderdag – Eerste Lees", atpPage: 6 },
      { concept: "Week 10", text: "Dinsdag – Tweede Lees\nDonderdag- Nalees", atpPage: 6 },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G3-T1-05",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "KLANKE",
    atpPages: "7",
    note: "Behandel Maandae, Woensdae, Vrydae",
    objectives: [
      {
        concept: "Week 1",
        text: "Basislyn-assessering gedoen op klanke wat in Graad 2 gedoen is: tweevokaal klanke; konsonant kombinasies, konsonantrwee klanke, Identifiseer letterklank verhoudings van alle enkele klanke.",
        atpPage: 7,
      },
      {
        concept: "Week 2",
        text: "Hersiening:\nTweevokaal klanke: ei/eu\nMaandag:\nStel die klank en woorde bekend\nWoensdag:\nBou en breek woorde op Vrydag: Woordbou",
        atpPage: 7,
      },
      {
        concept: "Week 3",
        text: "Hersiening: Konsonanttwee klanke st/dr\nMaandag:\nStel die klank en woorde bekend\nWoensdag:\nBou en breek woorde op Vrydag: Woordbou",
        atpPage: 7,
      },
      {
        concept: "Week 4",
        text: "Konsonanttwee klanke: gl/pl\nMaandag:\nStel die klank en woorde bekend\nWoensdag:\nBou en breek woorde op\nVrydag:\nWoordbou",
        atpPage: 7,
      },
      {
        concept: "Week 5",
        text: "Konsonanttwee klanke klanke: br/fr\nMaandag:\nStel die klank en woorde bekend\nWoensdag:\nBou en breek woorde op\nVrydag:\nWoordbou",
        atpPage: 7,
      },
      {
        concept: "Week 6",
        text: "Konsonantwee klanke: dr/kr\nMaandag:\nStel die klank en woorde bekend\nWoensdag:\nBou en breek woorde op\nVrydag: Woordbou",
        atpPage: 7,
      },
      {
        concept: "Week 7",
        text: "Konsonanttwee klanke aan die einde van woorde:- lf\nMaandag:\nStel die klank en woorde bekend\nWoensdag:\nBou en breek woorde op\nVrydag:\nWoordbou",
        atpPage: 7,
      },
      {
        concept: "Week 8",
        text: "Konsonanttwee klanke aan die einde van woorde:\n-nt\nMaandag:\nStel die klank en woorde bekend\nWoensdag:\nBou en breek woorde op Vrydag: Woordbou",
        atpPage: 7,
      },
      {
        concept: "Week 9",
        text: "Konsonanttwee klanke aan die einde van woorde:\n-rk\nMaandag:\nStel die klank en woorde bekend\nWoensdag:\nBou en breek woorde op\nVrydag:\nWoordbou",
        atpPage: 7,
      },
      {
        concept: "Week 10",
        text: "Konsonanttwee klanke: sk\nMaandag:\nStel die klank en woorde bekend\nWoensdag:\nBou en breek woorde op\nVrydag: Woordbou",
        atpPage: 7,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G3-T1-06",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "SKRYF",
    atpPages: "7-8",
    note: "Dinsdae en Donderdae",
    objectives: [
      {
        concept: "Weeks 1-3",
        text: "Basislyn-assessering:  Taalstrukture informeel geleer:  Kreatiewe Skryfwerk: o Sit geskommelde sinne in die korrekte volgorde. o Skryf 'n paragraaf van | 1. Verduidelik dat leerders hulself sal teken en twee sinne sal oor hulself sal skryf. 2. Gebruik omtrent 3 sinne. o Organiseer inligting in 'n eenvoudige grafiese vorm. o Gebruik sommige selfstandige naamwoorde en voornaamwoorde wanneer in skryfproses. o Gebruik die teenwoordige, verlede en toekomende tyd in die skryfproses. o Gebruik leestekens korrek. | DEMONSTRASIE om jouself op die skryfbord te teken.",
        atpPage: 7,
      },
      {
        concept: "Week 4",
        text: "1. Verduidelik dat leerders hul gevoelens op die eerste dag van die skool sal teken.\n2. Leerders sal twee sinne oor hul gevoelens op die eerste dag van die skool skryf.\n3. Gebruik DEMONSTRASIE om jouself op die skryfbord te teken. 4. Gebruik DEMONSTRASIE om twee sinne by jou tekening te voeg.",
        atpPage: 7,
      },
      {
        concept: "Week 5",
        text: "1. Verduidelik dat leerders hul gunsteling dier sal teken. Dan sal leerders twee sinne oor hul gunsteling dier skryf.\n2. Gebruik DEMONSTRA SIE om jou gunsteling dier op die skryfbord te teken.\n3. Gebruik DEMONSTRA SIE om twee sinne sin by jou tekening te voeg.",
        atpPage: 7,
      },
      {
        concept: "Week 6",
        text: "1. Verduidelik dat leerders hul huis sal teken.\n2. Leerders skryf twee sinne oor hul huis.\n3. Gebruik DEMONSTRASIE om jou huis op die skryfbord te teken. 4. Gebruik DEMONSTRASIE om twee sinne by jou tekening te voeg.",
        atpPage: 7,
      },
      {
        concept: "Week 7",
        text: "Onderwerp: Skryf ‘n paragraaf oor “Hoe om ‘n goeie vriend te wees”.\nDinsdag\nOm 'n goeie vriend te wees beteken ...\nEk is 'n goeie vriend, want...\nEk is ook 'n goeie vriend, want …\nDonderdag:\nEk hou daarvan wanneer my vriende... Ek hou ook daarvan wanneer my vriende... Om 'n goeie vriend te wees is belangrik, want …",
        atpPage: 7,
      },
      {
        concept: "Week 8",
        text: 'Dinsdag: Leerders wysig hul paragraaf van die vorige week.\nSkryf ‘n kontrolelys op die bord, bv.\nEk het hoofletters gebruik.\nEk het leestekens gebruik(.!?)\nEk het my sinne hardop gelees.\nEk het my besitlike voornaamwo orde nagegaan\nDonderdag\nLeerders herskryf hul paragraaf, voeg foto\'s by en kry dit gereed om "gepubliseer" te word.',
        atpPage: 7,
      },
      {
        concept: "Week 9",
        text: "DINSDAG: Skryf 'n lys oor wat jy vasbeslote is om te doen.\nDinge wat ek vasbeslote is om te doen: Donderdag: Skryf 'n kort paragraaf oor een van die dinge op jou lys van Dinsdag.\n1. Ek is vasbeslote om...\n2. Ek is vasbeslote om...\n3. Ek is vasbeslote om...\nDonderdag: Skryf 'n kort paragraaf oor een van die dinge op jou lys van Dinsdag",
        atpPage: 7,
      },
      {
        concept: "Week 10",
        text: "Onderwerp: Skryf 'n paragraaf oor 'n doelwit wat jy vasbeslote voel om te bereik.\nDi | Do\nMy doelwi t is om... Ek sal... Ek sal ook … | Ek voel doelgerig om hierdie doelwit te bereik, want ... Dit is vir my belangrik , want... Ek dink ek sal ...voel wanneer my doelwit bereik word.",
        atpPage: 7,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G3-T1-07",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "TAALGEBRUIK",
    atpPages: "8-9",
    note: "VRYDAE",
    objectives: [
      {
        concept: "Week 7",
        text: "1. Verduidelik dat leerders oor besitlike voornaamwoorde sal leer.\n2. Verduidelik dat ons besitlike voornaamwoorde gebruik om te wys dat iets aan iemand behoort.",
        atpPage: 8,
      },
      {
        concept: "Week 8",
        text: "Voornaamwoorde\nPersoonlike voornaamwoorde ek;• jy;• hy;• sy;• ons;• hulle\nEk praat, jy praat, hy praat, sy praat, ons praat, hulle praat .\nDoen dieselfde met meer werkwoorde",
        atpPage: 8,
      },
      {
        concept: "Week 9",
        text: "Meervoude\nWoorde met dubbel vokale:\nBoot – bote\nMuur – mure\nEen klinker val weg\nWoorde met kort vokale:\nBok – bokke\nRot – rotte\nLaaste konsonant word dubbel klank + “e”",
        atpPage: 8,
      },
      {
        concept: "Week 10",
        text: "Teenwoordige en toekomede tyd\nVerduidelik eers die werkwoord (aksie word)\nSkryf ‘n paar werkwoorde op die bord (praat, loop, sing, speel, skryf, spring)\nVerduidelik dat wanneer ons “sal” voor hierdie sit, dat dit iets is wat nog moet plaasvind (sal praat, sal loop, sal sing, sal speel, sal skryf, sal spring) ens.",
        atpPage: 8,
      },
      {
        concept: "Week 7 (Uitgebreide aktiwiteite)",
        text: "Teken en skryf oor jou en jou vriende",
        atpPage: 9,
      },
      {
        concept: "Week 8 (Uitgebreide aktiwiteite)",
        text: "Teken en skryf oor die geskenk wat jy aan jou vriend gee op sy/haar verjaarsdag.",
        atpPage: 9,
      },
      {
        concept: "Week 9 (Uitgebreide aktiwiteite)",
        text: "Teken iets wat jy regtig wil wen",
        atpPage: 9,
      },
      {
        concept: "Week 10 (Uitgebreide aktiwiteite)",
        text: "Teken en skryf oor 'n tyd wat jy iets gewen het",
        atpPage: 9,
      },
    ],
    priorKnowledge: [],
  },
];

export const WEEKLY_NOTES: WeeklyNote[] = [
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 1,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 1\nEERSTE ADDISIONELE TAAL GRAAD 3\nHersiende Nasionale Onderrigplan\nRIGLYNE OOR HOE OM DIE AANGEPASTE KURRIKULUM VIR TALE IN GRONDSLAGFASE TE GEBRUIK:\nNeem asseblief kennis van die volgende:\n1. Die KABV-dokument vir kwartaal 1-4 (2020) is in een dokument gekombineer.\n2. Die kurrikulum is aangepas om die kernkonsepte en -vaardighede aan te spreek.\n3. Die eerste paar weke moet gebruik word om klanke / konsepte te onderrig wat nie in die vorige jaar aangespreek is nie. Dit kan van toepassing wees op termyn 4 klanke wat nie geleer is nie, soos fl-, sl-; pl- ;br-; dr-;\ngr-; tr; oo; ee\n6. Leerders sal op verskillende vlakke wees. Alle skole sal nie dieselfde wees nie. As 'n skool dit nie nodig vind nie, moet hulle KABV volg vanaf kwartaal 1-inhoud.\n7. Die onderwerpe / temas en woordeskat vir FAL is slegs voorstelle en nie verpligtend nie. Onderwysers moet temas gebruik wat op die skoolkonteks van toepassing is. Kies jou woordeskat volgens jou tema.\n9. Wanneer groepwerk gedoen word, moet sosiale distansiëring nagekom word.\nRiglyne vir assessering: Grondlyn/Basislyn-assessering:\nMoet gedurende die eerste 10 dae van terugkeer skool toe gedoen word.\nGrondlyn/Basislyn-aktiwiteite moet nie 'n alleenstaande aktiwiteit wees nie, maar geintegreer word met die onderrig- en leerproses.\nMoet informeel en meestal deur waarneming gedoen word.\nDie assesseringsaktiwiteite sal op vorige graadinhoud fokus.\nDie doel van die aktiwiteite sal wees om die vlak van die leerders te bepaal om die onderrig- en leerproses vir die pad vorentoe te lei.\nSkoolgebaseerde Assessering:\nAssessering vind deurlopend in die Grondslagfase plaas.\n'n Groter fokus moet op formatiewe assessering wees.\nWord gelei deur die SBA-riglyne. (Rubrieke en kontrolelyste word in hierdie gids gevind.)\nRubrieke is slegs voorstelle.\nAssessering kan slegs plaasvind op inhoud wat onderrig word. Assesseringsitems wat dienooreenkomstig aangepas moet word.\n1",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 2,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 1\n2021 JAARLIKSE ONDERRIGPLAN – KWARTAAL 1: AFRIKAANS EERSTE ADDISIONELE TAAL: Graad 3\nKwartaal 1\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 dae\n2",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 2,
    text: "Tema\nKABV- onderwerp\nKern Konsepte, Vaardighede en Waardes:",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 3,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 1\nKwartaal 1\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 dae\n3",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 3,
    text: "Liedjies/ Rympies\nVraag van die dag",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 4,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 1\n4",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 4,
    text: "Voorgestelde Woordeskat Die woordeskat sal afhang",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 5,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 1\n5",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 5,
    text: "van die gekose tema. (Leer 4 woorde per dag vanaf week 3)\nSigwoorde\nKurrikulum dekking Datum voltooi",
  },
  {
    term: 1,
    kind: "Kurrikulum dekking Datum voltooi",
    weeks: "1-10",
    atpPage: 5,
    text: "– Gaan voort om 'n mondelinge (luister en praat) woordeskat te ontwikkel met behulp van temas of onderwerpe.\n– Volg en gee instruksies.\n– Verstaan en reageer op eenvoudige vrae.\n– Neem deel aan 'n kort gesprek oor 'n bekende onderwerp.\n– Memoriseer en dra eenvoudige gediggies, aksierympies en liedjies voor.\n– Speel taalspeletjies.\n– Lees hardop uit eie boek in 'n begeleide leesgroep saam met die onderwyser. Die hele groep lees dieselfde storie of niefiksie-teks saam met die onderwyser.\n– Gebruik die leesstrategieë wat in die Huistaal geleer word om sin te maak en self te monitor wanneer jy lees (klanke, konteks leidrade, strukturele analise, sigwoorde).\n– Lees met toenemende vlotheid en uitdrukking.\n– Toon 'n begrip van leestekens wanneer jy hardop lees.\n– Gaan voort om 'n sigwoordeskat op te bou van die begeleide, gedeelde en onafhanklike lees.",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 6,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 1\nKwartaal 1\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 dae\n6",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 6,
    text: "KABV- onderwerp\nKern Konsepte, vaardighede en waardes\nKurrikulum dekking Datum voltooi\nKABV- onderwerp\nKern Konsepte, Vaardighede en Waardes",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 7,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 1\n7",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 7,
    text: "Kurrikulum dekking Datum voltooi\nKABV- onderwerp\nKern Konsepte, Vaardighede en Waardes\nKurrikulum dekking Datum voltooi\nKABV- onderwerp\nKern Konsepte, Vaardighede en Waardes",
  },
  {
    term: 1,
    kind: "Kurrikulum dekking Datum voltooi",
    weeks: "1-10",
    atpPage: 7,
    text: "– Luister na kort stories, persoonlike herhalings, nie-fiksie tekste vertel of lees uit 'n Grootboek of geïllustreerde plakkaat vir genot.\n– Beantwoord letterlike begripsvrae.\n– Voorspel wat volgende in 'n storie of persoonlike hervertelling sal gebeur.\n– Druk gevoelens oor die storie uit. Beskryf hoe die storie hom/haar laat voel het.\n– Vertel die storie oor.\n– Lees eie en ander se skryfwerk.\n– Lees bekende gedigte en rympies.\n– Identifiseer letterklankverhoudings van alle enkelklanke.\n– Bou en klank (3-4-letter) woorde met klanke wat reeds bemeester is.\n– Herken tweevokaalklanke.bv. oe (boek); ie (dier)\n– Herken tweekonsonantkombinasies.bv. -lf; -nt; -rk; -rs aan die einde van die woorde wo-lf; se-nt; vu-rk; ke-rs.\n– Gebruik handskrifvaardighede wat in Huistaal onderrig word.\n– Skryf toenemend komplekse lyste met opskrifte.\n– Skryf 'n paragraaf van 4-6 sinne oor 'n bekende onderwerp.\n– Gebruik die skryfproses (opstel, skryf, redigering en publisering).\n– Gebruik leestekens wat reeds in Huistaal onderrig is.\n– Spel algemene woorde korrek uit en poog om onbekende woorde met behulp van klankkennis te spel. Bou eie woordbank en persoonlike woordeboek. Gebruik kinders se woordeboeke.",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 8,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 1\n8",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 8,
    text: "Kurrikulum dekking Datum voltooi\nKABV- onderwerp\nKern Konsepte, Vaardighede en Waardes",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 9,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 1\n9",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 9,
    text: "Kurrikulumdek king Datum voltooi\nUitgebreide aktiwiteite\nVereiste Voorkennis\nHulpbronne (behalwe handboek) om leer te verbeter\nAssessering vir leer (Informele Assessering)",
  },
  {
    term: 1,
    kind: "Kurrikulumdek king Datum voltooi",
    weeks: "1-10",
    atpPage: 9,
    text: "– Verstaan en gebruik teenwoordige tyd.\n– Verstaan en gebruik die toekomende tyd.\n– Verstaan en gebruik die besitlike voornaamwoorde.\n– Hersien sommige van die grammatika wat informeel in Graad R tot 2 gedek word: meervoude",
  },
  {
    term: 1,
    kind: "Vereiste Voorkennis",
    weeks: "7-10",
    atpPage: 9,
    text: "Kennis van die tema kan 'n positiewe eienskap hê. Gebruik ondervraging om voorafkennis te bepaal.",
  },
  {
    term: 1,
    kind: "Hulpbronne (behalwe handboek) om leer te verbeter",
    weeks: "1",
    atpPage: 9,
    text: "Basislyn assessering aktiwiteite",
  },
  {
    term: 1,
    kind: "Hulpbronne (behalwe handboek) om leer te verbeter",
    weeks: "2-6",
    atpPage: 9,
    text: "Konsolidasie aktiwiteite",
  },
  {
    term: 1,
    kind: "Hulpbronne (behalwe handboek) om leer te verbeter",
    weeks: "7-10",
    atpPage: 9,
    text: "Grootboeke,\nFlitskaarte\nFoto's\nPlakkate\nLeesboeke\nWerk velle vir leerders om te gebruik terwyl 'n groep besig is met groep begeleide lees Realia",
  },
  {
    term: 1,
    kind: "Assessering vir leer (Informele Assessering)",
    weeks: "1-10",
    atpPage: 9,
    text: "– Die aktiwiteite moet waargeneem en geassesseer word tydens daaglikse lesaktiwiteite in Tale.\n– Elke vaardigheid is nie bedoel om 'n assesseringsaktiwiteit te wees nie, maar moet eerder verseker dat leerders geleenthede kry om hierdie vaardighede mondeling en prakties te demonstreer.\n– Dit moet informeel gedoen word.",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 10,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 1\n Die aktiwiteite moet waargeneem en geassesseer word tydens daaglikse lesaktiwiteite in Tale.\nAssessering\n Elke vaardigheid is nie bedoel om 'n assesseringsaktiwiteit te wees nie, maar moet eerder verseker dat leerders geleenthede kry om hierdie vaardighede mondeling en prakties te demonstreer.\nvan leer SBA\n Rubrieke, kontrolelyste en skryfaktiwiteite kan gebruik word.\n(Formele\nAssessering)  Assessering kan slegs plaasvind indien die konsepte onderrig is en leerders genoeg tyd gehad het om te oefen.\n10",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 11,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 1\nASSESSERING\nBASISLYN ASSESSERING 2021\nBasislyn is bedoel vir jou om te sien waar jou leerders is en waarop jy in die res van die kwartaal moet konsentreer\nEERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 1\nLUISTER EN PRAAT KLANKE LEES SKRYF KOMMENTAAR (Wanneer en waar toepaslik)\nVAARDIGHEID\n1-3 1-3 1-3 1-4 1-6 1-6 1-6 1-6 1-6 1-6\n1-3 1-4 1-6 1-6 1-6 1-6\nIMPLEMENTEER IN WEKE: Akt Akt 1.2 Akt Akt 2.3 Akt Akt Akt 4.3 Akt Akt Akt 4.6\nAkt 1.1 Akt 2.2 Akt 3.1 Ak 3.1 Akt 3.2 Akt 4.1\n1.1 2.1 3.1 4.2 4.4 4.5\ne e\ns e\nedned\npilnrir\nleda ' oeflo\nSLEUTEL: VAN nutamgaa\nehgtleraon\neiegsoongtw\nr d o . rierse\nWAARNEMINGS buseuttevneim .\neomarsi u . e\nttekHlf oeegasd\nsevspnenntiHe\ninrtgiog 3 dasn\nLeerder prestasie umeilnsveneunne\n(leendkiasio\nlgedeuttnndernoerm\neeirrraeaiwri eevsp\n Oorskry kdnepooeitndgfo\ng k u ' vwkahsodiyk\nnieenkttseedr .\niwoit L ë aGonsneenke .\nlvutenealeniros\n▲ Tevrede e t n . keeei . vkeimnaste\ndnpgelgmsie ' t t s\nnoernran . g e . eedasn ,\neirkeeeeutnnnwlf i e o\noeeoatnttlodsrnaieegr\n● Gedeeltelik tevrede tnwwkovnaaneoivip\nm ' yvlrnybeeosgssddf\nt . rrykkatijlfnnrry\nnaseokennssremeeaieoor\nX Glad nie tevrede ' keeobnestntegk\niseaeometeadagkioo\nmskgveilrsseeaarl . r li e w s\neebdkbnseonnvvetgntmw\no d n . nefulke . miismnn\ng e g ' aotdnso . psddami\ntrnregekeaetgirr . r e . oaed\nrosiegnkiirreomrait eesae\nooaall niwnedowdtngeoepdelisty\noneeitenkwreieloegnt\nvwmtslwas . krokwkinrskikrke\nr r fi eynulreiromkbpsp ' eiirioi\n) eeeidrekutouoten . uruud\nnttttkkoeekreiwsnnofeamrerore\naasvnnrbdnbenrodagkyibbvbl\naanireospeneloedrrpgredeer\nraueeeaegeit oaeit nkoronne\nGpLhdmbHOwOlGgmiLuThBSeSOGoGeG\nvItkskvv\nLeerders Name\n11",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 12,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 1\nPROGRAM VAN ASSESSERING\nKomponent Watter vaardighede sal geassesseer word Vorm van Assesseringsinstrument Puntetoekenning Datum wat Datum voltooi\nassessering (Voorstel) voltooi moet\nword\nLuister en  Demonstreer begrip van woordeskat deur na voorwerpe in die klaskamer of in 'n prentjie te wys in reaksie op vrae Waarneming/ Rubriek 7 Teen week 9\nPraat van die onderwyser. prakties en\n7\n Reageer op eenvoudige vrae nadat jy na 'n nie-fiksieteks geluister het. mondeling\nBasislyn-assessering Kontrolelys nvt\nOnderwyser notas: Elke vaardigheid is nie bedoel om 'n assesseringsaktiwiteit te wees nie, eerder om te verseker dat jou leerders geleenthede kry om hierdie vaardighede mondeling in daaglikse lesse te demonstreer. Teen week 9 moet jy die\nkontrolelys kan voltooi en elke leerder op 2 vaardighede volgens die rubriek kan assesseer. Op SASAMS gee ons 1 punt vir luister en praat\nKlanke Konsonanttweeklanke Waarneming / Rubriek 8 Teen week 9\nprakties &\nMondeling Basislyn Assessering Kontrolelys nvt\nMondeling\nOnderwyser notas: Elke vaardigheid is nie bedoel om 'n assesseringsaktiwiteit te wees nie, eerder om te verseker dat jou leerders geleenthede kry om hierdie vaardighede mondeling in daaglikse lesse te demonstreer. Mondelinge Klank\nvaardighede sal tydens daaglikse lesse aktiwiteite waargeneem en geassesseer word. Teen week 9 moet jy elke leerder dienooreenkomstig kan assesseer deur die aangehegte kontrolelys en rubriek te gebruik. Op SASAMS gee ons 1 punt vir\nKlanke.\nLees  Beantwoord eenvoudige mondelinge vrae oor 'n storie Waarneming & Rubriek / Kontrolelys 5 Teen week 9\n Basislyn Assessering Mondeling\nMondeling\nOnderwysersnotas: Elke vaardigheid is nie bedoel om 'n assesseringsaktiwiteit te wees nie, eerder om te verseker dat jou leerders geleenthede kry om hierdie vaardighede mondeling in daaglikse lesse te demonstreer. Leerders sal tydens u\ndaaglikse klasaktiwiteite op hierdie leesvaardighede waargeneem en geassesseer word en teen week 9 moet u elke kind volgens die rubriek kan assesseer. Op SASAMS gee ons 1 punt vir luister en praat.\nSkryf  Skryf 'n paragraaf van 4-6 sinne. Skriftelik Klaswerkboek 12 (afhangende Teen week 9\n Basislyn Assessering van rubriek\ngebruik)\nOnderwysersnota: Skryfvaardighede moet tydens gedeelde leeslesse waargeneem word en teen Week 9 moet jy die kontrolelys kan voltooi op grond van jou waarnemings. Daar is geen formele skryfaktiwiteit en n opname op SASAMS nie.\nTOTALE TELLING: Punte sal op SASAMS vasgelê word. Die punte sal omskep word om vlak 1-7 aan te dui.\n12",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 13,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 1\nASSESSERING VAN LEER: SBA-ASSESSERING\nEERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 1\nLUISTER EN PRAAT KLANKE LEES SKRYF KOMMENTAAR (Wanneer en waar toepaslik)\nVAARDIGHEID\nWEEK 7-8 7-8 7-8 7-8\ne\np e t\ne i a . e\nGRADERING / GEBRUIK rtdti\neder\nwenaho\nRUBRIEKE WAT VOLG ji a n t 6\nrtrs -\nnonveee 4\naatg\noeersin\nvvrvi ' n\naudr\npreleua\npaetov\nri nfvggnoo\no i f\ngpdsava\nrruknne\neueooa\nbeoear\neevtsr\ndmneevg\nriin\ne a s . esda\ntkkrekoer\neaei- krga\nrksaspfko\ntaeoeonp\nsslyini\nnekrwrnLawln\ne l e '\nodnrnAkt .\nreiee ' Andfe\nmigeny\nodsdaaTearn\neoynenOweokn\nn m i\nDwiwoRjy TTBSs\nDATUM\nPUNTETELLING 7 7 14 8 5 12\n13",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 14,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 1\n'N PAAR VOORBEELDE VAN RUBRIEKE OM TE GEBRUIK: 'N PAAR VOORBEELDE VAN RUBRIEKE OM TE GEBRUIK:\nLUISTER EN PRAAT RUBRIEK\nDOELWIT 1. Demonstreer begrip van woordeskat deur na voorwerpe in die klaskamer of prentjie te wys in reaksie op vrae van die onderwyser.\n2. Leerders reageer op 'n eenvoudige vraag nadat hulle na 'n nie-fiksieteks geluister het\nIMPLEMENTERING 1. Week 7 of 8 wanneer die leerders gevestig is.\n2. Week 7 of 8 Mondeling: Daaglikse vraag\nAKTIWITEIT 1 Vlak 1 Vlak Vlak 3 Vlak 4\nPUNTE 1-2 3-4 5-6 7\nBring die klas tot rus om ‘n skriftelike aktiwiteit te voltooi. Die leerder kan korrek na een van die Die leerder kan korrek na beide die Die leerder kan korrek na beide die Die leerder kan korrek na beide die\nRoep dan individuele leerders na jou lessenaar. Gebruik 'n foto uit items wys wat deur die onderwyser items wys wat deur die onderwyser items wys wat deur die onderwyser items wys wat deur die onderwyser\ndie Grootboekstorie vir die week. Vra eers die leerder om na 2 genoem word. Die leerder kan een van genoem word. Die leerder noem beide genoem word. Die leerder noem beide genoem word. Die leerder noem beide\nitems te wys wat jy noem. Vra dan die leerder om 2 items te noem twee items noem waarna die die items waarna die onderwyser wys die items waarna die onderwyser wys die items waarna die onderwyser wys.\nwaarna jy wys. onderwyser wys\nAKTIWITEIT 2 Vlak 1 Vlak 2 Vlak 3 Vlak 4\nPUNTE 1-2 3-4 5-6 7\nLees 'n nie-fiksieteks en vra leerders vrae daaroor. Die leerder kan nie die vraag Die leerder beantwoord die vraag met Die leerder beantwoord die vraag Die leerder beantwoord die vraag\nLewensvaardigheidsonderwerpe sal help. beantwoord sonder totale ondersteuning ondersteuning van die onderwyser. onafhanklik, maar is huiwerig of baie stil. onafhanklik, duidelik en met selfvertroue\nvan die onderwyser nie.\n BEREKENING\n Tel elke leerder se totale uit 7 vir die twee aktiwiteite bymekaar, om 'n totaal uit 14 te kry.\n Verdeel met 2 om 'n punt van 1-7 te kry om op die rapport aan te teken.\n14",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 15,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 1\nKLANKE\nDOELWIT Herken en maak woorde met konsonanttweeklanke.\nIMPLEMENTERING Voltooi hierdie taak in week 8-9 Doen dit tydens 'n klankles\nAKTIWITEIT  Die leerders doen dit in hul oefenboeke\n Laat hulle dit nommer van 1-10\n Hulle moet mooi luister en elke antwoord langs die korrekte nommer skryf.\n1. Skryf die eerste klank in hemp\n2. Skryf die eerste klank in chip\n3. Skryf die eerste klank in wanneer\n4. Skryf die laaste klank in met\n5. Skryf die laaste klank in ryk\n6. Sit die klanke saam en skryf die woord sh-o-p\n7. Sit die klanke bymekaar en skryf die woord th-i-n\n8. Sit die klanke bymekaar en skryf die woord w-a-sh\n9.. Sit die klanke bymekaar en skryf die werkk-o-p\n10. Sit die klanke bymekaar en skryf die woord f-i-sh.\nRUBRIEK 1. 2 3 4\nBreek woorde op wat konsonanttweeklanke Die leerder toon beperkte begrip van begin- Die leerder toon 'n begrip van begin klanke, Die leerder toon 'n begrip van begin- en Die leerder toon goeie begrip van begin- en\ninsluit en eindklanke. maar sukkel met die eindklanke eindklanke. eindklanke\nBou woorde op wat konsonanttweeklanke Die leerder poog om klanke te meng om Die leerder poog om klanke te meng om Die leerder toon 'n begrip van vermenging Die leerder kan klanke meng, insluitend\ninsluit woorde te maak. Maak 'n paar raaiskote met woorde te maak. Maak 'n paar raaiskote met klanke, insluitend konsonanttweeklanke om konsonanttweeklanke saam om woorde te maak.\neen of twee van die konsonanttweeklanke. een of twee van die konsonanttweeklanke. woorde te maak.\n15",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 16,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 1\nLEES\nDOELWIT Lees teks saam met onderwyser en neem aan 'n bespreking deel.\nIMPLEMENTERING Doen dit vanaf week 7.\nAKTIWITEIT Doen dit tydens Groepsbegeleide Lees, kry die klas rustig deur 'n werksvel te doen.\nRoep 'n groep na die mat en vertel die leerders dat jy oor ‘n storie uit die Grootboek gaan praat wat die vorige week gelees is.\nHerinner hulle aan die storie en wys hulle weer die foto's.\nVra vrae soos:\n1. Wat is die titel van die storie?\n2. Hoekom dink jy het dit hierdie titel?\n3. Waaroor gaan dit?\n4. Wie is die karakters in die storie?\n5. Van watter karakter hou jy?\n6. Hoekom? Watter karakter hou jy nie van nie? Hoekom?\n7. Wat is die probleem in die storie?\n8. Wat het jy uit hierdie storie geleer?\nSoos leerders antwoord, luister mooi na hulle en verseker dat hulle almal 'n kans sal kry om te antwoord.\nRUBRIEK 1. 2 3 4 5\nDie leerder toon nie begrip van Die leerder poog om oor die Die leerder kan met van die vrae oor Die leerder kan met die Die leerder kan met al die vrae oor die storie\ndie storie nie. Die leerder het storie te praat. Die leerder die storie skakel. Die leerder gebruik meeste vrae oor die storie skakel. Die leerder gebruik relevante woordeskat\nondersteuning van die sukkel om relevante van die toepaslike woordeskat- en betrokke raak. Die leerder en sinstrukture vlot en met selfvertroue.\nonderwyser nodig om enigiets woordeskat en sinstrukture sinstrukture. gebruik relevante woordeskat\noor die storie te sê. te gebruik. en sinstrukture.\nSKRYF RUBRIEK\nDoelwit Die leerder gebruik 'n storieraam om 'n paragraaf van 4-6 verwante sinne te voltooi\nImplementering Dit kan gedoen word vanaf week 7 -9\nAktiwiteit Voer die skryfles soos gewoonlik uit\nVersamel die leerders se boeke aan die einde van die week\nRUBRIEK 1 2 3 4\nKONTENT Die leerder se reaksie is heeltemal nie relevant vir die Die leerder se reaksie is relevant vir die onderwerp. Die leerder se reaksie is interessant en Die leerder se reaksie is interessant en oortref\nonderwerp nie. Die leerder herhaal dieselfde sinstrukture Die leerder bevat 'n paar besonderhede. Die leerder relevant vir die onderwerp. Die leerder bevat verwagtinge. Die leerder bevat besonderhede.\noor en oo.r gebruik meestal dieselfde sinstrukture besonderhede. Die leerder gebruik meestal Die leerders gebruik korrekte sinstrukture.\nkorrekte sinstrukture.\nORGANISASERING Die paragraaf sluit 'n paar dele van 'n begin, middel en Die paragraaf sluit 'n begin, middel en einde in, maar Die paragraaf is georganiseer, insluitend 'n Die paragraaf is goed georganiseerd, insluitend\neinde. Baie idees lyk of dit ontbreek. Die idees is nie die idees is nie heeltemal gekoppel nie. begin, middel en einde. Die idees is 'n begin, middel en einde. Die idees is goed\ngekoppel nie. gekoppel. verbind. Die paragraaf vloei goed.\nREDIGERING EN Die leerder het 'n basiese en beperkte woordeskat. Die Die leerder gebruik 'n paar nuwe woordeskatwoorde en Die leerder gebruik 'n paar nuwe Die leerder gebruik baie nuwe\nTAAL leerder gebruik nie die nuwe grammatika wat geleer poog om die nuwe grammatika wat geleer word, te woordeskatwoorde en gebruik die nuwe woordeskatwoorde en gebruik die nuwe\nword nie. Die leerder poog om hul eie werk te wysig om gebruik. Die leerder wysig hul eie werk om hul grammatika wat geleer word. Die leerder grammatika wat onderrig word korrek. Die\nhul grammatika, spelling en leestekens reg te stel, maar grammatika, spelling en leestekens reg te stel, maar redigeer hul eie werk en korrigeer meestal leerder wysig hul eie werk suksesvol om\ndaar is baie foute daar is nog foute hul grammatika, spelling en leestekens grammatika, spelling en leestekens reg te stel\n16",
  },
];

export const FLAGS: Flag[] = [
  {
    area: "Older edition in use",
    issue:
      "No 2026 or 2023/24 Annual Teaching Plan for Afrikaans First Additional Language Grade 3 was on the DBE website in December 2026. The most recent official plan is the 2021 revised plan (written for the years of catching up after COVID-19), so it is used here and clearly labelled. Is this what schools use in 2026?",
    where: "Whole plan",
  },
  {
    area: "How the plan was copied",
    issue:
      "The plan is a week grid. Each 'CAPS Topic' band (for example LISTENING AND SPEAKING, PHONICS, READING) is one topic, titled as printed; the rest of the band (time allocation, instructions) is the topic note. Each cell under it is one objective, word for word; its concept is its week or weeks, plus the row's name where the topic has several rows (for example 'Shared', 'Group Guided'). The general row name 'Core Concepts, Skills and Values' is left out of the concept, and long row names are shortened; every row heading is kept word for word in the 'Weekly notes' sheet. Rows printed before the first CAPS topic (the suggested themes) are a topic of their own. Bullets are written '– ', sub-bullets '◦ ', and small tables inside a cell one row per line with ' | ' between the columns. Is this split useful?",
    where: "Whole plan",
    decision: "Our choice; please confirm.",
  },
  {
    area: "Not imported",
    issue:
      "The guideline pages, page headings, resources, pre-requisite knowledge, extension activities, curriculum coverage tracking, informal and formal assessment rows, assessment programmes, checklists, rubrics and phonics overviews are kept word for word in the 'Weekly notes (not imported)' sheet only.",
    where: "Whole plan",
  },
  {
    area: "Home Language or First Additional Language",
    issue:
      "Home Language and First Additional Language are loaded as separate subjects. A learner takes one Home Language and one First Additional Language, so the parent chooses each child's Home Language and the child sees only those two language subjects.",
    where: "Whole plan",
    decision: "Decided by the founder (open question 31): parents choose.",
  },
];
