/**
 * DRAFT English lessons for the small words of kinds-gaps.ts, not yet read by a teacher. The
 * example's own answer is never one of the answers children are asked for.
 */
import { card, mixed, tell, tryOut, type WordLesson } from "./lesson";
import { asks } from "./kinds-language";

const place: WordLesson = {
  kind: "place-word",
  band: "4-7",
  prompt: "The broom is ___ the open door.",
  steps: [
    tell(
      "A preposition can say where something is. Find both things in the sentence first.",
      "[the broom] ___ [the open door]",
    ),
    tryOut(
      "The door hides the broom. Which word fits that picture?",
      [
        card("behind", true, "The door is in front, so you cannot see the broom."),
        card("above", false, "Then the broom would hang higher than the door."),
        card("beside", false, "Next to the door you would still see it."),
      ],
      "The broom is ___ the open door.",
    ),
    tell(
      "Does something move? Then picture the whole way it goes.",
      "[up] a hill",
      "[along] a road",
      "[out of] a bag",
    ),
    tell("Now you. Picture both things. Which word makes the picture right?"),
  ],
};
const own: WordLesson = {
  kind: "own-word",
  band: "4-7",
  prompt: "That is our ball. The ball is ___.",
  steps: [
    tell(
      "Look just after the gap. Is a thing named there, or nothing?",
      "That is our [ball].",
      "The ball is ___.",
    ),
    tryOut(
      "Nothing comes after it. Which word can stand alone?",
      [
        card("ours", true, "'Ours' stands alone. It means: our ball."),
        card("our", false, "Our what? This word needs a thing after it: our ball."),
        card("us", false, "'Us' is for people: come with us. It does not say who owns the ball."),
      ],
      "The ball is ___.",
    ),
    tell(
      "Two sets of words say who owns it. None of them has an apostrophe.",
      "with a thing: my, your, his, her, our, their",
      "alone: mine, yours, his, hers, ours, theirs",
    ),
    tell("Now you. Who owns it? Is a thing named just after the gap?"),
  ],
};
const point: WordLesson = {
  kind: "point-word",
  band: "4-7",
  prompt: "___ shells in my hand are pink.",
  steps: [
    tell(
      "Ask two questions: one or more? Near me or far away?",
      "near: this shell, these shells",
      "far: that shell, those shells",
    ),
    tryOut(
      "Look for the clues in the sentence. Which word fits?",
      [
        card("These", true, "'Shells' is more than one. 'In my hand' is near."),
        card("This", false, "'This' is for one: this shell."),
        card("Those", false, "'Those' points far away. My hand is near."),
      ],
      "___ shells in my hand are pink.",
    ),
    tell("Small words tell you near or far.", "here, in front of me → near", "over there → far"),
    tell("Now you. One or more? Near or far?"),
  ],
};
const who: WordLesson = {
  kind: "who-which",
  band: "4-7",
  prompt: "The kite ___ got stuck is mine.",
  steps: [
    tell(
      "The gap points back to the word just before it. What is that here?",
      "The [kite] ___ got stuck is mine.",
    ),
    tryOut(
      "Is a kite a person or a thing?",
      [
        card("which", true, "A kite is a thing. For a thing we say 'which' or 'that'."),
        card("who", false, "'Who' is for people. A kite is a thing."),
      ],
      "The kite ___ got stuck is mine.",
    ),
    tell(
      "Look after the gap too. Does it name something that belongs to them?",
      "a person → who",
      "a thing → which, that",
      "something of theirs → whose (who's = who is)",
    ),
    tell(
      "Now you. What stands just before the gap? Does the next word name something that belongs to it?",
    ),
  ],
};
const alike: WordLesson = {
  kind: "sounds-alike",
  band: "4-7",
  prompt: "We ___ at the gate after school.",
  steps: [
    tell(
      "Homophones sound the same, so your ears cannot choose. The meaning must.",
      "m[ee]t",
      "m[ea]t",
    ),
    tryOut(
      "Say what each one means. Which meaning fits?",
      [
        card("meet", true, "To meet is to come together. That is what we do at the gate."),
        card("meat", false, "Meat is food. The gap needs something that we do."),
      ],
      "We ___ at the gate after school.",
    ),
    tell("Find a trick of your own to remember which is which.", "You [eat] m[eat]."),
    tell("Now you. Say what each word means, or use it in another sentence. Which one fits here?"),
  ],
};
const askWord: WordLesson = {
  kind: "ask-word",
  band: "4-7",
  prompt: "___ are you late? Because the bus broke down.",
  steps: [
    tell(
      "A question word shows what you want to know. The answer tells you too.",
      "___ are you late?",
      "[Because] the bus broke down.",
    ),
    tryOut("What does this answer give?", [
      card("a reason", true, "'Because' gives a reason. We ask for a reason with 'why'."),
      card("a place", false, "A place would be: at the bus stop. For that we ask 'where'."),
      card("a person", false, "A person would be: Mum. For that we ask 'who'."),
    ]),
    tell(
      "No answer there? See what the question is about.",
      "a person → who, a thing → what",
      "a place → where, a time → when",
      "choosing from a few → which",
      "the owner → whose (who's = who is)",
    ),
    tell("Now you. What does this question want to know?"),
  ],
};
const how: WordLesson = {
  kind: "how-word",
  band: "4-7",
  prompt: "The baby laughed ___.",
  steps: [
    tell(
      "Does the gap tell about a thing, or about how it is done?",
      "a [happy] baby → about the baby",
      "She laughed ___. → about the laughing",
    ),
    tryOut(
      "How did she laugh? Which word fits?",
      [
        card("happily", true, "It tells how she laughed. It belongs to the doing word."),
        card("happy", false, "'Happy' goes with a person or a thing: a happy baby."),
        card(
          "happiness",
          false,
          "That is a name for the feeling. It does not tell how she laughed.",
        ),
      ],
      "The baby laughed ___.",
    ),
    tell(
      "Most how-words (adverbs) end in -ly. A few stay the same.",
      "kind → kind[ly]",
      "easy → eas[ily]",
      "fast → fast",
    ),
    tell("Now you. Find the doing word. Does the gap tell how it is done?"),
  ],
};
const busy: WordLesson = {
  kind: "time-verb",
  band: "4-7",
  prompt: "When I looked up, two birds ___ on the roof.",
  when: asks("busy"),
  steps: [
    tell(
      "Find the moment. Something is already going on then, and it is not finished yet.",
      "resting ... resting ... [I look up] ... resting",
    ),
    tryOut(
      "I looked up in the past. Which one fits?",
      [
        card("were resting", true, "They were in the middle of it when I looked up."),
        card("are resting", false, "'Are' is for now. I looked up in the past."),
        card("will be resting", false, "'Will be' is for later. This is over."),
      ],
      "When I looked up, two birds ___ on the roof.",
    ),
    tell(
      "The ending -ing says: still busy. The helper says when.",
      "now → am, is, are",
      "in the past → was (I, he, she), were (we, you, they)",
      "later → will be",
    ),
    tell("Now you. When is the moment: in the past, now or later? Who is busy then?"),
  ],
};
const earlier: WordLesson = {
  kind: "time-verb",
  band: "4-7",
  prompt: "By the time the rain came, we ___ the washing.",
  when: asks("earlier"),
  steps: [
    tell(
      "Two things happen here. Which one was finished first?",
      "[first] we fetched the washing",
      "[then] the rain came",
    ),
    tryOut(
      "The washing was safe before the rain. Which one shows that?",
      [
        card("had fetched", true, "'Had' says: already finished before that moment in the past."),
        card("will fetch", false, "'Will' is for later. The rain came in the past."),
        card("are fetching", false, "Then we are still busy with it now."),
      ],
      "By the time the rain came, we ___ the washing.",
    ),
    tell(
      "Find the moment. Then ask what is finished before it.",
      "now → have fetched, has fetched",
      "a moment in the past → had fetched",
      "a moment still to come → will have fetched",
    ),
    tell(
      "Now you. Find the moment. Is it past or still to come? What happens, or does not, before it?",
    ),
  ],
};

const muchMany: WordLesson = {
  kind: "count-noun",
  band: "4-7",
  prompt: "Do we say 'much plates' or 'many plates'?",
  when: asks("much"),
  steps: [
    tell(
      "Put 'one' and 'two' in front of the thing word. Listen: do people say that?",
      "one ..., two ...",
    ),
    tryOut("Which one works?", [
      card("one plate, two plates", true, "You can point at each one. You can count plates."),
      card(
        "one milk, two milks",
        false,
        "You do not count milk itself. You count cups or litres of it.",
      ),
    ]),
    tell(
      "Use 'many' for things you can count. Use 'much' for things you cannot count.",
      "[many] plates",
      "[much] milk",
    ),
    tell("Now you. Find the thing word after the gap. Can you count it, one by one?"),
  ],
};

export const GAP_LESSONS_EN: WordLesson[] = mixed([
  place,
  own,
  point,
  who,
  alike,
  askWord,
  how,
  busy,
  earlier,
  muchMany,
]);
