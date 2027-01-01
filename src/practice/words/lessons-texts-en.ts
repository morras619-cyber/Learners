/** DRAFT English lessons for kinds-texts.ts, not yet read by a teacher. */
import { ABOUT_A_LIFE, WHICH_KIND, WHICH_WORDS } from "./kinds-texts";
import { card, keep, mixed, tell, tryOut, type WordLesson } from "./lesson";

const band = "4-7";

export const TEXT_LESSONS_EN: WordLesson[] = mixed([
  {
    kind: "text-kind",
    band,
    when: (q) => !WHICH_KIND.test(q.prompt),
    prompt: "What makes this text a party invitation?",
    steps: [
      tell(
        "Ask first what the text is for. Lindiwe must come to a party, on the right day.",
        "Hi Lindiwe! Come to my party!",
        "Saturday, 2 o'clock, at 12 Protea Street",
      ),
      tryOut("Which one belongs to every invitation?", [
        card(
          "what you are invited to",
          true,
          "Without it, you do not know what you are going to. So each one has it.",
        ),
        card("the name Lindiwe", false, "It is in this one. Would your invitation say Lindiwe?"),
        card("a menu with prices", false, "That is for a restaurant. And do you see it here?"),
      ]),
      tell(
        "Two small questions for every answer:",
        "Do I see it in this text?",
        "Would another text of this kind have it too?",
      ),
      tell("Now you. What is your text for? Then ask the two small questions about each answer."),
    ],
  },
  {
    kind: "text-kind",
    band,
    when: (q) => WHICH_KIND.test(q.prompt) && !ABOUT_A_LIFE(q),
    prompt: "'2 pies R30, 1 juice R12, total R42. Thank you!' What is this?",
    steps: [
      tell(
        "Three questions help. You can ask them about any text.",
        "Who made it, and for whom?",
        "What is it for?",
        "What does it look like?",
      ),
      keep("2 pies R30, 1 juice R12, total R42", "Who needs this, and what for?", [
        card("Someone checking what they paid", true, "Yes: a till slip."),
        card("Someone who wants to bake", false, "Then you need steps. Here are only prices."),
      ]),
      tell(
        "What a text is for decides what it looks like.",
        "check what I paid → a list with prices and a total",
      ),
      tell("Now you. Who would use it, and what for? Find the name that fits that."),
    ],
  },
  {
    kind: "persuade",
    band,
    when: (q) => !WHICH_WORDS.test(q.prompt),
    prompt: "Why does the soup advert show a laughing family around the table?",
    steps: [
      tell(
        "An advert wants something from you. Ask that first.",
        "GLOW SOUP. Because family comes first.",
        "It wants you to [buy this soup].",
      ),
      tryOut("You see the laughing family. What happens in your head?", [
        card(
          "That looks nice. I want that too.",
          true,
          "That is how it works. You want the feeling.",
        ),
        card(
          "Now I know what is in the soup.",
          false,
          "Look again. Can you see that by looking at the family?",
        ),
        card(
          "Now I know what it costs.",
          false,
          "No price anywhere. The picture does another job.",
        ),
      ]),
      tell(
        "So follow the path from the picture or the words to you.",
        "what I see → what I feel or think → what I then do",
      ),
      tell("Now you. Look at the words or the picture again. What does it make you feel or think?"),
    ],
  },
  {
    kind: "text-kind",
    band,
    when: (q) => WHICH_KIND.test(q.prompt) && ABOUT_A_LIFE(q),
    prompt: "A scolding river, a flood in the news, a letter to Gogo: how do you tell them apart?",
    steps: [
      tell(
        "Two questions help you tell texts like these apart.",
        "Is it true, or made up?",
        "Who writes: the person, or someone else?",
      ),
      tryOut("The first question. Which one is made up?", [
        card("The river scolded the boy.", true, "A river cannot scold. Somebody made this up."),
        card("The river flooded forty houses.", false, "News. You could go and check it."),
        card("Dear Gogo, I saw the flood today.", false, "Somebody tells what they really saw."),
      ]),
      tryOut("The second question. Where does a person write about their own day?", [
        card("Dear Gogo, I saw the flood today.", true, "'I' is the one who writes."),
        card(
          "Ben saw the flood and helped two people.",
          false,
          "Ben's day, but someone else writes.",
        ),
      ]),
      tell("Now you. Is it true or made up? Did the person write it, or someone else?"),
    ],
  },
  {
    kind: "persuade",
    band,
    when: (q) => WHICH_WORDS.test(q.prompt),
    prompt: "Which words in this bread advert push you to buy?",
    steps: [
      tell(
        "An advert tells you things, and it also pushes you. Learn to see the difference.",
        "Bread like Gogo's! Baked at 7 o'clock. R18 a loaf.",
      ),
      tryOut("Which words push you?", [
        card("Bread like Gogo's!", true, "You cannot measure that. It gives you a warm feeling."),
        card(
          "R18 a loaf",
          false,
          "You can check the price at the till. It only tells you something.",
        ),
        card("Baked at 7 o'clock", false, "It sounds nice, but you can go and look at seven."),
      ]),
      tell(
        "Test every answer in the same way.",
        "I can check, count or measure it → it tells me",
        "a feeling, a big claim, a hurry → it pushes me",
      ),
      tell("Now you. Can you check it, or must it only give you a feeling?"),
    ],
  },
  {
    kind: "stereotype",
    band,
    prompt: "Where does this text put a whole group of people in one box?",
    steps: [
      tell(
        "A stereotype says that everybody in a group is the same. It is not fair to them.",
        "a whole group + all the same = a stereotype",
      ),
      tryOut("Which sentence does that?", [
        card(
          "Grandmothers love knitting.",
          true,
          "It is about all grandmothers. But many of them never knit.",
        ),
        card(
          "My gran knits every evening.",
          false,
          "This is about one person, and it may be true.",
        ),
        card("Some grandmothers run races.", false, "'Some' leaves room for the others."),
      ]),
      tell(
        "A stereotype does not always say 'all'. Test it: can you think of someone who is different?",
        "Grandmothers love knitting. → What about [mine]?",
      ),
      tell("Now you. Which answer speaks of a whole group as if they are all alike?"),
    ],
  },
  {
    kind: "real-or-not",
    band,
    prompt: "Which thing in this goat story could you really see one day?",
    steps: [
      tell("In a story anything can happen. Test each thing: could I see it in the real world?"),
      tryOut("Which one could you really see?", [
        card("A goat chews a newspaper.", true, "Strange, but goats do chew paper. It can happen."),
        card("A goat reads a newspaper.", false, "A goat can look at it, but it cannot read."),
        card("A newspaper tells the goat a joke.", false, "Paper cannot talk. Only in a story."),
      ]),
      tell(
        "Strange is not the same as impossible. Look at who does what.",
        "a goat [chews]: yes   a goat [reads]: no",
      ),
      tell("Now you. Check what your question wants: what can happen, or what cannot?"),
    ],
  },
]);
