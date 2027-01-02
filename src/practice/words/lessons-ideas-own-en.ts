/**
 * DRAFT English lessons, 2 January 2027, for questions about the ideas of ideas.ts whose usual lesson
 * shows their answer (OWN_LESSON in kinds-sub.ts). Each has an example that is not in the question,
 * and a second way with another picture. A teacher must check each one.
 */
import { ownLesson } from "./kinds-sub";
import { card, tell, tryOut, type WordLesson } from "./lesson";

export const OWN_IDEAS_EN: WordLesson[] = [
  {
    kind: "idea-classify",
    band: "4-7",
    when: ownLesson("feature and group"),
    prompt: "Insects, spiders, snails: which feature belongs to which group?",
    steps: [
      tell(
        "A group name is hard to picture. One animal from the group is easy.",
        "insects → think of an ant",
        "spiders → think of a rain spider",
        "snails → think of a garden snail",
      ),
      tryOut("Which group has eight legs?", [
        card("the spiders", true, "Yes. You can count them on the rain spider."),
        card("the insects", false, "Picture the ant. How many legs does it have?"),
      ]),
      tryOut("'It crawls.' Does that tell you which group it is?", [
        card("no, all three crawl", true, "Yes. A good feature fits one group, not all of them."),
        card("yes, the insects", false, "Watch the snail and the spider. How do they move?"),
      ]),
      tell("Now you. Think of one animal from each group. What would you see and feel?"),
    ],
    another: [
      tell("Another way: an animal's outside has a job. Ask what it is good for."),
      tryOut("A beetle has a hard, closed cover. How does that help in the hot sun?", [
        card("it keeps water in", true, "Yes. So a beetle can live where it is dry."),
        card("it lets water out", false, "Then the beetle dries out. Is the cover open or closed?"),
      ]),
      tryOut("A snail's body is soft and wet. When does it come out?", [
        card("after rain", true, "Yes. In the dry heat it would lose its water."),
        card("at noon in the heat", false, "What would the sun do to a soft, wet body?"),
      ]),
      tell(
        "Now you. Who lives in the wet, who in the dry, and who must stay warm? What outside helps?",
      ),
    ],
  },
  {
    kind: "idea-acid-base",
    band: "4-7",
    when: ownLesson("one sign hides another"),
    prompt: "'This soap smells of roses, so it is not a base.' Is that a good reason?",
    steps: [
      tell(
        "Soap is a base. In the factory somebody adds the scent of roses.",
        "Ask: what was added?",
        "Ask: what was taken out?",
      ),
      tryOut("What is in the bar now?", [
        card("soap and scent", true, "Yes. Nothing was taken out, so it is still a base."),
        card("only scent", false, "Wash your hands with it. Does it still work as soap?"),
      ]),
      tryOut("What does the smell of roses tell you about the bar?", [
        card("only that there is scent", true, "Yes. It says nothing about the rest of the bar."),
        card(
          "everything that is in it",
          false,
          "Close your eyes and smell. Can you tell it is soap?",
        ),
      ]),
      tell("Now your question. What does the word 'so' join? Does the one follow from the other?"),
    ],
    another: [
      tell("Another way: make a strong cup of black tea in your head. It is bitter."),
      tryOut("You stir in four spoons of sugar. Where is the bitter stuff now?", [
        card("still in the cup", true, "Yes. The sugar covers the taste. It takes nothing out."),
        card("gone", false, "Nothing left the cup. What did you do: add, or take away?"),
      ]),
      tryOut("How do you find out which group a drink belongs to?", [
        card("test it with litmus paper", true, "Yes. Sugar cannot fool the paper."),
        card(
          "take a sip",
          false,
          "Your tongue notices the strongest taste. And tasting can be unsafe.",
        ),
      ]),
      tell("Now your question. Who decides there: the tongue, or a test? Is that enough?"),
    ],
  },
  {
    kind: "idea-pollinator",
    band: "4-7",
    when: ownLesson("what it does for the visitor"),
    prompt: "A stall sells boerewors rolls. What makes you stop there, and come back?",
    steps: [
      tell(
        "The owner has three plans. Each one does something else for you.",
        "a big red flag",
        "the smoke of the braai",
        "a free bite",
      ),
      tryOut("You stand behind a high wall. Which plan still reaches you?", [
        card("the smoke of the braai", true, "Yes. Your nose works round a corner."),
        card("the big red flag", false, "Can your eyes look through the wall?"),
      ]),
      tryOut("You have been there once. Which plan makes you glad that you came?", [
        card("the free bite", true, "Yes. You got something for your trouble."),
        card("the big red flag", false, "It showed you the way. But what did you get from it?"),
      ]),
      tell("Now your question. A flower has visitors too. What does each part do for them?"),
    ],
    another: [
      tell("Another way: take something away, and look what goes wrong."),
      tryOut("It is a dark night. A moth looks for a flower. What is of little use to it now?", [
        card("the flower's red colour", true, "Yes. In the dark, red looks almost black."),
        card("the flower's smell", false, "Does a smell stop when it gets dark?"),
      ]),
      tryOut("A bee stops at a flower and gets nothing. Where does it go next?", [
        card("to another kind of flower", true, "Yes. It does not work for free."),
        card("to ten more just like it", false, "It found nothing here. Would you try ten more?"),
      ]),
      tell("Now your question. Take each part away in turn. What does the visitor miss?"),
    ],
  },
  {
    kind: "idea-renewable",
    band: "4-7",
    when: ownLesson("made again in time"),
    prompt: "'Refillable' and 'non-refillable' bottles: what do the parts of the words say?",
    steps: [
      tell(
        "Take a long word apart. Each part says something.",
        "re- = again, fill, -able = it can be done",
        "non- = not",
      ),
      tryOut("You may use this bottle only once. What is printed on it?", [
        card("non-refillable", true, "Yes. You cannot fill it again: 'non' says not."),
        card("refillable", false, "Read the parts: again, fill, can. Is that true of this bottle?"),
      ]),
      tryOut("'Renew' has 're' in it too. Who must make more of what we take from nature?", [
        card("nature, while we wait", true, "Yes. If that takes too long, it can run out."),
        card("a factory", false, "A factory uses things from nature. Who makes those?"),
      ]),
      tell("Now your question. Take the long words apart. Then ask it about each thing."),
    ],
    another: [
      tell(
        "Another way: how long does nature need to make it again?",
        "grass → a few weeks",
        "a pine tree → many years",
        "oil deep in the ground → millions of years",
      ),
      tryOut("You cut the grass. Can you cut there again next year?", [
        card("yes, every year", true, "Yes. Nature keeps up with you."),
        card("no, never again", false, "Look at the lawn after a month of rain. What do you see?"),
      ]),
      tryOut("We pump up all the oil. Can we wait for new oil?", [
        card("no, far too long", true, "Yes. For us, gone is gone."),
        card("yes, a few years", false, "Look at the board. How long does oil take?"),
      ]),
      tell("Now your question. Is each thing more like the grass, or more like the oil?"),
    ],
  },
];
