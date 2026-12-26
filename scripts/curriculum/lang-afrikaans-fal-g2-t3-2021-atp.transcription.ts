/**
 * Word-for-word transcription of the 2021 Revised Annual Teaching Plan: Afrikaans First Additional Language: Grade 2, Term 3
 * (Afrikaans Eerste Addisionele Taal), from docs/sources/2021_ATP_Afrikaans_FAL_Grade_2_Term_3.pdf.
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
    "2021 Revised Annual Teaching Plan: Afrikaans First Additional Language: Grade 2, Term 3",
  documentVersion: "2021 revised ATP",
  documentYear: 2021,
  documentFile: "docs/sources/2021_ATP_Afrikaans_FAL_Grade_2_Term_3.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsFP.aspx",
  subject: "Afrikaans Eerste Addisionele Taal",
  subjectCode: "AFRFAL",
  grade: 2,
};

const HOURS = "Not given per topic (see the topic note)";

export const TOPICS: TopicRow[] = [
  {
    code: "AFRFAL-G2-T3-01",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Voorgestelde Tema",
    atpPages: "1",
    objectives: [
      { concept: "Week 1", text: "Tradisies", atpPage: 1 },
      { concept: "Week 2", text: "Tradisies", atpPage: 1 },
      { concept: "Week 3", text: "My gemeenskap", atpPage: 1 },
      { concept: "Week 4", text: "My gemeenskap", atpPage: 1 },
      { concept: "Week 5", text: "Kreatiewe denke", atpPage: 1 },
      { concept: "Week 6", text: "Kreatiewe dende", atpPage: 1 },
      { concept: "Week 7", text: "Gesonde eetgewoontes", atpPage: 1 },
      { concept: "Week 8", text: "Gesonde eetgewoontes", atpPage: 1 },
      { concept: "Week 9", text: "Bekommerd en bang", atpPage: 1 },
      { concept: "Week 10", text: "Bekommerd en bang", atpPage: 1 },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G2-T3-02",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LUISTER EN PRAAT",
    atpPages: "1-2",
    note: "Maandae, Woensdae en Vrydae\n– Begin met ‘n groetvorm\n– Liedjie/rympie\n– Oop vraag (Vraag sonder ‘n verkeerde antwoord)\n– Woordeskat en sigwoorde",
    objectives: [
      { concept: "Week 1", text: "Groet", atpPage: 1 },
      { concept: "Week 2", text: "Groet", atpPage: 1 },
      { concept: "Week 3", text: "Groet", atpPage: 1 },
      { concept: "Week 4", text: "Groet", atpPage: 1 },
      { concept: "Week 5", text: "Groet", atpPage: 1 },
      { concept: "Week 6", text: "Groet", atpPage: 1 },
      { concept: "Week 7", text: "Groet", atpPage: 1 },
      { concept: "Week 8", text: "Groet", atpPage: 1 },
      { concept: "Week 9", text: "Groet", atpPage: 1 },
      { concept: "Week 10", text: "Groet", atpPage: 1 },
      {
        concept: "Week 1 (Liedjie/ Rympie Vraag van die dag)",
        text: "Gediggie/ aksiesrympie/ liedjie\nVra ‘n vraag oor die tema en die woordeskat van die week.",
        atpPage: 1,
      },
      {
        concept: "Week 2 (Liedjie/ Rympie Vraag van die dag)",
        text: "Gediggie/ aksiesrympie/ liedjie\nVra ‘n vraag oor die tema en die woordeskat van die week.",
        atpPage: 1,
      },
      {
        concept: "Week 3 (Liedjie/ Rympie Vraag van die dag)",
        text: "Gediggie/ aksiesrympie/ liedjie\nVra ‘n vraag oor die tema en die woordeskat van die week.",
        atpPage: 1,
      },
      {
        concept: "Week 4 (Liedjie/ Rympie Vraag van die dag)",
        text: "Gediggie/ aksiesrympie/ liedjie\nVra ‘n vraag oor die tema en die woordeskat van die week.",
        atpPage: 1,
      },
      {
        concept: "Week 5 (Liedjie/ Rympie Vraag van die dag)",
        text: "Gediggie/ aksiesrympie/ liedjie\nVra ‘n vraag oor die tema en die woordeskat van die week.",
        atpPage: 1,
      },
      {
        concept: "Week 6 (Liedjie/ Rympie Vraag van die dag)",
        text: "Gediggie/ aksiesrympie/ liedjie\nVra ‘n vraag oor die tema en die woordeskat van die week.",
        atpPage: 1,
      },
      {
        concept: "Week 7 (Liedjie/ Rympie Vraag van die dag)",
        text: "Gediggie/ aksiesrympie/ liedjie\nVra ‘n vraag oor die tema en die woordeskat van die week.",
        atpPage: 1,
      },
      {
        concept: "Week 8 (Liedjie/ Rympie Vraag van die dag)",
        text: "Gediggie/ aksiesrympie/ liedjie\nVra ‘n vraag oor die tema en die woordeskat van die week.",
        atpPage: 1,
      },
      {
        concept: "Week 9 (Liedjie/ Rympie Vraag van die dag)",
        text: "Gediggie/ aksiesrympie/ liedjie\nVra ‘n vraag oor die tema en die woordeskat van die week.",
        atpPage: 1,
      },
      {
        concept: "Week 10 (Liedjie/ Rympie Vraag van die dag)",
        text: "Gediggie/ aksiesrympie/ liedjie\nVra ‘n vraag oor die tema en die woordeskat van die week.",
        atpPage: 1,
      },
      {
        concept: "Week 1 (Voorgestelde woordeskat)",
        text: "slag, dier, viering, tradisie, lied, dans, leer, kultuur, pot, klei, droog, ontwerp",
        atpPage: 2,
      },
      {
        concept: "Week 2 (Voorgestelde woordeskat)",
        text: "kerk, moskee, godsdiens, bid, voortgaan, krap, blink, binne, vakansies, vier, klere, juweliersware",
        atpPage: 2,
      },
      {
        concept: "Week 3 (Voorgestelde woordeskat)",
        text: "dorp, stad, gemeenskap, plek, skool, kerk, winkel, nuttig, onderwyser, boer, herder",
        atpPage: 2,
      },
      {
        concept: "Week 4 (Voorgestelde woordeskat)",
        text: "sop, bestanddeel, slag, roer, truuk, dorpenaars, plan, dun, slim, ryk, arm",
        atpPage: 2,
      },
      {
        concept: "Week 5 (Voorgestelde woordeskat)",
        text: "kreatiewe, idee, oud, nuut, vind, koerant, handsak, pakkie, speelgoed, maak, soek, oefen",
        atpPage: 2,
      },
      {
        concept: "Week 6 (Voorgestelde woordeskat)",
        text: "kreatiewe, idee, oud, snipper, asblik, houer, string, probleem, oplossing, los op, vasbeslote, dra, halssnoer, musiek, instrument",
        atpPage: 2,
      },
      {
        concept: "Week 7 (Voorgestelde woordeskat)",
        text: "gesonde, ongesonde, happie, behandel, proteïen, vleis, eiers, grondboontjies, fokus, sterk, brein, liggaam",
        atpPage: 2,
      },
      {
        concept: "Week 8 (Voorgestelde woordeskat)",
        text: "kombuis, kabinet, heerlik, walglik, kultuur, skaam, punt, respek, vol, honger, werf, veld",
        atpPage: 2,
      },
      {
        concept: "Week 9 (Voorgestelde woordeskat)",
        text: "bang, bang, spinnekop, slang, bekommernis, bekommerd, senuweeagtig, vertroue, honger, betaal, fooie",
        atpPage: 2,
      },
      {
        concept: "Week 10 (Voorgestelde woordeskat)",
        text: "huil, skud, skree, skouer, eksamen, ontmoet, mense, sport, troos, soen, geld, koopS",
        atpPage: 2,
      },
      { concept: "Week 1 (Sigwoorde)", text: "Grond, gemengde, eie, ronde, nag", atpPage: 2 },
      { concept: "Week 2 (Sigwoorde)", text: "reën, wakker, verwoes, dans, eerste", atpPage: 2 },
      {
        concept: "Week 3 (Sigwoorde)",
        text: "spaar, bekommerd, vinnig, dorpie, heerlike",
        atpPage: 2,
      },
      { concept: "Week 4 (Sigwoorde)", text: "beroemde, deel, lekker, bak, meer", atpPage: 2 },
      { concept: "Week 5 (Sigwoorde)", text: "dit is, vriend, daar, dink, gebruike", atpPage: 2 },
      { concept: "Week 6 (Sigwoorde)", text: "wil, het nie, want, gevra, was", atpPage: 2 },
      { concept: "Week 7 (Sigwoorde)", text: "tannie, beter, gedroog, walglik, ander", atpPage: 2 },
      { concept: "Week 8 (Sigwoorde)", text: "kombuis, gekook, sterk, geterg,", atpPage: 2 },
      { concept: "Week 9 (Sigwoorde)", text: "gehoor, stem, hoe kon nie, betaal", atpPage: 2 },
      { concept: "Week 10 (Sigwoorde)", text: "ooit, nuut, volgende, jaar, gewonder", atpPage: 2 },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G2-T3-03",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LEES – GEDEELDE LEES",
    atpPages: "2",
    note: "Dinsdae en Donderdae\nLeerders voorspel wat in die storie gebeur (pre-lees), visualiseer, maak afleidings, maak konneksies",
    objectives: [
      { concept: "Week 1", text: "Dinsdag 1 Pre-lees\nDonderdag 1\nEerste lees", atpPage: 2 },
      {
        concept: "Week 2",
        text: "Dinsdag 2\nTweede lees\nDonderdag 2\nPost lees aktiwiteit",
        atpPage: 2,
      },
      { concept: "Week 3", text: "Dinsdag 1 Pre-lees\nDonderdag 1\nEerste lees", atpPage: 2 },
      {
        concept: "Week 4",
        text: "Dinsdag 2\nTweede lees\nDonderdag 2\nPost lees aktiwiteit",
        atpPage: 2,
      },
      { concept: "Week 5", text: "Dinsdag 1 Pre-lees\nDonderdag 1\nEerste lees", atpPage: 2 },
      {
        concept: "Week 6",
        text: "Dinsdag 2\nTweede lees\nDonderdag 2\nPost lees aktiwiteit",
        atpPage: 2,
      },
      { concept: "Week 7", text: "Dinsdag 1 Pre-lees\nDonderdag 1\nEerste lees", atpPage: 2 },
      {
        concept: "Week 8",
        text: "Dinsdag 2\nTweede lees\nDonderdag 2\nPost lees aktiwiteit",
        atpPage: 2,
      },
      { concept: "Week 9", text: "Dinsdag 1 Pre-lees\nDonderdag 1\nEerste lees", atpPage: 2 },
      {
        concept: "Week 10",
        text: "Dinsdag 2\nTweede lees\nDonderdag 2\nPost lees aktiwiteit",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G2-T3-04",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LEES - GROEPBEGELEIDE LEES",
    atpPages: "3",
    objectives: [
      {
        concept: "Weeks 1-10",
        text: "Maandag, Dinsdag, Woensdag, Donderdag, Vrydag\nLuister na een groep per dag\n– Hersien jou leesgroepe indien nodig.\n– Verdeel jou klas in 5 groepe.\n– Gee vir die res van die klas ‘n aktiwiteit terwyl jy besig is met die groep van die dag.\n– Kies die leesstuk na aanleiding van die vermoë van die leerders.\n– Hersien sigwoorde wat in die teks sal verskyn.\n– Leer vir die leerders woordherkenningsvaardighede aan.",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G2-T3-05",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "KLANKE",
    atpPages: "4",
    note: "Maandae, Woensdae , Vrydae",
    objectives: [
      {
        concept: "Week 1",
        text: "Hersien klanke wat in kwartaal 2 aangeleer is, die eerste twee dae.\nMaandag: Stel die klank en woorde bekend.\nWoensdag:\nSegmentering en samevoeging.\nSpeel: Ruil die letters\nVrydag: Laat die leerders die woorde in hul boeke skryf.",
        atpPage: 4,
      },
      {
        concept: "Week 2",
        text: "Hersien klanke wat aangeleer is.\nMaandag: Stel die klank en woorde bekend.\nWoensdag:\nSegmentering en samevoeging.\nVrydag: Laat die leerders die woorde in hul boeke skryf.",
        atpPage: 4,
      },
      {
        concept: "Week 3",
        text: "Hersien vorige klanke en woorde.\nMaandag: Stel die klank en woorde bekend.\nWoensdag:\nSegmentering en samevoeging.\nVrydag: Laat die leerders die woorde in hul boeke skryf.",
        atpPage: 4,
      },
      {
        concept: "Week 4",
        text: "Hersien vorige klanke. Hersien vorige woorde.\nMaandag: Stel die klank en woorde bekend.\nWoensdag:\nSegmentering en samevoeging.\nVrydag: Laat die leerders die woorde in hul boeke skryf.",
        atpPage: 4,
      },
      {
        concept: "Week 5",
        text: "Hersien vorige klanke. Hersien vorige woorde.\nMaandag: Stel die klank en woorde bekend.\nWoensdag:\nSegmentering en samevoeging.\nVrydag: Laat die leerders die woorde in hul boeke skryf.",
        atpPage: 4,
      },
      {
        concept: "Week 6",
        text: "Hersien vorige klanke. Hersien vorige woorde.\nMaandag: Stel die klank en woorde bekend.\nWoensdag:\nSegmentering en samevoeging.\nVrydag: Laat die leerders die woorde in hul boeke skryf.",
        atpPage: 4,
      },
      {
        concept: "Week 7",
        text: "Hersien vorige klanke. Hersien vorige woorde.\nMaandag: Stel die klank en woorde bekend.\nWoensdag:\nSegmentering en samevoeging.\nVrydag: Laat die leerders die woorde in hul boeke skryf.",
        atpPage: 4,
      },
      {
        concept: "Week 8",
        text: "Hersien vorige klanke. Hersien vorige woorde.\nMaandag: Stel die klank en woorde bekend.\nWoensdag:\nSegmentering en samevoeging.\nVrydag: Laat die leerders die woorde in hul boeke skryf.",
        atpPage: 4,
      },
      {
        concept: "Week 9",
        text: "Hersien vorige klanke. Hersien vorige woorde.\nMaandag: Stel die klank en woorde bekend.\nWoensdag:\nSegmentering en samevoeging.\nSpeel: Ruil die letters\nVrydag: Laat die leerders die woorde in hul boeke skryf.",
        atpPage: 4,
      },
      {
        concept: "Week 10",
        text: "Hersien vorige klanke. Hersien vorige woorde.\nMaandag: Stel die klank en woorde bekend.\nWoensdag:\nSegmentering en samevoeging.\nVrydag: Laat die leerders die woorde in hul boeke skryf.",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G2-T3-06",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "KREATIEWE SKRYF (twee maal per week)",
    atpPages: "4-6",
    note: "Onthou om eers die skryfwerk op die bord te doen … dan doen die leerders.",
    objectives: [
      {
        concept: "Week 1",
        text: "Dag 1\nEk wil leer hoe om … net soos my … .\nHy / Sy is …\nDag 2:\nEk is …",
        atpPage: 4,
      },
      {
        concept: "Week 2",
        text: "Dag 1\nIn my familie … Ons doen dit want …\nDag 2\nEk hou daarvan wanneer …\nEk hou ook van …",
        atpPage: 4,
      },
      {
        concept: "Week 3",
        text: "Leerders skryf oor ‘n plek in hulle gemeenskap waarvan hulle hou.\nDag 1\nEk hou van …\nEk hou daarvan want …\nDag 2\nWanneer ek daarheen gaan, …\n…",
        atpPage: 4,
      },
      {
        concept: "Week 4",
        text: "Leerders skryf oor iemand in hulle gemeenskap wat hulle bewonder.\nDag 1\nEk wil soos … wees.\nEk dink hy/sy is…\nDag 2\nSkryf ‘n boodskap op ‘n kaartjie om iemand in jou gemeenskap te bedank.",
        atpPage: 4,
      },
      {
        concept: "Week 5",
        text: "Leerders skryf oor ‘n speeding wat hulle graag wil maak.\nDag 1\nEk wil graag ‘n … maak.\nEk het eerste … nodig.\nDag 2\nVolgende het ek … nodig.\nEk kan nie wag …",
        atpPage: 4,
      },
      {
        concept: "Week 6",
        text: "Leerders skryf oor ‘n moderne uitvinding.\nDag 1\nEendag …\nDit sal help om….\nDag 2\nOns sal almal ….. Die wêreld sal ….",
        atpPage: 4,
      },
      {
        concept: "Week 7",
        text: "Leerders skryf oor groente en vrugte waarvan hulle hou.\nDag 1\n1. Ek hou van …\n2. Ek hou meer van …\n3. Ek hou die meeste van…\nDag 2\nProteïene waarvan ek hou om te eet. 1. Ek hou van …\n2. Ek hou meer van …\n3. Ek hou die meeste van…",
        atpPage: 4,
      },
      {
        concept: "Week 8",
        text: "Dag 1\nMy gunsteling gesonde kos is …\nEk hou daarvan want …\nDag 2\nEk wil … probeer. Ek wil … probeer want …",
        atpPage: 4,
      },
      {
        concept: "Week 9",
        text: "Day 1\nLiewe ____,\nEk was bang vir … Toe ek bang was, het jy …\nDay 2\nDit was gaaf dat jy …\nDankie vir … Liefde, ____…",
        atpPage: 4,
      },
      {
        concept: "Week 10",
        text: "Day 1\nEk is bekommerd oor …\nEk is ook bekommerd oor …\nDay 2\nEk hoef nie bekommerd te wees nie want …\nEk sal …. Vertel.",
        atpPage: 4,
      },
      {
        concept: "Week 1 (Addisionele aktiwiteite)",
        text: "Leerders teken ‘n prent van ‘n tradisie in hulle kultuur.",
        atpPage: 6,
      },
      {
        concept: "Week 2 (Addisionele aktiwiteite)",
        text: "Leerders skryf 2 sinne oor ‘n tradisie in hulle kultuur.",
        atpPage: 6,
      },
      {
        concept: "Week 3 (Addisionele aktiwiteite)",
        text: "Leerders teken ‘n prent oor hulle gemeenskap",
        atpPage: 6,
      },
      {
        concept: "Week 4 (Addisionele aktiwiteite)",
        text: "Leerders skryf 2 sinne oor die mense en plekke in hulle gemeenskap.",
        atpPage: 6,
      },
      {
        concept: "Week 5 (Addisionele aktiwiteite)",
        text: "Leerders skryf oor enige onderwerp waarvan hulle hou.",
        atpPage: 6,
      },
      {
        concept: "Week 6 (Addisionele aktiwiteite)",
        text: "Leerders skryf iets kreatief.",
        atpPage: 6,
      },
      {
        concept: "Week 7 (Addisionele aktiwiteite)",
        text: "Leerders teken ‘n prent van die kos waarvan hulle hou om te eet",
        atpPage: 6,
      },
      {
        concept: "Week 8 (Addisionele aktiwiteite)",
        text: "Leerders teken ‘n prentjie van gesonde kos.",
        atpPage: 6,
      },
      {
        concept: "Week 9 (Addisionele aktiwiteite)",
        text: "Leerders teken iets waarvoor hulle bang is.",
        atpPage: 6,
      },
      {
        concept: "Week 10 (Addisionele aktiwiteite)",
        text: "Leerders teken ‘n gesig wat bang is.",
        atpPage: 6,
      },
    ],
    priorKnowledge: [],
  },
];

export const WEEKLY_NOTES: WeeklyNote[] = [
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 1,
    text: "EERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 3\n2021 Onderrigplan – Kwartaal 3: AFRIKAANS EERSTE ADDISIONELE TAAL: Graad 2\nKwartaal 3\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n50 dae\n1",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 1,
    text: "Voorgestelde Tema\nKern konsepte, Vaardighede en Waardes\nLiedjie/ Rympie Vraag van die dag",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 2,
    text: "EERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 3\nKwartaal 3\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n50 dae\n2",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 2,
    text: "Kurrikulum dekking Datum voltooi\nKern konsepte, Vaardighede en Waardes\nVoorgestelde woordeskat\nSigwoorde\nKABV Komponent",
  },
  {
    term: 3,
    kind: "Kurrikulum dekking Datum voltooi",
    weeks: "1-10",
    atpPage: 2,
    text: "– Gaan voort om ‘n mondelinge (luister en praat) woordeskat te ontwikkel deur van onderwerpe en temas, gebruik te maak.\n– Volg ‘n kort reeks instruksies. Gee eenvoudige instruksies.\n– Verstaan en reageer op eenvoudige vrae.\n– Maak eenvoudige versoeke en beweringe.\n– Gee ‘n beskrywing en kies die toepaslike prent vir die beskrywing.\n– Praat oor ‘n voorwerp in ‘n prent en reageer op die onderwyser se instruksies\n– Luister na ‘n eenvoudige vertelling.\n– Memoriseer eenvoudige gediggies, aksiesrympies en liedjies, en dra dit voor\n– Speel taalspeletjies.\n– Luister vir genot na kort stories en neem op gepaste tye aan refreine deel; gee terugvoering oor niefiksie-tekste wat uit Grootboeke of geïllustreerde plakkate vertel word.\n– Verstaan en reageer op instruksies.\n– Beantwoord eenvoudige ja- / nee-vrae, of vrae met kort antwoorde oor die storie.\n– Benoem van die voorwerpe in die prent en reageer op vrae wat die onderwyser stel.\n– Dramatiseer dele van die storie deur van die teks te gebruik.\n– Die onderwyser help leerders om die storie oor te vertel, of om ‘n opsomming van die inhoud te gee.\n– Ontwikkeling van begrippe, woordeskat en taalstrukture.\nDeur aan die bostaande aktiwiteite deel te neem, word …\n– woordeskat, asook begripswoordeskat, byvoorbeeld: rigting - links / regs uitgebrei; en\n– die gebruik van eenvoudige taalstrukture, byvoorbeeld die teenwoordige tyd (Hy skop die bal), asook bywoorde,byvoorbeeld vinnig, stadig, begryp en ontwikkel.",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 3,
    text: "EERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 3\nKwartaal 3\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n50 dae\n3",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 3,
    text: "Kurrikulum dekking Datum voltooi",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 3,
    text: "KABV KOMPONENT\nKurrikulum dekking",
  },
  {
    term: 3,
    kind: "Kurrikulum dekking",
    weeks: "1-10",
    atpPage: 3,
    text: "– Lees hardop tydens groepbegeleide lees uit hul eie boek saam met die onderwyser. Tydens groepbegeleide lees, lees al die leerders dieselfde fiksie- of niefiksie-teks saam met die onderwyser.\n– Maak gebruik van dieselfde leestegnieke wat in Huistaal aangeleer is, om sin te maak sodat leerders hulself moniteer wanneer daar gelees word (klanke, kontekstuele leidrade, struktuuranalise, sigwoorde).\n– Lees met toenemende vlotheid en uitdrukking.\n– Toon begrip vir leestekens tydens hardoplees. ∙\n– Bou ‘n sigwoordeskat op tydens groepbegeleide, gedeelde en selfstandige lees.\n– Maak gebruik van dieselfde leestegnieke wat in Huistaal aangeleer is, om sin te maak sodat leerders hulself moniteer wanneer daar gelees word (klanke, kontekstuele leidrade, struktuuranalise, sigwoorde).\n– Lees met toenemende vlotheud en uitdrukking\n– Toon begrip vir leestekens tydens hardoplees\n– Bou ‘n sigwoordeskat op tydens groepbegeleide, gedeelde en selfstandige lees.",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 4,
    text: "EERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 3\nKwartaal 3\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n50 dae\n4",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 4,
    text: "Datum voltooi\nKABV Komponent\nKern konsepte, Vaardighede en Waardes\nKurrikulum dekking Datum voltooi",
  },
  {
    term: 3,
    kind: "Kurrikulum dekking Datum voltooi",
    weeks: "1-10",
    atpPage: 4,
    text: "– Doen woordbou-aktiwiteite en verdeel eenvoudige woorde met enkelbeginklanke en kort vokale, byvoorbeeld: k-a-t, m-a-t. (Week 1 en 2)\n– Groepeer woorde met kort vokale, byvoorbeeld: kat, mat, vat, wat. (Week 3 en 4)\n– Groepeer woorde met lang vokale, byvoorbeeld: kaas, raas, baas, Klaas. (Week 5 en 6)\n– Herken die -jie- en -tjie-uitgange aan die einde van woorde, byvoorbeeld: mandjie, katjie. (Week 7 en 8)\n– Herken tweeletterkombinasies aan die begin van woorde, byvoorbeeld: gr-oen, bl-om.(Week 9 en 10)\nSkryfaktiwiteite:  Maak gebruik van handskrifvaardighede wat reeds in Huistaal onderrig is.  Skryf ‘n onderskrif vir ‘n prent.  Voltooi sinne deur ontbrekende woorde in te vul  Skryf sinne en maak gebruik van klanke en sigwoorde wat reeds onderrig is  Skryf sinne deur sinsrame te gebruik, byvoorbeeld: Ek hou van … Ek hou nie van … nie  Skryf kort, eenvoudige tekste wat reeds in Huistaal onderrig is, byvoorbeeld: beterskapkaartjies | Taalstrukture:  Gebruik selfstandige naamwoorde en voornaamwoorde, byvoorbeeld: ek, jy, hy, sy in skryfwerk.  Gebruik leestekens wat reeds in Huistaal onderrig is (hoofletters en punte). Spelling:  Leerders skryf bekende woorde en sinne wat deur die onderwyser gedikteer word  Spel woorde korrek uit bestaande kennis  Gebruik ‘n kinderwoordeboek, indien nodig  Bou eie woordbank en persoonlike woordeboek",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 4,
    text: "KABV Komponent\nKern konsepte, Vaardighede en Waardes",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 5,
    text: "EERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 3\n5",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 5,
    text: "Kurrikulum dekking Datum voltooi",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 6,
    text: "EERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 3\n6",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 6,
    text: "Addisionele aktiwiteite\nVereiste voorkennis\nHulpbronne vir leer (behalwe handboek)\nAssessering vir leer (Informele Assessering)",
  },
  {
    term: 3,
    kind: "Vereiste voorkennis",
    weeks: "1-10",
    atpPage: 6,
    text: "– Kennis oor die tema kan van hulp wees.\n– Stel vrae om leerders se kennis van die tema te bepaal.",
  },
  {
    term: 3,
    kind: "Hulpbronne vir leer (behalwe handboek)",
    weeks: "1-10",
    atpPage: 6,
    text: "– Grootboeke\n– Flitskaarte\n– Prente\n– Plakkate\n– Leesboeke\n– Werkkarte vir leerders wanneer ‘n goep besig is met Groepbegeleide lees.\n– Werklike voorwerpe wat op die temas van toepassing is.",
  },
  {
    term: 3,
    kind: "Assessering vir leer (Informele Assessering)",
    weeks: "1-10",
    atpPage: 6,
    text: "– Die aktiwiteite moet waargeneem en geassesseer word tydens daaglikse lesaktiwiteite in Tale.\n– Elke vaardigheid is nie bedoel om 'n assesseringsaktiwiteit te wees nie, maar moet eerder verseker dat leerders geleenthede kry om hierdie vaardighede mondeling en prakties te demonstreer.\n– Dit moet informeel en deurlopend gedoen word.",
  },
  {
    term: 3,
    kind: "Page text",
    weeks: "",
    atpPage: 7,
    text: "EERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 3\nASSESSERING\nASSESSERINGSPROGRAM:\nKomponent Vaardighede wat geassesseer word: Vorm van Assesserings- Punte- Tydskedule Datum voltooi\nassessering instrument toekenning\n(Voorstel)\nLuister en  Gee ‘n beskrywing Beantwoord eenvoudige vrae oor die storie / teks Verstaan basiese woordeskat Waarneming/ Kontrolelys n.v.t Teen week 9\nPraat prakties en\n Vertel die storie oor / gee ‘n mondelinge opsomming van die teks (3 - 4 sinne). Rubriek 10\nmondeling\n Onderwyser notas: Elke vaardigheid is nie bedoel om 'n assesseringsaktiwiteit te wees nie, maar moet eerder verseker dat leerders geleenthede kry om hierdie vaardighede mondeling en prakties te demonstreer.\nTeen week 9 behoort u in staat te wees om die Kontrolelys te voltooi en om elke leerling te bepunt op 2 vaardighede volgens die rubriek. Op SASAMS gee ons 1 punt vir Luister en Praat.\nKlanke  Bou en verdeel eenvoudige woorde met enkelaanvangskonsonante en kort vokale Groepeer woorde in Waarneming/ Kontrolelys n.v.t Teen week 9\nwoordfamilies Herken die -jie- en -tjie-uitgange aan die einde van woorde, byvoorbeeld: handjie, matjie prakties en\nMondeling\nHerken tweekonsonantkombinasies aan die begin van woorde, byvoorbeeld: gr-oen, bl-om. mondeling\n Spelling: lys van 10 woorde en 1-2 sinne diktee Rubriek 5+10\n Onderwyser notas: Elke vaardigheid is nie bedoel om 'n assesseringsaktiwiteit te wees nie, maar moet eerder verseker dat leerders geleenthede kry om hierdie vaardighede mondeling en prakties te demonstreer.\nMondelinge klank-vaardighede moet waargeneem word tydens daaglikse les aktiwiteite. Teen week 9 behoort u elke leerder te bepunt volgens die Kontrolelys en Rubriek. Op SASAMS gee ons 1 punt vir Klanke.\nLees  Woordherkenning: Sigwoorde: 40 - 50 woorde Waarneming en Kontrolelys n.v.t Teen week 9\nmondeling\nMondeling  Groepbegeleide Lees sessies Assesseer hardoplees by elke leerder, kies ‘n gepaste teks van 40 – 50 Rubriek 10\nwoorde en vra vrae wat handel oor die teks.\n Onderwyser notas: Elke vaardigheid is nie bedoel om 'n assesseringsaktiwiteit te wees nie, maar moet eerder verseker dat leerders geleenthede kry om hierdie vaardighede mondeling en prakties te demonstreer.\nLeerders sal tydens u daaglikse klasaktiwiteite op hierdie leesvaardighede waargeneem en geassesseer word en teen week 9 moet u elke kind volgens die rubriek kan assesseer. Op SASAMS gee ons 1 punt vir Luister en Praat.\nSkryf  Skryf en illustreer ‘n verjaarsdagkaartjie of beterskapkaartjie. Skriftelik Rubriek 5 Teen week 9\n Skryf sinne met die korrekte leestekens tydens diktee. Classwork book n.v.t\nOnderwyser notas: Skryfvaardighede moet tydens gedeelde lees lesse waargeneem word en teen Week 9 moet jy die kontrolelys kan voltooi op grond van jou waarnemings. Daar is geen formele skryfaktiwiteit op SASAMS nie.\nTOTALE PUNTETOEKENNING: Punte sal op SASAMS ingevoer word. Die puntetotale sal omgeskakel word om Vlak 1-7 aan te dui.\n7",
  },
  {
    term: 3,
    kind: "Page text",
    weeks: "",
    atpPage: 8,
    text: "EERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 3\nASSESSERING VIR LEER: KONTROLELYS\nLUISTER EN PRAAT KLANKE LEES SKRYF KOMMENTAAR\ne\ng n\nt n a\ne a\naave\nk e g\nrsnt\nvgteik\neiie .\nedudge\nd - r - e r\ngruetre\niooonbot\nd ji o k\novtaeki\nuwnn - wnid\nosid : e\ngkenoeis\nDui aan met x or nveeensgdd\n√ ineeannn\ntsdnairte\nweelr - vooe\n/ ieoeand\nyesesieknom\nreoej- e s y\nkdiaddewt\nrrwli eeke\nsrobienigs\neotermiiwsrinn\nosnvedetesn\nbaahe\nwaeenenne 0 i k\nneanfids\n‘ tiedpdeeid 5 e\nndtrerdbrrft\neskko – y\naruooornrmors\nerooeeooe\neoeorao 0 k\nGBoVBwGwHaHkwW 4 S e\nl\nLeerders:\nASSESSERING VAN LEER: PUNTESTAAT\nLUISTER EN KLANKE LEES SKRYF TOTAAL KOMMENTAAR\nPRAAT\ne\ne s\ng k\ne f\n/ t\n0 o\nr e 0 5 n\no i ‘ e\nd 1 – i .\no r tj e\nneri\ne n e 0 e a j\niaae 4 t\nrevrar\no v t , t a\ng . k s k\nt g ) sisuga\nsneydek\nli nlnll a\neineip\ni e n : eelda\nddmign . n s\nnsnenpeerk\nlmidiodas\ne o o 4 ll rsdrfar\ntmeooyje\nr s - 2 rrrt\neppoaokee\nn 3 -\nV ‘ o ( S w 1 HwSvb\nDATUM\nPUNTE 5 15 5 5 30\nNAME VAN LEERDERS\n1\n2\n3\n4\n5\n8",
  },
  {
    term: 3,
    kind: "Page text",
    weeks: "",
    atpPage: 9,
    text: "EERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 3\nRUBRIEKE: VOORBEELD\nGRAAD 2 RUBRIEK: KWARTAAL 3\nLUISTER EN PRAAT\nAktiwiteit: 1 2 3 4 5\nVertel die storie oor / gee ‘n Leerder kan met hulp van die Leerder kan in slegs 1 sin die Leerder kan die begin van die Leerder kan die storie vlot vertel Leerder kan die storie vlot vertel\nmondelinge opsomming van onderwyser 1 sin van die storie begin van die storie vertel. storie vlot vertel in 2 sinne deur in 3 sinne deur korrekte in 3 tot 4 sinne met die nodige\ndie teks (3 - 4 sinne). vertel. korrekte woordeskat te gebruik. woordeskat te gebruik. uitdrukking, gebare en korrekte\nwoordeskat\nKLANKE\nAktiwiteit: 1 2 3 4 5\nSpelling: lys van 10 woorde Leerder kan nie byhou om Leerder benodig hulp om diktee Leerder skryf diktee sinne maar Leerder skryf diktee sinne maar Leerder skryf diktee sinne\nen diktee sinne te skryf nie. sinne te skryf. met foute. met min foute. sonder enige foute.\n1-2 sinne diktee\nLEES\nAktiwiteit: 1 2 3 4 5\nHardop lees, 40 – 50 woorde. Leerder lees teks van 1 – 19 Leerder lees teks van 30 - 39 Leerder lees teks van 30 - 39 Leerder lees teks van 40-49 Leerder lees teks van meer as\nwoorde hardop met hulp van woorde hardop en beantwoord woorde hardop en beantwoord woorde vlot en beantwoord 3 50 woorde vlot en beantwoord 3\ndie onderwyser. 3 vrae korrek. 3 vrae korrek. vrae korrek. vrae korrek.\nSKRYF\nAktiwiteit: 1 2 3 4 5\nSkryf en illustreer ‘n Leerder teken illustrasie van Leerder illustreer Leerder illustreer Leerder illustreer Leerder illustreer\nverjaarsdagkaartjie of verjaarsdagkaartjie of verjaarsdagkaartjie of verjaarsdagkaartjie of verjaarsdagkaartjie of verjaarsdagkaartjie of\nbeterskapkaartjie. beterskapkaartjie met hulp van beterskapkaartjie en skryf ‘n beterskapkaartjie en skryf ‘n beterskapkaartjie en skryf ‘n beterskapkaartjie en skryf ‘n\ndie onderwyser. boodskap van 3 – 4 woorde. boodskap van 5 – 6 woorde. boodskap van 7 – 8 woorde. boodskap van 9 – 10 woorde.\n9",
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
