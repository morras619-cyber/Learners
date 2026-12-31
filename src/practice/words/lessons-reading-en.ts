/**
 * DRAFT English lessons for the reading skills of kinds-reading.ts, not yet read by a teacher.
 * Each has a very small text of its own. It teaches a way to read that works on any text, so it
 * never says anything about the child's own passage or answer.
 */
import { card, inTheText, mixed, tell, tryOut, type WordLesson } from "./lesson";

const theme: WordLesson = {
  kind: "read-theme",
  band: "4-7",
  prompt: "What is the message of the story about Zinhle's kettle?",
  steps: [
    tell(
      "Read this small story. What goes wrong, and what changes at the end?",
      "Zinhle kept her broken kettle a secret.",
      "For days she drank cold tea.",
      "At last she told Dad. He fixed it in a minute.",
    ),
    tryOut("Which one could also help somebody who has no kettle?", [
      card(
        "Ask for help sooner.",
        true,
        "It comes from the whole story, and it is true for other people too. That is a message.",
      ),
      card(
        "Dad fixed the kettle.",
        false,
        "True, but this only tells what happened. A message is what we learn from it.",
      ),
      card(
        "Cold tea is bad for you.",
        false,
        "The story never says that. It only says that she drank it.",
      ),
    ]),
    tell(
      "Message, moral and theme ask: what do we learn? Test every answer with two questions.",
      "Does the whole story show it, up to the end?",
      "Is it true for other people too?",
    ),
    tell("Now you. What changed at the end? What could anybody learn from that?"),
  ],
};
const predict: WordLesson = {
  kind: "read-predict",
  band: "4-7",
  prompt: "You see only the title 'The Empty Fish Tank'. What will the story be about?",
  steps: [
    tell(
      "Use only what you can see. Which words in the title give a clue?",
      "The [Empty] [Fish Tank]",
    ),
    tryOut("Which guess uses both clues?", [
      card("A pet fish has disappeared.", true, "A fish tank, and nothing in it. Both clues fit."),
      card(
        "A boy learns to swim.",
        false,
        "Swimming also has water in it, but where is the fish tank?",
      ),
      card(
        "A fisherman catches ten fish at sea.",
        false,
        "That uses 'fish'. But where is the tank, and what is empty?",
      ),
    ]),
    tell(
      "A prediction is a guess with a reason. Reading on can still show something else.",
      "I think ..., because the title says ...",
    ),
    tell("Now you. Find the strong words in the title. Which answer uses them all?"),
  ],
};
const person: WordLesson = {
  kind: "read-person",
  band: "4-7",
  prompt: "Which word describes Musa best?",
  steps: [
    inTheText("The story never says what Musa is like. It shows it. Tap what he does.", [
      card("Musa's kite was stuck in a tree.", false, "This happened to him. He did nothing yet."),
      card("He tried a stick, a rope and a ladder.", true, "He did this. He did not stop."),
      card("At dark he said: Tomorrow I try again.", true, "His own words show it as well."),
    ]),
    tryOut("Which word fits what he does and says?", [
      card("determined", true, "Three tries, and again tomorrow. He does not give up."),
      card(
        "sad",
        false,
        "Perhaps he was. But no sentence shows it, and it is a feeling that passes.",
      ),
      card("tall", false, "He needed a ladder! And it says how he looks, not what he is like."),
    ]),
    tell(
      "Give a reason each time. No reason in the text? Then leave that word.",
      "He is ..., because he ...",
    ),
    tell("Now you. Start, end or whole story? Look there. What does the person do and say?"),
  ],
};
const rhyme: WordLesson = {
  kind: "read-rhyme",
  band: "4-7",
  prompt: "Which word rhymes with 'chair'?",
  about: "chair",
  steps: [
    tell(
      "Rhyme is for your ears. Say the word aloud, from its last strong sound to the end.",
      "ch[air]",
    ),
    tryOut("Say each word aloud. Which one ends with the same sound?", [
      card("bear", true, "Chair, bear. They look different, but they sound the same at the end."),
      card("chain", false, "The start is the same. Rhyme is about the end."),
      card("ear", false, "It looks like 'bear', but say it: ear, chair. Not the same sound."),
      card("table", false, "They belong together in a kitchen, but they do not sound alike."),
    ]),
    tell(
      "Now you. Say your word aloud, then every answer. Listen from the last strong sound to the end.",
    ),
  ],
};
const table = ["Monday: 6 birds", "Tuesday: 11 birds", "Wednesday: 4 birds"];
const most: WordLesson = {
  kind: "read-most",
  band: "4-7",
  prompt: "On which day did Kabelo see the fewest birds?",
  steps: [
    tell("First find the small word that tells you what to look for: most, or fewest?", ...table),
    tryOut("The question asks for the FEWEST. What do you look for?", [
      card("the smallest number", true, "Fewest means the smallest number: here it is 4."),
      card("the biggest number", false, "That is for 'most'. Read the question once more."),
      card("the first number", false, "The order in the table says nothing. Look at every number."),
    ]),
    tryOut("You found the 4. What is the answer to 'On which day?'", [
      card(
        "Wednesday",
        true,
        "Move from the number back to its name. The question asks for a day.",
      ),
      card("4", false, "That is how many birds. The question asks which day."),
      card("Tuesday", false, "Tuesday has 11, the most. Check the word 'fewest' again."),
    ]),
    tell("Now you. Which way: most or least? Find that number, then read its name."),
  ],
};
const more: WordLesson = {
  kind: "read-more",
  band: "4-7",
  prompt: "How many more birds did Kabelo see on Tuesday than on Monday?",
  steps: [
    tell("Two days are in the question. Find the number for each of them.", ...table),
    tryOut("What does 'how many more than' ask?", [
      card("how big the gap is", true, "From 6 up to 11 is 5 steps. So 11 − 6 = 5 more birds."),
      card(
        "how many on Tuesday",
        false,
        "That is 11. It does not say yet how that differs from Monday.",
      ),
      card(
        "how many together",
        false,
        "Together you add: 6 + 11. 'More than' compares the two days.",
      ),
    ]),
    tell("Check it backwards.", "6 birds and 5 more = 11 birds"),
    tell("Now you. Find the two numbers. How far is it from the small one to the big one?"),
  ],
};
const purpose: WordLesson = {
  kind: "read-purpose",
  band: "4-7",
  prompt: "What is the purpose of this text about the lost cat?",
  steps: [
    tell(
      "Read it. What does the writer hope you will do after reading?",
      "LOST: grey cat with one white paw.",
      "Seen her? Phone Mrs Naidoo.",
    ),
    tryOut("Which purpose fits all of it?", [
      card(
        "to ask readers to help find the cat",
        true,
        "The writer wants you to look and to phone. Every line helps with that.",
      ),
      card(
        "to describe a grey cat",
        false,
        "It does describe her, but only so that you can recognise her.",
      ),
      card("to sell a cat", false, "I see no price, and she wants her cat back."),
    ]),
    tell(
      "Writers mostly want one of these.",
      "you must [know] something",
      "you must [do] or [buy] something",
      "you must [enjoy] something",
    ),
    tell("Now you. What must the reader know, do or enjoy after reading?"),
  ],
};
const reader: WordLesson = {
  kind: "read-reader",
  band: "4-7",
  prompt: "Who is this advert for?",
  steps: [
    inTheText("Who does the writer talk to? Tap the clues.", [
      card("Tired of carrying heavy bags of dog food?", true, "Who buys dog food? A clue."),
      card(
        "We bring it to your door.",
        false,
        "This is what they do. It does not show yet who the advert is for.",
      ),
      card("Your dog will thank you!", true, "'Your dog': the reader has a dog. A clue."),
    ]),
    tryOut("Who fits both clues?", [
      card("people who own dogs", true, "They carry the bags, and it is their dog."),
      card("dogs", false, "The advert is about their food, but dogs do not read it or pay."),
      card(
        "everybody",
        false,
        "Not here: somebody without a dog does not need this. But some texts really are for everybody.",
      ),
    ]),
    tell("Now you. Who is 'you' in the text? Who would need this? That is the audience."),
  ],
};
const choice: WordLesson = {
  kind: "read-choice",
  band: "4-7",
  prompt: "Why does the writer say 'Tick. Tick. Tick.' in the story?",
  steps: [
    tell(
      "Writers choose. Take that part away and read again. What do you lose?",
      "Lwazi waited for the results. [Tick. Tick. Tick.]",
      "Lwazi waited for the results.",
    ),
    tryOut("What did those three words do for you, the reader?", [
      card(
        "I could hear the clock and feel the wait.",
        true,
        "That is why they are there: they do something to the reader.",
      ),
      card(
        "I learned that there was a clock.",
        false,
        "One 'tick' would tell you that. Why three, with a full stop each time?",
      ),
      card(
        "They made the page longer.",
        false,
        "It does get longer, but no writer chooses words for that.",
      ),
    ]),
    tell(
      "It works for a picture, a big letter or a price as well.",
      "Without it: what would I not see, feel or do?",
    ),
    tell("Now you. Take that part away in your mind. What changes for the reader?"),
  ],
};
const all: WordLesson = {
  kind: "read-all",
  band: "4-7",
  prompt: "Choose ALL the things that Ayesha packs for the hike.",
  steps: [
    tell(
      "'Choose all' is a few small questions. Ask each one by itself: yes or no?",
      "Ayesha packs a torch and two apples.",
      "Her raincoat stays at home, because the sky is blue.",
    ),
    tryOut("Take 'a raincoat'. Is it a yes?", [
      card("No, it stays at home.", true, "The word is in the text, but the text says no."),
      card(
        "Yes, I see the word in the text.",
        false,
        "Seeing the word is not enough. Read the whole sentence around it.",
      ),
      card(
        "Yes, you need one on a hike.",
        false,
        "That is a good idea, but it is yours. What does the text say?",
      ),
    ]),
    tryOut("The torch is a yes. Are you done?", [
      card("No, I check every answer.", true, "Right: the apples are a yes too."),
      card("Yes, I have one.", false, "There can be more than one. Look at each of them."),
    ]),
    tell("Now you. Where in the text, table or picture do you see it? Nowhere? Then it is a no."),
  ],
};

export const READING_LESSONS_EN: WordLesson[] = mixed([
  theme,
  predict,
  person,
  rhyme,
  most,
  more,
  purpose,
  reader,
  choice,
  all,
]);
