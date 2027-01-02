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
        "Hierdie vraag is al beantwoord, of die graad het intussen verander. Ons het niks verander nie. Kyk gerus na die graad op die bladsy waar u die profiel wysig.",
      grade_year_finished: "Dankie. Die profiel bly soos dit is totdat u dit verander of uitvee.",
      grade_year_later:
        "Ons vra oor omtrent 'n week weer. U kan die graad ook enige tyd by die kind se profiel verander.",
      grade_year_closed:
        "Hierdie vraag is nie meer oop nie. U kan die graad by die kind se profiel verander.",
      grade_year_invalid: "Kies asseblief 'n graad.",
    },
    signedInAs: "Aangemeld as",
    admin: "Admin: kurrikulum nagaan",
    comingTests: "Toetse wat kom",
    newYear: "Nuwe skooljaar",
    children: "U kinders",
    noChildren: "Nog geen kinders bygevoeg nie.",
    progress: "Vordering",
    locked:
      "Die verkeerde PIN is te veel keer ingetik, dus is dit 'n ruk lank gesluit. U kan dit nou by Vordering oopmaak.",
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
      "Kinders meld aan op 'n foon of tablet wat u gekoppel het. Hulle tik op hul prentjie en voer dan hul PIN in.",
    link: "Koppel 'n kind se foon",
    linkHow:
      "Ons wys 'n eenmalige kode (en 'n QR-kode) wat u op u kind se foon intik. U meld nie self op daardie foon aan nie.",
    setUp: "Stel hierdie toestel vir my kinders op",
    setUpHow:
      "Vir een toestel wat die hele gesin gebruik. Dit wys dan al u kinders. Ons meld u hier af, sodat u kind nie u rekening kan oopmaak nie.",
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
      `Volgens Wraggies is ${n} in Graad ${g}. Ons verander die graad net as u ons laat weet. ${n} se vorige werk bly behoue.`,
    up: (g) => `Is nou in Graad ${g}`,
    upLabel: (n, g) => `${n}: is nou in Graad ${g}`,
    last: (n, g) =>
      `Wraggies gaan net tot Graad ${g}. ${n} kan Wraggies steeds vir hersiening gebruik. U hoef nou niks te doen nie. As u wil, kan u ${n} se data aflaai of uitvee.`,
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
    checkups: "Kort toetse",
    checkupsHow:
      "Kort toetse wat help uitvind watter deel van 'n onderwerp moeilik is, en hoekom. Ons sê eers iets wanneer daar genoeg bewyse is.",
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
      checkup: "Kort toets",
      lesson: "Les",
      guided: "Oefening met wenke",
      independent: "Oefening sonder hulp",
      retest: "Hertoets",
      journey: "Leersessie",
    },
    questions: (n, soFar) => `${s(n, "vraag", "vrae")}${soFar ? " tot nou toe" : ""}`,
    right: (right, of) => `${right} van ${of} reg`,
    stopped: (n) => `Opgehou ná ${s(n, "vraag", "vrae")}`,
    inClass: "Nou in die klas",
    inClassNone: (n) =>
      `Nog nie gekies nie. Laat weet ons waarmee ${n} se klas besig is, dan wys ons dit eerste.`,
    inClassChoose: (n) => `Kies wat ${n} in die klas doen`,
    said: (n) => `Wat ${n} vir ons gesê het`,
    enjoys: "Hou van:",
    hard: "Wat moeilik is:",
    saidNote: (n) =>
      `Dit is wat ${n} self gesê het, nie 'n uitslag nie. Ons gebruik dit net om te weet waar om te begin kyk. Wat ons daarna leer, hang van ${n} se antwoorde af.`,
    missions: "Daaglikse missies",
    missionsLink: "Vandag se missie en die laaste 14 dae",
    tests: (toCheck) =>
      toCheck > 0
        ? `Oefentoetsuitslae (${s(toCheck, "antwoord", "antwoorde")} om na te sien)`
        : "Oefentoetsuitslae",
    addEvent: "Voeg 'n toets, projek of sport by die kalender",
    edit: "Wysig profiel of verander PIN",
  },

  suggestions: {
    title: "Voorstelle",
    state: (n, on) => `Voorstelle vir ${n} is ${on ? "aangeskakel" : "afgeskakel"}.`,
    turn: (on) => (on ? "Skakel voorstelle af" : "Skakel voorstelle aan"),
    note: (n) =>
      `As voorstelle afgeskakel is, stel Wraggies nêrens voor wat om volgende te doen nie, ook nie op ${n} se tuisblad nie. ${n} kies dan self. Die studieplan, kalender, toetse en onderwerpe bly soos dit is.`,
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
      "Toetse, projekte, huiswerk, sport en skoolgeleenthede, sodat niemand vergeet nie. U kinders sien op hul tuisblad wat vir hulle beplan is, en kan huiswerk en projekte afmerk as dit klaar is.",
    addChildFirst: "Voeg eers 'n kind by.",
    schoolDates: "Skooldatums",
    term: (n, from, to) => `Kwartaal ${n}: ${from} tot ${to}.`,
    holiday: "Skoolvakansie.",
    back: (n, day) => `Kwartaal ${n} begin op ${day}.`,
    official:
      "Hierdie datums is die amptelike datums vir staatskole. Onafhanklike skole se datums kan verskil. Die klas kan ook vinniger of stadiger deur die kwartaal se werk gaan.",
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
    deleteEvery: "As u dit uitvee, verdwyn hierdie inskrywing uit elke week.",
    deleteOne: "As u dit uitvee, verdwyn dit van die kalender.",
    delete: "Vee hierdie inskrywing uit",
    checkFields: "Kyk asseblief weer na die dele wat hieronder gemerk is.",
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
    cover: (kind) => `Waaroor gaan die ${KIND[kind]}? (opsioneel)`,
    tick: "Merk die onderwerpe wat in die skool se kennisgewing staan. Dit help ons om later hersiening te beplan.",
    ticked: (n) => ` (${n} gemerk)`,
    remind: "Herinnering",
    noReminder: "Geen herinnering nie",
    before: { 1: "1 dag voor die tyd", 2: "2 dae voor die tyd", 7: "'n Week voor die tyd" },
    remindHint: "U sien dit in Wraggies op u rekeningblad, en u kind sien dit op die tuisblad.",
    also: "Voeg dit ook by vir (opsioneel)",
    youChose: (n) =>
      `U het ${s(n, "onderwerp", "onderwerpe")} gekies. Ons gebruik net die onderwerpe wat u merk en stoor.`,
    unknown: (kind) =>
      `Ons weet nog nie waaroor die ${KIND[kind]} gaan nie. Ons beplan niks daarvoor voordat u gekies het nie.`,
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
      "Merk waarmee die klas besig is, dan beplan ons solank algemene hersiening van die klaswerk. Dit is dalk nie wat die skool gaan vra nie.",
    parts: "Net sekere dele van hierdie onderwerp?",
    partsHint: "Merk net wat in die toets is. As u niks merk nie, tel die hele onderwerp.",
    partsTicked: (n) => `${s(n, "deel", "dele")} gekies`,
    partsFailed: "Die dele kon nie oopmaak nie. Probeer asseblief weer.",
    works: "Is daar 'n boek, storie, toneelstuk of gedig in die toets?",
    worksHint:
      "Skryf net die naam en watter deel. Moenie name van mense of skole byskryf nie. Wraggies het nie die boek nie: u kind lees self verder daarin, en oefen hier lees en begrip in die algemeen.",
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
    workTitle: "Titel",
    workRange: "Watter deel?",
    workRanges: { all: "Alles", chapters: "Hoofstukke", pages: "Bladsye" },
    workFrom: "Van",
    workTo: "Tot",
    addWork: "Voeg 'n boek, storie, toneelstuk of gedig by",
    removeWork: "Haal hierdie een uit",
  },
  titles: {
    addChild: "Voeg 'n kind by",
    childProfile: "Kindprofiel",
    linkPhone: "Koppel 'n kind se foon",
    checkup: "Kort toets",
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
      "Moet asseblief nie e-posadresse of foonnommers intik nie.",
    "Please choose what kind of event it is.": "Kies asseblief watter soort inskrywing dit is.",
    "Please add a start time too.": "Voeg asseblief ook 'n begintyd by.",
    "The end time must be after the start time.": "Die eindtyd moet ná die begintyd wees.",
    "Only sport, school events and 'other' can repeat.":
      "Net sport, skoolgeleenthede en 'ander' kan herhaal word.",
    "The last week must be after the first date.": "Die laaste week moet ná die eerste datum wees.",
    "Repeats can last at most a year.": "'n Inskrywing kan vir hoogstens 'n jaar herhaal word.",
    "Only tests, exams, projects and homework have a subject.":
      "Net toetse, eksamens, projekte en huiswerk het 'n vak.",
    "Please choose the subject.": "Kies asseblief die vak.",
    "Only tests and exams have topics.": "Net toetse en eksamens het onderwerpe.",
    "Only a test or exam in a language has a book, story, play or poem.":
      "Net 'n toets of eksamen in 'n taal het 'n boek, storie, toneelstuk of gedig.",
    "If you know some of it, please choose 'Only partly'.":
      "As u net 'n deel daarvan weet, kies 'Net gedeeltelik'.",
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
    "That event or child was not found.": "Ons kon nie daardie inskrywing of kind kry nie.",
    "Child not found.": "Ons kon nie die kind kry nie.",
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
      partly:
        "U weet nog net 'n deel van wat in hierdie toets kom. Oor die res kan ons niks sê nie.",
      unknown:
        "Ons weet nog nie waaroor hierdie toets gaan nie, dus kan ons nie sê hoe gereed u kind is nie. Merk die onderwerpe sodra u weet.",
    },
    works: (names) =>
      `${names}: u kind lees dit self in die boek. Wraggies het nie die boek nie en kan nie nagaan hoe dit gaan nie. Vra vanaand: “Waaroor gaan hierdie deel, en hoe weet jy dit?”`,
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
        "Dit gaan net oor die onderwerpe wat u vir hierdie toets gemerk het en wat hier geoefen is. Die skool kan ook ander dinge vra.",
    },
    book: "Hersien uit die skoolboek",
    onlyParts: "Net die dele wat u gemerk het",
    count: (ready, of) => `${ready} van ${of} ${of === 1 ? "onderwerp" : "onderwerpe"} gereed`,
    check: "Kort begintoets",
    rehearsal: "Laaste oefentoets",
    marks: (got, of, waiting) =>
      `${of === 0 && waiting > 0 ? "Nog geen punte nie" : `${got} uit ${of}`}${waiting > 0 ? ` (${s(waiting, "antwoord", "antwoorde")} moet nog nagesien word)` : ""}`,
    metBefore: (marks, n) =>
      `${s(marks, "punt", "punte")} van die laaste oefentoets was vir vrae wat ${n} al vantevore gesien het. Dit tel vir die punt, maar nie vir "Gereed" nie.`,
    notAlone: (marks) =>
      `${s(marks, "punt", "punte")} van die laaste oefentoets was vir werk wat net voor die toets verduidelik is, of ons kan nie seker wees nie. Dit tel vir die punt, maar nie vir "Gereed" nie.`,
    byParent: (test, marks, of) =>
      marks < of
        ? `${test}: ${marks} van hierdie ${of} punte kom van antwoorde wat 'n ouer self nagesien het. Wraggies het die res nagesien.`
        : `${test}: 'n ouer het alles wat hier tel, self nagesien.`,
    topicByParent:
      "'n Ouer het sommige antwoorde oor hierdie onderwerp in die laaste oefentoets self nagesien.",
    short: "Daar is te min studiedae oor om by elke onderwerp uit te kom.",
    addDay: "Voeg 'n studiedag by",
    all: "Sien elke onderwerp en hoe om vanaand te help",
    over: "Hierdie toets is verby. Sterkte met die uitslag!",
    tick: "Merk die toets se onderwerpe om te sien hoe gereed u kind is.",
    meaning: "Wat die woorde beteken",
    means: {
      ready:
        ": in ten minste twee sessies geoefen en dit gaan goed, of die meeste punte vir hierdie onderwerp in die laaste oefentoets gekry.",
      nearly:
        ": in ten minste twee sessies geoefen en op pad, of in kort toetse sonder hulp reggekry, met nog oefening wat kom.",
      needs_work: ": foute in ten minste twee sessies, dus kry dit meer tyd in die plan.",
      too_early: ": nog net een sessie. Ons oordeel nooit oor 'n onderwerp ná net een sessie nie.",
    },
    tooEarlyHome:
      ": nog te min werk om iets te kan sê. Ons oordeel nooit oor 'n onderwerp ná net een sessie nie.",
    change: "Verander die toets",
  },

  help: {
    title: "Help vanaand (omtrent 5 minute)",
    topic: "Onderwerp:",
    ask: "Vra tydens aandete",
    choices: (c) => `Keuses: ${c}`,
    show: "Wys die antwoord",
    watch: "Let hierop",
    own: (n) => `Iets wat vir ${n} al meer as een keer verwarrend was:`,
    national: (n) =>
      `Baie Suid-Afrikaanse leerders vind dit moeilik (volgens nasionale toetse; dit gaan nie oor ${n} nie):`,
    note: 'U hoef nie skool te hou nie. Vra, luister, en as nie een van julle seker is nie, sê: "Kom ons soek dit saam in die skoolboek op."',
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
        "Net as u kind wil: nie langer as 10 minute vir hierdie vraestel nie, nadat die een van vandag geskryf is",
    },
    shared: "Daar is twee vraestelle op hierdie dag: doen net iets korts vir elk.",
    noRoom: (x) =>
      `Hiervoor is daar nie meer tyd voor die toets nie: ${x}. Voeg hieronder 'n studiedag by, of gaan saam daardeur.`,
    intro: (n) =>
      `'n Voorgestelde plan vir ${n} se toetse en eksamens, gemaak uit die onderwerpe wat u gemerk het en wat ${n} geoefen het. Dit verander vanself ná elke sessie en wanneer 'n dag gemis word. U besluit: slaan dae oor, voeg dae by of verander die toets se onderwerpe.`,
    none: "Daar is nog nie 'n plan nie. Voeg 'n toets of eksamen met die onderwerpe by die kalender, dan verskyn die plan hier.",
    topics: (n) => s(n, "onderwerp", "onderwerpe"),
    changeTopics: "verander onderwerpe",
    resting: (x) => `${x} rus vir eers, dus beplan ons niks daarvoor nie.`,
    noTopics:
      "Die onderwerpe wat u vir hierdie toets gekies het, is nie meer in Wraggies nie. Maak die toets in die kalender oop en kies weer.",
    noDays:
      "Daar is geen studiedae oor voor hierdie toets nie. Voeg hieronder 'n ekstra dag by as u wil.",
    book: " (hersien uit die skoolboek: nog geen oefening in Wraggies nie)",
    reads: " (lees self in die boek)",
    onlyParts: " (net die dele wat u gemerk het)",
    general: " (algemene hersiening, nie uit die toets nie)",
    unknown: (planned) =>
      `Dit is nog nie bekend wat in hierdie toets is nie. ${planned ? "Dit bly algemene hersiening van die klaswerk totdat u die onderwerpe merk." : "Merk waarmee die klas nou besig is, dan word algemene hersiening daarvan hier beplan."}`,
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
      "Nog nie gekies nie. Die plan gebruik dus Maandag tot Donderdag, omtrent 20 minute per dag.",
    missions: "Daaglikse missies",
    missionsNote: (n) => `Die studietye bepaal ook hoe lank ${n} se daaglikse missie is.`,
    saved: "Studietye gestoor. Die plan is bygewerk.",
    whichDays: "Dae waarop u kind gewoonlik kan studeer",
    days: ["Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrydag", "Saterdag", "Sondag"],
    howLong: "Hoe lank elke sessie moet duur",
    minutes: (n) => `Omtrent ${n} minute`,
    busy: "Moenie leerwerk beplan op dae met sport of ander geleenthede nie",
    saveTimes: "Stoor studietye",
  },

  tests: {
    title: "Oefentoetse",
    deleted: "Oefentoets uitgevee.",
    intro: (n) =>
      `Hier is die oefentoetse wat ${n} voor 'n toets of eksamen op die kalender gedoen het. Ons hou dit apart van gewone oefening, en dit verander nie ${n} se vordering nie. Dit bly hier totdat u dit uitvee.`,
    introCentre: (n) =>
      `Hier is die oefentoetse wat ${n} in die Eksamensentrum of voor 'n toets of eksamen op die kalender gedoen het. Ons hou dit apart van gewone oefening, en dit verander nie ${n} se vordering nie. Dit bly hier totdat u dit uitvee.`,
    none: (n) =>
      `Nog geen oefentoetse nie. ${n} kan een begin by 'n toets of eksamen op die kalender, sodra die onderwerpe gekies is en Wraggies vrae daaroor het.`,
    noneCentre: (n) =>
      `Nog geen oefentoetse nie. ${n} kan een in die Eksamensentrum begin, of by 'n toets of eksamen op die kalender, oor enige onderwerp waaroor Wraggies vrae het.`,
    quick: "Vinnige toets: ",
    marks: (got, of) => `${got} uit ${of} punte`,
    notFinished: (n, of) => `Nie klaar nie (${n} van ${of} beantwoord)`,
    toCheck: (n) => `${s(n, "antwoord", "antwoorde")} om na te sien`,
  },

  report: {
    title: "Oefentoetsuitslag",
    checked: "Punte gestoor.",
    bad: "Daardie punte kon nie gestoor word nie. Probeer weer.",
    shaped: (x) => ` · opgestel soos: ${x}`,
    notFinished: (n, of) => `Nie klaar nie: ${n} van ${of} beantwoord`,
    waiting: (n, marks) =>
      `${n === 1 ? "1 geskrewe antwoord wag dat u dit nasien" : `${n} geskrewe antwoorde wag dat u dit nasien`} (${s(marks, "punt", "punte")} werd, nog nie getel nie).`,
    taken: (n, about) =>
      `Dit het ${s(n, "minuut", "minute")} geneem (ons stel omtrent ${about} voor).`,
    suggested: (about) => `Voorgestelde tyd: omtrent ${about} minute.`,
    guide:
      "Wraggies sien 'n antwoord net self na as ons seker is. Ander geskrewe antwoorde moet u self met die nasienriglyn nasien. Die uitslag is 'n aanduiding, nie 'n skoolpunt nie, en een toets is nie genoeg om te sê dat 'n onderwerp moeilik is nie.",
    metBefore: (k, n) =>
      `${n} het ${k} van hierdie vrae al voorheen gesien. 'n Toets begin met nuwe vrae, en gebruik weer ouer vrae as daar nie genoeg nuwes is nie. 'n Regte antwoord op 'n vraag wat al gesien is, wys dalk net dat ${n} dit onthou.`,
    perTopic: "Punte per onderwerp",
    notAnswered: (n) => ` (${n} nie beantwoord nie)`,
    toCheck: "Om na te sien",
    question: (n) => `Vraag ${n}`,
    next: "Waaraan nou gewerk kan word",
    nextNote: (n) =>
      `In hierdie onderwerpe was minder as omtrent 6 uit elke 10 antwoorde reg. Die studieplan gee reeds meer tyd aan onderwerpe wat in gewone oefening vir ${n} moeilik is.`,
    mistakes: "Soorte foute",
    times: (n) => ` (${n} keer)`,
    notIn: "Nie in hierdie oefentoets nie",
    onPaper: "Die skool se toets het ook dele wat 'n mens op papier doen:",
    noQuestions:
      "Wraggies het nog nie vrae oor hierdie onderwerpe wat u gemerk het nie (hersien dit uit die skoolboek):",
    partsNotAsked: "Dele wat u gemerk het, maar wat nie in hierdie oefentoets gevra is nie:",
    every: "Al die antwoorde",
    answer: (n) => `${n} se antwoord:`,
    right: "reg",
    rightAnswer: (x) => `regte antwoord: ${x}`,
    delete: "Vee hierdie oefentoets uit",
    all: (n) => `Al ${n} se oefentoetse`,
    wroteOnPaper: (n) => `${n} het dit op papier geskryf. Kyk na die bladsy terwyl u nasien.`,
    waitingFor: (marks) => `Wag dat u dit nasien (${s(marks, "punt", "punte")}).`,
    outOf: (got, of) => `${got} uit ${of}`,
    byYou: "(deur u nagesien)",
    byApp: "(deur Wraggies nagesien)",
    slip: "Dit lyk na 'n spelfout. Die regte spelling is",
    slipCounts: "Hierdie vraag toets spelling, dus sal 'n skool se memo nie die punt gee nie.",
    slipFine:
      "Skoolmemo's trek nie punte af vir spelling in lees- en inhoudsvrae nie, tensy die spelling die betekenis verander.",
    memo: "Nasienriglyn (konsep, nog nie deur 'n onderwyser nagegaan nie)",
    good: "'n Goeie antwoord:",
    also: "Ook reg:",
    reason: "Soos in 'n skool se memo: die rede kry net punte as die eerste deel reg is.",
    tick: (n) => `Merk af wat in ${n} se antwoord staan (1 punt elk):`,
    saveMarks: "Stoor die punte",
    changeMarks: "Verander die punte",
  },

  class: {
    title: "Nou in die klas",
    intro: (n) =>
      `Kies die onderwerp waarmee ${n} se klas in elke vak besig is. ${n} sien dit dan eerste. Klasse gaan dikwels vinniger of stadiger as die plan, kies dus waarmee die klas regtig besig is. ${n} kan dit ook self by die onderwerp kies.`,
    back: "Terug na vordering",
    saved: "Gestoor.",
    none: "Nie gekies nie",
    weeks: (w) => (/\d/.test(w) ? `(${/^\d+$/.test(w) ? "Week" : "Weke"} ${w})` : ""),
    englishNames:
      "Party onderwerpe is nog in Engels, omdat ons nog nie die amptelike Afrikaanse name het nie.",
    save: "Stoor",
  },

  notify: {
    title: "Kennisgewings",
    notices: {
      saved: "Gestoor.",
      all_off: "Kennisgewings is op al u fone afgeskakel.",
      bad_time: "Kies asseblief 'n tyd binne die toegelate tye.",
    },
    intro:
      "Wraggies kan gratis kort boodskappe na u foon stuur (nog net in Engels). U kind se naam, of iets wat u ingetik het, staan nooit daarin nie. Ons stuur niks tussen 20:00 en 07:00 nie.",
    thisPhone: "Hierdie foon",
    button: {
      turnOn: "Kry kennisgewings op hierdie foon",
      turnOff: "Stop kennisgewings op hierdie foon",
      on: "Hierdie foon kry kennisgewings.",
      blocked:
        "Kennisgewings vir Wraggies is op hierdie foon geblokkeer. U kan dit in die blaaier se instellings toelaat.",
      unsupported: "Kennisgewings werk nie in hierdie blaaier nie.",
      iphone:
        "Op 'n iPhone: maak Wraggies in Safari oop, tik op Share, dan 'Add to Home Screen', en maak dit van daar af oop.",
    },
    notSetUp: "Kennisgewings is nog nie op hierdie bediener opgestel nie.",
    iphone:
      "Op 'n iPhone werk kennisgewings net nadat u Wraggies by u tuisskerm gevoeg het (in Safari: Share, dan 'Add to Home Screen').",
    stopAll: (n) => `Stop op al my fone (${n})`,
    what: "Wat om te stuur",
    choices: {
      answersToCheck: ["Antwoorde om na te sien", "Kort ná 'n oefentoets met geskrewe antwoorde."],
      testReminders: [
        "Wat voorlê",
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
      `'n Kind se eie foon kan op studiedae een vriendelike herinnering wys: "${words}". Dit noem nooit punte of 'n dag wat gemis is nie, en kom nooit ná 19:00 nie. Skakel dit hier aan, en laat u kind dit dan op die foon toelaat.`,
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
