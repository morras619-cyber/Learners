/**
 * DRAFT English lessons for the concepts of kinds-grammar.ts, not yet read by a teacher. Each one
 * teaches a test on an example of its own (never the child's question) that also works next time.
 */
import type { Ask } from "./kinds";
import { asks } from "./kinds-language";
import { card, keep, mixed, tell, tryOut, type WordLesson } from "./lesson";
import { ABSTRACT_AGAIN, SEMICOLON_AGAIN } from "./second-eng-en";

const not = (rule: (q: Ask) => boolean) => (q: Ask) => !rule(q);

// ---- marks
const comma: WordLesson[] = [
  {
    kind: "comma",
    band: "4-7",
    prompt: "'Mia packed socks shirts and shoes.' Where does the comma go?",
    when: asks("list"),
    steps: [
      tell(
        "First find the things in the list. How many are there?",
        "Mia packed [socks] [shirts] and [shoes].",
      ),
      keep("Mia packed socks shirts and shoes.", "Where does a comma do its job?", [
        card(
          "Mia packed socks, shirts and shoes.",
          true,
          "It stands between two things. 'And' already parts the last two.",
        ),
        card(
          "Mia packed, socks shirts and shoes.",
          false,
          "This comma parts 'packed' from the list. Socks and shirts still run together.",
        ),
        card(
          "Mia packed socks shirts, and shoes.",
          false,
          "Socks and shirts still run together. The comma belongs between those two.",
        ),
      ]),
      tell(
        "In a list, a comma does the work of 'and'. Say 'and' there to test it.",
        "socks [and] shirts and shoes",
        "socks[,] shirts and shoes",
      ),
      tell("Now you. Could you say 'and' where each comma stands? Then it is in the right place."),
    ],
  },
  {
    kind: "comma",
    band: "4-7",
    prompt: "'Zodwa your shoe is loose.' Where does the comma go?",
    when: asks("call"),
    steps: [
      tell(
        "First you call someone. Then comes your message. Find where the message starts.",
        "[Zodwa] + [your shoe is loose]",
      ),
      keep("Zodwa your shoe is loose.", "Where is the small wait?", [
        card(
          "Zodwa, your shoe is loose.",
          true,
          "You call her, you wait, and then the whole message follows.",
        ),
        card(
          "Zodwa your shoe, is loose.",
          false,
          "Now the message itself is cut in two. It must stay in one piece.",
        ),
        card("Zodwa your, shoe is loose.", false, "'Your shoe' belongs together. Never cut it."),
      ]),
      tell("'Yes' and 'no' in front of a message work the same way.", "[No,] that is not my hat."),
      tell("Now you. What comes before the message? The comma stands right after it."),
    ],
  },
];
const colon: WordLesson = {
  kind: "colon",
  band: "4-7",
  prompt: "'Pack two things a towel and a cap.' Where does the colon go?",
  steps: [
    tell(
      "A colon says: here it comes! What stands before it must make sense alone.",
      "[Pack two things]: ...",
    ),
    keep("Pack two things a towel and a cap.", "Read up to the colon and stop. Which one works?", [
      card(
        "Pack two things: a towel and a cap.",
        true,
        "'Pack two things' makes sense. Then the colon shows which things.",
      ),
      card(
        "Pack: two things a towel and a cap.",
        false,
        "After the colon you now read 'two things a towel'. That runs together.",
      ),
      card(
        "Pack two things a towel: and a cap.",
        false,
        "The list has already started. The colon comes before the first thing in it.",
      ),
    ]),
    tell(
      "After a colon there can also be one piece of news.",
      "Lwazi had one wish[:] he wanted a dog.",
    ),
    tell("Now you. Stop at the colon. Does the first part make sense? Is the list or news next?"),
  ],
};
const semicolon: WordLesson = {
  kind: "semicolon",
  band: "4-7",
  prompt: "'The bell rang we ran outside.' Where does the semicolon go?",
  steps: [
    tell(
      "A semicolon joins two sentences. Each side must be able to stand alone.",
      "[one sentence] ; [one sentence]",
    ),
    keep("The bell rang we ran outside.", "Test both sides. Which one works?", [
      card(
        "The bell rang; we ran outside.",
        true,
        "'The bell rang' can stand alone, and so can 'We ran outside'.",
      ),
      card(
        "The bell; rang we ran outside.",
        false,
        "'The bell' is not a sentence yet. What did the bell do?",
      ),
      card(
        "The bell rang we; ran outside.",
        false,
        "'Ran outside' is not a sentence. It does not say who ran.",
      ),
    ]),
    tryOut("Which other mark could stand in the same place?", [
      card(
        "a full stop",
        true,
        "Yes, because both sides are sentences. The semicolon shows that they belong together.",
      ),
      card("a comma", false, "A comma alone is too weak to join two whole sentences."),
      card("a question mark", false, "Nobody is asking anything here."),
    ]),
    tell("Now you. Put a full stop in its place. Do you get two good sentences?"),
  ],
  another: SEMICOLON_AGAIN,
};

// ---- kinds of words
const fourQuestions = tell(
  "Ask four questions. The one the adverb answers is its kind.",
  "How? → manner",
  "Where? → place",
  "When? → time",
  "How much? → degree",
);
const adverbEnd = tell("Now you. How, where, when or how much? Which question does it answer?");
const adverbKind: WordLesson[] = [
  {
    kind: "adverb-kind",
    band: "4-7",
    prompt: "'Lwazi whispered softly.' What kind of adverb is 'softly'?",
    when: not(asks("manner")),
    steps: [
      fourQuestions,
      keep("Lwazi whispered softly.", "Which question does 'softly' answer?", [
        card(
          "How did he whisper?",
          true,
          "Softly. That is the way he did it. It tells the manner.",
        ),
        card("Where did he whisper?", false, "'Softly' is not a place. 'Indoors' would be."),
        card("When did he whisper?", false, "'Softly' does not tell the time. 'Later' would."),
      ]),
      tell(
        "Change the adverb and the question changes too.",
        "He whispered [indoors]. → Where?",
        "He whispered [later]. → When?",
        "He whispered [quite] softly. → How much?",
      ),
      adverbEnd,
    ],
  },
  {
    kind: "adverb-kind",
    band: "4-7",
    prompt: "'Lwazi played indoors.' What kind of adverb is 'indoors'?",
    when: asks("manner"),
    steps: [
      fourQuestions,
      keep("Lwazi played indoors.", "Which question does 'indoors' answer?", [
        card("Where did he play?", true, "Indoors. It tells the place."),
        card("How did he play?", false, "'Indoors' does not tell the way he did it. 'Well' would."),
        card("When did he play?", false, "'Indoors' does not tell the time. 'Later' would."),
      ]),
      adverbEnd,
    ],
  },
];
const boxTest = tell(
  "A noun names something. Think of a very big box. Can this thing go in?",
  "It can go in → concrete noun",
  "It can never go in → abstract noun",
);
const abstractNoun: WordLesson = {
  kind: "abstract-noun",
  band: "4-7",
  prompt: "Which one is an abstract noun: 'anger', 'hammer' or 'angry'?",
  steps: [
    boxTest,
    tryOut("Which one names something you can never put in the box?", [
      card("anger", true, "'Anger' is the name of a feeling. Nobody can pick it up. Abstract."),
      card("hammer", false, "A hammer goes in the box. You can hold it, so it is concrete."),
      card(
        "angry",
        false,
        "You cannot hold it, but it is not a name. It describes someone: an angry man.",
      ),
    ]),
    tryOut("So how do you know that 'anger' is a noun at all?", [
      card("I can say 'his anger'.", true, "It works after 'his' or 'the': the name of a thing."),
      card(
        "It is about a feeling.",
        false,
        "'Angry' is about a feeling too, but 'his angry' does not work alone.",
      ),
    ]),
    tell("Now you. Is it a name? Then ask: could it ever go in the box?"),
  ],
  another: ABSTRACT_AGAIN,
};
const countNoun: WordLesson = {
  kind: "count-noun",
  band: "4-7",
  prompt: "Which one can you count: 'milk', 'plate' or 'luggage'?",
  when: not(asks("much")),
  steps: [
    tell(
      "Put 'one' and 'two' in front of the word. Listen: do people say that?",
      "one ..., two ...",
    ),
    tryOut("Which one works?", [
      card("one plate, two plates", true, "You can point at each one. 'Plate' is countable."),
      card(
        "one milk, two milks",
        false,
        "You do not count milk itself. You count cups or litres of it.",
      ),
      card(
        "one luggage, two luggages",
        false,
        "We say 'two bags'. 'Luggage' is a word for all of it together.",
      ),
    ]),
    tell(
      "An uncountable noun needs a helper before you can count.",
      "two [litres of] milk",
      "two [pieces of] luggage",
    ),
    tell("Now you. Say 'two' in front of each word. Does it work without a helper?"),
  ],
};
const helperVerb: WordLesson = {
  kind: "helper-verb",
  band: "4-7",
  prompt: "'Lwazi can kick the ball.' Which verb is the main verb?",
  when: not(asks("link")),
  steps: [
    tell(
      "Two verbs work together here. One names the action. The other only helps.",
      "Lwazi [can] [kick] the ball.",
    ),
    keep("Lwazi can kick the ball.", "Act it out. Which word are you doing?", [
      card("kick", true, "You can act it out. It names the action, so it is the main verb."),
      card("can", false, "How would you act out 'can'? It only helps 'kick'. A helping verb."),
      card("ball", false, "That is a thing, not something you do."),
    ]),
    tell(
      "The helper stands in front. The main verb still names the action.",
      "He [is] kicking.",
      "He [has] kicked.",
      "He [will] kick.",
    ),
    tell("Now you. Which verb names the action? The one in front of it is the helper."),
  ],
};
const finiteVerb: WordLesson = {
  kind: "finite-verb",
  band: "4-7",
  prompt: "'Lwazi hopes to win.' Which verb is the finite verb?",
  steps: [
    tell(
      "Say the sentence again, but about last year. Watch which verb changes.",
      "Now: Lwazi hopes to win.",
      "Last year: Lwazi hoped to win.",
    ),
    keep("Lwazi hopes to win.", "Which verb changed?", [
      card("hopes", true, "'Hopes' became 'hoped'. The verb that shows the time is finite."),
      card("to win", false, "It stayed 'to win' both times. With 'to' it is the infinitive."),
      card("Lwazi", false, "He is the one who hopes: the subject. We are looking for a verb."),
    ]),
    tell(
      "It also changes with who does it. The infinitive never does.",
      "Lwazi [hopes] to win.",
      "They [hope] to win.",
    ),
    tell("Now you. Change the time. The verb that changes is finite. 'To' shows the infinitive."),
  ],
};

// ---- what somebody said
const told: WordLesson[] = [
  {
    kind: "told",
    band: "4-7",
    prompt: 'Lwazi asked, "Where is my hat?" Which is the indirect (reported) speech?',
    when: asks("question-word"),
    steps: [
      tell(
        "Now YOU tell what he asked. You are not asking, so it is not a question any more.",
        '"Where is my hat?" → where his hat was',
      ),
      tryOut("Which one tells it?", [
        card(
          "Lwazi asked where his hat was.",
          true,
          "'My' became 'his', the hat comes before the verb, and 'is' became 'was'.",
        ),
        card(
          "Lwazi asked where is his hat.",
          false,
          "'Where is' still has the order of a question. Put the hat first.",
        ),
        card(
          "Lwazi asked where my hat was.",
          false,
          "Now it is your hat! 'My' was Lwazi, so it becomes 'his'.",
        ),
      ]),
      tell(
        "Check three things: whose, the order, and the end.",
        "my → [his]",
        "where [his hat] was",
        "a full stop, no question mark",
      ),
      tell("Now you. After the question word: first who or what, then the verb."),
    ],
  },
  {
    kind: "told",
    band: "4-7",
    prompt: 'Lwazi asked, "Is the shop open?" Which is the indirect (reported) speech?',
    when: asks("yes-no"),
    steps: [
      tell(
        "Can the answer be yes or no? Then the word 'if' joins the two parts.",
        "Lwazi asked + [if] + ...",
      ),
      tryOut("Which one tells it?", [
        card(
          "Lwazi asked if the shop was open.",
          true,
          "'If' joins the parts, 'the shop' comes first, and 'is' became 'was'.",
        ),
        card("Lwazi asked is the shop open.", false, "Nothing joins the two parts. It needs 'if'."),
        card(
          "Lwazi asked if was the shop open.",
          false,
          "'If' is there, but 'was the shop' still has the order of a question.",
        ),
      ]),
      tell("Now you. Find 'if'. Then who or what comes first, and the verb after it."),
    ],
  },
  {
    kind: "told",
    band: "4-7",
    prompt: 'The guard said, "Close the gate." Which is the indirect (reported) speech?',
    when: asks("order"),
    steps: [
      tell(
        "This is an order. You tell who got the order, and what to do.",
        "told + [who] + [to do what]",
      ),
      tryOut("Which one tells it?", [
        card(
          "The guard told us to close the gate.",
          true,
          "'Told us' says who got the order. 'To close' says what to do.",
        ),
        card(
          "The guard told us to closed the gate.",
          false,
          "'Told' already shows the past. After 'to' the verb stays plain.",
        ),
        card(
          "The guard said close the gate.",
          false,
          "These are still the guard's own words, with the marks left out.",
        ),
      ]),
      tell("Now you. Who got the order? Then 'to' and the plain verb."),
    ],
  },
];
const swapWord: WordLesson = {
  kind: "swap-word",
  band: "4-7",
  prompt: "'Zanele and Lwazi play chess.' Which pronoun can take their place?",
  steps: [
    tell(
      "Put the names away. Who is in the group? Is the speaker one of them?",
      "[Zanele and Lwazi] play chess.",
    ),
    keep("___ play chess.", "The speaker is not in this group. Which word fits?", [
      card("They", true, "You talk about other people, more than one: they."),
      card(
        "Them",
        false,
        "'Them play chess' does not work. 'Them' comes after a verb: I see them.",
      ),
      card("She", false, "'She' is one person. Here there are two."),
    ]),
    tell(
      "With 'and I' the speaker is in the group too. Then another word is needed.",
      "Zanele and [I] play chess.",
    ),
    tell("Now you. Is the speaker in the group? Try your word in front of the verb."),
  ],
};

export const GRAMMAR_LESSONS_EN: WordLesson[] = mixed([
  ...comma,
  colon,
  semicolon,
  ...adverbKind,
  abstractNoun,
  countNoun,
  helperVerb,
  finiteVerb,
  ...told,
  swapWord,
]);
