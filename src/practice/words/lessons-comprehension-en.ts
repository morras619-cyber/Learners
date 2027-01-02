/**
 * DRAFT English lessons for the reading skills of kinds-comprehension.ts, not yet read by a
 * teacher. Each has a very small text of its own and teaches a way to read that works on any text:
 * it never says anything about the child's own passage or answer.
 */
import { card, inTheText, keep, mixed, tell, tryOut, type WordLesson } from "./lesson";

const words: WordLesson = {
  kind: "read-words",
  band: "4-7",
  prompt: "What does 'sputtered' mean?",
  steps: [
    tell(
      "Read the words around it too. They are your clues.",
      "The bakkie [sputtered].",
      "It jerked twice and stopped. The tank was empty.",
    ),
    tryOut("Put each meaning in the place of 'sputtered'. Which one still fits the story?", [
      card(
        "made short, jerky sounds",
        true,
        "The bakkie made short, jerky sounds, and then it stopped. Every clue fits.",
      ),
      card("went very fast", false, "Then why did it jerk and stop? The clues say otherwise."),
      card("was painted red", false, "A bakkie can be red. But no clue here is about colour."),
    ]),
    keep("Dad's legs were two wet noodles.", "This cannot really be true. How are the two alike?", [
      card(
        "Both are weak and wobbly.",
        true,
        "His legs cannot stand firm. That is what the writer wants you to see.",
      ),
      card("Both are food.", false, "Legs are not food! Look for something true of both."),
      card(
        "Dad ate noodles.",
        false,
        "That takes the words too literally. They tell how his legs feel.",
      ),
    ]),
    tell("Now you. Read the sentences around the words. Then try each answer in their place."),
  ],
};
const shows: WordLesson = {
  kind: "read-shows",
  band: "4-7",
  prompt: "What does the story show about Amina?",
  steps: [
    inTheText("How does Amina feel? Tap the sentences that give a clue.", [
      card(
        "Amina stood at the team list.",
        false,
        "This tells where she is and what she cares about, but not yet how she feels.",
      ),
      card(
        "She read it for the fifth time.",
        true,
        "Five times! It is very important to her. That is a clue.",
      ),
      card(
        "Then she jumped up and hugged Gogo.",
        true,
        "People jump and hug when something good happens. Another clue.",
      ),
    ]),
    tryOut("You know people. What do the clues show?", [
      card(
        "She is overjoyed.",
        true,
        "She looks again and again, then jumps for joy. She must be on the team!",
      ),
      card("She cannot read well.", false, "That could explain the five times. But why the hug?"),
    ]),
    tell(
      "It works for weather, animals and things too.",
      "a clue in the words or the picture",
      "+ what I know already",
      "= what it shows",
    ),
    tell(
      "Now you. Which word, or part of the picture, is the strongest clue? What does it usually show?",
    ),
  ],
  another: [
    keep("Sipho looked at the floor and whispered.", "Do it yourself. When do you act like that?", [
      card(
        "when I am shy or sorry",
        true,
        "Your body knows it. The words show it without saying it.",
      ),
      card("when I have won a race", false, "Then you look up and shout. Try it!"),
    ]),
    tell(
      "Now act out the words in your question, or picture them. What would you think if you saw that?",
    ),
  ],
};
const mood: WordLesson = {
  kind: "read-mood",
  band: "4-7",
  prompt: "What is the mood of the poem about load-shedding?",
  steps: [
    inTheText("Mood is the feeling a text gives you. Tap the lines that give a feeling.", [
      card("Candles wink on the window sill,", true, "'Wink' is friendly. That feels warm."),
      card("Gogo hums and the kettle sings,", true, "Humming, singing: somebody feels at home."),
      card("the clock says half past eight.", false, "That is only the time. No feeling in it."),
    ]),
    tryOut("The lights are off. Which mood do these words make?", [
      card("cosy", true, "Wink, hum, sing: warm and safe, even in the dark."),
      card("creepy", false, "Dark can be creepy. But which word here is frightening? None."),
      card("rushed", false, "Nobody hurries. Humming is slow."),
    ]),
    tell(
      "Go by the words, not only by the topic. The same dark can feel different.",
      "The candles [wink]. → cosy",
      "The shadows [crawl]. → creepy",
    ),
    tell(
      "Now you. Which words in the part you are asked about give a feeling? Which answer fits them best?",
    ),
  ],
};
const setting: WordLesson = {
  kind: "read-setting",
  band: "4-7",
  prompt: "What is the setting of Themba's story?",
  steps: [
    tell(
      "Setting is where and when the story happens. Look for clues to both.",
      "Frost lay white on the kraal.",
      "Themba blew on his fingers and called his goat.",
    ),
    keep("Frost lay white on the kraal.", "Which answer tells the setting?", [
      card("the countryside, a cold day", true, "'Kraal' tells where. 'Frost' tells when."),
      card("Themba and his goat", false, "That is who is in the story: the characters."),
      card("Themba looks for his goat", false, "That is what happens: the events."),
    ]),
    tell(
      "The text does not always name the place or the time. Small things give it away.",
      "kraal → the countryside",
      "frost → a cold day",
    ),
    tell("Now you. Which words tell where? Do any tell when? Choose what fits your clues."),
  ],
};
const problem: WordLesson = {
  kind: "read-problem",
  band: "4-7",
  prompt: "What is the problem in the story about the concert?",
  steps: [
    tell(
      "Ask two things: what does somebody want or need, and what stands in the way?",
      "Nandi must sing tonight.",
      "This morning her voice is gone.",
      "Mia learns the song and sings in her place.",
    ),
    tryOut("Which one is the problem?", [
      card(
        "Nandi must sing, but she has no voice.",
        true,
        "She has to sing. Her lost voice stands in the way.",
      ),
      card("Mia sings the song.", false, "That is how the problem is solved."),
      card("There is a concert.", false, "That is what the story is about. Nothing is wrong yet."),
    ]),
    tell(
      "The main problem is also called the conflict. It can be with somebody, with nature, or inside yourself.",
      "somebody wants ...",
      "but ...",
      "or: somebody must choose",
    ),
    tell("Now you. Who wants or needs something? What stands in the way?"),
  ],
};
const teller: WordLesson = {
  kind: "read-teller",
  band: "4-7",
  prompt: "Who tells the story about the lost key?",
  steps: [
    keep(
      '[I] dropped the key. "Look in your shoe!" said [my] brother.',
      "Look outside the speech marks. Who is telling this?",
      [
        card(
          "the child who dropped the key",
          true,
          "'I' and 'my': the teller is in the story. We call it first person.",
        ),
        card("the brother", false, "He only speaks between the speech marks. The rest is not his."),
      ],
    ),
    keep("[She] dropped the key. [Her] brother laughed.", "The same story. Who tells it now?", [
      card(
        "a voice from outside",
        true,
        "She, her, he: the teller is none of them. We call it third person.",
      ),
      card("the girl", false, "She would say 'I' and 'my'."),
    ]),
    tell(
      "The writer and the teller are not always the same. A grown-up can write as a child.",
      "I, my, we → somebody in the story",
      "only he, she, they → a voice from outside",
    ),
    tell(
      "Now you. Leave out what people say. Does the teller say I and my? If not: a voice from outside.",
    ),
  ],
};
const summary: WordLesson = {
  kind: "read-summary",
  band: "4-7",
  prompt: "Which sentence is the best summary of the story about the boots?",
  steps: [
    tell(
      "A summary tells the main points of the whole text in a few words.",
      "Sam's boots stuck in the mud. He pulled and pulled.",
      "A farmer came past with a rope.",
      "Soon Sam was free, and they shared a cooldrink.",
    ),
    tryOut("Which one gives the main points of the whole story?", [
      card(
        "Sam gets stuck, and a farmer helps him out.",
        true,
        "Who, what went wrong, and how it ended. Nothing extra.",
      ),
      card(
        "They shared a cooldrink.",
        false,
        "Only a small piece. Without it the story is the same.",
      ),
      card("Sam never got out of the mud.", false, "Check it: the story says he was free."),
    ]),
    tell(
      "Three tests for every answer:",
      "Is it about the whole text?",
      "Does it leave out small details?",
      "Is every part of it true?",
    ),
    tell("Now you. Say in one breath what your whole text is about. Which answer comes closest?"),
  ],
};
const design: WordLesson = {
  kind: "read-design",
  band: "4-7",
  prompt: "Why is 'STOP!' on the pool poster in big red letters?",
  steps: [
    tell(
      "Somebody chose how this looks. What do you see first?",
      "[STOP!]",
      "Shower before you swim.",
    ),
    tryOut("What do the big red letters do for the reader?", [
      card("You look there first.", true, "Even if you only walk past, you see that one word."),
      card("The word gets longer.", false, "It is still four letters. Only its look changes."),
      card(
        "It becomes a name.",
        false,
        "A name gets one capital letter. Here the whole word is big.",
      ),
    ]),
    tell(
      "Letters, colours and pictures all do a job. What would change without them?",
      "BIG LETTERS → you notice it, or hear it loudly",
      "a picture → you see what it is about, or feel something",
      "odd shapes or spaces → you read it in another way",
    ),
    tell("Now you. Imagine ordinary letters, or no picture. What would the reader miss?"),
  ],
};

export const COMPREHENSION_LESSONS_EN: WordLesson[] = mixed([
  words,
  shows,
  mood,
  setting,
  problem,
  teller,
  summary,
  design,
]);
