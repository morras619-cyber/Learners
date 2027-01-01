/**
 * DRAFT second ways of explaining language and reading, English, January 2027 (see lessons-second-en.ts).
 * A teacher must confirm each one (open question 607).
 */
import { card, emoji, pic, tell, tryOut, type Card, type WordStep } from "./lesson";
import type { PictureWord } from "@/questions/pictures";

const see = (show: string[], say: string, cards: Card[], frame?: string): WordStep => ({
  ...tryOut(say, cards, frame),
  show,
});
const p = (word: PictureWord, fits: boolean, reply: string) => pic(word, "en", fits, reply);

/** Start and end of a word get a place on the body: the mix-up is hearing the sound at the start. */
const onArm = (word: PictureWord, line: string): WordStep => ({
  ...tell("Another way: say the word down your arm. The end is at your hand.", line),
  emoji: emoji(word),
});
const ARM = tell("Now you. Say each word down your arm. What is at your hand?");

const HENS = ["Tumi has two hens.", "The hens sleep in a box."];
const BUS = ["On weekdays the bus leaves at six.", "On Sundays it leaves an hour later."];
const KITES = [
  "Grade 5 has a new kite club.",
  "They meet on Fridays.",
  "Last week their twenty kites flew over the school.",
];
const CONCERT = [
  "Nandi must sing tonight.",
  "This morning her voice is gone.",
  "Mia learns the song and sings in her place.",
];
const PACK = [
  "Ayesha packs a torch and two apples.",
  "Her raincoat stays at home, because the sky is blue.",
];
const PAGE = ["[swim]  ...  [syrup]"];
const POTS = ["pot A: 1 kg", "pot B: 3 kg", "pot C: 5 kg"];

export const SECOND_LANGUAGE_EN: Record<string, WordStep[]> = {
  "Which one ends with t?": [
    onArm("dog", "shoulder: d   elbow: o   hand: [g]"),
    tryOut("Now these two. Which one has t at your hand?", [
      p("train", false, "T is at my shoulder. At my hand I hear n."),
      p("cat", true, "C is at my shoulder. T is at my hand. Yes!"),
    ]),
    ARM,
  ],
  "Which one ends with n?": [
    onArm("bus", "shoulder: b   elbow: u   hand: [s]"),
    tryOut("Now these two. Which one has n at your hand?", [
      p("lion", true, "L is at my shoulder. N is at my hand. Yes!"),
      p("net", false, "N is at my shoulder. At my hand I hear t."),
    ]),
    ARM,
  ],
  "Which one ends with sh?": [
    onArm("ship", "shoulder: [sh]   elbow: i   hand: p"),
    {
      ...tryOut("Now say fish down your arm. Where is sh?", [
        card("at my shoulder", false, "I hear f there. Say it slowly: f, i, sh."),
        card("at my hand", true, "Yes. Fish ends with sh. Ship only starts with it."),
      ]),
      emoji: emoji("fish"),
    },
    ARM,
  ],
  "True or false? The hens sleep in a tree.": [
    see(HENS, "Another way: make it a question. Where do the hens sleep?", [
      card("in a tree", false, "The story does not say that. Read the last line."),
      card("in a box", true, "Yes. That is what the story says."),
    ]),
    tryOut("The sentence says: in a tree. Is that your answer too?", [
      card("yes", false, "My answer was box. A box is not a tree."),
      card("no", true, "The story says box. So the sentence is false."),
    ]),
    tell("Now you. Make it a question. Let the story answer first."),
  ],
  "True or false? Tumi has hens.": [
    see(HENS, "Another way: draw the story in your head. What do you see?", [
      card("Tumi and two hens", true, "Yes. That is the picture of this story."),
      card("Tumi and no hens", false, "Read the first line again. Put the hens in."),
    ]),
    tryOut("Now look for this in your picture: Tumi has hens. Is it there?", [
      card("yes", true, "I see Tumi. I see hens. So it is true."),
      card("no", false, "How many hens did you draw? They are hers."),
    ]),
    tell("Now you. Draw only what your story says. Is the sentence in it?"),
  ],
  "nest, jam, van: which comes first?": [
    see(
      ["a b c d e f g h i j k l m", "n o p q r s t u v w x y z"],
      "Another way: cut the alphabet in two. Which word is in the top half?",
      [
        card("nest", false, "N starts the bottom half. Look at the top line."),
        card("jam", true, "Yes. J is in the top half. So jam is first."),
        card("van", false, "V is in the bottom half, near the end."),
      ],
    ),
    see(["n o p q r s t u v w x y z"], "Two are left in this half. Which comes now?", [
      card("nest", true, "Yes. N opens this half. Van is last."),
      card("van", false, "V is near the end. N comes before it."),
    ]),
    tell("Now you. Find the half for each word. All in one half? Say only that half."),
  ],
  "hop, hat, hen: which comes first?": [
    see(
      ["h | op     h | at     h | en"],
      "Another way: hide the h with your finger. Which comes first now?",
      [
        card("op", false, "O comes after a and e."),
        card("en", false, "E is early. But a is earlier."),
        card("at", true, "Yes. A comes first. So hat comes first."),
      ],
    ),
    tell("All three had the h. So the h could not help you choose.", "at, en, op", "hat, hen, hop"),
    tell("Now you. Hide the start that all the words share. Look at what is left."),
  ],
  "goat, bring, sleepy: which is the noun?": [
    tryOut(
      "Another way: try each word here. Then point at it.",
      [
        card("bring", false, "The bring? There is nothing to point at."),
        card("goat", true, "There is the goat! I can point at it. A noun."),
        card("sleepy", false, "The sleepy what? Something is still missing."),
      ],
      "There is the ___!",
    ),
    tell("A noun is a name. So there is something to point at.", "there is the [goat]"),
    tell("Now you. Say 'the' before each word. Can you point at it?"),
  ],
  "dig, spoon, muddy: which is the verb?": [
    tell("Another way: a verb can change for yesterday.", "today: I wash", "yesterday: I wash[ed]"),
    tryOut("Which of these can change for yesterday?", [
      card("dig", true, "Today I dig. Yesterday I dug. Yes, a verb!"),
      card("spoon", false, "A spoon is a spoon, yesterday too. It is a thing."),
      card("muddy", false, "Yesterday I was muddy. The word muddy stays the same."),
    ]),
    tell("Now you. Start with 'Yesterday I ...'. Which word can you use?"),
  ],
  "muddy, sing, bed: which is the adjective?": [
    tryOut("Another way: I see two dogs. Which word tells me which one to wash?", [
      card("bed", false, "A bed is a thing. Both dogs can have one."),
      card("sing", false, "To sing is to do something. Which dog is it?"),
      card("muddy", true, "Yes, the muddy one! It tells what that dog is like."),
    ]),
    tell("Now you. Which word tells what something is like?"),
  ],
  "How do I break up the word beach?": [
    tryOut("Another way: shut your eyes. Say beach slowly. How many sounds?", [
      card("5 sounds", false, "It has five letters. Your ears hear b, ea, ch."),
      card("3 sounds", true, "Yes: b, ea, ch. Ears do not count letters."),
    ]),
    see(["[  ] [  ] [  ]"], "Each sound gets one box. Which one fills three boxes?", [
      card("b-ea-ch", true, "Yes. Three sounds in three boxes."),
      card("b-e-a-ch", false, "That needs four boxes. Ea is only one sound."),
    ]),
    tell("Now you. Count the sounds. Count the parts. Then say the parts. Is it your word?"),
  ],
  "How do I break up the word crisp?": [
    tell(
      "Another way: push the parts together again. Say them faster and faster.",
      "c - r - i ...",
    ),
    tryOut("Which one turns back into crisp?", [
      card("c-i-s-p", false, "I hear cisp. That is not my word."),
      card("c-r-i-s-p", true, "I hear crisp! Nothing is lost."),
      card("c-r-a-s-p", false, "I hear crasp. The middle is not the same."),
    ]),
    tell("Now you. Say the parts fast. Do you get your word back?"),
  ],

  "True or false? The Sunday bus leaves at six.": [
    see(BUS, "Another way: turn it into a question. When does the Sunday bus leave?", [
      card("at seven", true, "Yes. Six o'clock, and then an hour later."),
      card("at six", false, "That is the weekday bus. Read the second line too."),
      card("the text does not say", false, "You can work it out: an hour later than six."),
    ]),
    tryOut("Now look at the statement again: 'at six'. Is that your answer?", [
      card("Yes, they match.", false, "You found seven. The statement says six."),
      card(
        "No, they differ.",
        true,
        "So it is false. Your own answer came first, so six cannot trick you.",
      ),
    ]),
    tell("Now you. Turn the statement into a question. Answer it from the text, and then compare."),
  ],
  "True or false? Visitors may not feed the ducks.": [
    see(
      ["Please keep your bread for yourself."],
      "Another way: say the opposite too. Which of these two fights with the text?",
      [
        card(
          "Visitors may not feed the ducks.",
          false,
          "No fight here. Your bread stays with you, and the ducks get none.",
        ),
        card(
          "Visitors may feed the ducks.",
          true,
          "Yes. If you feed them, you do not keep your bread for yourself.",
        ),
      ],
    ),
    tell(
      "The two cannot both be true. The opposite is false, so the statement is true.",
      "may feed → [fights] with the text",
      "may not feed → [fits] the text",
    ),
    tell(
      "Now you. Say your statement with 'not' and without 'not'. Which one fights with the text?",
    ),
  ],
  "What does the proverb 'A stitch in time saves nine' mean?": [
    see(["A stitch in time saves nine."], "Another way: when would Gogo say this to you?", [
      card("I fixed my bike at once.", false, "Then you need no advice. You have already done it."),
      card("I cannot find a needle.", false, "Gogo is not really talking about needles."),
      card("My bike chain is loose, but I wait.", true, "Yes. She wants you to do something now."),
    ]),
    tryOut("What does Gogo want you to do?", [
      card(
        "Fix it before it gets worse.",
        true,
        "Yes. That is the meaning, without needle and thread.",
      ),
      card(
        "Sew the chain.",
        false,
        "You cannot sew a chain. Listen to the advice, not the picture.",
      ),
    ]),
    tell("Now you. When would somebody say your proverb? What do they want to say with it?"),
  ],
  "'By Friday my school bag was a rubbish bin.' What does this mean?": [
    see(
      ["My school bag was a [treasure chest]."],
      "Another way: put a different picture there. What do you now think is in the bag?",
      [
        card("precious things", true, "Yes. It is still a bag. Only your idea of it changed."),
        card(
          "wood and a lock",
          false,
          "That is how a chest is made. What does it say about the bag?",
        ),
      ],
    ),
    see(["My school bag was a [rubbish bin]."], "Now put the bin back. What changes?", [
      card("The bag is at the gate.", false, "The bag did not move. What do you think is in it?"),
      card(
        "The bag is full of old papers.",
        true,
        "Yes. What the picture changes is what it means.",
      ),
    ]),
    tell(
      "Now you. Put a very different picture in your sentence. What changes? That is your clue.",
    ),
  ],
  "Put these words in dictionary order: cup, camel, clay.": [
    see(["c[u]p", "c[a]mel"], "Another way: take only two words. Which one comes first?", [
      card("cup", false, "Both start with c. Then u is much later than a."),
      card("camel", true, "Yes. A comes before u. These two now have their places."),
    ]),
    see(["camel ... cup"], "Now clay. Where does it go?", [
      card("before camel", false, "L comes after a, so clay comes after camel."),
      card("between them", true, "Yes. L comes after a, but before u."),
      card("after cup", false, "U comes after l, so clay comes before cup."),
    ]),
    tell("Now you. Compare only two words at a time. Which one is earlier each time?"),
  ],
  "The guide words are 'swim' and 'syrup'. Which word is on that page?": [
    see(PAGE, "Another way: hold the dictionary open here. You want 'sweet'. What do you do?", [
      card("page back", true, "Yes. S-w-e comes before s-w-i. It is not on this page."),
      card("stay here", false, "The page only starts at s-w-i. Is e before or after i?"),
      card("page on", false, "E comes before i. You would get further away."),
    ]),
    see(PAGE, "Now you want 'system'. What do you do?", [
      card("stay here", false, "The page stops at s-y-r. Is s before or after r?"),
      card("page on", true, "Yes. S comes after r, so it is on a later page."),
      card("page back", false, "S comes after r. You would get further away."),
    ]),
    tell("Now you. For each word: page back, page on, or stay? You want the one that stays."),
  ],
  "Which word is a synonym of 'silent'?": [
    tryOut("Another way: go through the opposite. What is the opposite of 'silent'?", [
      card("noisy", true, "Yes. Keep that word. It is going to help you choose."),
      card("full", false, "'Full' is the opposite of 'empty'. We need something about sound."),
    ]),
    tryOut("Which of these also has 'noisy' as its opposite?", [
      card("empty", false, "Its opposite is 'full'. So it is not a partner for 'silent'."),
      card("quiet", true, "Yes. The same opposite, and both say there is no sound."),
    ]),
    tell(
      "Now you. What is your word's opposite? Which answer shares it? None? Say what your word means.",
    ),
  ],
  "Which word is the opposite of 'wet'?": [
    tryOut("Another way: take one towel. What can it never be at the same time?", [
      card("wet and clean", false, "It can. Think of a towel that was just washed."),
      card("wet and damp", false, "Damp is already a little wet. They do not shut each other out."),
      card("wet and dry", true, "Yes. The one shuts the other out."),
    ]),
    tryOut("One more test. The towel is not wet at all. What must it be?", [
      card("dry", true, "Yes. Both tests fit, so this is the opposite."),
      card("clean", false, "Not always. It can be full of dust and still not wet."),
    ]),
    tell(
      "Now you. Can something be both at once? Then they are not opposites. Two left? Take the furthest.",
    ),
  ],
  "This pot is ___ than that one.": [
    see(POTS, "Another way: put three pots in a row. Which word can only one of them get?", [
      card("heavier", false, "B is heavier than A, and C is heavier than B. That makes two."),
      card("heaviest", true, "Yes, only C. No pot in the row weighs more."),
    ]),
    see(POTS, "'This pot is ___ than that one.' Can this be about B?", [
      card("Yes, B next to A.", true, "B beats A, but it does not win. So the word is 'heavier'."),
      card(
        "No, only about C.",
        false,
        "The sentence puts just two pots side by side. Look at A and B.",
      ),
    ]),
    tell("Now you. Does your sentence name the winner of them all, or only who beats whom?"),
  ],
  "Fact or opinion: 'Our bridge is 40 metres long'?": [
    see(
      ["Ben: The bridge is pretty.", "Zodwa: The bridge is ugly."],
      "Another way: let two friends disagree. Must one of them be wrong?",
      [
        card(
          "Yes",
          false,
          "Each of them says what they feel. Nobody can prove the other one wrong.",
        ),
        card("No", true, "Both may feel as they do. So each one gives an opinion."),
      ],
    ),
    see(
      ["Ben: It is 40 metres long.", "Zodwa: It is 50 metres long."],
      "And now? Must one of them be wrong?",
      [
        card(
          "Yes",
          true,
          "A bridge has one length. Measure it: 40. That makes Ben's sentence a fact.",
        ),
        card("No", false, "The same bridge cannot be 40 and 50 metres long."),
      ],
    ),
    tell("Now you. Let somebody disagree with your sentence. Could you check who is right?"),
  ],
  "What is the main idea of the text about the kite club?": [
    see(KITES, "Another way: cover the Friday sentence. Do the other two still belong together?", [
      card("No", false, "Read them: a new club, and their kites. They still fit."),
      card("Yes", true, "So Friday is only a detail. The text can do without it."),
    ]),
    see(KITES.slice(1), "Now the club is gone. What happens?", [
      card(
        "I do not know who 'they' are.",
        true,
        "Yes. Everything hangs on the club. That is the main idea.",
      ),
      card("Nothing changes.", false, "Who are 'they'? Whose kites are they?"),
    ]),
    tell("Now you. Take each answer out of the text. Without which one does the rest fall apart?"),
  ],
  "On which day did Kabelo see the fewest birds?": [
    see(
      ["Monday: ● ● ● ● ● ●", "Tuesday: ● ● ● ● ● ● ● ● ● ● ●", "Wednesday: ● ● ● ●"],
      "Another way: draw a dot for each bird. Which day has the shortest row?",
      [
        card("Tuesday", false, "That is the longest row. Kabelo saw the most birds then."),
        card("Wednesday", true, "Yes. The shortest row is the fewest. Its name is the answer."),
        card("Monday", false, "It stands first, but there is a shorter row."),
      ],
    ),
    tell("In a drawing you see it at once.", "longest row → most", "shortest row → fewest"),
    tell("Now you. Put each number on a line, smallest on the left. Which end do you need?"),
  ],
  "Choose ALL the things that Ayesha packs for the hike.": [
    see(PACK, "Another way: cover the answers. Make your own list first. What goes into the bag?", [
      card("torch", false, "That is a start. Read to the end of that sentence."),
      card("torch, apples", true, "Yes. That is the whole list, and it comes from the text."),
      card(
        "torch, apples, raincoat",
        false,
        "Where does the raincoat stay? Read the second line again.",
      ),
    ]),
    tryOut("Now look at the answers: a map, apples, a raincoat, a torch. What do you tick?", [
      card(
        "only what is on my list",
        true,
        "Yes: apples and torch. An answer may use other words for it.",
      ),
      card("a map too", false, "A map is handy on a hike. But it is not on your list."),
    ]),
    tell("Now you. Cover the answers. Make your own list. Then tick what is on it."),
  ],
  "What does 'sputtered' mean?": [
    see(
      ["The bakkie [ ... ].", "It jerked twice and stopped. The tank was empty."],
      "Another way: cover the word and the answers. What would you write there?",
      [
        card("raced away", false, "With an empty tank? Read the second line again."),
        card(
          "coughed and shook",
          true,
          "Yes. Now look for the answer that is closest to your own words.",
        ),
      ],
    ),
    see(
      ["Dad's legs were two wet noodles."],
      "Is it a picture? Act it out. Stand on noodle legs. What happens?",
      [
        card("I sink down.", true, "Yes, they are too weak to hold you. That is how Dad felt."),
        card("I get hungry.", false, "Nobody is eating here. Feel what your legs do."),
      ],
    ),
    tell("Now you. Cover the words, or act them out. Which answer is closest to yours?"),
  ],
  "What is the problem in the story about the concert?": [
    see(CONCERT, "Another way: start at the end. Mia sings. Why was that needed?", [
      card("Mia has a nice voice.", false, "Maybe. But that is no reason to take Nandi's place."),
      card(
        "Nandi could not sing.",
        true,
        "Yes. Mia's singing puts that right. So that was the problem.",
      ),
    ]),
    tryOut("Test it. Nandi wakes up and her voice is fine. What is left of the story?", [
      card(
        "Almost nothing. She just sings.",
        true,
        "Yes. Without the problem there is nothing to put right.",
      ),
      card("The same story.", false, "Would Mia still have to learn the song?"),
    ]),
    tell("Now you. Take each answer out of the story. When is there nothing left to put right?"),
  ],
  "We ___ at the gate after school.": [
    see(
      ["We [meat] at the gate after school."],
      "Another way: draw exactly what the letters say. What do you draw for 'meat'?",
      [
        card(
          "friends together",
          false,
          "That is what your ear hears. But these letters mean food.",
        ),
        card(
          "a piece of food",
          true,
          "Yes. Food at the gate? Your drawing shows it is the wrong word.",
        ),
      ],
    ),
    tryOut("Which letters give you the drawing of friends who come together?", [
      card("meet", true, "Yes. Now the drawing and the sentence agree."),
      card("meat", false, "Those letters gave you the food."),
    ]),
    tell("Now you. Write in each word. What do those letters really say? Does it fit?"),
  ],
};
