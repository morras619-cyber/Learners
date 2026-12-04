/**
 * Word-for-word transcription of the 2021 Revised Annual Teaching Plan: Afrikaans First Additional Language: Grade 1, Term 1
 * (Afrikaans Eerste Addisionele Taal), from docs/sources/2021_ATP_Afrikaans_FAL_Grade_1_Term_1.pdf.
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
    "2021 Revised Annual Teaching Plan: Afrikaans First Additional Language: Grade 1, Term 1",
  documentVersion: "2021 revised ATP",
  documentYear: 2021,
  documentFile: "docs/sources/2021_ATP_Afrikaans_FAL_Grade_1_Term_1.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsFP.aspx",
  subject: "Afrikaans Eerste Addisionele Taal",
  subjectCode: "AFRFAL",
  grade: 1,
};

const HOURS = "Not given per topic (see the topic note)";

export const TOPICS: TopicRow[] = [
  {
    code: "AFRFAL-G1-T1-01",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Voorgestelde Tema",
    atpPages: "2",
    objectives: [
      { concept: "Week 1", text: "ORIËNTERING/ Dit is ek", atpPage: 2 },
      { concept: "Week 2", text: "ORIËNTERING/ My Verjaarsdag", atpPage: 2 },
      { concept: "Week 3", text: "ORIËNTERING/ Ons gaan skool toe", atpPage: 2 },
      { concept: "Week 4", text: "Ons gaan skool toe", atpPage: 2 },
      { concept: "Week 5", text: "My Familie", atpPage: 2 },
      { concept: "Week 6", text: "My Familie", atpPage: 2 },
      { concept: "Week 7", text: "Onsspeelbuite", atpPage: 2 },
      { concept: "Week 8", text: "Ons speel buite", atpPage: 2 },
      { concept: "Week 9", text: "Ons het gevoelens", atpPage: 2 },
      { concept: "Week 10", text: "Ons het gevoelens", atpPage: 2 },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G1-T1-02",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LUISTER EN PRAAT",
    atpPages: "2-4",
    note: "– Begin deur te groet\n– Liedjie/rympie\n– Dan doen jy ‘n oop vraag (‘n vraag met geen verkeerde antwoord nie)\n– Woordeskat van die dag en sigwoorde",
    objectives: [
      {
        concept: "Week 1",
        text: "Groet die leerders en laat hulle die vriend langs hulle groet.",
        atpPage: 2,
      },
      {
        concept: "Week 2",
        text: "Groet\nLeer die leerders ‘n roetine en ‘n manier om na die mat en terug na hulle tafels te beweeg.\nRympie:\nKom mat toe, kom mat toe, so stil soos ‘n muis, so stil soos ‘n muis!",
        atpPage: 2,
      },
      { concept: "Week 3", text: "Groet", atpPage: 2 },
      { concept: "Week 4", text: "Groet", atpPage: 2 },
      { concept: "Week 5", text: "Groet", atpPage: 2 },
      { concept: "Week 6", text: "Groet", atpPage: 2 },
      { concept: "Week 7", text: "Groet", atpPage: 2 },
      { concept: "Week 8", text: "Groet", atpPage: 2 },
      { concept: "Week 9", text: "Groet", atpPage: 2 },
      { concept: "Week 10", text: "Groet", atpPage: 2 },
      {
        concept: "Week 1 (Liedjie/Rympie Vraag van die dag)",
        text: "Graad 1 leerders moet aan die klasroetine gewoond raak.\nLeer die leerders ‘n roetine en ‘n manier om hulle boeke uit te deel en dit op die regte bladsy oop te maak.\nLeer hulle ook ‘n roetine en ‘n manier om die boeke in te neem.\nLiedjie:\nKop en skouers\nDeel leerders in 5 groepe.\nVra groep 1:\nHoe voel jy?\nEk voel gelukkig/bly. Ek voel hartseer.",
        atpPage: 3,
      },
      {
        concept: "Week 2 (Liedjie/Rympie Vraag van die dag)",
        text: "Veels geluk liewe maatjie\nVan watter kleur hou jy die meeste?",
        atpPage: 3,
      },
      {
        concept: "Week 3 (Liedjie/Rympie Vraag van die dag)",
        text: "As jy bly is en jy weet dit …\nPas die vraag van die dag aan by die nuwe woordeskat wat op die spesifieke dag aangeleer is.",
        atpPage: 3,
      },
      {
        concept: "Week 4 (Liedjie/Rympie Vraag van die dag)",
        text: "Lirieke | Aksies\nKyk wie kom na die skool vandag, | Klap jou hande\nSkool vandag, skool vandag! | Klap jou hande\nKyk wie kom na die skool vandag! | Klap jou hande\nDit is(kind se naam) | Wys na ‘n kind\nPas die vraag van die dag aan by die nuwe woordeskat wat op die spesifieke dag aangeleer is.",
        atpPage: 3,
      },
      {
        concept: "Week 5 (Liedjie/Rympie Vraag van die dag)",
        text: "Lirieke | Aksies\nParty families is groot | Sprei jou arms wyd uit\nParty families is klein, | Bring jou arms nader aan mekaar\nMaar ek lief my familie meeste van almal. | Vou jou arms oor jou bors\nPas die vraag van die dag aan by die nuwe woordeskat wat op die spesifieke dag aangeleer is.",
        atpPage: 3,
      },
      {
        concept: "Week 6 (Liedjie/Rympie Vraag van die dag)",
        text: "Lirieke | Aksies\nHierdie is ‘n familie | Hou jou hand in die lug\nKom ons tel hulle en sien | Wikkel jou vingers\nHoeveel is daar en wie kan hulle wees? | Tel jou vingers: 1-2-3-4-5\nHierdie is die Pa wat almal liefhet | Hou jou wysvinger in die lug\nHierdie is die Ma en sy is soveel pret | Hou jou middelving -er in die lug\nHierdie is die sussie, sy help en sy speel | Hou jou ringvinger op\nHierdie is die baba wat groei en groei en groei. | Hou jou pinkie vinger op\nPas die vraag van die dag aan by die nuwe woordeskat wat op die spesifieke dag aangeleer is.",
        atpPage: 3,
      },
      {
        concept: "Week 7 (Liedjie/Rympie Vraag van die dag)",
        text: "Lirieke | Aksies\nEk spring en spring oral rond, | Spring op en af\nEk hop en hop in die lug so hoog. | Spring op en af, arms in die lug.\nEk hop en hop soos ‘n bal, | Spring op en af\nEn spring en spring tot ek val. | Spring op en af, en val dan op die grond.\nPas die vraag van die dag aan by die nuwe woordeskat wat op die spesifieke dag aangeleer is.",
        atpPage: 3,
      },
      {
        concept: "Week 8 (Liedjie/Rympie Vraag van die dag)",
        text: "Lirieke | Aksies\nEk sien sonskyn, | Hou jou arms bo jou kop in ‘n sirkel, soos sonskyn.\nEk sien voëlneste | Waai jou arms soos ‘n voëltjie\nEn blomme ook, | Maak of jy blomme ruik.\nSkoenlap -pers ook! | Waai jou arms soos ‘n skoenlap per\nAlles groei, | Groei met jou arms op op tot so hoog as moontlik\nDie wind waai saggies | Blaas saggies\nLente is hier! | Gee duime op\nLente is hier! | Gee duime op\nPas die vraag van die dag aan by die nuwe woordeskat wat op die spesifieke dag aangeleer is.",
        atpPage: 3,
      },
      {
        concept: "Week 9 (Liedjie/Rympie Vraag van die dag)",
        text: "Lirieke | Aksies\nSoms kan jy op my gesig sien | Wys na jou gesig\nHoe ek binne-in my voel | Wys na jou hart\n‘n Glimlag beteken geluk, | Glimlag\n‘n Frons wys hartseer. | Frons\nEn knersend e tande wys woede | Kners op jou tande\nAs ek trots is, pronk en gloei ek | Glimlag\nMaar as ek verleë en vernederd voel, hang my kop maar laag. | Laat hang jou kop en kyk na die vloer\nPas die vraag van die dag aan by die nuwe woordeskat wat op die spesifieke dag aangeleer is.",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Liedjie/Rympie Vraag van die dag)",
        text: "Lirieke | Aksies\nAs jy kwaad is en jy weet dit, vou jou arms, | Vou jou arms\nAs jy kwaad is en jy weet dit, vou jou arms, | Vou jou arms\nAs jy kwaad is en jy weet dit, en jy wil dit regtig wys, | Wys ‘n kwaai gesig\nAs jy kwaad is en jy weet dit, vou jou arms, | Vou jou arms\nJy kan ook die volgende gebruik:\nAs jy gefrustreerd is en jy weet dit, stamp jou voet!\nAs jy bly / opgewonde is en jy weet dit, spring dan op en af!\nPas die vraag van die dag aan by die nuwe woordeskat wat op die spesifieke dag aangeleer is.",
        atpPage: 3,
      },
      {
        concept: "Week 1 (Voorgestelde woordeskat)",
        text: 'Leer leerders die temawoorde: ek, voel, bly, hartseer.\nLeer die woord "dieselfde" op verskillende maniere, bv. onderwyser hou een vinger op en vra die leerders om dieselfde te doen; onderwyser teken \'n eenvoudige vorm op die bord en vra leerders om dieselfde vorm in hul boeke te teken.\nLeer die woord "anders" op baie maniere, bv. onderwyser hou twee vingers omhoog en vra die leerders om \'n ander aantal vingers op te hou.',
        atpPage: 4,
      },
      {
        concept: "Week 2 (Voorgestelde woordeskat)",
        text: 'Leer leerders: ses, sewe, agt, jaar, oud.\nLeer hulle die woord "meer" op verskillende maniere, bv. Gebruik verskillende aantal leerders\nLeer hulle die woord "minder" op verskillende maniere',
        atpPage: 4,
      },
      {
        concept: "Week 3 (Voorgestelde woordeskat)",
        text: "bly, hartseer, voel, vandag, rugsak, skooltas, dra, skool, gunsteling, teken, luister, storie, opgewonde, vriend, juffrou, hond, klaskamer, lees, skryf, sing",
        atpPage: 4,
      },
      {
        concept: "Week 4 (Voorgestelde woordeskat)",
        text: "bang, eerste, uniform, skoene, skryfbehoeftes, potlood, pen, boek, leer, wiskunde, letters, taxi, bus, ry, stap, tafel, sit, voor, agter",
        atpPage: 4,
      },
      {
        concept: "Week 5 (Voorgestelde woordeskat)",
        text: "groot, klein, familie, huis, broer, suster, baba, vriend, ouma, oupa, wag, help, skoon, vuil, agterplaas, klim, speletjie, spring, tou",
        atpPage: 4,
      },
      {
        concept: "Week 6 (Voorgestelde woordeskat)",
        text: "klein, groot, gebore, nuwe, jonger, ouer, pop, hou, toedraai, kombers, doek, nek, sterk, swak",
        atpPage: 4,
      },
      {
        concept: "Week 7 (Voorgestelde woordeskat)",
        text: "bal, skop, gooi, hop, warm, koud, buite, binne, speelgrond, glyplank, swaaie, op, af, hardloop, dam, swem, spring, boom, son, skaduwee, sit",
        atpPage: 4,
      },
      {
        concept: "Week 8 (Voorgestelde woordeskat)",
        text: "seisoen, temperatuur, Somer, Winter, Lente, Herfs, blomme, blare, groei, bak, spat, droog, nat",
        atpPage: 4,
      },
      {
        concept: "Week 9 (Voorgestelde woordeskat)",
        text: "Hartseer, kwaad, vernederd, verleë, voel, laat, mis, bus, omgekrap, bui, snaaks, sleg, goed, dra, uniform, verkeerd, swem, kostuum, fout, vergeet, sak, kalm",
        atpPage: 4,
      },
      {
        concept: "Week 10 (Voorgestelde woordeskat)",
        text: "opgewonde, bang, lief, haat, onseker, korrigeer, verkort, geïrriteerd, lank, kort, beleefd, ongeskik, bekommerd, vinnig, stadig, wag, lettergreep, naam, klap, tel",
        atpPage: 4,
      },
      { concept: "Week 3 (Sigwoorde)", text: "ek, hou, van, speel", atpPage: 4 },
      { concept: "Week 4 (Sigwoorde)", text: "hele, dag, by, die, skool", atpPage: 4 },
      { concept: "Week 5 (Sigwoorde)", text: "Mamma, Pappa, en, my", atpPage: 4 },
      { concept: "Week 6 (Sigwoorde)", text: "het, ‘n, groot, familie", atpPage: 4 },
      { concept: "Week 7 (Sigwoorde)", text: "ons, in, die, son", atpPage: 4 },
      { concept: "Week 8 (Sigwoorde)", text: "het, jy, warm, son", atpPage: 4 },
      { concept: "Week 9 (Sigwoorde)", text: "hy, hartseer, by, gesê", atpPage: 4 },
      { concept: "Week 10 (Sigwoorde)", text: "is, so, bly, sy", atpPage: 4 },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G1-T1-03",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LEES",
    atpPages: "5",
    note: "In graad 1 doen ons slegs Gedeelde Lees.",
    objectives: [
      {
        concept: "Week 1",
        text: "Sê vir leerders om na die prentjie te kyk: DBE EFALWB 1 bl 2 (vertaal die storie of gebruik jou eie storie) Tweede-Lees: Lees die storie vir leerders: Die meisies en seuns is op die speelgrond. Mary sê 'hallo'. Pieter sê 'hallo'. Die meisies voel gelukkig. Die seuns voel gelukkig. Hulle hou van die speelgrond.\nVra: Wie sê 'hallo'? Mary sê hallo. / Pieter groet.\nVra: Wie voel gelukkig?\nDie meisies voel gelukkig. / die seuns voel gelukkig.",
        atpPage: 5,
      },
      {
        concept: "Week 2",
        text: "DBE WB 1 pg 8 (vertaal die storie of gebruik jou eie storie) Eerste-Lees: Lees hierdie storie vir leerders en verduidelik elke sin deur dit in die HT te verduidelik:\nDit is Tuli se verjaardag. Sy is ses jaar oud. Die kinders sing 'gelukkige verjaardag vir jou'. Die meisies eet die pienk koek. Die seuns eet die pienk koek. Hulle voel gelukkig.",
        atpPage: 5,
      },
      {
        concept: "Week 3",
        text: "Gedeelde Lees\nPre-leesaktiwiteit\nEerste-Lees\nLeerders teken die storie op Woensdag.\nTweede-Lees",
        atpPage: 5,
      },
      {
        concept: "Week 4",
        text: "Gedeelde Lees\nPre-leesaktiwiteit\nEerste-Lees\nLeerders teken die storie op Woensdag.\nTweede-Lees (Leerders vertel ‘n deel van die verhaal waarvan hulle die meeste gehou het.)",
        atpPage: 5,
      },
      {
        concept: "Week 5",
        text: "Gedeelde Lees\nPre-leesaktiwiteit\nEerste-Lees (Visualiseer)\nLeerders teken die storie op Woensdag.\nTweede-Lees (Afleidings) Aan die einde vertel leerders ‘n deel van die storie.",
        atpPage: 5,
      },
      {
        concept: "Week 6",
        text: "Gedeelde Lees\nPre-leesaktiwiteit\nEerste-Lees\nLeerders teken die storie op Woensdag.\nTweede-Lees (Vertel een ding wat jy onthou van die storie.)",
        atpPage: 5,
      },
      {
        concept: "Week 7",
        text: "Gedeelde Lees\nPre-leesaktiwiteit\nEerste-Lees\nLeerders teken die storie op Woensdag.\nTweede-Lees",
        atpPage: 5,
      },
      {
        concept: "Week 8",
        text: "Gedeelde Lees\nPre-leesaktiwiteit\nEerste-Lees (Visualiseer)\nLeerders teken die storie op Woensdag.\nTweede-Lees (Vertel die storie.)",
        atpPage: 5,
      },
      {
        concept: "Week 9",
        text: "Gedeelde Lees\nPre-leesaktiwiteit Voorspelling\nEerste-Lees\n- Maak konneksies\nLeerders teken die storie op Woensdag.\nTweede-Lees\nMaak konneksies\nVertel die storie.",
        atpPage: 5,
      },
      {
        concept: "Week 10",
        text: "Gedeelde Lees\nPre-leesaktiwiteit Voorspelling\nEerste-Lees\n- Maak afleidings\nLeerders teken die storie op Woensdag.\nTweede-Lees",
        atpPage: 5,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G1-T1-04",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "KLANKE",
    atpPages: "6",
    objectives: [
      {
        concept: "Week 1",
        text: "1. Leer ‘n AANDAGTREKK ER, bv.: 1-\n2-3 OGIES HIER,4, 5, 6 DOEN JOU BES!\n2. Beveel leerders om met hulle maats langs hulle te praat.\n3. Wanneer hulle die aandagtrekker hoor, (1-2-3 ogies hier) moet hulle dadelik stilbly.\n4. Hulle moet dan ‘4,\n5, 6 DOEN JOU BES.’ sê.\n5. Hulle moet nou doodstil op hulle stoele sit, met hulle oë op hulle onderwyser.",
        atpPage: 6,
      },
      {
        concept: "Week 2",
        text: "Nog ‘n aandagtrekker: Wanneer hulle hoor\n‘AS JY MY KAN HOOR, KLAP JOU\nHANDE GOU’ moet hulle ophou praat\nHulle moet een keer klap.",
        atpPage: 6,
      },
      {
        concept: "Week 3",
        text: "Omgewingsklanke. Maak twee geluide, leerders besluit of dit dieselfde of anders is. (bv. klap, fluit, klik, tik)",
        atpPage: 6,
      },
      {
        concept: "Week 4",
        text: "Omgewingsklanke. Maak twee geluide, leerders besluit of dit dieselfde of anders is. (bv. klap, fluit, klik, tik)",
        atpPage: 6,
      },
      {
        concept: "Week 5",
        text: "Omgewingsklanke. Maak twee geluide, leerders besluit of dit dieselfde of anders is. (bv. klap, fluit, klik, tik)",
        atpPage: 6,
      },
      {
        concept: "Week 6",
        text: "a as, appel, asblik, ambulans\nSTEL DIE /a/ LIEDJIE BEKEND\n/a/, /a/ `n Appel in die asblik\n/a/, /a/ `n appel in die asblik\n/a/, /a/ `n appel in die asblik\nAs almal pouse hou!\nOmgewingsklanke.",
        atpPage: 6,
      },
      {
        concept: "Week 7",
        text: "s slak, slang, sand, son\nSTEL DIE /S/ LIEDJIE BEKEND\n/s/, /s/ Samuel slang /s/, /s/ Samuel slang /s/, /s/ Samuel slang Sis so sag en stadig\nHerhaling van a en s klank",
        atpPage: 6,
      },
      {
        concept: "Week 8",
        text: "l lig, lag, los, les, las, lol\nRymwoorde:lag, mag, sag.\nLeerders onderskei tussen s en l.\nSamevloeiing en verdeling:\nDie onderwyser verduidelik hoe om woorde te verdeel bv les, daarna las en laat die leerders dit doen. Doen dit met verskeie woorde bv lol, lag, lig.",
        atpPage: 6,
      },
      {
        concept: "Week 9",
        text: "v vyf, vuur, veter, vark, vis, vin,\nOnderskei tussen l en v.\nSamevloeiing en verdeling van woorde bv. vis, vin, vyf, vuur.\nOmgewingsklanke.",
        atpPage: 6,
      },
      {
        concept: "Week 10",
        text: "Omgewingsklanke. Maak twee geluide, leerders besluit of dit dieselfde of anders is. (bv. klap, fluit, klik, tik)\nMaak klankpatrone en leerders moet onderwyseres nadoen.\nRymwoorde",
        atpPage: 6,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G1-T1-05",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "SKRYF",
    atpPages: "6-7",
    note: "Onthou om altyd eers die skryf op die bord te modelleer……….",
    objectives: [
      {
        concept: "Week 1",
        text: "DBE EFALWB 1 pg 5 (vertaal die aktiwiteit of gebruik jou eie idees)\nDui aan dat leerders hulleself moet teken en hulle naam moet skryf.",
        atpPage: 6,
      },
      { concept: "Week 2", text: "Teken jou gesin", atpPage: 6 },
      {
        concept: "Week 3",
        text: "I voel………\n(Leerders teken hoe hulle by die skool voel)",
        atpPage: 6,
      },
      {
        concept: "Week 4",
        text: "I hou van……….\n(Leerders teken waarvan hulle by die skool hou)",
        atpPage: 6,
      },
      { concept: "Week 5", text: "My gesin is ……\n(Leerders teken hulle gesin)", atpPage: 6 },
      {
        concept: "Week 6",
        text: "My familie is………….\n(Leerders teken iets waarvan hulle hou om te doen saam met hulle familie)",
        atpPage: 6,
      },
      {
        concept: "Week 7",
        text: "Ek hou van………\n(Leerders teken iets wat hulle graag buite doen)",
        atpPage: 6,
      },
      {
        concept: "Week 8",
        text: "Ek hou daarvan om….te speel\n(Leerders teken ‘n gunsteling plek buite)",
        atpPage: 6,
      },
      {
        concept: "Week 9",
        text: "Ek voel ongelukkig as……\n(Leerders teken ‘n situasie waar hulle ongelukkig gevoel het)",
        atpPage: 6,
      },
      {
        concept: "Week 10",
        text: "Ek was bang toe………\n(Leerders teken `n situasie waar hulle bang gevoel het)",
        atpPage: 6,
      },
      {
        concept: "Week 3 (Uitgebreide Aktiwiteite)",
        text: "DBO werkboek bladsy 3, 5, 6.(vertaal die aktiwiteit of gebruik jou eie idees)\nTeken ‘n prent van jou skool.",
        atpPage: 7,
      },
      {
        concept: "Week 4 (Uitgebreide Aktiwiteite)",
        text: "DBO werkboek bladsy 4, 6, 7. (vertaal die aktiwiteit of gebruik jou eie idees)\nTeken ‘n prent van wat in jou skooltas is.",
        atpPage: 7,
      },
      {
        concept: "Weeks 5-6 (Uitgebreide Aktiwiteite)",
        text: "DBO werkboek bladsy 13, 14 (vertaal die aktiwiteit of gebruik jou eie idees)\nTeken ‘n prent van hoe jy voel as jy saam met jou familie is.",
        atpPage: 7,
      },
      {
        concept: "Week 7 (Uitgebreide Aktiwiteite)",
        text: "DBO werkboek bladsy 16, 17 and 20. (vertaal die aktiwiteit of gebruik jou eie idees)\nTeken iets waarvan jy hou om te doen buite.",
        atpPage: 7,
      },
      {
        concept: "Week 8 (Uitgebreide Aktiwiteite)",
        text: "DBO werkboek bladsy 22, 23, 24. (vertaal die aktiwiteit of gebruik jou eie idees)\nTeken iets wat jy aantrek as jy buite speel.",
        atpPage: 7,
      },
      {
        concept: "Week 9 (Uitgebreide Aktiwiteite)",
        text: "DBO werkboek bladsy 25, 26, 27(vertaal die aktiwiteit of gebruik jou eie idees)\nTeken ‘n prent van ‘n keer wat jy baie kwaad gevoel het.",
        atpPage: 7,
      },
      {
        concept: "Week 10 (Uitgebreide Aktiwiteite)",
        text: "DBO werkboek bladsy 28, 29, 31 (vertaal die aktiwiteit of gebruik jou eie idees)\nTeken ‘n prent van ‘n keer wat jy opgewonde gevoel het.",
        atpPage: 7,
      },
      {
        concept: "Week 2 (Hulpmiddels)",
        text: "Groot Boeke Flitskaarte\nDBO Werkboek 1",
        atpPage: 7,
      },
      {
        concept: "Week 3 (Hulpmiddels)",
        text: "Grootboeke Flitskaarte\nPrente\nPlakkate\nLeesboeke\nDBO Werkboek 1",
        atpPage: 7,
      },
      {
        concept: "Week 4 (Hulpmiddels)",
        text: "Grootboeke Flitskaarte\nPrente\nPlakkate Leesboeke\nDBO Werkboek 1",
        atpPage: 7,
      },
      {
        concept: "Week 5 (Hulpmiddels)",
        text: "Grootboeke Flitskaarte\nPrente\nPlakkate Leesboeke\nDBO Werkboek 1",
        atpPage: 7,
      },
      {
        concept: "Week 6 (Hulpmiddels)",
        text: "Grootboeke Flitskaarte\nPrente\nPlakkate\nLeesboeke\nDBO Werkboek 1",
        atpPage: 7,
      },
      {
        concept: "Week 7 (Hulpmiddels)",
        text: "Grootboeke Flitskaarte\nPrente\nPlakkate Leesboeke\nDBO Werkboek 1",
        atpPage: 7,
      },
      {
        concept: "Week 8 (Hulpmiddels)",
        text: "Grootboeke Flitskaarte\nPrente\nPlakkate Leesboeke\nDBO Werkboek 1",
        atpPage: 7,
      },
      {
        concept: "Week 9 (Hulpmiddels)",
        text: "Grootboeke Flitskaarte\nPrente\nPlakkate\nLeesboeke\nDBO Werkboek 1",
        atpPage: 7,
      },
      {
        concept: "Week 10 (Hulpmiddels)",
        text: "Grootboeke Flitskaarte\nPrente\nPlakkate\nLeesboeke\nDBO Werkboek 1",
        atpPage: 7,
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
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 1\nAFRIKAANS EERSTE ADDISIONELE TAAL GRAAD 1\nHersiene Nasionale Onderrigplan\nRIGLYNE VIR DIE GEBRUIK VAN DIE AANGEPASTE KURRIKULUM VIR TALE IN GRONDSLAGFASE:\nLet asseblief op die volgende:\n1. Die KABV dokument vir kwartale 1-4 (2020) is in een dokument saamgevoeg.\n2. Die kurrikulum is aangepas om die kernkonsepte en vaardighede aan te spreek.\n3. Die eerste paar weke moet gebruik word om klanke aan te leer / vaardighede wat nie die vorige jaar aangespreek is nie.\n4. Leerders sal op verskillende vlakke wees. Alle skole sal nie dieselfde wees nie. As 'n skool dit nie nodig vind nie, moet hulle KABV volg vanaf die eerste kwartaalinhoud.\n5. Die onderwerpe / temas en woordeskat vir FAL is slegs voorstelle en nie verpligtend nie. Onderwysers moet temas gebruik wat van toepassing is op die skoolkonteks. Kies u woordeskat volgens u tema.\n6. Wanneer groepwerk gedoen word, moet sosiale afstand in ag geneem word.\nRiglyne vir assessering: Grondlynassessering:\nDit moet gedurende die eerste tien dae van terugkeer skool toe gedoen word.\nGrondlyn aktiwiteite moet nie alleenstaande wees nie, maar moet geïntegreer word in die onderrig- en leerproses.\nMoet informeel en hoofsaaklik deur waarneming gedoen word.\nDie assesseringsaktiwiteite sal op die vorige graad se vaardighede fokus.\nDie doelwit van die aktiwiteite is om die vlak waarop die leerders funksioneer te bepaal om die onderrig- en leerproses vir die pad vorentoe te lei.\nSkoolgebaseerde Assessering:\nAssessering vind plaas op ‘n deurlopende basis in die Grondslagfase.\n‘n Groter fokus moet op formatiewe assessering wees.\nLaat u lei deur die SBA-riglyne. (Rubrieke en kontrolelyste word in hierdie gids gevind.)\nRubrieke is slegs voorstelle.\nAssessering kan slegs plaasvind wanneer inhoud reeds behandel is. Assessering moet daarvolgens aangepas word.\nHierdie is uitsonderlike tye. Ons wil u graag bedank vir die feit dat u u uiterste bes probeer om ons leerders\nvoor te berei.\n1",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 2,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 1\n2021 Hersiene Nasionale Onderrigplan – Kwartaal 1: AFRIKAANS EERSTE ADDISIONELE TAAL: Graad 1\nKwartaal 1 Week 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 dae\n2",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 2,
    text: "Voorgestelde Tema\nKABV TEMA\nKernkonsepte, vaardighede en waardes",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 3,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 1\nKwartaal 1 Week 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 dae\n3",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 3,
    text: "Liedjie/Rympie Vraag van die dag",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 4,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 1\nKwartaal 1\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 dae\n4",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 4,
    text: "Voorgestelde woordeskat (Leer 4 woorde ‘n dag vanaf week 3 tot die einde van die kwartaal)\nSigwoorde\nKurrikulumdek- king Datum voltooi",
  },
  {
    term: 1,
    kind: "Kurrikulumdek- king Datum voltooi",
    weeks: "1-10",
    atpPage: 4,
    text: "– Begin om 'n mondelinge (luister en praat) woordeskat te ontwikkel met behulp van temas of onderwerpe\n– Reageer op eenvoudige groetvorme deur frases aan te dui.\n– Noem sommige voorwerpe in 'n prentjie of in die klaskamer na aanleiding van die vrae van die onderwyser.\n– Reageer fisies op eenvoudige mondelinge instruksies.\n– Reageer op eenvoudige vrae.\n– Verstaan en begin om eenvoudige taalstrukture in konteks te gebruik, bv. meervoudsvorme van telbare selfstandige naamwoorde bv. hond, honde\n– Sing eenvoudige liedjies en doen aksies met leiding.\n– Sluit aan by aksierympies en liedjies en doen die aksies.\n– Speel taalspeletjies.\nOntluikende Geletterdheid\n– Herken enkele algemene woorde in ons alledaagse omgewing.\n– Ontwikkel ontluikende geletterdheid, byvoorbeeld konsepte van drukwerk deur middel van die Gedeelde leesaktiwiteit.\n– Gedeelde Lees\n– Luister na ‘n storie of nie-fiksie teks terwyl die onderwyseres gevolg word en kyk na die prentjies.\n– Gesels oor die prentjies en gebruik waar nodig Huistaal.\n– Identifiseer voorwerpe in die prentjies.\n– Antwoord eenvoudige vrae met behulp van prentjies.\n– Leer sekere mondelinge woordeskat.\n– Nadat leesstukke herhaalde kere gelees is, kan leerders waar toepaslik, by herhalings saamsê.\n– Teken ‘n prent om die storie saam te vat.",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 5,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 1\nKwartaal 1\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 dae\n5",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 5,
    text: "KABV Tema\nKern Konsepte, Vaardighede en Waardes\nKurrikulumdek- king Datum voltooi",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 6,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 1\nKwartaal 1 Week 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 dae\n6",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 6,
    text: "KABV Tema\nKern Konsepte, Vaardighede en Waardes\nKurrikulumdek- king Datum voltooi\nKABV Tema\nKern Konsepte, Vaardighede en Waardes",
  },
  {
    term: 1,
    kind: "Kurrikulumdek- king Datum voltooi",
    weeks: "1-10",
    atpPage: 6,
    text: "– Breek mondelinge sinne op in individuele woorde deur elke woord te klap.\n– Identifiseer rymwoorde in stories, liedjies en rympies met jou onderwyser se hulp.\n– Begin om verskillende beginklanke in woorde te herken.\n– Skryf ‘n sinnetjie onder jou tekening met die hulp van jou onderwyser en lees terug wat jy geskryf het.",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 7,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 1\n7",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 7,
    text: "Vereiste Voorkennis\nHulpmiddels (anders as ‘n handboek) om leer te bevorder\nKurrikulumdek- king Datum voltooi\nUitgebreide Aktiwiteite\nAssessering vir Leer (Informele Assessering)",
  },
  {
    term: 1,
    kind: "Vereiste Voorkennis",
    weeks: "2",
    atpPage: 7,
    text: "Leerders is bekend met die tema.",
  },
  {
    term: 1,
    kind: "Vereiste Voorkennis",
    weeks: "3",
    atpPage: 7,
    text: "Leerders is bekend met die tema.",
  },
  {
    term: 1,
    kind: "Vereiste Voorkennis",
    weeks: "4",
    atpPage: 7,
    text: "Leerders is bekend met die tema.",
  },
  {
    term: 1,
    kind: "Vereiste Voorkennis",
    weeks: "5",
    atpPage: 7,
    text: "Leerders is bekend met die tema.",
  },
  {
    term: 1,
    kind: "Vereiste Voorkennis",
    weeks: "6",
    atpPage: 7,
    text: "Leerders is bekend met die tema.",
  },
  {
    term: 1,
    kind: "Vereiste Voorkennis",
    weeks: "7",
    atpPage: 7,
    text: "Leerders is bekend met die tema.",
  },
  {
    term: 1,
    kind: "Vereiste Voorkennis",
    weeks: "8",
    atpPage: 7,
    text: "Leerders is bekend met die tema.",
  },
  {
    term: 1,
    kind: "Vereiste Voorkennis",
    weeks: "9",
    atpPage: 7,
    text: "Leerders is bekend met die tema.",
  },
  {
    term: 1,
    kind: "Vereiste Voorkennis",
    weeks: "10",
    atpPage: 7,
    text: "Leerders is bekend met die tema.",
  },
  {
    term: 1,
    kind: "Assessering vir Leer (Informele Assessering)",
    weeks: "1-10",
    atpPage: 7,
    text: "– Die aktiwiteite moet waargeneem en beoordeel word tydens die daaglikse Taalaktiwiteite .\n– Alle vaardighede is nie nodig om 'n assesseringsaktiwiteit te wees nie, maar onderwyser moet verseker dat die leerlinge geleenthede kry om hierdie vaardighede mondelings en prakties te demonstreer.\n– Dit moet informeel en deurlopend gedoen word.\n– Gebruik ‘n kontrolelys vir assessering vir leer (Informele Assessering)",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 8,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 1\nASSESSERING: KWARTAAL 1\nASSESSERINGSPROGRAM:\nKomponent Watter vaardighede moet geassesseer word Vorm van Assesseringsinstrument Telling Datum van Datum van\nassessering (Voorstel) voorgestelde voltooiing\nvoltooiing\nLuister en  Wys na en benoem voorwerpe in die klaskamer of op prente na aanleiding van instruksies van Waarneming/ Rubriek 7 Teen week 9\nPraat onderwyser. prakties en\n7\n Reageer op eenvoudige mondelinge instruksies en vrae. Mondeling\n Reageer op eenvoudige groetvorme Kontrolelys nvt\n Sing eenvoudige liedjies en doen aksie rympies\n Gee eenvoudige versoeke\nNotas aan onderwyser: Alle vaardighede is nie veronderstel om ‘n assesseringsaktiwiteit te wees nie, maak egter seker dat u leerders daagliks tydens lesse die geleenthede kry om hierdie vaardighede te demonstreer. Teen week 9 moet u die\nkontrolelys kan voltooi en reeds elke leerder ‘n punt kan gee vir twee vaardighede na aanleiding van die rubriek. Op SASAMS dui ons slegs een punt aan vir Luister en Praat.\nKlanke Gee klankpatrone weer deur gebruik te maak van omgewingsklanke. Waarneming/ Rubriek 7 Teen week 9\nprakties en\nMondeling  Begin om verskillende beginklanke in woorde te identifiseer. Kontrolelys nvt\nMondeling\n Identifiseer sommige rymwoorde in stories, liedjies, rympies en gedigte.\nNotas aan onderwyser: Alle vaardighede is nie veronderstel om ‘n assesseringsaktiwiteit te wees nie, maak egter seker dat u leerders daagliks tydens lesse die geleenthede kry om hierdie vaardighede te demonstreer. Mondelinge\nKlankvaardighede sal waargeneem en geassesseer word gedurende daaglikse aktiwiteite. Teen week 9 moet u die kontrolelys kan voltooi en reeds elke leerder ‘n punt kan gee na aanleiding van die aangehegte kontrolelys en rubriek. Op\nSASAMS dui ons slegs een punt aan vir Klanke.\nLees  Beantwoord eenvoudige mondelinge vrae oor die storie. Waarneming en Rubriek / Kontrolelys 7 Teen week 9\nMondeling  Sluit aan by refreine na herhaalde lees van ‘n teks. Mondeling\n Identifiseer sommige mense, diere en voorwerpe in die illustrasies wat in die Grootboek of enige ander\nvergrote teks voorkom.\nNotas aan onderwyser: Alle vaardighede is nie veronderstel om ‘n assesseringsaktiwiteit te wees nie, maak egter seker dat u leerders daagliks tydens lesse die geleenthede kry om hierdie vaardighede te demonstreer. Leerders sal\nwaargeneem en geassesseer word volgens hulle leesvaardighede gedurende klasaktiwiteite Teen week 9 moet u elke leerder volgens die rubriek ‘n punt kan gee. Op SASAMS dui ons slegs een punt aan vir Lees.\nSkryf  Teken ‘n prent van ‘n storie wat vertel is. Written Classwork book n/a By week 9\n Skryf ‘n onderskrif vir sy/haar tekening.\nNotas aan onderwyser: Skryfvaardighede moet waargeneem word tydens Gedeelde Leeslesse en teen Week 9 behoort ‘n kontrolelys voltooi te kan word na aanleiding van u waarneming. Daar is geen formele skryfassessering en aanduiding\nop SASAMS nie.\nTOTALE PUNTE: Punte word op SASAMS aangedui. Die punt sal verwerk word na ‘n vlak van 1-7.\n8",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 9,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 1\nASSESSERING VIR LEER: KONTROLELYS OM TE GEBRUIK\nLUISTER EN PRAAT KLANKE LEES SKRYF KOMMENTAAR\ne n s\ntieet\nseeina\nepiw\niddee\nesrrmri\ngkooyfde\niooreri\ndarnn\nwwneaon\nuent `\noimeevs\ndnaer\nviyea . reni\nnnrtsett ` v\negeina\neeekeedkrf\neiyeeori\naongdtl , r k k\nMerk met x or rdaieepao .\n√ nvlmeelss\n` nkgtdsepeir\neslnie\npenm , a i tj l\nogisaedned\niegoepaentn\nrdiesihmner\nj . jeiereo\neudbrrdgrrv\neoeeeeeeekpn\ngimiphpef ` .\nvleelenog\nanoss , osro ` r\nniisaiebsen\ne e ` f if n if t n i\nrtenti temtween\neginilnroei\nngnreeookepe\noaneeoeerlk\narrieteoeeo\nKgVSBddsNddvGTgKe\niIIt\nLeerders se name\nASSESSERING VAN LEER: PUNTEBLAD\nLUISTER EN PRAAT KLANKE LEES KOMMENTAAR\nIdentifiseer en benoem Reageer op eenvoudige Totaal Gee klankpatrone Luister na- en Totaal\nitems in a bekende vrae weer deur beantwoord vrae wat\nprentjie omgewingsklanke te verband hou met `n\ngebruik. storie\nDATUM\npunt 7 7 14 7 7 14\nNAME VAN\nLEERDERS\n1\n2\n3\n4\n5\n9",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 10,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 1\nRUBRIEK VOORBEELDE:\nLUISTER & PRAAT RUBRIEK\nDOEL 1. Leerder identifiseer en benoem items in `n belende prent.\n2. Leerders reageer op `n eenvoudige vraag.\nIMPLEMENTERING 1. Week 7 of 8 wanneer die leerders aangepas is en begin skryf.\n2. Week 7 of 8 Mondeling: Daaglikse vraag.\nAKTIWITEIT 1 Vlak 1 Vlak 2 Vlak 3 Vlak 4\nPUNTE 1-2 3-4 5-6 7\nLaat die klas 'n skriftelike aktiwiteit voltooi. Die leerder kan korrek wys na een van die Die leerder kan korrek na albei items wys Die leerder kan korrek na albei items wys Die leerder kan korrek na albei items wys\nRoep dan individuele leerders na u lessenaar. Gebruik 'n prent items wat die onderwyser noem. Die wat die onderwyser noem. Die leerder kan wat die onderwyser noem. Die leerder wat die onderwyser noem. Die leerder\nuit die Grootboek verhaal vir die week, of uit die DBE-werkboek. leerder kan nie een van die items noem nie een van die items noem waarna die noem een van die items waarna die noem albei die items waarna die\nVra eers die leerder om na twee items te wys wat u noem. Vra waarna die onderwyser wys nie. onderwyser wys nie. onderwyser wys korrek. onderwyser wys korrek.\ndan die leerder om twee items waarna u wys te noem.\nAKTIWITEIT 2 Vlak 1 Vlak 2 Vlak 3 Vlak 4\nPUNTE 1-2 3-4 5-6 7\nVoltooi dit tydens die mondelinge daaglikse vraagaktiwiteit. Volg Die leerder kan nie die vraag beantwoord Die leerder beantwoord die vraag met Die leerder beantwoord die vraag Die leerder beantwoord die vraag\ndie roetine om een groep per dag te roep om 'n temaverwante sonder die totale ondersteuning van die sekere ondersteuning van die onderwyser. onafhanklik, maar is huiwerig of stil. onafhanklik, duidelik en met selfvertroue.\nvraag te beantwoord. Luister aandagtig as elke leerder die onderwyser nie.\nvraag beantwoord.\nBEREKENING\n Tel leerders se totaal uit 7 vir die twee aktiwiteite bymekaar om `n totaal uit 14 te kry.\n Deel deur twee om `n gradering van 1-7 te kry om op die verslag te rapporteer.\nLEES EN KLANKE RUBRIEK\nDOEL 1. Leerders boots klankpatrone na deur van omgewingsklanke gebruik te maak.\n2. Leerders luister na- en beantwoord vrae wat op die storie gebaseer is.\nIMPLEMENTERING 1. Week 7 of 8 Klanke\n2. Week 7 of 8 Gedeelde Lees\nAKTIWITEIT 1 Vlak 1 Vlak 2 Vlak 3 Vlak 4\nPUNTE 1-2 3-4 5-6 7\nStap rond in die klas tydens klanke en voltooi hierdie aktiwiteit Die leerder kan nie die klankpatrone Die leerder kan slegs een klankpatroon Die leerder kan albei klankpatrone korrek Die leerder kan albei klankpatrone korrek\nmet klein groepies leerders. Sê vir leerders om te luister as u 'n korrek weergee nie – beide in terme van korrek weergee, of hy sukkel met die weergee, maar sukkel by tye met die weergee, met die korrekte ritme.\n'klankpatroon' maak, byvoorbeeld: klap klap kliek kliek stamp klanke en ritme. ritme van albei klankpatrone. ritme.\nkliek. Vra dan die leerders om die klankpatroon te herhaal.\nLuister en kyk mooi. Doen twee klankpatrone saam met elke\ngroep.\nAKTIWITEIT 1 Vlak 1 Vlak 2 Vlak 3 Vlak 4\nPUNTE 1-2 3-4 5-6 7\nSodra u die Grootboek storie aan die leerders gelees het, vra Die leerder kan nie die vraag beantwoord Die leerder beantwoord die vraag met Die leerder beantwoord die vraag Die leerder beantwoord die vraag\nindividuele leerders `n basiese vraag oor die storie. Luister sonder totale ondersteuning van die sekere ondersteuning van die onafhanklik, maar is onseker of baie stil. onafhanklik, duidelik en met selfvertroue.\naandagtig na die antwoorde. onderwyser nie. onderwyser.\nBEREKENING\n Tel leerders se totaal uit 7 vir die twee aktiwiteite bymekaar om `n totaal uit 14 te kry.\n Deel deur twee om `n gradering van 1-7 te kry om op die verslag te rapporteer.\n10",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 11,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 1\nOORSIG OOR GRONDSLAGFASE KLANKE\nGRAAD 1 GRAAD 2 GRAAD 3\nTEMA KLANKE TEMA KLANKE TEMA KLANKE\nKW 1 WK 1\nORIENTERING\nKW 1 WK 2\nKONSOLIDERINGSPROGRAM EN GRONDLYN\nKW 1 WK 3 Omgewingsklanke KONSOLIDERINGSPROGRAM EN GRONDLYN\nOns gaan skool toe ASSESSERING\nKW 1 WK 4 Omgewingsklanke ASSESSERING\nHerhaling van oo oa ee br dr fl sl kl pl gr tr\nKW 1 WK 5 Omgewingsklanke\nMy familie\nKW 1 WK 6 a\nKW 1 WK 7 s\nOns speel buite Ons vier verjaarsdae Wat is vriendskap?\nKW 1 WK 8 l\nKW 1 WK 9 v\nOns het gevoelens Vervoermiddels Vasbeslotenheid\nKW 1 WK 10 hersiening\nKW 2 WK 1 i Hersien: e i Ek en my broers en\nVriende Help ons vriende\nKW 2 WK 2 n Hersien o/u susters\nKW 2 WK 3 m\nDinge wat groei Stel doelwitte Oefening maak perfek!\nKW 2 WK 4 h\nKW 2 WK 5 o lank /kort Families gee vir mekaar\nDiere Ons het gevoelens!\nKW 2 WK 6 b lank /kort om\nKW 2 WK 7 p\nSport en Speletjies Maak foute Boelies\nKW 2 WK 8 k\nKW 2 WK 9 e Wees veilig en Hersiening\nDie drie klein varkies Ons is skrywers\nKW 2 WK 10 hersiening verantwoordelik Hersiening\nKW 2 WK 11 Hersiening\nKW 3 WK 1 t\nOral in die stad Tradisies Passie\nKW 3 WK 2 g\nKW 3 WK 3 d\nWerk saam Gemeenskap Eerlikheid\nKW 3 WK 4 u\nKW 3 WK 5 r Woord families\nAlles oor klere Kreatiewe denke Los probleme op\nKW 3 WK 6 f\nKW 3 WK 7 l\nLees is pret Gesonde eetgewoontes Leer nuwe dinge\nKW 3 WK 8 meervoude\nKW 3 WK 9 Hou ons liggame gesond meervoude\nBekommerd en bang Identiteite\nKW 3 WK 10 en veilig Hersiening\nKW 3 WK 11 Hersiening\nKW 4 WK 1 j\nProbleemoplossing Probleemoplossing Die krag van onderwys\nKW 4 WK 2 v\nKW 4 WK 3 w\nOns groei en verander Historiese figure Kalm en ontspanne\nKW 4 WK 4 x\nKW 4 WK 5 y\nOns lewende geskiedenis Boelie en voorkoms Hartseer\nKW 4 WK 6 Hersiening\nKW 4 WK 7 Meervoude Gebruik tegnologie ten Hersiening Hersiening\nWetenskap is lekker! Geskiedenis\nKW 4 WK 8 Meervoude goede Assessering\nVOORBEREIDING VIR\nHersiening Hersiening Agtervoegsels\nKW 4 WK 9 2022\nKW 4 WK 10 Hersiening Hersiening Hersiening\n11",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 12,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 1\n12",
  },
];

export const FLAGS: Flag[] = [
  {
    area: "Older edition in use",
    issue:
      "No 2026 or 2023/24 Annual Teaching Plan for Afrikaans First Additional Language Grade 1 was on the DBE website in December 2026. The most recent official plan is the 2021 revised plan (written for the years of catching up after COVID-19), so it is used here and clearly labelled. Is this what schools use in 2026?",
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
