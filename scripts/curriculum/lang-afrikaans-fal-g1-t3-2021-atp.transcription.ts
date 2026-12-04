/**
 * Word-for-word transcription of the 2021 Revised Annual Teaching Plan: Afrikaans First Additional Language: Grade 1, Term 3
 * (Afrikaans Eerste Addisionele Taal), from docs/sources/2021_ATP_Afrikaans_FAL_Grade_1_Term_3.pdf.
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
    "2021 Revised Annual Teaching Plan: Afrikaans First Additional Language: Grade 1, Term 3",
  documentVersion: "2021 revised ATP",
  documentYear: 2021,
  documentFile: "docs/sources/2021_ATP_Afrikaans_FAL_Grade_1_Term_3.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsFP.aspx",
  subject: "Afrikaans Eerste Addisionele Taal",
  subjectCode: "AFRFAL",
  grade: 1,
};

const HOURS = "Not given per topic (see the topic note)";

export const TOPICS: TopicRow[] = [
  {
    code: "AFRFAL-G1-T3-01",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Voorgestelde tema",
    atpPages: "2",
    objectives: [
      { concept: "Week 1", text: "In en om die dorp", atpPage: 2 },
      { concept: "Week 2", text: "In en om die dorp", atpPage: 2 },
      { concept: "Week 3", text: "Werk saam", atpPage: 2 },
      { concept: "Week 4", text: "Werk saam", atpPage: 2 },
      { concept: "Week 5", text: "Klere", atpPage: 2 },
      { concept: "Week 6", text: "Klere", atpPage: 2 },
      { concept: "Week 7", text: "Lees is lekker", atpPage: 2 },
      { concept: "Week 8", text: "Lees is lekker", atpPage: 2 },
      { concept: "Week 9", text: "Hou my lyfie gesond en veilig", atpPage: 2 },
      { concept: "Week 10", text: "Hou my lyfie gesond en veilig", atpPage: 2 },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G1-T3-02",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LUISTER EN PRAAT",
    atpPages: "2-4",
    note: "– Begin deur te groet\n– Liedjie/rympie\n– Vra ‘n oop vraag (‘n vraag met geen verkeerde antwoord nie)\n– Tema woordeskat van die dag\n– Sigwoorde",
    objectives: [
      {
        concept: "Week 1",
        text: "-Groet die leerders in Afrikaans\n“Goeie more klas”\n-Leerders groet terug\n“Goeie more\nJuffrou”\n-Groet maat langs hom.\n“Goeie more\nJayden”\n-Ook te vra: “Hoe gaan dit met jou?”\n-Antw: “Met my gaan dit goed/sleg”\nBespreek en oefen wyses om te groet tydens Covid-tyd\n*Raak met elmboë aan mekaar\n*Waai en glimlag *Raak met voete aan mekaar\n* Wys met duimpie na bo (sharp)\n*Knip met een ogie\nOefen voorstelle van leerders ook",
        atpPage: 2,
      },
      {
        concept: "Week 2",
        text: "-Groet die leerders in Afrikaans\n“Goeie more klas”\n-Leerders groet terug\n“Goeie more\nJuffrou”\n-Groet maat langs hom.\n“Goeie more\nJayden”\n-Ook vriend te komplimenteer: “Jy lyk mooi/gelukkig/hart seer/vandag”\n(Ook goeie maniere om mense te groet waarmee jy nie vriende is nie)\nDoen ‘n wyse om te groet tydens Covid-tyd",
        atpPage: 2,
      },
      {
        concept: "Week 3",
        text: "Groet die leerders in Afrikaans\n“Goeie more klas”\n-Leerders groet terug “Goeie more Juffrou”\n-Juf groet wanneer huis toe gaan: “Totsiens Klas ”\n-Leerders groet juffrou: “Totsiens juffrou”\nDoen ‘n wyse om te groet tydens Covid-tyd",
        atpPage: 2,
      },
      {
        concept: "Week 4",
        text: "Groet die leerders in Afrikaans\n“Goeie more klas”\n-Leerders groet terug “Goeie more Juffrou” Ook te vra: “Hoe gaan dit met jou?”\n-Antw: “Met my gaan dit goed/sleg”\n-Juf groet wanneer huis toe gaan: “Totsiens Klas ”\n-Leerders groet juffrou: “Totsiens juffrou”\nDoen ‘n wyse om te groet tydens Covid-tyd",
        atpPage: 2,
      },
      {
        concept: "Week 5",
        text: "Groet die leerders in Afrikaans\n“Goeie more klas”\n-Leerders groet terug “Goeie more Juffrou” Ook te vra: “Hoe gaan dit met jou?”\n-Antw: “Met my gaan dit goed/sleg”\n-Juf groet wanneer huis toe gaan: “Totsiens Klas ”\n“Mooi loop”\n-Leerders groet juffrou: “Totsiens juffrou”\n“Mooi loop juffrou”\nDoen ‘n wyse om te groet tydens Covid-tyd",
        atpPage: 2,
      },
      {
        concept: "Week 6",
        text: "Groet die leerders in Afrikaans\n“Goeie more klas”\n-Leerders groet terug\n“Goeie more\nJuffrou”\n-Groet maat langs hom.\n“Goeie more\nJayden”\n-Vra maat:\nHoe gaan dit met jou?”\n-Maat moet antw:\nMet my gaan dit goed/sleg”\nRuil rolle om\nJuf groet wanneer huis toe gaan: “Totsiens Klas ”\n“Mooi loop”\nLeerders groet juffrou: “Totsiens juffrou”\n“Mooi loop juffrou”\nCovid-groet wyse",
        atpPage: 2,
      },
      {
        concept: "Week 7",
        text: "Groet die leerders in Afrikaans\n“Goeie more klas”\n-Leerders groet terug\n“Goeie more\nJuffrou”\n-Groet maat langs hom.\n“Goeie more\nJayden”\nOok vriend te komplimenteer: “Jy lyk mooi/gelukkig/hart seer/vandag”\n-Juf groet wanneer huis toe gaan: “Totsiens Klas ”\n“Stuur groete”\n-Leerders groet juffrou: “Totsiens juffrou”\n“Dankie juffrou ek sal”\nCovid-groet wyse",
        atpPage: 2,
      },
      {
        concept: "Week 8",
        text: "Groet die leerders in Afrikaans\n“Goeie more klas”\n-Leerders groet terug\n“Goeie more\nJuffrou”\n-Groet maat langs hom.\n“Goeie more\nJayden”\nVra maat:\nHoe gaan dit met jou?”\n-Maat moet antw:\nMet my gaan dit goed/sleg”\nRuil rolle om\nJuf groet wanneer huis toe gaan: “Totsiens Klas ”\n“Stuur groete”\n-Leerders groet juffrou: “Totsiens juffrou”\n“Dankie juffrou ek sal”\nCovid-groet wyse",
        atpPage: 2,
      },
      {
        concept: "Week 9",
        text: "Groet die leerders in Afrikaans\n“Goeie more klas”\n-Leerders groet terug “Goeie more Juffrou”\n-Groet maat langs hom.\n“Goeie more Jayden”\n-Vra maat:\nHoe gaan dit met jou?”\n-Maat moet antw: Met my gaan dit goed/sleg”\nRuil rolle om\nJuf groet wanneer huis toe gaan:\n“Totsiens Klas ”\n“Mooi loop”\nLeerders groet juffrou: “Totsiens juffrou”\n“Mooi loop juffrou”\nCovid-groet wyse",
        atpPage: 2,
      },
      {
        concept: "Week 10",
        text: "Groet die leerders in Afrikaans\n“Goeie more klas”\n-Leerders groet terug “Goeie more Juffrou”\n-Groet maat langs hom.\n“Goeie more Jayden”\n-Vra maat:\nHoe gaan dit met jou?”\n-Maat moet antw: Met my gaan dit goed/sleg”\nRuil rolle om\nJuf groet wanneer huis toe gaan:\n“Totsiens Klas ”\n“Mooi loop”\n“Stuur groete tuis”\nLeerders groet juffrou: “Totsiens juffrou”\n“Dankie juffrou ek sal”\nCovid-groet wyse",
        atpPage: 2,
      },
      {
        concept: "Week 1 (Liedjie/Rympie)",
        text: "Liedjie:\nLirieke | Aksies\nDie wiele van die bus gaan om en om (3x) Die wiele van die bus gaan om en om al deur die stad. | Rol met arms voor bors\nDie deur van die bus gaan oop en toe (3X) Die deur van die bus gaan oop en toe al deur die stad | Swaai arm van buite na binne en klap voor lyf\nDie mense klim in die bus(3x) die mense klim in die bus, al deur die stad | Tree vorente van laag na hoog\nOns almal gaan winkels toe, (3x) Ons almal gaan winkels toe in die grote stad. | Wys ritmies na plekke\n(gebaseer wheels of t | op: The he bus)",
        atpPage: 3,
      },
      {
        concept: "Week 2 (Liedjie/Rympie)",
        text: "Liedjie:\nLirieke | Aksies\nGroen lig, groen lig wat sȇ jy? Groen lig sȇ jy mag maar ry | Hande in die sye Wys soos verkeer s man om te ry\nGeel lig geel lig Wat sȇ jy? Geel lig sȇ jy moet stadiger ry | Hande in die sye Wys soos verkeer s man met een wys vinger\nRooi lig Rooi lig wat sȇ jy? Rooi lig sȇ STOP STOP vir my | Hande in die sye Wys soos verkeer s man met beide hande om te stop\n(gebaseer Groen lig, G Rooi lig van Nel Hauptfl youtube) | op eel lig, Marthie eisch-\n)",
        atpPage: 3,
      },
      {
        concept: "Week 3 (Liedjie/Rympie)",
        text: "Rympie\nLirieke | Aksies\nJuffrou sȇ ons moet ‘n maatjie hȇ | Rol met arms bo- oor mekaar voor die bors\nwant om saam te werk maak ons sterk | Swaai met arms bymekaa r heen en weer voor gesig soos ruitveers\nons sal ook baie vinniger werk by die skool en by die kerk. | Klap hande voor bors soos wanneer simbale geslaan word (2x)",
        atpPage: 3,
      },
      {
        concept: "Week 4 (Liedjie/Rympie)",
        text: "Liedjie\nLirieke | Aksies\nOns moet af stof (2x) | Afstof beweging eers bo dan onder\nvee en mop (2x) | vee beweging eers links dan regs\nGou is al die werkies (2x) | Tik op arm waar horlosie gewoonli k is\nalles op (2x) | Alles - maak ogies toe met handjies op-vat handjies weg van ogies af.\n(gebaseer Jakob) | op; Vader",
        atpPage: 3,
      },
      {
        concept: "Week 5 (Liedjie/Rympie)",
        text: "Liedjie\nLirieke | Aksies\nHoedjie serpie, hemp en broek (3x) | Wys bo kop en wys om nek Pluk aan eie hemp en trek aan broek\nHoedjie, serpie, hemp en broek | Wys bo kop en om nek Pluk aan eie hemp en trek aan broek\nOns almal dra warm klere. | Wys na almal en slaan eie arms om sy eie lyfie en gee self ‘n drukkie\n(gebaseer skouers, kn tone) | op Kop en ieë en",
        atpPage: 3,
      },
      {
        concept: "Week 6 (Liedjie/Rympie)",
        text: "Liedjie\nLiriek e | Aksies\nOns koop ons koop so deur die stad my pa en ma en ekke stap Ons sakke Is vol En ons harte is bly want ons het mooi klere gekry | Twee leerders maak ‘n dakkie en ander stan in ‘n ry en stap onder deur die dakkie Met laaste reel gaan arms van die dakkie af en vang die leerder onder die dakkie vas en vra die leerder watter klere het hy gekoop.\n(gebase Koljand Koljand die bos | er op er, er so deur )",
        atpPage: 3,
      },
      {
        concept: "Week 7 (Liedjie/Rympie)",
        text: "Liedjie\nLirieke | Aksies\nJan Pieriewi et (3x) lees boek | Wys lees boek\nwant as jy hom soek | Wys met bak hand bo oë en soek\nsit in hy in die hoek | Wys na ‘n hoek in die klas\nons mag hom nie pla | Maak nee met\nen ons mag nie vrae vra | wysvin ger\n(gebaseer Jan Pierie | op) wiet)",
        atpPage: 3,
      },
      {
        concept: "Week 8 (Liedjie/Rympie)",
        text: "Liedjie\nLirieke | Aksies\nKoerant e en tydskrifte | Klap hande op elke woord\nkan ek lees | wys lees aksie\nWant ek wil | Wys na self\ngraag slim wees | wys na kop\nkyk al die woorde | Wys beweg ende vinger s\nGroot en klein | Wys met twee vinger s klein en groot\ndis moielik om te lees | maak groot ogies\nmaar ek wil slim wees | Wys fermer na kop\n(gebaseer Incy Wincy | op Spider)",
        atpPage: 3,
      },
      {
        concept: "Week 9 (Liedjie/Rympie)",
        text: "Liedjie\nLirieke | Aksies\nWielie Wielie Walie | Rol met arms bo- oor mekaar voor die bors\nDie apie ry op sy balie | Swaai met arms bymekaa r heen en weer voor gesig soos ruitveers\nTjoef tjaf daar val hy af | Klap hande voor bors soos wanneer simbale geslaan word (2x)\nWielie Wielie Walie | Rol met arms bo- oor mekaar voor die bors\n(gebaseer Wielie Wal | op Wielie ie)",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Liedjie/Rympie)",
        text: "Liedjie\nLirieke | Aksies\nHierdie is my lyfie klein | Begin met hande- klap dan op knieë, beurteli ngs op die lettergre pe van die woorde\nen daarom pas ek hom mooi op | Wys hartjie met handh=j ies voor bors\nNiemand mag tog aan hom raak | Wys nee met vinger\nWant Liewe Jesus het hom gemaak | Wys bo in die lug\nJa ek is kosbaar (3x) | Hak in by maatjie en dans in die rondte, na elke sin ruil en dans ander kant om\nWant Jesus het my gemaak. | Staan stil en wys na bo\n(gebaseer op loves me) | : Jesus",
        atpPage: 3,
      },
      {
        concept: "Week 1 (Vraag van die dag)",
        text: "Wat is die belangrikste plek in julle stad?\n-Hoe kom jy in die stad?\n-Watter plek is die belangrikste/on belangrikste in die stad?",
        atpPage: 3,
      },
      {
        concept: "Week 2 (Vraag van die dag)",
        text: "Waar voel jy veilig?\nWat is veilig/onveilig in en om die huis?\nWat is veilig/onveilig in die stad?",
        atpPage: 3,
      },
      {
        concept: "Week 3 (Vraag van die dag)",
        text: "Wie hou daarvan om in ‘n groep te werk?\nWie sal jy vra om jou te help?",
        atpPage: 3,
      },
      {
        concept: "Week 4 (Vraag van die dag)",
        text: "Het jy ‘n spesiale takie by die huis?\nWatter werk is lekker/nie lekker nie",
        atpPage: 3,
      },
      {
        concept: "Week 5 (Vraag van die dag)",
        text: "Wat is jou gunsteling kleur?\nVan watter klere hou jy?",
        atpPage: 3,
      },
      {
        concept: "Week 6 (Vraag van die dag)",
        text: "Wie koop jou klere?\nSaam met wie koop jy klere?\nWaar koop julle klere?\nWatter klere hou jy van om te koop?",
        atpPage: 3,
      },
      {
        concept: "Week 7 (Vraag van die dag)",
        text: "Hou jy van lees?\nSaam met wie lees jy?\nHet jy ‘n gunsteling boek?",
        atpPage: 3,
      },
      {
        concept: "Week 8 (Vraag van die dag)",
        text: "Wat kan jy lees?\nWaar kan jy lees?",
        atpPage: 3,
      },
      {
        concept: "Week 9 (Vraag van die dag)",
        text: "Het jy al fiets gery?\nHet jy al geval? Het jy seer gekry?",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Vraag van die dag)",
        text: "Was jy al bang vir iemand?\nDink jy, jy het ‘n gesonde lyfie?",
        atpPage: 3,
      },
      {
        concept: "Week 1 (Voorgestelde woordeskat)",
        text: "vervoer, stad, taxi, kar, bus, fiets, verkeer, ry, straat, winkels, verkeerslig, stopstraat, verkeerstekens, veilig, polisie, metropolisie, pendelaar, busstop, taxi staanplek, passasier, betaal, bestuurder, lisensie, nommerplaat, tyd, vensters, koop, verkoop, plekke, kliniek, boete, vinnig, haastig, spoedgrens",
        atpPage: 4,
      },
      {
        concept: "Week 2 (Voorgestelde woordeskat)",
        text: "veilig, onveilig, bang, gevaarlik, alleen, donker, bekommer, saam, plekke, vreemdelinge, skelms, telefoon nommer, adres,",
        atpPage: 4,
      },
      {
        concept: "Week 3 (Voorgestelde woordeskat)",
        text: "vra, saam, help, vriendelik, geduld, span, werk, beter, beste, spanwerk, klas, klasmaats, reuse, trek, stoot, vinnig, taak, hande, beurte, wag, sterk, slim, groot,klein, sukkel, moeilik,maklik, goed, idees, verkeerd, reg, probleem, asseblief, dankie",
        atpPage: 4,
      },
      {
        concept: "Week 4 (Voorgestelde woordeskat)",
        text: "plig, taak, skrop, vee, afstof, suig, was, regmaak, stukkend, versamel, bymekaar, ry, lys, vuil, vuiler, vuilste, deurmekaar, skoon, skoner, skoonste, opruim, fluks, lui, een, paar, lank, kort, maklik, moeilik, swaar, lig, bo, onder, binne, buite, langs, mooi,hoog, laag",
        atpPage: 4,
      },
      {
        concept: "Week 5 (Voorgestelde woordeskat)",
        text: "rooi, geel, blou, groen, oranje, bruin, swart, wit, pers, pienk, hard, sag, hemp, broek, bloes, rok, romp, trui, baadjie, sak, dra, aantrek, uit trek, mou, kous, skoen, sandaal, tekkie, knope, rits, kraag, veter, sool, stewel, hoed, pet, gordel, kort, lank, dik, mooi, warm, koud,dun,wol, katoen, nat, droog, uniform",
        atpPage: 4,
      },
      {
        concept: "Week 6 (Voorgestelde woordeskat)",
        text: "koop, betaal, prys, kwitansie,sak, opgewonde, bly, voel, sien, geld, baie, min, note, munte, kaart, beursie, winkel, naam, hou van, hou nie van, groot, klein, kassier, winskopie, venster, advertensie, aanpas, gordyn,",
        atpPage: 4,
      },
      {
        concept: "Week 7 (Voorgestelde woordeskat)",
        text: "pa, ma, vriend, ouma, oupa, tannie, oom, boetie, sussie, lees, boek, prente, buite, binne, voorblad, blaaie, papier, prente, hard, sag, groot, klein, naam, skrywer, wonder, lekker, geniet, blaai, wys, raai, begin, middel, einde, dik, dun, baie, min, meeste, minste, rak, boekrak, biblioteek, uitneem, bȇre, voel, rustig, besig,rus,",
        atpPage: 4,
      },
      {
        concept: "Week 8 (Voorgestelde woordeskat)",
        text: "koerant, boek, tydskrif, Bybel, telefoon, toep (app), data, aflaai, grappies, brief, advertensie, naamkaarte, name, winkels, kos, kamer, bed, bank, stoel, mat, biblioteek, kar, moeilik, maklik, kyk, sag, hard, letters, woorde, prente, foto’s, sport, storie, skryf, toe, oop, baie, min, stadig, vinnig, nuwe, oud, oppas, soek",
        atpPage: 4,
      },
      {
        concept: "Week 9 (Voorgestelde woordeskat)",
        text: "lyfie, liggaam, fiets, trap, ry, rem, skopfiets, wiele, veilig, beskerm, sit,val, ongeluk, seer, bloed, breek, kraak, been, knie, was, seep, kop, dra, valhelm, handvatsels, remme, klokie, lig, speke, sitplek, oefening, moeg, stadig, vinnig, maklik, moeilik, balans, gesond, siek, slaap, moeg, wakker, brein, skoon, ruik, voel, sweet, op, af, pleister, gips, dokter, apteek,",
        atpPage: 4,
      },
      {
        concept: "Week 10 (Voorgestelde woordeskat)",
        text: "vreemdeling, bang, moenie, mag nie, skelm, veilig, voel, ongemaklik, drukkie, vermy, skree, groet, praat, vertel, nee, ja, geheim, sȇ, wys, voel, ongemaklik, verkeerd, reg, eet, drink, water, sap, groente, vrugte, rus, slaap, siek, gesond, medisyne, baie, min, gif, was, spoel,",
        atpPage: 4,
      },
      { concept: "Week 1 (Sigwoorde)", text: "ry, taxi, bus, stad, oral", atpPage: 4 },
      { concept: "Week 2 (Sigwoorde)", text: "veilig , onveilig, saam, alleen,", atpPage: 4 },
      { concept: "Week 3 (Sigwoorde)", text: "help, hier, asseblief, beurt", atpPage: 4 },
      { concept: "Week 4 (Sigwoorde)", text: "hulle, werk, trek, stoot, lui, fluks", atpPage: 4 },
      { concept: "Week 5 (Sigwoorde)", text: "aan, uit, rok, hemp, broek,kleur", atpPage: 4 },
      { concept: "Week 6 (Sigwoorde)", text: "koop, klere, betaal", atpPage: 4 },
      { concept: "Week 7 (Sigwoorde)", text: "lees, boek, wil, blaai", atpPage: 4 },
      { concept: "Week 8 (Sigwoorde)", text: "kyk, oop, toe, binne, buite", atpPage: 4 },
      { concept: "Week 9 (Sigwoorde)", text: "fiets, sit, op, af, trap", atpPage: 4 },
      { concept: "Week 10 (Sigwoorde)", text: "vertel, voel, eet, rus, nee, ja", atpPage: 4 },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G1-T3-03",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LEES",
    atpPages: "5",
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
    code: "AFRFAL-G1-T3-04",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "KLANKE",
    atpPages: "6-7",
    objectives: [
      {
        concept: "Week 1",
        text: "Doen hersiening van die klanke , vir die volgende twee dae, wat geleer is in Kwartaal 2 j jaag, jas, jy, julle, jag, jonk, Jan, jok, ja, jakkals, juffrou\nSTEL DIE /j / RYMPIE BEKEND\n/j/j/ Jan jaag vining verby.\n/j/ “Jy gaan ‘n boete kry”\n/j/ Julle mag nie so ry”\n/j/j/ Skree die jong Jorné.\nOnderwyser stel nuwe klank en woorde bekend\nIdentifiseer die woorde wat rym: verby / kry ry / Jorné",
        atpPage: 6,
      },
      {
        concept: "Week 2",
        text: "Doen hersiening van die klanke en woorde, reeds geleer i in, is, ink, iglo lig, sit, dit, vir, vis, rits, bid\nSTEL DIE /i / RYMPIE BEKEND\n/i/ In die hoekie /i/ is dit donker /i/ Is dit veilig? bring die lig ek kan nie sien nie.\nDifferensieer tussen die j-klank en i-klank\nKlap die lettergrepe van bekende woorde van rympie of sigwoorde",
        atpPage: 6,
      },
      {
        concept: "Week 3",
        text: "Doen hersiening van die klanke en woorde, reeds geleer m maan. Maat, man,mooi, met, ma som, saam,om\nSTEL DIE /m / RYMPIE BEKEND\n/m/m/m/m/ My maat speel saam met my\n/m/m/ maar sy moet ook saam opruim.\n/m/m/ My ma sȇ ons kan ‘n sterretjie kry\n/m/ omdat ons so mooi opruim.\nKlap die lettergrepe van bekende woorde van rympie of sigwoorde",
        atpPage: 6,
      },
      {
        concept: "Week 4",
        text: "Doen hersiening van die klanke en woorde, reeds geleer u bus, hut, bul, vul, brug, rug, fluks, mus\nSTEL DIE /u/ FRASE BEKEND\nDie bus ry oor die brug, verby die vul en die bul tot by die hut. Die son skyn op my rug terwyl ek my mus opsit. Ek gaan nou fluks wees en die hut skoonmaak.\nDifferensieer tussen die m-klank en u-klank\nBou woorde met klanke reeds gedoen",
        atpPage: 6,
      },
      {
        concept: "Week 5",
        text: "Doen hersiening van die klanke en woorde, reeds geleer d dans, doen, dat donker, dak, das, dit, die, daar\nSTEL DIE /d / RYMPIE BEKEND\n/d/d/ Die danser pas\n‘/d/ n das\n/d/ by sy dansklere aan\n/d/ Die ligte gaan aan\n/d/d/d/d en hy dans dat die stof so staan.\nDifferensieer tussen die d-klank en u-klank\nBou woorde met klanke reeds gedoen\nIdentifiseer die woorde wat rym: pas / das aan / staan / gaan by / hy / sy",
        atpPage: 6,
      },
      {
        concept: "Week 6",
        text: "Doen hersiening van die klanke en woorde, reeds geleer y ys, yster, ry, bly, hy. sy, jy, kry, ly\nSTEL DIE /y / RYMPIE BEKEND.\nOns ry om klere te gaan kry met mamma aan my sy is ek sommer baie bly.\nDifferensieer tussen die d-klank en y-klank\nBou woorde met klanke reeds gedoen",
        atpPage: 6,
      },
      {
        concept: "Week 7",
        text: "Doen hersiening van die klanke en woorde, reeds geleer x x-strale, xilofoon, xhosa\nSTEL DIE /x /FRASE BEKEND\nIn die Storieboek, speel die Xhosa seun speel die xilofoon nadat hulle x-strale geneem het.\nDifferensieer tussen die y-klank en x-klank\nBou woorde met klanke reeds gedoen",
        atpPage: 6,
      },
      {
        concept: "Week 8",
        text: "Doen hersiening van die klanke en woorde, reeds geleer c\nConnie, Coca-Cola\nSTEL DIE /c /RYMPIE BEKEND\n/c/c/ Connie en Cornel\n/c/c/ het ‘n Coca-Cola bestel\nVerduidelik die funksie van -s tydens die bekendstelling van meervoude tafel-tafels arm-arms maat-maats besem-besems piering-pierings",
        atpPage: 6,
      },
      {
        concept: "Week 9",
        text: "Doen hersiening van die klanke en woorde, reeds geleer f fiets, fiks, fluks, fyn, foto, fees vyf, kuif, lyf, skuif, stof, stoof\nSTEL DIE /f/ RYMPIE BEKEND\n/f/ Filo is vyf met ‘n wip kuif\n/f/ f/ hy is super fiks van al die fietsry /f/ hy is so bly hy het ‘n fiets gekry.\nDoen hersiening van die meervoud (-s) van woorde\nDifferensieer tussen die c-klank en f-klank\nBou woorde met klanke reeds gedoen",
        atpPage: 6,
      },
      {
        concept: "Week 10",
        text: "Doen hersiening van die klanke en woorde reeds geleer\n(a,s,l,v,o,p,g,r,h,e, b,w,k;j;I;m;u;d;y;x; c;f) t tand, toffie, trek, tang, tannie, sit, uit, met, dit, totdat\nSTEL DIE /t/ FRASE BEKEND\nDaar sit ‘n toffie tussen die tannie se tande vas, die tandarts trek dit met ‘n tang, totdat dit uit is\nDifferensieer tussen die t-klank en f-klank\nBou woorde met klanke reeds gedoen",
        atpPage: 6,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G1-T3-05",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "SKRYF",
    atpPages: "7-8",
    note: "Onthou om altyd eers die skryf op die bord te modelleer",
    objectives: [
      {
        concept: "Week 3",
        text: "Ek werk goed saam met…..\nLeerders teken:\n- Die persoon saam met wie hulle graag saam wil werk",
        atpPage: 7,
      },
      {
        concept: "Week 4",
        text: "My vriend en ek…..\nLeerders teken: -Waar hulle saam met ‘n vriend gewerk het.",
        atpPage: 7,
      },
      {
        concept: "Week 5",
        text: "Ek dra graag….\nLeerders teken: -Die klere waarvan hulle hou om te dra.\nHelp leerders om ‘n lys op te stel van hul voorkeur klere",
        atpPage: 7,
      },
      {
        concept: "Week 9",
        text: "My lyfie is gesond wanneer….\nLeerders teken: -Wat hulle doen om hulle lyfie gesond te hou\n-Maak ‘n lys van gesonde kos",
        atpPage: 7,
      },
      {
        concept: "Week 10",
        text: "Ek vetrou…..\nLeerders teken: -Teken iemand wat hulle NIE kan vertrou nie.",
        atpPage: 7,
      },
      {
        concept: "Week 1",
        text: "Ek gaan na…..\nLeerders teken: -‘n Gunsteling plek om te besoek in die stad",
        atpPage: 7,
      },
      {
        concept: "Week 2",
        text: "Ek gaan dorp toe.\nLeerders teken: -Waar hulle stad toe gaan",
        atpPage: 7,
      },
      {
        concept: "Week 6",
        text: "Ek wil…..koop by die winkel.\n.\nLeerders teken: - Wat hulle graag wil koop wanneer hulle klere gaan koop.\nHelp leerders om ‘n lys op te stel",
        atpPage: 7,
      },
      {
        concept: "Week 7",
        text: "Ek wil ‘n storie lees oor...\nLeerders teken: -Die storie wat hulle graag wil hoor",
        atpPage: 7,
      },
      {
        concept: "Week 8",
        text: "Ek lees graag saam met…..\n.\nLeerders teken: -die persoon saam wie hulle graag lees",
        atpPage: 7,
      },
      {
        concept: "Week 1 (Uitgebreide Aktiwiteite)",
        text: "-Knip prente uit tydskrifte om eie stad te plak. -Teken paaie met ‘n busstop en taxi staanplek -Plekke se name kan geplak word of afskryf met juffrou wat voorskryf",
        atpPage: 8,
      },
      {
        concept: "Week 2 (Uitgebreide Aktiwiteite)",
        text: "-Maak ‘n lys van dinge wat gevaarlik is deur dit as prente onder mekaar te plak -Onderwyser kan opskrif en byskrifte op bord skryf\n-kan noodnommer van polisie skryf",
        atpPage: 8,
      },
      {
        concept: "Week 3 (Uitgebreide Aktiwiteite)",
        text: "-Kan naam van die persoon afskryf",
        atpPage: 8,
      },
      {
        concept: "Week 4 (Uitgebreide Aktiwiteite)",
        text: "-Teken watter takies hulle by die huis verantwoordelik is -Gee terugvoer aan die klas\n-Tel hoeveel het dieselfde takies -Gesels oor wat gebeur indien hulle dit nie doen nie.",
        atpPage: 8,
      },
      {
        concept: "Week 5 (Uitgebreide Aktiwiteite)",
        text: "-Kan klere ontwerp en inkleur op sjambloon klere\n-Die kleurvolle klere uitknip -Plak op karton figuur\n-Hou mode parade met die aangetrekte figure",
        atpPage: 8,
      },
      {
        concept: "Week 6 (Uitgebreide Aktiwiteite)",
        text: "-Knip name van bekende winkels uit\n- Onderwyser kan opskrif en byskrifte op bord skryf -Merk by watter hulle graag koop\n-Juffrou maak datakaart om vas stel watter winkel die gewildste is in die klas",
        atpPage: 8,
      },
      {
        concept: "Week 7 (Uitgebreide Aktiwiteite)",
        text: "-Maak eie storieboek deur prente te plak in ‘n gevoude boekie vorm met elke geleentheid wat hulle kry",
        atpPage: 8,
      },
      {
        concept: "Week 8 (Uitgebreide Aktiwiteite)",
        text: "-Kry geleentheid om eie geplakte storie te vertel vir klas tydens lees aktiwiteite",
        atpPage: 8,
      },
      {
        concept: "Week 9 (Uitgebreide Aktiwiteite)",
        text: "-Maak inkopielys deur produkte onder mekaar te plak en te nommer -Onderwyser kan opskrif en byskrifte op bord skryf\n-Gesonde kos met groen te omkring -Ongesonde kos met rooi te omkring",
        atpPage: 8,
      },
      {
        concept: "Week 10 (Uitgebreide Aktiwiteite)",
        text: "-Prent in ‘n koevertjie te sit en toe te plak\n-Skryf eie naam buite op die koevert.\n-Pos die prent in ‘n spesiale posbus wat net juffrou kan oopmaak om te lees.",
        atpPage: 8,
      },
      {
        concept: "Week 1 (Hulpmiddels)",
        text: "Grootboeke Flitskaarte Prente\nPlakate Leesboeke",
        atpPage: 8,
      },
      {
        concept: "Week 2 (Hulpmiddels)",
        text: "Grootboeke Flitskaarte Prente\nPlakate Leesboeke",
        atpPage: 8,
      },
      {
        concept: "Week 3 (Hulpmiddels)",
        text: "Grootboeke Flitskaarte\nPrente\nPlakate Leesboeke",
        atpPage: 8,
      },
      {
        concept: "Week 4 (Hulpmiddels)",
        text: "Grootboeke Flitskaarte\nPrente\nPlakate Leesboeke",
        atpPage: 8,
      },
      {
        concept: "Week 5 (Hulpmiddels)",
        text: "Grootboeke Flitskaarte\nPrente\nPlakate Leesboeke",
        atpPage: 8,
      },
      {
        concept: "Week 6 (Hulpmiddels)",
        text: "Grootboeke Flitskaarte Prente\nPlakate Leesboeke",
        atpPage: 8,
      },
      {
        concept: "Week 7 (Hulpmiddels)",
        text: "Grootboeke Flitskaarte Prente\nPlakate Leesboeke",
        atpPage: 8,
      },
      {
        concept: "Week 8 (Hulpmiddels)",
        text: "Grootboeke Flitskaarte Prente\nPlakate Leesboeke",
        atpPage: 8,
      },
      {
        concept: "Week 9 (Hulpmiddels)",
        text: "Grootboeke Flitskaarte\nPrente\nPlakate Leesboeke",
        atpPage: 8,
      },
      {
        concept: "Week 10 (Hulpmiddels)",
        text: "Grootboeke Flitskaarte\nPrente\nPlakate Leesboeke",
        atpPage: 8,
      },
    ],
    priorKnowledge: [],
  },
];

export const WEEKLY_NOTES: WeeklyNote[] = [
  {
    term: 3,
    kind: "Page text",
    weeks: "",
    atpPage: 1,
    text: "AFRIKAANS EERSTE ADDISIONELE TAAL: Graad 1 KWARTAAL 3\nHersiene Nasionale Onderrigplan\nRIGLYNE VIR DIE GEBRUIK VAN DIE AANGEPASTE KURRIKULUM VIR TALE IN DIE GRONDSLAGFASE:\nLet asseblief op die volgende:\n1. Die KABV dokument vir kwartale 1-4 (2021) is in een dokument saamgevoeg.\n2. Die kurrikulum is aangepas om die kernkonsepte en vaardighede aan te spreek.\n3. Die eerste paar weke moet gebruik word om klanke aan te leer / vaardighede wat nie die vorige jaar aangespreek is nie.\n4. Leerders sal op verskillende vlakke wees. Alle skole sal nie dieselfde wees nie. As ‘n skool dit nie nodig vind nie, moet hulle KABV volg vanaf die eerste\nkwartaalinhoud.\n5. Die onderwerp /temas en woordeskat vir FAL is slegs voorstelle en is nie verpligtend nie. Onderwysers moet temas gebruik wat van toepassing is op die\nskoolkonteks. Kies u woordeskat volgens u tema.\n6. Wanneer groepwerk gedoen word, moet sosiale afstand in ag geneem word.\nSkoolgebaseerde Assessering\n1. Assessering vind plaas op ‘n deurlopende basis in die Grondslagfase.\n2. Let op die verskil van Assessering VIR leer en Assessering VAN leer.\n3. ‘n Groter fokus moet op formatiewe assessering wees.\n4. Laat u lei deur die SBA-riglyne. (Rubrieke en kontrolelyste word in hierdie gids gevind). Die Rubrieke is ook slegs voorstelle.\n5. Assessering kan slegs plaasvind wanneer inhoud reeds behandel is. Assessering moet daarvolgens aangepas word.\nHierdie is uitsonderlike tye. Ons wil u graag bedank vir die feit dat u, u uiterste bes probeer om ons leerders voor te berei.",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 2,
    text: "2021 Hersiene Nasionale Onderrigplan – Kwartaal 3 : AFRIKAANS EERSTE ADDISIONELE TAAL: Graad 1\nKwartaal 2\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n52 dae",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 2,
    text: "Voorgestelde tema\nKABV KOMPONENT\nKernkonsepte, vaardighede en waardes",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 3,
    text: "Liedjie/Rympie\nVraag van die dag",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 4,
    text: "Voorgestelde woordeskat (leer 4 woorde ‘n dag)\nSigwoorde\nKurrikulum dekking",
  },
  {
    term: 3,
    kind: "Kurrikulum dekking",
    weeks: "1-10",
    atpPage: 4,
    text: "– Begin mondelinge woordeskat (luister en praat) ontwikkel deur die tema van die week\n– Reageer op eenvoudige groetvorme deur frases te gebruik, bv: Goeie more. Hoe gaan dit? Dit gaan goed met my.\n– Maak eenvoudige versoeke:\n– Wys na voorwerpe in die klaskamer of op prente, in opdrag van die onderwyser se instruksies\n– Benoem sommige voorwerpe in die klaskamer na aanleiding van die onderwyser se vrae.\n– Reageer fisies op eenvoudige, mondelinge instruksies.\n– Reageer op eenvoudige vrae van die onderwyser.\n– Begin eenvoudige taalstrukture in konteks verstaan, soos die gebruik van die teenwoordige tyd.\n– Identifiseer ‘n persoon, dier of objek van ‘n eenvoudige mondelinge beskrywing.\n– Sing eenvoudige liedjies en voer die aksies uit, bv raak met elmboog aan maat se elmboog twee keer\n– Speel taalspeletjies, bv Raaisels ( wat is groen, bly in grond, drink water, eet nie, maar het ‘n vrug om te gee)\nOntluikende Geletterdheid\n– Herken algemene woorde uit die alledaagse omgewing\n– Ontwikkel ontluikende lees, bv die konsep van die teks deur die gedeelde leesaktitwiteit\nGedeelde lees\n– Luister na, volg die storie of nie-fiksie-teks en kyk saam met die onderwyser na die prente\n– Praat oor die prente en gebruik die huistaal indien dit nodig is.\n– Identifiseer persone, diere en objekte in die storie.\n– Beantwoord eenvoudige vrae met behulp van prente.\n– Na herhaalde lees, neem op gepaste tye aan refreine deel",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 5,
    text: "Datum voltooi\nKABV TEMA\nKernkonsepte, vaardighede en waardes\nKurrikulum dekking",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 6,
    text: "Datum voltooi\nKABV TEMA\nKernkonsepte, vaardighede en waardes",
  },
  {
    term: 3,
    kind: "Kurrikulum dekking",
    weeks: "1-10",
    atpPage: 6,
    text: "– Dramatiseer die storie deur gedeeltes van die teks as dialoog te gebruik\n– Teken ‘n prent wat die hoofgedagte van die storie weergee.\n– Klap op lettergrepe van die bekende woorde.\n– Identifiseer, met behulp van die onderwyser, woorde wat in die stories, liedjies en rympies rym, bv luister en fluister\n– Identifiseer verskillende beginklanke in woorde.\n– Identifiseer verbale meervoud van woorde (-s)\n– Skryf, met hulp van die onderwyser, ‘n onderskrif vir sy of haar tekening en lees terug wat geskryf is",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 7,
    text: "Kurrikulum dekking\nDatum voltooi\nKABV TEMA\nKernkonsepte, vaardighede en waardes\nKurrikulum dekking\nDatum voltooi",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 8,
    text: "Uitgebreide Aktiwiteite\nVereiste voorkennis\nHulpmiddels (anders as ‘n handbook) om leer te bevorder\nAssessering vir leer (Informele Assessering)",
  },
  {
    term: 3,
    kind: "Vereiste voorkennis",
    weeks: "1",
    atpPage: 8,
    text: "Leerders is vertroud met die tema",
  },
  {
    term: 3,
    kind: "Vereiste voorkennis",
    weeks: "2",
    atpPage: 8,
    text: "Leerders is vertroud met die tema",
  },
  {
    term: 3,
    kind: "Vereiste voorkennis",
    weeks: "3",
    atpPage: 8,
    text: "Leerders is vertroud met die tema",
  },
  {
    term: 3,
    kind: "Vereiste voorkennis",
    weeks: "4",
    atpPage: 8,
    text: "Leerders is vertroud met die tema",
  },
  {
    term: 3,
    kind: "Vereiste voorkennis",
    weeks: "5",
    atpPage: 8,
    text: "Leerders is vertroud met die tema",
  },
  {
    term: 3,
    kind: "Vereiste voorkennis",
    weeks: "6",
    atpPage: 8,
    text: "Leerders is vertroud met die tema",
  },
  {
    term: 3,
    kind: "Vereiste voorkennis",
    weeks: "7",
    atpPage: 8,
    text: "Leerders is vertroud met die tema",
  },
  {
    term: 3,
    kind: "Vereiste voorkennis",
    weeks: "8",
    atpPage: 8,
    text: "Leerders is vertroud met die tema",
  },
  {
    term: 3,
    kind: "Vereiste voorkennis",
    weeks: "9",
    atpPage: 8,
    text: "Leerders is vertroud met die tema",
  },
  {
    term: 3,
    kind: "Vereiste voorkennis",
    weeks: "10",
    atpPage: 8,
    text: "Leerders is vertroud met die tema",
  },
  {
    term: 3,
    kind: "Assessering vir leer (Informele Assessering)",
    weeks: "1-10",
    atpPage: 8,
    text: "– Die aktiwiteite moet waargeneem en beoordeel word tydens die daaglikse Taalaktiwiteite\n– Alle vaardighede is nie nodig om ‘n assesseringsaktiwiteit te wees nie, maar die onderwyser moet verseker dat die leerlinge geleenthede kry om hierdie vaardighede mondelings en prakties te demonstreer.\n– Dit moet informeel en deurlopend gedoen word.\n– Gebruik ‘n kontrolelys vir assessering vir leer (Informele Assessering)",
  },
  {
    term: 3,
    kind: "Page text",
    weeks: "",
    atpPage: 9,
    text: "ASSESSERING: KWARTAAL 3\nASSESSERINGSPROGRAM\nDatum van\nVorm van Assesserings Telling Datum van\nKomponent Watter vaardighede moet geassesseer word voorgestelde\nassessering instrument (voorstel) voltooiing\nvoltooiing\n Identifiseer ‘n persoon, dier of objek van ‘n eenvoudige verbale beskrywing\n Demonsteer ‘n basiese begrip van basiese verbale woordeskat wat geleer is\nRubriek 10\ngedurende die kwartaal deur te wys na en om voorwerpe te benoem in die klaskamer Waarneming/\nLuister en\nof op prente na aanleiding van instruksies van onderwyser prakties en Teen Week 9\nPraat\n Te reageer in eenvoudige groetwyses en totsiens Mondeling\n Reageer op eenvoudige mondelinge instruksies en vrae Kontrolelys NVT\n Sing eenvoudige liedjies en doen aksierympies\nNotas aan onderwyser:Alle vaardighede is nie veronderstel om ‘n assesseringsaktiwiteit te wees nie, maak egter seker dt u leerders daagliks tydens lesse geleenthede kry om die hierdie\nvaardighede te demonstreer. Teen Week 9 moet u die kontrolelys kan voltooi en reeds elke leerder ‘n punt kan gee vir twee vaardighede na aanleiding van die rubriek. Op SASAMS dui\nons slegs een (1) punt aan vir Luister en Praat\n Herken meervoude in verbale woorde (-s) Rubriek 5\nWaarneming/\nKlanke Teen Week 9\nprakties en\nMondeling\nMondeling\n Identifiseer verskillende beginklanke in woorde Kontrolelys NVT\nNotas aan onderwyser:Alle vaardighede is nie veronderstel om ‘n assesseringsaktiwiteit te wees nie, maak egter seker dt u leerders daagliks tydens lesse geleenthede kry om die hierdie\nvaardighede te demonstreer. Mondelinge Klankvaardighede sal waargeneem en geassesser word gedurende daaglikse aktiwiteite. Teen Week 9 moet u die kontrolelys kan voltooi en\nreeds elke leerder ‘n punt kan gee na aanleiding van die rubriek. Op SASAMS dui ons slegs een (1) punt aan vir Klanke.\n Luister an reageer na aanleiding van ‘n storie wat vertel en gelees is.\nRubriek 10\n Rolspeel dele van ‘n storie met gepaste dialoog\nLees Waarneming Teen Week 9\n Beantwoord eenvoudige vrae oor die storie of nie-fiksie teks\nMondeling en Mondeling\n Sluit aan by herhaalde refreine in stories/rympies/liedjies Kontrolelys NVT\n Identifiseer en benoem persone, objekte en diere in illustrasies\nNotas aan onderwyser:Alle vaardighede is nie veronderstel om ‘n assesseringsaktiwiteit te wees nie, maak egter seker dt u leerders daagliks tydens lesse geleenthede kry om die hierdie\nvaardighede te demonstreer. Leerders sal waargeneem word volgens hulle leesvaardighede gedurende klasaktiwiteite. Teen Week 9 moet u elke leerder volgens die rubriek ‘n punt kan\ngee. Op SASAMS dui ons slegs een punt aan vir Lees.\nGeskrewe\nSkryf  Skryf ‘n eenvoudige lys met ‘n opskrif (3-5 woorde van ‘n Tema) Klaswerkboek NVT Teen Week 9\nwerk\nNotas aan onderwyser: Skryvaardigehede moet waargeneem word tydens Gedeelde Leeslesse en teen Week 9 behoort ‘n kontrolelys voltooi te kan word na aanleiding van u\nwaarneming. Daar is geen formele skryfassessering en aanduiding op SASAMS nie.\nTOTALE PUNTE: Punte word op SASAMS aangedui. Die punt sal verwerk word na ‘n vlak van 1-7.",
  },
  {
    term: 3,
    kind: "Page text",
    weeks: "",
    atpPage: 10,
    text: "ASSESSERING VIR LEER : KONTROLELYS OM TE GEBRUIK\nLUISTER EN PRAAT KLANKE LEES SKRYF KOMMENTAAR\nn\n/ ie e\ns or\ne t te\nri s k\nnnoeif\neeitie j r\nsgesdbk\nenknros\ns n li n a o , p\nyeeavoeo\nwodkl n n\ntdnneeo ‘\neoinast\nongei r r e\nremervem )\ngsbfepa\neeegsm\ne i ig erimye\ng dj ddedel\nMerk met × or √ di unduoeT\nie eelon\nulolavnsig ‘\noevra il a e ie d\nvgnvkhnsbsun\nniesrsekaoa\nedsenreeenrv\neueehie tetv\no ie pvjrd ersne\npvposrydoielu e d\nonreebeoseil e or\nsmesi e li ik s\nreysns/ wfinno\nenerekieaet - if i ‘ w\ne ie eguif dainie t e yf\ngsgsi a tr trtpannrr 5\na t in kesnoimeeek -\nRoSaRneolu B of d di S 3\ntidwSyI (\nI r\nLeerders se\nname\n1.\n2.\n3.\nASSESSERING VAN LEER: PUNTEBLAD\nLUISTER EN PRAAT KLANKE LEES KOMMENTAAR\n, eeese\neiiiyDeiD\nndddwNrd d N\nonAorA\nsiao\nr n e . o o\ne at ntswt\npakyGee\nsvsrwNle m a G\nie eueIarN\nmsent eNbevI\na g rd dtrieD\neraore eEerg\no st roptTvto i s A\nnudwrd nSsdkE\nelpoeIin u e R\nb il oerL ‘n o t\nMerk met × or √ n ie wipeve\niddednni\nneiRuaes\nr n at npdovgeik R\ne e i- aOvof- O\nirdaopRrle o d e\nd e -rtoeeal r i F\nreers FGedion\nenrseeeNdofS\ne e st yvppImlwoC\nsener er LKneetLI\nfi twest n e N\nti k o er ewwAAepaari A\nnemri rrTErk ls eoTO\nejedoooOPe ) optOH\ndbntoos- e B s\nIoDosvvTSH ( RgTP\nDATUM\nPUNT 5 5 10 5 5 5 15\nLEERDERS SE NAME\n1.\n2.\n3.",
  },
  {
    term: 3,
    kind: "Page text",
    weeks: "",
    atpPage: 11,
    text: "RUBRIEK VOORBEELDE\nGRAAD 1 RUBRIEK: KWARTAAL 3\nLUISTER EN PRAAT\nAKTIWITEIT 1 2 3 4 5\nIdentifiseer en benoem\nLeerder kan glad nie enige Leerder kan slegs 1 item Leerder kan slegs 2 items Leerder kan slegs 3 items Leerder kan slegs al die items\npersone, objekte en diere in\npersoon, dier of objek onafhanklik identifiseer van die onafhanklik identifiseer van die onafhanklik identifiseer met ‘n met selfvertroue onafhanklik\nillustrasies\nidentifiseer nie 4 items 4 items verbale beskrywing identifiseer met ‘n verbale\n(Ten minste 4 items)\nbeskrywing\nAKTIWITEIT 1 2 3 4 5\nWys na en benoem Leerder kan onafhanklik en met\nLeerder kan slegs na 1 van die Leerder kan slegs na 2 van die Leerder kan slegs na 3 van die\nvoorwerpe in die klaskamer Leerder kan glad nie na items selfvertroue na al die objekte\n4 objekte wys, sonder die hulp 4 objekte wys, sonder die hulp 4 objekte wys, sonder die hulp\nof in ‘n prent wys sonder hulp nie wys in die klaskamer of in ‘n\nvan die onderwyser van die onderwyser van die onderwyser\n(Ten minste 4 objekte) prent, en dit ook benoem\nKLANKE\nAKTIWITEIT 1 2 3 4 5\nHerken meervoude in verbale Leerder kan glad nie enige Leerder kan slegs die meervoud Leerder kan slegs die meervoud Leerder kan slegs die meervoud Leerder kan slegs die meervoud\nwoorde (-s) meervoud (-s) in verbale (-s) van 2 verbale woorde (-s) van 3 verbale woorde (-s) van 4 verbale woorde (-s) van 5 verbale woorde\n(ten minste 5 woorde) woorde herken nie herken herken herken herken\nLEES\nAKTIWITEIT 1 2 3 4 5\nBeantwoord eenvoudige vrae\nLeerder kan slegs I eenvoudige Leerder kan meer as 3\noor die storie of nie-fiksie Leerder kan geen verbale vrae Leerder kan slegs 2 eenvoudige Leerder kan slegs 3 eenvoudige\nverbale vraag korrek eenvoudige verbale vrae korrek\nteks korrek beantwoord nie verbale vrae korrek beantwoord verbale vrae korrek beantwoord\nbeantwoord beantwoord\n(Ten minste 2-3 vrae)\nAKTIWITEIT 1 2 3 4 5\nLeerder kan die storie uitbeeld Leerder beeld die storie met\nBenodig hulp en leiding van die Leerder kan die storie uitbeeld Leerder kan die storie uitbeeld\nRolspeel dele van ‘n storie in rolspel deur 1 dialoog van die selfvertroue uit in rolspel en\nonderwysres om in Eerste in rolspel maar kan nie die in rolspel en kan 1 kort dialoog\nmet gepaste dialoog hoofkarakter te memoriseer en gebruik verskeie dialoë met\naddisionele taal te praat dialoog vlot lees nie lees\nkorrek weer te gee. gemak.",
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
    area: "Term label in the grid",
    issue:
      "The top-left cell of the week grid says 'Kwartaal 2', but the file name, the DBE link and the page title say this is the plan for the term loaded here. We used the title's term. Is the grid label a slip?",
    where: "Term 3, grid heading",
  },
];
