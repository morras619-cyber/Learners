// MIF3.2R demonstration D1 (founder, 21 December 2026): Grade 2 place value, child-centred.
// A child sees 46 but reads the 4 as 4 (r2 PV-001, error pattern PV_DIGIT_FACE).
//
// Revision d1-child-1 replaces d1-review-2, which the founder found too complicated for a
// struggling seven-year-old. Permanent rules (docs/standards/child-centred-teaching.md): one idea
// per screen, one short sentence from the mascot, one picture, then one arrow or two or three
// picture answers. "I show you, we do it together, you try." If the child struggles, Wraggies
// shows the same idea more simply; it never adds instructions or questions.
//
// Three draft lessons:
//   LESSON-PV-001-A  first teaching: 10 blocks become 1 ten; 4 tens make 40; 6 more; 46 (ST-PV-01)
//   LESSON-PV-001-B  alternative: big jumps of ten and small jumps of one (ST-PV-03)
//   LESSON-CNT-001-A step back: touch and count, the last number says how many, 10 make a ten
//
// Curriculum placement (curriculum-researcher, 21 December 2026): Grade 2 Term 2, place value of
// numbers to 50 (CAPS FP 2011 PDF p.62; 2023/24 ATP Gr 2 G2-T2-06, p.4). Every number a child
// sees here, wrong answers included, is 50 or less (checked by child-script.cjs). CAPS groups
// loose objects into tens and records "48 = 4 groups of tens and 8 loose ones / 48 = 40 and 8"
// (printed pp.163-164; PDF pp.220-222, 258). Number lines and jumps of ten are CAPS calculation
// techniques (PDF pp.224, 231, 239); using them for place value is our own design (teacher
// review required). Afrikaans uses the usual Grondslagfase words (tiene en ene, getallelyn,
// spronge); the KABV Grondslagfase document is not in docs/sources (open question).
//
// Every answer is computed by child-script.cjs from the pictures, never typed here.
// Draft, review only: not teacher-reviewed, never released. Private authoring material: it
// holds the answers, so only the review build reads it.
const B = (en, af) => ({ en, af });

// ---- pictures ----------------------------------------------------------------------------
// blocks: rods of ten and loose blocks. digits: the number written large above the picture.
// light: which part glows, in the same colour as its digit ("tens", "ones" or "both").
// count: the demonstration counts aloud as the picture appears ("ones", "tens" or "on").
// anim: "bundle" (ten loose blocks slide into a rod) or "jump" (the jumps are drawn one by one).
const blocks = (tens, loose, more = {}) => ({ kind: "blocks", tens, loose, ...more });
const line = (end, big, small, more = {}) => ({ kind: "line", end, big, small, ...more });
const digits = (n, more = {}) => ({ kind: "digits", digits: String(n), ...more });
const sticks = (bundles, loose) => ({ kind: "sticks", tens: bundles, loose });
const beads = (strings, loose) => ({ kind: "beads", tens: strings, loose });
const number = (n) => ({ kind: "number", n });

const next = { kind: "next" };
const finish = { kind: "finish" };
/** A question during the lesson. Wrong once: a simpler picture and one sentence, then try
 * again. Wrong twice: Wraggies kindly shows the answer and moves on. Never evidence. */
const ask = (question, options, right, help, reveal, after) => ({
  kind: "ask",
  question,
  options,
  right,
  help,
  reveal,
  ...(after ? { after } : {}),
});

// ---- Lesson A: tens and ones with blocks --------------------------------------------------
const A = {
  lessonId: "LESSON-PV-001-A",
  intervention: "INT-PV-001-A",
  strategy: "ST-PV-01",
  title: B("Tens and ones", "Tiene en ene"),
  scenes: [
    // I show you
    { id: "count", phase: "show", say: B("Let's count the blocks.", "Kom ons tel die blokkies."), show: blocks(0, 10, { count: "ones" }), do: next },
    { id: "one-ten", phase: "show", say: B("10 blocks make 1 ten.", "10 blokkies maak 1 tien."), show: blocks(1, 0, { anim: "bundle" }), do: next },
    { id: "more-tens", phase: "show", say: B("Count the tens with me.", "Tel die tiene saam met my."), show: blocks(4, 0, { count: "tens" }), do: next },
    { id: "forty", phase: "show", say: B("4 tens make 40.", "4 tiene maak 40."), show: blocks(4, 0, { digits: "40", light: "tens" }), do: next },
    { id: "six-more", phase: "show", say: B("Now 6 more blocks.", "Nou nog 6 blokkies."), show: blocks(4, 6, { count: "on" }), do: next },
    { id: "forty-six", phase: "show", say: B("That makes 46!", "Dit maak 46!"), show: blocks(4, 6, { digits: "46" }), do: next },
    { id: "the-4", phase: "show", say: B("The 4 means 4 tens. That is 40.", "Die 4 beteken 4 tiene. Dit is 40."), show: blocks(4, 6, { digits: "46", light: "tens" }), do: next },
    { id: "the-6", phase: "show", say: B("The 6 means 6 ones.", "Die 6 beteken 6 ene."), show: blocks(4, 6, { digits: "46", light: "ones" }), do: next },
    { id: "together-46", phase: "show", say: B("40 and 6 make 46.", "40 en 6 maak 46."), show: blocks(4, 6, { digits: "46", light: "both", sum: true }), do: next },
    // We do it together
    { id: "build-23", phase: "together", say: B("Let's make tens with 23.", "Kom ons maak tiene met 23."), show: blocks(0, 23, { digits: "23" }), do: next },
    {
      id: "make-tens",
      phase: "together",
      say: B("Tap the blocks. Make a ten.", "Tik die blokkies. Maak ’n tien."),
      show: blocks(0, 23, { digits: "23" }),
      do: {
        kind: "makeTens",
        each: [B("1 ten! Tap again.", "1 tien! Tik weer."), B("2 tens!", "2 tiene!")],
        done: B("3 left. Not enough for a ten.", "3 oor. Te min vir ’n tien."),
      },
    },
    { id: "twenty-three", phase: "together", say: B("2 tens and 3 ones make 23.", "2 tiene en 3 ene maak 23."), show: blocks(2, 3, { digits: "23", light: "both" }), do: next },
    {
      id: "the-2",
      phase: "together",
      say: B("What does the 2 mean?", "Wat beteken die 2?"),
      show: digits(23, { light: "tens" }),
      do: ask(
        { kind: "digit", number: 23, place: "tens" },
        [blocks(2, 0), blocks(0, 2)],
        B("Yes! 2 tens make 20.", "Ja! 2 tiene maak 20."),
        { say: B("Look. The 2 means 2 tens.", "Kyk. Die 2 beteken 2 tiene."), show: blocks(2, 3, { digits: "23", light: "tens" }) },
        B("It means 2 tens. That is 20.", "Dit beteken 2 tiene. Dit is 20."),
        blocks(2, 0, { digits: "20", light: "tens" }),
      ),
    },
    // You try
    {
      id: "try-35",
      phase: "try",
      say: B("Your turn! Which one is 35?", "Jou beurt! Watter een is 35?"),
      show: digits(35),
      do: ask(
        { kind: "which", n: 35 },
        [blocks(3, 5), blocks(0, 8)],
        B("Yes! 3 tens and 5 ones.", "Ja! 3 tiene en 5 ene."),
        { say: B("35 is 3 tens and 5 ones.", "35 is 3 tiene en 5 ene."), show: blocks(3, 5, { digits: "35", light: "both" }) },
        B("This one: 3 tens and 5 ones.", "Hierdie een: 3 tiene en 5 ene."),
        blocks(3, 5, { digits: "35", light: "both" }),
      ),
    },
    {
      id: "try-40",
      phase: "try",
      say: B("Which one is 40?", "Watter een is 40?"),
      show: digits(40),
      do: ask(
        { kind: "which", n: 40 },
        [blocks(0, 4), blocks(4, 0)],
        B("Yes! 4 tens make 40.", "Ja! 4 tiene maak 40."),
        { say: B("40 is 4 tens.", "40 is 4 tiene."), show: blocks(4, 0, { digits: "40", light: "tens" }) },
        B("This one: 4 tens make 40.", "Hierdie een: 4 tiene maak 40."),
        blocks(4, 0, { digits: "40", light: "tens" }),
      ),
    },
    { id: "finish", phase: "try", say: B("Well done! You worked hard.", "Mooi so! Jy het hard gewerk."), show: blocks(4, 6, { digits: "46", light: "both" }), do: finish },
  ],
};

// ---- Lesson B: jumps on a number line (the genuinely different way) ----------------------
const Bl = {
  lessonId: "LESSON-PV-001-B",
  intervention: "INT-PV-001-B",
  strategy: "ST-PV-03",
  title: B("Big jumps and small jumps", "Groot spronge en klein spronge"),
  scenes: [
    { id: "line", phase: "show", say: B("A number line. We start at 0.", "’n Getallelyn. Ons begin by 0."), show: line(50, 0, 0), do: next },
    { id: "one-jump", phase: "show", say: B("One big jump is 10.", "Een groot sprong is 10."), show: line(50, 1, 0, { anim: "jump" }), do: next },
    { id: "jumps", phase: "show", say: B("Jump with me in tens.", "Spring saam met my in tiene."), show: line(50, 4, 0, { count: "tens" }), do: next },
    { id: "forty", phase: "show", say: B("4 big jumps make 40.", "4 groot spronge maak 40."), show: line(50, 4, 0, { digits: "40", light: "tens" }), do: next },
    { id: "small", phase: "show", say: B("Now 6 small jumps.", "Nou 6 klein spronge."), show: line(50, 4, 6, { count: "on" }), do: next },
    { id: "forty-six", phase: "show", say: B("We are on 46!", "Ons is by 46!"), show: line(50, 4, 6, { digits: "46" }), do: next },
    { id: "the-4", phase: "show", say: B("The 4 means 4 tens. That is 40.", "Die 4 beteken 4 tiene. Dit is 40."), show: line(50, 4, 6, { digits: "46", light: "tens" }), do: next },
    { id: "the-6", phase: "show", say: B("The 6 means 6 ones.", "Die 6 beteken 6 ene."), show: line(50, 4, 6, { digits: "46", light: "ones" }), do: next },
    // We do it together
    { id: "to-28", phase: "together", say: B("Let's jump to 28 together.", "Kom ons spring saam na 28."), show: line(30, 2, 8, { digits: "28" }), do: next },
    {
      id: "how-many-big",
      phase: "together",
      say: B("How many big jumps to 28?", "Hoeveel groot spronge tot by 28?"),
      show: line(30, 2, 8, { digits: "28", light: "tens" }),
      do: ask(
        { kind: "count", number: 28, place: "tens" },
        [number(2), number(8)],
        B("Yes! 2 big jumps: 10, 20.", "Ja! 2 groot spronge: 10, 20."),
        { say: B("The 2 means 2 big jumps.", "Die 2 beteken 2 groot spronge."), show: line(30, 2, 8, { digits: "28", light: "tens" }) },
        B("2 big jumps: 10, 20.", "2 groot spronge: 10, 20."),
        line(30, 2, 8, { digits: "28", light: "tens", count: "tens" }),
      ),
    },
    {
      id: "how-many-small",
      phase: "together",
      say: B("How many small jumps to 28?", "Hoeveel klein spronge tot by 28?"),
      show: line(30, 2, 8, { digits: "28", light: "ones" }),
      do: ask(
        { kind: "count", number: 28, place: "ones" },
        [number(2), number(8)],
        B("Yes! 8 small jumps to 28.", "Ja! 8 klein spronge tot by 28."),
        { say: B("The 8 means 8 small jumps.", "Die 8 beteken 8 klein spronge."), show: line(30, 2, 8, { digits: "28", light: "ones" }) },
        B("8 small jumps. We are on 28.", "8 klein spronge. Ons is by 28."),
        line(30, 2, 8, { digits: "28", light: "both", count: "on" }),
      ),
    },
    // You try
    {
      id: "try-24",
      phase: "try",
      say: B("Your turn! Which one ends on 24?", "Jou beurt! Watter een eindig by 24?"),
      show: digits(24),
      do: ask(
        { kind: "which", n: 24 },
        [line(50, 4, 2), line(50, 2, 4)],
        B("Yes! 2 big jumps and 4 small jumps.", "Ja! 2 groot spronge en 4 klein spronge."),
        { say: B("24 is 2 big jumps and 4 small jumps.", "24 is 2 groot en 4 klein spronge."), show: line(30, 2, 4, { digits: "24", light: "both" }) },
        B("This one: 2 big and 4 small jumps.", "Hierdie een: 2 groot en 4 klein spronge."),
      ),
    },
    {
      id: "try-30",
      phase: "try",
      say: B("Which one is 30?", "Watter een is 30?"),
      show: digits(30),
      do: ask(
        { kind: "which", n: 30 },
        [line(50, 3, 0), line(50, 0, 3)],
        B("Yes! 3 big jumps make 30.", "Ja! 3 groot spronge maak 30."),
        { say: B("30 is 3 big jumps.", "30 is 3 groot spronge."), show: line(30, 3, 0, { digits: "30", light: "tens" }) },
        B("This one: 3 big jumps make 30.", "Hierdie een: 3 groot spronge maak 30."),
      ),
    },
    { id: "finish", phase: "try", say: B("Well done! You worked hard.", "Mooi so! Jy het hard gewerk."), show: line(50, 4, 6, { digits: "46", light: "both" }), do: finish },
  ],
};

// ---- Step back: counting ------------------------------------------------------------------
const C = {
  lessonId: "LESSON-CNT-001-A",
  intervention: "INT-CNT-001-A",
  strategy: "ST-CNT-01",
  title: B("Count and say how many", "Tel en sê hoeveel"),
  scenes: [
    // I show you
    { id: "count-7", phase: "show", say: B("Watch me count the blocks.", "Kyk hoe ek die blokkies tel."), show: blocks(0, 7, { count: "ones" }), do: next },
    { id: "last", phase: "show", say: B("The last number says how many: 7.", "Die laaste getal sê hoeveel: 7."), show: blocks(0, 7, { digits: "7" }), do: next },
    // We do it together
    { id: "touch-10", phase: "together", say: B("Touch each block.", "Raak elke blokkie."), show: blocks(0, 10), do: { kind: "tapEach", done: B("10 blocks!", "10 blokkies!") } },
    { id: "one-ten", phase: "together", say: B("10 blocks make 1 ten.", "10 blokkies maak 1 tien."), show: blocks(1, 0, { anim: "bundle" }), do: next },
    { id: "tens", phase: "together", say: B("Let's count tens.", "Kom ons tel tiene."), show: blocks(3, 0, { count: "tens" }), do: next },
    // You try
    {
      id: "try-9",
      phase: "try",
      say: B("Your turn! How many blocks?", "Jou beurt! Hoeveel blokkies?"),
      show: blocks(0, 9),
      do: ask(
        { kind: "howMany" },
        [number(8), number(9), number(10)],
        B("Yes! 9 blocks.", "Ja! 9 blokkies."),
        { say: B("The last number says how many.", "Die laaste getal sê hoeveel."), show: blocks(0, 9, { count: "ones" }) },
        B("9 blocks. The last number was 9.", "9 blokkies. Die laaste getal was 9."),
      ),
    },
    {
      id: "try-20",
      phase: "try",
      say: B("How many blocks?", "Hoeveel blokkies?"),
      show: blocks(2, 0),
      do: ask(
        { kind: "howMany" },
        [number(2), number(20), number(12)],
        B("Yes! 2 tens make 20.", "Ja! 2 tiene maak 20."),
        { say: B("Count the tens with me.", "Tel die tiene saam met my."), show: blocks(2, 0, { count: "tens" }) },
        B("2 tens make 20.", "2 tiene maak 20."),
      ),
    },
    { id: "finish", phase: "try", say: B("Well done! Good counting!", "Mooi so! Jy het goed getel."), show: blocks(3, 0, { digits: "30" }), do: finish },
  ],
};

// ---- Later, on your own (another sitting, no help) ----------------------------------------
// The only answers that can be evidence. Question keys are unchanged from d1-review-2 so the
// journeys and the reteach default keep working. "o" before "t" in a key means the loose blocks
// are drawn first (onesFirst), so the child must find the tens wherever they are.
const whichNumber = B("How many blocks are there?", "Hoeveel blokkies is daar?");
const meaning = (d) => B(`What does the ${d} mean?`, `Wat beteken die ${d}?`);
const howMany = B("How many blocks?", "Hoeveel blokkies?");
const task = (id, say, show, question, options) => ({ id, say, show, ask: question, options });
const digit = (n) => ({ kind: "digit", number: n, place: "tens" });
const count = { kind: "howMany" };

A.tasks = [
  task("pv2.later.38", meaning(3), digits(38, { light: "tens" }), digit(38), [blocks(0, 3), blocks(3, 0)]),
  task("pv2.later.8o3t", whichNumber, blocks(3, 8, { onesFirst: true }), count, [number(11), number(38), number(3)]),
  task("pv2.later.7o2t", whichNumber, blocks(2, 7, { onesFirst: true }), count, [number(27), number(9), number(2)]),
  task("pv2.later.29", meaning(2), digits(29, { light: "tens" }), digit(29), [blocks(2, 0), blocks(0, 2)]),
  task("pv2.later.3t9o", whichNumber, blocks(3, 9), count, [number(3), number(12), number(39)]),
  task("pv2.later.5o1t", whichNumber, blocks(1, 5, { onesFirst: true }), count, [number(6), number(15), number(1)]),
  task("pv2.transfer.29s", B("How many sticks?", "Hoeveel stokkies?"), sticks(2, 9), count, [number(29), number(11), number(2)]),
];
Bl.tasks = [
  task("pv2.later.47", meaning(4), digits(47, { light: "tens" }), digit(47), [blocks(0, 4), blocks(4, 0)]),
  task("pv2.later.9o2t", whichNumber, blocks(2, 9, { onesFirst: true }), count, [number(11), number(2), number(29)]),
  task("pv2.later.3o4t", whichNumber, blocks(4, 3, { onesFirst: true }), count, [number(43), number(7), number(4)]),
  task("pv2.later.26", meaning(2), digits(26, { light: "tens" }), digit(26), [blocks(2, 0), blocks(0, 2)]),
  task("pv2.transfer.34b", B("How many beads?", "Hoeveel krale?"), beads(3, 4), count, [number(7), number(34), number(3)]),
];
C.tasks = [
  task("cnt.later.8", howMany, blocks(0, 8), count, [number(7), number(8), number(9)]),
  task("cnt.later.30", howMany, blocks(3, 0), count, [number(3), number(13), number(30)]),
  task("cnt.later.6", howMany, blocks(0, 6), count, [number(6), number(5), number(7)]),
  task("cnt.later.40", howMany, blocks(4, 0), count, [number(40), number(4), number(14)]),
  task("cnt.later.5", howMany, blocks(0, 5), count, [number(4), number(6), number(5)]),
  task("cnt.later.20", howMany, blocks(2, 0), count, [number(12), number(20), number(2)]),
];

const REVISION = "d1-child-1";
const lessons = () => [A, Bl, C];
module.exports = { REVISION, lessons };
