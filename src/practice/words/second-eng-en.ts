/**
 * DRAFT second ways for the widest English kinds of Grades 4 to 7 that had one way only. Each finds
 * the answer by another road: making it, crossing out, or looking from the reader's side. Kept by
 * the example's own question, as in lessons-second-en.ts. No teacher has read them.
 */
import { card, tell, tryOut, type WordStep } from "./lesson";

const CAT = ["LOST: grey cat with one white paw.", "Seen her? Phone Mrs Naidoo."];
const BOOTS = [
  "Sam's boots stuck in the mud. He pulled and pulled.",
  "A farmer came past with a rope.",
  "Soon Sam was free, and they shared a cooldrink.",
];

const herds = (who: string, picture: string, word: string, no: [string, string]): WordStep[] => [
  tell(`Another way: see the group in your mind. What do ${who} do together?`, picture),
  tryOut("Swop the group for animals you know better. Which swop is the most alike?", [
    card(no[0], false, no[1]),
    card(word === "swarm" ? "flies round a bin" : "cows in a field", true, `So: a ${word}.`),
  ]),
  tell("These words must be learnt. Make one funny picture for each word you forget."),
  tell("Now you. Which group that you know looks most like this one? What is its word?"),
];

const mirror = (who: string, other: string, self: string): WordStep[] => [
  tell(
    "Another way: draw an arrow from the one who does it to the one who gets it.",
    `[${who}] made a sandwich → for?`,
  ),
  tryOut("The arrow turns round and comes back. What does that tell you?", [
    card(
      `${who} made ${other} a sandwich.`,
      false,
      `Here the arrow goes to someone else: ${other}.`,
    ),
    card(
      `${who} made ${self} a sandwich.`,
      true,
      "The arrow comes back, like a mirror. So we need 'self'.",
    ),
  ]),
  tell("Now you. Draw the arrow. Does it come back? Then match 'self' to the person or animal."),
];

const WAYS: Record<string, WordStep[]> = {
  "'Peter painted purple pots.' What makes this line fun to say?": [
    tell("Another way: write your own line. Start with a name and its first sound.", "[T]umi ..."),
    tryOut("Which ending keeps the trick going?", [
      card("... eats an apple.", false, "Those words start with other sounds. The trick stops."),
      card("... takes ten tiny tomatoes.", true, "T, t, t, t. Your tongue taps every time."),
    ]),
    tell("Now you. Tap your finger for each word that starts with the same sound. Many taps?"),
  ],
  "'Sue chews blue fruit.' What comes back inside the words?": [
    tell("Another way: look at your mouth in a mirror, or feel it with your hand.", "Sue, blue"),
    tryOut("Say the line. What do your lips do in nearly every word?", [
      card("they close tight, as for m", false, "Say 'Sue' again and hold it. Are your lips shut?"),
      card("they make the same small circle", true, "One vowel sound, so one shape each time."),
    ]),
    tell("Now you. Say the line slowly. Does your mouth make one shape again and again?"),
  ],
  "'The bees buzz.' Why does 'buzz' suit bees so well?": [
    tell("Another way: close your eyes. Let a friend say only that one word.", "buzz"),
    tryOut("Which word lets you guess what is happening, just from its sound?", [
      card("insect", false, "You know what it means. But the word makes no such noise."),
      card("sizzle", true, "You can hear something frying in a pan."),
    ]),
    tell("Now you. Say each word by itself. Can you hear the thing happen?"),
  ],
  "How do you divide 'napkin' into syllables?": [
    tell(
      "Another way: find the vowels first. Each beat has one vowel sound.",
      "n[a]pk[i]n",
      "between them: p k",
    ),
    tryOut("Two letters stand between the vowels. Where do you usually cut?", [
      card(
        "before both letters",
        false,
        "Then the first piece is 'na'. That is not how we say it.",
      ),
      card("between the two letters", true, "One goes left, one goes right: nap and kin."),
    ]),
    tell(
      "Letters that make one sound stay together. Say the pieces to check.",
      "fa-[th]er, not fat-her",
    ),
    tell("Now you. Mark the vowels. What stands between them? Cut there, then say it."),
  ],
  "What is the purpose of this text about the lost cat?": [
    tell("Another way: act as the writer. Why did you go to all this trouble?", ...CAT),
    tryOut("Mrs Naidoo puts up this notice. When will she be glad and take it down?", [
      card("when someone buys a cat", false, "She gives no price. She wants her own cat back."),
      card(
        "when someone phones about the cat",
        true,
        "That is what she hoped for. It is her purpose.",
      ),
    ]),
    tell("Now you. Be the writer of your text. What must happen before you are satisfied?"),
  ],
  "What makes this text a party invitation?": [
    tell(
      "Another way: take one thing out. Is it still the same kind of text?",
      "Come to my party!",
    ),
    tryOut("Which part can you not take out?", [
      card("the street name Protea", false, "Another street is fine. It is still an invitation."),
      card("the words that ask you to come", true, "Without those, nobody is invited."),
    ]),
    tell("Now you. Take out each thing in turn. When does it stop being that kind of text?"),
  ],
  "'2 pies R30, 1 juice R12, total R42. Thank you!' What is this?": [
    tell("Another way: where would you find it? See the place.", "2 pies R30, 1 juice R12"),
    tryOut("Where does a slip of paper like this come from?", [
      card("from a book of stories", false, "A story has people, and things that happen."),
      card(
        "from the till in a shop",
        true,
        "You pay, and the till prints it. So it is a till slip.",
      ),
    ]),
    tell("Now you. Where would you find your text? Who would give it to you?"),
  ],
  "A scolding river, a flood in the news, a letter to Gogo: how do you tell them apart?": [
    tell("Another way: look at how each one starts. The first words tell a lot."),
    tryOut("'Long ago, when rivers could talk ...' What is coming?", [
      card("a news report", false, "News starts with what happened, where and when."),
      card("a made-up story", true, "Rivers cannot talk. 'Long ago' is a story starting."),
    ]),
    tell("Now you. Write the first line of each kind in your mind. Which one is like yours?"),
  ],
  "Why does the writer say 'Tick. Tick. Tick.' in the story?": [
    tell(
      "Another way: sit next to the writer. Listen to what they want.",
      "I want my reader to ...",
    ),
    tryOut("Which wish fits a slow 'Tick. Tick. Tick.'?", [
      card("... know what a clock costs.", false, "Ticking tells nothing about a price."),
      card(
        "... feel how long the wait is.",
        true,
        "Three short, slow sounds. You wait with Lwazi.",
      ),
    ]),
    tell("Now you. Finish it for your writer: I did this because I want my reader to ..."),
  ],
  "Which word fits: a ___ of bees?": herds("bees", "a cloud of small insects", "swarm", [
    "fish in the sea",
    "They swim together. Their word is school.",
  ]),
  "Which word fits: a ___ of elephants?": herds("elephants", "big animals that graze", "herd", [
    "lions in the shade",
    "Lions hunt. Their word is pride.",
  ]),
  "Which word is a collective noun: crew, sailor, boat or sea?": [
    tell(
      "Another way: put the word in this frame.",
      "Many people or animals together make one ___.",
    ),
    tryOut("Which one fits into the frame?", [
      card(
        "Many people together make one boat.",
        false,
        "People can sit in a boat. They are not the boat.",
      ),
      card("Many people together make one crew.", true, "The people are the crew."),
    ]),
    tell("Now you. Put each word in the frame. Are the people or animals the group?"),
  ],
  "Uncle Dan made ___ a sandwich.": mirror("Uncle Dan", "Sam", "himself"),
  "Aunt Rose made ___ a sandwich.": mirror("Aunt Rose", "Sam", "herself"),
  "You see only the title 'The Empty Fish Tank'. What will the story be about?": [
    tell("Another way: test each guess. Would the writer choose this title for it?"),
    tryOut("For which story is 'The Empty Fish Tank' a good title?", [
      card(
        "a day at a swimming lesson",
        false,
        "There is no tank in it. I would pick another title.",
      ),
      card(
        "a fish that is gone one morning",
        true,
        "The tank is empty. The title suits this story.",
      ),
    ]),
    tell("Now you. Take each answer. Would your title be a good name for it?"),
  ],
  "Which word describes Musa best?": [
    tell("Another way: turn it round. What would a person like that do?", "lazy: would ..."),
    tryOut("Musa's kite is stuck. What would a lazy person do?", [
      card("try a stick, a rope and a ladder", false, "That is hard work. That is what Musa did."),
      card("go home and leave it", true, "Musa did not do that. So cross out 'lazy'."),
    ]),
    tell("Now you. Take each word. What would such a person do? Is it what happens in the text?"),
  ],
  "What kind of short form is 'flu'?": [
    tell("Another way: write the full word. Cross out what is not used.", "in[flu]enza"),
    tryOut("What is left of the full word?", [
      card("one letter from each of many words", false, "There is only one full word here."),
      card("one piece, in a row", true, "So 'flu' is a piece cut from a longer word."),
    ]),
    tell("Now you. Write the full form. What is left: a piece, or the first letters?"),
  ],
  "What does 'Sept.' stand for?": [
    tell("Another way: make the short form yourself from each full word."),
    tryOut("You must shorten 'Spring'. Could you get 'Sept.'?", [
      card("yes", false, "Look for the e and the t. Spring does not have them."),
      card("no, there is no e and no t", true, "So cross out 'Spring'. Test the next word."),
    ]),
    tell("Now you. Shorten each full word yourself. Which one gives your short form?"),
  ],
  "Which sentence is the best summary of the story about the boots?": [
    tell("Another way: give each part of the text three words.", ...BOOTS),
    tryOut("Which three notes cover all the parts?", [
      card("mud, mud, more mud", false, "That is only the start. What happened after it?"),
      card("Sam stuck, farmer helps, free", true, "Start, middle and end. Now make one sentence."),
    ]),
    tell("Now you. Make a note for each part. Which answer covers all your notes?"),
  ],
};

/** The card that fits stands first in every other one, so that its place tells nothing. */
const turned = (s: WordStep): WordStep =>
  s.act?.kind === "try" ? { ...s, act: { ...s.act, cards: [...s.act.cards].reverse() } } : s;
export const SECOND_ENG_EN: Record<string, WordStep[]> = Object.fromEntries(
  Object.entries(WAYS).map(([prompt, steps], i) => [prompt, i % 2 ? steps.map(turned) : steps]),
);

/** Two grammar lessons keep their second way with them (lessons-grammar-en.ts). */
export const SEMICOLON_AGAIN: WordStep[] = [
  tell(
    "Another way: find who does what. Each half needs its own who and its own verb.",
    "[The bell] rang    [we] ran",
  ),
  tryOut("Where does the second 'who' start?", [
    card("at 'rang'", false, "Rang is what the bell did. It still belongs to the bell."),
    card("at 'we'", true, "Here a new who begins. The semicolon stands just before it."),
  ]),
  tell("Now you. Find the first who and verb. Where does the second who begin?"),
];

export const ABSTRACT_AGAIN: WordStep[] = [
  tell("Another way: ask an artist to draw only the thing itself.", "a hammer: easy"),
  tryOut("Draw anger, with no person in the picture. Can it be done?", [
    card("yes, a red face", false, "That is a face. You drew a person who is angry."),
    card("no, I can only show someone who has it", true, "So it is a name for an idea or feeling."),
  ]),
  tell("Now you. Is it a name? Could you draw only that, or only someone who has it?"),
];
