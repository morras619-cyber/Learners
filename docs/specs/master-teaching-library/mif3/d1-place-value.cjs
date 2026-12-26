// MIF3.2R demonstration D1 (founder, 21 December 2026): Grade 2 place value, child-centred.
// A child sees 46 but reads the 4 as 4 (r2 PV-001, error pattern PV_DIGIT_FACE).
//
// Revision d1-child-1 replaces d1-review-2, which the founder found too complicated for a
// struggling seven-year-old. Permanent rules (docs/standards/child-centred-teaching.md): one idea
// per screen, one short sentence from the mascot, one picture, then one arrow or two or three
// picture answers. "I show you, we do it together, you try." If the child struggles, Wraggies
// shows the same idea more simply; it never adds instructions or questions.
//
// Revision d1-child-2 (founder refinements, 21 December 2026): help is offered, never forced
// (no automatic action after a pause; anything Wraggies does for the child is marked as shown,
// never as the child's own); after a second wrong answer Wraggies explains why and the child can
// watch again; Afrikaans says "staan vir" and "tel in tiene"; the later questions mix forms and
// include typed answers; six words is a guideline, not a rule.
//
// Revision d1-child-3 (G5.1A, founder, 21 December 2026): the child does the counting, grouping
// and building (tapCount, makeTens, tapDigits, build below) instead of watching and pressing
// Next; repeated screens merged (one screen for what the 4 and the 6 stand for); "Tap the
// blocks." without "or tap the hand" (the hand is separate help); ones-digit meaning questions.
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
// G5.1 (21 December 2026): every scene names one of the six approved teacher poses, checked by
// teacher-poses.cjs. The later questions have none: the teacher stays neutral there.
//
// Every answer is computed by child-script.cjs from the pictures, never typed here.
// Draft, review only: not teacher-reviewed, never released. Private authoring material: it
// holds the answers, so only the review build reads it.
const B = (en, af) => ({ en, af });

// ---- pictures ----------------------------------------------------------------------------
// blocks: rods of ten and loose blocks. digits: the number written large above the picture.
// light: which part glows, in the same colour as its digit ("tens", "ones" or "both").
// count: what is counted, one at a time ("ones", "tens", "on" from the tens, or on a line "all":
// the big jumps, then the small ones). With "next" the demonstration counts by itself; with
// tapCount (G5.1A) each of the child's taps counts the next one.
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
 * again. Wrong twice: Wraggies explains WHY the right answer works while the "why" picture
 * demonstrates it; the child can watch it again or go on. Never evidence, and a shown answer is
 * never taken as understood: only the later questions, on another day, can show that. */
const ask = (question, options, right, help, reveal, after) => ({
  kind: "ask",
  question,
  options,
  right,
  help,
  reveal,
  ...(after ? { after } : {}),
});

// ---- G5.1A: the child does the counting, grouping and building ---------------------------
// Founder (21 December 2026): the child must be learning alongside Wraggies, not watching a
// sequence of pictures. So most screens are now something the child DOES, at the child's own
// pace (never a timer): tap the picture and Wraggies counts the next ten, block or jump; tap the
// blocks to make a ten; tap each digit to see what it stands for; build the number with "+10"
// and "+1". Help is still only offered (a hand, after a quiet spell); what Wraggies does is
// marked as shown, never as the child's own. Lesson questions are never evidence.
/** Tap the picture: Wraggies counts the next one. When all are counted it says `done` and the
 * picture becomes `after` (the number appears), so the change can be seen. */
const tapCount = (done, offer, shown, after) => ({ kind: "tapCount", done, offer, shown, ...(after ? { after } : {}) });
/** Tap each digit of the number on the board: its place lights up in the picture and Wraggies
 * says what it stands for. Either digit first. `done` once both are tapped. */
const tapDigits = (tens, ones, done, offer, shown) => ({ kind: "tapDigits", tens, ones, done, offer, shown });
/** Build the number with "+10" and "+1" (and take one away). `over` is said, gently, when there
 * are too many; `done` when the picture shows the number. */
const build = (target, done, over, offer, shown) => ({ kind: "build", target, done, over, offer, shown });
// Founder-approved wording (G5.1A): the instruction names one action; the help hand is separate.
const TAP_BLOCKS = B("Tap the blocks.", "Tik die blokkies.");
const TAP_LINE = B("Tap the line.", "Tik die lyn.");
const TAP_DIGIT = B("Tap a number.", "Tik ’n syfer.");
const TAP_BUILD = B("Tap 10 or 1.", "Tik 10 of 1.");
const HELP_BUILD = B("Watch. I help you.", "Kyk. Ek help jou.");
const MEAN_4 = B("The 4 stands for 4 tens: 40.", "Die 4 staan vir 4 tiene: 40.");
const MEAN_6 = B("The 6 stands for 6 ones.", "Die 6 staan vir 6 ene.");
const MAKE_46 = B("40 and 6 make 46.", "40 en 6 maak 46.");

// ---- Lesson A: tens and ones with blocks --------------------------------------------------
const A = {
  lessonId: "LESSON-PV-001-A",
  intervention: "INT-PV-001-A",
  strategy: "ST-PV-01",
  title: B("Tens and ones", "Tiene en ene"),
  scenes: [
    // I show you (the child taps; Wraggies counts and shows)
    {
      id: "count",
      phase: "show", pose: "welcoming",
      say: B("Tap and count the blocks.", "Tik en tel die blokkies."),
      show: blocks(0, 10, { count: "ones" }),
      do: tapCount(B("10 blocks!", "10 blokkies!"), TAP_BLOCKS, B("Watch. I count one.", "Kyk. Ek tel een.")),
    },
    {
      id: "one-ten",
      phase: "show", pose: "pointing",
      say: B("Tap. Make 1 ten.", "Tik. Maak 1 tien."),
      show: blocks(0, 10),
      do: {
        kind: "makeTens",
        each: [B("1 ten!", "1 tien!")],
        done: B("10 blocks make 1 ten.", "10 blokkies maak 1 tien."),
        offer: TAP_BLOCKS,
        shown: B("Watch. I make one ten.", "Kyk. Ek maak een tien."),
      },
    },
    {
      id: "forty",
      phase: "show", pose: "pointing",
      say: B("Tap and count the tens.", "Tik en tel die tiene."),
      show: blocks(4, 0, { count: "tens" }),
      do: tapCount(B("4 tens make 40.", "4 tiene maak 40."), TAP_BLOCKS, B("Watch. I count one ten.", "Kyk. Ek tel een tien."), blocks(4, 0, { digits: "40", light: "tens" })),
    },
    {
      id: "six-more",
      phase: "show", pose: "pointing",
      say: B("Now 6 more. Tap!", "Nou nog 6. Tik!"),
      show: blocks(4, 6, { count: "on" }),
      do: tapCount(B("That makes 46!", "Dit maak 46!"), TAP_BLOCKS, B("Watch. I count one more.", "Kyk. Ek tel nog een."), blocks(4, 6, { digits: "46" })),
    },
    {
      id: "digits-46",
      phase: "show", pose: "pointing",
      say: B("Tap the 4 and the 6.", "Tik die 4 en die 6."),
      show: blocks(4, 6, { digits: "46" }),
      do: tapDigits(MEAN_4, MEAN_6, MAKE_46, TAP_DIGIT, B("Watch. I tap one.", "Kyk. Ek tik een.")),
    },
    // We do it together
    {
      id: "make-tens",
      phase: "together", pose: "pointing",
      say: B("Make tens from 23 blocks.", "Maak tiene van 23 blokkies."),
      show: blocks(0, 23, { digits: "23" }),
      do: {
        kind: "makeTens",
        each: [B("1 ten! Tap again.", "1 tien! Tik weer."), B("2 tens!", "2 tiene!")],
        done: B("3 left: too few for a ten. 23 is 2 tens and 3 ones.", "3 oor: te min vir ’n tien. 23 is 2 tiene en 3 ene."),
        offer: TAP_BLOCKS,
        shown: B("Watch. I make one ten.", "Kyk. Ek maak een tien."),
      },
    },
    {
      id: "the-2",
      phase: "together", pose: "thinking",
      say: B("What does the 2 stand for?", "Waarvoor staan die 2?"),
      show: digits(23, { light: "tens" }),
      do: ask(
        { kind: "digit", number: 23, place: "tens" },
        [blocks(2, 0), blocks(0, 2)],
        B("Yes! 2 tens make 20.", "Ja! 2 tiene maak 20."),
        { say: B("Look. The 2 stands for 2 tens.", "Kyk. Die 2 staan vir 2 tiene."), show: blocks(2, 3, { digits: "23", light: "tens" }), why: blocks(2, 3, { digits: "23", count: "tens" }) },
        B("The 2 stands for 2 tens. 10, 20: that is 20.", "Die 2 staan vir 2 tiene. 10, 20: dit is 20."),
        blocks(2, 0, { digits: "20", light: "tens" }),
      ),
    },
    // You try
    {
      id: "try-35",
      phase: "try", pose: "encouraging",
      say: B("Your turn! Make 35.", "Jou beurt! Maak 35."),
      show: blocks(0, 0, { digits: "35" }),
      do: build(35, B("Yes! 3 tens and 5 ones.", "Ja! 3 tiene en 5 ene."), B("Too many. Take one away.", "Te veel. Haal een weg."), TAP_BUILD, HELP_BUILD),
    },
    {
      id: "try-40",
      phase: "try", pose: "thinking",
      say: B("Which one is 40?", "Watter een is 40?"),
      show: digits(40),
      do: ask(
        { kind: "which", n: 40 },
        [blocks(0, 4), blocks(4, 0)],
        B("Yes! 4 tens make 40.", "Ja! 4 tiene maak 40."),
        { say: B("40 is 4 tens.", "40 is 4 tiene."), show: blocks(4, 0, { digits: "40", light: "tens" }), why: blocks(4, 0, { digits: "40", count: "tens" }) },
        B("This one. Count the tens: 10, 20, 30, 40.", "Hierdie een. Tel die tiene: 10, 20, 30, 40."),
        blocks(4, 0, { digits: "40", light: "tens" }),
      ),
    },
    { id: "finish", phase: "try", pose: "celebrating", say: B("Well done! You worked hard.", "Mooi so! Jy het hard gewerk."), show: blocks(4, 6, { digits: "46", light: "both" }), do: finish },
  ],
};

// ---- Lesson B: jumps on a number line (the genuinely different way) ----------------------
const Bl = {
  lessonId: "LESSON-PV-001-B",
  intervention: "INT-PV-001-B",
  strategy: "ST-PV-03",
  title: B("Big jumps and small jumps", "Groot spronge en klein spronge"),
  scenes: [
    {
      id: "line",
      phase: "show", pose: "welcoming",
      say: B("We start at 0. Tap to jump!", "Ons begin by 0. Tik en spring!"),
      show: line(50, 1, 0, { count: "tens" }),
      do: tapCount(B("One big jump is 10.", "Een groot sprong is 10."), TAP_LINE, B("Watch. I jump.", "Kyk. Ek spring."), line(50, 1, 0, { digits: "10", light: "tens" })),
    },
    {
      id: "jumps",
      phase: "show", pose: "pointing",
      say: B("Count in tens with me.", "Tel saam met my in tiene."),
      show: line(50, 4, 0, { count: "tens" }),
      do: tapCount(B("4 big jumps make 40.", "4 groot spronge maak 40."), TAP_LINE, B("Watch. I jump once.", "Kyk. Ek spring een keer."), line(50, 4, 0, { digits: "40", light: "tens" })),
    },
    {
      id: "small",
      phase: "show", pose: "pointing",
      say: B("Now 6 small jumps. Tap!", "Nou 6 klein spronge. Tik!"),
      show: line(50, 4, 6, { count: "on" }),
      do: tapCount(B("We are on 46!", "Ons is by 46!"), TAP_LINE, B("Watch. I jump once.", "Kyk. Ek spring een keer."), line(50, 4, 6, { digits: "46" })),
    },
    {
      id: "digits-46",
      phase: "show", pose: "pointing",
      say: B("Tap the 4 and the 6.", "Tik die 4 en die 6."),
      show: line(50, 4, 6, { digits: "46" }),
      do: tapDigits(MEAN_4, MEAN_6, MAKE_46, TAP_DIGIT, B("Watch. I tap one.", "Kyk. Ek tik een.")),
    },
    // We do it together
    {
      id: "to-28",
      phase: "together", pose: "pointing",
      say: B("Let's jump to 28 together.", "Kom ons spring saam na 28."),
      show: line(30, 2, 8, { count: "all" }),
      do: tapCount(B("We are on 28!", "Ons is by 28!"), TAP_LINE, B("Watch. I jump once.", "Kyk. Ek spring een keer."), line(30, 2, 8, { digits: "28" })),
    },
    {
      id: "how-many-big",
      phase: "together", pose: "thinking",
      say: B("How many big jumps to 28?", "Hoeveel groot spronge tot by 28?"),
      show: line(30, 2, 8, { digits: "28", light: "tens" }),
      do: ask(
        { kind: "count", number: 28, place: "tens" },
        [number(2), number(8)],
        B("Yes! 2 big jumps: 10, 20.", "Ja! 2 groot spronge: 10, 20."),
        { say: B("The 2 stands for 2 big jumps.", "Die 2 staan vir 2 groot spronge."), show: line(30, 2, 8, { digits: "28", light: "tens" }), why: line(30, 2, 8, { digits: "28", count: "tens" }) },
        B("The 2 in 28 stands for 2 big jumps: 10, 20.", "Die 2 in 28 staan vir 2 groot spronge: 10, 20."),
        line(30, 2, 8, { digits: "28", light: "tens", count: "tens" }),
      ),
    },
    {
      id: "how-many-small",
      phase: "together", pose: "thinking",
      say: B("How many small jumps to 28?", "Hoeveel klein spronge tot by 28?"),
      show: line(30, 2, 8, { digits: "28", light: "ones" }),
      do: ask(
        { kind: "count", number: 28, place: "ones" },
        [number(2), number(8)],
        B("Yes! 8 small jumps to 28.", "Ja! 8 klein spronge tot by 28."),
        { say: B("The 8 stands for 8 small jumps.", "Die 8 staan vir 8 klein spronge."), show: line(30, 2, 8, { digits: "28", light: "ones" }), why: line(30, 2, 8, { digits: "28", count: "on" }) },
        B("From 20, we make 8 small jumps to 28.", "Van 20 af maak ons 8 klein spronge tot by 28."),
        line(30, 2, 8, { digits: "28", light: "both", count: "on" }),
      ),
    },
    // You try
    {
      id: "try-24",
      phase: "try", pose: "encouraging",
      say: B("Your turn! Jump to 24.", "Jou beurt! Spring na 24."),
      show: line(30, 0, 0, { digits: "24" }),
      do: build(24, B("Yes! 2 big jumps and 4 small jumps.", "Ja! 2 groot spronge en 4 klein spronge."), B("Too far. Take one away.", "Te ver. Haal een weg."), TAP_BUILD, HELP_BUILD),
    },
    {
      id: "try-30",
      phase: "try", pose: "thinking",
      say: B("Which one is 30?", "Watter een is 30?"),
      show: digits(30),
      do: ask(
        { kind: "which", n: 30 },
        [line(50, 3, 0), line(50, 0, 3)],
        B("Yes! 3 big jumps make 30.", "Ja! 3 groot spronge maak 30."),
        { say: B("30 is 3 big jumps.", "30 is 3 groot spronge."), show: line(30, 3, 0, { digits: "30", light: "tens" }), why: line(30, 3, 0, { digits: "30", count: "tens" }) },
        B("This one. 3 big jumps: 10, 20, 30.", "Hierdie een. 3 groot spronge: 10, 20, 30."),
      ),
    },
    { id: "finish", phase: "try", pose: "celebrating", say: B("Well done! You worked hard.", "Mooi so! Jy het hard gewerk."), show: line(50, 4, 6, { digits: "46", light: "both" }), do: finish },
  ],
};

// ---- Step back: counting ------------------------------------------------------------------
const C = {
  lessonId: "LESSON-CNT-001-A",
  intervention: "INT-CNT-001-A",
  strategy: "ST-CNT-01",
  title: B("Count and say how many", "Tel en sê hoeveel"),
  scenes: [
    // I show you: one short demonstration of counting, for a child who needs to see it done.
    { id: "count-7", phase: "show", pose: "welcoming", say: B("Watch me count the blocks.", "Kyk hoe ek die blokkies tel."), show: blocks(0, 7, { count: "ones" }), do: next },
    { id: "last", phase: "show", pose: "explaining", say: B("The last number says how many: 7.", "Die laaste getal sê hoeveel: 7."), show: blocks(0, 7, { digits: "7" }), do: next },
    // We do it together
    { id: "touch-10", phase: "together", pose: "pointing", say: B("Touch each block.", "Raak elke blokkie."), show: blocks(0, 10), do: { kind: "tapEach", done: B("10 blocks!", "10 blokkies!"), offer: B("Touch each block.", "Raak elke blokkie."), shown: B("Watch. I touch and count.", "Kyk. Ek raak en tel.") } },
    {
      id: "one-ten",
      phase: "together", pose: "pointing",
      say: B("Tap. Make 1 ten.", "Tik. Maak 1 tien."),
      show: blocks(0, 10),
      do: {
        kind: "makeTens",
        each: [B("1 ten!", "1 tien!")],
        done: B("10 blocks make 1 ten.", "10 blokkies maak 1 tien."),
        offer: TAP_BLOCKS,
        shown: B("Watch. I make one ten.", "Kyk. Ek maak een tien."),
      },
    },
    {
      id: "tens",
      phase: "together", pose: "pointing",
      say: B("Let's count in tens. Tap!", "Kom ons tel in tiene. Tik!"),
      show: blocks(3, 0, { count: "tens" }),
      do: tapCount(B("3 tens make 30.", "3 tiene maak 30."), TAP_BLOCKS, B("Watch. I count one ten.", "Kyk. Ek tel een tien."), blocks(3, 0, { digits: "30", light: "tens" })),
    },
    // You try
    {
      id: "try-9",
      phase: "try", pose: "thinking",
      say: B("Your turn! How many blocks?", "Jou beurt! Hoeveel blokkies?"),
      show: blocks(0, 9),
      do: ask(
        { kind: "howMany" },
        [number(8), number(9), number(10)],
        B("Yes! 9 blocks.", "Ja! 9 blokkies."),
        { say: B("The last number says how many.", "Die laaste getal sê hoeveel."), show: blocks(0, 9, { count: "ones" }), why: blocks(0, 9, { count: "ones" }) },
        B("Count them one by one. The last number is 9, so there are 9.", "Tel hulle een vir een. Die laaste getal is 9, so is daar 9."),
      ),
    },
    {
      id: "try-20",
      phase: "try", pose: "thinking",
      say: B("How many blocks?", "Hoeveel blokkies?"),
      show: blocks(2, 0),
      do: ask(
        { kind: "howMany" },
        [number(2), number(20), number(12)],
        B("Yes! 2 tens make 20.", "Ja! 2 tiene maak 20."),
        { say: B("Count the tens with me.", "Tel die tiene saam met my."), show: blocks(2, 0, { count: "tens" }), why: blocks(2, 0, { count: "tens" }) },
        B("Each rod is a ten. 10, 20: there are 20 blocks.", "Elke staaf is ’n tien. 10, 20: daar is 20 blokkies."),
      ),
    },
    { id: "finish", phase: "try", pose: "celebrating", say: B("Well done! Good counting!", "Mooi so! Jy het goed getel."), show: blocks(3, 0, { digits: "30" }), do: finish },
  ],
};

// ---- Later, on your own (another sitting, no help) ----------------------------------------
// The only answers that can be evidence, and only the Brain reads them. Founder (21 December
// 2026): one right multiple-choice answer never shows understanding. So each lesson's later
// questions mix FORMS (what the child must do), and some answers are TYPED on a number pad, so
// they cannot be guessed. The reteach default counts a later check as successful only when the
// independent right answers span at least two forms (src/teaching/mif3/reteach.ts).
// Question keys are unchanged from d1-review-2 so the journeys keep working. "o" before "t" in
// a key means the loose blocks are drawn first (onesFirst), so the child must find the tens.
//   meaning   which picture shows what the tens digit stands for (two picture answers)
//   count     type how many blocks there are (number pad; adding tens and ones, 11 for 38,
//             is recorded as the r2 mix-up)
//   transfer  type how many sticks or beads (the same idea in a new setting)
//   ones/tens count loose blocks / count rods of ten (the step back)
const whichNumber = B("How many blocks are there?", "Hoeveel blokkies is daar?");
const meaning = (d) => B(`What does the ${d} stand for?`, `Waarvoor staan die ${d}?`);
const howMany = B("How many blocks?", "Hoeveel blokkies?");
const choose = (id, form, say, show, question, options) => ({ id, form, say, show, ask: question, options });
const type = (id, form, say, show) => ({ id, form, say, show, ask: { kind: "howMany" }, type: true });
const digit = (n) => ({ kind: "digit", number: n, place: "tens" });
// G5.1A (founder-approved): some meaning questions ask about the ONES digit, so the right card is
// not always the rods. A ".ones" key names them.
const onesDigit = (n) => ({ kind: "digit", number: n, place: "ones" });

A.tasks = [
  choose("pv2.later.38", "meaning", meaning(3), digits(38, { light: "tens" }), digit(38), [blocks(0, 3), blocks(3, 0)]),
  type("pv2.later.8o3t", "count", whichNumber, blocks(3, 8, { onesFirst: true })),
  type("pv2.later.7o2t", "count", whichNumber, blocks(2, 7, { onesFirst: true })),
  choose("pv2.later.29", "meaning", meaning(2), digits(29, { light: "tens" }), digit(29), [blocks(2, 0), blocks(0, 2)]),
  choose("pv2.later.24.ones", "meaning", meaning(4), digits(24, { light: "ones" }), onesDigit(24), [blocks(4, 0), blocks(0, 4)]),
  type("pv2.later.3t9o", "count", whichNumber, blocks(3, 9)),
  type("pv2.later.5o1t", "count", whichNumber, blocks(1, 5, { onesFirst: true })),
  type("pv2.transfer.29s", "transfer", B("How many sticks?", "Hoeveel stokkies?"), sticks(2, 9)),
];
Bl.tasks = [
  choose("pv2.later.47", "meaning", meaning(4), digits(47, { light: "tens" }), digit(47), [blocks(0, 4), blocks(4, 0)]),
  type("pv2.later.9o2t", "count", whichNumber, blocks(2, 9, { onesFirst: true })),
  type("pv2.later.3o4t", "count", whichNumber, blocks(4, 3, { onesFirst: true })),
  choose("pv2.later.26", "meaning", meaning(2), digits(26, { light: "tens" }), digit(26), [blocks(2, 0), blocks(0, 2)]),
  choose("pv2.later.43.ones", "meaning", meaning(3), digits(43, { light: "ones" }), onesDigit(43), [blocks(0, 3), blocks(3, 0)]),
  type("pv2.transfer.34b", "transfer", B("How many beads?", "Hoeveel krale?"), beads(3, 4)),
];
C.tasks = [
  type("cnt.later.8", "ones", howMany, blocks(0, 8)),
  type("cnt.later.30", "tens", howMany, blocks(3, 0)),
  type("cnt.later.6", "ones", howMany, blocks(0, 6)),
  type("cnt.later.40", "tens", howMany, blocks(4, 0)),
  type("cnt.later.5", "ones", howMany, blocks(0, 5)),
  type("cnt.later.20", "tens", howMany, blocks(2, 0)),
];

const REVISION = "d1-child-3";
const lessons = () => [A, Bl, C];
module.exports = { REVISION, lessons };
