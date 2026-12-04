/**
 * Word-for-word transcription of the 2021 Revised Annual Teaching Plan: Afrikaans First Additional Language: Grade 3, Term 3
 * (Afrikaans Eerste Addisionele Taal), from docs/sources/2021_ATP_Afrikaans_FAL_Grade_3_Term_3.pdf.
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
    "2021 Revised Annual Teaching Plan: Afrikaans First Additional Language: Grade 3, Term 3",
  documentVersion: "2021 revised ATP",
  documentYear: 2021,
  documentFile: "docs/sources/2021_ATP_Afrikaans_FAL_Grade_3_Term_3.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsFP.aspx",
  subject: "Afrikaans Eerste Addisionele Taal",
  subjectCode: "AFRFAL",
  grade: 3,
};

const HOURS = "Not given per topic (see the topic note)";

export const TOPICS: TopicRow[] = [
  {
    code: "AFRFAL-G3-T3-01",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Voorgestelde Tema",
    atpPages: "1",
    objectives: [
      { concept: "Week 1", text: "Medelye", atpPage: 1 },
      { concept: "Week 2", text: "Medelye", atpPage: 1 },
      { concept: "Week 3", text: "Eerlikheid", atpPage: 1 },
      { concept: "Week 4", text: "Eerlikheid", atpPage: 1 },
      { concept: "Week 5", text: "Oplos van probleme", atpPage: 1 },
      { concept: "Week 6", text: "Oplos van probleme", atpPage: 1 },
      { concept: "Week 7", text: "Leer nuwe dinge", atpPage: 1 },
      { concept: "Week 8", text: "Leer nuwe dinge", atpPage: 1 },
      { concept: "Week 9", text: "Identifi-seer", atpPage: 1 },
      { concept: "Week 10", text: "Identifi-seer", atpPage: 1 },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G3-T3-02",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LUISTER EN PRAAT",
    atpPages: "1-2",
    note: "Maandae, Woensdae en Vrydae\n– Begin met 'n groetvorm\n– Liedjie / Rympie (Liedjies / Rympies gegee is slegs voorbeelde - kies 'n liedjie / rympie volgens die tema wat jy gekies het\n– Oop vraag (Vraag met geen verkeerde antwoord nie)\n– Woordeskat vir die dag, en die sigwoorde.",
    objectives: [
      { concept: "Week 1", text: "Groetvorm", atpPage: 1 },
      { concept: "Week 2", text: "Groetvorm", atpPage: 1 },
      { concept: "Week 3", text: "Groetvorm", atpPage: 1 },
      { concept: "Week 4", text: "Groetvorm", atpPage: 1 },
      { concept: "Week 5", text: "Groetvorm", atpPage: 1 },
      { concept: "Week 6", text: "Groetvorm", atpPage: 1 },
      { concept: "Week 7", text: "Groetvorm", atpPage: 1 },
      { concept: "Week 8", text: "Groetvorm", atpPage: 1 },
      { concept: "Week 9", text: "Groetvorm", atpPage: 1 },
      { concept: "Week 10", text: "Groetvorm", atpPage: 1 },
      { concept: "Week 1 (Liedjie / rympie)", text: "Liedjie / rympie", atpPage: 1 },
      { concept: "Week 2 (Liedjie / rympie)", text: "Liedjie / rympie", atpPage: 1 },
      { concept: "Week 3 (Liedjie / rympie)", text: "Liedjie / rympie", atpPage: 1 },
      { concept: "Week 4 (Liedjie / rympie)", text: "Liedjie / rympie", atpPage: 1 },
      { concept: "Week 5 (Liedjie / rympie)", text: "Liedjie / rympie", atpPage: 1 },
      { concept: "Week 6 (Liedjie / rympie)", text: "Liedjie / rympie", atpPage: 1 },
      { concept: "Week 7 (Liedjie / rympie)", text: "Liedjie / rympie", atpPage: 1 },
      { concept: "Week 8 (Liedjie / rympie)", text: "Liedjie / rympie", atpPage: 1 },
      { concept: "Week 9 (Liedjie / rympie)", text: "Liedjie / rympie", atpPage: 1 },
      { concept: "Week 10 (Liedjie / rympie)", text: "Liedjie / rympie", atpPage: 1 },
      {
        concept: "Week 1 (Vraag van die dag)",
        text: "Pas jou vraag aan volgens die tema en die woordeskat wat vir die week geleer is.",
        atpPage: 2,
      },
      {
        concept: "Week 2 (Vraag van die dag)",
        text: "Pas jou vraag aan volgens die tema en die woordeskat wat vir die week geleer is.",
        atpPage: 2,
      },
      {
        concept: "Week 3 (Vraag van die dag)",
        text: "Pas jou vraag aan volgens die tema en die woordeskat wat vir die week geleer is.",
        atpPage: 2,
      },
      {
        concept: "Week 4 (Vraag van die dag)",
        text: "Pas jou vraag aan volgens die tema en die woordeskat wat vir die week geleer is.",
        atpPage: 2,
      },
      {
        concept: "Week 5 (Vraag van die dag)",
        text: "Pas jou vraag aan volgens die tema en die woordeskat wat vir die week geleer is.",
        atpPage: 2,
      },
      {
        concept: "Week 6 (Vraag van die dag)",
        text: "Pas jou vraag aan volgens die tema en die woordeskat wat vir die week geleer is.",
        atpPage: 2,
      },
      {
        concept: "Week 7 (Vraag van die dag)",
        text: "Pas jou vraag aan volgens die tema en die woordeskat wat vir die week geleer is.",
        atpPage: 2,
      },
      {
        concept: "Week 8 (Vraag van die dag)",
        text: "Pas jou vraag aan volgens die tema en die woordeskat wat vir die week geleer is.",
        atpPage: 2,
      },
      {
        concept: "Week 9 (Vraag van die dag)",
        text: "Pas jou vraag aan volgens die tema en die woordeskat wat vir die week geleer is.",
        atpPage: 2,
      },
      {
        concept: "Week 10 (Vraag van die dag)",
        text: "Pas jou vraag aan volgens die tema en die woordeskat wat vir die week geleer is.",
        atpPage: 2,
      },
      {
        concept: "Week 1 (Voorgestelde Woordeskat)",
        text: "medelye, vriend, skaam, vriendelik, insluit, uitsluit, eensaam, inpas, vreemd, bedagsaam, medelydend",
        atpPage: 2,
      },
      {
        concept: "Week 2 (Voorgestelde Woordeskat)",
        text: "uitnooi, dankbaar, ingesluit, uitgesluit, broer of suster, vreemdeling, klasmaat, behandel, wil hê, benodig, verdien, besluit",
        atpPage: 2,
      },
      {
        concept: "Week 3 (Voorgestelde Woordeskat)",
        text: "eerlik, eerlikheid, waarheid, jok, verloor, vind, behoort aan, eienaar, armband, skitter, hou, gee terug",
        atpPage: 2,
      },
      {
        concept: "Week 4 (Voorgestelde Woordeskat)",
        text: "oneerlik, bedrieg, steel, erken, kniel, gevind, skuldig, leuenaar, verraai, vertrou",
        atpPage: 2,
      },
      {
        concept: "Week 5 (Voorgestelde Woordeskat)",
        text: "windpomp, plastiek, metaal, elektrisiteit, ly, droogte, uitsak, hongerly, indrukwekken d, beïndruk, bou, vasberade",
        atpPage: 2,
      },
      {
        concept: "Week 6 (Voorgestelde Woordeskat)",
        text: "gespot, skrootwerf, pyp, energie, beroemd, joernalis, bekostig, artikel, uitvinding, gloeilamp, radio",
        atpPage: 2,
      },
      {
        concept: "Week 7 (Voorgestelde Woordeskat)",
        text: "ken, leer, vraag, internet, rekenaar, foon, tablet, soek, lees, kyk, video, artikel",
        atpPage: 2,
      },
      {
        concept: "Week 8 (Voorgestelde Woordeskat)",
        text: "biblioteek, bibliotekaresse, navorsing, boekwinkel, duur, goedkoop, eie, inligting, vra, gewoonlik, hulpmiddels",
        atpPage: 2,
      },
      {
        concept: "Week 9 (Voorgestelde Woordeskat)",
        text: "identiteit, geslag, resies, uniek, verkleurman-netjie, verdeel, inpas, behoort, toelaat, komediant, glo, wet",
        atpPage: 2,
      },
      {
        concept: "Week 10 (Voorgestelde Woordeskat)",
        text: "onwettig, misdaad, brug, konneksie, besigheid, buitestaander, snaaks, kuier, grootte, medium, geloof, kinders",
        atpPage: 2,
      },
      { concept: "Week 1 (Sigwoorde)", text: "altyd, alles, sê, gedink, oor,", atpPage: 2 },
      { concept: "Week 2 (Sigwoorde)", text: "vreemd, ken, alleen, trots, weer,", atpPage: 2 },
      { concept: "Week 3 (Sigwoorde)", text: "verloor, gevind, pragtig, vermis, nou", atpPage: 2 },
      { concept: "Week 4 (Sigwoorde)", text: "gekniel, huis, die, gekyk, geval", atpPage: 2 },
      { concept: "Week 5 (Sigwoorde)", text: "moeilik, jonk, genoeg, bring, maklik", atpPage: 2 },
      { concept: "Week 6 (Sigwoorde)", text: "finaal, begin, pomp, water, wag", atpPage: 2 },
      { concept: "Week 7 (Sigwoorde)", text: "geliefd, sade, hoe, behoorlik, anders", atpPage: 2 },
      { concept: "Week 8 (Sigwoorde)", text: "Afval, wat, gesoek, geleer, gesien", atpPage: 2 },
      {
        concept: "Week 9 (Sigwoorde)",
        text: "Toegelaat, kind, onregverdig, net, hoekom",
        atpPage: 2,
      },
      { concept: "Week 10 (Sigwoorde)", text: "waar, wie, bang, plekke, wanneer", atpPage: 2 },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G3-T3-03",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LEES – GROEP BEGELEIDE LEES Maandae, Dinsdae, Woensdae, Donderdae , Vrydae",
    atpPages: "4",
    objectives: [
      {
        concept: "Weeks 1-10",
        text: " Hersien jou groepe indien nodig  Verdeel jou klas in 5 groepe  Gee die res van die klas 'n aktiwiteit om te doen terwyl jy besig is met die groep vir die dag (werkskaarte ens..)  Kies teks wat geskik is vir die leesvermoë van die groep  Hersien sigwoorde wat in die teks sal verskyn  Leer leerders woord ontledings vaardighede.",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G3-T3-04",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "KLANKE",
    atpPages: "6-7",
    note: "( Drie dae per week)\nBegin elke klankles deur die klank van die vorige week te hersien.",
    objectives: [
      {
        concept: "Week 1",
        text: "eu neus, seun, neut, reun, kleur, geur,deur, leun\nMaandag:\nStel die klank en woorde bekend\nWoensdag\nSegmente-ring en samevoe-ging\nVrydag:\nDoen ‘n woordspeletjie\nSkriftelik: Woordbou en sinskonstruk-sie",
        atpPage: 6,
      },
      {
        concept: "Week 2",
        text: "-oe- boek, koek, soek, moet, soet, voel, loer, voer\nMaandag:\nStel die klank en woorde bekend\nWoensdag\nSegmente-ring en samevoe-ging\nVrydag:\nDoen ‘n woordspeletjie\nSkriftelik: Woordbou en sinskonstruk-sie",
        atpPage: 6,
      },
      {
        concept: "Week 3",
        text: "ou mou, koud, sout, woud, nou, kou, lou, bou\nMaandag:\nStel die klank en woorde bekend\nWoensdag\nSegmente-ring en samevoe-ging\nVrydag:\nDoen ‘n woordspeletjie\nSkriftelik: Woordbou en sinskonstruk-sie",
        atpPage: 6,
      },
      {
        concept: "Week 4",
        text: "ei eina, lei, wei, klei, trein, ie sien, kiem,\nMaandag:\nStel die klank en woorde bekend\nWoensdag\nSegmente-ring en samevoe-ging\nVrydag:\nDoen ‘n woordspeletjie\nSkriftelik: Woordbou en sinskonstruk-sie",
        atpPage: 6,
      },
      {
        concept: "Week 5",
        text: "ui bruin, ui, huis, suis, tuin, vuil, muis, lui\nMaandag:\nStel die klank en woorde bekend\nWoensdag\nSegmente-ring en samevoe-ging\nVrydag:\nDoen ‘n woordspeletjie\nSkriftelik: Woordbou en sinskonstruk-sie",
        atpPage: 6,
      },
      {
        concept: "Week 6",
        text: "3 Konsonant kombinasies bv str..\nMaandag:\nStel die klank en woorde bekend\nWoensdag\nSegmente-ring en samevoe-ging\nVrydag:\nDoen ‘n woordspeletjie\nSkriftelik: Woordbou en sinskonstruk-sie",
        atpPage: 6,
      },
      {
        concept: "Week 7",
        text: "3 Konsonant kombinasies bv skr..\nMaandag:\nStel die klank en woorde bekend\nWoensdag\nSegmente-ring en samevoe-ging\nVrydag:\nDoen ‘n woordspeletjie\nSkriftelik: Woordbou en sinskonstruk-sie",
        atpPage: 6,
      },
      {
        concept: "Week 8",
        text: "D ubbel konsonant kombinasie s bv blomme, potte\nMaandag:\nStel die klank en woorde bekend\nWoensdag\nSegmente-ring en samevoe-ging\nVrydag:\nDoen ‘n woordspeletjie\nSkriftelik: Woordbou en sinskonstruk-sie",
        atpPage: 6,
      },
      {
        concept: "Week 9",
        text: "Dubbel konsonant kombinasies bv balle, gasse\nMaandag:\nStel die klank en woorde bekend\nWoensdag\nSegmente-ring en samevoe-ging\nVrydag:\nDoen ‘n woordspeletjie\nSkriftelik: Woordbou en sinskonstruk-sie",
        atpPage: 6,
      },
      {
        concept: "Week 10",
        text: "Hersiening van alle klanke wat geleer is\nMaandag:\nStel die klank en woorde bekend\nWoensdag\nSegmente-ring en samevoe-ging\nVrydag:\nDoen ‘n woordspeletjie\nSkriftelik: Woordbou en sinskonstruk-sie",
        atpPage: 6,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G3-T3-05",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "SKRYF",
    atpPages: "8-9",
    note: "Help leerders om ’n paragraaf te skryf\nTwee keer per week",
    objectives: [
      {
        concept: "Week 1",
        text: "Dag 1:\nEk het medelye getoon toe...\nEk het gesien hy/sy voel... Daarom het ek...\nDag 2:\nEk het medelye getoon omdat.. Ek het gevoel... Hy / sy het gevoel... Medelye is belangrik omdat...",
        atpPage: 8,
      },
      {
        concept: "Week 2",
        text: 'Dag 1:\nRedigeer die werk van die vorige week.\n\'n Soort kontrolelys kan help: 1.Het jy hoofletters gebruik?\n2. Het jy leestekens gebruik?\n3. Het jy jou werkwoorde nagegaan?\nDag 2:\n"publiseer " hul werk. (Skryf die gekorrigeerde werk in jou klaswerkboek)',
        atpPage: 8,
      },
      {
        concept: "Week 3",
        text: "Dag 1:\nEk het een keer gejok omdat... Ek het gejok oor…\nEk het...gesê al...\nDag 2:\nEk het gejok want…\nEk het ...gevoel. Aan die einde...",
        atpPage: 8,
      },
      {
        concept: "Week 4",
        text: 'Dag 1:\nRedigeer die werk van die vorige week.\n\'n Soort kontrolelys kan help: 1.Het jy hoofletters gebruik? 2. Het jy leestekens gebruik? 3. Het jy jou werkwoorde nagegaan? 4. Het jy die voornaam-woorde geskryf\nDag 2:\n"publiseer " hul werk. (Skryf die gekorrigeerde werk in jou klaswerkboek',
        atpPage: 8,
      },
      {
        concept: "Week 5",
        text: "Dag 1: Die probleem was dat... Ek wou dit oplos omdat... Ek het besluit dat... Dag 2: Eerstens... Toe... Aan die einde...",
        atpPage: 8,
      },
      {
        concept: "Week 6",
        text: 'Dag 1:\nRedigeer die werk van die vorige week\n\'n Soort kontrolelys kan help: 1.Het jy hoofletters gebruik?\n2. Het jy leestekens gebruik?\n3. Het jy jou werkwoor-de nagegaan? 4. Het jy die voornaam-woorde geskryf?\nDag 2:\n"publiseer " hul werk.',
        atpPage: 8,
      },
      {
        concept: "Week 7",
        text: "Dag 1:\nVrae wat ek wil ondersoek op die internet: 1.\n2.\n3.\nDag 2:\nPrente wat ek wil vind op die internet:\n1.\n2.\n3.",
        atpPage: 8,
      },
      {
        concept: "Week 8",
        text: 'Dag 1:\nRedigeer die werk van die vorige week\n\'n Soort kontrolelys kan help:\n1.Het jy hoofletter s gebruik? 2. Het jy leestekens gebruik?\n3. Het jy jou werkwoor-de nagegaan? 4. Het jy die voornaam woorde geskryf?\nDag 2:\n"publiseer " hul werk.',
        atpPage: 8,
      },
      {
        concept: "Week 9",
        text: "Tema: Skryf `n brief aan `n vriend/in om hom/haar te vertel van jou identiteit en vra hom/haar oor sy/haar identiteit.\nDag 1:\nLiewe ____ Hi! Ons het geleer oor...\nIets belangriks oor my identiteit...\nDag 2:\nVrae (Wie, wat, wanneer, hoekom, hoe?) Ek hoop... Liefde, _____",
        atpPage: 8,
      },
      {
        concept: "Week 10",
        text: 'Dag 1:\nRedigeer die werk van die vorige week\n\'n Soort kontrolelys kan help:\n1.Het jy hoofletters gebruik?\n2. Het jy leestekens gebruik?\n3. Het jy jou werkwoorde nagegaan?\n4. Het jy die voornaamwoorde geskryf?\nDag 2: "publiseer" hul werk.',
        atpPage: 8,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G3-T3-06",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "TAALGEBRUIK",
    atpPages: "11",
    objectives: [
      { concept: "Week 1", text: "Teenwoordige Tyd", atpPage: 11 },
      { concept: "Week 2", text: "Teenwoordige Tyd", atpPage: 11 },
      { concept: "Week 3", text: "Verlede tyd", atpPage: 11 },
      { concept: "Week 4", text: "Verlede tyd", atpPage: 11 },
      { concept: "Week 5", text: "Lidwoorde: ‘`n’ en ‘die’", atpPage: 11 },
      {
        concept: "Week 6",
        text: "Telbare en ontelbare seflstandige naamwoorde\n(Sout, ure, melk, geld, blomme, suiker)\n(Jy kan 'n getal voor telbare selfstandige naamwoorde skryf)",
        atpPage: 11,
      },
      {
        concept: "Week 7",
        text: "Ontelbare seflstandige naamwoorde\nMaat-eenhede Verduidelik dat ons dikwels meeteenhede byvoeg om ontelbare s.nwe in telbare s.nwe te verander. Byvoorbeeld ons kan sê: een glas melk of twee glase melk.",
        atpPage: 11,
      },
      {
        concept: "Week 8",
        text: "Maat - eenhede\nGlas, koppie, bottel, houer, kilogram, stuk, pakkie, teelepel",
        atpPage: 11,
      },
      { concept: "Week 9", text: "Hersiening", atpPage: 11 },
      { concept: "Week 10", text: "Hersiening", atpPage: 11 },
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
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 3\n2021 Jaarlikse Onderrigplan – Kwartaal 3\nAFRIKAANS EERSTE ADDISIONELE TAAL: Graad 3\nKwartaal 3\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n52 dae\n1",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 1,
    text: "Kern konsepte, vaardighede en waardes\nVoorgestelde Tema\nKABV- onderwerp\nLiedjie / rympie",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 2,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 3\nKwartaal 3\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n52 dae\n2",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 2,
    text: "Vraag van die dag\nVoorgestelde Woordeskat Die woordeskat sal afhang van die gekose tema. (Leer 4 woorde per dag)\nSigwoorde",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 3,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 3\nKwartaal 3\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n52 dae\n3",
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
    kind: "Kurrikulum dekking Datum voltooi",
    weeks: "1-10",
    atpPage: 3,
    text: "– Luister na kortverhale, persoonlike vertellings of nie-fiksie-tekste (bv. feitelike vertellings, instruksies, inligtingsverslae) wat uit 'n Grootboek of geïllustreerde plakkaat vertel of gelees word vir genot.\n– Luister na stories en persoonlike vertellings en beantwoord begripsvrae.\n– Voorspel wat volgende in 'n verhaal of persoonlike verhaal gaan gebeur (wat dink jy sal volgende gebeur?)\n– Spreek gevoelens uit oor die storie (Hou jy van die verhaal? Waarom / Waarom nie?)\n– Vertel die verhaal weer\n– Luister na 'n nie-fiksie-teks soos 'n prosedurele teks (instruksies, bv. resep, eksperiment, ens.)\n– Begin begrip ontwikkel en die vermoë om eenvoudige taalstrukture in die konteks te gebruik: verlede tyd; telbare en ontelbare selfstandige naamwoorde, lidwoorde: '`n' en 'die'; voorsetsels: in / aan; demonstratiewe voornaamwoorde: 'Gee my dit asseblief'\n– Gee met die hulp van die onderwyser 'n eenvoudige opsomming van die nie-fiksie-teks",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 4,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 3\nKwartaal 3\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n52 dae\n4",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 4,
    text: "Datum voltooi\nKABV- onderwerp\nen waardes\nKurrikulum dekking",
  },
  {
    term: 3,
    kind: "Kurrikulum dekking",
    weeks: "1-10",
    atpPage: 4,
    text: " Lees hardop uit eie boek in 'n begeleide leesgroep saam met die onderwyser. Die hele groep lees dieselfde storie of nie-fiksie teks met die onderwyser.  Gebruik die leesstrategieë wat in die Huistaal geleer word om sin te maak en self te monitor wanneer jy lees (klanke, konteks leidrade, strukturele analise, sigwoorde).  Lees met toenemende vlotheid en uitdrukking.  Toon 'n begrip van leestekens wanneer jy hardop lees.  Begin om 'n sig woordeskat te bou uit die begeleide, gedeelde en onafhanklike lees.",
  },
  {
    term: 3,
    kind: "Page text",
    weeks: "",
    atpPage: 5,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 3\nKABV – LEES – GEDEELDE LEES\nonderwerp\nDinsdag en Donderdag\nKern Dinsdag 1 Dinsdag 2- Dinsdag 1 Dinsdag 2- Dinsdag 1 Dinsdag 2- Dinsdag 1 Dinsdag 2- Dinsdag 1 Dinsdag 2-\nkonsepte, Voorlees Tweede lees Voorlees Tweede lees Voorlees Tweede lees Voorlees Tweede lees Voorlees Tweede lees\nvaardighede\nen waardes Donderdag 1 Donderdag Donderdag 1 Donderdag Donderdag 1 Donderdag Donderdag 1 Donderdag Donderdag 1 Donderdag 2\nEerste 2 – Nalees – Eerste 2 – Nalees –Eerste Lees 2 – Nalees – Eerste 2 – Nalees – Eerste – Nalees\nLees aktiwiteit Lees aktiwiteit aktiwiteit Lees aktiwiteit Lees aktiwiteit\nKurrikulum\ndekking  Lees `n kort geskrewe teks (`n Grootboek of ander vergrote teks) saam met die onderwyser en gebruik die titel vir voorspelling.\n Beantwoord vrae oor `n storie.\n Beskryf hoe die verhaal hom/haar laat voel het, gaan oor na huistaal indien nodig.\nDatum voltooi\n5",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 6,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 3\nKwartaal 3 Week 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n52 dae\n6",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 6,
    text: "KABV- onderwerp",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 7,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 3\n7",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 7,
    text: "Kurrikulum dekking Datum voltooi",
  },
  {
    term: 3,
    kind: "Kurrikulum dekking Datum voltooi",
    weeks: "1-10",
    atpPage: 7,
    text: "– Onderskei tussen verskillende mondelinge vokaalklanke, byvoorbeeld die e in berge.\n– Herken ten minste vyf tweevokaalkombinasies, byvoorbeeld, loer, dier, deur.\n– Bou en klank woorde met klanke wat die leerders reeds ken.\n– Herken driekonsonantkombinasies aan die begin van ‘n woord, soos: strand, straat, straf, streel.\n– Herken dubbelkonsonantkombinasies, byvoorbeeld: somme, potte, balle.\n– Bou en klank woorde met klanke wat die leerders reeds ken.",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 8,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 3\nKwartaal 3\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n52 dae\n8",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 8,
    text: "KABV- onderwerp",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 9,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 3\n9",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 10,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 3\n10",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 10,
    text: "Datum voltooi\nKurrikulum dekking",
  },
  {
    term: 3,
    kind: "Kurrikulum dekking",
    weeks: "1-10",
    atpPage: 10,
    text: "– Gebruik handskrifvaardighede wat in Huistaal onderrig word\n– Skryf toenemend komplekse lyste met opskrifte, byvoorbeeld, Dinge wat plante nodig het: water, grond, lug, sonlig\n– Skryf 'n paragraaf van 5–6 sinne oor 'n bekende onderwerp\n– Organiseer inligting in 'n grafiek, tabel of staafgrafiek, byvoorbeeld die lewensiklus van 'n plant\n– Skryf met leiding 'n persoonlike weergawe van ervarings, byvoorbeeld: 'Gister het ek 'n masker gemaak. Eers ek… .. Daarna het ek… ..Volgende het ek… .. Uiteindelik het ek ……. ’\n– Gebruik die skryfproses (opstel, skryf, redigering en publisering)\n– Gebruik leestekens wat reeds in Huistaal onderrig is (stopteken, kommas, vraagtekens, uitroeptekens en kommapunt)\n– Spel algemene woorde korrek en poog om onbekende woorde te spel deur klanke kennis te gebruik\n– Gebruik die verlede tyd met toenemende akkuraatheid\n– Bou eie woordbank en persoonlike woordeboek\n– Gebruik kinders se woordeboeke (eentalig en tweetalig)\n– Verstaan en gebruik die verlede tyd.\n– Telbare en ontelbare selfstandige naamwoorde (hersiening)\n– Verstaan en gebruik die lidwoorde ‘`n’ en ‘die’ korrek.\n– Hersien sommige van die grammatika wat informeel in Graad R tot 2 gedek is",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 11,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 3\nKwartaal 3\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n52 dae\n11",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 11,
    text: "NAKV ONDERWERP\nKurrikulum dekking",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 12,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 3\n12",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 12,
    text: "Datum voltooi\nUitbreidings aktiwiteite\nVereiste Voorkennis\nHulpbronne (behalwe handboek) om leer te verbeter\nAssessering vir leer (Informele Assessering)\nSGA Assessering van leer (Formele Assessering)",
  },
  {
    term: 3,
    kind: "Uitbreidings aktiwiteite",
    weeks: "1",
    atpPage: 12,
    text: "Teken 'n prentjie waar jy jou vriend help.",
  },
  {
    term: 3,
    kind: "Uitbreidings aktiwiteite",
    weeks: "9",
    atpPage: 12,
    text: "Teken en skryf oor ’n interessante identiteit.",
  },
  {
    term: 3,
    kind: "Vereiste Voorkennis",
    weeks: "1-10",
    atpPage: 12,
    text: "Kennis van die tema kan 'n positiewe kenmerk wees.\nGebruik vrae om voorafkennis te bepaal.",
  },
  {
    term: 3,
    kind: "Hulpbronne (behalwe handboek) om leer te verbeter",
    weeks: "1-10",
    atpPage: 12,
    text: "Grootboeke, Flitskaarte, Prente, Plakkate, storieboeke\nWerksvelle vir leerders om te gebruik terwyl 'n groep besig is met groepbegeleide lees\nWerklikhede/ Realia",
  },
  {
    term: 3,
    kind: "Assessering vir leer (Informele Assessering)",
    weeks: "1-10",
    atpPage: 12,
    text: "– Die aktiwiteite moet waargeneem en geassesseer word tydens daaglikse lesaktiwiteite in Tale.\n– Elke vaardigheid is nie bedoel om 'n assesseringsaktiwiteit te wees nie, maar moet eerder verseker dat leerders geleenthede gebied word om hierdie vaardighede mondeling en prakties te demonstreer.\n– Dit moet informeel en deurlopend gedoen word.",
  },
  {
    term: 3,
    kind: "SGA Assessering van leer (Formele Assessering)",
    weeks: "1-10",
    atpPage: 12,
    text: "– Die aktiwiteite moet waargeneem en geassesseer word tydens daaglikse lesaktiwiteite in Tale.\n– Elke vaardigheid is nie bedoel om 'n assesseringsaktiwiteit te wees nie, maar moet eerder verseker dat leerders geleenthede gebied word om hierdie vaardighede oraal en prakties te demonstreer.\n– Rubrieke, kontrolelyste en skryfaktiwiteite kan gebruik word.\n– Assessering kan slegs plaasvind as die konsepte geleer is en leerders genoeg tyd gehad het om te oefen.",
  },
  {
    term: 3,
    kind: "Page text",
    weeks: "",
    atpPage: 13,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 3\nASSESSERING: KWARTAAL 3\nPROGRAM VAN ASSESSERING:\nEAT: GRAAD 3\nKWARTAAL 3\nKomponent Watter vaardighede sal geassesseer word Vorm van Assesserings Puntetoekenning Datum wat Datum\nassessering instrument (Voorstel) voltooi voltooi\nmoet word\nLuister en  Lewer ‘n kort, mondelinge vertelling van `n persoonlike Waarneming en Rubriek 5 Teen week\nPraat ervaring mondeling Kontrolelys nvt 9\n Verstaan mondelinge woordeskat\n Luister na ‘n storie en beantwoord vrae mondeling.\nOnderwyser notas: Hierdie Luister en Praat vaardighede sal gedurende mondelinge aktiwiteite waargeneem en geassesseer word. Elke vaardigheid is nie bedoel om 'n\nassesseringsaktiwiteit te wees nie, eerder om te verseker dat jou leerders geleenthede kry om hierdie vaardighede mondeling in daaglikse lesse te demonstreer. Teen week 9 moet jy\ndie kontrolelys kan voltooi en elke leerder volgens die rubriek kan assesseer. Op SASAMS gee ons 1 punt vir luister en praat\nKlanke  Herken driekonsonantkombinasies aan die begin van ‘n woord, Waarneming Kontrolelys nvt Teen week\nMondeling byvoorbeeld: strand, straat, straf, streel. & Mondeling 9\n Herken dubbelkonsonantkombinasies, byvoorbeeld: motte,\nkanne, balle\nKlanke  Spelling: Lys van 15 woorde en 1-2 diktee sinne Klaswerkboek 15 Teen week 9\nSkriftelik\nOnderwyser notas: Klanke se skryfaktiwiteit moenie langer as 15 minute wees nie en moet in klein groepe gedoen word sodat die aktiwiteite met al die leerders bespreek kan word.\nOp SASAMS gee ons 1 punt vir Klanke. (spelling)\nLees Groepsbegeleide Lees Sessies Waarneming & Klaswerkboek 5 Teen week\nMondeling  Hoë frekwensie woorde – assesseer elke leerder individueel. Mondeling 9\nGebruik 60 tot 70 woorde (Grootboek, Klasleesboek) 1 punt vir\n’n korrekte antwoord.\n13",
  },
  {
    term: 3,
    kind: "Page text",
    weeks: "",
    atpPage: 14,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 3\nLees Groepbegeleide lees sessies: Waarneming & Klaswerkboek 5 Teen week\nMondeling  Assesseer elke leerder op mondelinge lees. Kies ’n teks. Mondeling 9\n(DBO werkboek, klas leesboek) Leesstuk moet ten minste\n60 – 70 woorde hê. Vra vrae oor die teks. 1 Punt vir ’n\nkorrekte antwoord.\nOnderwysersnotas: Gedurende u Groepbegeleide Lees sessies in week 7 tot 9 assesseer elke leerder op ten minste 70 – 80 hoë frekwensie woorde en mondelinge lees van 50\n– 70 woorde (woordherkenning, vlotheid begripstoets bv. 2 – 3 mondelinge vrae). Die kontrolelys moet gebruik word vir rekordering en vir punte n.a.v. die rubriek vir mondelinge\nlees aktiwiteite. Op SASAMS gee ons 2 punte vir Lees (mondelinge lees).\n14",
  },
  {
    term: 3,
    kind: "Page text",
    weeks: "",
    atpPage: 15,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 3\nSkryf  Skryf ’n persoonlike storie van 5-6 sinne. Maak gebruik van hoofletters Skriftelik Rubriek / Kontrolelys / 5 Teen week\nen punte. Klaswerkboek nvt 8\n Skryf sinne in die verlede tyd met sekere akkuraatheid.\nOnderwysersnota: Teen week 8 moet leerders formeel geassesseer word op 1 skriftelike aktiwiteit wat in die klaswerkboek moet reflekteer. Die kontrolelys moet gebruik word vir\nrekordering en om punte te gee n.a.v. die rubriek. Vir SASAMS word 1 punt gerekordeer vir Skryf.\nTOTALE TELLING: Punte sal op SASAMS ingelees word. Die punte sal verwerk word om vlak 1-7 op rapport aan te dui.\n15",
  },
  {
    term: 3,
    kind: "Page text",
    weeks: "",
    atpPage: 16,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 3\nASSESSERING VIR LEER: KONTROLELYS\nEAT Graad 3 Kwartaal 3 Kontrolelys\nLuister en Klanke Skryf Kommentaar\npraat\nt\na\nk n\ns e a\ne k v\nd n\nrdae\norlt\no k a\no e\nwoim\nw r\ne d n\nt g `\ngnnnt\nnaiee\nli e l -\nebem\nd e\ndeee\nnnnwn\n√/Xeow\noatn\nmemrti\nri g n s\ne i\nnoadad\natrny\nvsvlot\na e d\npnsasdi\ni ` tkne\nr e e\ngaooolh\nntvkrt\nesea\nbrnnva\nepeer\nn t ri f u\nskky\noigrrrk\noueeekk\nTLbHHSa\nDatum\nName van Leerders\n1\n2\n3\n4\n5\n6\n7\n8\n9\n10\n11\n12\n13\n14\n15\n16",
  },
  {
    term: 3,
    kind: "Page text",
    weeks: "",
    atpPage: 17,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 3\nASSESSERING VIR LEER: PUNTELYS\nEAT GRAAD 3: KWARTAAL 3 Punte soos in Rubrieke\nLees\nLuister & Praat Klanke Skryf Kommentaar\nMondeling\nt\ne e\nd m 6\nr r t\nseoko\ni o\nndut\nerwt 5\nentesn\ng ` r e 0 s n a\niule\ne 7 a v\nd n e - e v\nuabnk 0 l k\noveel 6 e a\nvgenia\ng e ` r\nnfrom\nndest\neiores\neoee .\nmgsit\noKee\nnmnskkt\n' iweiin\no r : l u\ne a 5 s s 0 n u\ne s s 8 r p\np v 1 e o b\nGrAe - o\noefl 0 e n\no : - 7 rsge\n: e e r\ng e : eeloe\ngkssdegenrs\nniyntopur\ninltlrensee\nlineenoiese\neliulnendt\neoodsoeiak ` t\ndtddre\ndolr 2 widmrefel\nnnsovnvtyf\nreiorno\noopo – gdonoaen\neiriko\nMmSWSnMewSi\np 1 itvdsh\nDatum\nPunte 5 15 5 5 5\nLeerders se\nname\n1\n2\n3\n4\n5\n6\n7\n8\n9\n10\n17",
  },
  {
    term: 3,
    kind: "Page text",
    weeks: "",
    atpPage: 18,
    text: "EERSTE ADDISIONELE TAAL GRAAD 3 KWARTAAL 3\n18",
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
