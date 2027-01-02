/**
 * DRAFT lessons for more English tasks (kinds-eng-more.ts), 2 January 2027. Every lesson has a second
 * way that works differently. Made up for Learners: no teacher has read them, and nobody knows yet
 * whether they help a child.
 */
import { asksMore, saidHeWas } from "./kinds-eng-more";
import {
  card,
  inOrder,
  mixed,
  tell,
  tryOut,
  type Card,
  type WordLesson,
  type WordStep,
} from "./lesson";
import { look, showsAnswer } from "./lessons-eng-sounds-en";

const lesson =
  (band: WordLesson["band"]) =>
  (
    kind: WordLesson["kind"],
    asks: string[],
    prompt: string,
    steps: WordStep[],
    another: WordStep[],
  ): WordLesson => ({
    kind,
    band,
    prompt,
    when: (q) =>
      asksMore(...asks)(q) &&
      // "The", or a number: there the whole card is compared, in choose.ts.
      (kind === "the-one" || kind === "sound-count" || !showsAnswer([...steps, ...another], q)),
    steps,
    another,
  });
const young = lesson("1-3");
const older = lesson("4-7");

// ---- letters and sounds
const sounds: WordLesson[] = [
  young(
    "abc",
    ["first-letter"],
    "On which page is the word phone: p or f?",
    [
      tell("In a dictionary, words live with their first letter.", "[p]hone"),
      tryOut("I hear f at the start of phone. Where do I look?", [
        card("the p page", true, "Yes. The first letter I see is p."),
        card("the f page", false, "My ear says f. But the word is written with p."),
      ]),
      tell("Now you. Do not listen. Look: what is the first letter?"),
    ],
    [
      tell("Another way: words on one page start with the same letter.", "[p]hone"),
      tryOut("Which word lives on the same page as phone?", [
        card("fan", false, "It starts with f. That is another page."),
        card("pot", true, "Yes. Both start with the letter p."),
      ]),
      tell("Now you. Think of a word on that page. Is the first letter the same?"),
    ],
  ),
  young(
    "first-sounds",
    ["one"],
    "Which words start with l? (lion, leaf, ball)",
    [
      tell("Say the sound alone first. Do not say the name of the letter.", "l"),
      tryOut("Say each word slowly. Which ones start like that?", [
        card("lion", true, "Lion. I hear l first."),
        card("leaf", true, "Leaf. I hear l first."),
        card("ball", false, "Ball has l too. But it comes last."),
      ]),
      tell("There can be more than one. So try every word.", "[l]ion, [l]eaf"),
      tell("Now you. Say your sound. Then say each word. Is it the first sound?"),
    ],
    [
      tell("Another way: take the first sound off. Hear what you took.", "[l]eaf → eaf"),
      tryOut("Take the first sound off ball. What did you take?", [
        card("l", false, "L is still there: all. You took another sound."),
        card("b", true, "Yes: ball, all. So ball starts with b."),
      ]),
      tell("Now you. Take the first sound off each word. Was it your sound?"),
    ],
  ),
  young(
    "sound-count",
    ["one"],
    "How many sounds: frog?",
    [
      tell("Say the word very slowly. Put up one finger for each sound.", "f - r - o - g"),
      tryOut("How many fingers are up?", [
        card("3", false, "Did you hear f and r? Each one gets a finger."),
        card("4", true, "Yes: f, r, o, g."),
        card("5", false, "That is one too many. Say it again slowly."),
      ]),
      tell("Now you. Say your word slowly. One finger for each sound."),
    ],
    [
      tell("Another way: draw a box for each sound.", "| f | r | o | g |"),
      tryOut("In the word shop, two letters make one sound. Which two share a box?", [
        card("s and h", true, "Yes: sh is one sound, so it gets one box."),
        card("o and p", false, "O and p are two sounds. Each gets a box."),
      ]),
      tell("Now you. Draw a box for each sound. Then count the boxes."),
    ],
  ),
  young(
    "change-sound",
    ["one"],
    "Change b in bed to r.",
    [
      tell("Only one letter goes out. The others stay where they are.", "[b] e d"),
      tryOut("Take b out. Put r in its place. What does it say?", [
        card("rib", false, "Now e and d are gone too. Only b must go."),
        card("red", true, "Yes. R came in, and e and d stayed."),
        card("bed", false, "That is the old word. B is still there."),
      ]),
      tell("Now you. Which letter goes out? Keep the others, and read."),
    ],
    [
      tell("Another way: say what stays, without that letter.", "_ e d"),
      tryOut("What stays when b is gone?", [
        card("ed", true, "Yes. Now say r in front of it: r, ed."),
        card("be", false, "No, b had to go."),
      ]),
      tell("Now you. Say what stays. Then say it with the new sound."),
    ],
  ),
  young(
    "hear-same",
    ["one"],
    "Which word has the sound in coin? (boy, corn, cot)",
    [
      tell("Say coin. Hold the middle: oi. That is the sound you look for.", "c[oi]n"),
      tryOut("Say each word. Where do you hear oi?", [
        card("corn", false, "It looks like coin. But listen: or."),
        card("boy", true, "Yes, I hear it. It is only written in another way."),
        card("cot", false, "I hear a short o there."),
      ]),
      tell("Look at the letters last. Your ear decides.", "c[oi]n, b[oy]"),
      tell("Now you. Say your sound alone. Then listen for it in each word."),
    ],
    [
      tell("Another way: look in a mirror. What do your lips do?", "oi"),
      tryOut("Say oi. What do your lips do?", [
        card("first round, then wide", true, "Yes. Say boy: it does the same."),
        card("they stay shut", false, "Then you cannot say oi. Try it aloud."),
      ]),
      tell("Now you. Say your sound. Feel your lips, teeth and tongue. Which words feel the same?"),
    ],
  ),
  young(
    "word-family",
    ["goes"],
    "Which word goes with hand and sand? (band, hat, sun)",
    [
      tryOut("Say hand and sand. Which part is the same?", [
        card("h", false, "Only hand has h."),
        card("and", true, "Yes: h-and, s-and."),
      ]),
      tryOut("Which word has that part too?", [
        card("hat", false, "It starts like hand. But it has no and."),
        card("sun", false, "It starts like sand. But it has no and."),
        card("band", true, "Yes: b-and. It is in the family."),
      ]),
      tell("Listen well. Some words sound alike, but have other letters.", "ch[air], b[ear]"),
      tell("Now you. Which part is the same? Which word has it too?"),
    ],
    [
      tell("Another way: write the part. Then try letters around it.", "__and"),
      tryOut("Which of these can you make with it?", [
        card("land", true, "Yes: l in front of and."),
        card("lamp", false, "L is there, but then comes amp."),
      ]),
      tell("Now you. Which word has your part? None? Then listen for the same sound."),
    ],
  ),
  young(
    "word-family",
    ["odd"],
    "Which word does not belong? (ring, sing, rock, king)",
    [
      tell("Say all the words aloud. Most of them share a sound.", "ring, sing, rock, king"),
      tryOut("Which one sounds different?", [
        card("king", false, "King, ring, sing: they sound alike."),
        card("rock", true, "Yes. The others have ing. Rock does not."),
        card("ring", false, "It starts like rock. But it ends like king."),
      ]),
      tell("Now you. Say them all. Which sound do most of them share?"),
    ],
    [
      tell("Another way: take two words at a time.", "ring + sing"),
      tryOut("Which two do not sound alike?", [
        card("ring and sing", false, "Both have ing. They belong together."),
        card("king and rock", true, "Yes. One of these two is the odd one."),
      ]),
      tell("Now you. Make pairs. Which word never finds a partner?"),
    ],
  ),
];

// ---- words and parts of words
const wordsLessons: WordLesson[] = [
  young(
    "join-end",
    ["one"],
    "Add ness to dark. (darkness, darknes, darkkness)",
    [
      tell("Write the word. Then write the ending after it.", "dark + ness"),
      tryOut("Which one has both parts, and nothing else?", [
        card("darknes", false, "The ending lost a letter: it must be ness."),
        card("darkkness", false, "Now there is one k too many."),
        card("darkness", true, "Yes: dark and ness, both whole."),
      ]),
      tell("Here nothing changes. Some other words do change.", "sun + y → sunny"),
      tell("Now you. Write the word, then the ending. Did you copy every letter?"),
    ],
    [
      tell("Another way: cover the ending. Look at what is left.", "darkk[ness]"),
      tryOut("What is left here?", [
        card("darkk, and that is no word", true, "So this one is wrong."),
        card("dark", false, "Look well. There are two k's."),
      ]),
      tell("Now you. Cover the ending. Look. Then cover the small word. Is each part right?"),
    ],
  ),
  young(
    "word-parts",
    ["mean"],
    "What does untidy mean?",
    [
      tell("Find the small word inside. Then look at the part that was added.", "[un]tidy"),
      tryOut("What does un do to tidy?", [
        card("tidy one more time", false, "That is what re does: reheat is heat one more time."),
        card("not tidy", true, "Yes. Un turns it round."),
        card("very tidy", false, "Un does not make it stronger. It turns it round."),
      ]),
      tell(
        "Each part has its own job.",
        "[un]lucky: not lucky",
        "[re]heat: heat one more time",
        "play[ful]: full of play",
      ),
      tell("Now you. Which small word is inside? What does the other part do?"),
    ],
    [
      tell("Another way: use the word in a little story.", "My room is untidy. Dad looks in."),
      tryOut("What does Dad say?", [
        card("How lovely and clean!", false, "Then the room would be tidy."),
        card("Please pick up your things.", true, "Yes. So untidy tells that it is a mess."),
      ]),
      tell("Now you. Make a little story with your word. What does it tell?"),
    ],
  ),
  young(
    "same-meaning",
    ["young"],
    "Which word means the same as quick?",
    [
      tell("Put the word in a sentence first.", "The rabbit is [quick]."),
      tryOut(
        "Which word can take its place? The story must stay the same.",
        [
          card("slow", false, "Now it is another story."),
          card("fast", true, "Yes. It is still the same rabbit story."),
          card("loud", false, "That tells about noise."),
        ],
        "The rabbit is ___.",
      ),
      tell("Now you. Make a sentence. Put each word in its place."),
    ],
    [
      tell("Another way: think of the opposite first.", "quick ... and then: slow"),
      tryOut("Which word has the same opposite?", [
        card("fast", true, "Yes: fast and slow. So fast is like quick."),
        card("soft", false, "The opposite of soft is hard."),
      ]),
      tell("Now you. What is the opposite of your word? Which answer has it too?"),
    ],
  ),
  young(
    "two-senses",
    ["young"],
    "Which nail is on a hand?",
    [
      tell("One word can have two meanings.", "a nail on your hand", "a nail in the wall"),
      tryOut("Which sentence is about a hand?", [
        card("Dad hits the nail.", false, "With a hammer! That nail goes into wood."),
        card("I cut my nail too short.", true, "Yes. We cut the nails on our hands."),
        card("The picture hangs on a nail.", false, "That nail is in the wall."),
      ]),
      tell("Now you. Say your meaning in place of the word. Does it make sense?"),
    ],
    [
      tell("Another way: draw a quick picture for each sentence."),
      look(["The picture hangs on a nail."], "What do you draw here?", [
        card("a hand", false, "A picture does not hang on a hand."),
        card("a wall", true, "Yes. So this is not the one on your hand."),
      ]),
      tell("Now you. Draw each sentence in your mind. Which picture do you need?"),
    ],
  ),
  young(
    "how-word",
    ["young"],
    "The man sang ___. (happy, happily, happiness)",
    [
      tell("Ask the doing word: how? Sang how?", "The man [sang] ___."),
      tryOut(
        "Try each word. Which one tells how he sang?",
        [
          card("happy", false, "That tells about the man: a happy man."),
          card("happily", true, "Yes. He sang happily. The ending ly tells how."),
          card("happiness", false, "That is the name of a feeling."),
        ],
        "The man sang ___.",
      ),
      tell("Now you. Find the doing word. Ask: how?"),
    ],
    [
      tell("Another way: say it with the words in a ... way.", "He sang in a [happy] way."),
      tryOut("Which one word says all of that?", [
        card("happy", false, "The word way is not in it."),
        card("happily", true, "Yes: in a happy way."),
      ]),
      tell("Now you. Say: in a ... way. Which one word says that?"),
    ],
  ),
];

// ---- one special thing
const KNOWN: Card[] = [
  card("we know which one", true, "Yes. So we say the: the door of my room."),
  card("any one of many", false, "My room has one door. You know which door I mean."),
];
const theOne = (make: typeof young, asks: string[]) =>
  make(
    "the-one",
    asks,
    "I shut ___ door of my room. (a, the)",
    [
      tryOut("Does it matter which door? What do you think?", KNOWN, "I shut ___ door of my room."),
      tell(
        "There are two small words.",
        "[the]: only one, or the one we both know",
        "[a]: any one, or one that is new to us",
        "[the] biggest: only one can be that",
      ),
      tell("Now you. Is it just any one? Or do we both know which one?"),
    ],
    [
      tell(
        "Another way: ask your friend to fetch it.",
        "Fetch [a] spoon, please.",
        "Fetch [the] red spoon, please.",
      ),
      tryOut("There are ten spoons. Only one is red. When may your friend take any spoon?", [
        card("after the first line", true, "Yes: a spoon is any spoon."),
        card("after the second line", false, "No, there you want that red one."),
      ]),
      tell("Now you. Does your friend know which one? Or is it any one, or new?"),
    ],
  );

// ---- small words in a sentence
const small: WordLesson[] = [
  theOne(young, ["the", "a"]),
  theOne(older, ["the", "a"]),
  young(
    "measure-word",
    ["one"],
    "We need a ___ of soup. (bowl, slice, paper bag)",
    [
      tell("Think of the thing. Can you pour it, cut it or count it?", "soup: you can pour it"),
      tryOut(
        "What can hold soup for one person?",
        [
          card("slice", false, "We cut a slice. Nobody can cut soup."),
          card("bowl", true, "Yes. Soup stays in a bowl."),
          card("paper bag", false, "The soup leaks out of it."),
        ],
        "We need a ___ of soup.",
      ),
      tryOut("Now salt for one egg. How much do you need?", [
        card("a bucket of salt", false, "That is far too much for one egg."),
        card("a pinch of salt", true, "Yes. Just a little, between two fingers."),
      ]),
      tell("Now you. Can it go together? Is it too much, or too little?"),
    ],
    [
      tell("Another way: start with the other word. What do we use it for?", "a bowl"),
      tryOut("What do we put in a bowl?", [
        card("soup or porridge", true, "Yes. So a bowl of soup goes together."),
        card("a bed", false, "A bed does not go into a bowl."),
      ]),
      tell("Now you. Take each answer. What do we use it for?"),
    ],
  ),
  young(
    "compare",
    ["two"],
    "The rope is ___ than the string. (thick, thicker, thickest)",
    [
      tryOut("How many things do we compare?", [
        card("two", true, "Yes: the rope and the string."),
        card("three or more", false, "I see only a rope and a string."),
      ]),
      tryOut(
        "Two things: here the word gets er. Which one is that?",
        [
          card("thick", false, "That only tells about one thing."),
          card("thickest", false, "That is for three or more."),
          card("thicker", true, "Yes: thicker than the string."),
        ],
        "The rope is ___ than the string.",
      ),
      tell("Er does the whole job. So we do not put more in front.", "thick[er]"),
      tell("Now you. How many do you compare? Which ending do you need?"),
    ],
    [
      tell("Another way: look for a small word after the gap.", "The rope is ___ [than] ..."),
      tryOut("Which one goes with than?", [
        card(
          "the thickest than",
          false,
          "We do not say that. Est is for the one that beats them all.",
        ),
        card("thicker than", true, "Yes. Er and than are friends."),
      ]),
      tell("Now you. Do you see than? Which ending goes with it?"),
    ],
  ),
  young(
    "compare",
    ["all"],
    "One string is long. One is longer. This one is the ___.",
    [
      tryOut("How many strings are there?", [
        card("two", false, "Count again: long, longer, and this one."),
        card("three", true, "Yes. And this one beats all the others."),
      ]),
      tryOut("It beats all the others. Which word says that?", [
        card("longer", false, "That is for two things."),
        card("longest", true, "Yes. Est is for the one that beats them all."),
        card("long", false, "That does not say that it beats them."),
      ]),
      tell("Now you. Does one beat all the others? Which ending says so?"),
    ],
    [
      tell("Another way: draw them as steps.", "-", "--", "---"),
      tryOut("Which step is the top one, with est?", [
        card("the first one", false, "That one is only long."),
        card("the last one", true, "Yes: long, longer, longest."),
      ]),
      tell("Now you. Say your three steps. Which step is in the gap?"),
    ],
  ),
  young(
    "joining",
    ["young"],
    "It was dark, ___ I found my key.",
    [
      tell("Cover the gap. Read the two parts.", "It was dark.", "I found my key."),
      tryOut("Did the dark help you to find the key?", [
        card("No, it is a surprise.", true, "Yes, it is different from what we think."),
        card("Yes, it helped me.", false, "In the dark it is hard to see a key."),
      ]),
      tell(
        "Each small word has a job.",
        "and: one more thing",
        "but: a surprise, or something different",
        "so: what happened because of it",
        "or: you choose one",
      ),
      tell("Now you. What does the second part do? Which small word has that job?"),
    ],
    [
      tell(
        "Another way: stop after each small word. What do you wait for?",
        "dark, and ... → one more thing",
        "dark, but ... → a surprise",
        "dark, so ... → what I did then",
        "stay or ... → another thing to choose",
      ),
      tryOut("I found my key in the dark. What is that?", [
        card("one of two things to choose", false, "You do not choose here."),
        card("a surprise", true, "Yes. So we need the word that waits for a surprise."),
      ]),
      tell("Now you. Read up to the gap with each word. What must come next?"),
    ],
  ),
  young(
    "be-ing",
    ["one"],
    "Two goats ___ eating when I came home.",
    [
      tryOut("When was that?", [
        card("before now", true, "Yes. I came home. That is over."),
        card("now", false, "It says: I came home. That is over."),
      ]),
      tryOut("How many goats?", [
        card("one", false, "Read it again: two goats."),
        card("more than one", true, "Yes, two goats."),
      ]),
      tell(
        "First look when. Then look how many.",
        "now: one [is], more [are]",
        "before now: one [was], more [were]",
        "I: now [am], before now [was]",
      ),
      tell("Now you. When is it? How many? Find the word on that line."),
    ],
    [
      tell(
        "Another way: start with one goat, now. Change one thing at a time.",
        "One goat is eating.",
        "Two goats [are] eating.",
      ),
      tryOut("Now change the time: yesterday. Which word must change?", [
        card("the small word before eating", true, "Yes: two goats were eating."),
        card("the word eating", false, "Eating stays. It tells what goes on."),
      ]),
      tell("Now you. Start with one, now. Change how many. Then change when."),
    ],
  ),
  young(
    "who-word",
    ["he-his"],
    "Pule is a boy. I sit next to ___. (he, him, she)",
    [
      tell("First look: a boy or a girl? The question often tells you.", "Pule is a [boy]."),
      tryOut("What is the gap for?", [
        card("for the one who does it", false, "I sit. Pule does not do it here."),
        card("for the one after next to", true, "Yes. So we do not say: next to he."),
      ]),
      tell(
        "Each job has its own words.",
        "does it: he, she",
        "it is his, it is hers: his bag, her bag",
        "after to, for, next to: him, her",
      ),
      tell("Now you. Boy or girl? Does it, owns it, or comes after to?"),
    ],
    [
      tell(
        "Another way: first say it about yourself.",
        "[I] run. → he, she",
        "[my] bag → his, her",
        "next to [me] → him, her",
      ),
      tryOut("Say it about yourself: Pule sits next to ...", [
        card("me", true, "Yes. So take the words on the line of me."),
        card("my", false, "My what? Then a thing must come after it."),
        card("I", false, "We do not say: next to I."),
      ]),
      tell("Now you. Do you say I, my or me? Take the word from that line."),
    ],
  ),
];

// ---- sentences
const sentences: WordLesson[] = [
  young(
    "sentence-job",
    ["young"],
    "Fetch the ball. What kind of sentence is this?",
    [
      tell("Say the sentence to a friend. What must your friend do?", "Fetch the ball."),
      tryOut("What does your friend do now?", [
        card("My friend gives an answer.", false, "You asked nothing."),
        card("My friend gets up and does it.", true, "Yes. You told your friend to do something."),
        card("My friend only listens.", false, "Then the ball stays where it is."),
      ]),
      tell(
        "So you can tell them apart.",
        "answer me → it asks (question)",
        "do it → it is an instruction (command)",
        "just listen → it tells (statement)",
      ),
      tell("Now you. Say each one to a friend. What must your friend do?"),
    ],
    [
      tell(
        "Another way: look at the first word.",
        "Who, Why, How, Can, Are → it asks",
        "Fetch, Open, Stop → do it",
        "The ball, I, Gogo → it tells",
      ),
      tryOut("Open your book. What is the first word?", [
        card("a person or a thing", false, "That is in: The book is open."),
        card("something to do", true, "Yes. So it tells you what to do."),
        card("a word that asks", false, "That is in: Can you open it?"),
      ]),
      tell("Now you. Look at the first word of each one. What does it start with?"),
    ],
  ),
  young(
    "step-word",
    ["later"],
    "___, open the tin. Then eat the beans.",
    [
      tell(
        "Read all of it. Look at the other step too.",
        "___, open the tin. [Then] eat the beans.",
      ),
      tryOut("Where does opening the tin come?", [
        card("at the end", false, "Can you eat the beans before that? No."),
        card("at the start", true, "Yes. So we need a word for the start."),
        card("in the middle", false, "Nothing happens before it here."),
      ]),
      tell(
        "Each place has its own words.",
        "the start: First",
        "after another step: Next, Then",
        "the end: Last, or a word made from [final]",
      ),
      tell("Now you. Is your step at the start, after another step, or at the end?"),
    ],
    [
      tell("Another way: number the steps.", "1 open the tin", "2 eat the beans"),
      tryOut("What is the number of the step with the gap?", [
        card("number 1", true, "Yes. Nothing comes before it."),
        card("number 2", false, "That is the eating. It comes after the gap."),
      ]),
      tell("Now you. Number your steps. Is the gap first, in the middle or last?"),
    ],
  ),
  // The answer is a word for the start: there the example has its gap in the second step.
  young(
    "step-word",
    ["start"],
    "Pack your bag. ___, walk to school.",
    [
      tell("Read all of it. Look at the other step too.", "[Pack your bag.] ___, walk to school."),
      tryOut("Where does walking to school come?", [
        card("at the start", false, "The bag is packed before that."),
        card("after another step", true, "Yes. The packing comes before it."),
      ]),
      tell(
        "Each place has its own words.",
        "the start: First",
        "after another step: Next, Then",
        "the end: Last, or a word made from [final]",
      ),
      tell("Now you. Is your step at the start, after another step, or at the end?"),
    ],
    [
      tell("Another way: number the steps.", "1 pack your bag", "2 walk to school"),
      tryOut("What is the number of the step with the gap?", [
        card("number 1", false, "That is the packing. It has no gap."),
        card("number 2", true, "Yes. One step comes before it."),
      ]),
      tell("Now you. Number your steps. Is the gap first, in the middle or last?"),
    ],
  ),
];

// ---- Grades 4 to 7
const grammar: WordLesson[] = [
  older(
    "noun-kind",
    ["name"],
    "Which are proper nouns: camel, Kalahari, desert, Themba?",
    [
      tell(
        "A common noun names a kind of thing. A proper noun is the special name of one.",
        "a [desert] is a kind of place",
        "the [Kalahari] is the name of one",
      ),
      tryOut("Which of these is a special name?", [
        card("desert", false, "There are many deserts. This word fits them all."),
        card("camel", false, "Every camel is a camel. That is its kind."),
        card("Kalahari", true, "Yes. It is the name of one place, so it has a capital letter."),
      ]),
      tell("Days and months have special names too. Verbs are not nouns."),
      tell("Now you. Which kind do you need? Is each noun a kind, or a special name?"),
    ],
    [
      tell(
        "Another way: make pairs, a kind with a special name.",
        "country + Botswana",
        "day + Sunday",
        "pet + Wagter",
      ),
      tryOut("You have the word 'month'. Which partner can it have?", [
        card("March", true, "Yes. 'Month' is the common noun, 'March' the proper noun."),
        card("week", false, "'Week' is also a kind of time. Both are common nouns."),
      ]),
      tell("Now you. Find a partner for each noun. Does your word tell the kind, or the name?"),
    ],
  ),
  older(
    "noun-kind",
    ["touch"],
    "What kind of noun is 'anger'? And 'spoon'?",
    [
      tell("Try to touch it. Can your hand, your eye or your ear find it?"),
      tryOut("Which one can you only feel inside, or think about?", [
        card("spoon", false, "You can pick it up. It is concrete."),
        card("anger", true, "You see an angry face, but not the anger. It is abstract."),
        card("thunder", false, "Your ears find it. So it is concrete."),
      ]),
      tell(
        "Then look at how the word is made, and at what it names.",
        "two words joined, like 'bedroom' → compound",
        "one word for a group, like 'choir' → collective",
      ),
      tell("Now you. Can you touch it? Is it two words in one, or a name for a group?"),
    ],
    [
      tell("Another way: try two small words in front.", "I show ...", "I carry ..."),
      tryOut("Which noun fits after 'I show', but not after 'I carry' with your hands?", [
        card("honesty", true, "You show it by what you do. It is abstract."),
        card("spoon", false, "You can carry a spoon. It is concrete."),
      ]),
      tell(
        "Two kinds need another look.",
        "'bedroom' is two words in one: compound",
        "'choir' is one word for many people: collective",
      ),
      tell("Now you. Say 'I show' and 'I carry' with each noun. Or is it one of those two kinds?"),
    ],
  ),
  older(
    "noun-kind",
    ["joined"],
    "Which is a compound noun: bedroom, bedding or reading?",
    [
      tell("A compound noun is two whole words, joined into one. Cut it and look.", "bed | room"),
      tryOut("Which one gives two words that can stand alone?", [
        card("bedding", false, "'Bed' can stand alone. But '-ing' is only an ending."),
        card("bedroom", true, "Yes: 'bed' and 'room'."),
        card("reading", false, "'Read' can stand alone, but '-ing' cannot."),
      ]),
      tell("Small endings are no words.", "-y, -ing, -ful, -er: only endings"),
      tell("Now you. Cut each word. Can both pieces stand alone?"),
    ],
    [
      tell(
        "Another way: explain the word with its two parts.",
        "a bedroom is a [room] with a [bed]",
      ),
      tryOut("Which of these can you explain like that?", [
        card("a teapot", true, "Yes: a pot for tea. Two naming words became one."),
        card("sleepy", false, "You want to sleep. There is no second word in it."),
      ]),
      tell("Now you. Can you explain the word with two smaller words? Are both in it?"),
    ],
  ),
  older(
    "tense-name",
    ["one"],
    "'The frogs were croaking all night.' Is that the simple past tense?",
    [
      tell("Find the whole verb first, with its helper.", "The frogs [were croaking] all night."),
      tryOut("What do you see?", [
        card("a helper and -ing", true, "Yes. So it is a continuous tense, not a simple one."),
        card("only one verb", false, "'Were' belongs to the verb too."),
      ]),
      tell(
        "No -ing, and no has, have or had? Then it is a simple tense.",
        "croak, croaks → simple present",
        "croaked, slept → simple past",
        "will croak → simple future",
      ),
      tell(
        "A form of 'be' with -ing? Then it is a continuous tense. The helper gives the time.",
        "am, is, are croaking → present continuous",
        "was, were croaking → past continuous",
        "will be croaking → future continuous",
      ),
      tell("'All night' or 'every day' can go with more than one tense. So trust the verb."),
      tell("Now you. Find the whole verb. Is there -ing? Which time does it show?"),
    ],
    [
      tell(
        "Another way: say it in other times. Which line looks like your sentence?",
        "Every night they croak.",
        "Last night they croaked.",
        "Tomorrow they will croak.",
        "Listen! They are croaking.",
      ),
      tryOut("'They were croaking.' Which two lines is it a mix of?", [
        card(
          "the second and the fourth",
          true,
          "It is over, as in line 2, with -ing as in line 4.",
        ),
        card("the first and the third", false, "Look for -ing, and for something that is over."),
      ]),
      tell("Now you. Which line, or which two together, has the same kind of verb?"),
    ],
  ),
  older(
    "join-sentences",
    ["one"],
    "Join: 'The hill was steep.' 'We reached the top.'",
    [
      tell(
        "Three things must be right: both parts, one sentence only, and a joining word that makes sense.",
        "[The hill was steep.]  [We reached the top.]",
      ),
      tryOut("Which one has all three?", [
        card("The hill was steep we reached the top.", false, "Both parts, but no joining word."),
        card("Although the hill was steep.", false, "We still wait. The other part is gone."),
        card(
          "We reached the top although the hill was steep.",
          true,
          "Both parts, and it makes sense.",
        ),
        card(
          "The hill was steep, or we reached the top.",
          false,
          "'Or' gives a choice. There is none.",
        ),
      ]),
      tell(
        "Then look at the joining word. Which kind of sentence do you need?",
        "and, but, or, so → compound",
        "because, when, although, if → complex",
      ),
      tell(
        "Now you. Are both parts there, in one sentence? Does the joining word fit, and is it the right kind?",
      ),
    ],
    [
      tell("Another way: pull each answer apart again. Do you get both sentences back?"),
      tryOut("Pull apart: 'We reached the top although the hill.' What do you get?", [
        card("both sentences", false, "What about the hill? 'Was steep' is gone."),
        card("one sentence and a bit", true, "So this answer cannot be right."),
      ]),
      tell(
        "Compound or complex? Move the part with the joining word to the front.",
        "Although the hill was steep, we won. → works: complex",
        "But we won, the hill was steep. → does not: compound",
      ),
      tell(
        "Now you. One sentence, both parts? Does it make sense? Then move the joining word's part to the front.",
      ),
    ],
  ),
  older(
    "capitals",
    ["sentence"],
    "Which one is right: 'In June we saw Ouma Sannie.' or 'In june we ...'?",
    [
      tell(
        "Walk through the sentence. Stop at each word: first word, or special name?",
        "[I]n [J]une we saw [O]uma [S]annie.",
      ),
      tryOut("Which sentence has no capital too few, and none too many?", [
        card("In june we saw Ouma Sannie.", false, "Months have special names: June."),
        card("In June We Saw Ouma Sannie.", false, "'We' and 'saw' are not names."),
        card("In June we saw Ouma Sannie.", true, "The first word, the month and the name."),
      ]),
      tell(
        "Two that are easy to miss:",
        "I, when you speak of yourself",
        "Ouma or Uncle, as part of somebody's name",
      ),
      tell("Now you. First word? Special name? Every other word gets a small letter."),
    ],
    [
      tell(
        "Another way: put the sentences under each other. Look only where they differ.",
        "In [june] we saw Ouma Sannie.",
        "In [June] we saw Ouma Sannie.",
      ),
      tryOut("Here only one word differs. Which one is right?", [
        card("june", false, "It is the name of a month."),
        card("June", true, "Yes. So cross out the whole first sentence."),
      ]),
      tell("Now you. Find a word that differs. Cross out what is wrong. Go on to the next word."),
    ],
  ),
  // "Musa said that he was late" has the shape of "Ali said that he was tired": another example.
  {
    kind: "speech-indirect",
    band: "4-7",
    when: saidHeWas,
    prompt: 'The boys said, "We like mangoes." Change it to indirect speech.',
    steps: [
      tell(
        "Now YOU tell what the boys said. You do not copy their words.",
        '"We like mangoes."  →  they ...',
      ),
      tryOut("Which sentence tells it in the right way?", [
        card(
          "The boys said that we like mangoes.",
          false,
          "'We' means the boys. Now it says that you like them too.",
        ),
        card(
          "The boys said that they liked mangoes.",
          true,
          "'We' became 'they', and 'like' became 'liked'. No quotation marks.",
        ),
        card(
          "The boys said, they liked mangoes.",
          false,
          "The comma is for their own words. Use 'that', or nothing.",
        ),
      ]),
      tell(
        "Check three things: who, the verb, and the marks.",
        "I → [he] or [she],  we → [they]",
        "am → [was],  are → [were],  like → [liked]",
        '" "  →  [that]',
      ),
      tell(
        "Now you. Who is speaking? Change 'I' or 'we' first, then the verb. Then look at the marks.",
      ),
    ],
    another: [
      tell("Another way: be the messenger. The boys told you this. Tomorrow you tell a friend."),
      tryOut("What do you say to your friend?", [
        card("We like mangoes.", false, "Your friend thinks that you are one of them."),
        card(
          "They liked mangoes.",
          true,
          "Now it is clear who. Put 'The boys said that' in front.",
        ),
      ]),
      tell("Now you. Be the messenger. How would you tell it a day later?"),
    ],
  },
  older(
    "pronoun-kind",
    ["one"],
    "'Something fell off the roof.' What kind of pronoun is 'something'?",
    [
      tell("Ask what the word does in the sentence.", "[Something] fell off the roof."),
      tryOut("Do you know now what fell?", [
        card("No, it can be anything.", true, "So this word names no certain thing."),
        card("Yes, the speaker points at it.", false, "Then we say 'that' or 'these'."),
        card("Yes, it tells who owns it.", false, "For that we say 'mine' or 'yours'."),
      ]),
      tell(
        "Each kind has its own work.",
        "I, we, you → a certain person: personal",
        "mine, yours → the owner: possessive",
        "that, these → points: demonstrative",
        "something, anyone → no certain one: indefinite",
      ),
      tell(
        "Two more kinds: one asks, and one goes back to the same person.",
        "Which fell? → interrogative",
        "I hurt myself. → reflexive",
      ),
      tell("Now you. What does your pronoun do: point, own, ask, or something else?"),
    ],
    [
      tell("Another way: act the word. What do your hands do?"),
      tryOut("Say: 'These are ripe.' What do your hands do at 'these'?", [
        card("They hold on to what is mine.", false, "That goes with 'mine'."),
        card("They go up: I don't know who.", false, "That goes with 'anyone'."),
        card("They point.", true, "Yes. So it is a demonstrative: it shows which ones."),
      ]),
      tell(
        "Careful: if the noun stands right after it, the word is an adjective.",
        "These are ripe. → pronoun",
        "These plums are ripe. → adjective",
      ),
      tell(
        "Now you. Act your word. Do your hands point, hold or go up? Or is it a certain person?",
      ),
    ],
  ),
  older(
    "speaker-trick",
    ["answer"],
    "'Who likes a dirty classroom?' Why does the speaker ask this?",
    [
      tell(
        "Be in the hall. The speaker asks it, and goes on speaking.",
        "Who likes a dirty classroom?",
      ),
      tryOut("What does the speaker want from you?", [
        card("your name", false, "Nobody writes down names here."),
        card("that you think: nobody!", true, "You know the answer already. That is the trick."),
        card("a long answer", false, "The speaker does not even wait for one."),
      ]),
      tell("So it looks like a question, but it works like a strong opinion."),
      tell("Now you. Does the speaker wait for an answer, or do you already know it?"),
    ],
    [
      tell("Another way: take the question mark away. Say what the speaker really means."),
      tryOut("What does 'Who likes a dirty classroom?' really say?", [
        card("Nobody likes a dirty classroom.", true, "Yes. The same idea, as a statement."),
        card("I want to know who likes it.", false, "Then the speaker would wait and listen."),
      ]),
      tell("Now you. Can you say it as a statement, and keep the meaning?"),
    ],
  ),
  older(
    "speaker-trick",
    ["again"],
    "'Read at home. Read on the bus. Read in bed.' What does the speaker do?",
    [
      tell(
        "Read it aloud. Listen to how each sentence starts.",
        "Read at home. Read on the bus. Read in bed.",
      ),
      tryOut("Which word do you hear three times?", [
        card("bed", false, "You hear that only once, at the end."),
        card("read", true, "Yes. The speaker does it on purpose, so that it stays in your head."),
        card("home", false, "You hear that only once."),
      ]),
      tell("Now you. What do you hear again and again? Which answer is the name for that?"),
    ],
    [
      tell(
        "Another way: say it in one short sentence, and compare.",
        "Read at home, on the bus and in bed.",
      ),
      tryOut("What did it lose?", [
        card("its strong beat", true, "Yes. The same word, like a drum, made it strong."),
        card("its meaning", false, "It still tells you where to read."),
      ]),
      tell("Now you. Say yours in one short sentence. What did the speaker do to make it strong?"),
    ],
  ),
  older(
    "order-signs",
    ["one"],
    "Put the sentences about the kite in order.",
    [
      tell(
        "Some words show the place of a sentence.",
        "start: First, or a sentence that tells the topic",
        "middle: Second, Next, Then, After that",
        "end: Finally, At last, For these reasons",
      ),
      inOrder("Put these in order. Look at the first words.", [
        card("We made a kite.", true, "This tells the topic. Now we know what it is about."),
        card(
          "First, we tied two sticks.",
          true,
          "'First' is the first step.",
          "What is it about? Start with the topic.",
        ),
        card(
          "Then we glued paper on them.",
          true,
          "'Them' stands for the sticks, so the sticks come before.",
          "Who are 'them'? Something must come before this.",
        ),
        card(
          "At last it could fly.",
          true,
          "'At last' closes the paragraph.",
          "This is the end. Something must happen first.",
        ),
      ]),
      tell("'Next' and 'then' can look alike. Ask which step needs the other one."),
      tell("Now you. Find the start and the end. Then ask what each middle step needs."),
    ],
    [
      tell("Another way: look for small words that point back.", "Then we glued paper on [them]."),
      tryOut("Can this sentence stand first?", [
        card("No: who are 'them'?", true, "Right. The sticks must be named before it."),
        card("Yes, it can.", false, "A reader would ask: glued paper on what?"),
      ]),
      tell("Now you. Look for it, he, them, this or these. None? Ask what must happen first."),
    ],
  ),
];

export const ENG_MORE_LESSONS: WordLesson[] = mixed([
  ...sounds,
  ...wordsLessons,
  ...small,
  ...sentences,
  ...grammar,
]);
