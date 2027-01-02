/**
 * The words of the parent's own pages in Afrikaans (LE8.25). DRAFT: a first-language Afrikaans
 * reader must check them. "u" throughout, as on "Hoe dit gaan" (progress-words.ts). School terms
 * follow the KABV: graad, kwartaal, onderwerp, Huistaal, Eerste Addisionele Taal, Skeppende Kunste.
 */
import type { ParentWords } from "./en";

const s = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`;
const KIND = { test: "toets", exam: "eksamen" };

export const parentAf: ParentWords = {
  loading: "Laai tans...",
  language: "Taal",
  englishOnly: "Hierdie deel is nog net in Engels, totdat 'n regsgeleerde dit nagegaan het.",
  backToAccount: "Terug na u rekening",
  backToCalendar: "Terug na die kalender",
  backToProgress: (n) => `Terug na ${n} se vordering`,
  grade: (n) => `Graad ${n}`,
  term: (n) => `Kwartaal ${n}`,
  today: "Vandag",
  yesterday: "Gister",
  tomorrow: "Môre",
  inDays: (n) => `Oor ${n} dae`,
  kinds: {
    test: "Toets",
    exam: "Eksamen",
    project: "Projek of werkopdrag",
    homework: "Huiswerk",
    sport: "Sport",
    school_event: "Skoolgeleentheid",
    other: "Ander",
  },

  home: {
    title: "U rekening",
    notices: {
      child_added: "Kind bygevoeg.",
      child_updated: "Veranderinge gestoor.",
      child_deleted: "Die kind se profiel en al die data daarvan is uitgevee.",
      device_removed: "Foon verwyder. Kinders kan nie meer daarop aanmeld nie.",
      grade_year_saved: "Dankie. Die graad is gestoor.",
      grade_year_unchanged:
        "Dit is reeds beantwoord, of die graad het intussen verander. Niks is verander nie. U kan die graad op die kind se wysigblad nagaan.",
      grade_year_finished: "Dankie. Die profiel bly soos dit is totdat u dit verander of uitvee.",
      grade_year_later:
        "Ons sal oor omtrent 'n week weer vra. U kan ook enige tyd die graad op die kind se wysigblad verander.",
      grade_year_closed:
        "Hierdie vraag is nie meer oop nie. U kan 'n graad op die kind se wysigblad verander.",
      grade_year_invalid: "Kies asseblief 'n graad.",
    },
    signedInAs: "Aangemeld as",
    admin: "Admin-gedeelte: kurrikulumnagaan",
    comingTests: "Toetse wat kom",
    newYear: "Nuwe skooljaar",
    children: "U kinders",
    noChildren: "Nog geen kinders bygevoeg nie.",
    progress: "Vordering",
    locked: "'n Ruk lank gesluit ná te veel verkeerde PIN's. U kan dit nou oopmaak by Vordering.",
    lastActive: "Laas besig",
    notYet: "Het nog nie geoefen nie",
    sessions: "Sessies hierdie week",
    time: "Tyd hierdie week",
    topics: "Onderwerpe hierdie week",
    weeks: "Weke begin op Maandag. Tye is Suid-Afrikaans.",
    add: "Voeg 'n kind by",
    calendar: "Kalender",
    noReminders: "Geen herinnerings vir die volgende paar dae nie.",
    openCalendar: "Maak die kalender oop",
    phones: "Kinders se fone en tablette",
    phonesHow:
      "Kinders meld aan op 'n foon of tablet wat u gekoppel het. Hulle tik op hul prentjie en tik hul PIN in.",
    link: "Koppel 'n kind se foon",
    linkHow:
      "Wys 'n eenmalige kode (en 'n QR-kode) om op u kind se eie foon in te tik. U meld nie op hul foon aan nie.",
    setUp: "Stel hierdie toestel vir my kinders op",
    setUpHow:
      "Vir een toestel wat die gesin deel: dit wys dan al u kinders, en u word hier afgemeld, sodat u kind nie u rekening kan oopmaak nie.",
    linked: "Gekoppel",
    wasSetUp: "Opgestel",
    forNames: (names) => `Vir ${names || "niemand nie (kind uitgevee)"}`,
    forAll: "Vir al u kinders",
    lastUsed: (day) => `Laas gebruik ${day}`,
    notUsed: "Nog nie gebruik nie",
    remove: "Verwyder",
    notifications: "Kennisgewings op u foon",
    logOut: "Meld af",
  },

  gradeYear: {
    question: (n) => `Nuwe skooljaar: in watter graad is ${n} nou?`,
    now: (n, g) =>
      `Wraggies wys ${n} in Graad ${g}. Ons verander die graad net wanneer u vir ons sê. ${n} se vorige werk word gehou.`,
    up: (g) => `Is nou in Graad ${g}`,
    upLabel: (n, g) => `${n}: is nou in Graad ${g}`,
    last: (n, g) =>
      `Graad ${g} is die laaste graad wat Wraggies dek. ${n} kan Wraggies steeds vir hersiening gebruik. U hoef nou niks te doen nie. As u wil, kan u ${n} se data aflaai of uitvee.`,
    download: (n) => `Laai ${n} se data af`,
    delete: (n) => `Vee ${n} se data uit`,
    same: (g) => `Steeds in Graad ${g}`,
    sameLabel: (n, g) => `${n}: steeds in Graad ${g}`,
    finished: "Laerskool klaar",
    finishedLabel: (n) => `${n}: laerskool klaar`,
    other: "Of kies 'n ander graad",
    choose: "Kies 'n graad",
    save: "Stoor graad",
    saveLabel: (n) => `${n}: stoor die gekose graad`,
    later: "Vra my later",
    laterLabel: (n) => `${n}: vra my later`,
  },

  child: {
    title: "Vordering",
    homeLanguage: "Huistaal",
    fal: "Eerste Addisionele Taal",
    arts: "Skeppende Kunste:",
    artNames: {
      CADANCE: "Dans",
      CADRAMA: "Drama",
      CAMUSIC: "Musiek",
      CAVISUAL: "Visuele Kunste",
    },
    and: " en ",
    artsNotChosen: "nog nie gekies nie (al vier word gewys).",
    chooseTwo: "Kies twee",
    checkups: "Toets-jouself",
    checkupsHow:
      "Kort toetse wat kyk watter deel van 'n onderwerp moeilik is, en hoekom. Ons sê eers iets wanneer daar genoeg bewyse is.",
    checkupsLink: "Sien wat die kort toetse wys",
    recent: "Onlangs gedoen",
    nothing: "Nog niks nie.",
    activity: {
      round: "Oefening",
      quick: "Vinnige uitdaging",
      memory: "Onthou-uitdaging",
      mastery: "Meesteruitdaging",
      puzzle: "Raaisels",
      game_check: "Pizzawinkel-toets",
    },
    kind: {
      checkup: "Toets-jouself",
      lesson: "Les",
      guided: "Oefening met wenke",
      independent: "Oefening op hul eie",
      retest: "Hertoets",
      journey: "Leersessie",
    },
    questions: (n, soFar) => `${s(n, "vraag", "vrae")}${soFar ? " tot dusver" : ""}`,
    right: (right, of) => `${right} van ${of} reg`,
    stopped: (n) => `Opgehou ná ${s(n, "vraag", "vrae")}`,
    inClass: "Nou in die klas",
    inClassNone: (n) =>
      `Nog nie gekies nie. Sê vir ons waarmee ${n} se klas besig is, dan word dit eerste gewys.`,
    inClassChoose: (n) => `Kies wat ${n} in die klas doen`,
    said: (n) => `Wat ${n} vir ons gesê het`,
    enjoys: "Hou van:",
    hard: "Vind moeilik:",
    saidNote: (n) =>
      `Dit is wat ${n} gesê het, nie 'n uitslag nie. Ons gebruik dit net om te kies waar ons eerste kyk; ${n} se antwoorde besluit wat ons leer.`,
    missions: "Daaglikse missies",
    missionsLink: "Vandag se missie en die laaste 14 dae",
    tests: (toCheck) =>
      toCheck > 0
        ? `Oefentoetsuitslae (${s(toCheck, "antwoord", "antwoorde")} om na te gaan)`
        : "Oefentoetsuitslae",
    addEvent: "Voeg 'n toets, projek of sport by die kalender",
    edit: "Wysig profiel of verander PIN",
  },

  suggestions: {
    title: "Voorstelle",
    state: (n, on) => `Voorstelle vir ${n} is ${on ? "aan" : "af"}.`,
    turn: (on) => (on ? "Skakel voorstelle af" : "Skakel voorstelle aan"),
    note: (n) =>
      `Af: Wraggies stel nie voor wat volgende kom nie, nie op ${n} se tuisblad of enige ander plek nie, en ${n} kies self. Die studieplan, kalender, toetse en elke onderwerp bly dieselfde.`,
    earlier: "Vorige daaglikse missies",
  },

  calendar: {
    title: "Kalender",
    notices: {
      added: "By die kalender gevoeg.",
      saved: "Veranderinge gestoor.",
      deleted: "Inskrywing uitgevee.",
    },
    intro:
      "Toetse, projekte, huiswerk, sport en skoolgeleenthede, sodat niemand vergeet nie. U kinders sien hul eie op hul tuisblad en kan huiswerk en projekte as klaar merk.",
    addChildFirst: "Voeg eers 'n kind by.",
    schoolDates: "Skooldatums",
    term: (n, from, to) => `Kwartaal ${n}: ${from} tot ${to}.`,
    holiday: "Skoolvakansie.",
    back: (n, day) => `Kwartaal ${n} begin op ${day}.`,
    official:
      "Dit is die amptelike datums vir staatskole. 'n Onafhanklike skool se datums kan verskil. Die klas kan ook voor of agter die kwartaal wees.",
    addFor: (n) => `Voeg by vir ${n}`,
    planFor: (n) => `Studieplan vir ${n}`,
    reminders: "Herinnerings",
    nextWeeks: (n) => `Volgende ${n} weke`,
    nothing: "Niks op die kalender nie.",
    show12: "Wys die volgende 12 weke",
    upTo: (day) => `Tot ${day}.`,
    removed: "Ou inskrywings word 3 maande ná hul datum verwyder.",
    done: "Klaar",
    topicsChosen: (n, chosen) =>
      `${s(n, "onderwerp", "onderwerpe")}${chosen ? " wat u gekies het" : ""}`,
    topicsUnknown: "onderwerpe nog nie bekend nie",
    everyWeek: "elke week",
  },

  event: {
    addTitle: "Voeg by die kalender",
    changeTitle: "Verander 'n inskrywing",
    for: "Vir",
    notDone: "Nog nie klaar nie",
    markDone: "Merk as klaar",
    save: "Stoor veranderinge",
    ready: "Gereed vir die toets? Hoe om vanaand te help",
    plan: "Sien die studieplan",
    deleteEvery: "As u uitvee, word elke week van hierdie inskrywing verwyder.",
    deleteOne: "As u uitvee, word dit van die kalender verwyder.",
    delete: "Vee hierdie inskrywing uit",
    checkFields: "Kyk asseblief na die velde wat hieronder gemerk is.",
    what: "Wat is dit?",
    name: "Kort naam",
    nameHint:
      'Hou dit kort, byvoorbeeld "Projek A" of "Rugby". Moenie name, adresse of skoolname byvoeg nie.',
    handIn: "Handig in op",
    date: "Datum",
    starts: "Begin (opsioneel)",
    ends: "Eindig (opsioneel)",
    weekly: "Elke week op dieselfde dag",
    lastWeek: "Laaste week",
    atMostYear: "Hoogstens 'n jaar.",
    subject: "Vak",
    optional: " (opsioneel)",
    chooseSubject: "Kies 'n vak",
    cover: (kind) => `Wat gaan die ${KIND[kind]} dek? (opsioneel)`,
    tick: "Merk die onderwerpe uit die klas se kennisgewing. Dit help om hersiening later te beplan.",
    ticked: (n) => ` (${n} gemerk)`,
    remind: "Herinner ons",
    noReminder: "Geen herinnering nie",
    before: { 1: "1 dag voor die tyd", 2: "2 dae voor die tyd", 7: "'n Week voor die tyd" },
    remindHint: "Word in Wraggies gewys, op u rekeningblad en u kind se tuisblad.",
    also: "Voeg dit ook by vir (opsioneel)",
    youChose: (n) =>
      `U het ${s(n, "onderwerp", "onderwerpe")} gekies. Net die onderwerpe wat u merk en stoor, word gebruik.`,
    unknown: (kind) =>
      `Ons weet nog nie wat die ${KIND[kind]} dek nie. Totdat u kies, word niks daarvoor beplan nie.`,
    suggestion: "'n Voorstel, nie bevestig nie",
    suggestionHow:
      'Uit die skoolplan: die onderwerpe van die kwartaal waarmee die klas besig is, tot by die onderwerp wat as "nou in die klas" gemerk is. Die skool besluit wat in die toets is, so kyk eers na die klas se kennisgewing.',
    tickThese: "Merk hierdie, en gaan dit dan na",
    sure: (kind) => `Weet u wat in die ${KIND[kind]} is?`,
    scopes: {
      confirmed: "Ja, uit die skool se kennisgewing",
      partly: "Net gedeeltelik",
      unknown: "Nog nie",
    },
    notAnswered: "Kies",
    unknownPlan:
      "Totdat u weet, het die plan algemene hersiening van die klaswerk, sodra u merk waarmee die klas besig is. Dit is dalk nie wat die skool vra nie.",
    parts: "Net sekere dele van hierdie onderwerp?",
    partsHint: "Merk net wat in die toets is. Niks gemerk nie beteken die hele onderwerp.",
    partsTicked: (n) => `${s(n, "deel", "dele")} gekies`,
    partsFailed: "Die dele kon nie oopmaak nie. Probeer asseblief weer.",
    works: "Is daar 'n boek, storie, toneelstuk of gedig in?",
    worksHint:
      "Net die naam, en watter deel. Moenie name van mense of skole byvoeg nie. Wraggies het nie die boek nie: u kind lees verder in hul eie boek, en oefen lees en begrip in die algemeen.",
    work: (n) => `Boek, storie, toneelstuk of gedig ${n}`,
    workKinds: {
      novel: "Boek (roman)",
      short_story: "Kortverhaal",
      drama: "Toneelstuk",
      folktale: "Volksverhaal",
      poem: "Gedig",
      other: "Iets anders om te lees",
    },
    workKind: "Watter soort?",
    workTitle: "Naam",
    workRange: "Watter deel?",
    workRanges: { all: "Alles", chapters: "Hoofstukke", pages: "Bladsye" },
    workFrom: "Van",
    workTo: "Tot",
    addWork: "Voeg 'n boek, storie, toneelstuk of gedig by",
    removeWork: "Haal hierdie een weg",
  },
  titles: {
    addChild: "Voeg 'n kind by",
    childProfile: "Kindprofiel",
    linkPhone: "Koppel 'n kind se foon",
    checkup: "Toets-jouself",
    missions: "Daaglikse missies",
  },
  errors: {
    "Please choose a date.": "Kies asseblief 'n datum.",
    "Please choose a time.": "Kies asseblief 'n tyd.",
    "Please give it a short name, for example 'Project A' or 'Rugby'.":
      "Gee dit asseblief 'n kort naam, byvoorbeeld 'Projek A' of 'Rugby'.",
    "Please choose at least one day.": "Kies asseblief ten minste een dag.",
    "Please choose a session length.": "Kies asseblief hoe lank 'n sessie duur.",
    "Please keep it to 60 letters or fewer.": "Hou dit asseblief by 60 letters of minder.",
    "Please keep it to one line.": "Hou dit asseblief op een reël.",
    "Please leave out email addresses and phone numbers.":
      "Los asseblief e-posadresse en foonnommers uit.",
    "Please choose what kind of event it is.": "Kies asseblief watter soort inskrywing dit is.",
    "Please add a start time too.": "Voeg asseblief ook 'n begintyd by.",
    "The end time must be after the start time.": "Die eindtyd moet ná die begintyd wees.",
    "Only sport, school events and 'other' can repeat.":
      "Net sport, skoolgeleenthede en 'ander' kan herhaal.",
    "The last week must be after the first date.": "Die laaste week moet ná die eerste datum wees.",
    "Repeats can last at most a year.": "Herhalings kan hoogstens 'n jaar duur.",
    "Only tests, exams, projects and homework have a subject.":
      "Net toetse, eksamens, projekte en huiswerk het 'n vak.",
    "Please choose the subject.": "Kies asseblief die vak.",
    "Only tests and exams have topics.": "Net toetse en eksamens het onderwerpe.",
    "Only a test or exam in a language has a book, story, play or poem.":
      "Net 'n toets of eksamen in 'n taal het 'n boek, storie, toneelstuk of gedig.",
    "If you know some of it, please choose 'Only partly'.":
      "As u 'n deel daarvan weet, kies asseblief 'Net gedeeltelik'.",
    "Please tick at least one topic, or choose 'Not yet'.":
      "Merk asseblief ten minste een onderwerp, of kies 'Nog nie'.",
    "At most five books, stories, plays or poems for one test.":
      "Hoogstens vyf boeke, stories, toneelstukke of gedigte vir een toets.",
    "Please fill in the first and the last chapter or page.":
      "Vul asseblief die eerste en die laaste hoofstuk of bladsy in.",
    "The last chapter or page must not be before the first.":
      "Die laaste hoofstuk of bladsy mag nie voor die eerste wees nie.",
    "Please fill in the name of the book, story, play or poem.":
      "Vul asseblief die naam van die boek, storie, toneelstuk of gedig in.",
    "Please keep it to 80 letters or fewer.": "Hou dit asseblief by 80 letters of minder.",
    "That event or child was not found.": "Daardie inskrywing of kind is nie gevind nie.",
    "Child not found.": "Kind nie gevind nie.",
  },

  ready: {
    title: "Gereed vir die toets?",
    words: {
      ready: "Gereed",
      nearly: "Amper daar",
      needs_work: "Het nog werk nodig",
      not_started: "Nog nie begin nie",
      too_early: "Nog te vroeg om te sê",
    },
    isToday: (n, kind) => `${n}: die ${KIND[kind]} is vandag`,
    readyFor: (n, when) => `${n}: gereed vir ${when}?`,
    scopes: {
      confirmed: "U het gesê dit is wat die skool vra.",
      partly: "U weet net 'n deel van wat in hierdie toets is. Niks hier gaan oor die res nie.",
      unknown:
        "Dit is nog nie bekend wat in hierdie toets is nie, so ons kan nie sê hoe gereed u kind is nie. Merk die onderwerpe sodra u dit weet.",
    },
    works: (names) =>
      `${names}: u kind lees dit in hul eie boek. Wraggies het dit nie en kan dit nie nagaan nie. Vra vanaand: waaroor gaan hierdie deel, en hoe weet jy dit?`,
    planned: (n, when) =>
      n === 0
        ? "Daar is nog geen studiesessie daarvoor beplan nie."
        : `${s(n, "studiesessie is", "studiesessies is")} voor ${when} beplan.`,
    noTopics: "Nog geen onderwerpe vir hierdie toets gemerk nie.",
    brief: {
      well: "Gaan goed",
      needs: "Het aandag nodig",
      learning: "Op pad",
      unknown: "Nog nie genoeg nagegaan nie",
      parts: (n, topic) => `${s(n, "deel", "dele")} van ${topic}`,
      more: (n) => `nog ${n}`,
      scope:
        "Dit gaan net oor die onderwerpe wat vir hierdie toets gemerk is, en wat hier geoefen is. Die skool se vraestel kan ook ander dinge vra.",
    },
    book: "Hersien uit die skoolboek",
    onlyParts: "Net die dele wat u gemerk het",
    count: (ready, of) => `${ready} van ${of} ${of === 1 ? "onderwerp" : "onderwerpe"} gereed`,
    check: "Waar staan ons?-toets",
    rehearsal: "Kleedrepetisie",
    marks: (got, of, waiting) =>
      `${of === 0 && waiting > 0 ? "Nog geen punte nie" : `${got} uit ${of}`}${waiting > 0 ? ` (${s(waiting, "antwoord", "antwoorde")} moet nog nagegaan word)` : ""}`,
    metBefore: (marks, n) =>
      `${s(marks, "punt", "punte")} van die kleedrepetisie was vir vrae wat ${n} al vantevore gesien het. Dit tel in die punt, maar nie vir "Gereed" nie.`,
    notAlone: (marks) =>
      `${s(marks, "punt", "punte")} van die kleedrepetisie was vir werk wat net voor die toets verduidelik is, of ons is nie seker nie. Dit tel in die punt, maar nie vir "Gereed" nie.`,
    byParent: (test, marks, of) =>
      marks < of
        ? `${test}: 'n ouer het self die antwoorde nagesien wat ${marks} van hierdie ${of} punte tel. Wraggies het die res nagesien.`
        : `${test}: 'n ouer het alles wat hier tel, self nagesien.`,
    topicByParent:
      "'n Ouer het sommige antwoorde oor hierdie onderwerp in die kleedrepetisie self nagesien.",
    short: "Daar is nie genoeg studiedae oor vir elke onderwerp nie.",
    addDay: "Voeg 'n studiedag by",
    all: "Sien elke onderwerp en hoe om vanaand te help",
    over: "Hierdie toets is verby. Sterkte met die uitslag!",
    tick: "Merk die toets se onderwerpe om te sien hoe gereed u kind is.",
    meaning: "Wat die woorde beteken",
    means: {
      ready:
        ": in ten minste twee sessies geoefen en dit gaan goed, of die meeste punte vir hierdie onderwerp reg in die kleedrepetisie.",
      nearly:
        ": in ten minste twee sessies geoefen en bou nog op, of alleen reg in toetsies, met nog oefening wat kom.",
      needs_work: ": foute oor ten minste twee sessies, so die plan gee dit meer tyd.",
      too_early: ": net een sessie tot dusver. Ons oordeel nooit 'n onderwerp op een sessie nie.",
    },
    tooEarlyHome:
      ": nog nie genoeg werk om te sê nie. Ons oordeel nooit 'n onderwerp op een sessie nie.",
    change: "Verander die toets",
  },

  help: {
    title: "Help vanaand (omtrent 5 minute)",
    topic: "Onderwerp:",
    ask: "Vra by aandete",
    choices: (c) => `Keuses: ${c}`,
    show: "Wys die antwoord",
    watch: "Let op vir",
    own: (n) => `'n Verwarring wat ${n} al meer as een keer gehad het:`,
    national: (n) =>
      `Baie Suid-Afrikaanse leerders vind dit moeilik (nasionale toetse, nie oor ${n} nie):`,
    note: 'U hoef nie les te gee nie: vra, luister, en as nie een van julle seker is nie, sê "kom ons soek dit saam op" in die skoolboek.',
  },

  plan: {
    title: "Studieplan",
    notices: {
      skipped: "Dag oorgeslaan. Die ander dae is herrangskik.",
      unskipped: "Die dag is terug in die plan.",
      added: "Ekstra studiedag bygevoeg.",
      removed: "Ekstra dag verwyder.",
      bad_day: "Kies asseblief 'n datum van vandag af.",
    },
    kind: {
      study: "Studeer",
      review: "Gaan oor al die onderwerpe, of probeer 'n oefentoets",
      read_again: "Lees dit weer een keer deur",
      test_day: "Toetsdag: hoogstens 'n kort opwarming",
      next_paper:
        "Net as u kind wil: hoogstens 10 minute vir hierdie vraestel, ná die een wat vandag geskryf word",
    },
    shared: "Twee vraestelle deel hierdie dag: iets korts vir elk.",
    noRoom: (x) =>
      `Geen sessie pas voor hierdie toets in vir: ${x} nie. Voeg hieronder 'n studiedag by, of gaan saam daardeur.`,
    intro: (n) =>
      `'n Voorgestelde plan vir ${n} se toetse en eksamens, gemaak uit die onderwerpe wat u gemerk het en wat ${n} geoefen het. Dit verander vanself ná elke sessie en wanneer 'n dag gemis word. U besluit: slaan dae oor, voeg dae by of verander die toets se onderwerpe.`,
    none: "Nog geen plan nie. Voeg 'n toets of eksamen met sy onderwerpe by die kalender, dan verskyn 'n plan hier.",
    topics: (n) => s(n, "onderwerp", "onderwerpe"),
    changeTopics: "verander onderwerpe",
    resting: (x) => `${x} rus vir eers, so niks word daarvoor beplan nie.`,
    noTopics:
      "Die onderwerpe wat vir hierdie toets gekies is, is nie meer in Wraggies nie. Maak die toets in die kalender oop om weer onderwerpe te kies.",
    noDays:
      "Daar is geen studiedae oor voor hierdie toets nie. Voeg hieronder 'n ekstra dag by as u wil.",
    book: " (hersien uit die skoolboek: nog geen oefening in Wraggies nie)",
    reads: " (lees in hul eie boek)",
    onlyParts: " (net die dele wat u gemerk het)",
    general: " (algemene hersiening, nie uit die toets nie)",
    unknown: (planned) =>
      `Dit is nog nie bekend wat in hierdie toets is nie. ${planned ? "Totdat u die onderwerpe merk, is dit algemene hersiening van die klaswerk." : "Merk waarmee die klas nou besig is, dan word algemene hersiening daarvan hier beplan."}`,
    hard: " · ekstra tyd: was moeilik",
    skip: "Slaan hierdie dag oor",
    change: "Verander die dae",
    addExtra: "Voeg 'n ekstra studiedag by",
    addThis: "Voeg hierdie dag by",
    skipped: "Dae wat oorgeslaan is",
    undo: "Maak ongedaan",
    extra: "Ekstra dae",
    remove: "Verwyder",
    times: "Studietye",
    timesDefault:
      "Nog nie gekies nie, so die plan gebruik Maandag tot Donderdag, omtrent 20 minute.",
    missions: "Daaglikse missies",
    missionsNote: (n) => `Die studietye bepaal ook hoe lank ${n} se daaglikse missie is.`,
    saved: "Studietye gestoor. Die plan is bygewerk.",
    whichDays: "Dae waarop u kind gewoonlik kan studeer",
    days: ["Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrydag", "Saterdag", "Sondag"],
    howLong: "Hoe lank elke sessie duur",
    minutes: (n) => `Omtrent ${n} minute`,
    busy: "Geen studie op dae met sport of ander geleenthede nie",
    saveTimes: "Stoor studietye",
  },

  tests: {
    title: "Oefentoetse",
    deleted: "Oefentoets uitgevee.",
    intro: (n) =>
      `Oefentoetse wat ${n} voor 'n toets of eksamen op die kalender gedoen het. Dit word apart gehou van gewone oefening en verander nie ${n} se vordering nie. Dit bly hier totdat u dit uitvee.`,
    introCentre: (n) =>
      `Oefentoetse wat ${n} in die Eksamensentrum gedoen het, of voor 'n toets of eksamen op die kalender. Dit word apart gehou van gewone oefening en verander nie ${n} se vordering nie. Dit bly hier totdat u dit uitvee.`,
    none: (n) =>
      `Nog geen oefentoetse nie. ${n} kan een begin by 'n toets of eksamen op hul kalender, sodra dit onderwerpe met vrae in Wraggies het.`,
    noneCentre: (n) =>
      `Nog geen oefentoetse nie. ${n} kan een in die Eksamensentrum begin, of by 'n toets of eksamen op hul kalender, oor onderwerpe met vrae in Wraggies.`,
    quick: "Vinnige toets: ",
    marks: (got, of) => `${got} uit ${of} punte`,
    notFinished: (n, of) => `Nie klaar nie (${n} van ${of} beantwoord)`,
    toCheck: (n) => `${s(n, "antwoord", "antwoorde")} om na te gaan`,
  },

  report: {
    title: "Oefentoetsuitslag",
    checked: "Punte gestoor.",
    bad: "Daardie punte kon nie gestoor word nie. Probeer weer.",
    shaped: (x) => ` · in die vorm van: ${x}`,
    notFinished: (n, of) => `Nie klaar nie: ${n} van ${of} beantwoord`,
    waiting: (n, marks) =>
      `${n === 1 ? "1 geskrewe antwoord wag dat u dit nagaan" : `${n} geskrewe antwoorde wag dat u dit nagaan`} (${s(marks, "punt", "punte")} werd, nog nie getel nie).`,
    taken: (n, about) => `Tyd gebruik: ${s(n, "minuut", "minute")} (voorgestel omtrent ${about}).`,
    suggested: (about) => `Voorgestelde tyd: omtrent ${about} minute.`,
    guide:
      "Wraggies merk 'n antwoord self net wanneer dit seker is. Geskrewe antwoorde waaroor dit nie seker kan wees nie, moet u met die nasienriglyn nagaan. Die toets is 'n riglyn, nie die skool se punt nie, en een toets is nie genoeg om te sê 'n onderwerp is moeilik nie.",
    metBefore: (k, n) =>
      `${k} van hierdie vrae was nie vir ${n} nuut nie. 'n Toets vra eers nuwe vrae en gebruik vroeëre vrae wanneer daar nie genoeg is nie. 'n Regte antwoord op 'n vraag wat al gesien is, wys dalk net dat ${n} dit onthou.`,
    perTopic: "Punte per onderwerp",
    notAnswered: (n) => ` (${n} nie beantwoord nie)`,
    toCheck: "Om na te gaan",
    question: (n) => `Vraag ${n}`,
    next: "Waaraan om volgende te werk",
    nextNote: (n) =>
      `Hierdie onderwerpe het minder as omtrent 6 uit 10 reg gehad. Die studieplan gee reeds meer tyd aan onderwerpe wat ${n} in gewone oefening moeilik vind.`,
    mistakes: "Soorte foute",
    times: (n) => ` (${n} keer)`,
    notIn: "Nie in hierdie oefentoets nie",
    onPaper: "Die skooltoets het ook dele wat op papier gedoen word:",
    noQuestions:
      "Hierdie gemerkte onderwerpe het nog geen vrae in Wraggies nie (hersien uit die skoolboek):",
    partsNotAsked: "Gemerkte dele wat hierdie oefentoets nie gevra het nie:",
    every: "Elke antwoord",
    answer: (n) => `${n} se antwoord:`,
    right: "reg",
    rightAnswer: (x) => `regte antwoord: ${x}`,
    delete: "Vee hierdie oefentoets uit",
    all: (n) => `Al ${n} se oefentoetse`,
    wroteOnPaper: (n) => `${n} het dit op papier geskryf. Kyk na die bladsy terwyl u merk.`,
    waitingFor: (marks) => `Wag dat u dit nagaan (${s(marks, "punt", "punte")}).`,
    outOf: (got, of) => `${got} uit ${of}`,
    byYou: "(deur u nagegaan)",
    byApp: "(deur Wraggies gemerk)",
    slip: "Dit lyk soos 'n spelfout van",
    slipCounts: "Hierdie vraag toets spelling, so skoolmemo's sou nie die punt gee nie.",
    slipFine:
      "Skoolmemo's trek nie punte af vir spelling in lees- en inhoudsvrae nie, tensy die spelling die betekenis verander.",
    memo: "Nasienriglyn (konsep, nog nie deur 'n onderwyser nagegaan nie; die punte is in Engels)",
    good: "'n Goeie antwoord:",
    also: "Ook reg:",
    reason: "Soos in skoolmemo's: die punte vir die rede tel net as die eerste punt reg is.",
    tick: (n) => `Merk wat ${n} se antwoord het (1 punt elk):`,
    saveMarks: "Stoor die punte",
    changeMarks: "Verander die punte",
  },

  class: {
    title: "Nou in die klas",
    intro: (n) =>
      `Kies die onderwerp waarmee ${n} se klas in elke vak besig is. Dit word eerste op ${n} se skerms gewys. Klasse is dikwels voor of agter die plan se weke, so kies wat die klas werklik doen. ${n} kan dit ook op die onderwerp se skerm kies.`,
    back: "Terug na vordering",
    saved: "Gestoor.",
    none: "Nie gekies nie",
    weeks: (w) => (/\d/.test(w) ? `(${/^\d+$/.test(w) ? "Week" : "Weke"} ${w})` : ""),
    englishNames:
      "Sommige onderwerpe staan nog in Engels, omdat ons nog nie hul Afrikaanse naam in die skoolplan het nie.",
    save: "Stoor",
  },

  notify: {
    title: "Kennisgewings",
    notices: {
      saved: "Gestoor.",
      all_off: "Kennisgewings op al u fone gestop.",
      bad_time: "Kies asseblief 'n tyd binne die toegelate tye.",
    },
    intro:
      "Wraggies kan gratis kort boodskappe na u foon stuur (nog net in Engels). Dit wys nooit u kind se naam of iets wat u getik het nie, en niks word tussen 20:00 en 07:00 gestuur nie.",
    thisPhone: "Hierdie foon",
    button: {
      turnOn: "Kry kennisgewings op hierdie foon",
      turnOff: "Stop kennisgewings op hierdie foon",
      on: "Hierdie foon kry kennisgewings.",
      blocked:
        "Kennisgewings vir Wraggies is op hierdie foon geblokkeer. U kan dit in die blaaier se instellings toelaat.",
      unsupported: "Hierdie blaaier kan nie kennisgewings kry nie.",
      iphone:
        "Op 'n iPhone: maak Wraggies in Safari oop, tik op Share, dan 'Add to Home Screen', en maak dit van daar af oop.",
    },
    notSetUp: "Kennisgewings is nog nie op hierdie bediener opgestel nie.",
    iphone:
      "Op 'n iPhone werk kennisgewings net nadat u Wraggies by u tuisskerm gevoeg het (in Safari: Share, dan 'Add to Home Screen').",
    stopAll: (n) => `Stop op al my fone (${n})`,
    what: "Wat om te stuur",
    choices: {
      answersToCheck: ["Antwoorde om na te gaan", "Kort ná 'n oefentoets met geskrewe antwoorde."],
      testReminders: [
        "Wat kom",
        "Kalenderherinnerings op die dae wat u vir elke inskrywing gekies het.",
      ],
      readyCard: ["Gereed vir die toets?", "Twee dae voor 'n toets of eksamen."],
      helpTonight: ["Help vanaand", "Op studiedae: twee vrae om by aandete te vra."],
    },
    time: "Tyd vir herinnerings en Help vanaand",
    between: (from, to) => `Tussen ${from} en ${to}.`,
    save: "Stoor",
    kids: "Kinders se fone",
    kidsHow: (words) =>
      `U kan 'n kind se eie foon op studiedae een vriendelike herinnering laat wys: "${words}". Nooit 'n punt nie, nooit "jy het gemis" nie, nooit ná 19:00 nie. Nadat u dit aangeskakel het, laat u kind dit op hul foon toe.`,
    noPhone: "Nog geen kind se foon is gekoppel nie.",
    linkOne: "Koppel een van u rekeningblad af.",
    phoneFor: (names) => `Foon vir ${names || "niemand nie"}`,
    family: "Gesinstoestel (alle kinders)",
    linked: (day) => `Gekoppel ${day}`,
    daily: "Daaglikse herinnering op studiedae",
    at: "Tyd",
    savePhone: "Stoor vir hierdie foon",
  },
};
