/**
 * DRAFT strategy lessons in English, for English Home Language, English First Additional Language
 * and the other subjects in English. Not reviewed by a teacher. The words are kept simple enough
 * for a child whose home language is not English. Every example is made up for Learners.
 * The rules are checked by lessons.test.ts. lessons-af.ts is written on its own, not translated.
 */
import type { Ask } from "./kinds";
import {
  asksFeeling,
  card,
  emoji,
  inOrder,
  inTheText,
  pic,
  soundOf,
  tell,
  tryOut,
  type Card,
  type WordLesson,
  type WordStep,
} from "./lesson";
import type { PictureWord } from "@/questions/pictures";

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
      tell("Now you. Cover the words. Which word do you want there?"),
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
    tell("One goes with is. More than one goes with are.", "one: [is]", "more than one: [are]"),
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
      card("one", false, "Look at the end: birds has an s. So there are more."),
      card("more than one", true, "Yes. The s in birds tells us there are more."),
    ],
    tries: [
      card("is", false, "Is goes with one: the bird is small. We have more birds."),
      card("are", true, "Yes! Are goes with more than one."),
      card("am", false, "Am goes only with I: I am small."),
    ],
    swap: [
      card("it", false, "It is for one thing. We have more birds."),
      card("they", true, "Yes. The birds: they."),
      card("she", false, "She is for one girl or woman."),
    ],
    after: "[They are] small.",
  }),
  isAre({
    who: "the soup",
    frame: "The soup ___ hot.",
    count: [
      card("one", true, "Yes. It is one pot of soup."),
      card("more than one", false, "There is no s at the end of soup. It is one."),
    ],
    tries: [
      card("are", false, "Are goes with more than one: the plates are hot."),
      card("am", false, "Am goes only with I: I am hot."),
      card("is", true, "Yes! Is goes with one."),
    ],
    swap: [
      card("it", true, "Yes. The soup: it."),
      card("they", false, "They is for more than one."),
      card("he", false, "He is for a boy or man. Soup is a thing."),
    ],
    after: "[It is] hot.",
  }),
  verbS({
    who: "The boy",
    frame: "The boy ___ to the shop.",
    count: [
      card("one", true, "Yes. One boy."),
      card("more than one", false, "Boy has no s at the end. There is one boy."),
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
      card("one", false, "Girls has an s at the end. There are more girls."),
      card("more than one", true, "Yes. The s in girls tells us there are more."),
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
        card("we", false, "We tells who does it. I want to know when."),
        card("the hill", false, "The hill tells where. I want to know when."),
      ]),
      tryOut(
        "It is over. Now try each word in the gap.",
        [
          card("climb", false, "We climb is for now, or for every day. Yesterday is over."),
          card("climbed", true, "Yes! It is over, so: climbed."),
          card("will climb", false, "Will climb still has to happen. Yesterday is over."),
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
    prompt: "Tomorrow Dad ___ the car.",
    steps: [
      tryOut("When does it happen? Tap the word that tells when.", [
        card("Dad", false, "Dad tells who does it. I want to know when."),
        card("Tomorrow", true, "Yes. Tomorrow is the day after today. It must still come."),
        card("the car", false, "The car tells what. I want to know when."),
      ]),
      tryOut(
        "It must still come. Now try each word in the gap.",
        [
          card("washed", false, "Washed is over. Tomorrow must still come."),
          card("will wash", true, "Yes! It must still come, so: will wash."),
          card("washing", false, "Washing needs a helper word: Dad is washing the car."),
        ],
        "Tomorrow Dad ___ the car.",
      ),
      tell("Now you. Find your time word. Over, now, or still coming?"),
    ],
    another: [
      tell(
        "Another way: put it on a time line.",
        ...TIMELINE("Dad wash[ed]", "Dad is washing", "Dad [will] wash"),
      ),
      tryOut("Where does tomorrow go on the line?", [
        card("before now", false, "Before now is over. Tomorrow must still come."),
        card("now", false, "Now is this minute. Tomorrow is the next day."),
        card("later", true, "Yes. So I need the words from that line: will wash."),
      ]),
      tell("Now you. Where does your sentence go on the line?"),
    ],
  },
];

/** "One lunch, two lunches", but not "one pie, two pies": there only an s is added. */
const addsEs = (q: Ask) =>
  q.right[0]?.toLowerCase() === `${/^one (\S+),/i.exec(q.prompt)?.[1].toLowerCase()}es`;
const many: WordLesson[] = [
  {
    kind: "gap-many",
    band: "1-3",
    prompt: "One drum, three ___.",
    about: "drum",
    when: (q) => !addsEs(q),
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
    when: addsEs,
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
const last: WordLesson[] = [
  soundLast(
    "t",
    "The end is the last thing you hear: t.",
    [
      p("dog", false, "Do-g. The last thing I hear is g."),
      p("cat", true, "Ca-t. My mouth stops on t. Yes!"),
      p("train", false, "Trai-n. It starts with t. But the end is n."),
    ],
    (q) => letters(q).length === 1,
  ),
  soundLast(
    "n",
    "The end is the last thing you hear: nnn.",
    [
      p("nose", false, "Nose. It starts with n. But I hear z at the end."),
      p("bus", false, "Bu-s. The last thing I hear is s."),
      p("lion", true, "Lio-n. My mouth stops on n. Yes!"),
    ],
    (q) => letters(q).length === 1,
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
    (q) => letters(q).length === 2 && !ONE_SOUND.includes(letters(q)),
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
        card("dog", true, "Yes. The dog. I put the before dog."),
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
      card("She flies it at the beach.", true, "At the beach. That is a place. Here it is!"),
      card("Her dog runs after it.", false, "This is about the dog. I see no place."),
    ],
    check: tell("Check: where does she fly it? At the beach. It fits.", "at the [beach]"),
    keys: "Where does she [fly] her [kite]?",
    again: [
      card("Zanele has a red kite.", false, "Kite is here, but fly is not. Read on."),
      card("She flies it at the beach.", true, "Flies is like fly. The answer is close by."),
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
      card("Dad bakes bread on Saturday.", false, "Dad is here, but helps is not. Read on."),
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
      inTheText("The story does not say it. It gives clues. Tap a clue.", [
        card("It is dark.", true, "A clue. The dark can be a little scary."),
        card("Sam hears a loud bang.", true, "A clue. A loud bang can give you a fright."),
        card("He runs to Mom and holds her hand.", true, "A clue. He wants to feel safe."),
      ]),
      tryOut("Which answer fits all the clues?", [
        card("happy", false, "Dark, a bang, and he runs. That is not a happy boy."),
        card("hungry", false, "I see no food in the story. No clue for that."),
        card("scared", true, "Dark, a bang, and he holds Mom. Yes, all the clues fit."),
      ]),
      tell("Now your story. Which words are clues? Then choose."),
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
      inTheText("The story does not say because. Look for a clue.", [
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
      tell("Now your story. Find the clue. Then ask: so why?"),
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
        "No sentence says because. The writer leaves clues for you to put together.",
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
      tell("Now you. For each answer ask: which words in the text show this?"),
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
        "The writer does not name the feeling. You see it in what he does.",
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
      tell("Now you. What does the person do or say? What does that show?"),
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

const chooseAll: WordLesson[] = [
  {
    kind: "choose-all",
    band: "1-3",
    prompt: "Which ones can fly?",
    steps: [
      tryOut("More than one can be right. Ask about each one: can it fly?", [
        p("bird", true, "Can a bird fly? Yes. Keep it. But do not stop yet."),
        p("fish", false, "Can a fish fly? No. It swims."),
        p("butterfly", true, "Can a butterfly fly? Yes. Keep it too."),
        p("dog", false, "Can a dog fly? No. It runs."),
      ]),
      tell("I keep every yes. I asked about each one.", "yes: bird, butterfly", "no: fish, dog"),
      tell("Now you. Ask about each one: yes or no?"),
    ],
  },
  {
    kind: "choose-all",
    band: "1-3",
    prompt: "Which ones are cold?",
    steps: [
      tryOut("More than one can be right. Ask about each one: is it cold?", [
        p("fire", false, "Is fire cold? No. It burns."),
        p("ice cream", true, "Is ice cream cold? Yes. Keep it. But do not stop yet."),
        p("snowman", true, "Is a snowman cold? Yes. Keep it too."),
        p("sun", false, "Is the sun cold? No. It is very hot."),
      ]),
      tell("I keep every yes. I asked about each one.", "yes: ice cream, snowman", "no: fire, sun"),
      tell("Now you. Ask about each one: yes or no?"),
    ],
  },
  {
    kind: "choose-all",
    band: "4-7",
    prompt: "Which of these melt in the hot sun? Tap all of them.",
    steps: [
      tell(
        "This is not about the best one. Make one yes-or-no question and use it every time.",
        "Does it [melt] in the hot sun?",
      ),
      tryOut("Ask it about each one.", [
        card("butter", true, "Yes, it gets soft and runny. Keep it, and go on."),
        card("a brick", false, "It gets hot, but it stays hard. Hot is not the same as melted."),
        card("chocolate", true, "Yes, it gets soft and sticks to your hand. Keep it."),
        card("a glass jar", false, "The sun is not hot enough to melt glass. No."),
      ]),
      tell("One yes changes nothing for the next one. Test them all."),
      tell("Read the question again. If it says not, keep the ones with a no.", "[not] = keep no"),
      tell("Now you. Turn your question into one yes-or-no question."),
    ],
    another: [
      tell(
        "Another way: first say what the main word means.",
        "melt: something hard turns runny from heat",
      ),
      tryOut("Test two new things with that meaning.", [
        card("a candle in a flame", true, "Hard wax turns runny. That is what melt means."),
        card("wood in a fire", false, "It turns to ash. It does not turn runny, so it burns."),
      ]),
      tell("Now you. What does the main word in your question mean?"),
    ],
  },
  {
    kind: "choose-all",
    band: "4-7",
    prompt: "Which of these are tools? Choose all.",
    steps: [
      tell(
        "This is not about the best one. Make one yes-or-no question and use it every time.",
        "Do people use it to do a [job]?",
      ),
      tryOut("Ask it about each one.", [
        card("a hammer", true, "Yes, you hit nails with it. Keep it, and go on."),
        card("a puddle", false, "Nobody works with a puddle. No."),
        card("a spade", true, "Yes, you dig with it. Keep it."),
        card("a nail", false, "A nail stays in the wood. The hammer does the work. No."),
      ]),
      tell("One yes changes nothing for the next one. Test them all."),
      tell("Read the question again. If it says not, keep the ones with a no.", "[not] = keep no"),
      tell("Now you. Turn your question into one yes-or-no question."),
    ],
    another: [
      tell(
        "Another way: first say what the main word means.",
        "tool: a thing you hold to do a job",
      ),
      tryOut("Test two new things with that meaning.", [
        card("a paintbrush", true, "You hold it, and you paint with it. It is a tool."),
        card("wet paint", false, "You use it up. You do not work with it like a tool."),
      ]),
      tell("Now you. What does the main word in your question mean?"),
    ],
  },
];

const trueFalse: WordLesson[] = [
  {
    kind: "true-false",
    band: "1-3",
    prompt: "True or false? All fruit is red.",
    steps: [
      tryOut("Think of real fruit you know. Is it red? Tap one.", [
        p("tomato", false, "A tomato is red. But one is not enough. Look at more."),
        p("banana", true, "A banana is yellow! That is fruit, and it is not red."),
        p("cherries", false, "Cherries are red. But look at more."),
      ]),
      tell("One yellow banana breaks it. So the sentence is false."),
      tell("Now you. Think of a real one. Does the sentence fit?"),
    ],
    another: [
      tell("Another way: cut a sentence in two.", "A cow gives milk / and lays eggs."),
      tryOut("Is each piece true? Tap one.", [
        card("A cow gives milk", false, "True. But I must check the next piece too."),
        card("and lays eggs", true, "Hens lay eggs. This piece is wrong, so it is all false."),
      ]),
      tell("Now you. Check each piece of your sentence."),
    ],
  },
  {
    kind: "true-false",
    band: "4-7",
    prompt: "True or false? Penguins are birds, and they can fly.",
    steps: [
      tell(
        "A sentence can hold more than one fact. Cut it into parts.",
        "Penguins are birds / and they can fly",
      ),
      tryOut("Test each part alone.", [
        card("Penguins are birds", false, "They have feathers and lay eggs. True. Go on."),
        card("they can fly", true, "Their wings are flippers for swimming. This part is false."),
      ]),
      tell(
        "Every part must be true. One false part makes the whole sentence false.",
        "true + [false] = false",
      ),
      tell("Watch for big words too. They are easy to break.", "[all]  [only]  [never]  [always]"),
      tell("Now you. Cut your sentence into parts. Test each one."),
    ],
    another: [
      tell(
        "Another way: try to break it. Look for one example that does not fit.",
        "[All] birds can fly.",
      ),
      tryOut("Which bird breaks this sentence?", [
        card("an eagle", false, "An eagle flies. It fits, so it breaks nothing."),
        card("an ostrich", true, "An ostrich is a bird and cannot fly. The sentence breaks."),
        card("a dove", false, "A dove flies. It fits, so it breaks nothing."),
      ]),
      tell("Now you. Can you find one example that breaks it?"),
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
      tell("If the cards have years, put the years in order. They are your best clue."),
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

const match: WordLesson[] = [
  {
    kind: "match",
    band: "1-3",
    prompt: "Match each animal to its home.",
    steps: [
      tryOut("Start with the one you know best. I know bird. Where does it live?", [
        card("nest", true, "A bird lives in a nest. Sure! That one is used now."),
        card("kennel", false, "A kennel is for a pet that barks."),
        card("hive", false, "A hive is full of honey. Not for a bird."),
      ]),
      tryOut("Two homes are left. Where does the dog live?", [
        card("hive", false, "Honey and stings? Not for a dog."),
        card("kennel", true, "Yes, a dog sleeps in a kennel."),
      ]),
      tell("One pair is left. Check it too: does it make sense?", "bee – hive"),
      tell("Now you. Which pair do you know best? Start there."),
    ],
  },
  {
    kind: "match",
    band: "4-7",
    prompt: "Match each person to what they work with.",
    steps: [
      tell(
        "Do not go from top to bottom. Start with the pair you are most sure of.",
        "a vet  /  a mechanic  /  an optician",
      ),
      tryOut("I am sure of the mechanic. What does he work with?", [
        card("engines", true, "Yes. He fixes cars. Now engines is used."),
        card("eyes", false, "Eyes are for someone who tests how you see."),
        card("sick animals", false, "Sick animals go to someone else."),
      ]),
      tryOut("Two are left. What does the vet work with?", [
        card("eyes", false, "A vet can look at a dog's eyes. But another card fits a vet better."),
        card("sick animals", true, "Yes. That is what a vet does all day."),
      ]),
      tell(
        "The last pair is not free. Test it too. If it is wrong, an earlier pair is wrong.",
        "an optician – eyes",
      ),
      tell("Now you. Which pair are you most sure of?"),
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

export const LESSONS_EN: WordLesson[] = [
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
  ...chooseAll,
  ...trueFalse,
  ...order,
  ...match,
  ...why,
];
