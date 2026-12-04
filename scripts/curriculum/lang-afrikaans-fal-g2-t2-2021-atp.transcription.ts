/**
 * Word-for-word transcription of the 2021 Revised Annual Teaching Plan: Afrikaans First Additional Language: Grade 2, Term 2
 * (Afrikaans Eerste Addisionele Taal), from docs/sources/2021_ATP_Afrikaans_FAL_Grade_2_Term_2.pdf.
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
    "2021 Revised Annual Teaching Plan: Afrikaans First Additional Language: Grade 2, Term 2",
  documentVersion: "2021 revised ATP",
  documentYear: 2021,
  documentFile: "docs/sources/2021_ATP_Afrikaans_FAL_Grade_2_Term_2.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsFP.aspx",
  subject: "Afrikaans Eerste Addisionele Taal",
  subjectCode: "AFRFAL",
  grade: 2,
};

const HOURS = "Not given per topic (see the topic note)";

export const TOPICS: TopicRow[] = [
  {
    code: "AFRFAL-G2-T2-01",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Tema",
    atpPages: "2",
    objectives: [
      { concept: "Weeks 1-6", text: "Help my maats Stel doelwitte Ons het emosies", atpPage: 2 },
      { concept: "Weeks 7-8", text: "Ons maak foute", atpPage: 2 },
      { concept: "Weeks 9-10", text: "Wees veilig en verantwoordelik", atpPage: 2 },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G2-T2-02",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LUISTER EN PRAAT",
    atpPages: "2-4",
    note: "Maandae, Woensdae en Vrydae\n– Begin met ‘n groetvorm\n– Oop vraag (Vraag sonder ‘n verkeerde antwoord)\n– Liedjie/rympie\n– Woordeskat en sigwoorde",
    objectives: [
      {
        concept: "Week 1",
        text: "Groet\nSing n liedjie met aksies bv Vader Jakob.\nBasislynasses se ring",
        atpPage: 2,
      },
      {
        concept: "Week 2",
        text: "Groet\nSing n liedjie met aksies bv Vader Jakob, Vader Jakob, slaap jy nog? Slaap jy nog? Hoor hoe lui die kerkklok, hoor hoe lui die kerkklok, ding dong del,ding dong del.",
        atpPage: 2,
      },
      {
        concept: "Week 3",
        text: "Groet\nSing n liedjie met aksies bv Dis julle wat die wind.\n.",
        atpPage: 2,
      },
      {
        concept: "Week 4",
        text: "Groet\nSing n liedjie met aksies bv. Dis julle wat die wind, dis julle wat die wind. Dis julle wat die wind laat waai. Dis n bo baadjie, dis n onder baadejie dis n onderstebo baadjie.",
        atpPage: 2,
      },
      {
        concept: "Week 5",
        text: "Groet\nSing n liedjie met aksies bv Oom Jan sny koring op die land.",
        atpPage: 2,
      },
      {
        concept: "Week 6",
        text: "Groet\nSing n liedjie met aksies bv Oom Jan sny koring op die land, dis groen en lyk soos goud. Hy sny dit oor n oor.\nW e e k 5",
        atpPage: 2,
      },
      {
        concept: "Week 7",
        text: "Groet\nSing n liedjie met aksies bv Kop en skouers.",
        atpPage: 2,
      },
      {
        concept: "Week 8",
        text: "Groet\nSing n liedjie met aksies bv Kop en skouers, kniee en tone, kniee en tone, kniee en tone. Kop en skouers, kniee en tone almal klap tesame.",
        atpPage: 2,
      },
      {
        concept: "Week 9",
        text: "Groet\nSing n liedjie met aksies bv\nKom kyk na al my maters.",
        atpPage: 2,
      },
      {
        concept: "Week 10",
        text: "Groet\nSing n liedjies met aksies bv Kom kyk na al my maters op die beoereplaas. Jul moet tog nie skrik nie, as hul n bietjie raas. More liewe koeitjie, moe-moe-moe. More liewe skapie me-me-me. More liewe hoender kekeleke. More liewe varkie oi-oi-oi.",
        atpPage: 2,
      },
      {
        concept: "Week 1 (Vraag van die dag)",
        text: "Vra na vraag oor die tema en die woordeskat van die week, bv. Hoe kan jy jou maats help?",
        atpPage: 3,
      },
      {
        concept: "Week 2 (Vraag van die dag)",
        text: "Vra n vraag oor die tema en die woordeskat van die week, bv.\nWat kan jy doen as jou maat huil?.",
        atpPage: 3,
      },
      {
        concept: "Week 3 (Vraag van die dag)",
        text: "Vra n vraag oor die tema en die woordeskat van die week, bv.\nHoe kan jy geld spaar?",
        atpPage: 3,
      },
      {
        concept: "Week 4 (Vraag van die dag)",
        text: "Vra n vraag oor die tema en die woordeskat van die week, bv.Was die kompetisie maklik of moeilik?",
        atpPage: 3,
      },
      {
        concept: "Week 5 (Vraag van die dag)",
        text: "Vra n vraag oor die tema en die woordeskat van die week, bv.\nWas jy ongelukkig om vroeg op te staan/",
        atpPage: 3,
      },
      {
        concept: "Week 6 (Vraag van die dag)",
        text: "Vra n vraag oor die tema en die woordeskat van die week, bv. Gaap jy as jy opstaan?",
        atpPage: 3,
      },
      {
        concept: "Week 7 (Vraag van die dag)",
        text: "Vra n vraag oor die tema en die woordeskat van die week, bv. Is jy kalm as jy n fout maak?",
        atpPage: 3,
      },
      {
        concept: "Week 8 (Vraag van die dag)",
        text: "Vra n vraag oor die tema en die woordeskat van die week, bv. Word jy kwaad as jy iets vergeet?",
        atpPage: 3,
      },
      {
        concept: "Week 9 (Vraag van die dag)",
        text: "Vra n vraag oor die tema en die woordeskat van die week, bv. Is jy bang as dit donker is?",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Vraag van die dag)",
        text: "Vra n vraag oor die tema en die woordeskat van die week, bv. Is jou klere skoon?",
        atpPage: 3,
      },
      {
        concept: "Week 1 (Voorgestel de Woordesk at)",
        text: "maats, vriendelik, help, pret, buite, binne, speelgoed, speletjie",
        atpPage: 3,
      },
      {
        concept: "Week 2 (Voorgestel de Woordesk at)",
        text: "lag,geheim, deel, drukkie gee, hande vashou, verstaan, luister, gaaf, gemeen, boelie",
        atpPage: 3,
      },
      {
        concept: "Week 3 (Voorgestel de Woordesk at)",
        text: "doel, toekoms, uitstekend, verbeter, vinniger, skoner, beter, spaar, geld, koop, verdien",
        atpPage: 3,
      },
      {
        concept: "Week 4 (Voorgestel de Woordesk at)",
        text: "maklik, moeilik, behaal, kompetisie, plan, werk,oefen, probeer, trots, dankbaar,slim, hardwerkend, sukses, druip, probeer, opgee",
        atpPage: 3,
      },
      {
        concept: "Week 5 (Voorgestel de Woordesk at)",
        text: "vroeg, laat, ongelukkig, moeg, honger, dors, bang, teleurgestel",
        atpPage: 3,
      },
      {
        concept: "Week 6 (Voorgestel de Woordesk at)",
        text: "frons, kies, leer, druip, boetie, sussie, ma, pa, wag, gaap stil, opstaan",
        atpPage: 3,
      },
      {
        concept: "Week 7 (Voorgestel de Woordesk at)",
        text: "ongeluk,fout, verskoning, ekskuus, kalm, versigtig,onver-skillig,, val",
        atpPage: 3,
      },
      {
        concept: "Week 8 (Voorgestel de Woordesk at)",
        text: "vergeet, seerkry, geheim, weg, verstaan, kwaad, pad, grond, vorentoe",
        atpPage: 3,
      },
      {
        concept: "Week 9 (Voorgestel de Woordesk at)",
        text: "verdwaal, donker, woud, verantwoordelik, veiligheidsgordel, veilig, onveilig, dra, seun, dogter, bang, vinnig",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Voorgestel de Woordesk at)",
        text: "jaag, klim, skeur, vuil, omgee, dier skoon, kosgee, kos, avontuur, elkeen",
        atpPage: 3,
      },
      { concept: "Week 1 (Sig woorde)", text: "wiel, hoe, huis, pad, wag", atpPage: 3 },
      { concept: "Week 2 (Sig woorde)", text: "ons, met, kom, boom", atpPage: 3 },
      { concept: "Week 3 (Sig woorde)", text: "asseblief, halwe, tuin, fiets, idee", atpPage: 3 },
      { concept: "Week 4 (Sig woorde)", text: "saam, kos, genoeg, kat, geraas", atpPage: 3 },
      { concept: "Week 5 (Sig woorde)", text: "mier, gelukkig, nefie, niggie, was", atpPage: 3 },
      { concept: "Week 6 (Sig woorde)", text: "mooi, blomme, aandete, luister", atpPage: 3 },
      { concept: "Week 7 (Sig woorde)", text: "vriende, dosyn, nie, gou kom", atpPage: 3 },
      { concept: "Week 8 (Sig woorde)", text: "geluister, probeer, grap, gelag", atpPage: 3 },
      { concept: "Week 9 (Sig woorde)", text: "pakkie,plaas, jaag, kort", atpPage: 3 },
      { concept: "Week 10 (Sig woorde)", text: "huis, ekskuus, baie, moeg.", atpPage: 3 },
      {
        concept: "Weeks 1-10 (Kurrikulu m dekking)",
        text: "– Ontwikkel ‘n mondelinge (luister en praat) woordeskat deur van onderwerpe en temas gebruik te maak.\n– Volg ‘n kort reeks instruksies en gee eenvoudige instruksies,\n– Verstaan en reageer op eenvoudige vrae\n– Maak eenvoudige versoeke en bewerings\n– Identifiseer ‘n voorwerp deur ‘n eenvoudige, mondelinge beskrywing.\n– Praat oor ‘n voorwerp in ‘n prent en reageer op die onderwyser se instruksies,",
        atpPage: 4,
      },
      {
        concept: "Weeks 1-10 (EERSTE ADDISI)",
        text: "5 ONELE TAAL GRAAD 2 KWARTAAL 2",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G2-T2-03",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LEES – GEDEELDE LEES",
    atpPages: "5-6",
    note: "Dinsdae en Donderdae",
    objectives: [
      {
        concept: "Weeks 1-4",
        text: "Dinsdag 1 Pre- Dinsdag 2 Dinsdag 1 Dinsdag 2 Dinsdag 1 Pre lees Lees Tweede Pre-lees Tweede\nLees lees\nDonderdag Donderdag Donderdag Donderdag Donderdag\nEerste Lees Post lees Eerste lees Post lees Eerste lees aktiwiteit aktiwiteit",
        atpPage: 6,
      },
      {
        concept: "Weeks 5-6",
        text: "Dinsdag 2 Tweede lees\nDonderdag 2 Post lees aktiwiteit",
        atpPage: 6,
      },
      { concept: "Week 7", text: "Dinsdag 1 Pre Lees\nDonderdag – Eerste Lees", atpPage: 6 },
      {
        concept: "Week 8",
        text: "Dinsdag 2 Tweede Lees Donderdag 2\nPost lees aktiwiteit",
        atpPage: 6,
      },
      { concept: "Week 9", text: "Dinsdaag 1 Pre lees\nDonderdag: Eerste Lees", atpPage: 6 },
      {
        concept: "Week 10",
        text: "Dinsdag 2 Tweede Lees\nDonderdag 2 Post lees aktiwiteit",
        atpPage: 6,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G2-T2-04",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "KLANKE",
    atpPages: "6",
    note: "Maandae, Woensdae, Vrydae",
    objectives: [
      {
        concept: "Week 1",
        text: "Hersien klanke wat in kwartaal 1 gedoen is.bv,\nKyk na a en e klanke\nPad, pan, bad, gat, kat, bed, pen ken, wen",
        atpPage: 6,
      },
      {
        concept: "Week 2",
        text: "Hersien klanke wat in kwartaal 1 gedoen is. Bv,\nKyk na i en o Klanke\nSit, wit, klink, in,blink, pot, vrot, os, kos",
        atpPage: 6,
      },
      {
        concept: "Week 3",
        text: "Byvoorbeeld y klank\nLys, wys, kys, ys,pyn\nMaandag:\nStel nuwe klank en woorde bekend.\nWoensdag:\nBou en breek woorde op.\nVrydag:\nNa woordbou laat die leerders die woorde in hulle boeke skryf.",
        atpPage: 6,
      },
      {
        concept: "Week 4",
        text: "Byvoorbeeld aa klank kaas, haas, paal, gaaf, aas\nMaandag:\nStel nuwe klank en woorde bekend.\nWoensdag: Bou en breek woorde op.\nVrydag:\nNa woordbou laat die leerders die woorde in hulle boeke skryf.",
        atpPage: 6,
      },
      {
        concept: "Week 5",
        text: "Maandag;\nStel die klank en woorde bekend\nWoensdag:\nBou en breek woorde op Vrydag: Leerders skryf die woorde in hul klaswerkboeke\nByvoorbeeld ee klank eet, keel, weet, hees, leer.",
        atpPage: 6,
      },
      {
        concept: "Week 6",
        text: "Maandag:\nStel die klank en woorde bekend\nWoensdag:\nBou en breek woorde op Vrydag: Leerders skryf die woorde in hul Klaswerkboeke\nByvoorbeeld oo klank boot, koop, loop, rook, oom",
        atpPage: 6,
      },
      {
        concept: "Week 7",
        text: "Maandag:\nStel die klank en woorde bekend\nWoensdag:\nBou en breek woorde op Vrydag: Leerders skryf die woorde in hul Klaswerkboeke\nByvoorbeeld uu klank huur, muur, suur, vuur, uur",
        atpPage: 6,
      },
      {
        concept: "Week 8",
        text: "Maandag:\nStel die klank en woorde bekend\nWoensdag:\nBou en breek woorde op Vrydag: Leerders skryf die woorde in hul Klaswerkboeke\nByvoorbeeld ie Klank fiets, mier, tier, hier, vier",
        atpPage: 6,
      },
      {
        concept: "Week 9",
        text: "Maandag:\nDoen hersiening met die klanke wat aangeleer is deur gebruik te maak van woordkaarte en prente..\nWoensdag:\nBou en breek woorde op Vrydag: Woordbou en sinskonstruksie",
        atpPage: 6,
      },
      {
        concept: "Week 10",
        text: "Maandag:\nDoen hersiening met die klanke wat aangeleer is deur gebruik te maak van woordkaarte en prente.\nWoensdag:\nBou en breek woorde op Vrydag: Woordbouen sinskonstruksie",
        atpPage: 6,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G2-T2-05",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "SKRYF",
    atpPages: "7",
    note: "Dinsdae en Donderdaee",
    objectives: [
      {
        concept: "Week 1",
        text: "My vriend is …..\nHy/sy is …\nOns hou van ….\nLeerders skryf oor hulle beste vriend.",
        atpPage: 7,
      },
      {
        concept: "Week 2",
        text: "Ek help my vriend….\nEk voel …..\nMy vriend voel ……\nLeerders skryf hoe hulle n vriend gehelp het en hoe hulle daaroor voel.",
        atpPage: 7,
      },
      {
        concept: "Week 3",
        text: "Ek stel vir my n doel. My doel is om …… te verbeter. Ek stel hierdie doel omdat …….\nEk sal hierdie doel behaal teen……\nLeerders skryf oor wat hulle wil verbeter by die skool byvoorbeeld, skryf, lees ens.",
        atpPage: 7,
      },
      {
        concept: "Week 4",
        text: "My doel is:\n1.\n2.\nLeerders skryf oor n doel wat hulle binne en buite die skool het.",
        atpPage: 7,
      },
      {
        concept: "Week 5",
        text: "Ek voel gelukkig wanneer……….\n.\n1.\n2..\nLeerders maak n lys oor wat hulle gelukkig maak.\nEk voel ongelukkig wanneer …..\n1.\n2.\nLeerdeers maak n lys oor die wat hulle ongelukkig maak,",
        atpPage: 7,
      },
      {
        concept: "Week 6",
        text: "Ek het gemengde gevoelens wanneer …...\nEk voel ….\nEk voel ook ….\nLeerders skryf oor n tyd wanneer hulle gelukkig of ongelukkig was",
        atpPage: 7,
      },
      {
        concept: "Week 7",
        text: "Eenkeer het ek … Toe …………\nLeerders skryf oor n tyd toe hulle n fout gemaak het.",
        atpPage: 7,
      },
      {
        concept: "Week 8",
        text: "Wanneer ek n fout gemaak het moet ek ………\nVolgende keer sal ek ………\nLeerders skryf oor wat hulle sal doen as hulle n fout gemaak het.",
        atpPage: 7,
      },
      {
        concept: "Week 9",
        text: "Ek voel veilig wanneer…….\n1.\n2.\nEk voel onveilig wanneer…….\n1.\n2.",
        atpPage: 7,
      },
      {
        concept: "Week 10",
        text: "Ek is verantwoordelik wanneer ek …………….\nEk voel …..\nLeerders skryf dat hulle omgee vir ander of hoe om hulle self veilig te hou.",
        atpPage: 7,
      },
    ],
    priorKnowledge: [],
  },
];

export const WEEKLY_NOTES: WeeklyNote[] = [
  {
    term: 2,
    kind: "Page text",
    weeks: "",
    atpPage: 1,
    text: "EERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 2\nEERSTE ADDISIONELE TAAL GRAAD 2\nHersiende Nasionale Onderrigplan\nRIGLYNE OOR HOE OM DIE AANGEPASTE KURRIKULUM VIR TALE IN GRONDSLAGFASE TE GEBRUIK:\nNeem asseblief kennis van die volgende:\n1. Die KABV-dokument vir kwartaal 1-4 (2020) is in een dokument .\n2. Die kurrikulum is aangepas om die kernkonsepte en -vaardighede aan te spreek.\n3. Die eerste paar weke moet gebruik word om klanke / konsepte te onderrig wat nie in die vorige jaar aangespreek is nie. Dit kan van toepassing wees op termyn 4 klanke wat nie geleer is nie. 6. Leerders sal op verskillende\nvlakke wees. Alle skole sal nie dieselfde wees nie. As 'n skool dit nie nodig vind nie, moet hulle KABV volg vanaf kwartaal 1-inhoud. 7. Die onderwerpe / temas en woordeskat vir EAT/FAL is slegs voorstelle en nie verpligtend\nnie. Onderwysers moet temas gebruik wat op die skoolkonteks van toepassing is. Kies jou woordeskat volgens jou tema. 9. Wanneer groepwerk gedoen word, moet sosiale distansiëring nagekom word.\nRiglyne vir assessering: Grondlyn/Basislyn-assessering:\nMoet gedurende die eerste 10 dae van terugkeer skool toe gedoen word.\nGrondlyn/Basislyn-aktiwiteite moet nie 'n alleenstaande aktiwiteit wees nie, maar geintegreer word met die onderrig- en leerproses.\nMoet informeel en meestal deur waarneming gedoen word.\nDie assesseringsaktiwiteite sal op vorige graadinhoud fokus.\nDie doel van die aktiwiteite sal wees om die vlak van die leerders te bepaal om die onderrig- en leerproses vir die pad vorentoe te lei.\nSkoolgebaseerde Assessering:\nAssessering vind deurlopend in die Grondslagfase plaas.\n'n Groter fokus moet op formatiewe assessering wees.\nWord gelei deur die SBA-riglyne. (Rubrieke en kontrolelyste word in hierdie gids gevind.)\nRubrieke is slegs voorstelle.\nAssessering kan slegs plaasvind op inhoud wat onderrig word. Assesseringsitems moet dienooreenkomstig aangepas word.\n1",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "",
    atpPage: 2,
    text: "2021 Onderrigplan – Kwartaal 2: AFRIKAANS EERSTE ADDISIONELE\nEERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 1\nTAAL : Graad 2\nKwartaa Week 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\nl 2\n51dae\n2\nEERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 2\nKwartaal 2",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 2,
    text: "Kern Konsepte, Vaardigh ed e en Waardes:\nTema\nKABV Komponent",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "",
    atpPage: 3,
    text: "EERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 1\nKwartaa Week 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\nl 2 51\ndae",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 3,
    text: "Vraag van die dag\nVoorgestel de Woordesk at Die woordes kat sal afhang van die gekose tema. (Leer 4 woorde per dag vanaf week 3)\nSig woorde",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "",
    atpPage: 4,
    text: "4\nEERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 2\nKwartaa Week 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\nl 1 2 51\ndae\nKABV LEES – GROEPBEGELEIDE LEES\nKomponent\nMaandae, Dinsdae, Woensdae, Donderdae, Vrydae",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 4,
    text: "Kurrikulu m dekking",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 4,
    text: "Datum voltooi\nKwartaal 2 51 dae\nEERSTE ADDISI",
  },
  {
    term: 2,
    kind: "Datum voltooi",
    weeks: "1-10",
    atpPage: 4,
    text: "– Luister na ‘n eenvoudige oorvertelling\n– Memoriseer en dra eenvoudige gediggies, aksierympies en liedjies voor\n– Speel taalspeletjies.",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "2",
    atpPage: 4,
    text: "Week 1",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "3",
    atpPage: 4,
    text: "Week 2",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "4",
    atpPage: 4,
    text: "Week 3",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "5",
    atpPage: 4,
    text: "Week 4",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "7",
    atpPage: 4,
    text: "Week 6",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "8",
    atpPage: 4,
    text: "Week 7",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "9",
    atpPage: 4,
    text: "Week 8",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "10",
    atpPage: 4,
    text: "Week 9",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "",
    atpPage: 5,
    text: "Kern Basislyn Hersien jou leesgroepe indien nodig.\nKonsepte, Assessering Verdeel jouk las in 5 groepe.\nVaardighe *Monde- Gee vir die res van die klas n aktiwiteit terwyl jy besig is met die groep van die dag. (werkkaart of DBE boek)\nde en linge Kies die leesstuk na aanleiding van die vermoe vandie leerders.\nWaardes: leesvlot-\nHersien sigwoorde wat in die teks sal verskyn.\nheid om\nLeer vir die leerders woordvaardighede aand.\nleesgroepe\nte bepaal.\nKurrikulum ∙ Lees hardop tydens groepbegeleide lees uit hul eie boek saam met die onderwyser. Tydens groepbegeleide lees, lees al die leerders dieselfde fiksie- of niefiksie-teks saam met die onderwyser. ∙ Maak gebruik van\ndekking dieselfde leestegnieke wat in Huistaal aangeleer is, om sin te maak sodat leerders hulself moniteer wanneer daar gelees word (klanke, kontekstuele leidrade, struktuuranalise, sigwoorde). ∙ Lees met toenemende\nvlotheid en uitdrukking.\n∙ Toon begrip vir leestekens tydens hardoplees.\n∙ Bou ‘n sigwoordeskat op tydens groepbegeleide, gedeelde en selfstandige lees.\nDatum voltooi\n6\nEERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 2\nKwartaal 2 Week 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n51 dae",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 5,
    text: "KABV Komponent",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 6,
    text: "Kern Konsepte, Vaardighe de en Waardes:\nKurrikulum dekking Datum voltooi\nKABV Komponent\nKern Konsepte, Vaardighe de en Waardes:\nKurrikulum dekking Datum voltooi",
  },
  {
    term: 2,
    kind: "Kurrikulum dekking Datum voltooi",
    weeks: "1-10",
    atpPage: 6,
    text: "– Luister vir genot na kort stories en neem op gepaste tye aan refreine deel; gee terugvoering oor niefiksie-tekste wat uit Grootboeke of geïllustreerde plakkate vertel word. ∙\nVerstaan en reageer op instruksies. Maak gebruik van stories en tekste wat voorgelees word.\n– Beantwoord eenvoudige ja- / nee-vrae oor ’n storie.\n– Die onderwyser stel vrae en leerders identifiseer die voorwerpe in prente.\n– Dramatiseer dele van die storie deur van die teks gebruik te maak.\n– Onderskei tussen verskillende klanke, byvoorbeeld e en a wat dikwels verwar word.\n– Identifiseer letter-klank-verhoudings.\n– Bou en breek woorde op wat uit bekende klanke bestaan, byvoorbeeld: kat, k-at, k-a-t, pen, p-en, p-e-n.",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "",
    atpPage: 7,
    text: "7\nEERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 1\nKwartaal 2 Week 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n51 dae",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 7,
    text: "Kern Konsepte, Vaardighe de en Waardes:\nNAKV Tema",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "",
    atpPage: 8,
    text: "8\nEERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 2\nKwartaal 2 Week 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n51 dae\n9",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 8,
    text: "Kurrikulum dekking",
  },
  {
    term: 2,
    kind: "Kurrikulum dekking",
    weeks: "1-10",
    atpPage: 8,
    text: "– Maak gebruik van handskrifvaardighede wat in Huistaal aangeleer is.\n– Maak lyste met opskrifte.\n– Kies en kopieër ‘n byskrif wat by die prent sal pas.\n– Voltooi sinne deur ontbrekende woorde in te vul.\nSkryf sinne deur gebruik te maak van aangeleerde klanke en sigwoorde.\nGebruik punktuasie wat aangeleer is in Huistaal (hoofletters en punte)\nBou eie woordeskat en persoonlike woordeboek.",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 8,
    text: "Datum voltooi\nVereiste voorkennis\nHulpbronne (behalwe handboek) vir leer\nAssesseri ng vir leer (Informele Assessering)\nSBA Assesseri ng van leer (Formele Assessering)",
  },
  {
    term: 2,
    kind: "Datum voltooi",
    weeks: "1-10",
    atpPage: 8,
    text: "–",
  },
  {
    term: 2,
    kind: "Vereiste voorkennis",
    weeks: "1-10",
    atpPage: 8,
    text: "Kennis van werk wat gedoen is in graad 1.\nKennis oor die tema kan van hulp wees.\nStel vrae om leerders se kennis van die tema te bepaal.",
  },
  {
    term: 2,
    kind: "Hulpbronne (behalwe handboek) vir leer",
    weeks: "7-10",
    atpPage: 8,
    text: "Grootboeke\nFlitskaarte\nPrente\nPlakkate\nLeesboeke\nWerkkarte vir leerders wanneer ‘n goep besig is met Groepbegeleide lees. Werklike voorwerpe wat op die temas van toepassing is.",
  },
  {
    term: 2,
    kind: "Assesseri ng vir leer (Informele Assessering)",
    weeks: "1-10",
    atpPage: 8,
    text: "– Die aktiwiteite moet waargeneem en geassesseer word tydens daaglikse lesaktiwiteite in Tale.\n– Elke vaardigheid is nie bedoel om 'n assesseringsaktiwiteit te wees nie, maar moet eerder verseker dat leerders geleenthede kry om hierdie vaardighede mondeling en prakties te demonstreer. ∙ Dit moet informeel en deurlopend gedoen word.",
  },
  {
    term: 2,
    kind: "SBA Assesseri ng van leer (Formele Assessering)",
    weeks: "1-10",
    atpPage: 8,
    text: "– Die aktiwiteite moet waargeneem en geassesseer word tydens daaglikse lesaktiwiteite in Tale.\n– Elke vaardigheid is nie bedoel om 'n assesseringsaktiwiteit te wees nie, maar moet eerder verseker dat leerders geleenthede kry om hierdie vaardighede mondeling en prakties te demonstreer. ∙\nRubrieke, kontrolelyste en skryfaktiwiteite kan gebruik word.\n– Assessering kan slegs plaasvind indien die konsepte onderrig is en leerders genoeg tyd gehad het om te oefen.",
  },
  {
    term: 2,
    kind: "Page text",
    weeks: "",
    atpPage: 9,
    text: "EERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 1\nASSESSERING: GRAAD 2\nBASISLYN ASSESSERING 2021\nAanvanklike assessering wat gebruik word om uit te vind wat leerders reeds weet om te bepaal waarop klem gelê moet word die res van die kwartaal.\nEERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 2\nVAARDIGHEID LUISTER EN PRAAT KLANKE LEES SKRYF KOMMENTAAR (Indien nodig)\nIMPLEMENE 1-3 1-3 1-3 1-3 1-3 1-4 1-4 1-4 1-6 1-6 1-6 1-6 1-6 1-6\nER IN\nWEKE:\nsrsl\nSLEUTEL VIR yeeepedeyes\nermriu\nwrgdeodrwdly\nWAARNEMIN gers . t r v\n, ioininooi\nptvlofeeetoee\nGS: Leerder ddtoidoisuot\nrrsetrkg\niewertwi\noudnotwennd\nprestasie euonbtoii\nwlrneoateeeu\neogodndri\n✔ oorskry iwaiwnsdeo\nrvmvwaanpndv\ndmeerid\n▲ tevrede ntseeveenen\neoeedeirkrre\nnegkrtebo\n● gedeeltelik iooeiitkdeneue\ngsnonkiio\nnvedrendbe\ntevrede ealaolnren\nenueaao 0 d w\npfibkw - llenpk\nX glad nie gnoer 3\nrnnm 3 kkor - e a\no w . vgieee\netrgyie 0 n a\ntevrede anarrkeperewd\nwaypeeer 2 n M\nnreeenesodoasin\nrwnoebiion\nkerawrtrfse\nooeepioe\nrrngsKuosvtvk\nosseerraki\neuaniiionre\nvrafnelnno\neesibeeer\nmeeKrpdtKwdao\nabkeigIHtb\naponelaKl\nndunnit\neendo\nkeraen\ns , rntddruV\nnrKgo\naegasiteo\naleut\nnKnnv\nKkieies\nioai\nd l n\nisBmaue\ne\nf L e\nn i\nt d\nn n\nn\ne o\na\nK d\ni m\nLeerders",
  },
  {
    term: 2,
    kind: "Page text",
    weeks: "",
    atpPage: 10,
    text: "10\nEERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 2\nASSESSERINGSPROGRAM:\nKomponent Vaardighede wat geassesseer word: Vorm van Assesserin Punte Datum wat Datum voltooi\nassessering gs toekenni voltooi moet\ninstrument ng word\n(Voorstel\n)\nLuister en Vertel nuus in 2-3 sinne Waarnemin Rubriek 5 Teen week 9\nPraat Demonstreer basiese woordeskat deur te wys/aksie. g/ prakties\nen\nmondeling\nBeantwoord eenvoudige vrae Kontrolelys n.v.t.\nOnderwyser notas: Elke vaardigheid is nie bedoel om 'n assesseringsaktiwiteit te wees nie, eerder om te verseker dat jou leerders geleenthede kry om hierdie vaardighede mondeling in daaglikse lesse te demonstreer. Teen week 9 moet jy die\nkontrolelys kan voltooi en elke leerder op 2 vaardighede volgens die rubriek kan assesseer. Op SASAMS gee ons 1 punt vir luister en praat\nKlanke Identifiseer klankverwantskappe Waarnemin Rubriek 5 Teen week 9\nPas beginklanke by woorde en prente. g/ prakties\nSkritelik Trek die woord dood wat nie by die klankgroep pas nie.\nen\nen mondeling\nSkryf 2 woorde wat aangeleer is. Kontrolelys n.v.t.\nmonde-\nlings\nOnderwyser notas: Elke vaardigheid is nie bedoel om 'n assesseringsaktiwiteit te wees nie, eerder om te verseker dat jou leerders geleenthede kry om hierdie vaardighede mondeling in daaglikse lesse te demonstreer. Mondelinge Klank\nvaardighede sal tydens daaglikse lesaktiwiteite waargeneem en geassesseer word. Teen week 9 moet jy elke leerder dienooreenkomstig kan assesseer deur die aangehegte kontrolelys en rubriek te gebruik. Op SASAMS gee ons 1 punt vir\nKlanke.\nLees Groep begeleide lees sessies Waarnemi Rubriek / 5 Teen week 9\nMondeling Assesseer elke leerder op mondelinge lees en kies die teks (bv leesboek) ng & Kontrolelys\nMondeling",
  },
  {
    term: 2,
    kind: "Page text",
    weeks: "",
    atpPage: 11,
    text: "Onderwysersnotas: Elke vaardigheid is nie bedoel om 'n assesseringsaktiwiteit te wees nie, eerder om te verseker dat jou leerders geleenthede kry om hierdie vaardighede mondeling in daaglikse lesse te demonstreer. Leerders sal tydens u\ndaaglikse klasaktiwiteite op hierdie leesvaardighede waargeneem en geassesseer word en teen week 9 moet u elke kind volgens die rubriek kan assesseer. Op SASAMS gee ons 1 punt vir luister en praat.\nSkryf Skryf 3 eenvoudige sinne deur gebruik te maak te maak van woordlys en sigwoordeskat. Skriftelik Klaswerk boek 5 teen week 9\nOnderwysersnota: Teen week 9 moet die leerders formeel geassesseer wees in hulle klaswerkboeke. n Kontrolelys moet gebruik word om die punte aan te dui volgens n rubriek.\nTOTALE PUNTETOEKENNING: Punte sal op SASAMS ingevoer word. Die puntetotale sal omgeskakel word om Vlak 1-7 aan te dui.\n11\nEERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 2\nEERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 2\nASSESSERING VAN LEER: SBA-ASSESSERING PUNTELYS\nVAARDIGHEID LUISTER EN PRAAT KLANKE, LEES EN BEGRIPLEES SKRYF COMMENTS (When and where appropriate)\nWEEK 7-8 7-8 7-8\nL a L\nGRADERING / GEBRUIK RUBRIEKE WAT VOLG eeAneAe\ntsae\npgAT\nrnier\neTsnvOw\nedikt\ne t\nrsOaeTf\nw u n\npkTogy\nrovir\nu o a\nonvrldk\n‘ t e\nnbkust\no s o\nvnensn\ninrvn\neione\neger\nf r e\nmptnt\noedep\neorin\nrgad\noeee\nernwrei\nnipir\neleeord\nemlkp\neeoo\nbangtr\ngden\nkaws ‘ o\nnanimt\nsolo\neeDnnn\na k o\nlRmaee\na r\nkekn\no\nnBen\ne o i\ns i T\ns\ny d\nn\nW i\nDATUM\nPUNT 5 5 5 10 5",
  },
  {
    term: 2,
    kind: "Page text",
    weeks: "",
    atpPage: 12,
    text: "12\nPUNTE 1 2\nEERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 2 Vertel 1 sin saam met die onderwyser Kan een sin se in FAL\nVOORBEELDE VAN RUBRIEKE:\nRubrieke wat volg is slegs voorbeelde, gebruik gerus u eie.\nLUISTER EN PRAAT RUBRIEK\nBEREKENING\n∙\nDOELWIT\nIMPLEMENTERING 1. Week 7 of 8 wanneer leerders besig is met skryfwerk\nKLANKE, LEES EN BEGRIPLEES RUBRIEK\nDOELWIT\nAKTIWITEIT 1 Vlak 1 Vlak 2 Vlak 3 Vlak 4\nPUNTE 1 2 5-6 7\nIMPLEMENTERING\nVertel nuusgebeure in 3 sinne. Vertel 1 sin saam met die Vertel 1 sin in FAL Die leerder kan korrek na beide Die leerder kan korrek na beide\nonderwyser die items wys wat deur die die items wys wat deur die\nAKTIWITEIT 1 Vlak 1 Vlak 2\nonderwyser genoem word. onderwyser genoem word.\nDie leerder noem een van die Die leerder noem beide die\nPUNTE items waarna die onderwyser items waarna die onderw1-y2s e r 3-4\nwys wys.\nVlak 2 Vlak 3 Vlak 4",
  },
  {
    term: 2,
    kind: "Page text",
    weeks: "",
    atpPage: 13,
    text: ". Die leerder kan beide klankpatrone Die lee rder kan beide Die leerder beantwoord die vraag Die leerde\nkorrek naboots maar sukkel bietjie klankpatrone naboots met met bietjie hulp van die vraag ona\nmet die ritme. korrekte ritme. onderwyser. huiwerig.\nBEREKENING\n∙\nAKTIWITEIT 2 Vlak 1 Vlak 2 Vlak 3 Vlak 4\nPUNTE 1 3-4 5-6 7\n13\nFormatted Table\nEERSTE ADDISIONELE TAAL GRAAD 2 KWARTAAL 2\nSKRYF RUBRIEK\nDOELWIT Skryf 3 sinne deur gebruik te maak van die woordelys en sigwoorde\nIMPLEMENTERING Weekliks\nAKTIWITEIT Bied skrylesse weekliks aan\nNeem leersers se boeke aan die einde van die week in en assesseer\nRUBRIEK 1 2 3 4\nSkryf 3 sinne met Skryf 1 kort sin met woorde van die woordely met hulp.. Skryf 2 kort sinne met woorde van die woordelys Skryf 3 kort sinne met woorde van die Skryf 3 kort sinne met woorde van die\nwoorde van die lys Woordelys en sigwoorde Woordelys en sigwoord met punktuasie\n14",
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
  {
    area: "Term label in the page heading",
    issue:
      "The running heading at the top of pages 2 and 3 says 'KWARTAAL 1', but the page title and the DBE link say Term 2. We used Term 2.",
    where: "Term 2, pages 2-3",
  },
];
