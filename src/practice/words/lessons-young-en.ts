/** Writing and spelling for Grades 1 to 3, in English (DRAFT): see kinds-young.ts. */
import { asksYoung } from "./kinds-young";
import { card, inOrder, mixed, tell, tryOut, type WordLesson } from "./lesson";

const ALPHABET = "a b c d e f g h i j k l m n o p q r s t u v w x y z";

const marks: WordLesson[] = [
  {
    kind: "sentence-marks",
    band: "1-3",
    prompt: "the frog jumps: how do I write it?",
    when: asksYoung("start-end"),
    steps: [
      tell(
        "A sentence needs a capital letter at the start and a mark at the end.",
        "[T]he frog jumps[.]",
      ),
      tryOut("Check the start. Then check the end. Tap the one that has both.", [
        card("The frog jumps.", true, "A big T at the start. A full stop at the end."),
        card("The frog jumps", false, "The start is right. But there is no full stop."),
        card("the frog jumps.", false, "The full stop is there. But the t is small."),
      ]),
      tell("Now you. Look at the first letter. Then look at the end."),
    ],
    another: [
      tell(
        "Another way: one finger on the first letter, one finger on the end.",
        "[T]he frog jumps[.]",
      ),
      tell("Now you. Is there a big letter? Is there a mark at the end?"),
    ],
  },
  {
    kind: "sentence-marks",
    band: "1-3",
    prompt: "Who is asking, and who is telling?",
    when: asksYoung("asking"),
    steps: [
      tell("Read each one out loud. One tells. One asks.", "Lunch is at one", "When is lunch"),
      tryOut("Tap the one that asks. It wants an answer.", [
        card("When is lunch?", true, "It wants an answer. So it ends with a question mark."),
        card("Lunch is at one.", false, "That tells me something. So it ends with a full stop."),
      ]),
      tell("Now you. Asking or telling? Choose the mark. Then check the first letter."),
    ],
  },
  {
    kind: "sentence-marks",
    band: "1-3",
    prompt: "Ouch, that hurts: which mark?",
    when: asksYoung("shout"),
    steps: [
      tell("Say it out loud. Would you say it calmly, or with a big feeling?", "Ouch, that hurts"),
      tryOut("Which one shows the big feeling?", [
        card(
          "Ouch, that hurts!",
          true,
          "The exclamation mark shows a big feeling: glad, cross, or a fright.",
        ),
        card("Ouch, that hurts?", false, "The question mark is for asking. Nobody is asking here."),
      ]),
      tell("Now you. Read it out loud. Is it asking, or is it a big feeling?"),
    ],
  },
  {
    kind: "sentence-marks",
    band: "1-3",
    prompt: "lwazi lives in polokwane: where do capitals go?",
    when: asksYoung("name"),
    steps: [
      tell(
        "A person's or a place's own name starts with a capital letter.",
        "[L]wazi  [P]olokwane",
      ),
      tryOut("Tap the one where every capital letter is right.", [
        card("Lwazi lives in Polokwane.", true, "Lwazi and Polokwane are names. Both start big."),
        card("Lwazi lives in polokwane.", false, "Polokwane is the name of a place. It needs a P."),
        card("Lwazi Lives in Polokwane.", false, "Lives is not a name. It stays small here."),
      ]),
      tell("Now you. Find the names. Then check the first word and the end."),
    ],
  },
  {
    kind: "sentence-marks",
    band: "1-3",
    prompt: "mats cups and plates: where does the comma go?",
    when: asksYoung("list"),
    steps: [
      tell(
        "This is a list of three things. A comma keeps two things apart.",
        "mats[,] cups and plates",
      ),
      tryOut("Tap the list with the comma in the right place.", [
        card("mats, cups and plates", true, "Mats, comma, cups. The word and joins the last one."),
        card("mats cups and plates", false, "Mats cups? I cannot hear where the first one stops."),
        card(
          "mats, cups, and, plates",
          false,
          "The word and joins the last two. No comma before or after it here.",
        ),
      ]),
      tell("Now you. Where do two things stand next to each other without and?"),
    ],
  },
];

const abc: WordLesson[] = [
  {
    kind: "abc",
    band: "1-3",
    prompt: "nest, jam, van: which comes first?",
    when: asksYoung("first"),
    steps: [
      tell(
        "Look at the first letters. Which one comes first in the alphabet?",
        "[n]est   [j]am   [v]an",
        ALPHABET,
      ),
      inOrder("Say the alphabet. Tap the words as you meet their first letters.", [
        card("jam", true, "J. I met it first."),
        card("nest", true, "Then n. Nest is next.", "N is right, but I meet j before n."),
        card("van", true, "V is near the end. Van is last.", "V is near the end. Wait for it."),
      ]),
      tell("Now you. Point to each first letter. Then say the alphabet."),
    ],
  },
  {
    kind: "abc",
    band: "1-3",
    prompt: "hop, hat, hen: which comes first?",
    when: asksYoung("second"),
    steps: [
      tell("They all start with h. So look at the next letter.", "h[o]p   h[a]t   h[e]n", ALPHABET),
      inOrder("Tap them in order of the second letter.", [
        card("hat", true, "A is the first letter of the alphabet."),
        card("hen", true, "Then e. Hen is next.", "E comes after a. Look for a first."),
        card("hop", true, "O comes last of the three.", "O comes later than a and e."),
      ]),
      tell("Is the second letter the same too? Then look at the third.", "be[d]   be[g]   be[t]"),
      tell("Now you. What is the first letter that is different?"),
    ],
  },
  {
    kind: "abc",
    band: "1-3",
    prompt: "On which page is the word nail?",
    when: asksYoung("page"),
    steps: [
      tell("In a dictionary, a word lives with its first letter.", "[n]ail"),
      tryOut("On which page do I look for nail?", [
        card("the n page", true, "Nail starts with n. Only the first letter counts."),
        card("the l page", false, "L is at the end. I look at the start."),
        card("the a page", false, "A is in the middle. I look at the start."),
      ]),
      tell("Now you. Look only at the first letter of each word."),
    ],
  },
];

const sorts: WordLesson[] = [
  {
    kind: "word-sort",
    band: "1-3",
    prompt: "goat, bring, sleepy: which is the noun?",
    when: asksYoung("noun"),
    steps: [
      tell("A noun is a naming word. It names a person, animal, place or thing."),
      tryOut("Ask: is this the name of something? Tap one.", [
        card("goat", true, "Goat is the name of an animal. It is a noun."),
        card("bring", false, "Bring is something we do. It names nothing."),
        card("sleepy", false, "Sleepy tells what someone is like. It names nothing."),
      ]),
      tell("Now you. Which word names a person, an animal, a place or a thing?"),
    ],
  },
  {
    kind: "word-sort",
    band: "1-3",
    prompt: "dig, spoon, muddy: which is the verb?",
    when: asksYoung("verb"),
    steps: [
      tell("A verb is a doing word. It tells what someone or something does."),
      tryOut("Ask: can someone do this? Tap one.", [
        card("dig", true, "Yes! Digging is something we do."),
        card("spoon", false, "No. A spoon is a thing."),
        card("muddy", false, "No. Muddy tells what something is like."),
      ]),
      tell("Now you. Which word tells what someone or something does?"),
    ],
  },
  {
    kind: "word-sort",
    band: "1-3",
    prompt: "muddy, sing, bed: which is the adjective?",
    when: asksYoung("adjective"),
    steps: [
      tell("An adjective is a describing word. It tells what something is like."),
      tryOut("Put each word in front of dog. Tap one.", [
        card("muddy", true, "A muddy dog. Yes! Now I know what the dog is like."),
        card("sing", false, "A sing dog? No. Sing is something we do."),
        card("bed", false, "Bed is the name of a thing. It does not describe the dog."),
      ]),
      tell("Now you. Which word tells what something is like? A and the do not."),
    ],
  },
];

const silent = (word: string, letter: string, others: [string, string][]): WordLesson => ({
  kind: "silent-letter",
  band: "1-3",
  prompt: `Say ${word}. Which letter makes no sound?`,
  about: word,
  steps: [
    tell("Some letters are written, but we do not say them.", word),
    tryOut(`Say ${word} slowly. Which letter can you not hear?`, [
      card(letter, true, `I write the ${letter}, but I do not hear it. It is silent.`),
      ...others.map(([l, reply]) => card(l, false, reply)),
    ]),
    tell("Now you. Say each word slowly. Which letter do you see, but not hear?"),
  ],
});

const sounds: WordLesson[] = [
  silent("thumb", "b", [
    ["m", "Thumm. I hear the m at the end."],
    ["u", "I hear the u in the middle."],
  ]),
  silent("sword", "w", [
    ["s", "Sss. I hear the s at the start."],
    ["d", "I hear the d at the end."],
  ]),
  {
    kind: "sound-parts",
    band: "1-3",
    prompt: "How do I break up the word beach?",
    about: "beach",
    when: asksYoung("together"),
    steps: [
      tell(
        "Sometimes two letters make one sound. Then they stay together.",
        "b[ea]ch: ea is one sound",
        "bea[ch]: ch is one sound",
      ),
      tryOut("Say beach slowly. Which one shows each sound once?", [
        card("b-ea-ch", true, "B, ea, ch. Three sounds, three parts."),
        card("b-e-a-ch", false, "E and a work together here. I do not split them."),
        card("b-ea-c-h", false, "C and h work together here. I do not split them."),
      ]),
      tell("Now you. Say the word slowly. Which letters work together?"),
    ],
  },
  {
    kind: "sound-parts",
    band: "1-3",
    prompt: "How do I break up the word crisp?",
    about: "crisp",
    when: asksYoung("each"),
    steps: [
      tell("Say the word slowly. Hold up one finger for every sound.", "c - r - i - s - p"),
      tryOut("Which one has every sound of crisp?", [
        card("c-r-i-s-p", true, "C, r, i, s, p. Five fingers, five sounds."),
        card("c-i-s-p", false, "I hear r after the c. Here the r is gone."),
        card("c-r-i-p", false, "I hear s before the p. Here the s is gone."),
      ]),
      tell("Now you. Say the word slowly. Is every sound there, in order?"),
    ],
  },
];

export const YOUNG_LESSONS_EN: WordLesson[] = mixed([...marks, ...abc, ...sorts, ...sounds]);
