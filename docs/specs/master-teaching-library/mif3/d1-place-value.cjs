// MIF3.2 demonstration D1 (founder approval, 21 December 2026): Grade 2 place value.
// A child sees 46 but reads the 4 as 4 (r2 PV-001, error pattern PV_DIGIT_FACE).
//
// Three draft Master Teaching Library lessons, in the same review-authoring shape the MTL5B
// compiler produces, so the same projection and the same validator (envelope.cjs) apply:
//   LESSON-PV-001-A  first teaching: the child groups 46 loose blocks into tens (ST-PV-01)
//   LESSON-PV-001-B  alternative: jumps of ten on a number line (ST-PV-03)
//   LESSON-CNT-001-A step back: count, stop, say how many (ST-CNT-01; r2 prerequisite CNT-001)
//
// Curriculum placement (checked before building, curriculum-researcher, 21 December 2026):
// Grade 2 Term 2, place value of numbers 11 to 50 (CAPS FP 2011 PDF p.62; 2023/24 ATP Gr 2
// G2-T2-06, p.4; 46 falls in weeks 7-10, "to 50"). Every number a child sees here is 50 or less.
// CAPS teaches grouping loose objects into tens and expects learners "to count in ones to make
// the groups of tens" (printed pp.163-164; PDF pp.220-222), and records "48 = 4 groups of tens and 8 loose
// ones / 48 = 40 and 8" (PDF p.258). CAPS warns that "simply showing learners a group of ten
// and telling them" does not build the idea (printed p.163): so the child makes the tens, decides
// when no more ten can be made, and counts the result before anything is named. Number lines
// and jumps of ten are CAPS techniques (PDF pp.224, 231, 239); using them to show place value
// is our own design (teacher review required). The English page numbers above are CAPS
// English. Afrikaans uses the usual Grondslagfase words (tiene en ene, los ene, groep van tien,
// getallelyn, spronge); the KABV Grondslagfase document is not in docs/sources, so these are
// checked by a language reviewer only, not against KABV (open question). "Staan vir" is our
// child-friendly wording: teacher review required.
//
// Board actions the child does on the model (draft, D1 only): bundle (one block at a time into
// the tray), makeTens (fill trays until the child decides no more ten can be made), countOn
// (count the tens, then the loose ones), jumpTo (jump with +10 or +1 and say "I'm there"),
// countOut and take (count blocks; take decides when 10 are counted).
//
// Draft, review only: not teacher-reviewed, never released (releaseAllowed false). Private
// authoring material: it holds the routes and the answers. Only renderer envelopes leave it.
const B = (en, af) => ({ en, af });
const seq = (n) => Array.from({ length: n }, (_, i) => i);

// ---- models -----------------------------------------------------------------------------
const tensOnes = (id, label, tens, ones) => ({ id, label, usage: "selection", kind: "tensOnes", tens, ones });
const jumpLine = (id, label, end, jumps = []) => ({
  id,
  label,
  usage: "coordinate",
  kind: "jumpLine",
  start: 0,
  end,
  labelsEvery: 10,
  at: jumps.reduce((n, j) => n + j, 0),
  jumps: jumps.map((size) => ({ size })),
});
const counters = (id, label, n, red = 0, selected = 0) => ({
  id,
  label,
  usage: "selection",
  kind: "counters",
  whole: id + ".all",
  items: seq(n).map((i) => ({ id: `${id}.${i}`, shape: "square", color: i < red ? "red" : "blue" })),
  selectedIds: seq(selected).map((i) => `${id}.${i}`),
});
const num = (id, n) => ({
  id,
  symbol: String(n),
  components: String(n)
    .split("")
    .map((value, i) => ({ id: `${id}.${i === 0 ? "t" : "o"}`, value })),
});
const sym = (id, symbol) => ({ id, symbol });

const BLOCKS = B("Blocks", "Blokkies");
const LINE = B("Number line", "Getallelyn");

// ---- frames -------------------------------------------------------------------------------
let task = null;
const frame = (id, moment, { look, prompt, math = [], models = [], attention = [], action, route, mode = "teaching", elicitation }) => ({
  id,
  stepId: id,
  taskId: task,
  mode,
  moment,
  elicitation: elicitation ?? (action.kind === "choose" ? "scaffolded" : "instruction"),
  assistance: "teaching",
  chalkPolicy: "manual",
  look,
  prompt: [{ id: "say", text: prompt }],
  math,
  models,
  comparison: [],
  presentation: "models",
  attention,
  action: { id: "act-" + id, ...action },
  route,
});
const focus = (targets, why) => ({ role: "focus", targets, why });
const hold = (targets, why) => ({ role: "hold", targets, why });
const next = (frameId) => ({ kind: "next", frameId });
const choose = (label, options) => ({
  kind: "choose",
  label,
  choices: options.map((o, i) => ({ id: "option-" + (i + 1), label: o })),
});
// A prediction is never marked: every choice goes on, and the choice is only recorded.
const anyChoice = (frameId) => ({ kind: "choice", correctOptionId: "option-1", onCorrect: frameId, onOther: frameId, unmarked: true });
const choice = (correct, onCorrect, onOther) => ({ kind: "choice", correctOptionId: "option-" + correct, onCorrect, onOther });
const go = (label) => ({ kind: "continue", label });
const done = (label) => ({ kind: "finishTeaching", label });

// `shows`: an answer a child could actually give for this input, and the r2 error pattern it
// would show. Answers that show no taxonomy pattern are left out (they read "no known mix-up").
const independent = (id, prompt, answer, purpose, shows, input = "integer") => ({
  id,
  role: "independent",
  prompt,
  response: { input, acceptance: input, answer },
  purpose,
  shows,
});

// ---- LESSON-PV-001-A: build 46 with tens -------------------------------------------------
function lessonA() {
  task = "pv2.build.46";
  const f = [
    frame("predict", "look", {
      elicitation: "visual-prediction",
      look: B("Here are 46 blocks.", "Hier is 46 blokkies."),
      prompt: B("Let's build 46!", "Kom ons bou 46!"),
      math: [num("n46", 46)],
      models: [tensOnes("blocks", BLOCKS, 0, 46)],
      action: choose(B("What does the 4 in 46 stand for?", "Waarvoor staan die 4 in 46?"), [
        B("4 blocks", "4 blokkies"),
        B("40 blocks", "40 blokkies"),
        B("Not sure yet", "Ek weet nog nie"),
      ]),
      route: anyChoice("first-ten"),
    }),
    frame("first-ten", "do", {
      look: B("Counting 46 blocks one by one is slow. Let's make tens.", "Dit vat lank om 46 blokkies een vir een te tel. Kom ons maak tiene."),
      prompt: B("Put 10 blocks in the tray.", "Sit 10 blokkies in die bak."),
      math: [num("n46", 46)],
      models: [tensOnes("blocks", BLOCKS, 0, 46)],
      attention: [focus(["blocks.tray"], B("10 blocks together make one ten.", "10 blokkies saam maak een tien."))],
      action: { kind: "bundle", label: B("Tap a loose block.", "Tik op ’n los blokkie."), objectId: "blocks", times: 1, each: "cube" },
      route: next("more-tens"),
    }),
    frame("more-tens", "do", {
      look: B("One ten! Make more tens. Stop when you can't make a ten.", "Een tien! Maak nog tiene. Stop as jy nie nog ’n tien kan maak nie."),
      prompt: B("Make more tens.", "Maak nog tiene."),
      math: [num("n46", 46)],
      models: [tensOnes("blocks", BLOCKS, 1, 36)],
      attention: [hold(["blocks.ones"], B("A ten needs 10 blocks.", "’n Tien het 10 blokkies nodig."))],
      action: { kind: "makeTens", label: B("Tap the loose blocks to fill the tray.", "Tik op die los blokkies om die bak vol te maak."), objectId: "blocks" },
      route: next("count"),
    }),
    frame("count", "do", {
      look: B("Let's count all the blocks.", "Kom ons tel al die blokkies."),
      prompt: B("Count in tens, then in ones.", "Tel in tiene, dan in ene."),
      math: [num("n46", 46)],
      models: [tensOnes("blocks", BLOCKS, 4, 6)],
      attention: [
        focus(["blocks.tens"], B("Count the tens: 10, 20, 30, 40.", "Tel die tiene: 10, 20, 30, 40.")),
        hold(["blocks.ones"], B("Then the loose blocks: 41, 42 …", "Dan die los blokkies: 41, 42 …")),
      ],
      action: { kind: "countOn", label: B("Tap the tens, then the loose blocks.", "Tik op die tiene, dan op die los blokkies."), objectId: "blocks" },
      route: next("which-digit"),
    }),
    frame("which-digit", "check", {
      look: B("We counted 46 blocks.", "Ons het 46 blokkies getel."),
      prompt: B("Look at 46.", "Kyk na 46."),
      math: [num("n46", 46)],
      models: [tensOnes("blocks", BLOCKS, 4, 6)],
      action: choose(B("Which digit tells how many tens?", "Watter syfer sê hoeveel tiene?"), [B("4", "4"), B("6", "6")]),
      route: choice(1, "revisit", "which-help"),
    }),
    frame("which-help", "why", {
      look: B("We made 4 tens. The 4 in 46 shows the 4 tens.", "Ons het 4 tiene gemaak. Die 4 in 46 wys die 4 tiene."),
      prompt: B("4 tens", "4 tiene"),
      math: [num("n46", 46)],
      models: [tensOnes("blocks", BLOCKS, 4, 6)],
      attention: [
        focus(["n46.t", "blocks.tens"], B("4 tens.", "4 tiene.")),
        hold(["n46.o", "blocks.ones"], B("6 loose blocks.", "6 los blokkies.")),
      ],
      action: go(B("Next", "Volgende")),
      route: next("revisit"),
    }),
    frame("revisit", "check", {
      look: B("Remember your first guess? Look at the blocks now.", "Onthou jy jou eerste raaiskoot? Kyk nou na die blokkies."),
      prompt: B("Look at the 4 tens.", "Kyk na die 4 tiene."),
      math: [num("n46", 46)],
      models: [tensOnes("blocks", BLOCKS, 4, 6)],
      action: choose(B("What does the 4 in 46 stand for?", "Waarvoor staan die 4 in 46?"), [B("40 blocks", "40 blokkies"), B("4 blocks", "4 blokkies")]),
      route: choice(1, "contrast", "revisit-help"),
    }),
    frame("revisit-help", "why", {
      look: B("Each ten has 10 blocks: 10, 20, 30, 40. The 4 stands for 40 blocks.", "Elke tien het 10 blokkies: 10, 20, 30, 40. Die 4 staan vir 40 blokkies."),
      prompt: B("4 tens = 40", "4 tiene = 40"),
      math: [num("n46", 46)],
      models: [tensOnes("blocks", BLOCKS, 4, 6)],
      attention: [focus(["n46.t", "blocks.tens"], B("Count in tens: 10, 20, 30, 40.", "Tel in tiene: 10, 20, 30, 40."))],
      action: go(B("Next", "Volgende")),
      route: next("contrast"),
    }),
    frame("contrast", "why", {
      look: B("Someone made 46 with 4 blocks and 6 blocks.", "Iemand het 46 gemaak met 4 blokkies en 6 blokkies."),
      prompt: B("Which one has 46 blocks?", "Watter een het 46 blokkies?"),
      math: [num("n46", 46)],
      models: [counters("few", B("4 blocks and 6 blocks", "4 blokkies en 6 blokkies"), 10, 4), tensOnes("blocks", B("4 tens and 6 blocks", "4 tiene en 6 blokkies"), 4, 6)],
      action: choose(B("Choose one.", "Kies een."), [B("4 blocks and 6 blocks", "4 blokkies en 6 blokkies"), B("4 tens and 6 blocks", "4 tiene en 6 blokkies")]),
      route: choice(2, "summary", "contrast-help"),
    }),
    frame("contrast-help", "why", {
      look: B("4 blocks and 6 blocks make only 10. 4 tens and 6 blocks make 46.", "4 blokkies en 6 blokkies is net 10. 4 tiene en 6 blokkies is 46."),
      prompt: B("The 4 is 4 tens, not 4 blocks.", "Die 4 is 4 tiene, nie 4 blokkies nie."),
      math: [num("n46", 46)],
      models: [counters("few", B("4 blocks and 6 blocks", "4 blokkies en 6 blokkies"), 10, 4), tensOnes("blocks", B("4 tens and 6 blocks", "4 tiene en 6 blokkies"), 4, 6)],
      attention: [
        focus(seq(10).map((i) => "few." + i), B("Only 10 blocks.", "Net 10 blokkies.")),
        hold(["blocks.tens"], B("4 tens: 40 blocks.", "4 tiene: 40 blokkies.")),
      ],
      action: go(B("Next", "Volgende")),
      route: next("summary"),
    }),
    frame("summary", "look", {
      look: B("You found it!", "Jy het dit gevind!"),
      prompt: B("46 = 40 + 6", "46 = 40 + 6"),
      math: [num("n46", 46), sym("eq", "="), sym("m40", "40"), sym("plus", "+"), sym("m6", "6")],
      models: [tensOnes("blocks", BLOCKS, 4, 6)],
      attention: [
        focus(["n46.t", "blocks.tens", "m40"], B("The 4 stands for 4 tens: 40.", "Die 4 staan vir 4 tiene: 40.")),
        hold(["n46.o", "blocks.ones", "m6"], B("The 6 stands for 6 ones.", "Die 6 staan vir 6 ene.")),
      ],
      action: go(B("I see it", "Ek sien dit")),
      route: next("guided-23"),
    }),
  ];
  task = "pv2.guided.23";
  f.push(
    frame("guided-23", "do", {
      mode: "guided",
      look: B("Your turn. Make tens from 23 blocks.", "Nou is dit jou beurt. Maak tiene van 23 blokkies."),
      prompt: B("Make tens.", "Maak tiene."),
      math: [num("n23", 23)],
      models: [tensOnes("g23", BLOCKS, 0, 23)],
      action: { kind: "makeTens", label: B("Tap the loose blocks to fill the tray.", "Tik op die los blokkies om die bak vol te maak."), objectId: "g23" },
      route: next("guided-23-check"),
    }),
    frame("guided-23-check", "check", {
      mode: "guided",
      look: B("Look at your tens.", "Kyk na jou tiene."),
      prompt: B("23 blocks", "23 blokkies"),
      math: [num("n23", 23)],
      models: [tensOnes("g23", BLOCKS, 2, 3)],
      action: choose(B("How many blocks does the 2 in 23 stand for?", "Vir hoeveel blokkies staan die 2 in 23?"), [B("20", "20"), B("2", "2"), B("23", "23")]),
      route: choice(1, "guided-34", "guided-23-help"),
    }),
    frame("guided-23-help", "why", {
      mode: "guided",
      look: B("2 tens: 10, 20. The 2 stands for 20 blocks.", "2 tiene: 10, 20. Die 2 staan dus vir 20 blokkies."),
      prompt: B("23 = 20 + 3", "23 = 20 + 3"),
      math: [num("n23", 23), sym("eq", "="), sym("m20", "20"), sym("plus", "+"), sym("m3", "3")],
      models: [tensOnes("g23", BLOCKS, 2, 3)],
      attention: [focus(["n23.t", "g23.tens", "m20"], B("2 tens: 20.", "2 tiene: 20."))],
      action: go(B("Next", "Volgende")),
      route: next("guided-34"),
    }),
  );
  task = "pv2.guided.34";
  f.push(
    frame("guided-34", "check", {
      mode: "guided",
      look: B("No blocks this time. Read it carefully.", "Hierdie keer is daar geen blokkies nie. Lees mooi."),
      prompt: B("4 ones and 3 tens", "4 ene en 3 tiene"),
      action: choose(B("What number is that?", "Watter getal is dit?"), [B("34", "34"), B("43", "43"), B("7", "7")]),
      route: choice(1, "guided-why", "guided-34-help"),
    }),
    frame("guided-34-help", "why", {
      mode: "guided",
      look: B("3 tens are 30. 30 and 4 more make 34. The tens come first in the number.", "3 tiene is 30. 30 en nog 4 is 34. Die tiene kom eerste in die getal."),
      prompt: B("3 tens and 4 ones make 34.", "3 tiene en 4 ene maak 34."),
      math: [num("n34", 34), sym("eq", "="), sym("m30", "30"), sym("plus", "+"), sym("m4", "4")],
      models: [tensOnes("g34", BLOCKS, 3, 4)],
      attention: [
        focus(["n34.t", "g34.tens", "m30"], B("The 3 shows 3 tens: 30.", "Die 3 wys 3 tiene: 30.")),
        hold(["n34.o", "g34.ones", "m4"], B("The 4 shows 4 ones.", "Die 4 wys 4 ene.")),
      ],
      action: go(B("Next", "Volgende")),
      route: next("guided-why"),
    }),
  );
  task = "pv2.guided.why";
  f.push(
    frame("guided-why", "check", {
      mode: "guided",
      look: B("Think about what we built.", "Dink aan wat ons gebou het."),
      prompt: B("Why does the 4 in 46 stand for 40?", "Hoekom staan die 4 in 46 vir 40?"),
      math: [num("n46", 46)],
      models: [tensOnes("blocks", BLOCKS, 4, 6)],
      action: choose(B("Choose the best reason.", "Kies die beste rede."), [B("It is 4 tens", "Dit is 4 tiene"), B("The 4 is next to the 6", "Die 4 is langs die 6"), B("4 is a big number", "4 is ’n groot getal")]),
      route: choice(1, "finish", "guided-why-help"),
    }),
    frame("guided-why-help", "why", {
      mode: "guided",
      look: B("The 4 counts tens: 10, 20, 30, 40. 4 tens are 40.", "Die 4 tel tiene: 10, 20, 30, 40. 4 tiene is 40."),
      prompt: B("4 tens = 40", "4 tiene = 40"),
      math: [num("n46", 46)],
      models: [tensOnes("blocks", BLOCKS, 4, 6)],
      attention: [focus(["n46.t", "blocks.tens"], B("Count the tens: 10, 20, 30, 40.", "Tel die tiene: 10, 20, 30, 40."))],
      action: go(B("Next", "Volgende")),
      route: next("finish"),
    }),
  );
  task = "pv2.build.46";
  f.push(
    frame("finish", "look", {
      look: B("Well done! In 46 the 4 stands for 40.", "Mooi so! In 46 staan die 4 vir 40."),
      prompt: B("46 = 40 + 6", "46 = 40 + 6"),
      math: [num("n46", 46), sym("eq", "="), sym("m40", "40"), sym("plus", "+"), sym("m6", "6")],
      models: [tensOnes("blocks", BLOCKS, 4, 6)],
      attention: [
        focus(["n46.t", "blocks.tens", "m40"], B("4 tens: 40.", "4 tiene: 40.")),
        hold(["n46.o", "blocks.ones", "m6"], B("6 ones: 6.", "6 ene: 6.")),
      ],
      action: done(B("Done for today", "Klaar vir vandag")),
      route: { kind: "finish" },
    }),
  );
  return {
    lessonId: "LESSON-PV-001-A",
    struggleId: "PV-001",
    revision: "d1-review-2",
    strategyId: "ST-PV-01",
    title: B("Build 46 with tens", "Bou 46 met tiene"),
    releaseAllowed: false,
    entryFrame: "predict",
    frames: f,
    // Later checks: new numbers (never 46, never a tens digit of 4) and new forms, so a later
    // round can always ask questions the child has not met. Reversed order ("7 ones and 2
    // tens") cannot be answered by writing the digits down in reading order.
    tasks: [
      independent("pv2.later.38", B("How many blocks does the 3 in 38 stand for?", "Vir hoeveel blokkies staan die 3 in 38?"), "30", "later-independent", { PV_DIGIT_FACE: "3" }),
      independent("pv2.later.8o3t", B("Are 8 ones more than 3 tens?", "Is 8 ene meer as 3 tiene?"), "no", "later-independent", { PV_DIGIT_FACE: "yes" }, "yes-no"),
      independent("pv2.later.7o2t", B("7 ones and 2 tens. What number is that?", "7 ene en 2 tiene. Watter getal is dit?"), "27", "later-independent", { PV_DIGIT_FACE: "9" }),
      independent("pv2.later.29", B("How many blocks does the 2 in 29 stand for?", "Vir hoeveel blokkies staan die 2 in 29?"), "20", "later-independent", { PV_DIGIT_FACE: "2" }),
      independent("pv2.later.3t9o", B("Are 3 tens more than 9 ones?", "Is 3 tiene meer as 9 ene?"), "yes", "later-independent", { PV_DIGIT_FACE: "no" }, "yes-no"),
      independent("pv2.later.5o1t", B("5 ones and 1 ten. What number is that?", "5 ene en 1 tien. Watter getal is dit?"), "15", "later-independent", { PV_DIGIT_FACE: "6" }),
      independent("pv2.transfer.29s", B("Sticks come in bundles of 10. Sipho has 9 loose sticks and 2 bundles. How many sticks does he have?", "Stokkies kom in bondels van 10. Sipho het 9 los stokkies en 2 bondels. Hoeveel stokkies het hy?"), "29", "transfer", { PV_DIGIT_FACE: "11" }),
    ],
  };
}

// ---- LESSON-PV-001-B: jumps of ten ---------------------------------------------------------
function lessonB() {
  task = "pv2.jump.46";
  const full = [10, 10, 10, 10, 1, 1, 1, 1, 1, 1];
  const f = [
    frame("predict", "look", {
      elicitation: "visual-prediction",
      look: B("This number line goes from 0 to 50.", "Hierdie getallelyn gaan van 0 tot 50."),
      prompt: B("Let's find 46!", "Kom ons soek 46!"),
      math: [num("n46", 46)],
      models: [jumpLine("line", LINE, 50)],
      action: choose(B("Where do you think 46 is?", "Waar dink jy is 46?"), [B("Near 40", "Naby 40"), B("Near 4", "Naby 4"), B("Near 10", "Naby 10")]),
      route: anyChoice("first-jump"),
    }),
    frame("first-jump", "do", {
      look: B("A big jump is 10. We start at 0.", "’n Groot sprong is 10. Ons begin by 0."),
      prompt: B("Make one big jump.", "Maak een groot sprong."),
      math: [num("n46", 46)],
      models: [jumpLine("line", LINE, 50)],
      attention: [focus(["line.at"], B("We start at 0.", "Ons begin by 0."))],
      action: { kind: "jump", label: B("Tap +10.", "Tik op +10."), objectId: "line", size: 10, times: 1 },
      route: next("tens"),
    }),
    frame("tens", "do", {
      look: B("10! Keep jumping in tens. Stop at 40.", "10! Spring verder in tiene. Stop by 40."),
      prompt: B("Jump to 40.", "Spring tot by 40."),
      math: [num("n46", 46)],
      models: [jumpLine("line", LINE, 50, [10])],
      attention: [focus(["line.big"], B("Say where you land: 10, 20, 30, 40.", "Sê waar jy land: 10, 20, 30, 40."))],
      action: { kind: "jumpTo", label: B("Tap +10. At 40, tap “I'm there”.", "Tik op +10. By 40, tik op “Ek is daar”."), objectId: "line", target: 40, sizes: [10] },
      route: next("count"),
    }),
    frame("count", "check", {
      look: B("We are at 40.", "Ons is by 40."),
      prompt: B("Look at the big jumps.", "Kyk na die groot spronge."),
      math: [num("n46", 46)],
      models: [jumpLine("line", LINE, 50, [10, 10, 10, 10])],
      action: choose(B("How many big jumps did you make?", "Hoeveel groot spronge het jy gemaak?"), [B("4", "4"), B("40", "40"), B("10", "10")]),
      route: choice(1, "ones", "count-help"),
    }),
    frame("count-help", "why", {
      look: B("Count the big jumps: 1, 2, 3, 4. 4 jumps of ten take us to 40.", "Tel die groot spronge: 1, 2, 3, 4. 4 spronge van tien bring ons by 40."),
      prompt: B("4 jumps of ten = 40", "4 spronge van tien = 40"),
      math: [num("n46", 46)],
      models: [jumpLine("line", LINE, 50, [10, 10, 10, 10])],
      attention: [focus(["line.big"], B("There are 4 big jumps.", "Daar is 4 groot spronge."))],
      action: go(B("Next", "Volgende")),
      route: next("ones"),
    }),
    frame("ones", "do", {
      look: B("Now small jumps of 1. Stop at 46.", "Nou klein spronge van 1. Stop by 46."),
      prompt: B("Jump to 46.", "Spring tot by 46."),
      math: [num("n46", 46)],
      models: [jumpLine("line", LINE, 50, [10, 10, 10, 10])],
      attention: [hold(["line.big"], B("The 4 big jumps make 40.", "Die 4 groot spronge maak 40."))],
      action: { kind: "jumpTo", label: B("Tap +1. At 46, tap “I'm there”.", "Tik op +1. By 46, tik op “Ek is daar”."), objectId: "line", target: 46, sizes: [1] },
      route: next("which-digit"),
    }),
    frame("which-digit", "check", {
      look: B("We are at 46.", "Ons is by 46."),
      prompt: B("Look at 46.", "Kyk na 46."),
      math: [num("n46", 46)],
      models: [jumpLine("line", LINE, 50, full)],
      action: choose(B("Which digit tells the big jumps?", "Watter syfer sê hoeveel groot spronge?"), [B("4", "4"), B("6", "6")]),
      route: choice(1, "contrast", "which-help"),
    }),
    frame("which-help", "why", {
      look: B("We made 4 big jumps of ten. The 4 in 46 shows them.", "Ons het 4 groot spronge van tien gemaak. Die 4 in 46 wys hulle."),
      prompt: B("4 big jumps = 40", "4 groot spronge = 40"),
      math: [num("n46", 46)],
      models: [jumpLine("line", LINE, 50, full)],
      attention: [focus(["n46.t", "line.big"], B("4 big jumps.", "4 groot spronge."))],
      action: go(B("Next", "Volgende")),
      route: next("contrast"),
    }),
    frame("contrast", "why", {
      look: B("If the 4 meant only 4, we would stop at 4. Look how far that is from 46!", "As die 4 net 4 beteken het, sou ons by 4 stop. Kyk hoe ver dit van 46 af is!"),
      prompt: B("Which jumps does the 4 in 46 count?", "Watter spronge tel die 4 in 46?"),
      math: [num("n46", 46)],
      models: [jumpLine("four", B("Only 4 small jumps", "Net 4 klein spronge"), 50, [1, 1, 1, 1]), jumpLine("line", B("Our 46", "Ons 46"), 50, full)],
      action: choose(B("Choose one.", "Kies een."), [B("Big jumps of ten", "Groot spronge van tien"), B("Small jumps of one", "Klein spronge van een")]),
      route: choice(1, "summary", "contrast-help"),
    }),
    frame("contrast-help", "why", {
      look: B("The 4 counts big jumps: 10, 20, 30, 40. Then 6 small jumps take us to 46.", "Die 4 tel groot spronge: 10, 20, 30, 40. Dan bring 6 klein spronge ons by 46."),
      prompt: B("The 4 counts tens.", "Die 4 tel tiene."),
      math: [num("n46", 46)],
      models: [jumpLine("four", B("Only 4 small jumps", "Net 4 klein spronge"), 50, [1, 1, 1, 1]), jumpLine("line", B("Our 46", "Ons 46"), 50, full)],
      attention: [
        focus(["four.at"], B("4 small jumps only reach 4.", "4 klein spronge kom net tot by 4.")),
        hold(["line.big"], B("46 needs 4 big jumps of ten.", "46 het 4 groot spronge van tien nodig.")),
      ],
      action: go(B("Next", "Volgende")),
      route: next("summary"),
    }),
    frame("summary", "look", {
      look: B("4 big jumps and 6 small jumps take us to 46.", "4 groot spronge en 6 klein spronge bring ons by 46."),
      prompt: B("46 = 40 + 6", "46 = 40 + 6"),
      math: [num("n46", 46), sym("eq", "="), sym("m40", "40"), sym("plus", "+"), sym("m6", "6")],
      models: [jumpLine("line", LINE, 50, full)],
      attention: [
        focus(["n46.t", "line.big", "m40"], B("The 4 in 46 counts the big jumps: 40.", "Die 4 in 46 tel die groot spronge: 40.")),
        hold(["n46.o", "line.small", "m6"], B("The 6 counts the small jumps.", "Die 6 tel die klein spronge.")),
      ],
      action: go(B("I see it", "Ek sien dit")),
      route: next("guided-28"),
    }),
  ];
  task = "pv2.guided.28";
  f.push(
    frame("guided-28", "do", {
      mode: "guided",
      look: B("Your turn. Big jumps or small jumps: you choose.", "Nou is dit jou beurt. Groot of klein spronge: jy kies."),
      prompt: B("Jump to 28.", "Spring tot by 28."),
      math: [num("n28", 28)],
      models: [jumpLine("g28", LINE, 30)],
      action: { kind: "jumpTo", label: B("Tap +10 or +1. At 28, tap “I'm there”.", "Tik op +10 of +1. By 28, tik op “Ek is daar”."), objectId: "g28", target: 28, sizes: [10, 1] },
      route: next("guided-check"),
    }),
    frame("guided-check", "check", {
      mode: "guided",
      look: B("You are at 28.", "Jy is by 28."),
      prompt: B("Look at the big jumps.", "Kyk na die groot spronge."),
      math: [num("n28", 28)],
      models: [jumpLine("g28", LINE, 30, [10, 10, 1, 1, 1, 1, 1, 1, 1, 1])],
      action: choose(B("How far do the 2 big jumps take you?", "Hoe ver bring die 2 groot spronge jou?"), [B("20", "20"), B("2", "2"), B("28", "28")]),
      route: choice(1, "guided-24", "guided-check-help"),
    }),
    frame("guided-check-help", "why", {
      mode: "guided",
      look: B("2 big jumps of ten: 10, 20. The 2 in 28 stands for 20.", "2 groot spronge van tien: 10, 20. Die 2 in 28 staan dus vir 20."),
      prompt: B("28 = 20 + 8", "28 = 20 + 8"),
      math: [num("n28", 28), sym("eq", "="), sym("m20", "20"), sym("plus", "+"), sym("m8", "8")],
      models: [jumpLine("g28", LINE, 30, [10, 10, 1, 1, 1, 1, 1, 1, 1, 1])],
      attention: [focus(["n28.t", "g28.big", "m20"], B("2 big jumps: 20.", "2 groot spronge: 20."))],
      action: go(B("Next", "Volgende")),
      route: next("guided-24"),
    }),
  );
  task = "pv2.guided.24";
  f.push(
    frame("guided-24", "check", {
      mode: "guided",
      look: B("No number line this time. Read it carefully.", "Hierdie keer is daar geen getallelyn nie. Lees mooi."),
      prompt: B("4 ones and 2 tens", "4 ene en 2 tiene"),
      action: choose(B("What number is that?", "Watter getal is dit?"), [B("24", "24"), B("42", "42"), B("6", "6")]),
      route: choice(1, "finish", "guided-24-help"),
    }),
    frame("guided-24-help", "why", {
      mode: "guided",
      look: B("2 big jumps make 20. 4 small jumps more make 24. The tens come first in the number.", "2 groot spronge maak 20. Nog 4 klein spronge maak 24. Die tiene kom eerste in die getal."),
      prompt: B("2 tens and 4 ones make 24.", "2 tiene en 4 ene maak 24."),
      math: [num("n24", 24), sym("eq", "="), sym("m20", "20"), sym("plus", "+"), sym("m4", "4")],
      models: [jumpLine("g24", LINE, 30, [10, 10, 1, 1, 1, 1])],
      attention: [
        focus(["n24.t", "g24.big", "m20"], B("The 2 shows 2 big jumps: 20.", "Die 2 wys 2 groot spronge: 20.")),
        hold(["n24.o", "g24.small", "m4"], B("The 4 shows 4 small jumps.", "Die 4 wys 4 klein spronge.")),
      ],
      action: go(B("Next", "Volgende")),
      route: next("finish"),
    }),
  );
  task = "pv2.jump.46";
  f.push(
    frame("finish", "look", {
      look: B("Well done! Big jumps count the tens. In 46 the 4 stands for 40.", "Mooi so! Groot spronge tel die tiene. In 46 staan die 4 vir 40."),
      prompt: B("46 = 40 + 6", "46 = 40 + 6"),
      math: [num("n46", 46), sym("eq", "="), sym("m40", "40"), sym("plus", "+"), sym("m6", "6")],
      models: [jumpLine("line", LINE, 50, full)],
      attention: [focus(["n46.t", "line.big", "m40"], B("4 big jumps: 40.", "4 groot spronge: 40."))],
      action: done(B("Done for today", "Klaar vir vandag")),
      route: { kind: "finish" },
    }),
  );
  return {
    lessonId: "LESSON-PV-001-B",
    struggleId: "PV-001",
    revision: "d1-review-2",
    strategyId: "ST-PV-03",
    title: B("Jumps of ten", "Spronge van tien"),
    releaseAllowed: false,
    entryFrame: "predict",
    frames: f,
    tasks: [
      independent("pv2.later.47", B("What is the 4 in 47 worth?", "Hoeveel is die 4 in 47 werd?"), "40", "later-independent", { PV_DIGIT_FACE: "4" }),
      independent("pv2.later.9o2t", B("Are 9 ones more than 2 tens?", "Is 9 ene meer as 2 tiene?"), "no", "later-independent", { PV_DIGIT_FACE: "yes" }, "yes-no"),
      independent("pv2.later.3o4t", B("3 ones and 4 tens. What number is that?", "3 ene en 4 tiene. Watter getal is dit?"), "43", "later-independent", { PV_DIGIT_FACE: "7" }),
      independent("pv2.later.26", B("What is the 2 in 26 worth?", "Hoeveel is die 2 in 26 werd?"), "20", "later-independent", { PV_DIGIT_FACE: "2" }),
      independent("pv2.transfer.34b", B("Ayanda has 4 loose beads and 3 groups of 10 beads. How many beads does she have?", "Ayanda het 4 los krale en 3 groepe van 10 krale. Hoeveel krale het sy?"), "34", "transfer", { PV_DIGIT_FACE: "7" }),
    ],
  };
}

// ---- LESSON-CNT-001-A: count, stop, say how many ------------------------------------------
// The step back is about what the counting needed for tens rests on: the last number counted
// tells how many, counting out exactly 10 and stopping, and counting tens (10, 20, 30).
function lessonC() {
  task = "cnt.count.7";
  const f = [
    frame("count", "do", {
      look: B("Let's count. Touch each block once.", "Kom ons tel. Raak elke blokkie een keer aan."),
      prompt: B("Count the blocks.", "Tel die blokkies."),
      models: [counters("seven", BLOCKS, 7)],
      action: { kind: "countOut", label: B("Tap each block once.", "Tik een keer op elke blokkie."), objectId: "seven" },
      route: next("how-many"),
    }),
    frame("how-many", "check", {
      look: B("You counted all the blocks.", "Jy het al die blokkies getel."),
      prompt: B("Now say how many.", "Sê nou hoeveel."),
      models: [counters("seven", BLOCKS, 7, 0, 7)],
      action: choose(B("How many blocks are there?", "Hoeveel blokkies is daar?"), [B("7", "7"), B("I must count again", "Ek moet weer tel"), B("1", "1")]),
      route: choice(1, "take-ten", "how-many-help"),
    }),
    frame("how-many-help", "why", {
      look: B("The last number was 7. So there are 7 blocks.", "Die laaste getal was 7. Daar is dus 7 blokkies."),
      prompt: B("The last number tells how many.", "Die laaste getal sê hoeveel."),
      models: [counters("seven", BLOCKS, 7, 0, 7)],
      attention: [focus(["seven.6"], B("This block got the last number: 7.", "Hierdie blokkie het die laaste getal gekry: 7."))],
      action: go(B("Next", "Volgende")),
      route: next("take-ten"),
    }),
  ];
  task = "cnt.take.10";
  f.push(
    frame("take-ten", "do", {
      look: B("Now count out 10 blocks. Stop at 10.", "Tel nou 10 blokkies uit. Stop by 10."),
      prompt: B("Count out 10.", "Tel 10 uit."),
      models: [counters("pile", BLOCKS, 13)],
      action: { kind: "take", label: B("Tap the blocks. At 10, tap “I have 10”.", "Tik op die blokkies. By 10, tik op “Ek het 10”."), objectId: "pile", count: 10 },
      route: next("stopped"),
    }),
    frame("stopped", "look", {
      look: B("You counted 10 and stopped. There are 3 blocks left over.", "Jy het 10 getel en gestop. Daar is 3 blokkies oor."),
      prompt: B("10 blocks", "10 blokkies"),
      models: [counters("pile", BLOCKS, 13, 0, 10)],
      attention: [focus(seq(10).map((i) => "pile." + i), B("These are the 10 you counted.", "Dit is dié 10 wat jy getel het."))],
      action: go(B("Next", "Volgende")),
      route: next("one-ten"),
    }),
    frame("one-ten", "look", {
      look: B("10 blocks together make one ten.", "10 blokkies saam maak een tien."),
      prompt: B("10 blocks = 1 ten", "10 blokkies = 1 tien"),
      models: [tensOnes("ten", BLOCKS, 1, 3)],
      attention: [focus(["ten.tens"], B("Count to 10 and stop: one ten.", "Tel tot by 10 en stop: een tien."))],
      action: go(B("Next", "Volgende")),
      route: next("count-tens"),
    }),
  );
  task = "cnt.tens.30";
  f.push(
    frame("count-tens", "do", {
      look: B("Each ten has 10 blocks. Now count in tens.", "Elke tien het 10 blokkies. Tel nou in tiene."),
      prompt: B("Count the tens.", "Tel die tiene."),
      models: [tensOnes("tens", BLOCKS, 3, 0)],
      attention: [focus(["tens.tens"], B("10, 20, 30.", "10, 20, 30."))],
      action: { kind: "countOn", label: B("Tap each ten.", "Tik op elke tien."), objectId: "tens" },
      route: next("tens-how-many"),
    }),
    frame("tens-how-many", "check", {
      look: B("You counted in tens.", "Jy het in tiene getel."),
      prompt: B("The last number tells how many.", "Die laaste getal sê hoeveel."),
      models: [tensOnes("tens", BLOCKS, 3, 0)],
      action: choose(B("How many blocks are there?", "Hoeveel blokkies is daar?"), [B("30", "30"), B("3", "3"), B("10", "10")]),
      route: choice(1, "finish", "tens-help"),
    }),
    frame("tens-help", "why", {
      look: B("10, 20, 30. The last number was 30. So there are 30 blocks.", "10, 20, 30. Die laaste getal was 30. Daar is dus 30 blokkies."),
      prompt: B("3 tens = 30 blocks", "3 tiene = 30 blokkies"),
      models: [tensOnes("tens", BLOCKS, 3, 0)],
      attention: [focus(["tens.tens"], B("Count in tens: 10, 20, 30.", "Tel in tiene: 10, 20, 30."))],
      action: go(B("Next", "Volgende")),
      route: next("finish"),
    }),
    frame("finish", "look", {
      look: B("Well done! The last number tells how many.", "Mooi so! Die laaste getal sê hoeveel."),
      prompt: B("10, 20, 30: 30 blocks", "10, 20, 30: 30 blokkies"),
      models: [tensOnes("tens", BLOCKS, 3, 0)],
      attention: [focus(["tens.tens"], B("3 tens: 30 blocks.", "3 tiene: 30 blokkies."))],
      action: done(B("Done for today", "Klaar vir vandag")),
      route: { kind: "finish" },
    }),
  );
  return {
    lessonId: "LESSON-CNT-001-A",
    struggleId: "CNT-001",
    revision: "d1-review-2",
    strategyId: "ST-CNT-01",
    title: B("Count, stop, say how many", "Tel, stop, sê hoeveel"),
    releaseAllowed: false,
    entryFrame: "count",
    frames: f,
    tasks: [
      independent("cnt.later.8", B("Thabo counts his marbles: 1, 2, 3, 4, 5, 6, 7, 8. Must he count again to say how many?", "Thabo tel sy albasters: 1, 2, 3, 4, 5, 6, 7, 8. Moet hy weer tel om te sê hoeveel?"), "no", "later-independent", { CNT_RECOUNTS: "yes" }, "yes-no"),
      independent("cnt.later.30", B("Lerato counts bundles of 10 sticks: 10, 20, 30. How many sticks are there?", "Lerato tel bondels van 10 stokkies: 10, 20, 30. Hoeveel stokkies is daar?"), "30", "later-independent", {}),
      independent("cnt.later.6", B("Sipho counts his beads: 1, 2, 3, 4, 5, 6. Must he count again to say how many?", "Sipho tel sy krale: 1, 2, 3, 4, 5, 6. Moet hy weer tel om te sê hoeveel?"), "no", "later-independent", { CNT_RECOUNTS: "yes" }, "yes-no"),
      independent("cnt.later.40", B("Count the tens: 10, 20, 30, 40. How many blocks are there?", "Tel die tiene: 10, 20, 30, 40. Hoeveel blokkies is daar?"), "40", "later-independent", {}),
      independent("cnt.later.5", B("Naledi counts her shells: 1, 2, 3, 4, 5. Must she count again to say how many?", "Naledi tel haar skulpe: 1, 2, 3, 4, 5. Moet sy weer tel om te sê hoeveel?"), "no", "later-independent", { CNT_RECOUNTS: "yes" }, "yes-no"),
      independent("cnt.later.20", B("Count the tens: 10, 20. How many blocks are there?", "Tel die tiene: 10, 20. Hoeveel blokkies is daar?"), "20", "later-independent", {}),
    ],
  };
}

const lessons = () => [lessonA(), lessonB(), lessonC()];
module.exports = { lessons };
