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
  "Three questions find it. Ask them one by one.",
  "Does it compare with [like] or [as]? → simile",
  "Does it say one thing [IS] another? → metaphor",
  "Does a thing [act like a person]? → personification",
);
const figureEnd = tell("Now you. Ask the three questions. Which one gets a yes?");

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
    another: [
      tryOut(
        "Another way: say it in plain words first. What does 'Sizwe ran like the wind' mean?",
        [
          card(
            "Sizwe ran very fast.",
            true,
            "That is the plain meaning. 'The wind' is the picture.",
          ),
          card("It was windy.", false, "That takes the words too exactly. It is about how he ran."),
        ],
      ),
      tell(
        "Now look how the picture was added to the plain words.",
        "ran [like the] wind → simile",
        "[was the] wind → metaphor",
        "the wind [raced] → personification",
      ),
      tell("Now you. Find the plain meaning. Then see how the picture was added."),
    ],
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
  },
];

// ---- the meaning of a word in a text
const wordMeaning: WordLesson[] = [
  {
    kind: "word-meaning",
    band: "4-7",
    prompt: "What does 'clutched' mean?",
    when: young,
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
  },
  {
    kind: "word-meaning",
    band: "4-7",
    prompt: "What does 'sound' mean here?",
    when: older,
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
        "[do] it → command",
        "[feel] it with me → exclamation",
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
          "What a mess this is",
          true,
          "It starts with 'what', but nobody must answer. It is an exclamation: it ends with !",
        ),
        card("What is this", false, "Now somebody must answer. That is a question."),
        card("The desk is not tidy", false, "It just tells you something. That is a statement."),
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
    ),
    frame2: "___ we drank ginger beer.",
    days: [
      card("Two days ago", true, "Two days ago is over, and so is 'drank'. They agree."),
      card("Next Sunday", false, "Next Sunday is still to come, but 'drank' is over. They clash."),
      card("Soon", false, "'Soon' still has to come. 'Drank' is over."),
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
      card("One day", true, "One day still has to come, and 'will' points there too."),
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
        "Two checks for the stem. Sometimes one letter changed: lazi-ness, lazy.",
        "1. Is it a [real word]?",
        "2. Does it still have the [same meaning] inside?",
      ),
      tell("Now you. Peel the front, then the end. Do both checks."),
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
      tryOut("The same piece does the same job. So what does 'midweek' mean?", [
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
const image: WordLesson = {
  kind: "image",
  band: "4-7",
  prompt: "'Before the concert the hall was a beehive.' What does this mean?",
  when: asks("meaning"),
  steps: [
    tell("Two things are put side by side. Find them first.", "[the hall]  and  [a beehive]"),
    keep("[the hall]  and  [a beehive]", "What do they share? Take what is true of both.", [
      card("busy and humming", true, "Bees buzz and move all the time. A full hall does that too."),
      card("full of honey", false, "True of a beehive. But there is no honey in the hall."),
      card("has a stage", false, "True of a hall. A beehive has no stage."),
    ]),
    tryOut("Take what they share back to the sentence. What does it say?", [
      card(
        "Everybody was busy and talking.",
        true,
        "That is what the hall and the beehive share. That is the meaning.",
      ),
      card(
        "Bees flew into the hall.",
        false,
        "That takes the words exactly. It is only a picture.",
      ),
      card(
        "It was quiet before the concert.",
        false,
        "Is a beehive quiet? No, so this cannot be shared.",
      ),
    ]),
    tell("Now you. Which two things are put together? What is true of both?"),
  ],
};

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
      card("Neo swept the yard.", true, "You wait for nothing more. It can stand alone."),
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
    tell("So count the parts, then let each one stand alone.", ...clauseNames),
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
        "It breaks. 'And', 'but' and 'or' stay in the middle, between two equal parts: compound.",
      ),
    ]),
    tell("Now you. Is there a joining word? Can it move to the front with its part?"),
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
    tell("Little words show the job.", "[he, she, they] → subject", "[him, her, them] → object"),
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
        "Often there is only one s: on the word for the people, or on the verb.",
        "My brother feed[s].",
        "My brother[s] feed.",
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
        "Long or short does not count. Only the first letter that differs counts.",
        "tra[p]",
        "tra[y]",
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
  "cat · er · pil · lar",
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
      tell("Now you. Clap the beats. Then say each piece aloud. Can you say them all?"),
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
    tell("A few words change completely, like 'good' and 'bad'. Those you learn by heart."),
    tell("Now you. Do you compare with one other, or with all the others?"),
  ],
};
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
        "With a cold you expect bad singing. The second part turns it around.",
      ),
      card("Yes, the cold helped him.", false, "A cold makes singing harder, not easier."),
      card("He had to choose.", false, "Nothing here lets him choose one of two things."),
    ]),
    tryOut(
      "Which word shows that turn? Try them all.",
      [
        card("but", true, "'But' warns you: here comes something you did not expect."),
        card(
          "because",
          false,
          "'Because' brings a reason. He did not have a cold through singing.",
        ),
        card("or", false, "'Or' gives a choice. Both things happened here."),
      ],
      "Kagiso had a cold, ___ he sang beautifully.",
    ),
    tell(
      "Each joining word does its own job.",
      "a reason → because",
      "a result → so",
      "a turn → but",
      "a choice → or",
    ),
    tell("Now you. What does the second part give: a reason, a result, a turn, a choice, a time?"),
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
      "Which word shows that? Try them all.",
      [
        card("so", true, "'So' brings the result: this happened, and then that had to follow."),
        card("because", false, "Now the river broke the tap! 'Because' brings the reason."),
        card("or", false, "'Or' gives a choice. Both things happened here."),
      ],
      "The tap was broken, ___ we fetched water.",
    ),
    tell(
      "Each joining word does its own job.",
      "a reason → because",
      "a result → so",
      "a turn → but",
      "a choice → or",
    ),
    tell("Now you. Is the second part a reason, a result, a turn or a choice?"),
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
        "First see what happens. Somebody does it, and something gets it.",
        "The goat [ate] the mealies.",
      ),
      keep("The goat [ate] the mealies.", "What gets eaten?", [
        card("the mealies", true, "They get eaten. In the passive voice you start with them."),
        card("the goat", false, "The goat does the eating. In the active voice it comes first."),
      ]),
      keep(
        "The goat [ate] the mealies.",
        "Start with the mealies. Which one tells the same story?",
        [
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
        ],
      ),
      tell(
        "So three things must be right.",
        "What gets it [comes first]",
        "was or were + verb + [by] + who does it",
        "The [time] stays the same",
      ),
      tell("Now you. Who does it, and what gets it? Which one stands first?"),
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
      keep(
        "The mealies were eaten [by the goat].",
        "Start with the goat. Which one tells the same story?",
        [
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
        ],
      ),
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
    tryOut("'It is the prettiest bridge.' Which word shows that somebody is judging?", [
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
  prompt: "What is the main idea of the text about the kite club?",
  steps: [
    tell(
      "Read this small text. What is every sentence about?",
      "Grade 5 has a new kite club.",
      "They meet on Fridays.",
      "Last week their twenty kites flew over the school.",
    ),
    tryOut("Hold each answer next to all three sentences. Which one fits them all?", [
      card(
        "the new kite club",
        true,
        "Who meets? The club. Whose kites? The club's. All three fit.",
      ),
      card(
        "a meeting on Fridays",
        false,
        "True, but only one sentence tells that. It is a detail.",
      ),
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

export const LANGUAGE_LESSONS_EN: WordLesson[] = mixed([
  ...figure,
  ...wordMeaning,
  ...sentenceJob,
  ...timeVerb,
  ...wordParts,
  saying,
  proverb,
  image,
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
]);
