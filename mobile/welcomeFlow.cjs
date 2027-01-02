/**
 * The child's welcome (founder, 18 December 2026): the words the buddy says and the small rules
 * the phone keeps, in English and Afrikaans. The server decides who gets the welcome, which
 * questions come first and which game follows (src/learning/welcome.ts); the phone only shows it.
 * New Afrikaans wording: for language review.
 */
const MAX_PICKS = 3;

const WORDS = [
  {
    hello: (name) => [
      "Hello " + name + "! It's so nice to meet you.",
      "I'm here to help you with your schoolwork.",
    ],
    enjoysAsk: "Which subjects do you enjoy the most?",
    enjoysYes: "Ahh, those are fun subjects!",
    enjoysNone: "That's okay. We'll find something fun together.",
    hardAsk: "Now, which subjects feel hard for you?",
    hardShy:
      "Don't be shy. Lots of learners find some subjects tricky. Together we'll sort it out.",
    hardYes: "Thank you for telling me. We'll start there.",
    hardNone: "Great! Let's see where we can start.",
    pickUpTo: "Pick up to 3.",
    ready: "Let's try a few questions. It's not a test. It helps me know where to start.",
    go: "Let's go",
    gameAsk: "Thank you for trying! Now let's play for a bit.",
    play: "Let's play",
    skip: "Skip",
    next: "Next",
    tour: [
      ["practice", "Practice Centre", "Practise any subject, one skill at a time."],
      ["homework", "Homework Helper", "This is where you'll get help with your homework."],
      ["plan", "Study plan", "Your plan shows what to practise each day."],
      ["calendar", "My calendar", "Your calendar shows the tests and tasks coming up."],
    ],
    tourTitle: "Let me show you around",
    byeReady:
      "You can look around as long as you like. I hope to see you again tomorrow. I'll have something ready for you!",
    byeLater: "You can look around as long as you like. I hope to see you again tomorrow!",
    lookAround: "Look around",
    tryAgain: "Try again",
    failed: "Could not connect. Try again in a moment.",
  },
  {
    hello: (name) => [
      "Hallo " + name + "! Dis so lekker om jou te ontmoet.",
      "Ek is hier om jou met jou skoolwerk te help.",
    ],
    enjoysAsk: "Watter vakke geniet jy die meeste?",
    enjoysYes: "Ag, dis lekker vakke!",
    enjoysNone: "Dis reg so. Ons sal saam iets lekkers vind.",
    hardAsk: "En watter vakke voel vir jou moeilik?",
    hardShy:
      "Moenie skaam wees nie. Baie leerders vind party vakke moeilik. Saam sal ons dit uitsorteer.",
    hardYes: "Dankie dat jy my vertel het. Ons begin daar.",
    hardNone: "Wonderlik! Kom ons kyk waar ons kan begin.",
    pickUpTo: "Kies tot 3.",
    ready: "Kom ons probeer ’n paar vrae. Dis nie ’n toets nie. Dit help my weet waar om te begin.",
    go: "Kom ons begin",
    gameAsk: "Dankie dat jy probeer het! Kom ons speel nou ’n bietjie.",
    play: "Kom ons speel",
    skip: "Slaan oor",
    next: "Volgende",
    tour: [
      ["practice", "Oefensentrum", "Oefen enige vak, een vaardigheid op ’n slag."],
      ["homework", "Huiswerkhulp", "Hier kry jy hulp met jou huiswerk."],
      ["plan", "Studieplan", "Jou plan wys wat om elke dag te oefen."],
      ["calendar", "My kalender", "Jou kalender wys die toetse en take wat kom."],
    ],
    tourTitle: "Kom ek wys jou rond",
    byeReady:
      "Jy kan so lank rondkyk as wat jy wil. Ek hoop om jou môre weer te sien. Ek sal iets vir jou gereed hê!",
    byeLater: "Jy kan so lank rondkyk as wat jy wil. Ek hoop om jou môre weer te sien!",
    lookAround: "Kyk rond",
    tryAgain: "Probeer weer",
    failed: "Kon nie koppel nie. Probeer weer oor ’n oomblik.",
  },
];

const words = (lang) => WORDS[lang ? 1 : 0];

/**
 * The stops of the look around. The study plan is a stop only while the home has a tile for it:
 * with the intelligent home it is inside My Calendar (LE2.14). The first stop has the name its
 * tile has on the home now ("Learn & Practise" there).
 */
const tourStops = (lang, centres) =>
  words(lang)
    .tour.filter(([id, title]) => id !== "plan" || centres.some((c) => c[lang ? 3 : 2] === title))
    .map(([id, title, about]) => [
      id,
      (id === "practice" && centres.find((c) => c[0] === id)?.[lang ? 3 : 2]) || title,
      about,
    ]);

/** Tap a subject card: on, off, or nothing when three are already picked. */
function togglePick(picks, code) {
  if (picks.includes(code)) return picks.filter((c) => c !== code);
  if (picks.length >= MAX_PICKS) return picks;
  return [...picks, code];
}

const isCode = (c) => typeof c === "string" && /^[A-Z]{2,10}$/.test(c);

/** The server's welcome reply, checked: anything unexpected is no welcome. */
function welcomeReply(data) {
  if (!data || data.version !== 1 || data.needed !== true) return { needed: false };
  const subjects = Array.isArray(data.subjects)
    ? data.subjects.filter((s) => s && isCode(s.code) && typeof s.name === "string")
    : [];
  if (subjects.length === 0) return { needed: false };
  const own = new Set(subjects.map((s) => s.code));
  const said = data.said || {};
  const keep = (list) => (Array.isArray(list) ? list.filter((c) => own.has(c)) : []);
  return {
    needed: true,
    subjects,
    avatarKey: typeof said.avatarKey === "string" ? said.avatarKey : null,
    enjoys: keep(said.enjoys).slice(0, MAX_PICKS),
    hard: keep(said.hard).slice(0, MAX_PICKS),
  };
}

/** What to open first: {kind: "checkup" | "practice", topicId} or null. */
function firstActivity(data) {
  const f = data && data.version === 1 ? data.first : null;
  if (!f || typeof f.topicId !== "string" || !["checkup", "practice"].includes(f.kind)) return null;
  return { kind: f.kind, topicId: f.topicId };
}

/** The game's topic and subject, or null. */
function gameTopic(data) {
  const g = data && data.version === 1 ? data.game : null;
  if (!g || typeof g.topicId !== "string") return null;
  return { topicId: g.topicId, subjectCode: typeof g.subjectCode === "string" ? g.subjectCode : null };
}

module.exports = { MAX_PICKS, WORDS, words, tourStops, togglePick, welcomeReply, firstActivity, gameTopic };
