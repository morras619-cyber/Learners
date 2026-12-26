/**
 * Word-for-word transcription of the 2021 Revised Annual Teaching Plan: Afrikaans First Additional Language: Grade 2, Term 1
 * (Afrikaans Eerste Addisionele Taal), from docs/sources/2021_ATP_Afrikaans_FAL_Grade_2_Term_1.pdf.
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
    "2021 Revised Annual Teaching Plan: Afrikaans First Additional Language: Grade 2, Term 1",
  documentVersion: "2021 revised ATP",
  documentYear: 2021,
  documentFile: "docs/sources/2021_ATP_Afrikaans_FAL_Grade_2_Term_1.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsFP.aspx",
  subject: "Afrikaans Eerste Addisionele Taal",
  subjectCode: "AFRFAL",
  grade: 2,
};

const HOURS = "Not given per topic (see the topic note)";

export const TOPICS: TopicRow[] = [
  {
    code: "AFRFAL-G2-T1-01",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Tema",
    atpPages: "2",
    objectives: [
      { concept: "Weeks 1-6", text: "Konsolidasieprogram en Basislynassessering", atpPage: 2 },
      { concept: "Weeks 7-8", text: "Verjaarsdae", atpPage: 2 },
      { concept: "Weeks 9-10", text: "Vervoer", atpPage: 2 },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G2-T1-02",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LUISTER EN PRAAT",
    atpPages: "2-4",
    note: "Maandae, Woensdae en Vrydae\n– Begin met ‘n groetvorm\n– Oop vraag (Vraag sonder ‘n verkeerde antwoord)\n– Liedjie/rympie\n– Woordeskat en sigwoorde",
    objectives: [
      {
        concept: "Week 1",
        text: "Groet\nBegin met ‘n moeiliker groetvorm in graad 2. Onderwyser: Goeie môre! Hoe gaan dit met jou? Leerder: Dit gaan goed, dankie, en met juffrou?\nBasislynassesse-ring",
        atpPage: 2,
      },
      { concept: "Week 2", text: "Groet\nLaat leerders mekaar groet.", atpPage: 2 },
      {
        concept: "Week 3",
        text: "Groet\nOnderwyser vra 3 – 4 leerders individueel. a. Onderwyser: Goeie môre, hoe voel jy vandag? b. Leerder: Goeie more juffrou, ek voel gelukkig / ek voel hartseer.\n.",
        atpPage: 2,
      },
      {
        concept: "Week 4",
        text: "Groet\nOnderwyser: Hallo, waar woon jy? b. Leerder: Hallo juffrou, ek woon in __.",
        atpPage: 2,
      },
      {
        concept: "Week 5",
        text: "Groet\nOnderwyser: Hallo, wat is jou naam? b. Leerder: Hallo juffrou, my naam is __. c. Onderwyser: Bly te kenne! d. Leerder: Bly te kenne, juffrou!",
        atpPage: 2,
      },
      {
        concept: "Week 6",
        text: "Groet\nVra 3-4 leerders om te antwoord: a. Onderwyser: Goeie môre, watter dag is dit vandag? b. Leerder: Goeie môre, vandag is __.",
        atpPage: 2,
      },
      {
        concept: "Week 7",
        text: "Groet\nVra verskeie leerders: “Hoe oud is jy?” Leerder: Ek is __ jaar oud.",
        atpPage: 2,
      },
      { concept: "Week 8", text: "Groet", atpPage: 2 },
      {
        concept: "Week 9",
        text: "Groet\nVra verskeie leerders: “Hoe oud is jy?” Leerder: Ek is __ jaar oud.",
        atpPage: 2,
      },
      { concept: "Week 10", text: "Groet", atpPage: 2 },
      {
        concept: "Week 1 (Liedjie/ Rympie)",
        text: "Name, name is nie dieselfde nie. Klap jou hande en sê jou naam.",
        atpPage: 3,
      },
      {
        concept: "Week 2 (Liedjie/ Rympie)",
        text: "Name, name is nie dieselfde nie. Klap jou hande en sê jou naam.",
        atpPage: 3,
      },
      {
        concept: "Week 3 (Liedjie/ Rympie)",
        text: "Name, name is nie dieselfde nie. Klap jou hande en sê jou naam.\nLaat die leerders nou die klanke in hul name klap bv. Le-ra-to",
        atpPage: 3,
      },
      {
        concept: "Week 4 (Liedjie/ Rympie)",
        text: 'Leer \'n AANDAG SOEKER, bv:\n1-2-3 OË OP MY. 1-2-3 OË OP JOU!\n2. Gee leerders opdrag om met hul maats te praat.\n3. Wanneer hulle hoor "1-2-3 OË OP MY" moet hulle OPHOU PRAAT. 4. Hulle moet sê,\n"1-2-3 OË OP JOU.”\n5. Hulle moet dan stil sit met hul oë op die onderwyser.',
        atpPage: 3,
      },
      {
        concept: "Week 5 (Liedjie/ Rympie)",
        text: "Laat die leerders gewoond raak aan die AANDAG TREKKER wat gebruik word.",
        atpPage: 3,
      },
      {
        concept: "Week 6 (Liedjie/ Rympie)",
        text: 'Onderrig ‘n volgende AANDAG TREKKER, bv:\nAs jy my kan hoor, klap een keer.\n(klap hande een keer)\n2. Gee leerders opdrag om met hul maats te praat.\n3. Wanneer hulle hoor "AS JY MY KAN HOOR KLAP EEN KEER" moet hulle ophou praat. 4. Hulle moet een keer hande klap.\n5. Doen dit met verskillende getalle totdat jy die aandag van al die leerders het.\n6. Hulle moet stil in hul sitplek sit met hul oë op die onderwyser.',
        atpPage: 3,
      },
      {
        concept: "Week 7 (Liedjie/ Rympie)",
        text: "Lirieke | Aksies\n(Kies een om na vor Maak of d verjaarsda vra dat die klasmaats haar sing. moontlik, hom/ haar verjaarsda om te dra. | leerder e te kom. it sy/haar g is en vir hom/ Indien maak vir ‘n g hoed )\nVeels geluk liewe maatjie | Wys na die gekose leerder\nOmdat jy verjaar | Wys na die gekose leerder\nMag die Here jou seen en nog baie jare spaar. | Wys na die gekose leerder",
        atpPage: 3,
      },
      {
        concept: "Week 8 (Liedjie/ Rympie)",
        text: "Lirieke | Aksies\nEen klein digtertjie het gespeel | Hou een vinger op\nEendag by ‘n verjaars- dagparty | Maak of jy ‘n verjaars- dag kroon opsit\nSy het sulke groot pret gehad | Maak arms wyd oop\nDat sy nog ‘n maatjie genooi het | Wink vir iemand om te kom\nTwee klein digtertjies het gespeel | Hou twee vingers op\nEendag by ‘n verjaars- dagparty | Pretend to put on a birthday hat\nHulle het sulke groot pret gehad | Maak arms wyd oop\nDat hulle nog ‘n maatjie genooi het | Wink vir iemand om te kom\n(Herhaal met drie, vier, vyf klein dogtertjies)",
        atpPage: 3,
      },
      {
        concept: "Week 9 (Liedjie/ Rympie)",
        text: "Lirieke | Aksies\nDie wiele van die bus gaan om en om | Maak sirkel bewe- gings met jou hande\nOm en om, om en om | Maak sirkel bewe- gings met jou hande\nDie wiele van die bus gaan om en om | Maak sirkel bewe- gings met jou hande\nDie hele lank | dag\nVoeg by: en toeter bus | die veërs van die",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Liedjie/ Rympie)",
        text: "Lirieke | Aksies\nEk is ruit veërs | Buig jou arm met vingers wat op- waarts wys\nDit is hoe ek maak: | Beweeg arms links en regs soos ruitveërs\nHeen en weer, heen en weer | Beweeg arms links en regs soos ruitveërs\nIn die reën en sneeu | Gebruik jou vingers om te wys hoe die reën/ sneeu val",
        atpPage: 3,
      },
      {
        concept: "Week 2 (Vraag van die dag)",
        text: "Verdeel die klas in 6 groepe van gemengde vermoë (bv. ry waarin hulle sit). Hulle moet weet in watter groep hulle is. (bv. diere, blomme ens.) Vra ‘n sekere groep om te staan.",
        atpPage: 4,
      },
      {
        concept: "Week 3 (Vraag van die dag)",
        text: "Vra ‘n ander groep om te staan – kyk of hulle weet in watter groep hulle is.",
        atpPage: 4,
      },
      {
        concept: "Week 4 (Vraag van die dag)",
        text: "Gee verskillende opdragte vir verskillende groepe bv. luiperds staan, olifante klap julle hande 3x ens.",
        atpPage: 4,
      },
      {
        concept: "Week 5 (Vraag van die dag)",
        text: "Vra ‘n groep om te staan. Vra vir verskillende leerders: “Wat is jou naam?” Laat die leerder antwoord…My naam is…..\nVra vir die klas: Wat is haar/sy naam?” Laat die hele klas antwoord.",
        atpPage: 4,
      },
      {
        concept: "Week 6 (Vraag van die dag)",
        text: "Teken ‘n tabel met 3 kolomme op die bord. Skryf die volgende bo-aan die kolom – oranje, groen en pers. Vra ‘n groep om te staan en vra: “Wat is jou gunsteling kleur?”",
        atpPage: 4,
      },
      {
        concept: "Week 7 (Vraag van die dag)",
        text: "Plaas 'n vraag op die bord wat verband hou met jou tema met geen verkeerde antwoord nie. Waarvan hou jy die meeste om te eet op jou verjaarsdag; koek of roomys?",
        atpPage: 4,
      },
      {
        concept: "Week 8 (Vraag van die dag)",
        text: "Plaas 'n vraag op die bord wat verband hou met jou tema met geen verkeerde antwoord nie.",
        atpPage: 4,
      },
      {
        concept: "Week 9 (Vraag van die dag)",
        text: "Plaas 'n vraag op die bord wat verband hou met jou tema met geen verkeerde antwoord nie. Laat een groep antwoord. Vra: Hoe gaan jy dorp toe: per bus of per motor?",
        atpPage: 4,
      },
      {
        concept: "Week 10 (Vraag van die dag)",
        text: "Plaas 'n vraag op die bord wat verband hou met jou tema met geen verkeerde antwoord nie.",
        atpPage: 4,
      },
      { concept: "Week 1 (Voorgestelde Woordeskat)", text: "Basislyn Assessering", atpPage: 4 },
      {
        concept: "Week 2 (Voorgestelde Woordeskat)",
        text: "Leer leerders die woord: dieselfde bv. hou 2 vingers in die lug en vra leerders om dieselfde te doen. Herhaal 4-5 keer.",
        atpPage: 4,
      },
      {
        concept: "Week 3 (Voorgestelde Woordeskat)",
        text: "Leer leerders die woord: anders a. Hou 1-5 vingers in die lug. b. Verduidelik dat leerders 'n ANDER aantal vingers moet hou. c. Herhaal 4-5 keer",
        atpPage: 4,
      },
      {
        concept: "Week 4 (Voorgestelde Woordeskat)",
        text: "Dieselfde of anders. a. Versamel 'n paar voorwerpe, soos: 2 DBE werkboeke, 'n potlood, 2 stukke kryt, 'n uitveër. b. Wys leerders enige twee van die voorwerpe. c. Verduidelik dat indien die voorwerpe dieselfde is, leerders DUIME OP moet wys. d. As die voorwerpe nie dieselfde is nie, moet hulle DUIME AF wys.",
        atpPage: 4,
      },
      {
        concept: "Week 5 (Voorgestelde Woordeskat)",
        text: "Leer leerders die woord: meer.",
        atpPage: 4,
      },
      {
        concept: "Week 6 (Voorgestelde Woordeskat)",
        text: "Leer leerders die woord: minder. a. Trek ‘n lyn in die middle van die bord b. Teken VIER SIRKELS aan een kant c. teken TWEE SIRKELS aan die ander kant d. Vra die leerders watter kant het minder e. HERHAAL met verskillende aantal sirkels",
        atpPage: 4,
      },
      {
        concept: "Week 7 (Voorgestelde Woordeskat)",
        text: "verjaarsdag, vier, koek, ballon, blaas, kersies, geskenk, oopmaak, onthou, vergeet, verrassing, partytjie",
        atpPage: 4,
      },
      {
        concept: "Week 8 (Voorgestelde Woordeskat)",
        text: "wens, geheim, glo, geskenk, mes, lepel, vurk, lekker, ontvang, kaartjie, uitnodiging",
        atpPage: 4,
      },
      {
        concept: "Week 9 (Voorgestelde Woordeskat)",
        text: "ry, motor, bus, taxi, vlieg, motorfiets, trok, lorrie, vining, stadig",
        atpPage: 4,
      },
      {
        concept: "Week 10 (Voorgestelde Woordeskat)",
        text: "helder, blink, braaf, vervoer, rit, boot, fiets, te voet, hier, daar, trek, reis",
        atpPage: 4,
      },
      { concept: "Week 7 (Sig woorde)", text: "Volgens die tema.", atpPage: 4 },
      { concept: "Week 8 (Sig woorde)", text: "Volgens die tema.", atpPage: 4 },
      { concept: "Week 9 (Sig woorde)", text: "Volgens die tema.", atpPage: 4 },
      { concept: "Week 10 (Sig woorde)", text: "Volgens die tema.", atpPage: 4 },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G2-T1-03",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LEES – GROEPBEGELEIDE LEES",
    atpPages: "6",
    note: "Maandae, Dinsdae, Woensdae, Donderdae, Vrydae",
    objectives: [
      {
        concept: "Week 1",
        text: "Basislyn Assessering *Monde-linge leesvlot-heid om leesgroepe te bepaal.",
        atpPage: 6,
      },
      {
        concept: "Weeks 2-4",
        text: "Roep leerders individueel na u om hul leesgroep te bepaal. Probeer om jou klas in 5 groepe te verdeel. Hou 3 tekste gereed (Een gemiddelde, een makliker, een moeiliker. - of die EGRA instrument).\nGroep 1: Hierdie leerder ken geen of baie min woorde. Dit lyk nie of die leerder letterklankverhoudings herken nie Groep 2: Hierdie leerder ken net 'n paar algemene woorde. Dit lyk nie of hy/sy letterklankverhoudings herken nie. Hierdie leerder het baie hulp nodig om nuwe woorde te lees. Groep 3: Hierdie leerder ken 'n paar algemene woorde. Hierdie leerder het hulp nodig om nuwe woorde te dekodeer. Groep 4: Hierdie leerder ken baie algemene woorde en kan die meeste woorde dekodeer. Hierdie leerder het soms hulp nodig om woorde te dekodeer.\nGroep 5: Hierdie leerder ken baie algemene woorde en kan nuwe woorde dekodeer. Hy/sy lees met vlotheid en uitdrukking. Dit is een van die beste lesers in die klas.",
        atpPage: 6,
      },
      {
        concept: "Weeks 5-6",
        text: "1. Leer roetines vir Groepbegeleide lees. a. Stel monitors aan om leerders stil te hou. b. Stel boekmonitors aan. c. Verduidelik die toilet permit.\n2. Leer leerders hoe om werkkaarte te gebruik wanneer jy met 'n groep leerders/leerder besig is.",
        atpPage: 6,
      },
      {
        concept: "Weeks 7-8",
        text: "Luister na een groep op 'n dag terwyl die res van die klas ander aktiwiteite soos werkkaarte kan doen.\nKies teks wat geskik is vir die groep.\nHersien eers die sigwoorde van die week.\nVra individuele leerders om vir jou te lees. Voldoen aan sosiale distansiëring indien nodig en roep leerders een vir een om vir jou te kom lees. Laat hulle net in 'n klein groepie sit en lees, indien geen sosiale distansiëring meer vereis word nie.",
        atpPage: 6,
      },
      {
        concept: "Weeks 9-10",
        text: "Luister na een groep op 'n dag terwyl die res van die klas ander aktiwiteite soos werkkaarte kan doen.\nKies teks wat geskik is vir die groep.\nHersien eers die sigwoorde van die week.\nVra individuele leerders om vir jou te lees. Voldoen aan sosiale distansiëring indien nodig en roep leerders een vir een om vir jou te kom lees. Laat hulle net in 'n klein groepie sit en lees, indien geen sosiale distansiëring meer vereis word nie.",
        atpPage: 6,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G2-T1-04",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LEES – GEDEELDE LEES",
    atpPages: "7",
    note: "Dinsdae en Donderdae",
    objectives: [
      { concept: "Weeks 1-4", text: "Basislyn Assessering:\n– Leesbegrip aktiwiteite", atpPage: 7 },
      {
        concept: "Weeks 5-6",
        text: "Konsolideringsaktiwiteite:\n– Brei woordeskat uit\n– Hersien sigwoorde\n– Leesbegrip aktiwiteite",
        atpPage: 7,
      },
      {
        concept: "Week 7",
        text: "Dinsdag 1 Pre-Lees (Voorspel)\nDonderdag – Eerste Lees",
        atpPage: 7,
      },
      {
        concept: "Week 8",
        text: "Dinsdag – Tweede Lees\nDonderdag-Nalees (Vertel die storie/ Dramatiseer die storie)",
        atpPage: 7,
      },
      { concept: "Week 9", text: "Dinsdag: Pre-Lees\nDonderdag: Eerste Lees", atpPage: 7 },
      { concept: "Week 10", text: "Dinsdag: Tweede Lees\nDonderdag: Nalees", atpPage: 7 },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G2-T1-05",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "KLANKE",
    atpPages: "7",
    note: "Maandae, Woensdae, Vrydae [Volg klanke soos in die hulpbron/handboek wat u gebruik]",
    objectives: [
      {
        concept: "Week 1",
        text: "Basislyn\nAssessering: Klanke wat gedoen is in graad 1.",
        atpPage: 7,
      },
      { concept: "Week 2", text: "Identifiseer alle enkel klanke", atpPage: 7 },
      {
        concept: "Week 3",
        text: "Onderskei tussen verskillende enkel klanke, bv. beginklanke in name, voorwerpe ens.",
        atpPage: 7,
      },
      {
        concept: "Week 4",
        text: "Onderskei tussen verskillende begin-, end en middel klanke in eenvoudige woorde.",
        atpPage: 7,
      },
      {
        concept: "Week 5",
        text: "Maandag:\nStel die klank en woorde bekend\nWoensdag:\nBou en breek woorde op Vrydag: Leerders skryf die woorde in hul klaswerkboeke",
        atpPage: 7,
      },
      {
        concept: "Week 6",
        text: "Maandag:\nStel die klank en woorde bekend\nWoensdag:\nBou en breek woorde op Vrydag:\nLeerders skryf die woorde in hul klaswerkboeke",
        atpPage: 7,
      },
      {
        concept: "Week 7",
        text: "Maandag:\nStel die klank en woorde bekend\nWoensdag:\nBou en breek woorde op\nVrydag:\nLeerders skryf die woorde in hul klaswerkboeke",
        atpPage: 7,
      },
      {
        concept: "Week 8",
        text: "Maandag:\nStel die klank en woorde bekend\nWoensdag:\nBou en breek woorde op Vrydag: Leerders skryf die woorde in hul klaswerkboeke",
        atpPage: 7,
      },
      {
        concept: "Week 9",
        text: "Maandag:\nStel die klank en woorde bekend\nWoensdag:\nBou en breek woorde op Vrydag:\nLeerders skryf die woorde in hul klaswerkboeke",
        atpPage: 7,
      },
      {
        concept: "Week 10",
        text: "Maandag:\nStel die klank en woorde bekend\nWoensdag:\nBou en breek woorde op Vrydag: Leerders skryf die woorde in hul klaswerkboeke",
        atpPage: 7,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G2-T1-06",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "SKRYF",
    atpPages: "8",
    note: "Dinsdae en Donderdae",
    objectives: [
      {
        concept: "Week 1",
        text: "Basislyn Assessering:\n– Taalstrukture informeel geleer\n– Kreatiewe Skryfwerk",
        atpPage: 8,
      },
      {
        concept: "Week 2",
        text: "1. Verduidelik dat leerders hulself gaan teken en twee sinne oor hulself gaan skryf.\n2. Onderwyser DEMONSTRE ER eers op die bord hoe om jouself te teken.\n3. Onderwyser DEMONSTRE ER en skryf sinne by jou tekening op die bord.",
        atpPage: 8,
      },
      {
        concept: "Week 3",
        text: "1. Verduidelik dat eerders twee sinne oor hul gevoelens op die eerste dag van die skool gaan skryf.\n2. DEMONSTRE ER eers voordat leerders doen.",
        atpPage: 8,
      },
      {
        concept: "Week 4",
        text: "1. Maak ‘n lys van diere.\n2. Verduidelik dat leerders hul geliefkoosde dier gaan teken.\n3. Dan gaan leerders twee sinne oor hul geliefkoosde dier teken.\n4. DEMON-STREER op die bord hoe om jou geliefkoosde dier te teken en skryf twee sinne daarby.",
        atpPage: 8,
      },
      {
        concept: "Week 5",
        text: "1. Verduidelik dat leerders hul huise gaan teken.\n2. Dan gaan leerders twee sinne oor hul huise teken. 3. DEMON-STREER deur jou huis op die bord te teken. 4. DEMON-STREER deur twee sinne by jou tekening te skryf.",
        atpPage: 8,
      },
      {
        concept: "Week 6",
        text: "1. Laar leerders hul beste vriend teken en twee sinne daarby skryf. 2. DEMONSTRE ER eers voordat leerders die werk doen.",
        atpPage: 8,
      },
      {
        concept: "Week 7",
        text: "Dinsdag:\nVerrassing! Dit is ‘n …………….!\nDonderdag:\nWow! Dankie … ………….\nLaat leerders dink wat hul vir hul verjaarsdag wil hê voordat hulle hul prentjie teken en die sinne voltooi.",
        atpPage: 8,
      },
      {
        concept: "Week 8",
        text: "Dinsdag:\nDinge wat ek wens wanneer ek die kersies doodblaas.\nEk wil graag ……………\nDonderdag:\nEk wens ………… Ek wens ………...\nOnthou om eers te demonstreer.",
        atpPage: 8,
      },
      {
        concept: "Week 9",
        text: "Dinsdag:\nEk wil ……………ry.\nDonderdag\nEk wil ………….. gaan.",
        atpPage: 8,
      },
      {
        concept: "Week 10",
        text: "Ek is ‘n ………………..\n1. Verduidelik dat leerders sal voorgee dat hul ‘n vervoermiddel is. Hulle gaan skryf oor watter vervoermiddel hulle gaan wees.\n2. Verduidelik dat leerders moet dink wat hulle graag wil wees bv. ‘n trekker.\n3. Lees die sin wat leerders gaan voltooi. 4. Demonstreer hoe om te dink voordat jy skryf.\n5. Gee vir die leerders idees om die sin te voltooi bv. Ek is ‘n trekker want ek hou daarvan om in die grond te werk.",
        atpPage: 8,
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
    text: "EERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 1\nEERSTE ADDISIONELE TAAL GRAAD 2\nHersiende Nasionale Onderrigplan\nRIGLYNE OOR HOE OM DIE AANGEPASTE KURRIKULUM VIR TALE IN GRONDSLAGFASE TE GEBRUIK:\nNeem asseblief kennis van die volgende:\n1. Die KABV-dokument vir kwartaal 1-4 (2020) is in een dokument gekombineer.\n2. Die kurrikulum is aangepas om die kernkonsepte en -vaardighede aan te spreek.\n3. Die eerste paar weke moet gebruik word om klanke / konsepte te onderrig wat nie in die vorige jaar aangespreek is nie. Dit kan van toepassing wees op termyn 4 klanke wat nie geleer is nie.\n6. Leerders sal op verskillende vlakke wees. Alle skole sal nie dieselfde wees nie. As 'n skool dit nie nodig vind nie, moet hulle KABV volg vanaf kwartaal 1-inhoud.\n7. Die onderwerpe / temas en woordeskat vir EAT/FAL is slegs voorstelle en nie verpligtend nie. Onderwysers moet temas gebruik wat op die skoolkonteks van toepassing is. Kies jou woordeskat volgens jou tema.\n9. Wanneer groepwerk gedoen word, moet sosiale distansiëring nagekom word.\nRiglyne vir assessering: Grondlyn/Basislyn-assessering:\nMoet gedurende die eerste 10 dae van terugkeer skool toe gedoen word.\nGrondlyn/Basislyn-aktiwiteite moet nie 'n alleenstaande aktiwiteit wees nie, maar geintegreer word met die onderrig- en leerproses.\nMoet informeel en meestal deur waarneming gedoen word.\nDie assesseringsaktiwiteite sal op vorige graadinhoud fokus.\nDie doel van die aktiwiteite sal wees om die vlak van die leerders te bepaal om die onderrig- en leerproses vir die pad vorentoe te lei.\nSkoolgebaseerde Assessering:\nAssessering vind deurlopend in die Grondslagfase plaas.\n'n Groter fokus moet op formatiewe assessering wees.\nWord gelei deur die SBA-riglyne. (Rubrieke en kontrolelyste word in hierdie gids gevind.)\nRubrieke is slegs voorstelle.\nAssessering kan slegs plaasvind op inhoud wat onderrig word. Assesseringsitems moet dienooreenkomstig aangepas word.\n1",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 2,
    text: "EERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 1\n2021 Onderrigplan – Kwartaal 1: AFRIKAANS EERSTE ADDISIONELE TAAL : Graad 2\nKwartaal 1\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 dae\n2",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 2,
    text: "Kern Konsepte, Vaardighed e en Waardes:\nTema\nKABV Komponent",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 3,
    text: "EERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 1\nKwartaal 1\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 dae\n3",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 3,
    text: "Liedjie/ Rympie",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 4,
    text: "EERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 1\nKwartaal 1\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 dae\n4",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 4,
    text: "Vraag van die dag\nVoorgestelde Woordeskat Die woordeskat sal afhang van die gekose tema. (Leer 4 woorde per dag vanaf week 3)\nSig woorde\nKurrikulum dekking",
  },
  {
    term: 1,
    kind: "Kurrikulum dekking",
    weeks: "1-10",
    atpPage: 4,
    text: "– Ontwikkel ‘n mondelinge (luister en praat) woordeskat deur van onderwerpe en temas gebruik te maak.\n– Volg ‘n kort reeks instruksies en gee eenvoudige instruksies,\n– Verstaan en reageer op eenvoudige vrae\n– Maak eenvoudige versoeke en bewerings\n– Identifiseer ‘n voorwerp deur ‘n eenvoudige, mondelinge beskrywing.\n– Praat oor ‘n voorwerp in ‘n prent en reageer op die onderwyser se instruksies,",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 5,
    text: "EERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 1\nKwartaal 1\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 dae\n5",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 5,
    text: "Datum voltooi",
  },
  {
    term: 1,
    kind: "Datum voltooi",
    weeks: "1-10",
    atpPage: 5,
    text: "– Luister na ‘n eenvoudige oorvertelling\n– Memoriseer en dra eenvoudige gediggies, aksierympies en liedjies voor\n– Speel taalspeletjies.",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 6,
    text: "EERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 1\nKwartaal 1\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 dae\n6",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 6,
    text: "Kurrikulum dekking Datum voltooi\nKABV Komponent\nKern Konsepte, Vaardighede en Waardes:",
  },
  {
    term: 1,
    kind: "Kurrikulum dekking Datum voltooi",
    weeks: "1-10",
    atpPage: 6,
    text: "– Lees hardop tydens groepbegeleide lees uit hul eie boek saam met die onderwyser. Tydens groepbegeleide lees, lees al die leerders dieselfde fiksie- of niefiksie-teks saam met die onderwyser.\n– Maak gebruik van dieselfde leestegnieke wat in Huistaal aangeleer is, om sin te maak sodat leerders hulself moniteer wanneer daar gelees word (klanke, kontekstuele leidrade, struktuuranalise, sigwoorde).\n– Lees met toenemende vlotheid en uitdrukking.\n– Toon begrip vir leestekens tydens hardoplees.\n– Bou ‘n sigwoordeskat op tydens groepbegeleide, gedeelde en selfstandige lees.\n– Luister vir genot na kort stories en neem op gepaste tye aan refreine deel; gee terugvoering oor niefiksie-tekste wat uit Grootboeke of geïllustreerde plakkate vertel word.\n– Verstaan en reageer op instruksies. Maak gebruik van stories en tekste wat voorgelees word.\n– Beantwoord eenvoudige ja- / nee-vrae oor ’n storie.\n– Die onderwyser stel vrae en leerders identifiseer die voorwerpe in prente, byvoorbeeld: Wat is dit hierdie? Dit is ‘n vis.\n– Dramatiseer dele van die storie deur van die teks gebruik te maak.\n– Onderskei tussen verskillende klanke, byvoorbeeld e en a wat dikwels verwar word.\n– Identifiseer letter-klank-verhoudings van die meeste enkelkonsonante en kort vokale, byvoorbeeld a, b, d, e, f, g, h, i, j, k, l, m, n ,o, p, r, s, t, u, v, w, y.\n– Bou en breek 3-letterwoorde op wat uit bekende klanke bestaan, byvoorbeeld: kat, k-at, k-a-t, pen, p-en, p-e-n.",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 7,
    text: "EERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 1\nKwartaal 1\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 dae\n7",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 7,
    text: "KABV Komponent\nKern Konsepte, Vaardighede en Waardes:\nKurrikulum dekking Datum voltooi\nKABV Komponent\nKern Konsepte, Vaardighede en Waardes:\nKurrikulum dekking Datum voltooi",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 8,
    text: "EERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 1\nKwartaal 1\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 dae\n8",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 8,
    text: "Kern Konsepte, Vaardighede en Waardes:\nNAKV Tema\nKurrikulum dekking",
  },
  {
    term: 1,
    kind: "Kurrikulum dekking",
    weeks: "1-10",
    atpPage: 8,
    text: "– Maak gebruik van handskrifvaardighede wat in Huistaal aangeleer is.\n– Maak lyste met opskrifte.\n– Kies en kopieër ‘n byskrif wat by die prent sal pas.\n– Leerders kan, met hulp, ‘n onderskrif vir die prent skryf.",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 9,
    text: "EERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 1\nKwartaal 1\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 dae\n9",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 9,
    text: "Datum voltooi\nVereiste voorkennis\nHulpbronne (behalwe handboek) vir leer\nAssessering vir leer (Informele Assessering)\nSBA Assessering van leer (Formele Assessering)",
  },
  {
    term: 1,
    kind: "Datum voltooi",
    weeks: "1-10",
    atpPage: 9,
    text: "– Voltooi sinne deur ontbrekende woorde in te vul.",
  },
  {
    term: 1,
    kind: "Vereiste voorkennis",
    weeks: "1-10",
    atpPage: 9,
    text: "Kennis van werk wat gedoen is in graad 1.\nKennis oor die tema kan van hulp wees.\nStel vrae om leerders se kennis van die tema te bepaal.",
  },
  {
    term: 1,
    kind: "Hulpbronne (behalwe handboek) vir leer",
    weeks: "1-6",
    atpPage: 9,
    text: "Basislyn Assesseringsaktiwiteite.",
  },
  {
    term: 1,
    kind: "Hulpbronne (behalwe handboek) vir leer",
    weeks: "7-10",
    atpPage: 9,
    text: "Grootboeke\nFlitskaarte\nPrente\nPlakkate\nLeesboeke\nWerkkarte vir leerders wanneer ‘n goep besig is met Groepbegeleide lees.\nWerklike voorwerpe wat op die temas van toepassing is.",
  },
  {
    term: 1,
    kind: "Assessering vir leer (Informele Assessering)",
    weeks: "1-10",
    atpPage: 9,
    text: "– Die aktiwiteite moet waargeneem en geassesseer word tydens daaglikse lesaktiwiteite in Tale.\n– Elke vaardigheid is nie bedoel om 'n assesseringsaktiwiteit te wees nie, maar moet eerder verseker dat leerders geleenthede kry om hierdie vaardighede mondeling en prakties te demonstreer.\n– Dit moet informeel en deurlopend gedoen word.",
  },
  {
    term: 1,
    kind: "SBA Assessering van leer (Formele Assessering)",
    weeks: "1-10",
    atpPage: 9,
    text: "– Die aktiwiteite moet waargeneem en geassesseer word tydens daaglikse lesaktiwiteite in Tale.\n– Elke vaardigheid is nie bedoel om 'n assesseringsaktiwiteit te wees nie, maar moet eerder verseker dat leerders geleenthede kry om hierdie vaardighede mondeling en prakties te demonstreer.\n– Rubrieke, kontrolelyste en skryfaktiwiteite kan gebruik word.\n– Assessering kan slegs plaasvind indien die konsepte onderrig is en leerders genoeg tyd gehad het om te oefen.",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 10,
    text: "EERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 1\nASSESSERING: GRAAD 2\nBASISLYN ASSESSERING 2021\nAanvanklike assessering wat gebruik word om uit te vind wat leerders reeds weet om te bepaal waarop klem gelê moet word die res van die kwartaal.\nEERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 1\nLUISTER EN PRAAT KLANKE LEES SKRYF KOMMENTAAR (Indien nodig)\nVAARDIGHEID\nIMPLEMENEER\n1-3 1-3 1-3 1-3 1-3 1-4 1-4 1-4 1-6 1-6 1-6 1-6 1-6 1-6\nIN WEKE:\ns e\nyerd\ngegers\nSLEUTEL VIR witndpo . y e\npdsirooe\n, ruiloiewdl\nWAARNEMINGS: deueoeewritru\nrwolmdrdtoriov\novrnwedntouo\nLeerder rneornastte\nwotoneotesnwt\neoegvsoaee\nimvetmafi kbieeens\nprestasie dneviwwediriy\nefnioetrbndpdie l\nnoowrgeneernde\n oorskry iaygiketkneonnede\nennrdrdtnoikrrg\neonkeenieaernuoi\n▲ tevrede pgrsual- a v ri eeied\nrsusoele 3 kl oaibeou\netreevgkdetrdedw\nwaeebsi nanrkeksvp 0 o\n● gedeeltelik rpdionnr 3 e e v\nweaeegewis neenn\no , rbereroear - d\ntevrede orregewrurlagew 0 n n e\nveeenn . nebebnekier 2 si e e\nm i li r si mendso\nX glad nie adsepepesnelperuionikn\na fi k i fi yieodofeoe\nnknti doeoudti redreti v r k\nngrgptvnkoba\ntevrede nsnnnntnnnutnois nnrlt t\naaaeoaaasaeaoeaaoueeaeona\nldmendmldM\nKkKiKrKiKiKBaKwLeIKHVo\nLeerders\n10",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 11,
    text: "EERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 1\nASSESSERINGSPROGRAM:\nKomponent Vaardighede wat geassesseer word: Vorm van Assesserings- Punte- Datum wat voltooi Datum voltooi\nassessering instrument toekenning moetword\n(Voorstel)\nLuister en  Wys na en benoem voorwerpe in die klaskamer of in ‘n prent om op die onderwyser se instruksies te reageer Waarneming/ Rubriek 7 Teen week 9\nPraat  Reageer op eenvoudige mondelinge instruksies prakties en\n7\nmondeling\nBasislyn Assessering Kontrolelys n.v.t.\nOnderwyser notas: Elke vaardigheid is nie bedoel om 'n assesseringsaktiwiteit te wees nie, eerder om te verseker dat jou leerders geleenthede kry om hierdie vaardighede mondeling in daaglikse lesse te demonstreer. Teen week 9 moet jy\ndie kontrolelys kan voltooi en elke leerder op 2 vaardighede volgens die rubriek kan assesseer. Op SASAMS gee ons 1 punt vir luister en praat\nKlanke Boots klankpatrone van omgewingsklanke na Waarneming/ Rubriek 7 Teen week 9\nprakties en\nMondeling Basislyn Assessering Kontrolelys n.v.t.\nmondeling\nOnderwyser notas: Elke vaardigheid is nie bedoel om 'n assesseringsaktiwiteit te wees nie, eerder om te verseker dat jou leerders geleenthede kry om hierdie vaardighede mondeling in daaglikse lesse te demonstreer. Mondelinge Klank\nvaardighede sal tydens daaglikse lesaktiwiteite waargeneem en geassesseer word. Teen week 9 moet jy elke leerder dienooreenkomstig kan assesseer deur die aangehegte kontrolelys en rubriek te gebruik. Op SASAMS gee ons 1 punt\nvir Klanke.\nLees  Beantwoord eenvoudige vrae oor ‘n storie Waarneming Rubriek / 7 Teen week 9\nMondeling  Basislyn Assessering & Mondeling Kontrolelys\nOnderwysersnotas: Elke vaardigheid is nie bedoel om 'n assesseringsaktiwiteit te wees nie, eerder om te verseker dat jou leerders geleenthede kry om hierdie vaardighede mondeling in daaglikse lesse te demonstreer. Leerders sal tydens\nu daaglikse klasaktiwiteite op hierdie leesvaardighede waargeneem en geassesseer word en teen week 9 moet u elke kind volgens die rubriek kan assesseer. Op SASAMS gee ons 1 punt vir luister en praat.\nSkryf  Teken ‘n prent en skryf twee sinne oor die prent Skriftelik Klaswerk boek 32 Weekliks, teen week 9\n Basislyn Assessering afhangende\nvan rubriek\ngebruik\nOnderwysersnota: Skryfvaardighede moet tydens gedeelde lees lesse waargeneem word en teen Week 9 moet jy die kontrolelys kan voltooi op grond van jou waarnemings. Daar is geen formele skryfaktiwiteit op SASAMS nie.\nTOTALE PUNTETOEKENNING: Punte sal op SASAMS ingevoer word. Die puntetotale sal omgeskakel word om Vlak 1-7 aan te dui.\n11",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 12,
    text: "EERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 1\nEERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 1\nASSESSERING VAN LEER: SBA-ASSESSERING PUNTELYS\nLUISTER EN PRAAT KLANKE, LEES EN BEGRIPLEES SKRYF COMMENTS (When and where appropriate)\nVAARDIGHEID\nWEEK 7-8 7-8 7-8\ne\np t e\nGRADERING / GEBRUIK RUBRIEKE WAT VOLG rnae\neere\nw r v\np w\nreet\nongf\no ‘ g s y\nieair\nvndid\niusnuk\nmfkst\nooeon\nevusnvn\norrtknee\nentoanr\nnesvetp\nemnoaen\neibele\nbakdei\nkpernserd\nnogeogrip\nsrorr\nearnLdtnoon\nl e li rait ‘ o\nakeAewwsLo\nneAeptAn\negdlkennee\nsianTngaTkn\nydeoOeamrOn\nileoei\nWnRmTDkoBoTTs\ni\nDATUM\nPUNT 7 7 14 7 7 14 32\n12",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 13,
    text: "EERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 1\nVOORBEELDE VAN RUBRIEKE:\nRubrieke wat volg is slegs voorbeelde, gebruik gerus u eie.\nLUISTER EN PRAAT RUBRIEK\nDOELWIT 1. Leerders wys na en benoem voorwerpe in die klaskamer of in ‘n prent om op die onderwyser se instruksies te reageer\n2. Reageer op eenvoudige mondelinge instruksies\nIMPLEMENTERING 1. Week 7 of 8 wanneer leerders besig is met skryfwerk\n2. Week 7 of 8 Mondeling: Daaglikse vraag\nAKTIWITEIT 1 Vlak 1 Vlak 2 Vlak 3 Vlak 4 Formatted Table\nPUNTE 1-2 3-4 5-6 7\nRoep individuele leerders na u tafel, terwyl die klas besig is Die leerder kan korrek na een van die Die leerder kan korrek na beide die Die leerder kan korrek na beide die Die leerder kan korrek na beide die\nmet ‘n skriftelike aktiwiteit. items wys wat deur die onderwyser items wys wat deur die onderwyser items wys wat deur die onderwyser items wys wat deur die onderwyser\nGebruik ‘n prent, bv. uit ‘n Grootboek en vra die leerder om te genoem word. genoem word. genoem word. genoem word.\nwys na 2 items wat u noem. Die leerder kan een van twee items Die leerder kan geen van die items Die leerder noem een van die items Die leerder noem beide die items\nVra dan die leerder om 2 items waarna u wys te benoem. noem waarna die onderwyser wys. waarna die onderwyser wys benoem waarna die onderwyser wys waarna die onderwyser wys.\nnie.\nAKTIWITEIT 2 Vlak 1 Vlak 2 Vlak 3 Vlak 4\nPUNTE 1-2 3-4 5-6 7\nDoen gedurende ‘Vraag van die dag’ aktiwiteit. Die leerder kan nie die vraag Die leerder beantwoord die vraag met Die leerder beantwoord die vraag Die leerder beantwoord die vraag\nRoep een groep per dag om die tema-gebaseerde vraag te beantwoord sonder algehele hulp van bietjie hulp van die onderwyser. onafhanklik maar is huiwerig. onafhanklik, duidelik en met\nbeantwoord. Luister as elke leerder die vraag beantwoord. die onderwyser nie. selfvertroue.\nBEREKENING\n Tel elke leerder se totale uit 7 vir die twee aktiwiteite bymekaar, om 'n totaal uit 14 te kry.\n Verdeel met 2 om 'n punt uit 7 te kry om op SASAMS in te voer.\nKLANKE, LEES EN BEGRIPLEES RUBRIEK\nDOELWIT 1. Die leerder boots klankpatrone van omgewingsklanke na.\n2. Luister na en beantwoord eenvoudige vrae oor n storie\nIMPLEMENTERING 1. Week 7 of 8: Klanke\n2. Week 7 of 8: Gedeelde lees\nAKTIWITEIT 1 Vlak 1 Vlak 2 Vlak 3 Vlak 4\nPUNTE 1-2 3-4 5-6 7\nDoen die aktiwiteit met klein groepies leerders. Vra dat die leerders Die leerder kan nie die klankpatrone Die leerder kan een klankpatroon Die leerder kan beide klankpatrone Die leerder kan beide klankpatrone\nmooi moet luister na die klankpatroon wat u met u hande maak bv. en ritme korrek naboots nie. korrek naboots of sukkel met die ritme korrek naboots maar sukkel bietjie met naboots met korrekte ritme.\nklap, klap, kliek met vingers, kliek met vingers, stamp voet. Luister van beide klankpatrone. die ritme.\nen kyk mooi wanneer die leerders u naboots. Doen twee\nklankpatrone met elke groupie.\nAKTIWITEIT 2 Vlak 1 Vlak 2 Vlak 3 Vlak 4\nPUNTE 1-2 3-4 5-6 7\nNadat u die storie in bv. ‘n Grootboek gelees het, vra aan Die leerder kan nie die vraag Die leerder beantwoord die vraag met Die leerder beantwoord die vraag Die leerder beantwoord die vraag\nindividuele leerders ‘n basiese vraag oor die storie. beantwoord sonder algehele hulp van bietjie hulp van die onderwyser. onafhanklik maar is huiwerig. onafhanklik, duidelik en met\ndie onderwyser nie. selfvertroue.\nBEREKENING\n Tel elke leerder se totale uit 7 vir die twee aktiwiteite bymekaar om 'n totaal uit 14 te kry. Verdeel met 2 om 'n punt uit 7 te kry om op SASAMS in te voer.\n13",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 14,
    text: "EERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 1\nSKRYF RUBRIEK\nDOELWIT Die leerder teken ‘n prent en skryf twee sinne.\nIMPLEMENTERING Weekliks\nAKTIWITEIT Bied skrylesse weekliks aan\nNeem leersers se boeke aan die einde van die week in en assesseer\nRUBRIEK 1 2 3 4\nSinne Skryf of teken om ‘n boodskap oor te dra maar nie oor die Skryf of teken om ‘n boodskap oor te dra. Skryf een sin oor die onderwerp. Skryf twee sinne oor die onderwerp.\n[Wk 2] onderwerp nie.\nHoofletters Gebruik hoof- en kleinletters deurmekaar in sinne. Ongereelde gebruik van hoofletters van eerste word van Skryf die eerste word deurgaans met ‘n Begin elke sin met ‘n hoofletter sowel as\n[Wk 3] die sin. hoofletter maar nie eiename in die sin nie. eiename in sinne.\nPunktuasie Geen punktuasie aan die einde van sinne nie. Punktuasie aan die einde van sinne is verkeerd en Punktuasie aan die einde van sinne is Punktuasie aan die einde van sinne is\n[Wk 4] ongereeld aangebring. meestal korrek maar beperk tot slegs ‘n punt korrek, vraagtekens en uitroeptekens word\naan die einde van die sin. ook korrek gebruik.\nSpasiëring Geen spasies tussen woorde nie. Ongereelde spasiëring tussen woorde. Meestal korrekte spasiëring tussen woorde. Deurgaans korrekte spasiëring tussen\n[Wk 5] woorde.\nWoorde Gebruik beginklanke om woorde te verteenwoordig. Gebruik begin- en endklanke om woorde te Gebruik bekende woorde of herhaal woorde. Gebruik bekende woorde korrek. Poog om\n[Wk 6] verteenwoordig. Skryf sommige woorde foneties. nuwe woorde te gebruik. Nuwe KVK woorde\nword foneties geskryf.\nVokale Vokale word weggelaat of verkeerd gebruik. Gebruik vokale maar dit is soms verkeerd gebruik. Gebruik sommige vokale korrek. Gebruik meeste vokale korrek.\n[Wk 7]\nSigwoorde Sigwoorde is nie korrek gespel nie. Min sigwoorde is korrek gespel. Meer sigwoorde is korrek gespel. Alle sigwoorde is korrek gespel.\n[Wk 8]\nEie idees/ Idees is onverstaanbaar. Idees is oor die algemeen verstaanbaar. Idees is persoonlik en oorspronklik. Idees is persoonlik, oorspronklik en kreatief.\nkreatiwiteit Relevante beskrywings is ingesluit.\n[Wk 9]\n14",
  },
];

export const FLAGS: Flag[] = [
  {
    area: "Older edition in use",
    issue:
      "No 2026 or 2023/24 Annual Teaching Plan for Afrikaans First Additional Language Grade 2 was on the DBE website in December 2026. The most recent official plan is the 2021 revised plan (written for the years of catching up after COVID-19), so it is used here and clearly labelled. Is this what schools use in 2026?",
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
