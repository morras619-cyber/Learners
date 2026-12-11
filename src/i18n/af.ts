/**
 * Afrikaans words for everything a child sees. Same shape as en.ts (TypeScript checks it).
 *
 * DRAFT: written by Claude Code, NOT yet checked by a fluent Afrikaans maths teacher (open
 * question 22, teacher checklist section 6). Maths terms follow common South African school
 * use (eenhede, tiene, honderde; veelvoud, faktor; teller, noemer) but must be checked against
 * the official Afrikaans ATP before real families use them.
 */
import { dxAf } from "./dx-af";
import { mathsAf } from "./maths-af";
import type { Messages } from "./en";

type S = string;

export const af: Messages = {
  places: ["eenhede", "tiene", "honderde", "duisende", "tienduisende"],
  placeShort: ["E", "T", "H", "D", "TD"],
  fractionNames: (d: number) =>
    ({
      2: "halwes",
      3: "derdes",
      4: "kwarte",
      5: "vyfdes",
      6: "sesdes",
      7: "sewendes",
      8: "agtstes",
      9: "negendes",
      10: "tiendes",
    })[d] ?? `${d}des`,

  prototype: "Prototipe – inhoud nog nie deur ’n onderwyser nagegaan nie",
  kids: {
    loading: "Laai tans...",
    back: "Terug",
    hi: (name: S) => `Hallo ${name}!`,
    typePin: "Tik jou PIN",
    notYou: (name: S) => `Nie ${name} nie? Gaan terug`,
    pinTyped: (n: number) => `${n} van 4 syfers getik`,
    pinWrong: "Nie heeltemal nie. Probeer weer.",
    pinLocked: "Te veel probeerslae. Vra 'n grootmens om hulp, of wag 15 minute.",
    pinDeviceBusy:
      "Baie probeerslae op hierdie foon. Wag asseblief 15 minute, of vra 'n grootmens.",
    deleteKey: "Vee uit",
    grade: (n: number) => `Graad ${n}`,
    nothingForGrade: "Nog niks om vir jou graad te oefen nie. Kyk gou weer!",
    dressUp: "Trek aan",
    logOut: "Teken uit",
    soundsOn: "Klank aan",
    soundsOff: "Klank af",
    term: (n: number) => `Kwartaal ${n}`,
    startPractice: "Begin oefen",
    noQuestions: "Nog geen oefenvrae vir hierdie onderwerp nie.",
    forGrownUps: "Vir grootmense: wat hierdie onderwerp dek",
    inClassNow: "Nou in die klas",
    markInClass: "Ons doen dit in die klas",
    unmarkInClass: "Nie meer in die klas nie",
    stillEnglish:
      "Reëls in Engels het nog nie ’n amptelike Afrikaanse bewoording nie (uit die Engelse onderrigplan).",
    questionOf: (i: number, n: number) => `Vraag ${i} van ${n}`,
    levelOf: (l: number) => `Vlak ${l} van 3`,
    progress: "Vordering",
    yourAnswer: "Jou antwoord",
    typeANumber: "Tik asseblief 'n getal.",
    check: "Kontroleer",
    checkAnswer: "Kontroleer my antwoord",
    /** Tap questions (Stage 25a). */
    trueWord: "Waar",
    falseWord: "Onwaar",
    hint: "Wenk",
    tapAll: "Tik elke regte antwoord, dan Kontroleer.",
    tapInOrder: "Tik hulle in volgorde.",
    yourOrder: "Jou volgorde",
    tapToMatch: "Tik een links, dan sy maat regs.",
    spellIt: "Spel die woord met die letters.",
    makeWord: "Tik die letters in volgorde.",
    readToMe: "Lees vir my",
    letters: "Letters",
    startAgain: "Begin weer",
    rightAnswerWas: "Die regte antwoord:",
    finishFirst: "Maak eers jou antwoord klaar, tik dan Kontroleer.",
    goodMorning: "Goeiemôre",
    goodAfternoon: "Goeiemiddag",
    goodEvening: "Goeienaand",
    readyToLearn: "Gereed om iets nuuts te leer?",
    notify: {
      title: "Jou grootmens het 'n daaglikse herinnering vir hierdie foon aangeskakel.",
      allow: "Laat herinnerings toe",
      on: "Herinnerings is aan.",
      blocked: "Herinnerings is op hierdie foon geblokkeer. Vra jou grootmens.",
      unsupported: "Hierdie foon kan nie herinnerings wys nie.",
      iphone: "Op 'n iPhone voeg jou grootmens eers Learners Kids by die tuisskerm.",
      turnOff: "Stop herinnerings",
    },
    continueLearning: "Gaan aan met leer",
    continueBtn: "Gaan aan",
    whatToLearn: "Wat wil jy leer?",
    yourProgress: "Jou XP",
    nextUnlockAt: (item: S, xp: number) => `Volgende: ${item} by ${xp} XP`,
    allUnlocked: "Jy het alles oopgesluit!",
    progressSaved: "Jou antwoorde word gestoor terwyl jy werk",
    close: "Maak toe",
    needHint: "Wil jy 'n wenk hê?",
    greatWork: "Mooi werk!",
    youEarned: "Jy het verdien",
    praise: ["Mooi so!", "Super!", "Jy het dit!", "Briljant!", "Sharp sharp!", "Slim gedink!"],
    encourage: ["Mooi probeer!", "Amper!", "Goeie poging!", "Hou aan!"],
    theAnswerIs: (a: S) => `Die antwoord is ${a}.`,
    levelUp: "Volgende vlak! Groter getalle kom.",
    next: "Volgende",
    seeResults: "Sien my uitslae",
    youGot: (right: number, total: number) => `Jy het ${right} uit ${total} reg!`,
    dailyCapReached: (cap: number) =>
      `Jy het al ${cap} XP vir vandag verdien. Jy kan steeds aanhou oefen!`,
    practiseAgain: "Oefen weer",
    chooseAnotherTopic: "Kies 'n ander onderwerp",
    unlockedNew: (items: S) => `Nuut! Jy het oopgesluit: ${items}`,
    dressUpAnimal: "Trek jou dier aan",
    moreXpToUnlock: (xp: number, item: S) =>
      `Nog ${xp} XP om die ${item.toLowerCase()} oop te sluit.`,
    dressUpYour: (animal: S) => `Trek jou ${animal.toLowerCase()} aan`,
    earnXp: "Verdien XP deur te oefen en sluit meer oop!",
    hats: "Hoede",
    backgrounds: "Agtergronde",
    noHat: "Geen hoed",
    lockedUntil: (item: S, xp: number) => `${item}, gesluit tot ${xp} XP`,
  },

  /** Die kind se kalender (Stage 31b). */
  calendar: {
    title: "My kalender",
    open: "My kalender",
    comingUp: "Wat kom",
    dontForget: "Moenie vergeet nie!",
    thisWeek: "Hierdie week",
    prevWeek: "Week tevore",
    nextWeek: "Volgende week",
    weekOf: (day: string) => `Week van ${day}`,
    today: "Vandag",
    tomorrow: "Môre",
    inDays: (n: number) => `Oor ${n} dae`,
    nothing: "Niks wat kom nie.",
    free: "Niks nie",
    done: "Klaar!",
    tapDone: "Ek is klaar",
    notDone: "Nog nie klaar nie",
    kinds: {
      test: "Toets",
      exam: "Eksamen",
      project: "Projek",
      homework: "Huiswerk",
      sport: "Sport",
      school_event: "Skool",
      other: "Ander",
    },
  },
  /** Vandag se studiesessie (Stage 31c). */
  study: {
    title: "Vandag se sessie",
    none: "Geen studiesessie vandag nie.",
    forTest: (title: string, when: string) => `Vir: ${title}, ${when}`,
    minutes: (n: number) => `Omtrent ${n} minute`,
    rounds: (done: number, of: number) => `${done} van ${of} oefenrondtes klaar`,
    done: "Alles klaar vir vandag. Mooi so!",
    review: "Vandag: gaan oor al die onderwerpe.",
    book: "Hersien dit uit jou skoolboek",
    didIt: "Ek het dit gedoen",
    goodLuck: "Sterkte vandag!",
    warmUp: "'n Vinnige opwarming, as jy wil:",
  },
  /** Oefentoetse (Stage 31d). */
  test: {
    title: "Oefentoets",
    start: "Probeer 'n oefentoets",
    today: "Probeer vandag 'n oefentoets, net soos die regte een.",
    noHints: "Net soos die regte toets: geen wenke nie. Jy sien al die antwoorde aan die einde.",
    clock: (used: number, of: number) => `${used} van omtrent ${of} minute`,
    takeYourTime: "Vat jou tyd. Jy mag ná die horlosie klaarmaak.",
    next: "Volgende",
    finish: "Klaar",
    done: "Toets klaar!",
    outOf: (n: number, of: number) => `${n} uit ${of}`,
    upFrom: (n: number) => `Op van ${n} die vorige keer`,
    lastTime: (n: number, of: number) => `Vorige keer: ${n} uit ${of}`,
    yourAnswers: "Jou antwoorde",
    youSaid: "Jy het gesê:",
    rightAnswer: "Regte antwoord:",
    onPaper: "Die regte toets het ook dele op papier:",
    again: "Probeer nog 'n oefentoets",
    // Stage 46: geskrewe antwoorde. Moet nog deur 'n Afrikaanssprekende nagegaan word.
    yourAnswerHere: "Skryf jou antwoord hier",
    lettersLeft: (n: number) => (n === 1 ? "1 letter oor" : `${n} letters oor`),
    worth: (n: number) => (n === 1 ? "1 punt" : `${n} punte`),
    onPaperNow: "Skryf hierdie deel op papier. Wys dit vir 'n grootmens as jy klaar is.",
    wroteOnPaper: "Ek het dit op papier geskryf",
    typed: {
      empty: "Skryf eers jou antwoord.",
      too_long: "Dis te lank. Maak dit 'n bietjie korter.",
      not_allowed: "Gebruik net letters, syfers en gewone leestekens.",
      long_number: "Sulke lang getalle is nie hier nodig nie.",
    },
    waiting: "'n Grootmens sal hierdie een nasien.",
    goodAnswer: "'n Goeie antwoord:",
    youWrote: "Jy het geskryf:",
    writtenOnPaper: "Jy het hierdie een op papier geskryf.",
    marksGot: (n: number, of: number) => `${n} uit ${of} ${of === 1 ? "punt" : "punte"}`,
    waitingMarks: (n: number) =>
      n === 1
        ? "1 punt wag vir 'n grootmens om na te sien."
        : `${n} punte wag vir 'n grootmens om na te sien.`,
    checkedByGrownUp: "Deur 'n grootmens nagesien",
    // Stage 47 (moet nog deur 'n Afrikaanssprekende nagegaan word).
    checkStart: "Vinnige kyk: waar staan ons?",
    checkContinue: "Gaan aan met die vinnige kyk",
    checkIntro: "'n Paar vrae om te sien waar om te begin. Dis nie 'n toets nie, net 'n kykie.",
    checkTitle: "Vinnige kyk",
    checkDone: "Dankie! Jou plan is gereed.",
    checkNext: "Jou studieplan weet nou wat om eerste te oefen.",
    rehearsal: "Kleedrepetisie",
  },
  /** Daaglikse avonture (Stage 32). Moet nog deur 'n Afrikaanssprekende nagegaan word. */
  mission: {
    title: "Vandag se avontuur",
    steps: (n: number) => (n === 1 ? "1 stap" : `${n} stappe`),
    about: (n: number) => `omtrent ${n} minute`,
    doneOf: (done: number, of: number) => `${done} van ${of} klaar`,
    letsGo: "Kom ons gaan",
    backToAdventure: "Terug na my avontuur",
    carryOn: "Gaan voort",
    carryOnAt: (n: number, of: number) => `Gaan voort (${n} van ${of} klaar)`,
    start: "Begin",
    somethingElse: "Iets anders",
    done: "Klaar",
    questions: (n: number) => `${n} vrae`,
    intro: "Hier is jou avontuur vir vandag!",
    noneToday: "Geen avontuur vandag nie. Jy kan steeds enigiets oefen.",
    kinds: {
      get_ready: "Maak gereed",
      book: "Boekhersiening",
      fix: "Maak 'n fout reg",
      remember: "Onthou",
      keep_strong: "Hou dit sterk",
      in_class: "Nou in die klas",
      new: "Iets nuuts",
    },
    stepName: (kind: string, topic: string) => `${kind}: ${topic}`,
    bookHint: "Hersien dit uit jou skoolboek en tik dan",
    lines: {
      finished: "Jy het dit gedoen! Op na die volgende een.",
      better: "Beter as laas keer. Uitstekend!",
      levelUp: "Jy het 'n vlak hoër geklim!",
      tricky: "Dit was 'n moeilike een. Jy het aangehou!",
    },
    end: {
      title: "Avontuur klaar!",
      whatYouDid: "Wat jy gedoen het",
      practised: "Wat jy geoefen het",
      earned: "XP van jou avontuur",
      bonus: (n: number) => `+${n} XP avontuurbonus`,
      capped: "Jy het al jou XP vir vandag verdien. Jou dier is steeds trots op jou!",
      levelUp: (topic: string) => `${topic}: 'n vlak hoër!`,
      home: "Terug huis toe",
    },
  },
  /** Aktiwiteite (Stage 34). */
  activity: {
    quick: "Vinnige uitdaging",
    memory: "Onthou-uitdaging",
    mastery: "Meesteruitdaging",
    puzzle: "Raaisels",
    quickAbout: "5 vrae oor onderwerpe wat jy al geoefen het",
    memoryAbout: "Onthou wat jy 'n ruk gelede geleer het",
    masteryAbout: "Wys wat jy van hierdie hele onderwerp weet. Geen wenke nie!",
    puzzleAbout: "3 wiskunderaaisels om uit te werk",
    quickPick: "Kies 'n vak vir jou vinnige uitdaging",
    quickNone:
      "'n Vinnige uitdaging meng onderwerpe wat jy al geoefen het. Oefen eers twee onderwerpe in 'n vak.",
    memoryDone: (n: number) =>
      n === 0
        ? "Jy het aangehou! Oefen weer, dan kom dit terug."
        : n === 1
          ? "Jy het 1 ding van vroeër onthou!"
          : `Jy het ${n} dinge van vroeër onthou!`,
    masteryPassed: "Meesteruitdaging klaar!",
    masteryNotYet: "Nog nie. Oefen nog 'n bietjie en probeer môre weer.",
    masteryTomorrow: "Jy het vandag die meesteruitdaging gedoen. Probeer môre weer!",
    starLabel: "Meesteruitdaging klaar",
    puzzlesDone: "Raaisels klaar!",
    anotherQuick: "Nog 'n vinnige uitdaging",
    morePuzzles: "Nog raaisels",
    backToSubject: "Terug na die vak",
    noHints: "Geen wenke in hierdie uitdaging nie. Doen jou bes!",
    moreWays: "Nog maniere om te oefen",
  },
  names: {
    lion: "Leeu",
    giraffe: "Kameelperd",
    elephant: "Olifant",
    zebra: "Sebra",
    rhino: "Renoster",
    hippo: "Seekoei",
    leopard: "Luiperd",
    penguin: "Pikkewyn",
    turtle: "Skilpad",
    owl: "Uil",
    butterfly: "Skoenlapper",
    dolphin: "Dolfyn",
    cap: "Pet",
    bow: "Strik",
    flower: "Blom",
    "top-hat": "Hoë hoed",
    crown: "Kroon",
    star: "Ster",
    "grad-cap": "Akademiese hoed",
    sky: "Lug",
    sunshine: "Sonskyn",
    grass: "Gras",
    sunset: "Sonsondergang",
    ocean: "See",
    night: "Naghemel",
    rainbow: "Reënboog",
  },

  visuals: {
    dots: (rows: S, cols: S) => `${rows} rye van ${cols} kolletjies`,
    pairs: (n: S) => `${n} kolletjies in pare`,
    numberLine: (step: S) => `'n Getallelyn wat in ${step}'e spring`,
    roundLine: (n: S, below: S, above: S) => `${n} op 'n getallelyn tussen ${below} en ${above}`,
    placeValue: (numbers: S) => `'n Plekwaardetabel vir ${numbers}`,
    placeMarked: (place: S) => `, met die ${place} gemerk`,
    and: "en",
    columns: (a: S, plus: boolean, b: S) =>
      `${a} ${plus ? "plus" : "minus"} ${b} in kolomme geskryf`,
    fractionBars: (d: S, a: S, b: S) =>
      `'n Strook in ${d} gelyke dele, ${a} blou en ${b} oranje ingekleur`,
    fractionStrip: (d: S, n: S) => `'n Strook in ${d} gelyke dele gesny, met ${n} ingekleur`,
    barModel: (total: S, part: S) =>
      `'n Strook van ${total}, met 'n deel van ${part} en 'n ontbrekende deel`,
    halfway: "halfpad",
  },

  q: {
    countOn: (forwards: boolean, step: S, list: S) =>
      `Tel ${forwards ? "vorentoe" : "agteruit"} in ${step}'e. Watter getal kom volgende?\n${list}, ___`,
    countOnStep: (forwards: boolean, step: S, last: S, ans: S) =>
      `Elke getal is ${step} ${forwards ? "meer" : "minder"} as die een voor hom: ${last} ${
        forwards ? "+" : "−"
      } ${step} = ${ans}.`,
    compare: (bigger: boolean) => `Watter getal is ${bigger ? "groter" : "kleiner"}?`,
    compareMoreDigits: (big: S) => `${big} het meer syfers, dus is dit groter.`,
    compareFromLeft: (place: S, x: S, y: S, big: S) =>
      `Vergelyk van links af. Die eerste syfers wat verskil, is by die ${place}: ${x} en ${y}. Dus is ${big} groter.`,
    oddOrEven: (n: S) => `Is ${n} onewe of ewe?`,
    odd: "Onewe",
    even: "Ewe",
    oddEvenStep: (last: S, n: S, isEven: boolean) =>
      `Kyk na die laaste syfer: ${last}. Getalle wat op 0, 2, 4, 6 of 8 eindig, is ewe; getalle wat op 1, 3, 5, 7 of 9 eindig, is onewe. Dus is ${n} ${
        isEven ? "ewe" : "onewe"
      }.`,
    placeValue: (d: S, n: S) => `Wat is die waarde van die syfer ${d} in ${n}?`,
    placeValueStep: (d: S, place: S, pv: S, value: S) =>
      `Die ${d} staan by die ${place}, dus is sy waarde ${d} × ${pv} = ${value}.`,
    placeValueWords: (d: S, place: S, value: S) =>
      `Die ${d} staan by die ${place}, dus is dit ${value} werd.`,
    roundOff: (n: S, unit: S) => `Rond ${n} af tot die naaste ${unit}.`,
    roundAlready: (n: S, unit: S) => `${n} is reeds 'n veelvoud van ${unit}, dus bly dit ${n}.`,
    roundStep: (n: S, below: S, above: S, place: S, digit: S, up: boolean, ans: S) =>
      `${n} is tussen ${below} en ${above}. Kyk na die syfer by die ${place}: ${digit}. ${
        up ? "5 of meer, dus rond op" : "Minder as 5, dus rond af"
      } tot ${ans}.`,
    missingAddend: (a: S, total: S) => `Watter getal pas in die blokkie?\n${a} + □ = ${total}`,
    missingAddendStep: (total: S, a: S, ans: S) =>
      `${total} − ${a} = ${ans}. Kontroleer: ${a} + ${ans} = ${total}.`,
    addZeroStep: (n: S) => `As jy 0 bytel, verander die getal nie, dus is die antwoord ${n}.`,
    addStep: (parts: S, ans: S) =>
      `Breek die getalle op volgens plekwaarde en tel elke deel bymekaar: ${parts} = ${ans}.`,
    subtractStep: (a: S, b: S, ans: S) =>
      `${a} − ${b} = ${ans}. Kontroleer met optel: ${b} + ${ans} = ${a}.`,
    multiplyBreak: (a: S, tens: S, units: S, b: S, tb: S, ub: S, ans: S) =>
      `Breek ${a} op in ${tens} en ${units}: ${tens} × ${b} = ${tb} en ${units} × ${b} = ${ub}. Tel hulle bymekaar: ${tb} + ${ub} = ${ans}.`,
    multiplyOneMore: (a: S, bm1: S, prod: S, ans: S) =>
      `${a} × ${bm1} = ${prod}. Tel nog een ${a} by: ${prod} + ${a} = ${ans}.`,
    multiplyByOne: (a: S, ans: S) => `Enige getal maal 1 bly dieselfde: ${a} × 1 = ${ans}.`,
    multipleOf: (d: S) => `Watter getal is 'n veelvoud van ${d}?`,
    multipleOfStep: (ans: S, d: S, k: S) =>
      `${ans} ÷ ${d} = ${k} met niks oor nie, dus is ${ans} 'n veelvoud van ${d}.`,
    factorOf: (n: S) => `Watter getal is 'n faktor van ${n}?`,
    factorOfStep: (n: S, ans: S, k: S) =>
      `${n} ÷ ${ans} = ${k} met niks oor nie, dus is ${ans} 'n faktor van ${n}.`,
    divideStep: (n: S, d: S, q: S) =>
      `${n} ÷ ${d} = ${q}. Kontroleer met maal: ${d} × ${q} = ${n}.`,
    fractionStep: (d: S, a: S, b: S, sum: S, ans: S) =>
      `Die noemers (onderste getalle) is dieselfde, dus hou ${d} en tel die tellers (boonste getalle) bymekaar: ${a} + ${b} = ${sum}. Antwoord: ${ans}.`,
  },

  tutor: {
    addStart: (a: S, b: S) => `Kom ons werk ${a} + ${b} uit. Breek die getalle in dele op!`,
    addBrokenUp: () => `Verdeel elke getal volgens plekwaarde.`,
    addPlace: (place: S, x: S, y: S, sum: S) => `Tel die ${place} bymekaar: ${x} + ${y} = ${sum}`,
    addTogether: (parts: S, total: S) => `Sit nou die dele bymekaar: ${parts} = ${total}`,
    estimateCheck: (a: S, ra: S, b: S, rb: S, sum: S) =>
      `Kontroleer: ${a} is omtrent ${ra}, ${b} is omtrent ${rb}. ${ra} + ${rb} = ${sum}. Naby! ✓`,

    subStart: (a: S, b: S) => `${a} − ${b}: begin by ${b} en spring op tot by ${a}.`,
    missingStart: (a: S, total: S) =>
      `${a} + □ = ${total}: begin by ${a} en spring op tot by ${total}.`,
    jump: (size: S, to: S) => `Spring ${size} tot by ${to}.`,
    jumpsTotal: (sum: S, total: S) => `Tel die spronge bymekaar: ${sum} = ${total}`,
    sameNumbers: (a: S) => `${a} min ${a} laat niks oor nie: 0.`,
    checkAdd: (b: S, ans: S, a: S) => `Kontroleer: ${b} + ${ans} = ${a} ✓`,

    rowsOf: (a: S, b: S) => `${a} × ${b} beteken ${a} rye van ${b}.`,
    times1: (n: S) => `Maal 1 hou 'n getal dieselfde: ${n} × 1 = ${n}`,
    times10: (n: S, ans: S) => `Maal 10: sit 'n 0 agteraan! ${n} × 10 = ${ans}`,
    times2: (n: S, ans: S) => `Maal 2 beteken verdubbel: ${n} + ${n} = ${ans}`,
    times9Idea: (n: S) => `Slim truuk: × 9 is × 10, min een ${n}.`,
    times9a: (n: S, ten: S) => `${n} × 10 = ${ten}`,
    times9b: (ten: S, n: S, ans: S) => `${ten} − ${n} = ${ans}`,
    times5Idea: () => `Slim truuk: × 5 is die helfte van × 10.`,
    times5a: (n: S, ten: S) => `${n} × 10 = ${ten}`,
    times5b: (ten: S, ans: S) => `Die helfte van ${ten} is ${ans}.`,
    times4Idea: () => `Slim truuk: × 4 is verdubbel, en dan weer verdubbel.`,
    double: (n: S, ans: S) => `Verdubbel ${n}: ${n} + ${n} = ${ans}`,
    splitRows: (b: S, x: S, y: S) => `Breek ${b} op in ${x} en ${y}: makliker stukke!`,
    product: (x: S, y: S, ans: S) => `${x} × ${y} = ${ans}`,
    addParts: (parts: S, total: S) => `Tel die stukke bymekaar: ${parts} = ${total}`,
    breakFactor: (n: S, parts: S) => `Breek ${n} op in ${parts}.`,
    breakBoth: (a: S, aParts: S, b: S, bParts: S) =>
      `Breek ${a} op in ${aParts} en ${b} in ${bParts}.`,

    divStart: (n: S, d: S) => `${n} ÷ ${d}: hoeveel spronge van ${d} neem jou van 0 tot by ${n}?`,
    countIn: (d: S, list: S) => `Tel in ${d}'e: ${list}.`,
    jumpsCount: (q: S, n: S, d: S) => `Dis ${q} spronge, dus ${n} ÷ ${d} = ${q}`,
    divBreak: (n: S, parts: S) => `Breek ${n} op in maklike dele: ${parts}.`,
    divPart: (x: S, d: S, q: S) => `${x} ÷ ${d} = ${q}`,
    checkTimes: (d: S, q: S, n: S) => `Kontroleer: ${d} × ${q} = ${n} ✓`,

    eachJump: (sign: S, step: S) => `Elke sprong is ${sign}${step}.`,
    oneMoreJump: (from: S, op: S, step: S, ans: S) =>
      `Nog een sprong: ${from} ${op} ${step} = ${ans}`,

    lineUp: () => `Skryf die getalle in 'n plekwaardetabel.`,
    moreDigits: (big: S) => `${big} het meer syfers, dus is dit groter.`,
    samePlaces: (places: S) => `Die ${places} is dieselfde. Kyk na die volgende plek.`,
    differentPlace: (place: S, x: S, y: S, more: S, big: S) =>
      `${place}: ${x} en ${y}. ${more} is meer, dus is ${big} groter.`,
    soBigger: (ans: S) => `Die groter getal is dus ${ans}.`,
    soSmaller: (ans: S) => `Die kleiner getal is dus ${ans}.`,

    pairsStart: (n: S) => `Sit ${n} kolletjies in pare.`,
    leftOver: (n: S) => `Een kolletjie bly oor, dus is ${n} onewe.`,
    noneLeft: (n: S) => `Geen kolletjies bly oor nie, dus is ${n} ewe.`,
    lastDigit: () => `Groot getal? Kyk net na die laaste syfer!`,
    lastDigitIs: (d: S, kind: S, n: S) => `${d} is ${kind}, dus is ${n} ${kind}.`,
    odd: "onewe",
    even: "ewe",

    putInChart: (n: S) => `Sit ${n} in die plekwaardetabel.`,
    digitIn: (digit: S, place: S) => `Die ${digit} staan in die ${place}-kolom.`,
    worth: (digit: S, pv: S, value: S) => `${digit} × ${pv} = ${value}. Dis wat dit werd is!`,
    worthWords: (digit: S, place: S, value: S) =>
      `Die ${digit} in die ${place}-kolom is ${value} werd.`,

    between: (n: S, below: S, above: S) => `${n} is tussen ${below} en ${above}.`,
    halfway: (half: S) => `Halfpad is ${half}.`,
    roundUp: (n: S, ans: S) => `${n} is op of verby halfpad, dus rond op tot ${ans}.`,
    roundDown: (n: S, ans: S) => `${n} is voor halfpad, dus rond af tot ${ans}.`,
    alreadyRound: (n: S, unit: S) => `${n} is reeds 'n veelvoud van ${unit}. Dit bly ${n}.`,
    roundTip: (place: S, digit: S) =>
      `Kortpad: kyk na die syfer by die ${place} (${digit}). 5 of meer? Rond op. Minder? Rond af.`,

    addZero: () => `0 bytel beteken jy tel niks by nie.`,
    addZeroAns: (sum: S, n: S) => `${sum} = ${n}`,

    multiplesAre: (d: S) => `Veelvoude van ${d} is die getalle waarop jy land as jy in ${d}'e tel.`,
    isMultiple: (ans: S, d: S) => `${ans} is 'n veelvoud van ${d}!`,
    divideNoneLeft: (n: S, d: S, k: S) => `${n} ÷ ${d} = ${k} met niks oor nie.`,
    groupsOf: (n: S, f: S) => `Kan ${n} kolletjies in gelyke groepe van ${f} gaan?`,
    isFactor: (k: S, f: S, n: S) =>
      `Ja! ${k} groepe van ${f}, niks oor nie. ${f} is 'n faktor van ${n}.`,
    factorTimes: (k: S, f: S, n: S) => `${k} × ${f} = ${n}`,

    barParts: (d: S, name: S) => `Die strook het ${d} gelyke dele: ${name}.`,
    colourA: (a: S, d: S) => `${a}/${d}: kleur ${a} dele in.`,
    colourB: (b: S, d: S) => `${b}/${d}: kleur nog ${b} dele in.`,
    fractionSum: (a: S, b: S, sum: S, d: S) => `${a} + ${b} = ${sum} dele. Dis dus ${sum}/${d}!`,
    sameBottom: (d: S) => `Die onderste getal bly ${d}: die dele is ewe groot.`,
  },

  help: {
    notQuite: "Nie heeltemal nie. Kyk weer.",
    youSaid: (a: string) => `Jy het ${a} gesê.`,
    showAnswer: "Wys my die antwoord",
    alreadyTried: "reeds probeer",
    gotIt: "Jy het dit! Mooi so dat jy weer probeer het.",
    hereIsHow: "Só werk dit.",
    nowYou: "Probeer nou hierdie een self.",
    twinRight: "Mooi so! Jy het dit self gedoen.",
    twinWrong: "Hierdie een is moeilik. Kom ons hou aan oefen.",
    shown: "Hier is die antwoord. Kom ons hou aan oefen.",
    rightWithHelp: (n: number) =>
      n === 1 ? "Met hulp het jy nog 1 reg gekry." : `Met hulp het jy nog ${n} reg gekry.`,
  },
  /** Stage 49b: die "Nooit opgegee nie"-plakker (volharding, nooit foute nie). */
  sticker: {
    name: "Nooit opgegee nie",
    earned: "Nuwe plakker!",
    why: {
      kept_going: "Jy het aangehou, en jy het dit reggekry!",
      came_back: "Jy het teruggekom na 'n moeilike een. Dit vat moed.",
      finished_hard_one: "Jy het 'n moeilike een self klaargemaak.",
    },
    count: (n: number) =>
      n === 1 ? "Jy het 1 Nooit-opgegee-plakker." : `Jy het ${n} Nooit-opgegee-plakkers.`,
  },
  tutorUi: {
    showMeHow: "Wys my hoe",
    smartWay: "Sien die slim manier",
    title: "Kom ons leer!",
    example: "'n Voorbeeld",
    yourQuestion: "Jou vraag",
    next: "Volgende",
    back: "Terug",
    again: "Kyk weer",
    done: "Ek is reg!",
    close: "Maak toe",
    showAgain: "Wys my weer",
    stepOf: (i: number, n: number) => `Stap ${i} van ${n}`,
  },
  /** Check-up (diagnosis) questions, lessons and screens. */
  dx: dxAf,
  mq: mathsAf,
};
