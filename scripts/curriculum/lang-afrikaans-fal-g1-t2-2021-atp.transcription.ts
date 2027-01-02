/**
 * Word-for-word transcription of the 2021 Revised Annual Teaching Plan: Afrikaans First Additional Language: Grade 1, Term 2
 * (Afrikaans Eerste Addisionele Taal), from docs/sources/2021_ATP_Afrikaans_FAL_Grade_1_Term_2.pdf.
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
    "2021 Revised Annual Teaching Plan: Afrikaans First Additional Language: Grade 1, Term 2",
  documentVersion: "2021 revised ATP",
  documentYear: 2021,
  documentFile: "docs/sources/2021_ATP_Afrikaans_FAL_Grade_1_Term_2.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsFP.aspx",
  subject: "Afrikaans Eerste Addisionele Taal",
  subjectCode: "AFRFAL",
  grade: 1,
};

const HOURS = "Not given per topic (see the topic note)";

export const TOPICS: TopicRow[] = [
  {
    code: "AFRFAL-G1-T2-01",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Voorgestelde tema",
    atpPages: "2",
    objectives: [
      { concept: "Week 1", text: "Vriende", atpPage: 2 },
      { concept: "Week 2", text: "Vriende", atpPage: 2 },
      { concept: "Week 3", text: "Goed wat groei", atpPage: 2 },
      { concept: "Week 4", text: "Goed wat groei", atpPage: 2 },
      { concept: "Week 5", text: "Diere", atpPage: 2 },
      { concept: "Week 6", text: "Diere", atpPage: 2 },
      { concept: "Week 7", text: "Sport en speletjies", atpPage: 2 },
      { concept: "Week 8", text: "Sport en Speletjies", atpPage: 2 },
      { concept: "Week 9", text: "Die drie klein varkies", atpPage: 2 },
      { concept: "Week 10", text: "Die drie klein muisies", atpPage: 2 },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G1-T2-02",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LUISTER EN PRAAT",
    atpPages: "2-5",
    note: "– Begin deur te groet\n– Liedjie/rympie\n– Vra ‘n oop vraag (‘n vraag met geen verkeerde antwoord nie)\n– Tema woordeskat van die dag\n– Sigwoorde",
    objectives: [
      {
        concept: "Week 1",
        text: "-Groet die leerders in Afrikaans\n“Goeie more klas”\n-Leerders groet terug\n“Goeie more\nJuffrou”\n-Groet maat langs hom.\n“Goeie more\nJayden”\n-Ook te vra: “Hoe gaan dit met jou?”\n-Antw: “Met my gaan dit goed/sleg”",
        atpPage: 2,
      },
      {
        concept: "Week 2",
        text: "-Groet die leerders in Afrikaans\n“Goeie more klas”\n-Leerders groet terug\n“Goeie more\nJuffrou”\n-Groet maat langs hom.\n“Goeie more\nJayden”\n-Ook vriend te komplimenteer: “Jy lyk mooi/gelukkig/hart seer/vandag”\n(Ook goeie maniere om mense te groet waarmee jy nie vriende is nie)",
        atpPage: 2,
      },
      {
        concept: "Week 3",
        text: "Groet die leerders in Afrikaans\n“Goeie more klas”\n-Leerders groet terug “Goeie more Juffrou”\n-Juf groet wanneer huis toe gaan: “Totsiens Klas ”\n-Leerders groet juffrou: “Totsiens juffrou”",
        atpPage: 2,
      },
      {
        concept: "Week 4",
        text: "Groet die leerders in Afrikaans\n“Goeie more klas”\n-Leerders groet terug “Goeie more Juffrou” Ook te vra: “Hoe gaan dit met jou?”\n-Antw: “Met my gaan dit goed/sleg”\n-Juf groet wanneer huis toe gaan: “Totsiens Klas ”\n-Leerders groet juffrou: “Totsiens juffrou”",
        atpPage: 2,
      },
      {
        concept: "Week 5",
        text: "Groet die leerders in Afrikaans\n“Goeie more klas”\n-Leerders groet terug “Goeie more Juffrou” Ook te vra: “Hoe gaan dit met jou?”\n-Antw: “Met my gaan dit goed/sleg”\n-Juf groet wanneer huis toe gaan: “Totsiens Klas ”\n“Mooi loop”\n-Leerders groet juffrou: “Totsiens juffrou”\n“Mooi loop juffrou”",
        atpPage: 2,
      },
      {
        concept: "Week 6",
        text: "Groet die leerders in Afrikaans\n“Goeie more klas”\n-Leerders groet terug\n“Goeie more\nJuffrou”\n-Groet maat langs hom.\n“Goeie more\nJayden”\n-Vra maat:\nHoe gaan dit met jou?”\n-Maat moet antw:\nMet my gaan dit goed/sleg”\nRuil rolle om\nJuf groet wanneer huis toe gaan: “Totsiens Klas ”\n“Mooi loop”\nLeerders groet juffrou: “Totsiens juffrou”\n“Mooi loop juffrou”",
        atpPage: 2,
      },
      {
        concept: "Week 7",
        text: "Groet die leerders in Afrikaans\n“Goeie more klas”\n-Leerders groet terug\n“Goeie more\nJuffrou”\n-Groet maat langs hom.\n“Goeie more\nJayden”\nOok vriend te komplimenteer: “Jy lyk mooi/gelukkig/hart seer/vandag”\n-Juf groet wanneer huis toe gaan: “Totsiens Klas ”\n“Stuur groete”\n-Leerders groet juffrou: “Totsiens juffrou”\n“Dankie juffrou ek sal”",
        atpPage: 2,
      },
      {
        concept: "Week 8",
        text: "Groet die leerders in Afrikaans\n“Goeie more klas”\n-Leerders groet terug\n“Goeie more\nJuffrou”\n-Groet maat langs hom.\n“Goeie more\nJayden”\nVra maat:\nHoe gaan dit met jou?”\n-Maat moet antw:\nMet my gaan dit goed/sleg”\nRuil rolle om\nJuf groet wanneer huis toe gaan: “Totsiens Klas ”\n“Stuur groete”\n-Leerders groet juffrou: “Totsiens juffrou”\n“Dankie juffrou ek sal”",
        atpPage: 2,
      },
      {
        concept: "Week 9",
        text: "Groet die leerders in Afrikaans\n“Goeie more klas”\n-Leerders groet terug “Goeie more Juffrou”\n-Groet maat langs hom.\n“Goeie more Jayden”\n-Vra maat:\nHoe gaan dit met jou?”\n-Maat moet antw: Met my gaan dit goed/sleg”\nRuil rolle om\nJuf groet wanneer huis toe gaan:\n“Totsiens Klas ”\n“Mooi loop”\nLeerders groet juffrou: “Totsiens juffrou”\n“Mooi loop juffrou”",
        atpPage: 2,
      },
      {
        concept: "Week 10",
        text: "Groet die leerders in Afrikaans\n“Goeie more klas”\n-Leerders groet terug “Goeie more Juffrou”\n-Groet maat langs hom.\n“Goeie more Jayden”\n-Vra maat:\nHoe gaan dit met jou?”\n-Maat moet antw: Met my gaan dit goed/sleg”\nRuil rolle om\nJuf groet wanneer huis toe gaan:\n“Totsiens Klas ”\n“Mooi loop”\n“Stuur groete tuis”\nLeerders groet juffrou: “Totsiens juffrou”\n“Dankie juffrou ek sal”",
        atpPage: 2,
      },
      {
        concept: "Week 1 (Vraag van die dag)",
        text: "Wat is ‘n vriend?\n-Wat doen jy graag saam met jou vriend?\n-Wie hou daarvan om met hulle vriend te praat?\n-Hoeveel hou daarvan om met hulle vriende te speel?",
        atpPage: 4,
      },
      {
        concept: "Week 2 (Vraag van die dag)",
        text: "Het jy al ooit met jou vriend baklei? Waaroor?\nHoe het dit gevoel?\nHoe het julle dit reggemaak of opgelos?",
        atpPage: 4,
      },
      {
        concept: "Week 3 (Vraag van die dag)",
        text: "Wie werk in die tuin by die huis? Wat dink jy het ‘n saadjie nodig om te groei?",
        atpPage: 4,
      },
      {
        concept: "Week 4 (Vraag van die dag)",
        text: "Wat wil jy in jou tuin plant en laat groei?\nEn hoekom?",
        atpPage: 4,
      },
      {
        concept: "Week 5 (Vraag van die dag)",
        text: "Wie het troeteldiere?\nWatter troeteldier is jou gunsteling",
        atpPage: 4,
      },
      {
        concept: "Week 6 (Vraag van die dag)",
        text: "Watter plaasdier is jou gunsteling?\nWatter wilde dier is jou gunsteling?",
        atpPage: 4,
      },
      {
        concept: "Week 7 (Vraag van die dag)",
        text: "Watter sport hou jy van?\nHoekom?",
        atpPage: 4,
      },
      {
        concept: "Week 8 (Vraag van die dag)",
        text: "Watter sportsoort se reëls ken jy?",
        atpPage: 4,
      },
      {
        concept: "Week 9 (Vraag van die dag)",
        text: "Van watter tipe huis hou jy?\nHoekom?",
        atpPage: 4,
      },
      {
        concept: "Week 10 (Vraag van die dag)",
        text: "Watter nes dink hulle is die sterkste?\nHoekom?",
        atpPage: 4,
      },
      {
        concept: "Week 1 (Voorgestelde woordeskat)",
        text: "Vriend, vriende, Ons, saam, groep, praat, speel,swaai, lekker vriendelik, maat, vriendskap goeie/gaaf/best e alleen, deel Grappies, lag, onvriendelik,spe elgrond, klimraam, glybaan,swaai skaam",
        atpPage: 4,
      },
      {
        concept: "Week 2 (Voorgestelde woordeskat)",
        text: "Baklei, argument, gelukkig, hulle, julle, ongelukkig, lelik, nors, jammer, onverskoning vra, gevoel, vrede, tevrede, jaloesie, pret, geheim, suinig, vererg, kwaad, liefde, mededeelsaam, vriendelik, help, igroneer, kompetisie,",
        atpPage: 4,
      },
      {
        concept: "Week 3 (Voorgestelde woordeskat)",
        text: "Grond, saad,son, Water, groei, stingel, blare, plant, spit, grawe, natmaak, versorg, plante, groen, bome, gras, blare, stingel, blomme, struike, bedding,wortels, ontkiem, verlep, onkruid, bossies, vurk, graaf, tuinslang, kruiwa, handskoene, kraan , gieter,grassnyer werk, tuinier, genoeg",
        atpPage: 4,
      },
      {
        concept: "Week 4 (Voorgestelde woordeskat)",
        text: "Plante, blomme, bome, vrugte, groente, piesangs, tamaties, aartapples, kool wortels, pampoen, marog, spinasie, uie, blaarslaai, boontjies, appels, perskes, waatlemoen, suurlemoen, lemoene , piesangs, pere, veselperske, advokado, pruime, litchi, grenadilla, granaat, pluk, knip, snoei, behandel, ryp,gif, insekte skaduwee",
        atpPage: 4,
      },
      {
        concept: "Week 5 (Voorgestelde woordeskat)",
        text: "Troeteldier, plesier, blaf, maaui, tweet, sing, hond, kat, vissie, voël,slaap, hardloop, has, spring, storm, kwaai, stert, draf, snork, eet, snoet, bek, pote, skubbe, swem, vinne, pels, buite, binne, kos, bakke, bad, skoonmaak, vlooie, bosluise, siektes, veearts, Troetel, beskerm, voer, versorging, hap, byt",
        atpPage: 4,
      },
      {
        concept: "Week 6 (Voorgestelde woordeskat)",
        text: "Plaasdier, mak, getem, koei, skaap, bok, eend, gans, hoender, vark,perd, vere , melk , eiers, heining, kamp, hok, voer, vleis, bulk, blaas, blȇr, kekkel, vreet, pik, lȇ, kalkoen,kloek bees, wildedier, wild, olifant, cheetah, leeu, seekoei, zebra, kameelperd, hyena, buffel, luiperd, aap, skilpad",
        atpPage: 4,
      },
      {
        concept: "Week 7 (Voorgestelde woordeskat)",
        text: "sport, baan. Veld, spelers, afrigters, kompetisie, wedstryd, wenners, verloorders, oefen, wen, verloor, vining, stadig, doel, span, kaptein, doelhok, telling, slaan, skop, speel, hardloop, draf, wenpaal, wegspring, tyd, medalje, trofee, podium, skare, toeskouers, beserings, noodhulp, rus, dieet, spandrag,",
        atpPage: 4,
      },
      {
        concept: "Week 8 (Voorgestelde woordeskat)",
        text: "reels, fluitjie, veiligheid, respek, spanwerk, kaptein, motivering, straf, karate, regverdig, onregverdig, kante, luister, gehoorsaam",
        atpPage: 4,
      },
      {
        concept: "Week 9 (Voorgestelde woordeskat)",
        text: "huis, dak, mure, bly, woon, geute, bakstene, sink, vensters, deure, kamers, hek, heining, vertrekke, stoep, motorhuis, buitekamer, afdak, kombuis, eetkamer, slaapkamer, woonvertrek, sitkamer, badkamer, mat, teëls, verf, sement, geute, glas, hout, meubels, bad, stort, wasbak, toilet, skoon, was, stofsuig, vee, krag, elektrisiteit, lig, lug, veilig, regmaak, buite, binne, gereedskap, plaveisel,",
        atpPage: 4,
      },
      {
        concept: "Week 10 (Voorgestelde woordeskat)",
        text: "nes, muis, gras, riet, klip, rots, sterk, swak, slang, seil, sis, hardloop, snorbaarde, klein, lank. Veilog, gevaarlik, klop, bou, klein, groot, reptile, knaagdier, slap, eet, piep, dam, moeg, gevaarlik, waarsku, kraak, slaan, breek, eerste, tweede, derde",
        atpPage: 4,
      },
      { concept: "Week 1 (Sigwoorde)", text: "my,ons,beste, goeie, op, vriend ,saam,", atpPage: 5 },
      { concept: "Week 2 (Sigwoorde)", text: "Baklei, hulle, julle, liefde, vrede", atpPage: 5 },
      {
        concept: "Week 3 (Sigwoorde)",
        text: "Grond, saad, son, water, blom, groei,plant",
        atpPage: 5,
      },
      {
        concept: "Week 4 (Sigwoorde)",
        text: "Pluk, knip, vrugte, snoei, versorg, eet, mooi, groente",
        atpPage: 5,
      },
      {
        concept: "Week 5 (Sigwoorde)",
        text: "Hond, kat, vis, haas, voël, blaf, maaiu, swem, spring",
        atpPage: 5,
      },
      {
        concept: "Week 6 (Sigwoorde)",
        text: "Koei, vark, plaas, hoender, olifant, seekoei, luiperd, aap",
        atpPage: 5,
      },
      {
        concept: "Week 7 (Sigwoorde)",
        text: "speel, sport, slaan, skop, draf, hardloop, wen, verloor, vining, stadig, doel",
        atpPage: 5,
      },
      {
        concept: "Week 8 (Sigwoorde)",
        text: "luister, reels, skeidsregter, span, fluitjie, posisie",
        atpPage: 5,
      },
      {
        concept: "Week 9 (Sigwoorde)",
        text: "huis, dak, bly, woon, kamer, buite, binne, veilig",
        atpPage: 5,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G1-T2-03",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LEES",
    atpPages: "5-6",
    note: "In Graad 1 doen ons slegs gedeelde lees\nLaat die leerders voorspellings maak (pre-lees) om te visualiseer, gevolgtrekkings te maak (of akuuraat te raai), en konneksies en afleidings te maak.",
    objectives: [
      {
        concept: "Week 1",
        text: "Gedeelde lees\n-Maandag Pre-lees aktiwiteit\n-Dinsdag Eerste lees\n-Woensdag Teken die storie\n-Donderdag Tweede lees\n-Vrydag Post-lees aktiwiteit (leerders gee terugvoer oor storie: gunsteling deel/’n deel daarvan/dramati seer die storie)",
        atpPage: 5,
      },
      {
        concept: "Week 2",
        text: "Gedeelde lees\n-Maandag Pre-lees aktiwiteit\n-Dinsdag Eerste lees\n-Woensdag Teken die storie\n-Donderdag Tweede lees\n-Vrydag Post-lees aktiwiteit (leerders gee terugvoer oor storie: gunsteling deel/’n deel daarvan/dramati seer die storie)",
        atpPage: 5,
      },
      {
        concept: "Week 3",
        text: "Gedeelde lees\n-Maandag Pre-lees aktiwiteit\n-Dinsdag\nEerste lees\n-Woensdag Teken die storie\n-Donderdag Tweede lees\n-Vrydag\nPost-lees aktiwiteit (leerders gee terugvoer oor storie: gunsteling deel/’n deel daarvan/dramatis eer die storie)",
        atpPage: 5,
      },
      {
        concept: "Week 4",
        text: "Gedeelde lees\n-Maandag Pre-lees aktiwiteit\n-Dinsdag\nEerste lees\n-Woensdag Teken die storie\n-Donderdag Tweede lees\n-Vrydag\nPost-lees aktiwiteit (leerders gee terugvoer oor storie: gunsteling deel/’n deel daarvan/dramatis eer die storie)",
        atpPage: 5,
      },
      {
        concept: "Week 5",
        text: "Gedeelde lees\n-Maandag Pre-lees aktiwiteit\n-Dinsdag\nEerste lees\n-Woensdag Teken die storie\n-Donderdag Tweede lees\n-Vrydag\nPost-lees aktiwiteit (leerders gee terugvoer oor storie: gunsteling deel/’n deel daarvan/dramatis eer die storie)",
        atpPage: 5,
      },
      {
        concept: "Week 6",
        text: "Gedeelde lees\n-Maandag Pre-lees aktiwiteit\n-Dinsdag Eerste lees\n-Woensdag Teken die storie\n-Donderdag Tweede lees\n-Vrydag Post-lees aktiwiteit (leerders gee terugvoer oor storie: gunsteling deel/’n deel daarvan/dramati seer die storie)",
        atpPage: 5,
      },
      {
        concept: "Week 7",
        text: "Gedeelde lees\n-Maandag Pre-lees aktiwiteit\n-Dinsdag Eerste lees\n-Woensdag Teken die storie\n-Donderdag Tweede lees\n-Vrydag Post-lees aktiwiteit (leerders gee terugvoer oor storie: gunsteling deel/’n deel daarvan/dramati seer die storie)",
        atpPage: 5,
      },
      {
        concept: "Week 8",
        text: "Gedeelde lees\n-Maandag Pre-lees aktiwiteit\n-Dinsdag Eerste lees\n-Woensdag Teken die storie\n-Donderdag Tweede lees\n-Vrydag Post-lees aktiwiteit (leerders gee terugvoer oor storie: gunsteling deel/’n deel daarvan/dramati seer die storie)",
        atpPage: 5,
      },
      {
        concept: "Week 9",
        text: "Gedeelde lees\n-Maandag Pre-lees aktiwiteit\n-Dinsdag\nEerste lees\n-Woensdag Teken die storie\n-Donderdag Tweede lees\n-Vrydag\nPost-lees aktiwiteit (leerders gee terugvoer oor storie: gunsteling deel/’n deel daarvan/dramatis eer die storie)",
        atpPage: 5,
      },
      {
        concept: "Week 10",
        text: "Gedeelde lees\n-Maandag Pre-lees aktiwiteit\n-Dinsdag\nEerste lees\n-Woensdag Teken die storie\n-Donderdag Tweede lees\n-Vrydag\nPost-lees aktiwiteit (leerders gee terugvoer oor storie: gunsteling deel/’n deel daarvan/dramatis eer die storie)",
        atpPage: 5,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G1-T2-04",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "KLANKE",
    atpPages: "6-7",
    objectives: [
      {
        concept: "Week 1",
        text: "Doen hersiening van die klanke , vir die volgende twee dae, wat geleer is in Kwartaal 1 o ons, onder, op, oggend, of,\nSTEL DIE /o / GEDIGGIE BEKEND\n/o/, Ons speel saam,\n/o/ Op die klimraam,\n/o /Ons speel saam,\n/o/,/o/ Op die swaai, en ons waai\nOnderwyser wys en klank vir die leerders die verskil tussen die klanke a en o\nBreek elke sin in woorde op deur elke woord te klap.\nKlap lettergrepe: Klim-raam",
        atpPage: 6,
      },
      {
        concept: "Week 2",
        text: "Doen hersiening van die klanke , reeds geleer p pret, pop, pos, praat, plak,prent,papie r, piesang, partytjie, op, kop, sop\nSTEL DIE /p / FRASE BEKEND\nOns plak ‘n prent van ‘n pop en ‘n piesang op ‘n papier.\nDit was pret. Ons pos die prent.\nHerhaling van die p-klank en o-klank\nEn hersiening van die s-klank.\nBreek elke sin in woorde op deur elke woord te klap.",
        atpPage: 6,
      },
      {
        concept: "Week 3",
        text: "Doen hersiening van die klanke reeds geleer g groot, groen, gooi, groei, gou, gaan, genoeg,gieter geraas gras, grassnyer, grawe, gat\nSTEL DIE /g / GEDIGGIE BEKEND\nEk moet die tuinwerk doen, /g/,/g/Die gras is lank en groen /g/Ek moet die grassnyer kry /g/,/g/en die gras gaan sny /g/,/g/,/g/Die grassnyer maak ‘n groot geraas /g/,/g/Ek moet dit gou gaan sny anders kry ek raas\nBreek elke sin in woorde op deur elke woord te klap.\nSȇ die sin en leerder wys elke keer wanneer die g-klank gehoor word ( kan ook tel hoeveel g’s in ‘n sin)",
        atpPage: 6,
      },
      {
        concept: "Week 4",
        text: "Doen hersiening van die klanke reeds geleer r roos, rooi, rou, ryp, raak, rok, reën, raai, ry, rank, rol, reg\nSTEL DIE /r / GEDIGGIE BEKEND\n/r/,/r/ Die ryp rooi tamatie\n/r/ rol oor die tafel Ek probeer keer! ‘n hele paar keer.. En nou\n/r/ reg onder die tafel\n/r /lȇ ‘n rooi “plat” tamatie.\nOnderwyser wys en klank vir die leerders die verskil tussen die klanke g en r\nKlap op die lettergrepe van woorde:\nVrug-te\nGroen-te\nPlan-te\nTa-ma-tie\nTa-fel",
        atpPage: 6,
      },
      {
        concept: "Week 5",
        text: "Doen hersiening van die klanke reeds geleer h hond, hoed, hy, hou, haas, hop, hardloop, haastig, hol, hap\nSTEL DIE /h / GEDIGGIE BEKEND\n/h/,/h/,/h/ Die haastige hasie hop\n/h/,/h/ Hy sit sy hoed op\n/h/ hy klop op die slakkie se dop\nEn sȇ:\n/h/ “Hou my dop\nOnderwyser wys en klank vir die leerders die verskil tussen die klanke r en h\nKlap op die lettergrepe van woorde:\nHa-sie\nHaas-ti-ge Slak-kie",
        atpPage: 6,
      },
      {
        concept: "Week 6",
        text: "Doen hersiening van die klanke reeds geleer e eet, ek,elke, en, ent, erdwurm, eiers, hek, hen, nes, weg,mes, pen, lȇ, sȇ,\nSTEL DIE /e / GEDIGGIE BEKEND\n/e/, /e/ “Ek het ‘n eier gelȇ” /e/,/e/ “Ek het ‘n eier gelȇ” Kekkel die hen Wie wil hom hȇ?\nWie wil hom hȇ? die boervrou het gesȇ\nSy wil dit hȇ.\nOnderwyser wys en klank vir die leerders die verskil tussen die klanke h en e\nIdentifiseer die woorde wat rym",
        atpPage: 6,
      },
      {
        concept: "Week 7",
        text: "Doen hersiening van die klanke reeds geleer b bokser, boks, bene, bang,baie, beter, beste, beweeg, bewe, bo, boom, buk, by,baan, bus, bal, boek\nSTEL DIE /b /GEDIGGIE BEKEND\n/b/,/b/,/b/,/b/Die bang bokser se bene bewe /b/ Hy boks vir sy lewe.\n/b/ Hy buk en koes want die geveg is woes.\n/b/,/b/ Bing-bing!\nSjoe!\n/b/./b/ Hy is sommer baie bly\nDie geveg is verby!\nOnderwyser wys en klank vir die leerders die verskil tussen die klanke e en b\nIdentifiseer die woorde wat rym",
        atpPage: 6,
      },
      {
        concept: "Week 8",
        text: "Doen hersiening van die klanke reeds geleer w was, werk, wen, woeker, weer, wanneer, wolk, wiel, water, wiel, wol, wurm, wortel, waatlemoen,\nSTEL DIE /w /GEDIGGIE BEKEND\n/w/ Die atleet werk hard elke dag\n/w/,/w/,/w/ Want hy weet die beker wag /w/,/w/ Woensdag hardloop hy weer\n/w/ en die afrigter wat hom ken\n/w/ sȇ: “hy gaan definitief wen.”\nOnderwyser wys en klank vir die leerders die verskil tussen die klanke b en w\nIdentifiseer verskillende beginklanke in woorde",
        atpPage: 6,
      },
      {
        concept: "Week 9",
        text: "Doen hersiening van die klanke , reeds geleer k kamer, kombuis, kas, kan, ketel, kraan,kombers, koek, kam, krag,koffie, koppie wasbak, rak, hek, dak, maak\nSTEL DIE /k//GEDIGGIE BEKEND\n/k/ Die kombuis is in my huis /k/,/k/ Die ketel kook\n/k/ Daar is koek ook\n/k/./k/,/k/, Kan ek ‘n koppie kry?\n/k/ Ek gaan koffie maak en jy?\nOnderwyser wys en klank vir die leerders die verskil tussen die klanke w en k\nIdentifiseer verskillende beginklanke in woorde",
        atpPage: 6,
      },
      {
        concept: "Week 10",
        text: "Doen hersiening van die klanke en woorde reeds geleer (a,s,l,v,o,p,g,r,h,e, b,w,k)\nWys leerders hoe om woorde te bou met klanke wat aangeleer is: k-o-s s-a-k h-e-k b-a-k w-a-s l-o-s h-o-p p-o-s s-a-l h-o-k\nMaak klankpatrone en die leerders moet die onderwyseres na doen\nBreek sinne op in woorde op deur elke woord te klap.",
        atpPage: 6,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G1-T2-05",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "SKRYF",
    atpPages: "8-9",
    note: "Onthou om altyd eers die skryf op die bord te modelleer",
    objectives: [
      {
        concept: "Week 3",
        text: "Ek wil ….groei\nLeerders teken:\n- Dit wat hulle wil plant/laat groei",
        atpPage: 8,
      },
      { concept: "Week 4", text: "My tuin is vol….\nLeerders teken: -Hulle tuin", atpPage: 8 },
      {
        concept: "Week 5",
        text: "Ek wil ‘n…sien.\nLeerders teken: -‘n Dier wat hulle graag wil sien",
        atpPage: 8,
      },
      {
        concept: "Week 9",
        text: "Ek wil ‘n….bou.\nLeerders teken: -Die huis wat hulle wil bou",
        atpPage: 8,
      },
      {
        concept: "Week 10",
        text: "Die drie klein muisies……..\nLeerders teken: -Die drie klein muise",
        atpPage: 8,
      },
      {
        concept: "Week 1",
        text: "My vriend is….\nLeerders teken: -Hulleself met hul beste vriend",
        atpPage: 8,
      },
      {
        concept: "Week 2",
        text: "Ons doen graag……..saam\nLeerders teken: -Dit waarvan hulle hou om saam met hulle vriende te doen",
        atpPage: 8,
      },
      {
        concept: "Week 6",
        text: "My gunsteling dier is….\n.\nLeerders teken:\n- Hulle gunsteling dier",
        atpPage: 8,
      },
      {
        concept: "Week 7",
        text: "Ek wil….speel.\nLeerders teken: -‘n Gunsteling sport",
        atpPage: 8,
      },
      {
        concept: "Week 8",
        text: "Ek speel met…..\n.\nLeerders teken:\n-Met wie hulle sport speel",
        atpPage: 8,
      },
      {
        concept: "Week 1 (Uitgebreide Aktiwiteite)",
        text: "-Teken ‘n prent van hulle beste vriend/vriende\n-Vriende kan hul name gaan byskryf (Kan kyk dan wie se naam het ‘n o in)",
        atpPage: 8,
      },
      {
        concept: "Week 2 (Uitgebreide Aktiwiteite)",
        text: "-Teken ‘n prent: waarvan hulle hou om saam met hulle vriende te doen Kan ook: -Leerders plak op ‘n papier n prent van ‘n pop en ‘n piesang -Leerder kan self herhaal aan die onderwyser wat hy doen: Ek plak n prent van n pop en ‘n piesang op ‘n papier\n-Sit in geadresseerde koevert om gepos te word.\n-Leerders kyk in adres of hulle bekende klanke herken .",
        atpPage: 8,
      },
      {
        concept: "Week 3 (Uitgebreide Aktiwiteite)",
        text: "-Teken ‘n prent van dit wat hulle wil plant/laat groei\nOnderwyser kan los woordjies (groen, gras,gieter, grond, ens.)gee wat leerders kan plak op hulle prentjie wat hulle geteken het.",
        atpPage: 8,
      },
      {
        concept: "Week 4 (Uitgebreide Aktiwiteite)",
        text: "-Teken hulle eie tuin\n-Kan ‘n lysie plak van wat hulle nodig het om mee tuin te maak.\nKan dit nommer van bo na onder -Kan pretjies op die lysie terug lees wanneer daar tyd is.",
        atpPage: 8,
      },
      {
        concept: "Week 5 (Uitgebreide Aktiwiteite)",
        text: "-Teken ‘n dier wat hulle graag wil sien\n-Teken hulle eie troeteldier en onderwyseres kan die troeteldier se naam op skryf\nSy kan dit in die klas opsit en wanneer daar ‘n vrye tyd opduik, die leerders geleentheid gee om iets oor hul troeteldier ted eel.",
        atpPage: 8,
      },
      {
        concept: "Week 6 (Uitgebreide Aktiwiteite)",
        text: "-Teken hulle gunsteling plaasdier of wilde dier\n-By die plaasdier prentjie, kan prente van produkte van dier geplak word\n-By die wilde dier kan hulle plak wat die dier eet",
        atpPage: 8,
      },
      {
        concept: "Week 7 (Uitgebreide Aktiwiteite)",
        text: "-Teken ‘n gunsteling sport\n-al dieselfde soorte sport groepeer en kyk van watter sport hou die klas die meeste/minste.",
        atpPage: 8,
      },
      {
        concept: "Week 8 (Uitgebreide Aktiwiteite)",
        text: "-Teken met wie hulle sport speel\n-Gee spannaam en onderwyseres kan dit neerskryf en leerder deel dit met klas.",
        atpPage: 8,
      },
      {
        concept: "Week 9 (Uitgebreide Aktiwiteite)",
        text: "-Teken die huis wat hulle wil bou\n-Kan ook die Drie varkie storie teken",
        atpPage: 8,
      },
      {
        concept: "Week 10 (Uitgebreide Aktiwiteite)",
        text: "_Teken die drie klein muisies\n-Kan grasies, rietjies en klippes op prent plak\n-Die leerders kan die s teken vir die slang se tong.\n-",
        atpPage: 8,
      },
      {
        concept: "Week 1 (Hulpmiddels)",
        text: "Grootboeke Flitskaarte Prente\nPlakate Leesboeke",
        atpPage: 9,
      },
      {
        concept: "Week 2 (Hulpmiddels)",
        text: "Grootboeke Flitskaarte Prente\nPlakate Leesboeke",
        atpPage: 9,
      },
      {
        concept: "Week 3 (Hulpmiddels)",
        text: "Grootboeke Flitskaarte\nPrente\nPlakate Leesboeke",
        atpPage: 9,
      },
      {
        concept: "Week 4 (Hulpmiddels)",
        text: "Grootboeke Flitskaarte\nPrente\nPlakate Leesboeke",
        atpPage: 9,
      },
      {
        concept: "Week 5 (Hulpmiddels)",
        text: "Grootboeke Flitskaarte\nPrente\nPlakate Leesboeke",
        atpPage: 9,
      },
      {
        concept: "Week 6 (Hulpmiddels)",
        text: "Grootboeke Flitskaarte Prente\nPlakate Leesboeke",
        atpPage: 9,
      },
      {
        concept: "Week 7 (Hulpmiddels)",
        text: "Grootboeke Flitskaarte Prente\nPlakate Leesboeke",
        atpPage: 9,
      },
      {
        concept: "Week 8 (Hulpmiddels)",
        text: "Grootboeke Flitskaarte Prente\nPlakate Leesboeke",
        atpPage: 9,
      },
      {
        concept: "Week 9 (Hulpmiddels)",
        text: "Grootboeke Flitskaarte\nPrente\nPlakate Leesboeke",
        atpPage: 9,
      },
      {
        concept: "Week 10 (Hulpmiddels)",
        text: "Grootboeke Flitskaarte\nPrente\nPlakate Leesboeke",
        atpPage: 9,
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
    text: "AFRIKAANS EERSTE ADDISIONELE TAAL: Graad 1 KWARTAAL 2\nHersiene Nasionale Onderrigplan\nRIGLYNE VIR DIE GEBRUIK VAN DIE AANGEPASTE KURRIKULUM VIR TALE IN DIE GRONDSLAGFASE:\nLet asseblief op die volgende:\n1. Die KABV document vir kwartale 1-4 (2021) is in een document saamgevoeg.\n2. Die kurrikulum is aangepas om die kernkonsepte en vaardighede aan te spreek.\n3. Die eerste paar weke moet gebruik word om klanke aan te leer / vaardighede wat nie die vorige jaar aangespreek is nie.\n4. Leerders sal op verskillende vlakke wees. Alle skole sal nie dieselfde wees nie. As ‘n skool dit nie nodig vind nie, moet hulle KABV volg vanaf die eerste\nkwartaalinhoud.\n5. Die onderwerp /temas en woordeskat vir FAL is slegs voorstelle en is nie verpligtend nie. Onderwysers moet temas gebruik wat van toepassing is op die\nskoolkonteks. Kies u woordeskat volgens u tema.\n6. Wanneer groepwerk gedoen word, moet sosiale afstand in ag geneem word.\nSkoolgebaseerde Assessering\n1. Assessering vind plaas op ‘n deurlopende basis in die Grondslagfase.\n2. Let op die verskil van Assessering VIR leer en Assessering VAN leer.\n3. ‘n Groter fokus moet op formatiewe assessering wees.\n4. Laat u lei deur die SBA-riglyne. (Rubrieke en kontrolelyste word in hierdie gids gevind). Die Rubrieke is ook slegs voorstelle.\n5. Assessering kan slegs plaasvind wanneer inhoud reeds behandel is. Assessering moet daarvolgens aangepas word.\nHierdie is uitsonderlike tye. Ons wil u graag bedank vir die feit dat u, u uiterste bes probeer om ons leerders voor te berei.",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "",
    atpPage: 2,
    text: "2021 Hersiene Nasionale Onderrigplan – Kwartaal 2 : AFRIKAANS EERSTE ADDISIONELE TAAL: Graad 1\nKwartaal 2\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n51dae",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 2,
    text: "Voorgestelde tema\nKABV TEMA\nKernkonsept e, vaardighede en waardes",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 3,
    text: "Liedjie/Rymp ie",
  },
  {
    term: 2,
    kind: "Not copied",
    weeks: "",
    atpPage: 3,
    text: "Not copied: in the PDF the 'Liedjie/Rympie' (song and rhyme) row on this page is printed with tables lying on top of each other, so the words cannot be read reliably. A teacher should copy this row from the printed plan.",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 4,
    text: "Vraag van die dag\nVoorgestelde woordeskat (leer 4 woorde ‘n dag)",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 5,
    text: "Sigwoorde\nKurrikulum dekking\nDatum voltooi\nKABV TEMA\nKernkonsept e, vaardighede en waardes",
  },
  {
    term: 2,
    kind: "Kurrikulum dekking",
    weeks: "1-10",
    atpPage: 5,
    text: "– Begin mondelinge woordeskat (luister en praat) ontwikkel deur die tema van die week\n– Reageer op eenvoudige groetvorme deur frases te gebruik, bv: Goeie more. Hoe gaan dit? Dit gaan goed met my.\n– Maak eenvoudige versoeke:\n– Wys na voorwerpe in die klaskamer of op prente, in opdrag van die onderwyser se instruksies\n– Benoem sommige voorwerpe in die klaskamer na aanleiding van die onderwyser se vrae.\n– Reageer op eenvoudige, mondelinge instruksies.\n– Reageer op eenvoudige vrae.\n– Begin eenvoudige taalstrukture in konteks verstaan, soos die gebruik van die teenwoordige tyd.\n– Sing eenvoudige liedjies en voer die aksies uit, bv raak met elmboog aan maat se elmboog twee keer\n– Speel taalspeletjies, bv Raaisels ( wat is groen, bly in grond, drink water, eet nie, maar het ‘n vrug om te gee)",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 6,
    text: "Kurrikulumdek king\nDatum voltooi\nKABV TEMA\nKernkonsept e, vaardighede en waardes",
  },
  {
    term: 2,
    kind: "Kurrikulumdek king",
    weeks: "1-10",
    atpPage: 6,
    text: "Ontluikende Geletterdheid\n– Herken algemene woorde uit die alledaagse omgewing\n– Ontwikkel ontluikende lees, bv die konsep van die teks deur die gedeelde leesaktitwiteit\nGedeelde lees\n– Luisterna, volg die storie of nie-fiksie-teks en kyk saam met die onderwyser na die prente\n– Praat oor die prente en gebruik die huistaal indien dit nodig is.\n– Identifiseer voorwerpe in die storie.\n– Beantwoord eenvoudige vrae met behulp van prente.\n– Na herhaalde lees, neem op gepaste tye aan refreine deel\n– Dramatiseer die storie deur gedeeltes van die teks te gebruik\n– Teken ‘n prent wat die hoofgedagte van die storie weergee.\n– Breek sinne in woorde op deur op elke word te klap, bv sinne uit die storie\n– Klap op lettergrepe van die bekende woorde.\n– Identifiseer, met behulp van die onderwyser, woorde wat in die stories, liedjies en rympies rym, bv luister en fluister\n– Identifiseer verskillende beginklanke in woorde.",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 7,
    text: "Kurrikulumdek king\nDatum voltooi\nKABV TEMA",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 8,
    text: "Kernkonsept e, vaardighede en waardes\nKurrikulumdek king\nDatum voltooi\nUitgebreide Aktiwiteite",
  },
  {
    term: 2,
    kind: "Kurrikulumdek king",
    weeks: "1-10",
    atpPage: 8,
    text: "– Skryf, met hulp van die onderwyser, ‘n onderskrif vir sy of haar tekening en lees terug wat geskryf is",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 9,
    text: "Vereiste voorkennis\nHulpmiddels (anders as ‘n handbook) om leer te bevorder\nAssessering vir leer (Informele Assessering)",
  },
  {
    term: 2,
    kind: "Vereiste voorkennis",
    weeks: "1",
    atpPage: 9,
    text: "Leerders is vertroud met die tema",
  },
  {
    term: 2,
    kind: "Vereiste voorkennis",
    weeks: "2",
    atpPage: 9,
    text: "Leerders is vertroud met die tema",
  },
  {
    term: 2,
    kind: "Vereiste voorkennis",
    weeks: "3",
    atpPage: 9,
    text: "Leerders is vertroud met die tema",
  },
  {
    term: 2,
    kind: "Vereiste voorkennis",
    weeks: "4",
    atpPage: 9,
    text: "Leerders is vertroud met die tema",
  },
  {
    term: 2,
    kind: "Vereiste voorkennis",
    weeks: "5",
    atpPage: 9,
    text: "Leerders is vertroud met die tema",
  },
  {
    term: 2,
    kind: "Vereiste voorkennis",
    weeks: "6",
    atpPage: 9,
    text: "Leerders is vertroud met die tema",
  },
  {
    term: 2,
    kind: "Vereiste voorkennis",
    weeks: "7",
    atpPage: 9,
    text: "Leerders is vertroud met die tema",
  },
  {
    term: 2,
    kind: "Vereiste voorkennis",
    weeks: "8",
    atpPage: 9,
    text: "Leerders is vertroud met die tema",
  },
  {
    term: 2,
    kind: "Vereiste voorkennis",
    weeks: "9",
    atpPage: 9,
    text: "Leerders is vertroud met die tema",
  },
  {
    term: 2,
    kind: "Vereiste voorkennis",
    weeks: "10",
    atpPage: 9,
    text: "Leerders is vertroud met die tema",
  },
  {
    term: 2,
    kind: "Assessering vir leer (Informele Assessering)",
    weeks: "1-10",
    atpPage: 9,
    text: "– Die aktiwiteite moet waargeneem en beoordeel word tydens die daaglikse Taalaktiwiteite\n– Alle vaardighede is nie nodig om ‘n assesseringsaktiwiteit te wees nie, maar die onderwyser moet verseker dat die leerlinge geleenthede kry om hierdie vaardighede mondelings en prakties te demonstreer.\n– Dit moet informeel en deurlopend gedoen word.\n– Gebruik ‘n kontrolelys vir assessering vir leer (Informele Assessering)",
  },
  {
    term: 2,
    kind: "Page text",
    weeks: "",
    atpPage: 10,
    text: "ASSESSERING: KWARTAAL 2\nASSESSERINGSPROGRAM\nDatum van\nVorm van Assesserings Telling Datum van\nKomponent Watter vaardighede moet geassesseer word voorgestelde\nassessering instrument (voorstel) voltooiing\nvoltooiing\n Reageer op eenvoudige mondelinge instruksies en vrae\n Wys na en benoem voorwerpe in die klaskamer of op prente na aanleiding van Rubriek 10\ninstruksies van onderwyser\nWaarneming/\nLuister en  Demonsteer ‘n basiese begrip van basiese verbale woordeskat wat geleer is\nprakties en Teen Week 9\nPraat gedurende die kwartaal bv.Te reageer in eenvoudige groetwyses en totsiens\nMondeling\n Sing eenvoudige liedjies en doen aksierympies Kontrolelys NVT\n Reageer op eenvoudige vrae\n Gebruik kort frases om hom-/haarself uit te druk met woordeskat wat aangeleer is\nNotas aan onderwyser:Alle vaardighede is nie veronderstel om ‘n assesseringsaktiwiteit te wees nie, maak egter seker dt u leerders daagliks tydens lesse geleenthede kry om die hierdie\nvaardighede te demonstreer. Teen Week 9 moet u die kontrolelys kan voltooi en reeds elke leerder ‘n punt kan gee vir twee vaardighede na aanleiding van die rubriek. Op SASAMS dui\nons slegs een punt aan vir Luister en Praat\n Klap op lettergrepe van bekende woorde\nRubriek 5\nWaarneming/\nKlanke Teen Week 9\nprakties en\nMondeling  Breek verbale sinne in woorde op deur op elke woord te klap\nMondeling\n Identifiseer van die rymwoorde in stories, liedjies en rympies Kontrolelys NVT\n Identifiseer verskillende beginklanke in woorde\nNotas aan onderwyser:Alle vaardighede is nie veronderstel om ‘n assesseringsaktiwiteit te wees nie, maak egter seker dt u leerders daagliks tydens lesse geleenthede kry om die hierdie\nvaardighede te demonstreer. Mondelinge Klankvaardighede sal waargeneem en geassesser word gedurende daaglikse aktiwiteite. Teen Week 9 moet u die kontrolelys kan voltooi en\nreeds elke leerder ‘n punt kan gee na aanleiding van die rubriek. Op SASAMS dui ons slegs een punt aan vir Klanke.\n Luister an reageer na aanleiding van ‘n storie wat vertel en gelees is.\nRubriek 10\n Sluit aan by refreine na herhaalde lees van ‘n teks\nLees Waarneming Teen Week 9\n Beantwoord eenvoudige vrae oor die storie of nie-fiksie teks\nMondeling en Mondeling\n Demonstreer-in opdrag van die onderwyser-dat die woordeskat in die storie verstaan Kontrolelys NVT\nword deur na die voorwerpe op die prente te wys.\nNotas aan onderwyser:Alle vaardighede is nie veronderstel om ‘n assesseringsaktiwiteit te wees nie, maak egter seker dt u leerders daagliks tydens lesse geleenthede kry om die hierdie\nvaardighede te demonstreer. Leerders sal waargeneem word volgens hulle leesvaardighede gedurende klasaktiwiteite. Teen Week 9 moet u elke leerder volgens die rubriek ‘n punt kan\ngee. Op SASAMS dui ons slegs een punt aan vir Lees.\n Teken ‘n prent van ‘n storie of rympie wat vertel is. Geskrewe\nSkryf Klaswerkboek NVT Teen Week 9\n Skryf ‘n onderskrif vir sy of haar tekening en lees terug wat geskryf is. werk\nNotas aan onderwyser: Skryvaardigehede moet waargeneem word tydens Gedeelde Leeslesse en teen Week 9 behoort ‘n kontrolelys voltooi te kan word na aanleiding van u\nwaarneming. Daar is geen formele skryfassessering en aanduiding op SASAMS nie.\nTOTALE PUNTE: Punte word op SASAMS aangedui. Die punt sal verwerk word na ‘n vlak van 1-7.\nASSESSERING VIR LEER : KNOTROLELYS OM TE GEBRUIK",
  },
  {
    term: 2,
    kind: "Page text",
    weeks: "",
    atpPage: 11,
    text: "LUISTER EN PRAAT KLANKE LEES SKRYF KOMMENTAAR\ne -r e n\nedeetee\nsnetp , s e ri\neegit osynnt o g\nsi riurnewaest in\nudfsuiri rarn\nadulieoetpee\nbeoerdetdsik\nngvseksner e d\nnnrepnirte\na is ealoain ovdo\nveeaeleepor\nprohgekeiia\niend /- n d in ddroea\nr le iargrto e a h\ngernmaoeonsprf\negeeotoboarvo\nbeshawwveees\ntgeegdi w y i\neaasimwndmrig s f\nswnjtinyanodry\nMerk met × or √ e re edoardr iuir\nsi at ieskele etovk\ne ts li esnpil ispavofs\nakToeenakdeokevri e\nb s . t s si lsisinskg\nnevig adkrnpin edeks\n‘ dbndfr or eeam - eert\nrreustlevvyrrd atea\ne o al seroatreonddw\nooiowbdrrerie n\nte w ta evpkrreentr o ur osog\nsrsnmet eoeeeswoku\nneayeyik v o is e is newfi n r\nolwwerumkwfdfsoie d t - ‘ e\naterti r ti ie ddneft\nmbkegibkeenonjmrsaiys\nereonseuekeoedetoyenre\neirikrrlddeafke\nDvdgSaGdBeIwIli DdwwBoSl\nLeerders se name\n1.\n2.\n3.\nASSESSERING VAN LEER: PUNTEBLAD\nLUISTER EN PRAAT KLANKE LEES KOMMENTAAR\nn\ne s ‘ s\ne ie ie iDenD\ngdddyNdaeN\nin wnvle\nlnAeA\neiakge\ndntnes. e n ld\nnaatyGbia\novkrid a G\nmsuewNeh\neeteInlrN\nddntNaneI\negreEvahD\ngaorte T a . A\ni dr odpnsaE\ndwreSeain\nuporLI pnsR\nMerk met × or √ ooewie peee\nveidrer e n\nnadegelei\ne vr ntndi RrerR\neiaapOeggf\nn -rdaoptt aneO\np e e - toReeerF\no e er sFGlry\nsrreeNnlbsS\nretsepppate k\ne si syvrrIorneC\neknweeLKereatLI\nuorewwAAdeevanAN\ngrmeirrTEprtitt ‘ T O\natdrooaois r a ui n\nesento ooOPlouto wlaOH\nR in DosvvTSKwLsSvTP\nDATUM\nPUNT 5 5 10 5 5 5 15\nLEERDERS SE NAME\n1.\n2.\n3.\nRUBRIEK VOORBEELDE",
  },
  {
    term: 2,
    kind: "Page text",
    weeks: "",
    atpPage: 12,
    text: "GRAAD 1 RUBRIEK: KWARTAAL 2\nLUISTER EN PRAAT\nAKTIWITEIT 1 2 3 4 5\nLeerder reageer op 4\nLeerder kan glad nie reageer op Leerder is huiwerig en onseker Leerder reageer op 3\nReageer op eenvoudige crae Leerder reageer op 2 eenvoudige vrae en verbale\ninstruksies sonder om om te reageer op instruksies eenvoudige vrae en verbale\nen verbale instruksies instruksies instruksies met selfversekerheid\nonderwyseres te vra nie weens taal tekortkominge instruksies met selfversekerheid\nen sonder enige huiwering\nAKTIWITEIT 1 2 3 4 5\nWys na en benoem Leerder kan akkuraat, na 3-4 Leerder kan akkuraat, na 5-6 Leerder kan akkuraat, na 7-8 Leerder kan akkuraat, na 7-8\nLeerder kan na 1-2 objekte wys\nvoorwerpe in die klaskamer objekte wys in die klaskamer of objekte wys in die klaskamer of objekte wys in die klaskamer of objekte wys in die klaskamer of\nin die klaskamer met hulp\nof in ‘n prent in ‘n prent, en dit ook benoem in ‘n prent, en dit ook benoem in ‘n prent, en dit ook benoem in ‘n prent, en dit ook benoem\nKLANKE\nAKTIWITEIT 1 2 3 4 5\nProbeer die lettergrepe klap van Probeer die lettergrepe klap van Kan 3 woorde se lettergrepe\nKan 4 woorde se lettergrepe\nKlap die lettergrepe van Leerder kan nie die lettergrepe 1-4 woorde soos geleer by die 2-4 woorde soos geleer by die onafhanklik en korrek klap soos\nonafhanklik, korrek en met\nbekende woorde (4 woorde) klap sonder die hulp nie onderwyseres maar laat 2-3 onderwyseres maar laat slegs aangeleer deur die\nselfvertroue klap\nlettergrepe uit een lettergreep uit onderwyseres\nLEES\nAKTIWITEIT 1 2 3 4 5\nKan effektief luister en reageer\nLuister en reageer effektief en\nProbeer om te luister na die op die storie wat vertel of Luister en reageer effektief en\nLuister en reageer effektief op Het hulp en leiding van die akkuraat na die storie wat vertel\nonderwyseres en reageer slegs voorgelees is maar die korrek na die storie wat vertel of\n‘n storie wat vertel of onderwyseres nodig om korrek of voorgelees is en sluit aan by\nop ‘n gedeelte van die storie onderwysres moet leerder lei voorgelees is deur die\nvoorgelees is te reageer op storie die “lees” soos dit vertel en\nwat vertel of voorgelees is met gebare om beter te onderwyseres\nvoorgelees word\nverstaan\nAKTIWITEIT 1 2 3 4 5\nSluit onafhanklik aan, met ritme,\nBenodig hulp en leiding van die Sluit onafhanklik aan, met ritme,\nProbeer aansluit by die refreine Kan wel aansluit by die refreine by die refreine na herhaalde\nSluit aan by refreine na onderwysres om aan te sluit by by die refreine na herhaalde\nsoos gedemonstreer deur die soos gedemonstreer deur die lees van die teks deur die\nherhaalde frases in ‘n teks refreine soos gedemonstreer lees van die teks deur die\nonderwyseres. onderwyseres. onderwyseres en lewer ook eie\ndeur die onderwysres onderwyseres.\nbydrae en voorstelle.",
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
  {
    area: "Missing plan",
    issue:
      "On the DBE page the 'Afrikaans FAL (Term 4)' link for Grade 1 gives this same Term 2 file, so there is no Grade 1 Afrikaans Eerste Addisionele Taal Term 4 plan to load. A teacher or the DBE may have it.",
    where: "Term 4",
    decision:
      "Founder, 11 December 2026: Term 4 is filled from the KABV book (Afrikaans Eerste Addisionele Taal, Graad 1-3, 2011) until the DBE publishes the plan.",
  },
  {
    area: "Not copied",
    issue:
      "On page 3 the 'Liedjie/Rympie' (song and rhyme) row is printed with small tables lying on top of each other, so the words cannot be read reliably. This row is not copied; a teacher should copy it from the printed plan.",
    where: "Term 2, page 3",
  },
];
