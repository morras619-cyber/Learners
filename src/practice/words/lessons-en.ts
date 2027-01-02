/**
 * DRAFT strategy lessons in English, for English Home Language, English First Additional Language
 * and the other subjects in English. Not reviewed by a teacher. The words are kept simple enough
 * for a child whose home language is not English. Every example is made up for Learners.
 * The rules are checked by lessons.test.ts. lessons-af.ts is written on its own, not translated.
 */
import type { Ask } from "./kinds";
import { askedClass, askedTense } from "./kinds";
import {
  asksFeeling,
  card,
  emoji,
  atText,
  inOrder,
  sentences,
  inTheText,
  pic,
  soundOf,
  tell,
  tryOut,
  type Card,
  type WordLesson,
  withSecondWays,
  type WordStep,
} from "./lesson";
import type { PictureWord } from "@/questions/pictures";
import { GRAMMAR_LESSONS_EN } from "./lessons-grammar-en";
import { IDEA_LESSONS_EN } from "./lessons-ideas-en";
import { OWN_IDEAS_EN } from "./lessons-ideas-own-en";
import { COMPREHENSION_LESSONS_EN } from "./lessons-comprehension-en";
import { GAP_LESSONS_EN } from "./lessons-gaps-en";
import { SCAN_LESSONS_EN } from "./lessons-scan-en";
import { TERM_LESSONS_EN } from "./lessons-terms-en";
import { USAGE_LESSONS_EN } from "./lessons-usage-en";
import { TEXT_LESSONS_EN } from "./lessons-texts-en";
import { YOUNG_LESSONS_EN } from "./lessons-young-en";
import { ENG_SOUND_LESSONS } from "./lessons-eng-sounds-en";
import { saidHeWas } from "./kinds-eng-more";
import { ENG_MORE_LESSONS } from "./lessons-eng-more-en";
import { ENG_WORD_LESSONS, STORY_AGAIN } from "./lessons-eng-words-en";
import { READING_LESSONS_EN } from "./lessons-reading-en";
import { SECOND_WAYS_EN } from "./lessons-second-en";
import { LANGUAGE_LESSONS_EN } from "./lessons-language-en";
import { SOC_LESSONS_EN } from "./lessons-society-en";
import { SCIENCE_LESSONS_EN } from "./lessons-science-more-en";
import { SUB_LESSONS_EN } from "./lessons-sub-en";

const p = (word: PictureWord, fits: boolean, reply: string) => pic(word, "en", fits, reply);

/** Letters that make one sound together. */
const ONE_SOUND = ["sh", "ch", "th", "wh", "ph", "ck", "ss", "ll", "ff", "zz", "ng", "oo", "ee"];
const letters = soundOf;

function gapWord(e: {
  frame: string;
  tries: Card[];
  ownWord: string;
  again: Card[];
  filled: string;
}): WordLesson {
  return {
    kind: "gap-word",
    band: "1-3",
    prompt: e.frame,
    steps: [
      tell("Read the whole sentence first. One word is missing.", e.frame),
      tryOut("Now try each word in the gap. Tap a word.", e.tries, e.frame),
      tell("Check: read the whole sentence again. Can it really happen?", e.filled),
      tell("Now your sentence. Try every word in the gap."),
    ],
    another: [
      tell("Another way: do not look at the words yet. Think of your own word.", e.frame),
      tryOut(e.ownWord, e.again, e.frame),
      tell("Now you. Which word in the sentence gives a clue? Use it."),
    ],
  };
}

const gaps: WordLesson[] = [
  gapWord({
    frame: "The dogs ___ at the gate.",
    tries: [
      card("swim", false, "Swim at a gate? There is no water. No."),
      card("read", false, "Dogs cannot read. That is silly. No."),
      card("bark", true, "Yes! Dogs really do that at a gate."),
    ],
    ownWord: "I think: dogs run, sit or bark. Is one of my words here?",
    again: [
      card("swim", false, "I did not think of swim. A gate has no water."),
      card("bark", true, "Yes, bark was one of my words. It fits."),
      card("read", false, "I did not think of read. Dogs have no books."),
    ],
    filled: "The dogs [bark] at the gate.",
  }),
  gapWord({
    frame: "Gogo puts the soup in a ___.",
    tries: [
      card("sock", false, "Soup in a sock? It will run out. No."),
      card("bowl", true, "Yes! A bowl can hold soup."),
      card("song", false, "You sing a song. It cannot hold soup."),
    ],
    ownWord: "I think: a cup, a pot or a bowl. Is one of my words here?",
    again: [
      card("song", false, "I did not think of song. I need a thing that holds soup."),
      card("bowl", true, "Yes, bowl was one of my words. It fits."),
      card("sock", false, "I did not think of sock. Soup makes a sock wet."),
    ],
    filled: "Gogo puts the soup in a [bowl].",
  }),
];

const isAre = (e: {
  who: string;
  frame: string;
  tries: Card[];
  count: Card[];
  swap: Card[];
  after: string;
}): WordLesson => ({
  kind: "gap-who",
  band: "1-3",
  prompt: e.frame,
  when: (q) => q.options.some((o) => /^(is|are)$/i.test(o)),
  steps: [
    tryOut(`This sentence is about ${e.who}. One, or more than one?`, e.count),
    tryOut("Now try each word in the gap.", e.tries, e.frame),
    tell("One: is. More than one: are.", "one: [is]", "more than one: [are]", "I [am], you [are]"),
    tell("Now you. What is your sentence about? One, or more than one?"),
  ],
  another: [
    tryOut(`Another way: say a short word for ${e.who}.`, e.swap),
    tell("Read it with the short word. Your ear can help you.", e.after),
    tell("Now you. Put he, she, it or they in your sentence."),
  ],
});
const verbS = (e: {
  who: string;
  frame: string;
  count: Card[];
  tries: Card[];
  after: [string, string];
}): WordLesson => ({
  kind: "gap-who",
  band: "1-3",
  prompt: e.frame,
  when: (q) => !q.options.some((o) => /^(is|are)$/i.test(o)),
  steps: [
    tryOut(`Who does it? ${e.who}. One, or more than one?`, e.count),
    tryOut("Now try each word in the gap.", e.tries, e.frame),
    tell("See where the s goes.", ...e.after),
    tell("Now you. Who does it in your sentence? One, or more?"),
  ],
});
const who: WordLesson[] = [
  isAre({
    who: "the birds",
    frame: "The birds ___ small.",
    count: [
      card("one", false, "Think of the picture: many birds, not one."),
      card("more than one", true, "Yes. Birds means more than one bird."),
    ],
    tries: [
      card("is", false, "The word 'is' is for one: the bird is small."),
      card("are", true, "Yes! The word 'are' is for more than one."),
      card("am", false, "The word 'am' goes only with I: I am small."),
    ],
    swap: [
      card("it", false, "The word 'it' is for one thing. We have many birds."),
      card("they", true, "Yes. The birds: they."),
      card("she", false, "The word 'she' is for one girl or woman."),
    ],
    after: "[They are] small.",
  }),
  isAre({
    who: "the soup",
    frame: "The soup ___ hot.",
    count: [
      card("one", true, "Yes. It is one pot of soup."),
      card("more than one", false, "Think of the picture: one pot of soup."),
    ],
    tries: [
      card("are", false, "The word 'are' is for more than one: the plates are hot."),
      card("am", false, "The word 'am' goes only with I: I am hot."),
      card("is", true, "Yes! The word 'is' is for one."),
    ],
    swap: [
      card("it", true, "Yes. The soup: it."),
      card("they", false, "The word 'they' is for more than one."),
      card("he", false, "The word 'he' is for a boy or man. Soup is a thing."),
    ],
    after: "[It is] hot.",
  }),
  verbS({
    who: "The boy",
    frame: "The boy ___ to the shop.",
    count: [
      card("one", true, "Yes. One boy."),
      card("more than one", false, "The boy is one child."),
    ],
    tries: [
      card("run", false, "The boys run. But we have only one boy."),
      card("running", false, "Running needs a helper word: the boy is running."),
      card("runs", true, "Yes! One boy: the verb gets an s."),
    ],
    after: ["one boy: he run[s]", "two boys: they run"],
  }),
  verbS({
    who: "The girls",
    frame: "The girls ___ on the stage.",
    count: [
      card("one", false, "Girls means more than one girl."),
      card("more than one", true, "Yes. Girls means more than one girl."),
    ],
    tries: [
      card("dances", false, "One girl dances. But we have more girls."),
      card("dance", true, "Yes! More girls: no s on the verb."),
      card("dancing", false, "Dancing needs a helper word: the girls are dancing."),
    ],
    after: ["one girl: she dance[s]", "two girls: they dance"],
  }),
];

const TIMELINE = (a: string, b: string, c: string) => [
  `before now: ${a}`,
  `now: ${b}`,
  `later: ${c}`,
];
const when: WordLesson[] = [
  {
    kind: "gap-when",
    band: "1-3",
    prompt: "Yesterday we ___ up the hill.",
    steps: [
      tryOut("When does it happen? Tap the word that tells when.", [
        card("Yesterday", true, "Yes. Yesterday is the day before today. It is over."),
        card("we", false, "The word 'we' tells who does it. I want to know when."),
        card("the hill", false, "'The hill' tells where. I want to know when."),
      ]),
      tryOut(
        "It is over. Now try each word in the gap.",
        [
          card("climb", false, "'We climb' is for now, or for every day. Yesterday is over."),
          card("climbed", true, "Yes! It is over, so: climbed."),
          card("will climb", false, "'Will climb' still has to happen. Yesterday is over."),
        ],
        "Yesterday we ___ up the hill.",
      ),
      tell("Now you. Find your time word. Over, now, or still coming?"),
    ],
    another: [
      tell(
        "Another way: put it on a time line.",
        ...TIMELINE("we climb[ed]", "we climb", "we [will] climb"),
      ),
      tryOut("Where does yesterday go on the line?", [
        card("before now", true, "Yes. So I need the word from that line: climbed."),
        card("now", false, "Now is this minute. Yesterday is over."),
        card("later", false, "Later still has to come. Yesterday is over."),
      ]),
      tell("Now you. Where does your sentence go on the line?"),
    ],
  },
  {
    kind: "gap-when",
    band: "1-3",
    prompt: "Tomorrow Dad ___ the fence.",
    steps: [
      tryOut("When does it happen? Tap the word that tells when.", [
        card("Dad", false, "The word 'Dad' tells who does it. I want to know when."),
        card("Tomorrow", true, "Yes. Tomorrow is the day after today. It must still come."),
        card("the fence", false, "'The fence' tells what. I want to know when."),
      ]),
      tryOut(
        "It must still come. Now try each word in the gap.",
        [
          card("painted", false, "'Painted' is over. Tomorrow must still come."),
          card("will paint", true, "Yes! It must still come, so: will paint."),
          card("painting", false, "Painting needs a helper word: Dad is painting the fence."),
        ],
        "Tomorrow Dad ___ the fence.",
      ),
      tell("Now you. Find your time word. Over, now, or still coming?"),
    ],
    another: [
      tell(
        "Another way: put it on a time line.",
        ...TIMELINE("Dad paint[ed]", "Dad is painting", "Dad [will] paint"),
      ),
      tryOut("Where does tomorrow go on the line?", [
        card("before now", false, "Before now is over. Tomorrow must still come."),
        card("now", false, "Now is this minute. Tomorrow is the next day."),
        card("later", true, "Yes. So I need the words from that line: will paint."),
      ]),
      tell("Now you. Where does your sentence go on the line?"),
    ],
  },
];

/** "One lunch, two lunches", but not "one pie, two pies": there only an s is added. */
const addsEs = (q: Ask) =>
  q.right[0]?.toLowerCase() ===
  `${/^one (\S+),/i.exec(q.prompt)?.[1].toLowerCase() ?? /of ['"]?(\p{L}+)/iu.exec(q.prompt)?.[1].toLowerCase()}es`;
/** "Mangoes": -es without the extra beat that the lesson about es listens for. */
const endsInO = (q: Ask) => /oe?s$/i.test(q.right[0] ?? "");
const many: WordLesson[] = [
  {
    kind: "gap-many",
    band: "1-3",
    prompt: "One drum, three ___.",
    about: "drum",
    when: (q) => !addsEs(q) && !endsInO(q),
    steps: [
      { ...tell("Three is more than one. The word must change at the end."), emoji: "🥁🥁🥁" },
      tryOut(
        "Say each word out loud. Tap one.",
        [
          card("drum", false, "Three drum? That is only one. I hear no change."),
          card("drumes", false, "Drum-es. I hear an extra piece. We do not say that."),
          card("drums", true, "Three drums. Yes! I hear s at the end."),
        ],
        "One drum, three ___.",
      ),
      tell("Now you. Say it slowly. What do you hear at the end?"),
    ],
  },
  {
    kind: "gap-many",
    band: "1-3",
    prompt: "One lunch, two ___.",
    about: "lunch",
    when: (q) => addsEs(q) && !endsInO(q),
    steps: [
      tell("Two is more than one. The word must change at the end.", "one lunch", "two [?]"),
      tryOut(
        "Say each word out loud. Tap one.",
        [
          card("lunchs", false, "Try to say it. Ch and s get stuck in your mouth."),
          card("lunches", true, "Lunch-es. Yes! After ch I hear es, one more beat."),
          card("lunch", false, "Two lunch? That is only one. I hear no change."),
        ],
        "One lunch, two ___.",
      ),
      tell("Now you. Say it. Do you hear one more beat at the end?"),
    ],
  },
];

const sameLetters = (word: string, tries: Card[], first: Card[], left: string): WordLesson => ({
  kind: "same-letters",
  band: "1-3",
  prompt: `Find this word: ${word}`,
  about: word,
  steps: [
    tell("Go letter by letter. Start on the left.", word.split("").join(" ")),
    tryOut(`Which one has the same letters as ${word}? Tap one.`, tries, `${word} = ___`),
    tell("Now you. Put your finger under each letter."),
  ],
  another: [
    tryOut(`Another way: look only at the first letter, ${word[0]}.`, first),
    tell(left, word.split("").join(" ")),
    tell("Now you. First letter, then the last, then the middle."),
  ],
});
const same: WordLesson[] = [
  sameLetters(
    "then",
    [
      card("them", false, "t, h, e, m. The last letter is not the same."),
      card("when", false, "w, h, e, n. The first letter is not the same."),
      card("then", true, "t, h, e, n. Every letter is the same. Yes!"),
    ],
    [
      card("them", true, "It starts with t. Keep it."),
      card("when", false, "It starts with w. Away with it."),
      card("then", true, "It starts with t. Keep it."),
    ],
    "Two are left: them and then. Look at the last letter: n.",
  ),
  sameLetters(
    "bag",
    [
      card("big", false, "b, i, g. The middle letter is not the same."),
      card("bag", true, "b, a, g. Every letter is the same. Yes!"),
      card("dag", false, "d, a, g. A d looks like b, but its tummy is on the left."),
    ],
    [
      card("big", true, "It starts with b. Keep it."),
      card("dag", false, "That is a d, not a b. Away with it."),
      card("bag", true, "It starts with b. Keep it."),
    ],
    "Two are left: big and bag. Look at the middle letter: a.",
  ),
];

const soundFirst = (e: {
  sound: string;
  how: string;
  tries: Card[];
  friend: string;
  again: Card[];
  when: WordLesson["when"];
}): WordLesson => ({
  kind: "sound-first",
  band: "1-3",
  prompt: `Which one starts with ${e.sound}?`,
  about: e.sound,
  when: e.when,
  steps: [
    tell(e.how, `[${e.sound}]`),
    tryOut("Say each name slowly. Stop at the start. Tap one.", e.tries),
    tell("Now you. Say only the start of each word."),
  ],
  another: [
    tryOut(`Another way: say ${e.friend}. Which one starts like it?`, e.again),
    tell("Now you. Think of a word you know with your sound."),
  ],
});
const first: WordLesson[] = [
  soundFirst({
    sound: "m",
    how: "Say the sound first: mmm. Your lips are closed.",
    tries: [
      p("sun", false, "Sss-un. My lips are open. That is s."),
      p("moon", true, "Mmm-oon. My lips close first. Yes, that is m!"),
      p("dog", false, "D-og. My tongue taps. That is d."),
    ],
    friend: "milk",
    again: [
      p("dog", false, "Milk, dog. They do not start the same."),
      p("moon", true, "Milk, moon. Mmm and mmm. Yes, the same start!"),
      p("sun", false, "Milk, sun. They do not start the same."),
    ],
    when: (q) => letters(q).length === 1,
  }),
  soundFirst({
    sound: "f",
    how: "Say the sound first: fff. Your teeth touch your lip.",
    tries: [
      p("fish", true, "Fff-ish. My teeth touch my lip. Yes, that is f!"),
      p("bus", false, "B-us. My lips pop. That is b."),
      p("cat", false, "C-at. It starts at the back of my mouth."),
    ],
    friend: "five",
    again: [
      p("cat", false, "Five, cat. They do not start the same."),
      p("bus", false, "Five, bus. They do not start the same."),
      p("fish", true, "Five, fish. Fff and fff. Yes, the same start!"),
    ],
    when: (q) => letters(q).length === 1,
  }),
  soundFirst({
    sound: "sh",
    how: "S and h work together. They make one sound: shhh.",
    tries: [
      p("sun", false, "Sss-un. That is only s. I do not hear shhh."),
      p("sheep", true, "Shhh-eep. Yes! I hear shhh at the start."),
      p("hat", false, "H-at. That is only h. I do not hear shhh."),
    ],
    friend: "shop",
    again: [
      p("sheep", true, "Shop, sheep. Shhh and shhh. Yes, the same start!"),
      p("hat", false, "Shop, hat. They do not start the same."),
      p("sun", false, "Shop, sun. Listen well: shhh is not sss."),
    ],
    when: (q) => ONE_SOUND.includes(letters(q)),
  }),
  soundFirst({
    sound: "ch",
    how: "C and h work together. They make one sound: ch, like a train.",
    tries: [
      p("chair", true, "Ch-air. Yes! I hear ch at the start."),
      p("cat", false, "C-at. That is only c. I do not hear ch."),
      p("horse", false, "H-orse. That is only h. I do not hear ch."),
    ],
    friend: "chin",
    again: [
      p("horse", false, "Chin, horse. They do not start the same."),
      p("chair", true, "Chin, chair. Ch and ch. Yes, the same start!"),
      p("cat", false, "Chin, cat. They do not start the same."),
    ],
    when: (q) => ONE_SOUND.includes(letters(q)),
  }),
  soundFirst({
    sound: "st",
    how: "Say both sounds, one after the other: s, t.",
    tries: [
      p("sun", false, "S-un. After s I hear u. There is no t."),
      p("tent", false, "T-ent. It has a t, but no s before it."),
      p("star", true, "S-t-ar. First s, then t. Yes!"),
    ],
    friend: "stop",
    again: [
      p("star", true, "Stop, star. St and st. Yes, the same start!"),
      p("tent", false, "Stop, tent. Tent has no s at the start."),
      p("sun", false, "Stop, sun. Sun has no t after the s."),
    ],
    when: (q) => letters(q).length === 2 && !ONE_SOUND.includes(letters(q)),
  }),
  soundFirst({
    sound: "br",
    how: "Say both sounds, one after the other: b, r.",
    tries: [
      p("bread", true, "B-r-ead. First b, then r. Yes!"),
      p("ball", false, "B-all. After b I hear a. There is no r."),
      p("rain", false, "R-ain. It has an r, but no b before it."),
    ],
    friend: "brown",
    again: [
      p("ball", false, "Brown, ball. Ball has no r after the b."),
      p("bread", true, "Brown, bread. Br and br. Yes, the same start!"),
      p("rain", false, "Brown, rain. Rain has no b at the start."),
    ],
    when: (q) => letters(q).length === 2 && !ONE_SOUND.includes(letters(q)),
  }),
];

const soundLast = (
  sound: string,
  how: string,
  tries: Card[],
  when: WordLesson["when"],
): WordLesson => ({
  kind: "sound-last",
  band: "1-3",
  prompt: `Which one ends with ${sound}?`,
  about: sound,
  when,
  steps: [
    tell(how, `[${sound}]`),
    tryOut("Say each word slowly. Hold the end. Tap one.", tries),
    tell("Now you. Say the word and hold the last sound."),
  ],
});
/** Not x: it is said as two sounds, k and s, so the last thing heard is s. */
const oneSound = (q: Parameters<typeof letters>[0]) =>
  letters(q).length === 1 && letters(q) !== "x";
const last: WordLesson[] = [
  soundLast(
    "t",
    "The end is the last thing you hear: t.",
    [
      p("dog", false, "Do-g. The last thing I hear is g."),
      p("cat", true, "Ca-t. My mouth stops on t. Yes!"),
      p("train", false, "Trai-n. It starts with t. But the end is n."),
    ],
    oneSound,
  ),
  soundLast(
    "n",
    "The end is the last thing you hear: nnn.",
    [
      p("nose", false, "Nose. It starts with n. But I hear z at the end."),
      p("bus", false, "Bu-s. The last thing I hear is s."),
      p("lion", true, "Lio-n. My mouth stops on n. Yes!"),
    ],
    oneSound,
  ),
  soundLast(
    "sh",
    "S and h make one sound together: shhh. Listen for it at the end.",
    [
      p("bus", false, "Bu-s. That is only sss. I do not hear shhh."),
      p("fish", true, "Fi-sh. I hear shhh at the end. Yes!"),
      p("ship", false, "Shi-p. It starts with sh. But the end is p."),
    ],
    (q) => ONE_SOUND.includes(letters(q)),
  ),
  soundLast(
    "nd",
    "Two sounds, one after the other: n, d. Listen for both at the end.",
    [
      p("bed", false, "Be-d. I hear d, but no n before it."),
      p("hand", true, "Ha-n-d. First n, then d. Yes!"),
      p("sun", false, "Su-n. I hear n, but no d after it."),
    ],
    (q) => /^[^aeiouy]{2}$/.test(letters(q)) && !ONE_SOUND.includes(letters(q)),
  ),
];

const rhymes = (e: {
  word: string;
  end: string;
  start: string;
  tries: Card[];
  made: string[];
  here: Card[];
}): WordLesson => ({
  kind: "rhyme",
  band: "1-3",
  prompt: `Which word rhymes with ${e.word}?`,
  about: e.word,
  steps: [
    tell(
      `Rhyming words sound the same at the end. Take the start off ${e.word}.`,
      `${e.start} [${e.end}]`,
    ),
    tryOut("Say each word. Does it end the same way? Tap one.", e.tries),
    tell("Now you. Take the start off your word. Say what is left."),
  ],
  another: [
    tell(
      `Another way: keep ${e.end}. Put new sounds in front.`,
      ...e.made.map((w) => `${w.slice(0, w.length - e.end.length)}[${e.end}]`),
    ),
    tryOut("Which word did we make?", e.here),
    tell("Now you. Make your own rhymes first. Then look."),
  ],
});
const rhyme: WordLesson[] = [
  rhymes({
    word: "pen",
    start: "p",
    end: "en",
    tries: [
      card("pan", false, "Pen, pan. They start the same. The ends are not the same."),
      card("hen", true, "Pen, hen. En and en. Yes, they rhyme!"),
      card("bed", false, "Pen, bed. The middle is the same. The end is not."),
    ],
    made: ["men", "hen", "den"],
    here: [
      card("bed", false, "Bed does not end in en."),
      card("pan", false, "Pan does not end in en."),
      card("hen", true, "Yes, we made hen. It rhymes with pen."),
    ],
  }),
  rhymes({
    word: "cook",
    start: "c",
    end: "ook",
    tries: [
      card("look", true, "Cook, look. Ook and ook. Yes, they rhyme!"),
      card("cool", false, "Cook, cool. They start the same. The ends are not the same."),
      card("duck", false, "Cook, duck. Both end with a k sound. But uck is not ook."),
    ],
    made: ["book", "look", "hook"],
    here: [
      card("duck", false, "Duck does not end in ook."),
      card("look", true, "Yes, we made look. It rhymes with cook."),
      card("cool", false, "Cool does not end in ook."),
    ],
  }),
];

const makeWord = (e: {
  word: string;
  picture: PictureWord;
  slow: string;
  sounds: string;
  tiles: Card[];
  gap: string;
  middle: Card[];
  known: string;
  when: WordLesson["when"];
}): WordLesson => ({
  kind: "make-word",
  band: "1-3",
  prompt: `Make the word: ${e.word}.`,
  about: e.word,
  when: e.when,
  steps: [
    { ...tell(e.sounds, e.slow), emoji: emoji(e.picture) },
    inOrder("Tap the sounds in the order you hear them.", e.tiles),
    tell("Now read it back. Slide your finger under it.", e.slow),
    tell("Now you. Say your word slowly. What do you hear first?"),
  ],
  another: [
    { ...tell(e.known, e.gap), emoji: emoji(e.picture) },
    tryOut("Try each one in the gap. Read what you made.", e.middle, e.gap),
    tell("Now you. Which sounds are you sure of? Start there."),
  ],
});
const make: WordLesson[] = [
  makeWord({
    word: "pig",
    picture: "pig",
    slow: "p - i - g",
    sounds: "Say it slowly: p, i, g. I hear three sounds.",
    tiles: [
      card("p", true, "P comes first. My lips pop."),
      card("i", true, "Then i, in the middle.", "I hear i in the middle. What is before it?"),
      card("g", true, "Then g, at the end. Pig!", "G is the very last sound."),
      card("a", false, "A is in cat. I do not hear a in pig."),
    ],
    known: "Another way: start with the sounds you know. I know p and g.",
    gap: "p ___ g",
    middle: [
      card("a", false, "P-a-g. Pag is not the animal."),
      card("o", false, "P-o-g. Pog is not the animal."),
      card("i", true, "P-i-g. Pig! That is the animal."),
    ],
    when: (q) => q.options.every((o) => o.length === 1),
  }),
  makeWord({
    word: "duck",
    picture: "duck",
    slow: "d - u - ck",
    sounds: "Say it slowly: d, u, ck. I hear three sounds.",
    tiles: [
      card("d", true, "D comes first."),
      card("u", true, "Then u, in the middle.", "I hear u in the middle. What is before it?"),
      card("ck", true, "Then ck. Two letters, one sound. Duck!", "Ck is the very last sound."),
      card("o", false, "O is in dog. I do not hear o in duck."),
    ],
    known: "Another way: start with the sounds you know. I know d and ck.",
    gap: "d ___ ck",
    middle: [
      card("o", false, "D-o-ck. That is a dock, for ships."),
      card("u", true, "D-u-ck. Duck! That is the bird."),
      card("e", false, "D-e-ck. That is a deck, on a ship."),
    ],
    when: (q) => q.options.some((o) => o.length > 1),
  }),
];

const sentence: WordLesson[] = [
  {
    kind: "sentence-order",
    band: "1-3",
    prompt: "Put the words in order.",
    steps: [
      tell(
        "Look for two clues: a capital letter and a full stop.",
        "[T]he  /  dog  /  sleeps  /  outside[.]",
      ),
      inOrder("Tap the words in order. Which one can start?", [
        card("The", true, "The has a capital letter. It starts the sentence."),
        card(
          "dog",
          true,
          "The dog. Now I know who.",
          "Dog has no capital letter. It cannot start.",
        ),
        card(
          "sleeps",
          true,
          "The dog sleeps. Now I know what it does.",
          "First I want to know who sleeps.",
        ),
        card(
          "outside.",
          true,
          "Outside has the full stop. It is the end.",
          "I see a full stop. This word comes last.",
        ),
      ]),
      tell("Read it from the start. Does it sound right?", "The dog sleeps outside."),
      tell("Now you. Find the capital letter and the full stop first."),
    ],
    another: [
      tryOut("Another way: ask who. Who is it about?", [
        card("dog", true, "Yes. The dog. I put 'The' before 'dog'."),
        card("sleeps", false, "Sleeps is what he does. I ask who."),
        card("outside.", false, "Outside is where. I ask who."),
      ]),
      tryOut("What does the dog do?", [
        card("outside.", false, "Outside is where. I ask what he does."),
        card("sleeps", true, "Yes. The dog sleeps. Then I say where: outside."),
      ]),
      tell("Now you. Who is it about? What do they do?"),
    ],
  },
];

const claps: WordLesson[] = [
  {
    kind: "syllables",
    band: "1-3",
    prompt: "How many claps: banana?",
    about: "banana",
    steps: [
      { ...tell("Say it slowly. Clap for each part.", "ba · na · na"), emoji: "🍌" },
      tryOut("How many claps did you hear?", [
        card("2", false, "Ba-na. I stopped too soon. There is one more na."),
        card("3", true, "Ba, na, na. Yes, three claps."),
        card("4", false, "Clap again: ba, na, na. Then the word is done."),
      ]),
      tell("Now you. Say your word slowly and clap."),
    ],
    another: [
      tell("Another way: put your hand under your chin. Say it slowly.", "ba · na · na"),
      tell("Your chin goes down once for each part. Count that."),
      tell("Now you. Try it with your word."),
    ],
  },
  {
    kind: "syllables",
    band: "1-3",
    prompt: "How many claps: monkey?",
    about: "monkey",
    steps: [
      { ...tell("Say it slowly. Clap for each part.", "mon · key"), emoji: "🐒" },
      tryOut("How many claps did you hear?", [
        card("1", false, "Mon. The word is not done. Key must still come."),
        card("2", true, "Mon, key. Yes, two claps."),
        card("3", false, "Clap again: mon, key. Then the word is done."),
      ]),
      tell("Now you. Say your word slowly and clap."),
    ],
    another: [
      tell("Another way: put your hand under your chin. Say it slowly.", "mon · key"),
      tell("Your chin goes down once for each part. Count that."),
      tell("Now you. Try it with your word."),
    ],
  },
];

const opposites = (e: {
  word: string;
  frame: string;
  tries: Card[];
  line: string[];
  ends: Card[];
}): WordLesson => ({
  kind: "opposite",
  band: "1-3",
  prompt: `What is the opposite of ${e.word}?`,
  about: e.word,
  steps: [
    tell(`Opposite means: the other way round. Say: not ${e.word}, but ...`, e.frame),
    tryOut("Try each word in the gap.", e.tries, e.frame),
    tell("Now you. Say it with not: not this, but ..."),
  ],
  another: [
    tell("Another way: draw a line. Your word is at one end.", ...e.line),
    tryOut("What is right at the other end?", e.ends),
    tell("Now you. Put your word at one end of a line."),
  ],
});
const opposite: WordLesson[] = [
  opposites({
    word: "wet",
    frame: "My shoes are not wet. They are ___.",
    tries: [
      card("rain", false, "Rain makes shoes wet. It is not the other way round."),
      card("dry", true, "Not wet, but dry. Yes! That is the other way round."),
      card("new", false, "New shoes can still be wet."),
    ],
    line: ["[wet] ———————— ?"],
    ends: [
      card("new", false, "New is on another line: new and old."),
      card("dry", true, "Yes. Wet, a little wet, dry."),
    ],
  }),
  opposites({
    word: "loud",
    frame: "The baby sleeps. Do not be loud. Be ___.",
    tries: [
      card("soft", true, "Not loud, but soft. Yes! That is the other way round."),
      card("music", false, "Music can be loud. It is not the other way round."),
      card("fast", false, "Fast is about speed. Loud is about sound."),
    ],
    line: ["[loud] ———————— ?"],
    ends: [
      card("soft", true, "Yes. Loud, not so loud, soft."),
      card("fast", false, "Fast is on another line: fast and slow."),
    ],
  }),
];

/** One small text, one question: find the place, then a second way in through the key words. */
const readFind = (e: {
  band: "1-3" | "4-7";
  prompt: string;
  first: WordStep;
  look: Card[];
  check: WordStep;
  keys: string;
  again: Card[];
}): WordLesson => ({
  kind: "read-find",
  band: e.band,
  prompt: e.prompt,
  steps: [
    e.first,
    inTheText(
      e.band === "1-3" ? "Tap the sentence that tells it." : "Tap the sentence with the answer.",
      e.look,
    ),
    e.check,
    e.band === "1-3"
      ? tell("Now your story. Does the question ask who, where, when or what?")
      : tell("Now you. What does your question ask for: a person, a place, a time?"),
  ],
  another: [
    tell("Another way: find words from the question in the text.", e.keys),
    inTheText("Where do you see those words, or words like them?", e.again),
    tell("Now you. Choose two words from your question. Hunt for them."),
  ],
});
const find: WordLesson[] = [
  readFind({
    band: "1-3",
    prompt: "Where does Zanele fly her kite?",
    first: tell("The question says where. So I look for a place.", "[Where] does she fly it?"),
    look: [
      card("Zanele has a red kite.", false, "This tells what she has. I see no place."),
      card("She flies it by the bridge.", true, "By the bridge. That is a place. Here it is!"),
      card("Her dog runs after it.", false, "This is about the dog. I see no place."),
    ],
    check: tell("Check: where does she fly it? By the bridge. It fits.", "by the [bridge]"),
    keys: "Where does she [fly] her [kite]?",
    again: [
      card("Zanele has a red kite.", false, "'Kite' is here, but 'fly' is not. Read on."),
      card("She flies it by the bridge.", true, "Flies is like fly. The answer is close by."),
      card("Her dog runs after it.", false, "No fly and no kite here."),
    ],
  }),
  readFind({
    band: "1-3",
    prompt: "Who helps Dad?",
    first: tell("The question says who. So I look for a name.", "[Who] helps Dad?"),
    look: [
      card("Dad bakes bread on Saturday.", false, "Dad is a name. But who helps him?"),
      card("The bread smells good.", false, "This is about the bread. No name."),
      card("Musa helps him.", true, "Musa is a name, and he helps. Here it is!"),
    ],
    check: tell("Check: who helps Dad? Musa. It fits.", "[Musa] helps him."),
    keys: "Who [helps] [Dad]?",
    again: [
      card("Dad bakes bread on Saturday.", false, "'Dad' is here, but 'helps' is not. Read on."),
      card("The bread smells good.", false, "No Dad and no helps here."),
      card("Musa helps him.", true, "Helps is here. The answer is close by."),
    ],
  }),
  readFind({
    band: "4-7",
    prompt: "When may learners borrow two books?",
    first: tell(
      "Two things matter: what it asks, and what it is about.",
      "[When] may learners [borrow two books]?",
    ),
    look: [
      card(
        "The library opens at seven every morning.",
        false,
        "Seven is a time. But it tells when the library opens, not when we borrow.",
      ),
      card("Mrs Naidoo switches on the lights.", false, "This tells who. I look for a time."),
      card(
        "On Fridays, learners may take two books home.",
        true,
        "On Fridays is a time. Take home means the same as borrow. Here it is.",
      ),
    ],
    check: tell(
      "The first time you see is not always the answer. Check what it is about.",
      "seven: the doors open",
      "[Fridays: two books]",
    ),
    keys: "When may learners [borrow] [two books]?",
    again: [
      card(
        "The library opens at seven every morning.",
        false,
        "Library goes with books, but nobody borrows here.",
      ),
      card("Mrs Naidoo switches on the lights.", false, "None of the words are here."),
      card(
        "On Fridays, learners may take two books home.",
        true,
        "Learners and two books are here. A text often says it in other words.",
      ),
    ],
  }),
  readFind({
    band: "4-7",
    prompt: "What do Thabo and his aunt use to water the spinach?",
    first: tell(
      "Two things matter: what it asks, and what it is about.",
      "[What] do they use to [water the spinach]?",
    ),
    look: [
      card(
        "Thabo and his aunt plant spinach in old tyres.",
        false,
        "This tells what they plant in. I look for the water.",
      ),
      card(
        "They give it rainwater from a tank.",
        true,
        "It is the spinach, and rainwater goes on it. Here it is.",
      ),
      card(
        "The nurses at the clinic buy it on Mondays.",
        false,
        "This tells who buys it. I look for the water.",
      ),
    ],
    check: tell(
      "It, he or they stand for a name. Ask who or what each one is.",
      "They give [it] rainwater: it = the spinach",
    ),
    keys: "What do they use to [water] the [spinach]?",
    again: [
      card(
        "Thabo and his aunt plant spinach in old tyres.",
        false,
        "Spinach is here, but nobody waters it yet. Read on.",
      ),
      card(
        "They give it rainwater from a tank.",
        true,
        "Water is inside rainwater. Read this sentence slowly.",
      ),
      card("The nurses at the clinic buy it on Mondays.", false, "No water here."),
    ],
  }),
];

const readWhy: WordLesson[] = [
  {
    kind: "read-why",
    band: "1-3",
    prompt: "How does Sam feel?",
    when: asksFeeling,
    steps: [
      inTheText("This story does not say it. It gives clues. Tap a clue.", [
        card("It is dark.", true, "A clue. The dark can be a little scary."),
        card("Sam hears a loud bang.", true, "A clue. A loud bang can give you a fright."),
        card("He runs to Mom and holds her hand.", true, "A clue. He wants to feel safe."),
      ]),
      tryOut("Which answer fits all the clues?", [
        card("happy", false, "Dark, a bang, and he runs. That is not a happy boy."),
        card("hungry", false, "I see no food in the story. No clue for that."),
        card("scared", true, "Dark, a bang, and he holds Mom. Yes, all the clues fit."),
      ]),
      tell("Now you. First look: does the text say it? If not, find the clues."),
    ],
    another: [
      tell("Another way: be Sam. It is dark. Bang! What do you do?"),
      tryOut("I would run to someone. How do I feel then?", [
        card("scared", true, "Yes. And Sam does the same as me."),
        card("happy", false, "When I am happy, I do not run away."),
      ]),
      tell("Now you. Be the child in your story. How does it feel?"),
    ],
  },
  {
    kind: "read-why",
    band: "1-3",
    prompt: "Why does Lerato leave her shoes outside?",
    when: (q) => !asksFeeling(q),
    steps: [
      inTheText("This story does not say why. It gives clues. Tap a clue.", [
        card("Lerato walks home in the rain.", true, "A clue. Rain makes the ground wet."),
        card("Her shoes are full of mud.", true, "A clue. Mud makes a floor dirty."),
        card("She leaves them outside.", false, "This is what she does. I want to know why."),
      ]),
      tryOut("Which answer fits the clues?", [
        card("The shoes are too small.", false, "I see no clue about small shoes."),
        card(
          "She wants a clean floor.",
          true,
          "Mud on the shoes, so outside they go. Yes, it fits.",
        ),
        card("She has no other shoes.", false, "The story does not say that. No clue."),
      ]),
      tell("Now you. First look: does the text say it? If not, find the clues."),
    ],
    another: [
      tell("Another way: be Lerato. Your shoes are full of mud. You walk inside."),
      tryOut("What happens to the floor?", [
        card("It gets dirty.", true, "Yes. That is why she leaves them outside."),
        card("It stays the same.", false, "Mud falls off shoes. Look at the floor again."),
      ]),
      tell("Now you. Be the person in your story. Why would you do it?"),
    ],
  },
  {
    kind: "read-why",
    band: "4-7",
    prompt: "Why did Zodwa pull the sheets off the washing line?",
    when: (q) => !asksFeeling(q),
    steps: [
      tell(
        "This text does not say it straight out. The writer leaves clues.",
        "clue + what I know = answer",
      ),
      inTheText("Tap a sentence that is a clue.", [
        card("Zodwa looked at the sky again.", true, "A clue: she is thinking of the weather."),
        card(
          "Dark clouds hung over the hills.",
          true,
          "A clue. I know what dark clouds can bring.",
        ),
        card(
          "She pulled the sheets off the line.",
          false,
          "This is what she did. The question asks why she did it.",
        ),
      ]),
      tryOut("Which answer do the clues support?", [
        card("The sheets were still dirty.", false, "It could happen, but no words here say so."),
        card(
          "She thought it would rain.",
          true,
          "Sky and dark clouds both point to it. The clues support it.",
        ),
        card("She was tired of the wind.", false, "The text has no wind in it."),
      ]),
      tell("Now you. First look: does the text say it? If not, find the clues."),
    ],
    another: [
      tryOut(
        "Another way: make one sentence with because.",
        [
          card(
            "they were dirty",
            false,
            "Then the dark clouds have nothing to do with it. Why are they in the text?",
          ),
          card("she saw rain coming", true, "Now every sentence in the text helps to explain it."),
        ],
        "She pulled off the sheets because ___.",
      ),
      tell("A good answer uses the clues. A weak answer leaves them out."),
      tell("Now you. Say your question as one sentence with because."),
    ],
  },
  {
    kind: "read-why",
    band: "4-7",
    prompt: "How did Mandla feel after he read the message?",
    when: asksFeeling,
    steps: [
      tell(
        "This writer does not name the feeling. You see it in what he does.",
        "what he does + what I know = answer",
      ),
      inTheText("Tap a sentence that is a clue.", [
        card("Mandla read the message twice.", true, "A clue: the message matters to him."),
        card(
          "He stood at the window and said nothing.",
          true,
          "A clue. People often go quiet when something is wrong.",
        ),
        card("His supper got cold.", true, "A clue: he did not feel like eating."),
      ]),
      tryOut("Which answer do the clues support?", [
        card("proud", false, "Proud people want to tell others. Mandla says nothing."),
        card("upset", true, "Quiet, and no supper. All the clues support it."),
        card("sleepy", false, "He stands at the window. No words say that he is tired."),
      ]),
      tell("Now you. First look: does the text say it? If not, find the clues."),
    ],
    another: [
      tell("Another way: test one answer. If he were proud, what would he do?"),
      tryOut("What would the text say then?", [
        card(
          "He ran to tell his mother.",
          true,
          "Yes. But the text says the opposite. So it is not proud.",
        ),
        card("He said nothing.", false, "That is what a quiet, sad person does."),
      ]),
      tell("Now you. Take one answer. What would you then see in the text?"),
    ],
  },
];

const readTrue: WordLesson[] = [
  {
    kind: "read-true",
    band: "1-3",
    prompt: "True or false? The hens sleep in a tree.",
    steps: [
      inTheText("First find the sentence about the same thing.", [
        card("Tumi has two hens.", false, "This tells how many. Where do they sleep?"),
        card("The hens sleep in a box.", true, "Yes. This is about where they sleep."),
        card("They lay eggs every day.", false, "This is about eggs. Where do they sleep?"),
      ]),
      tell("Now put them under each other. Look at each word.", "in a [box]", "in a [tree]"),
      tell("Box and tree are not the same. So it is false."),
      tell("Now you. Find the sentence. Then look at each word."),
    ],
  },
  {
    kind: "read-true",
    band: "1-3",
    prompt: "True or false? Tumi has hens.",
    steps: [
      inTheText("First find the sentence about the same thing.", [
        card("They lay eggs every day.", false, "This is about eggs. Who has the hens?"),
        card("Tumi has two hens.", true, "Yes. This is about Tumi and her hens."),
        card("The hens sleep in a box.", false, "This is about sleep. Who has the hens?"),
      ]),
      tell(
        "Now put them under each other. Do they agree?",
        "Tumi has two [hens].",
        "Tumi has [hens].",
      ),
      tell("Two hens are hens. They agree. So it is true."),
      tell("Now you. Find the sentence. Do they agree?"),
    ],
  },
  {
    kind: "read-true",
    band: "4-7",
    prompt: "True or false? The Sunday bus leaves at six.",
    steps: [
      tell("Find the words that matter.", "The [Sunday] bus leaves [at six]."),
      inTheText("Which sentence shows if it is true?", [
        card(
          "On weekdays the bus leaves at six.",
          false,
          "Six is here. But this is about weekdays, not Sunday. Read on.",
        ),
        card(
          "On Sundays it leaves an hour later.",
          true,
          "This is about Sunday. An hour later than six is seven.",
        ),
        card("Small children travel free.", false, "This is about the price, not the time."),
      ]),
      tell("Compare them.", "the sentence: Sunday, [six]", "the text: Sunday, [seven]"),
      tell(
        "They do not say the same, so it is false. One matching word is not enough.",
        "six ≠ seven",
      ),
      tell("Now you. Mark the words that matter. Then find the proof."),
    ],
  },
  {
    kind: "read-true",
    band: "4-7",
    prompt: "True or false? Visitors may not feed the ducks.",
    steps: [
      tell("Find the words that matter.", "Visitors [may not] [feed] the ducks."),
      inTheText("Which sentence shows if it is true?", [
        card("The dam has ducks and geese.", false, "Ducks are here, but nothing about food."),
        card(
          "Please keep your bread for yourself.",
          true,
          "Yes. It says in other words: do not give the birds your food.",
        ),
        card("The gate closes at five.", false, "This is about time, not about food."),
      ]),
      tell(
        "Compare them. The words are different, but the meaning is the same.",
        "may not feed = keep your bread",
      ),
      tell("So it is true. Look for the same meaning, not only the same words."),
      tell("Now you. Mark the words that matter. Then find the proof."),
    ],
  },
];

/**
 * True or false, only where the sentence itself shows how to test it: two facts in one sentence, or
 * all / only / never. Half of these examples are true: "find what is wrong" is not the lesson.
 */
const parts = (e: {
  band: "1-3" | "4-7";
  prompt: string;
  cut: string;
  tries: Card[];
  so: string;
  sum: string;
}): WordLesson => ({
  kind: "true-parts",
  band: e.band,
  prompt: `True or false? ${e.prompt}`,
  steps: [
    tell("This sentence has two facts. Cut it in two.", e.cut),
    tryOut(
      "Test each part alone. Tap a part.",
      e.tries.map((c) => ({ ...c, mark: c.fits ? "yes" : "no" })),
    ),
    tell(e.so, e.sum),
    tell("Now you. Cut your sentence in two. Test each part."),
  ],
});
/** In a false sentence the card to find breaks it; in a true one, the others do not count. */
const signOf = (c: Card, holds: boolean): Pick<Card, "mark"> =>
  holds ? (c.fits ? { mark: "yes" } : {}) : { mark: c.fits ? "no" : "yes" };
const all = (e: {
  band: "1-3" | "4-7";
  prompt: string;
  /** Is the sentence true? */
  holds: boolean;
  word: string;
  ask: string;
  tries: Card[];
  so: string;
}): WordLesson => ({
  kind: "true-all",
  band: e.band,
  prompt: `True or false? ${e.prompt}`,
  steps: [
    tell(`The word '${e.word}' means every one. One that does not fit makes it false.`, e.ask),
    tryOut(
      "Test some examples. Tap each one.",
      e.tries.map((c) => ({ ...c, ...signOf(c, e.holds) })),
    ),
    tell(e.so),
    tell("Now you. Look for one that does not fit. None? Then it can be true."),
  ],
});
const truth: WordLesson[] = [
  parts({
    band: "1-3",
    prompt: "A cow gives milk, and it lays eggs.",
    cut: "A cow gives milk / it lays eggs",
    tries: [
      card("A cow gives milk", true, "True. But test the other part too."),
      card("it lays eggs", false, "Hens lay eggs. A cow does not. This part is false."),
    ],
    so: "One part is false. So the whole sentence is false.",
    sum: "true + [false] = false",
  }),
  parts({
    band: "1-3",
    prompt: "A frog can jump, and it can swim.",
    cut: "A frog can jump / it can swim",
    tries: [
      card("A frog can jump", true, "True. But test the other part too."),
      card("it can swim", true, "True. A frog swims in a pond."),
    ],
    so: "Both parts are true. So the whole sentence is true.",
    sum: "true + true = [true]",
  }),
  parts({
    band: "4-7",
    prompt: "Penguins are birds, and they can fly.",
    cut: "Penguins are birds / they can fly",
    tries: [
      card("Penguins are birds", true, "They have feathers and lay eggs. True. Go on."),
      card("they can fly", false, "They swim with their wings. They cannot fly. False."),
    ],
    so: "Every part must be true. One false part makes the whole sentence false.",
    sum: "true + [false] = false",
  }),
  parts({
    band: "4-7",
    prompt: "Whales live in the sea, but they breathe air.",
    cut: "Whales live in the sea / they breathe air",
    tries: [
      card("Whales live in the sea", true, "True. But that is only one part. Go on."),
      card("they breathe air", true, "They come up to breathe. It sounds strange, but it is true."),
    ],
    so: "Both parts are true, so the sentence is true. Strange is not the same as false.",
    sum: "true + true = [true]",
  }),
  all({
    band: "1-3",
    prompt: "All fruit is red.",
    holds: false,
    word: "all",
    ask: "[All] fruit is red.",
    tries: [
      p("cherries", false, "Cherries are red. That fits. Look at more fruit."),
      p("banana", true, "A banana is fruit, and it is yellow. It does not fit!"),
      p("tomato", false, "A tomato is red. That fits. Look at more."),
    ],
    so: "One yellow banana is enough. The sentence is false.",
  }),
  all({
    band: "1-3",
    prompt: "All birds have feathers.",
    holds: true,
    word: "all",
    ask: "[All] birds have feathers.",
    tries: [
      card("a hen", true, "A hen is a bird. It has feathers. It fits."),
      card("an owl", true, "An owl is a bird. It has feathers. It fits."),
      card("a dog", false, "No feathers. But a dog is not a bird. It does not count."),
    ],
    so: "Every bird fits. I find none that does not. The sentence is true.",
  }),
  all({
    band: "4-7",
    prompt: "All birds can fly.",
    holds: false,
    word: "all",
    ask: "[All] birds can fly.",
    tries: [
      card("an eagle", false, "An eagle flies. It fits, so it does not help me yet."),
      card("an ostrich", true, "An ostrich is a bird and cannot fly. It does not fit!"),
      card("a dove", false, "A dove flies. It fits, so it does not help me yet."),
    ],
    so: "One bird that does not fit is enough. The sentence is false.",
  }),
  all({
    band: "4-7",
    prompt: "All insects have six legs.",
    holds: true,
    word: "all",
    ask: "[All] insects have six legs.",
    tries: [
      card("an ant", true, "An ant is an insect. It has six legs. It fits."),
      card("a bee", true, "A bee is an insect. It has six legs. It fits."),
      card("a spider", false, "Eight legs! But a spider is not an insect. It does not count."),
    ],
    so: "Every insect fits. So it is true. The word 'all' does not mean false.",
  }),
];

/** Cards about a text: the order is in the text, not in the child's head. */
const stories: WordLesson[] = [
  {
    kind: "order-story",
    band: "1-3",
    prompt: "Put the story in order.",
    steps: [
      tell(
        "The order is in the story. So go back to the story.",
        ...sentences("Palesa drops her lunch. A boy sees it. He gives her half of his bread."),
      ),
      atText(
        "Palesa drops her lunch. A boy sees it. He gives her half of his bread.",
        "Which card comes first?",
        [
          card("Palesa has no lunch.", true, "Yes. The story starts with her lunch."),
          card(
            "A boy sees her.",
            true,
            "Yes. This is in the middle.",
            "Look back. What happens before he sees her?",
          ),
          card(
            "They share the bread.",
            true,
            "Yes. This is the end.",
            "Look back. This is at the end of the story.",
          ),
        ],
      ),
      tell("Now you. Read your story again. Put your finger on each card's part."),
    ],
  },
  {
    kind: "order-story",
    band: "4-7",
    prompt: "Put the events in order.",
    steps: [
      tell(
        "The order is in the text. Go back and find each card there.",
        ...sentences(
          "Sam locked the gate. [Before that] he had fed the dog. [Then] he ran for the bus.",
        ),
      ),
      atText(
        "Sam locked the gate. [Before that] he had fed the dog. [Then] he ran for the bus.",
        "Which one happened first?",
        [
          card("Sam feeds the dog.", true, "Yes. The words 'before that' put this first."),
          card(
            "Sam locks the gate.",
            true,
            "Yes. The text tells it first, but it happened second.",
            "The text starts here. But read on: 'before that' ...",
          ),
          card(
            "Sam runs for the bus.",
            true,
            "Yes. The word 'then' shows that it came after.",
            "The word 'then' shows that this came later.",
          ),
        ],
      ),
      tell(
        "A text can tell something late that happened early. So watch the time words.",
        "[before]   [after]   [then]   [earlier]",
      ),
      tell("Now you. Find each card in your text. Then look at the time words."),
    ],
  },
  {
    kind: "order-dates",
    band: "4-7",
    prompt: "Put these from oldest to newest.",
    steps: [
      tell(
        "Look for years first. The smallest year is the longest ago.",
        "[1860]  →  1994  →  2010",
      ),
      inOrder("No years? Which one did people use first? Tap it.", [
        card("a wood fire", true, "Yes. People cooked on this first."),
        card(
          "a coal stove",
          true,
          "Yes. Now there is a stove, but it burns coal.",
          "It comes from a factory. What did people cook on before that?",
        ),
        card(
          "a microwave oven",
          true,
          "Yes. This is the newest.",
          "This one is much newer. What came long before it?",
        ),
      ]),
      tell("Look at the question again. Does it start with the oldest, or the newest?"),
      tell("Now you. Any years on the cards? Put those in order first."),
    ],
  },
];

const order: WordLesson[] = [
  {
    kind: "order-events",
    band: "1-3",
    prompt: "How do we make a jam sandwich?",
    steps: [
      inOrder("What do I need before anything else? Tap it first.", [
        card("Take two slices of bread.", true, "First the bread. Without it I can do nothing."),
        card(
          "Put jam on the bread.",
          true,
          "Then the jam. It needs bread under it.",
          "Jam on what? I need the bread first.",
        ),
        card(
          "Close the sandwich.",
          true,
          "Now I close it. The jam is inside.",
          "There is no jam inside yet.",
        ),
        card("Eat it!", true, "Last of all: eat it!", "I cannot eat it yet. It is not made."),
      ]),
      tell("Read it from the start: first, then, last. Can it happen that way?"),
      tell("Now you. What must be there before anything else?"),
    ],
    another: [
      tryOut("Another way: start at the end. What is the very last thing?", [
        card("Close the sandwich.", false, "After that I still want to eat it."),
        card("Eat it!", true, "Yes. When it is eaten, it is all over."),
        card("Put jam on the bread.", false, "After that there is still more to do."),
      ]),
      tell("Now ask: what must happen just before that?"),
      tell("Now you. Find the end. Then go back, one by one."),
    ],
  },
  {
    kind: "order-events",
    band: "4-7",
    prompt: "A water pipe breaks. Put what happens in order.",
    steps: [
      tell("Look for the start: the thing that needs nothing before it."),
      inOrder("Tap the cards in order. Ask: can this happen yet?", [
        card(
          "A pipe breaks under the road.",
          true,
          "This starts it all. Nothing had to come before.",
        ),
        card(
          "A neighbour phones the municipality.",
          true,
          "The pipe broke, so she phones.",
          "Why would she phone? Nothing has gone wrong yet.",
        ),
        card(
          "Workers dig a hole in the road.",
          true,
          "She phoned, so the workers come and dig.",
          "The workers do not know about it yet. Who tells them?",
        ),
        card(
          "They fit a new pipe and fill the hole.",
          true,
          "They dug, so now they can reach the pipe.",
          "They cannot reach the pipe yet. It is under the road.",
        ),
      ]),
      tell("Check it with so: it broke, so she phoned, so they dug, so they fixed it."),
      tell("Now you. Which card needs nothing before it?"),
    ],
    another: [
      tryOut("Another way: take only two cards. Which one must come first?", [
        card(
          "Workers dig a hole in the road.",
          true,
          "Yes. They must dig before they can reach the pipe.",
        ),
        card(
          "They fit a new pipe and fill the hole.",
          false,
          "To fill a hole, there must be a hole first.",
        ),
      ]),
      tell("Then take the next card. Does it go before, between or after?"),
      tell("Now you. Start with two cards you are sure of."),
    ],
  },
];

const why: WordLesson[] = [
  {
    kind: "why",
    band: "1-3",
    prompt: "Why do we wear a raincoat?",
    steps: [
      tryOut(
        "Say it with because. Try each one.",
        [
          card("it is yellow", false, "It can be yellow. But that is not why we wear it."),
          card("it keeps us dry", true, "Yes! That is what it does for us."),
          card("it stops the rain", false, "The rain still falls. A coat cannot stop it."),
        ],
        "We wear a raincoat because ___.",
      ),
      tell("Being true is not enough. It must tell why."),
      tell("Now you. Say it with because."),
    ],
    another: [
      { ...tell("Another way: take it away. It rains and you have no raincoat."), emoji: "🌧️" },
      tryOut("What happens then?", [
        card("I get wet.", true, "Yes. So the coat is there to stop that."),
        card("The coat is not yellow.", false, "The colour does nothing for me in the rain."),
      ]),
      tell("Now you. Take it away. What goes wrong?"),
    ],
  },
  {
    kind: "why",
    band: "4-7",
    prompt: "Why do we put a lid on a pot when we boil water?",
    steps: [
      tell(
        "Ask two questions about every answer.",
        "1. Is it [true]?",
        "2. Does it [make] this happen?",
      ),
      tryOut(
        "Say each one with because. Test it.",
        [
          card(
            "lids are made of metal",
            false,
            "It can be true. But metal alone is not why we put it on.",
          ),
          card(
            "the lid keeps the heat in",
            true,
            "It is true, and it makes the water boil sooner. Both yes.",
          ),
          card("the lid makes the heat", false, "Not true. The stove makes the heat."),
        ],
        "We use a lid because ___.",
      ),
      tell("The trap is an answer that is true but explains nothing."),
      tell("Now you. Say your answers with because. Ask both questions."),
    ],
    another: [
      tell("Another way: take it away in your mind. The pot has no lid."),
      tryOut("What changes?", [
        card(
          "Steam and heat escape.",
          true,
          "Yes, and the water takes longer. So the lid keeps the heat in.",
        ),
        card("The pot is a different colour.", false, "That changes nothing for the water."),
      ]),
      tell("Now you. Take it away. What would be different?"),
    ],
  },
];

/**
 * Grammar, Grades 4 to 7. A word has a class because of its JOB in the sentence, so each lesson asks
 * for the job first, and the second way swaps the word: another word with the same job fits there.
 */
const LINE = "The old bus stops slowly.";
const job = (e: {
  what: "noun" | "verb" | "adjective" | "adverb";
  ask: string;
  board: string;
  tries: Card[];
  swap: string;
  frame: string;
  swaps: Card[];
  yours: string;
}): WordLesson => ({
  kind: "word-class",
  band: "4-7",
  prompt: `Which word is the ${e.what}? '${LINE}'`,
  when: (q) => askedClass(q.prompt) === e.what,
  steps: [
    tell(e.ask, e.board),
    tryOut("Ask it about each word. What is its job here?", e.tries),
    tell("A word gets its name from its job in the sentence, not from how it looks.", LINE),
    tell(e.yours),
  ],
  another: [
    tryOut(e.swap, e.swaps, e.frame),
    tell(`These words do the same job there. So they are all ${e.what}s.`),
    tell("Now you. Swap your word for one you are sure of. Does the sentence still work?"),
  ],
});
const wordClass: WordLesson[] = [
  job({
    what: "noun",
    ask: "A noun names a person, place, thing or idea. Ask: does this word name something?",
    board: "Does it [name] something?",
    tries: [
      card("old", false, "'Old' tells what kind of bus. It does not name the thing."),
      card("bus", true, "The bus. It names the thing we talk about. Noun."),
      card("stops", false, "'Stops' tells what the bus does here. That is another job."),
      card("slowly", false, "'Slowly' tells how it stops. It names nothing."),
    ],
    swap: "Another way: swap it. Which word can take the place of 'bus'?",
    frame: "The old ___ stops slowly.",
    swaps: [
      card("train", true, "It fits. 'Train' names a thing too."),
      card("quickly", false, "The old quickly stops? It names nothing. It does not fit."),
      card("man", true, "It fits. 'Man' names a person."),
    ],
    yours: "Now you. Which word names a person, place, thing or idea?",
  }),
  job({
    what: "verb",
    ask: "A verb tells what someone or something does or is. Test: say it with 'yesterday'.",
    board: "yesterday it [ ... ]",
    tries: [
      card("old", false, "'Old' tells what kind of bus. Yesterday it olded? No."),
      card("bus", false, "'Bus' names the thing. It does not tell what happens."),
      card("stops", true, "Yesterday it stopped. The word changes with the time. Verb."),
      card("slowly", false, "'Slowly' tells how. It stays the same yesterday and today."),
    ],
    swap: "Another way: swap it. Which word can take the place of 'stops'?",
    frame: "The old bus ___ slowly.",
    swaps: [
      card("turns", true, "It fits. 'Turns' tells what the bus does."),
      card("yellow", false, "The old bus yellow slowly? Nothing happens. It does not fit."),
      card("moves", true, "It fits. 'Moves' tells what the bus does."),
    ],
    yours: "Now you. Say it for yesterday, then for tomorrow. Which word changes?",
  }),
  job({
    what: "adjective",
    ask: "An adjective tells more about a noun. Find the noun, then ask: what kind?",
    board: "what kind of [bus]?",
    tries: [
      card("slowly", false, "'Slowly' tells how it stops. It is about the verb, not the bus."),
      card("old", true, "What kind of bus? An old bus. It is about the noun. Adjective."),
      card("bus", false, "'Bus' is the noun. We want the word that tells about it."),
      card("stops", false, "'Stops' tells what the bus does. It is not what kind."),
    ],
    swap: "Another way: swap it. Which word can take the place of 'old'?",
    frame: "The ___ bus stops slowly.",
    swaps: [
      card("red", true, "It fits. 'Red' also tells what kind of bus."),
      card("sings", false, "The sings bus? That is an action. It does not fit."),
      card("full", true, "It fits. 'Full' also tells about the bus."),
    ],
    yours: "Now you. Find the noun first. Which word tells what kind?",
  }),
  job({
    what: "adverb",
    ask: "Most adverbs tell about the verb. Find the verb, then ask: how, when or where?",
    board: "stops: [how?]  [when?]  [where?]",
    tries: [
      card("old", false, "'Old' tells about the bus. The bus is a noun, not a verb."),
      card("stops", false, "'Stops' is the verb. We want the word that tells about it."),
      card("slowly", true, "How does it stop? Slowly. It is about the verb. Adverb."),
      card("bus", false, "'Bus' names the thing. It does not tell how, when or where."),
    ],
    swap: "Another way: swap it. Which word can take the place of 'slowly'?",
    frame: "The old bus stops ___.",
    swaps: [
      card("here", true, "It fits. 'Here' tells where it stops. No -ly, still an adverb!"),
      card("happy", false, "The old bus stops happy? 'Happy' tells about a noun."),
      card("today", true, "It fits. 'Today' tells when it stops."),
    ],
    yours: "Now you. Does your question want how, when or where? Ask the verb only that.",
  }),
];

const tense: WordLesson[] = [
  {
    kind: "tense",
    band: "4-7",
    prompt: "Kabo plays chess. Which sentence is in the past tense?",
    when: (q) => askedTense(q.prompt) === "past",
    steps: [
      tell("Past tense: it is over. Most verbs change.", "play → play[ed]", "go → [went]"),
      tryOut("Look at the verb in each one. Is it over?", [
        card("Kabo will play chess.", false, "'Will' shows that it must still come."),
        card(
          "Kabo plays chess yesterday.",
          false,
          "'Yesterday' is past, but the verb 'plays' did not change. They must agree.",
        ),
        card("Kabo played chess.", true, "'Played' shows it is over. No time word is needed."),
      ]),
      tell("So look at the verb, not only at the time word.", "yesterday + play[ed]"),
      tell("Now you. Find the verb in each sentence. Which one shows it is over?"),
    ],
    another: [
      tryOut(
        "Another way: use your ear. Which verb fits after 'Last week Kabo ...'?",
        [
          card("plays", false, "Last week Kabo plays? That does not sound right."),
          card("played", true, "Last week Kabo played. That is the past form."),
          card("will play", false, "Last week he will play? It cannot be over and still come."),
        ],
        "Last week Kabo ___ chess.",
      ),
      tell("Some verbs change inside, so say them aloud.", "swim → [swam]", "take → [took]"),
      tell("Now you. Say 'Last week ...' with each verb."),
    ],
  },
  {
    kind: "tense",
    band: "4-7",
    prompt: "Kabo plays chess. Which sentence is in the future tense?",
    when: (q) => askedTense(q.prompt) === "future",
    steps: [
      tell(
        "Future tense: it has not happened yet. English uses 'will' before the plain verb.",
        "[will] + play",
      ),
      tryOut("Look at the verb in each one. Is it still to come?", [
        card("Kabo played chess.", false, "'Played' shows that it is over."),
        card(
          "Kabo will play chess.",
          true,
          "'Will' and the plain verb 'play'. It must still come.",
        ),
        card(
          "Kabo will played chess.",
          false,
          "After 'will' the verb stays plain: play, not played.",
        ),
      ]),
      tell("Now you. Look for 'will'. Is the verb after it plain?"),
    ],
    another: [
      tell("Another way: put each sentence on a time line.", "played ← now → [will play]"),
      tryOut("Which words go to the right of 'now'?", [
        card("plays every day", false, "That is a habit. It happens now, again and again."),
        card("will play", true, "Yes. That side still has to happen."),
        card("played", false, "That is to the left. It is over."),
      ]),
      tell("Now you. Where does each of your sentences go on the line?"),
    ],
  },
];

const speech: WordLesson[] = [
  {
    kind: "speech-indirect",
    band: "4-7",
    prompt: 'Musa said, "I am late." Change it to indirect speech.',
    when: (q) => !saidHeWas(q),
    steps: [
      tell("Now YOU tell what Musa said. You do not copy his words.", '"I am late."  →  he ... '),
      tryOut("Which sentence tells it in the right way?", [
        card(
          "Musa said that I am late.",
          false,
          "Now it says that you are late! 'I' was Musa. So: he.",
        ),
        card(
          "Musa said that he was late.",
          true,
          "'I' became 'he', and 'am' became 'was'. No quotation marks.",
        ),
        card(
          "Musa said, he was late.",
          false,
          "The comma is for his own words. Use 'that', or nothing.",
        ),
      ]),
      tell(
        "Check three things: who, the verb, and the marks.",
        "I → [he]",
        "my → [his] or [her]",
        "am → [was],  want → [wanted]",
        "will → [would]",
        '" "  →  [that]',
      ),
      tell(
        "Now you. Who is 'I' or 'we' in your sentence? Then change the verb: 'am' becomes 'was'.",
      ),
    ],
    another: [
      tell("Another way: act it out. Musa tells you this. Tomorrow you tell a friend."),
      tryOut("What do you say to your friend?", [
        card("I was late.", false, "Your friend thinks that you were late."),
        card(
          "He was late.",
          true,
          "Your friend knows it is Musa, and that it is over. Put 'Musa said that' in front.",
        ),
      ]),
      tell("Now you. Be the messenger. How would you tell it a day later?"),
    ],
  },
  {
    kind: "speech-direct",
    band: "4-7",
    prompt: "Musa said that he was late. Change it to direct speech.",
    steps: [
      tell(
        "Direct speech is like a speech bubble: the exact words from his mouth.",
        'Musa: " ... "',
      ),
      tryOut("Which one shows his exact words?", [
        card(
          'Musa said, "He was late."',
          false,
          "Would Musa say 'he' about himself? No, he says 'I'.",
        ),
        card(
          'Musa said, "I am late."',
          true,
          "His own words, in quotation marks. This is what we would hear.",
        ),
        card(
          "Musa said I am late.",
          false,
          "The words are right, but the quotation marks are gone.",
        ),
      ]),
      tell(
        "Check three things: a comma, the marks, and a capital letter.",
        'said[, "I] am late[."]',
      ),
      tell("Now you. Picture a speech bubble. Which exact words are in it?"),
    ],
  },
];

const storyPlural = (band: "1-3" | "4-7"): WordLesson => ({
  kind: "plural-y",
  band,
  prompt: "What is the plural of story?",
  about: "story",
  steps: [
    tell("Look at the letter just before the y.", "sto[r]y"),
    tryOut("R is not a, e, i, o or u. What happens to the y then?", [
      card("storys", false, "After r, the y cannot stay before the s."),
      card("stories", true, "The y changes to i, and then we add es."),
      card("storyes", false, "The y did not change. It must become i first."),
    ]),
    tell("After a, e, o or u the y stays.", "boy → boy[s]", "story → stor[ies]"),
    tell("Now you. Which letter comes before the y?"),
  ],
  another: STORY_AGAIN,
});
const pluralY = [storyPlural("1-3"), storyPlural("4-7")];

export const LESSONS_EN: WordLesson[] = withSecondWays(SECOND_WAYS_EN, [
  ...gaps,
  ...who,
  ...when,
  ...many,
  ...same,
  ...first,
  ...last,
  ...rhyme,
  ...make,
  ...sentence,
  ...claps,
  ...opposite,
  ...find,
  ...readWhy,
  ...readTrue,
  ...order,
  ...truth,
  ...wordClass,
  ...tense,
  ...speech,
  ...pluralY,
  ...stories,
  ...why,
  ...LANGUAGE_LESSONS_EN,
  ...GRAMMAR_LESSONS_EN,
  ...READING_LESSONS_EN,
  ...COMPREHENSION_LESSONS_EN,
  ...GAP_LESSONS_EN,
  ...TERM_LESSONS_EN,
  ...USAGE_LESSONS_EN,
  ...SCAN_LESSONS_EN,
  ...TEXT_LESSONS_EN,
  ...YOUNG_LESSONS_EN,
  ...IDEA_LESSONS_EN,
  ...OWN_IDEAS_EN,
  ...ENG_SOUND_LESSONS,
  ...ENG_WORD_LESSONS,
  ...ENG_MORE_LESSONS,
  ...SUB_LESSONS_EN,
  ...SOC_LESSONS_EN,
  ...SCIENCE_LESSONS_EN,
]);
