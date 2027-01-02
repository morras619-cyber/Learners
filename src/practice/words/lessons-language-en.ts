/**
 * DRAFT English lessons for the language concepts of Grades 4 to 7 (kinds-language.ts), not yet
 * read by a teacher. In each lesson the child tries a test on an example of its own (never the
 * child's question) and can use that same test next time.
 */
import type { Ask } from "./kinds";
import { asks } from "./kinds-language";
import {
  card,
  inOrder,
  inTheText,
  keep,
  mixed,
  tell,
  tryOut,
  type Card,
  type WordLesson,
  type WordStep,
} from "./lesson";

const young = (q: Ask) => q.grade <= 5;
const older = (q: Ask) => q.grade >= 6;
/** Every one of these must hold. */
const both =
  (...rules: ((q: Ask) => boolean)[]) =>
  (q: Ask) =>
    rules.every((r) => r(q));

// ---- figures of speech: the example is never the figure the child must find
const askSimile = asks("name simile", "find simile");
const askOther = (q: Ask) => !askSimile(q);
const figureTests: WordStep = tell(
  "Three questions find it. Start at the top. Stop at the first yes.",
  "Does it compare with [like] or [as]? → simile",
  "Does it say one thing [IS] another? → metaphor",
  "Does a thing [act like a person]? → personification",
);
const figureEnd = tell(
  "Now you. Ask the three questions about each sentence you see. Stop at the first yes.",
);

/** The other way round: from the plain meaning to the picture. */
const plainFirst = (line: string, cards: Card[], ...pictures: string[]): WordStep[] => [
  keep(line, "Another way: say it in plain words first. What does this really tell you?", cards),
  tell("Now look how the picture was added to the plain words.", ...pictures),
  tell("Now you. Find the plain meaning. Then see how the picture was added."),
];
const figure: WordLesson[] = [
  {
    kind: "figure",
    band: "4-7",
    prompt: "'Sizwe ran like the wind.' Which figure of speech is this?",
    when: both(young, askOther),
    steps: [
      figureTests,
      tryOut("'Sizwe ran like the wind.' Test it. What is true here?", [
        card(
          "It compares with 'like'.",
          true,
          "It says how he ran: like the wind. 'Like' holds the two things side by side. Simile.",
        ),
        card(
          "It says he IS the wind.",
          false,
          "He only ran like it. Without 'like', he would be the wind: a metaphor.",
        ),
        card(
          "A thing acts like a person.",
          false,
          "Who runs? Sizwe, and he is a person already. So nothing is acting like one.",
        ),
      ]),
      tryOut("Now we change it. In which one does a thing act like a person?", [
        card(
          "The wind raced Sizwe home.",
          true,
          "Wind cannot run a race. People can. That is personification.",
        ),
        card("Sizwe was the wind.", false, "It says he IS something else. That is a metaphor."),
        card(
          "Sizwe ran as fast as the wind.",
          false,
          "'As fast as' compares. It is still a simile.",
        ),
      ]),
      tell(
        "Watch out: 'like' must compare two things. Here it does not.",
        "Sizwe likes to run.  →  no picture, just true",
      ),
      figureEnd,
    ],
    another: plainFirst(
      "Sizwe ran like the wind.",
      [
        card("Sizwe ran very fast.", true, "That is the plain meaning. 'The wind' is the picture."),
        card("It was windy.", false, "That takes the words too exactly. It is about how he ran."),
      ],
      "ran [like the] wind → simile",
      "[was the] wind → metaphor",
      "the wind [raced] → personification",
    ),
  },
  {
    kind: "figure",
    band: "4-7",
    prompt: "'The old gate groaned when I pushed it.' Which figure of speech is this?",
    when: both(young, askSimile),
    steps: [
      figureTests,
      tryOut("'The old gate groaned.' Test it. What is true here?", [
        card(
          "A thing acts like a person.",
          true,
          "People groan when something is heavy or sore. A gate only makes a noise. Personification.",
        ),
        card(
          "It compares with 'like' or 'as'.",
          false,
          "Look for the words 'like' and 'as'. They are not there.",
        ),
        card(
          "It says the gate IS something else.",
          false,
          "It tells what the gate does. It does not call the gate another thing.",
        ),
      ]),
      tryOut("Now we change it. Which one compares, and shows it with a word?", [
        card(
          "The gate was as noisy as a goose.",
          true,
          "'As noisy as' puts the gate beside a goose. It compares.",
        ),
        card(
          "The gate was a noisy goose.",
          false,
          "It says the gate WAS a goose. No 'as', no 'like'.",
        ),
        card("The gate was very noisy.", false, "This is only true. There is no picture in it."),
      ]),
      figureEnd,
    ],
    another: plainFirst(
      "The old gate groaned.",
      [
        card(
          "The gate made a low noise.",
          true,
          "That is what really happened. The groaning is the picture.",
        ),
        card(
          "The gate was in pain.",
          false,
          "A gate feels nothing. That takes the words too exactly.",
        ),
      ],
      "groaned [like] an old man → simile",
      "[was] an old man → metaphor",
      "the gate [groaned] → personification",
    ),
  },
  {
    kind: "figure",
    band: "4-7",
    prompt: "'The news spread like spilt milk.' Which figure of speech is this?",
    when: both(older, askOther),
    steps: [
      figureTests,
      tryOut("'The news spread like spilt milk.' Which question gets a yes?", [
        card(
          "Does it compare with 'like' or 'as'?",
          true,
          "'Like' puts two things side by side: the news and spilt milk. Simile.",
        ),
        card(
          "Does it say one thing IS another?",
          false,
          "It never says the news is milk. It only spreads in the same way.",
        ),
        card(
          "Does a thing act like a person?",
          false,
          "Milk spreads too, and milk is no person. Nothing here acts like one.",
        ),
      ]),
      tryOut("The same idea, said in other ways. In which one does the news act like a person?", [
        card(
          "The news knocked on every door.",
          true,
          "Knocking is what people do. The news gets hands. Personification.",
        ),
        card(
          "The news was a flood.",
          false,
          "It calls the news something else, without 'like'. Metaphor.",
        ),
        card(
          "Everybody heard the news.",
          false,
          "That is just what happened. There is no picture.",
        ),
      ]),
      tell(
        "'As' and 'like' do not always compare. Check that two different things stand side by side.",
        "[As] I walked home, I heard the news. → no picture",
      ),
      figureEnd,
    ],
    another: plainFirst(
      "The news spread like spilt milk.",
      [
        card("Soon everybody knew.", true, "That is the plain meaning. The milk is the picture."),
        card(
          "Somebody dropped the milk.",
          false,
          "That takes the words too exactly. It is about the news.",
        ),
      ],
      "spread [like] milk → simile",
      "[was] a flood → metaphor",
      "[knocked] on doors → personification",
    ),
  },
  {
    kind: "figure",
    band: "4-7",
    prompt: "'The exam was a mountain.' Which figure of speech is this?",
    when: both(older, askSimile),
    steps: [
      figureTests,
      tryOut("'The exam was a mountain.' Which question gets a yes?", [
        card(
          "Does it say one thing IS another?",
          true,
          "It calls the exam a mountain. We know it is not one, but both are hard to get over. Metaphor.",
        ),
        card(
          "Does it compare with 'like' or 'as'?",
          false,
          "Read it again. There is no 'like' and no 'as' between the exam and the mountain.",
        ),
        card(
          "Does a thing act like a person?",
          false,
          "A mountain is not a person, and the exam does nothing here.",
        ),
      ]),
      tryOut("Change it. Which one now shows the comparing with a word?", [
        card(
          "The exam felt like a mountain.",
          true,
          "Now 'like' stands between the two things. The picture stayed, the way of saying it changed.",
        ),
        card(
          "The exam stared at me.",
          false,
          "Staring is what a person does. That is personification.",
        ),
        card("I would like an easy exam.", false, "This 'like' means want. It compares nothing."),
      ]),
      figureEnd,
    ],
    another: plainFirst(
      "The exam was a mountain.",
      [
        card(
          "The exam was very hard.",
          true,
          "That is the plain meaning. The mountain is the picture.",
        ),
        card(
          "We wrote it on a hill.",
          false,
          "That takes the words too exactly. It is about how the exam felt.",
        ),
      ],
      "felt [like] a mountain → simile",
      "[was] a mountain → metaphor",
      "the exam [stared] at me → personification",
    ),
  },
];

// ---- the meaning of a word in a text
/** The word is asked as it is used here: it may have another meaning the child knows better. */
const twoMeanings = both(older, (q) => /\bhere\b|in this sentence|mean in '/i.test(q.prompt));
const wordMeaning: WordLesson[] = [
  {
    kind: "word-meaning",
    band: "4-7",
    prompt: "What does 'clutched' mean?",
    when: (q) => !twoMeanings(q),
    steps: [
      tell("Cover the word you do not know. Read what is around it.", "Gogo [ ... ] her bag."),
      inTheText("Which sentence shows best what Gogo did with her bag?", [
        card("The taxi was very full.", false, "It tells why she was careful, not what she did."),
        card("Gogo clutched her bag.", false, "The word itself is here. Now find help around it."),
        card(
          "Nobody could pull it from her hands.",
          true,
          "So the bag was in her hands, and it stayed there. That is your clue.",
        ),
      ]),
      tryOut(
        "Put each meaning in the gap. Does it fit the clue too?",
        [
          card("held tightly", true, "Nobody could pull it away. It fits the clue."),
          card(
            "opened",
            false,
            "The sentence is fine, but it does not fit the clue. An open bag is not safe.",
          ),
          card("lost", false, "Then it was not in her hands any more. The clue says it was."),
        ],
        "Gogo ___ her bag.",
      ),
      tell(
        "Two tests for a meaning.",
        "1. Does it fit [in the sentence]?",
        "2. Does it fit [the clue]?",
      ),
      tell("Now you. Find your clue. Then put each answer in the place of the word."),
    ],
    another: [
      tryOut("Another way: act it. You are Gogo in the full taxi. What do your hands do?", [
        card(
          "They hold on to the bag.",
          true,
          "Feel it: your fingers close. Now say in your own words what you did.",
        ),
        card(
          "They wave to a friend.",
          false,
          "Then the bag hangs loose. But nobody could pull it away.",
        ),
        card(
          "They look for money.",
          false,
          "Then the bag is open. That is not safe in a full taxi.",
        ),
      ]),
      tell("Your own words are already the meaning.", "my hands [held on] → clutched"),
      tell(
        "Now you. Read around your word. Picture it. Say it in your own words. Which answer comes nearest?",
      ),
    ],
  },
  {
    kind: "word-meaning",
    band: "4-7",
    prompt: "What does 'sound' mean here?",
    when: twoMeanings,
    steps: [
      tell(
        "You may know a word and still be caught. Many words have more than one meaning.",
        "Amahle's plan was [sound].",
      ),
      inTheText("Which part of the text tells you what they thought of the plan?", [
        card(
          "Amahle drew a plan for the new hall.",
          false,
          "It tells what she made, not if it was good.",
        ),
        card("The builder checked it twice.", false, "Close. He tested it. But what did he find?"),
        card(
          "He trusted it and began to build.",
          true,
          "He would only build with a plan he could trust. That is your clue.",
        ),
      ]),
      tryOut(
        "Put each meaning in the gap. Which one fits the clue?",
        [
          card("safe to use", true, "A builder can trust a plan like that. It fits."),
          card("a noise", false, "You know that meaning. But a plan makes no noise."),
          card("too hard", false, "Then he would not start to build."),
        ],
        "It was ___.",
      ),
      tell(
        "So the meaning you know best can be a trap. Let the text decide.",
        "fits the [sentence] and fits the [clue]",
      ),
      tell("Now you. Read what is around your word. Then try each answer in its place."),
    ],
    another: [
      tryOut(
        "Another way: find the same 'sound' somewhere else. Which sentence uses it like our plan?",
        [
          card(
            "The bridge is old, but it is sound.",
            true,
            "You can trust the bridge, like the plan. The same meaning.",
          ),
          card("A loud sound woke me.", false, "Here it is something you hear. A plan is not."),
          card("Sound the alarm!", false, "Here it is something you do. A plan is not."),
        ],
      ),
      tell(
        "One word can mean different things. See what stands with it.",
        "a sound [plan], a sound [bridge] → safe to trust",
        "a loud [sound] → you hear it",
      ),
      tell(
        "Now you. Say another sentence with your word. Same meaning there? If not, trust the text, not your sentence.",
      ),
    ],
  },
];

// ---- what a sentence does
const sentenceJob: WordLesson[] = [
  {
    kind: "sentence-job",
    band: "4-7",
    prompt: "Somebody took my ruler. What kind of sentence is each one?",
    steps: [
      tell(
        "Say it aloud and ask: what must the listener do?",
        "[answer] it → question",
        "[do] it → command (imperative)",
        "[feel] it with me, or watch out → exclamation",
        "just [know] it → statement",
      ),
      tryOut("The marks are gone. Which one waits for an answer?", [
        card(
          "Who took my ruler",
          true,
          "You must give a name. It is a question, so it ends with ?",
        ),
        card(
          "I wonder who took it",
          false,
          "'Who' is there, but I only tell you what I think. It is a statement.",
        ),
        card("Bring my ruler back", false, "You must do something, not answer. It is a command."),
      ]),
      tryOut("Which one bursts out with a strong feeling?", [
        card(
          "How heavy this bag is",
          true,
          "You hear the feeling, and nobody must answer. It is an exclamation: it ends with !",
        ),
        card(
          "How heavy is this bag",
          false,
          "Now 'is' comes before 'this bag': somebody must answer. That is a question.",
        ),
        card("This bag is heavy", false, "It just tells you something. That is a statement."),
      ]),
      tell(
        "'Please' does not make a question. It makes a command polite.",
        "Please sharpen your pencil. → you must [do] it",
      ),
      tell("Now you. Say it aloud. Must the listener answer, do, feel or just know?"),
    ],
    another: [
      tell("Another way: be the listener. What would you do or say back?"),
      tryOut("Somebody says: 'Open your books.' What do you do?", [
        card(
          "I open my book.",
          true,
          "You do something, and you need not speak. So it was a command.",
        ),
        card(
          "I say: 'Yes, I did.'",
          false,
          "That answers 'Did you open it?', and that is a question.",
        ),
        card("I say: 'Oh, I see.'", false, "You say that when somebody only tells you something."),
      ]),
      tell("Now you. Listen to your sentence. What would you do or say back?"),
    ],
  },
];

// ---- the verb and the time word
const time = (e: {
  side: string;
  prompt: string;
  word: string;
  line: string;
  frame: string;
  verbs: Card[];
  rule: WordStep;
  frame2: string;
  days: Card[];
}): WordLesson => ({
  kind: "time-verb",
  band: "4-7",
  prompt: e.prompt,
  when: asks(e.side),
  steps: [
    tell("One word tells you when. Find it first.", e.word, e.line),
    tryOut("Try each verb. Does it go with that time?", e.verbs, e.frame),
    e.rule,
    tell("Now you. Find the time word. Then say the sentence with each verb."),
  ],
  another: [
    tryOut("Another way: start from the verb. Which time can go with it?", e.days, e.frame2),
    tell("The time and the verb must tell the same story."),
    tell("Now you. Which verb tells the same time as your time word?"),
  ],
});
const timeVerb: WordLesson[] = [
  time({
    side: "past",
    prompt: "Last Sunday we ___ ginger beer.",
    word: "[Last Sunday] we ... ginger beer.",
    line: "[over] ← now → still to come",
    frame: "Last Sunday we ___ ginger beer.",
    verbs: [
      card("drink", false, "'We drink' tells what we usually do. Last Sunday is over."),
      card("drank", true, "It is over, and 'drank' is the past form of 'drink'."),
      card("will drink", false, "'Will' is for a day that must still come. Sunday is behind us."),
      card(
        "drinked",
        false,
        "Good thinking: many verbs take -ed. But 'drink' has its own past form.",
      ),
    ],
    rule: tell(
      "Many verbs take -ed. Others change inside, or stay the same.",
      "cook → cook[ed]",
      "drink → dr[a]nk",
      "cut → cut",
      "break → broke (but 'broken' needs a helper: has broken)",
    ),
    frame2: "___ we drank ginger beer.",
    days: [
      card("Two days ago", true, "Two days ago is over, and so is 'drank'. They agree."),
      card("Next Sunday", false, "Next Sunday is still to come, but 'drank' is over. They clash."),
      card("Later this week", false, "That still has to come. 'Drank' is over."),
    ],
  }),
  time({
    side: "future",
    prompt: "Next month Gogo ___ a new stove.",
    word: "[Next month] Gogo ... a new stove.",
    line: "over ← now → [still to come]",
    frame: "Next month Gogo ___ a new stove.",
    verbs: [
      card("bought", false, "'Bought' is over. Next month still has to come."),
      card("will buy", true, "'Will' points to what must still come. After it the verb is plain."),
      card("will buys", false, "'Will' is right. But after 'will' the verb is plain, with no s."),
      card("buying", false, "Alone it is not enough. A word like 'is' must stand before it."),
    ],
    rule: tell(
      "For what must still come: 'will' and then the plain verb.",
      "[will] + buy",
      "[will] + cook",
    ),
    frame2: "___ Gogo will buy a new stove.",
    days: [
      card("Next winter", true, "Next winter still has to come, and 'will' points there too."),
      card("Yesterday", false, "Yesterday is over. 'Will' points the other way."),
      card("Last month", false, "That is over. Then we say: Gogo bought one."),
    ],
  }),
  time({
    side: "now",
    prompt: "Look! The goat ___ the washing.",
    word: "[Look!] The goat ... the washing.",
    line: "over ← [while I am talking] → still to come",
    frame: "Look! The goat ___ the washing.",
    verbs: [
      card("ate", false, "'Ate' is over. But I call you while it still happens."),
      card("is eating", true, "It happens while I speak: 'is' and then the verb with -ing."),
      card("eating", false, "Half of it is there. The helper 'is' is still missing."),
    ],
    rule: tell(
      "While it happens you need two parts. The helper fits who does it.",
      "the goat [is] eat[ing]",
      "the goats [are] eat[ing]",
    ),
    frame2: "___ the goat is eating the washing.",
    days: [
      card("At this moment", true, "At this moment it goes on, just like 'is eating'."),
      card("Last night", false, "Last night is over. 'Is eating' still goes on."),
    ],
  }),
  {
    kind: "time-verb",
    band: "4-7",
    prompt: "These days our neighbour ___ two stray cats.",
    when: asks("usual"),
    steps: [
      tell(
        "Is it over, or often or always so? A time word or another verb in the sentence can tell.",
        "[These days] our neighbour ... two stray cats.",
        "often or always so → present tense",
      ),
      tryOut(
        "Our neighbour is one person. Which form fits?",
        [
          card("feeds", true, "It is so these days, and one person does it: the verb gets an s."),
          card("feed", false, "'Feed' goes with I, you, we and they. This is one person."),
          card("feeding", false, "It cannot stand alone. It needs a helper: is feeding."),
          card(
            "feeded",
            false,
            "If you add -ed, you make a past form. And 'feed' has its own past form: fed.",
          ),
        ],
        "These days our neighbour ___ two stray cats.",
      ),
      tell(
        "A form with 'will' is for later. After 'will' comes the plain verb.",
        "will feed",
        "not: will fed, will feeding",
      ),
      tell("Now you. Is it often or always so? Is it about one, or more than one?"),
    ],
    another: [
      tell(
        "Another way: put an easy verb in the gap first, one you are sure of.",
        "These days our neighbour ... [play] ... with two stray cats.",
      ),
      tryOut("Which form of 'play' fits?", [
        card("plays", true, "One neighbour plays. The form is: verb and s."),
        card("play", false, "We play, they play. One neighbour needs the s."),
        card("played", false, "Then it is over. But these days it is still so."),
      ]),
      tell(
        "Now give 'feed' the same form.",
        "play[s] → feed[s]",
        "after ch, sh, s, x: es, as in watch[es]",
      ),
      tell("Now you. Put 'play' in your sentence. Which form fits? Give your verb that form."),
    ],
  },
];

// ---- parts of a word
const wordParts: WordLesson[] = [
  {
    kind: "word-parts",
    band: "4-7",
    prompt: "What is the stem of 'replanted'?",
    when: asks("stem"),
    steps: [
      tell(
        "The stem is the word inside. Peel off what was stuck on, a piece at a time.",
        "replanted",
      ),
      tryOut("What can you peel off the front?", [
        card("re", true, "Off comes 're-', it means again. 'Planted' is left, and that is a word."),
        card("rep", false, "Then 'lanted' is left. That is no word, so you cut off too much."),
        card("repl", false, "Then 'anted' is left. That is no word."),
      ]),
      tryOut("'Planted' is left. What can you peel off the end?", [
        card("ed", true, "'Plant' is left. It is a word, and it still has to do with planting."),
        card(
          "ted",
          false,
          "'Plan' is left. A real word, but a plan is not about plants. The meaning is lost.",
        ),
      ]),
      tell(
        "Two checks after every cut. Both yes? Then try to cut again.",
        "1. Is it a [real word]?",
        "2. Is the [meaning] still inside?",
        "Sometimes a letter changed: lazi-ness → lazy",
      ),
      tell(
        "Now you. Keep cutting, front and end. Stop when the next cut breaks the word or its meaning.",
      ),
    ],
    another: [
      tryOut("Another way: think of its family. Which word belongs with 'replanted'?", [
        card("planting", true, "Planting, planted, replanted: 'plant' is in all three."),
        card("replied", false, "It also starts with 're', but it has nothing to do with plants."),
        card("plane", false, "The letters look alike. The meaning is quite different."),
      ]),
      tell("What the whole family shares is the stem.", "[plant]ing", "re[plant]ed", "[plant]er"),
      tell("Now you. Think of two family words. What do they all share?"),
    ],
  },
  {
    kind: "word-parts",
    band: "4-7",
    prompt: "What does the prefix 'mid-' mean in 'midweek'?",
    when: asks("part"),
    steps: [
      tell(
        "A prefix stands at the front, a suffix at the end. Each one changes the word.",
        "[mid] + week",
        "child + [hood]",
      ),
      tryOut("'Mid-' is also in 'midnight' and 'midday'. When is midday?", [
        card(
          "in the middle of the day",
          true,
          "Twelve o'clock. So 'mid-' brings the idea of middle.",
        ),
        card("early in the day", false, "Then the sun is just up. Midday is at twelve o'clock."),
        card("every day", false, "Think of twelve o'clock. How far is the day then?"),
      ]),
      tryOut("The same piece mostly does the same job. So what does 'midweek' mean?", [
        card("in the middle of the week", true, "Like midday, but with a week. About Wednesday."),
        card("a short week", false, "'Mid-' says nothing about long or short."),
        card("after the week", false, "Midday is not after the day. So this does not fit."),
      ]),
      tryOut("Is it really a prefix or a suffix? Take it off. Which word has a suffix?", [
        card(
          "childhood",
          true,
          "Take off '-hood' and 'child' is left. A real word. So it is a suffix.",
        ),
        card("wood", false, "Take off '-ood' and only 'w' is left. Nothing was added here."),
        card(
          "paper",
          false,
          "It ends with -er, but 'pap' did not become 'paper'. Nothing was added.",
        ),
      ]),
      tell("Now you. Think of another word with that same piece. What do they share?"),
    ],
    another: [
      keep(
        "week → [mid]week",
        "Another way: leave the piece off, then put it on. What did the piece change?",
        [
          card(
            "Only the middle is meant.",
            true,
            "A week has seven days. With 'mid-' you think only of the middle ones.",
          ),
          card(
            "The week gets longer.",
            false,
            "Midweek is a part of the week. It is shorter, not longer.",
          ),
          card(
            "It is no week any more.",
            false,
            "A piece like 'non-' says no. Midweek is still in the week.",
          ),
        ],
      ),
      tell(
        "What changes in the meaning is the job of the piece.",
        "child → child[hood]: the time when you are a child",
      ),
      tell("Now you. Say your word with the piece. Then leave the piece off. What changed?"),
    ],
  },
];

// ---- sayings and proverbs
const saying: WordLesson = {
  kind: "saying",
  band: "4-7",
  prompt: "'Let's call it a day,' said Dad. What does he mean?",
  steps: [
    tell(
      "Some sayings do not mean what the words say. So first test the words.",
      "Let's [call it a day].",
    ),
    inTheText("Can Dad really mean a name for a day? Which sentence helps you?", [
      card(
        "It was getting dark.",
        true,
        "Yes, that helps. It is late, so the work must end sometime.",
      ),
      card("'Let's call it a day,' said Dad.", false, "Here is the saying. Now look around it."),
      card(
        "We put the spades away.",
        true,
        "Yes. This is what they do next. It shows what they understood.",
      ),
    ]),
    tryOut("Put each meaning in the story. Which one fits both clues?", [
      card("Let's stop working now.", true, "It is dark and the spades go away. It fits both."),
      card(
        "Let's give this day a name.",
        false,
        "That is word for word. Then why put the spades away?",
      ),
      card("Let's phone somebody.", false, "'Call' can mean that. But nobody in the story phones."),
    ]),
    tell(
      "A saying works like one long word. You learn its meaning as a whole.",
      "[call it a day] = stop working",
    ),
    tell("Now you. Which answer takes the words too exactly? Then ask: when do people say this?"),
  ],
  another: [
    tryOut("Another way: use it yourself. Who would say 'Let's call it a day'?", [
      card(
        "a team that has painted for nine hours",
        true,
        "They are tired and want to stop. The saying fits them.",
      ),
      card(
        "a team that is just starting",
        false,
        "They want to begin. This saying is for the end of the work.",
      ),
      card(
        "a boy who forgot which day it is",
        false,
        "He needs the name of a day. The saying is not about that.",
      ),
    ]),
    tell(
      "The words stay the same. The people change: painters, a class, a family that wants to stop.",
    ),
    tell("Now you. Who would say your saying, and when? What does that person want to tell you?"),
  ],
};
const proverb: WordLesson = {
  kind: "proverb",
  band: "4-7",
  prompt: "What does the proverb 'A stitch in time saves nine' mean?",
  steps: [
    tell(
      "A proverb is a tiny story with advice in it. First see the story.",
      "A stitch in time saves nine.",
    ),
    tryOut("There is a small tear in your school bag. What does the proverb want you to do?", [
      card(
        "Sew it today, with one stitch.",
        true,
        "Yes, 'in time' means early. Later the tear is big and needs nine stitches.",
      ),
      card(
        "Wait until it is big.",
        false,
        "Then you need nine stitches. The proverb wants to save those.",
      ),
      card(
        "Sew ten stitches at once.",
        false,
        "One is enough if you are early. That is the point.",
      ),
    ]),
    tryOut("Now take the needle away. Who follows the same advice?", [
      card(
        "Musa fixes a small leak at once.",
        true,
        "No needle, but the same idea: a small job now, no big job later.",
      ),
      card(
        "Zinzi sews a dress for the wedding.",
        false,
        "She sews, but the proverb is not about sewing.",
      ),
      card(
        "Kagiso will fix the leak next year.",
        false,
        "He waits, and the leak grows. That is the opposite.",
      ),
    ]),
    tell(
      "So the advice fits many lives, not only the picture.",
      "picture → [advice] → my own life",
    ),
    tell("Now you. What happens in the picture? What advice stays if you take the picture away?"),
  ],
};
const image: WordLesson[] = [
  {
    kind: "image",
    band: "4-7",
    prompt: "'By Friday my school bag was a rubbish bin.' What does this mean?",
    when: asks("meaning"),
    steps: [
      tell(
        "Two things are put side by side. Find them first.",
        "[my school bag]  and  [a rubbish bin]",
      ),
      keep(
        "[my school bag]  and  [a rubbish bin]",
        "What do they share? Take what is true of both.",
        [
          card(
            "full of old papers and peels",
            true,
            "True of a bin. By Friday true of my bag too.",
          ),
          card("it has straps", false, "True of a bag. A bin has no straps."),
          card("it stands at the gate", false, "True of a bin. My bag goes to school with me."),
        ],
      ),
      tryOut("Take what they share back to the sentence. What does it say?", [
        card(
          "My bag was full of rubbish.",
          true,
          "That is what the bag and the bin share. That is the meaning.",
        ),
        card(
          "Somebody threw my bag away.",
          false,
          "That takes the words exactly. It is only a picture.",
        ),
        card(
          "My bag was neat and clean.",
          false,
          "Is a rubbish bin neat and clean? No, so they cannot share this.",
        ),
      ]),
      tell("Now you. Which two things are put together? What is true of both?"),
    ],
  },
  {
    kind: "image",
    band: "4-7",
    prompt: "The wet floor was as slippery as ___.",
    when: asks("finish"),
    steps: [
      tell(
        "Look at the word between 'as' and 'as'. That is what they share.",
        "as [slippery] as ...",
      ),
      tryOut(
        "What is that also true of? Ask each time: is it slippery?",
        [
          card("soap", true, "Wet soap slides out of your hand. Slippery, just like the floor."),
          card("sandpaper", false, "Sandpaper is rough. Your foot would stop."),
          card("a chair", false, "You can sit on it, but nobody thinks of 'slippery'."),
        ],
        "The floor was as slippery as ___.",
      ),
      tell(
        "The best choice is something everybody knows for that. Then they see the picture at once.",
        "Everybody knows: wet soap is [slippery].",
      ),
      tell("Now you. Which word stands between 'as' and 'as'? What is that most true of?"),
    ],
  },
];

// ---- parts of a sentence
const clauseNames = [
  "one part → simple",
  "two parts, both [can] stand alone → compound",
  "a part that [cannot] stand alone → complex",
];
const clauses: WordLesson = {
  kind: "clauses",
  band: "4-7",
  prompt: "'When the rain stopped, Neo swept the yard.' What kind of sentence is this?",
  steps: [
    tell(
      "Find the verbs. Each verb with its own 'who' or 'what' makes one part.",
      "When the rain [stopped], | Neo [swept] the yard.",
    ),
    tryOut("Two parts. Say each one alone. Which one is finished?", [
      card(
        "When the rain stopped.",
        false,
        "What happened then? You wait for more. It cannot stand alone.",
      ),
      card(
        "Neo swept the yard.",
        true,
        "You wait for nothing more. It can stand alone. That is the main clause.",
      ),
    ]),
    tryOut("In which sentence can both parts stand alone?", [
      card(
        "Neo swept the yard and Zodwa washed the car.",
        true,
        "Neo swept the yard. Zodwa washed the car. Both are finished: compound.",
      ),
      card(
        "Neo swept the yard after lunch.",
        false,
        "'After lunch' has no verb. There is only one part: simple.",
      ),
      card(
        "Neo swept the yard because it was dirty.",
        false,
        "'Because it was dirty' waits for more. One part leans on the other: complex.",
      ),
    ]),
    tell("Our sentence had one part that cannot stand alone. So it is complex.", ...clauseNames),
    tell("Now you. Find the verbs, cut the sentence, and say each part alone."),
  ],
  another: [
    tell("Another way: try to move the joining word with its part to the front."),
    tryOut("Which one still makes sense?", [
      card(
        "Because it was dirty, Neo swept the yard.",
        true,
        "It moves easily. A part that can move like this leans on the other: complex.",
      ),
      card(
        "And Zodwa washed the car, Neo swept the yard.",
        false,
        "It breaks. 'And', 'but', 'or' and 'so' stay in the middle, between two equal parts: compound.",
      ),
    ]),
    tell(
      "Now you. Does a joining word link two parts, each with a verb? Can it move to the front?",
    ),
  ],
};
const whoDoes: WordLesson = {
  kind: "who-does",
  band: "4-7",
  prompt: "In 'My aunt sells hot vetkoek at the station', find the subject and the object.",
  steps: [
    tell("Start with the verb. What happens?", "My aunt [sells] hot vetkoek at the station."),
    keep(
      "My aunt [sells] hot vetkoek at the station.",
      "Ask in front of the verb: who or what sells?",
      [
        card("My aunt", true, "My aunt sells. She does it, so she is the subject."),
        card("hot vetkoek", false, "The vetkoek sells? No. Somebody sells it."),
        card("the station", false, "The station sells nothing. It is the place."),
      ],
    ),
    keep("My aunt [sells] hot vetkoek at the station.", "Now ask after the verb: she sells what?", [
      card("hot vetkoek", true, "She sells hot vetkoek. That gets sold, so it is the object."),
      card(
        "at the station",
        false,
        "That answers 'where?'. For the object you ask 'what?' or 'whom?'.",
      ),
      card("My aunt", false, "She is the one who sells. She does not get sold!"),
    ]),
    keep("At six my aunt [sells] vetkoek.", "The subject is not always first. Who sells here?", [
      card("my aunt", true, "She still does it. She is the subject."),
      card("at six", false, "That tells when. Six o'clock sells nothing."),
      card("vetkoek", false, "That is what she sells: the object."),
    ]),
    tell(
      "The verb stands in the middle of your two questions.",
      "[who or what] + verb → subject",
      "verb + [whom or what] → object",
    ),
    tell("Now you. Find the verb. Which of the two questions must you ask?"),
  ],
  another: [
    tryOut("Another way: use a little word. What can 'them' take the place of?", [
      card(
        "hot vetkoek",
        true,
        "My aunt sells them. 'Me', 'him', 'her' and 'them' can be objects.",
      ),
      card("My aunt", false, "'Them sells' is not right. 'She sells' is. So she is the subject."),
    ]),
    tell(
      "Little words show the job.",
      "[he, she, they] → subject",
      "[him, her, them] right after the verb → object",
    ),
    tell("Now you. Try 'he' or 'they', then 'him' or 'them'. Which one fits there?"),
  ],
};
const agree: WordLesson[] = [
  {
    kind: "agree",
    band: "4-7",
    prompt: "My sister ___ the goats every morning.",
    when: asks("one", "more"),
    steps: [
      tell(
        "Who does it? Say it with a little word: he, she, it or they.",
        "[My sister] ... the goats.",
        "my sister → [she]",
      ),
      tryOut(
        "Now try the verb with 'she'.",
        [
          card("feed", false, "I feed, you feed, they feed. With 'she' most verbs take an s."),
          card("feeds", true, "She feeds. One person or thing that you talk about: he, she, it."),
          card("feeding", false, "It needs a helper in front: she is feeding."),
        ],
        "She ___ the goats.",
      ),
      tryOut(
        "Now two brothers do it. Which verb goes with 'they'?",
        [
          card("feed", true, "They feed. More than one, so the verb has no s."),
          card(
            "feeds",
            false,
            "The s is on 'brothers' already. 'They feeds' does not sound right.",
          ),
        ],
        "My brothers ___ the goats.",
      ),
      tell(
        "Often there is only one s: on the people or on the verb. 'Children' means 'they' too, without an s.",
        "My brother feed[s].",
        "My brother[s] feed.",
        "The children feed.",
      ),
      tell("Now you. Is it he, she, it or they? Say your sentence with that little word."),
    ],
  },
  {
    kind: "agree",
    band: "4-7",
    prompt: "The dogs behind the gate ___ all night.",
    when: asks("far one", "far more"),
    steps: [
      tell(
        "The word next to the gap can trick you. Look further back.",
        "The dogs behind the gate ... all night.",
      ),
      keep("The dogs behind the gate ... all night.", "Who makes the noise?", [
        card("the dogs", true, "Yes, the dogs. The verb must go with them."),
        card("the gate", false, "It stands next to the gap, but it only tells where the dogs are."),
      ]),
      tryOut(
        "Cross out 'behind the gate'. Which verb fits now?",
        [
          card("bark", true, "The dogs, they bark. More than one, so no s on the verb."),
          card("barks", false, "One gate, but not one dog. 'They barks' does not sound right."),
        ],
        "The dogs ___ all night.",
      ),
      tryOut(
        "Do the same here. Cross out 'of the taxis'.",
        [
          card("stops", true, "One stops. 'Of the taxis' only tells from which group."),
          card("stop", false, "That goes with 'taxis'. But only one of them does it."),
        ],
        "One of the taxis ___ at our gate.",
      ),
      tell("Now you. Cross out the words that only tell where or which. Who is left?"),
    ],
  },
];

// ---- dictionary
const abc: WordLesson[] = [
  {
    kind: "abc",
    band: "4-7",
    prompt: "Put these words in dictionary order: cup, camel, clay.",
    when: asks("order"),
    steps: [
      tell(
        "All three start with c, so c does not help. Look at the next letter.",
        "c[u]p",
        "c[a]mel",
        "c[l]ay",
      ),
      inOrder("Which one comes first? Tap them in order.", [
        card("camel", true, "A comes before l and u. So this one is first."),
        card(
          "clay",
          true,
          "L comes next.",
          "Look at the second letter: l. There is a word with an earlier one.",
        ),
        card(
          "cup",
          true,
          "U is far along in the alphabet. So this one is last.",
          "U is near the end of the alphabet. Two words come before it.",
        ),
      ]),
      tryOut("Now two letters are the same. Which word comes first?", [
        card("trap", true, "T, r and a are the same. Then p comes before y."),
        card(
          "tray",
          false,
          "The first three letters are the same. The fourth is y, almost at the end.",
        ),
      ]),
      tell(
        "The first letter that differs counts, not the length. One word stops first? Then it comes first.",
        "tra[p] → tra[y]",
        "car → car[t]",
      ),
      tell("Now you. Put your finger on the first letter that is not the same."),
    ],
  },
  {
    kind: "abc",
    band: "4-7",
    prompt: "The guide words are 'swim' and 'syrup'. Which word is on that page?",
    when: asks("page"),
    steps: [
      tell(
        "The guide words are the first and the last word on that page.",
        "[swim]  ...  [syrup]",
        "w is the second letter, and then y",
      ),
      tryOut("Which word belongs between them? Compare letter by letter.", [
        card("sweet", false, "s-w-e comes before s-w-i. It is on an earlier page."),
        card(
          "swing",
          true,
          "s-w-i-n: after s-w-i-m, because n follows m. And before s-y. It fits.",
        ),
        card("system", false, "s-y-s comes after s-y-r. It is on a later page."),
      ]),
      tell(
        "So do two tests with each word.",
        "Is it [after] the first guide word?",
        "Is it [before] the last one?",
      ),
      tell("Now you. Do both tests with each word, letter by letter."),
    ],
  },
];

// ---- syllables
const countParts: WordStep = tell(
  "Say it slowly. Put a hand under your chin: it drops once for each part.",
  "caterpillar",
);
const splitWord: WordLesson[] = [
  {
    kind: "split-word",
    band: "4-7",
    prompt: "How many syllables does 'caterpillar' have?",
    when: asks("count"),
    steps: [
      tell("A syllable is a beat you hear. Do not count the letters.", "caterpillar"),
      countParts,
      tryOut("How many times did your chin drop?", [
        card("4", true, "Cat, er, pil, lar. Four beats, so four syllables."),
        card("11", false, "Those are the letters. You hear far fewer beats."),
        card("5", false, "Go slowly: cat, er, pil, lar. Did you count one beat twice?"),
      ]),
      tell(
        "Check it: you hear one vowel sound in each part. Two letters can make one sound.",
        "r[oo]f → 1 part",
        "r[oo]f · t[o]p → 2 parts",
      ),
      tell("Now you. Say your word slowly, hand under your chin. Count the drops."),
    ],
    another: [
      tell("Another way: do not feel the beats. Look for the vowel sounds.", "c[a]t[er]p[i]ll[ar]"),
      tryOut(
        "Two vowels next to each other often make one sound. How many vowel sounds has 'raincoat'?",
        [
          card(
            "two sounds",
            true,
            "'Ai' is one sound and 'oa' is one sound. So two parts: rain, coat.",
          ),
          card(
            "four sounds",
            false,
            "You counted four vowel letters. Say it aloud: you hear only two sounds.",
          ),
          card("eight sounds", false, "Those are all the letters. Count only the vowel sounds."),
        ],
      ),
      tell(
        "Now you. Count the vowel sounds. The e in 'cake' is silent, but 'ta-ble' has two beats.",
      ),
    ],
  },
  {
    kind: "split-word",
    band: "4-7",
    prompt: "How do you divide 'napkin' into syllables?",
    when: asks("split"),
    steps: [
      tell("Say it slowly and clap. How many beats?", "napkin → 2 beats"),
      tryOut("Now say each piece aloud, just as it is written. Which one sounds right?", [
        card(
          "nap-kin",
          true,
          "Nap, kin. One consonant goes to each side. You can say both easily.",
        ),
        card("na-pkin", false, "Try to begin with 'pk'. English words do not start like that."),
        card("napk-in", false, "Now 'in' starts with no k. But you hear 'kin'."),
      ]),
      tryOut("Two letters the same? Try 'hammer'.", [
        card("ham-mer", true, "One m to each side. Most double letters split like this."),
        card("ha-mmer", false, "Both went to one side. No English word starts with mm."),
        card("hamm-er", false, "Both went to one side. Let each side have one."),
      ]),
      tell("So listen first, then look at the letters in the middle.", "na[p-k]in", "ha[m-m]er"),
      tell(
        "Now check the first piece. It must sound as it does in the word.",
        "[sis]-ter",
        "si-ster → 'si' sounds like 'sigh'",
      ),
      tell("Now you. Clap the beats. Say each piece. Does the first one still sound right?"),
    ],
  },
];

// ---- the same, the opposite
const sameMeaning: WordLesson = {
  kind: "same-meaning",
  band: "4-7",
  prompt: "Which word is a synonym of 'silent'?",
  steps: [
    tell("Use the word in a sentence of your own. Picture it.", "The hall was [silent]."),
    tryOut(
      "Swap the word. In which one does the picture stay the same?",
      [
        card("quiet", true, "No sound in the hall. The picture stays, so they are synonyms."),
        card("noisy", false, "Now the hall is full of sound. That is the opposite."),
        card(
          "empty",
          false,
          "An empty hall is often silent. But 'empty' tells about people, not about sound.",
        ),
      ],
      "The hall was ___.",
    ),
    tell(
      "Two words that often go together are not always synonyms.",
      "empty: how many people?",
      "silent: how much [sound]?",
    ),
    tell("Now you. Make a sentence with your word. Swap it. Does the picture stay the same?"),
  ],
};
const oppositeMeaning: WordLesson = {
  kind: "opposite-meaning",
  band: "4-7",
  prompt: "Which word is the opposite of 'wet'?",
  steps: [
    tell(
      "First ask: what does the word tell you about?",
      "The washing is [wet].",
      "→ how much [water] is in it?",
    ),
    tryOut(
      "An opposite tells about the same thing, but on the other side. Try each one.",
      [
        card("dry", true, "No water at all. It is about water too, on the other side."),
        card("clean", false, "That is about dirt, not about water. Clean washing can be wet."),
        card("damp", false, "It is about water, but still a bit wet. It is on the same side."),
      ],
      "The washing is not wet. It is ___.",
    ),
    tell("Put them on a line. The opposite stands at the other end.", "[wet] — damp — [dry]"),
    tell("Now you. What does your word tell about? Which word stands at the other end?"),
  ],
};
const compare: WordLesson = {
  kind: "compare",
  band: "4-7",
  prompt: "This pot is ___ than that one.",
  steps: [
    tell(
      "First ask: with how many do I compare?",
      "with one other → [-er]",
      "with all the others → [the] ... [-est]",
    ),
    tryOut(
      "Two pots. Which word fits?",
      [
        card("heavy", false, "It tells about one pot. 'Than' shows that you compare."),
        card("heavier", true, "Two pots, and 'than' between them. So the word takes -er."),
        card("heaviest", false, "That is for one out of three or more. Here are only two."),
      ],
      "This pot is ___ than that one.",
    ),
    tryOut(
      "Now there are ten pots. Which word fits?",
      [
        card("heaviest", true, "One above all the others: 'the' and -est."),
        card("heavier", false, "That compares with one other pot. Here are ten."),
        card(
          "most heavy",
          false,
          "Short words take -est. 'Most' is for longer words, like 'careful'.",
        ),
        card("most heaviest", false, "'Most' and '-est' do the same job. Use only one of them."),
      ],
      "Of the ten pots this one is the ___.",
    ),
    tell(
      "A few words change completely. Look at the end: -st still means one above all the others.",
      "little → less → lea[st]",
      "far → furth[er] → furth[est]",
    ),
    tell("Now you. Do you compare with one other, or with all the others?"),
  ],
};
const jobs = [
  "reason → because",
  "result → so",
  "surprise, difference → but",
  "choice → or",
  "time → when, until",
  "purpose → so that",
];
const joining: WordLesson = {
  kind: "joining",
  band: "4-7",
  prompt: "Kagiso had a cold, ___ he sang beautifully.",
  when: asks("so", "or", "because", "when", "until", "so that"),
  steps: [
    tell(
      "Cover the gap. Read both parts. How do they go together?",
      "Kagiso had a cold.",
      "He sang beautifully.",
    ),
    tryOut("Did you expect the second part?", [
      card(
        "No, it surprises me.",
        true,
        "With a cold you expect bad singing. So the second part surprises you.",
      ),
      card("Yes, the cold helped him.", false, "A cold makes singing harder, not easier."),
      card("He had to choose.", false, "Nothing here lets him choose one of two things."),
    ]),
    tryOut(
      "Which word shows that surprise? Try them all.",
      [
        card("but", true, "'But' warns you: here comes something you did not expect."),
        card("because", false, "'Because' brings a reason. Singing does not give anybody a cold."),
        card("or", false, "'Or' gives a choice. Both things happened here."),
      ],
      "Kagiso had a cold, ___ he sang beautifully.",
    ),
    tell("Each joining word does its own job.", ...jobs),
    tell(
      "Now you. What does the second part give: reason, result, surprise, choice, time or purpose?",
    ),
  ],
};
const joiningBut: WordLesson = {
  kind: "joining",
  band: "4-7",
  prompt: "The tap was broken, ___ we fetched water from the river.",
  when: asks("but"),
  steps: [
    tell(
      "Cover the gap. Read both parts. How do they go together?",
      "The tap was broken.",
      "We fetched water from the river.",
    ),
    tryOut("What does the second part give you?", [
      card("what happened then", true, "The tap broke first. That made them walk to the river."),
      card("why the tap broke", false, "Fetching water does not break a tap. It came afterwards."),
      card("a surprise", false, "No tap, so other water. That is just what you expect."),
    ]),
    tryOut(
      "Which word shows that?",
      [
        card("so", true, "'So' brings the result: this happened, and then that had to follow."),
        card("because", false, "Now the river broke the tap! 'Because' brings the reason."),
        card("or", false, "'Or' gives a choice. Both things happened here."),
      ],
      "The tap was broken, ___ we fetched water.",
    ),
    tell("Each joining word does its own job.", ...jobs),
    tell(
      "Now you. What does the second part give: reason, result, surprise, choice, time or purpose?",
    ),
  ],
};
const passive: WordLesson[] = [
  {
    kind: "passive",
    band: "4-7",
    prompt: "Change to the passive voice: 'The goat ate the mealies.'",
    when: asks("passive", "judge"),
    steps: [
      tell(
        "First see what happens. One does something, and it happens to the other.",
        "The goat [ate] the mealies.",
      ),
      keep("The goat [ate] the mealies.", "What gets eaten?", [
        card("the mealies", true, "They get eaten. In the passive voice you start with them."),
        card("the goat", false, "The goat does the eating. In the active voice it comes first."),
      ]),
      tryOut("Start with the mealies. Which one tells the same story?", [
        card(
          "The mealies were eaten by the goat.",
          true,
          "The goat still eats, and it is still over. 'By' shows who did it.",
        ),
        card(
          "The mealies ate the goat.",
          false,
          "The words changed places. Now the mealies do the eating!",
        ),
        card(
          "The mealies are eaten by the goat.",
          false,
          "Nearly. But 'ate' is over, and 'are eaten' is now. The time must stay.",
        ),
      ]),
      tell(
        "So three things must be right.",
        "What it happens to [comes first]",
        "was or were + verb + [by] + who does it",
        "The [time] stays the same",
      ),
      tell("Now you. Who does it, and what does it happen to? Which one stands first?"),
    ],
  },
  {
    kind: "passive",
    band: "4-7",
    prompt: "Change to the active voice: 'The mealies were eaten by the goat.'",
    when: asks("active"),
    steps: [
      tell("Find 'by'. After it you see who does it.", "The mealies were eaten [by the goat]."),
      keep("The mealies were eaten [by the goat].", "Who does the eating?", [
        card(
          "the goat",
          true,
          "By the goat. In the active voice the one that does it comes first.",
        ),
        card("the mealies", false, "They stand first here, but they only get eaten."),
      ]),
      tryOut("Start with the goat. Which one tells the same story?", [
        card(
          "The goat ate the mealies.",
          true,
          "The goat still eats, and it is still over. No 'by' any more.",
        ),
        card("The goat was eaten.", false, "Now somebody eats the goat! Check who does it."),
        card(
          "The goat eats the mealies.",
          false,
          "Nearly. But 'were eaten' is over, and 'eats' is now.",
        ),
      ]),
      tell("Now you. Look after 'by'. Put that first, and keep the time the same."),
    ],
  },
];

// ---- whole texts
const factOpinion: WordLesson = {
  kind: "fact-opinion",
  band: "4-7",
  prompt: "Fact or opinion: 'Our bridge is 40 metres long'?",
  steps: [
    tell(
      "Ask of each sentence: how could I check it?",
      "I can measure, count or look it up → [fact]",
      "It is what somebody thinks or feels → [opinion]",
    ),
    tryOut("You have a tape measure. Which one can you check?", [
      card(
        "Our bridge is 40 metres long.",
        true,
        "Measure it. Everybody gets the same number. Fact.",
      ),
      card(
        "It is the prettiest bridge of all.",
        false,
        "Pretty to whom? You cannot measure that. Opinion.",
      ),
      card(
        "Everybody should walk over it.",
        false,
        "'Should' tells what somebody wants. You cannot check it. Opinion.",
      ),
    ]),
    keep("It is the prettiest bridge.", "Which word shows that somebody is judging?", [
      card(
        "prettiest",
        true,
        "Somebody else may choose another bridge. That word makes it an opinion.",
      ),
      card("bridge", false, "Anybody can see that it is a bridge. Nobody argues about that."),
    ]),
    tell(
      "Careful: an opinion can sound very sure, and many people may agree with it. Can you check it?",
    ),
    tell("Now you. How could you check it? Look for words that judge."),
  ],
};
const mainIdea: WordLesson = {
  kind: "main-idea",
  band: "4-7",
  prompt: "What is the main idea of the kite club text?",
  steps: [
    tell(
      "Read this small text. What is every sentence about?",
      "Grade 5 has a new kite club.",
      "They meet on Fridays.",
      "Last week their twenty kites flew over the school.",
    ),
    tryOut("Which answer fits all three sentences?", [
      card(
        "the new kite club",
        true,
        "Who meets? The club. Whose kites? The club's. All three fit.",
      ),
      card("Friday meetings", false, "True, but only one sentence tells that. It is a detail."),
      card("why flying is fun", false, "You may think so, but no sentence says that."),
      card("clubs at schools", false, "Too wide. The text tells about one club only."),
    ]),
    tell(
      "So an answer can miss in three ways.",
      "too [small]: only one sentence",
      "too [wide]: much more than the text",
      "[not there] at all",
    ),
    tell("Now you. Hold each answer next to every sentence. Is it too small or too wide?"),
  ],
};

// ---- a or an
const aOrAn: WordLesson = {
  kind: "a-an",
  band: "4-7",
  prompt: "Which words take 'an', and which take 'a'?",
  steps: [
    tell(
      "Do not look at the first letter. Say the word aloud and listen to its first sound.",
      "[?] umbrella",
      "[?] useful tool",
    ),
    tryOut("Which one starts with an open sound, like a, e, i, o or u?", [
      card("umbrella", true, "You say 'uh': an open sound. So: an umbrella. That is easy to say."),
      card(
        "useful tool",
        false,
        "It is written with u, but you say 'yoo'. That is a y sound. So: a useful tool.",
      ),
      card("blanket", false, "It starts with the sound b. Your lips close. So: a blanket."),
    ]),
    tryOut("The same test with h. Where do you NOT hear the h?", [
      card("honest man", true, "You say 'onest'. The first sound is open. So: an honest man."),
      card("hat", false, "You hear the h. So: a hat."),
      card("happy child", false, "You hear the h. So: a happy child."),
    ]),
    tell(
      "The word right after the gap decides, even if it is not the noun.",
      "open sound → [an]:  an old bus",
      "any other sound → [a]:  a red apple",
    ),
    tell("Now you. Say the word right after the gap. Is its first sound open or not?"),
  ],
};

// ---- himself, herself
const selfWord = (e: {
  who: string;
  he: string;
  him: string;
  self: string;
  wrong: string;
  wrongWhy: string;
  not: (right: string) => boolean;
}): WordLesson => ({
  kind: "self-word",
  band: "4-7",
  prompt: `${e.who} made ___ a sandwich.`,
  when: (q) => e.not(q.right[0].toLowerCase()),
  steps: [
    tell(
      "Ask two things: who does it, and who does it happen to?",
      `[${e.who}] made ... a sandwich`,
    ),
    keep(`${e.who} made ___ a sandwich.`, `Nobody else was at home. Who got the sandwich?`, [
      card(e.who, true, `${e.who} made it, and ${e.who} got it. The same person both times.`),
      card("a friend", false, "Nobody else was there. So it cannot be a friend."),
    ]),
    tryOut(
      "Try each word. Which one points back to the same person?",
      [
        card(e.self, true, `It points back to ${e.who}. The same person made it and got it.`),
        card(
          e.him,
          false,
          `Then somebody else got the sandwich. '${e.him[0].toUpperCase()}${e.him.slice(1)}' points to another person.`,
        ),
        card(e.wrong, false, e.wrongWhy),
      ],
      `${e.who} made ___ a sandwich.`,
    ),
    tell(
      "The same person twice? Use the word with 'self' or 'selves'.",
      "I → my[self]",
      "he → him[self], she → her[self]",
      "it → it[self]",
      "we → our[selves]",
      "they → them[selves]",
    ),
    tell("Now you. Who does it, and who does it happen to? Is that the same person or animal?"),
  ],
});
const selfWords: WordLesson[] = [
  selfWord({
    who: "Uncle Dan",
    he: "he",
    him: "him",
    self: "himself",
    wrong: "hisself",
    wrongWhy: "Some people say this. In school English it is built from 'him'.",
    not: (right) => right !== "himself",
  }),
  selfWord({
    who: "Aunt Rose",
    he: "she",
    him: "her",
    self: "herself",
    wrong: "sheself",
    wrongWhy: "This word does not exist. It is built from 'her', not from 'she'.",
    not: (right) => right === "himself",
  }),
];

// ---- capital letters, quotation marks
const capitals: WordLesson = {
  kind: "capitals",
  band: "4-7",
  prompt: "'in march our dog wagter ran away.' Which words need a capital letter?",
  steps: [
    tell(
      "Ask of each word: is it the first word, or the special name of one?",
      "in march our dog wagter ran away.",
    ),
    keep(
      "in march our dog wagter ran away.",
      "Test each word. Which ones need a capital letter? There are three.",
      [
        card("in", true, "It is the first word of the sentence. That always gets one: In."),
        card("march", true, "It is the name of one month. English gives it a capital: March."),
        card("dog", false, "Any dog is a dog. It is not a special name."),
        card("wagter", true, "That is the name of this one dog. So: Wagter."),
      ],
    ),
    tryOut("Try it with places. Which one is a special name?", [
      card("limpopo", true, "Only one province is called that. So: Limpopo."),
      card("province", false, "There are nine of them. It is not a special name."),
      card(
        "mountain",
        false,
        "There are many. But the name of one gets capitals, every word of it: Table Mountain.",
      ),
    ]),
    tell(
      "Now you. First word? Or the special name of a person, animal, place, language, day or month?",
    ),
  ],
};
const quotes: WordLesson = {
  kind: "quotes",
  band: "4-7",
  prompt: "Wait for me said Naledi. Where do the quotation marks go?",
  steps: [
    tell(
      "Think of a speech bubble. Only what comes out of the mouth goes in it.",
      "Naledi: ( ... )",
    ),
    tryOut("What did Naledi's friends hear her say?", [
      card(
        "Wait for me",
        true,
        "Those are her exact words. The marks go round them, like the bubble.",
      ),
      card("said Naledi", false, "She did not say that. The writer tells us who is speaking."),
      card(
        "Wait for me said Naledi",
        false,
        "Would she say her own name like that? Only the first part is hers.",
      ),
    ]),
    tryOut("Which one puts the marks round her words only?", [
      card(
        '"Wait for me," said Naledi.',
        true,
        "The marks open before 'Wait' and close after the comma. Only her words are inside.",
      ),
      card(
        '"Wait for me, said Naledi."',
        false,
        "Now 'said Naledi' is in the bubble too. She did not say that.",
      ),
      card(
        'Wait for me, "said Naledi."',
        false,
        "Now the marks are round the writer's words. Hers are outside.",
      ),
    ]),
    tell(
      "The comma, full stop, question mark or exclamation mark of the spoken words stays inside.",
      '"Wait for me[,]" said Naledi.',
      '"Will you wait[?]" asked Naledi.',
      'Naledi said[,] "Wait for me[.]"',
    ),
    tell("Now you. Draw the bubble in your head. Which exact words are in it?"),
  ],
  another: [
    tell("Another way: act it with a friend. One is the speaker, one is the storyteller."),
    keep("Hurry up, called Sipho, the taxi is here.", "Which words does the storyteller read?", [
      card("called Sipho", true, "It tells who speaks. So it stays outside the marks."),
      card("Hurry up", false, "Sipho shouts that. It belongs to the speaker."),
      card("the taxi is here", false, "Sipho says that too. It belongs to the speaker."),
    ]),
    tell(
      "Everything the speaker reads stands inside the marks.",
      '["Hurry up,"] called Sipho, ["the taxi is here."]',
    ),
    tell("Now you. Read it in two voices. The marks stand where the voice changes."),
  ],
};
const negative: WordLesson = {
  kind: "negative",
  band: "4-7",
  prompt: "Make this sentence negative: 'Lwazi eats fish.'",
  when: asks("do"),
  steps: [
    tell(
      "'Not' needs a helper in front of it. Which helper hides in the verb?",
      "he [eats] = he [does eat]",
      "they [eat] = they [do eat]",
      "he [ate] = he [did eat]",
    ),
    keep("Lwazi eats fish.", "Take it out and add 'not'. Which one is right?", [
      card(
        "Lwazi does not eat fish.",
        true,
        "'Does' took the s with it. So the verb is plain again: eat.",
      ),
      card(
        "Lwazi does not eats fish.",
        false,
        "The s is there twice: in 'does' and in 'eats'. Once is enough.",
      ),
      card("Lwazi not eats fish.", false, "'Not' needs its helper 'does' in front."),
      card("Lwazi don't eat fish.", false, "With he, she or one name we use 'does'."),
    ]),
    tryOut("Check it with a question. What is the short answer to 'Does he eat fish?'", [
      card("No, he does not.", true, "The helper of the question comes back in the answer."),
      card(
        "No, he eats not.",
        false,
        "People spoke like that long ago. Today 'not' needs its helper.",
      ),
    ]),
    tell(
      "The helper shows the time and who. The verb after it stays plain.",
      "[do / does / did] + not + plain verb",
    ),
    tell("Now you. Which helper hides in your verb: do, does or did?"),
  ],
};

export const LANGUAGE_LESSONS_EN: WordLesson[] = mixed([
  ...figure,
  ...wordMeaning,
  ...sentenceJob,
  ...timeVerb,
  ...wordParts,
  saying,
  proverb,
  ...image,
  clauses,
  whoDoes,
  ...agree,
  ...abc,
  ...splitWord,
  sameMeaning,
  oppositeMeaning,
  compare,
  joining,
  joiningBut,
  ...passive,
  factOpinion,
  mainIdea,
  aOrAn,
  ...selfWords,
  capitals,
  quotes,
  negative,
]);
