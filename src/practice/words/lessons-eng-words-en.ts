/**
 * DRAFT lessons about words in a sentence for English of Grades 1 to 3 (kinds-eng.ts): the missing
 * word, time, one and many, who owns it, pronouns, capital letters, and what a story is about. The
 * second way is another way to find out, not other words. No lesson says "it sounds right": a child
 * who learns English as an extra language cannot always hear that. Made up for Learners; no teacher
 * has read them.
 */
import { inOrder, card, mixed, tell, tryOut, type WordLesson } from "./lesson";
import { look, young } from "./lessons-eng-sounds-en";

const LIZARD = "The lizard ___ on the wall.";
const KITTEN = "My kitten plays ___ the wool.";
const SHOES = "My shoes are wet. I ___ in the puddle.";

const gaps: WordLesson[] = [
  young(
    "gap-read",
    "word",
    LIZARD,
    [
      tell("Read to the gap. Stop. What do you still want to know?", "The lizard ..."),
      tryOut(
        "I want to know what the lizard does. Which word tells that?",
        [
          card("sits", true, "The lizard sits on the wall. Now I know what it does."),
          card("green", false, "That tells how it looks. I still want to know what it does."),
          card("my", false, "My needs a thing after it: my bag. It does not tell what it does."),
        ],
        LIZARD,
      ),
      tell("Now you. Is a doing word missing, a thing, or what something is like?"),
    ],
    [
      tell("Another way: make a picture in your head. What can you see?", LIZARD),
      tryOut(
        "Which word can you put into the picture?",
        [
          card("my", false, "I cannot see the lizard do that. The picture stays empty."),
          card("sits", true, "I see it: a lizard that sits on a wall. The picture is full."),
        ],
        LIZARD,
      ),
      tell("Now you. See your sentence like a picture. Which word finishes it?"),
    ],
  ),
  young(
    "gap-read",
    "word",
    "Ayanda puts the ___ on the table.",
    [
      tell("Look at the word before the gap. After 'the' comes a thing.", "puts the [?]"),
      tryOut(
        "Which word is the name of a thing you can put down?",
        [
          card("plates", true, "Plates are things. They can stand on a table."),
          card("run", false, "Run is something we do. Nobody can put it on a table."),
          card("they", false, "They stands for people or things. It does not come after 'the'."),
        ],
        "Ayanda puts the ___ on the table.",
      ),
      tell("Now you. Look just before the gap. What must come after it?"),
    ],
    [
      tell("Another way: turn it into a question.", "Ayanda puts [what] on the table?"),
      tryOut("Which word answers the question?", [
        card("run", false, "Puts what? Run. That is no answer."),
        card("plates", true, "Puts what? The plates. That answers it."),
      ]),
      tell("Now you. Ask who, what or where at the gap. Which word answers?"),
    ],
  ),
  young(
    "gap-read",
    "meaning",
    "The ___ is on my head. (cap, map, tap)",
    [
      tell("These words look alike. So read each one carefully first.", "[c]ap   [m]ap   [t]ap"),
      tryOut(
        "Now think what each thing is. Which one do you wear on your head?",
        [
          card("cap", true, "I wear a cap. It fits the sentence."),
          card("map", false, "A map shows the way. I do not wear it."),
          card("tap", false, "Water comes out of a tap. It is not on my head."),
        ],
        "The ___ is on my head.",
      ),
      tell("Now you. Read each word slowly. What does it mean? Does that fit?"),
    ],
    [
      tell("Another way: draw each word quickly, next to the sentence.", "cap   map   tap"),
      tryOut("Which drawing can you put on a head?", [
        card("the tap", false, "A tap sits on a wall or a pipe."),
        card("the cap", true, "That goes on a head. So that is the word."),
      ]),
      tell("Now you. Think of a drawing for each word. Which one belongs there?"),
    ],
  ),
  young(
    "gap-read",
    "small-link",
    KITTEN,
    [
      tell("A small word can hold two parts together.", "My kitten plays", "the wool"),
      tryOut(
        "Which small word joins the two parts?",
        [
          card("with", true, "Plays with the wool. Now I know what it plays with."),
          card("she", false, "She stands for a girl. It does not join the two parts."),
          card("red", false, "Red tells what something looks like. It joins nothing here."),
        ],
        KITTEN,
      ),
      tell("Now you. What comes before the gap? What comes after it? What joins them?"),
    ],
    [
      tell("Another way: say only the two parts. What do you still want to know?", KITTEN),
      tryOut("My kitten plays ... the wool. What does the small word tell me?", [
        card("what it plays with", true, "So the small word is with."),
        card("who owns the kitten", false, "My tells that already."),
      ]),
      tell("Now you. Say the part before the gap, then all after it. What joins them?"),
    ],
  ),
  young(
    "gap-read",
    "small-link",
    "The bag is ___ the chair. (under, run, we)",
    [
      tell("A small word can hold two parts together.", "The bag is", "the chair"),
      tryOut(
        "Which small word joins the two parts?",
        [
          card("under", true, "Under the chair. Now I know where the bag is."),
          card("run", false, "Run is something we do. It does not join the two parts."),
          card("we", false, "We stands for people. It does not join the two parts."),
        ],
        "The bag is ___ the chair.",
      ),
      tell("Now you. What comes before the gap? What comes after it? What joins them?"),
    ],
    [
      tell("Another way: read the whole sentence with each word. Cross out what cannot be."),
      tryOut("Which sentence is left?", [
        card(
          "The bag is run the chair.",
          false,
          "Is run the chair? That tells me nothing. Cross it out.",
        ),
        card(
          "The bag is we the chair.",
          false,
          "We the chair? That tells me nothing. Cross it out.",
        ),
        card("The bag is under the chair.", true, "I can see it in my mind. This one is left."),
      ]),
      tell("Now you. Read the whole sentence each time, to the very end. Which one is left?"),
    ],
  ),
  young(
    "gap-read",
    "small-join",
    "We wash our hands ___ we cook. (before, soap, they)",
    [
      tell("There are two things here. A small word joins them.", "We wash our hands", "we cook"),
      tryOut(
        "Which small word can join them?",
        [
          card("before", true, "First we wash. After that we cook. Before joins the two."),
          card("soap", false, "Soap is a thing. It joins nothing."),
          card("they", false, "They stands for people. It joins nothing."),
        ],
        "We wash our hands ___ we cook.",
      ),
      tell("Now you. What comes before the gap? What comes after it? What joins them?"),
    ],
    [
      tell("Another way: make two short sentences first.", "We wash our hands.", "We cook."),
      tryOut("How do the two belong together?", [
        card("they do not belong together", false, "Clean hands are for cooking!"),
        card("one comes first, the other after it", true, "So I need a word that tells when."),
      ]),
      tell("Now you. Say both. Is one a reason? Does one come later? Or a surprise?"),
    ],
  ),
  young(
    "gap-read",
    "small-who",
    "___ are good swimmers.",
    [
      tell("The gap is at the start. Who are good swimmers? I need people.", "[Who] are ...?"),
      tryOut(
        "Which word can stand for people?",
        [
          card("You", true, "You are good swimmers. Now I know who."),
          card("With", false, "With joins two parts. It does not tell who."),
          card("Big", false, "Big tells what someone is like. It does not tell who."),
        ],
        "___ are good swimmers.",
      ),
      tell("Now you. Who is it? Is it one, or more? Which word can stand for them?"),
    ],
    [
      tell("Another way: put in a name first.", "[Zodwa and Ben] are good swimmers."),
      tryOut("It works with names. Which word can take their place?", [
        card("With", false, "With are good swimmers. That does not tell who."),
        card("You", true, "I can say it to them: you are good swimmers."),
      ]),
      tell("Now you. Fill the gap with your own word. Which card does the same job?"),
    ],
  ),
  young(
    "gap-read",
    "small-who",
    "Dad helps ___. (us, big, in)",
    [
      tell("Dad helps ... who? I need a word for people.", "Dad helps [who]?"),
      tryOut(
        "Which word can stand for people?",
        [
          card("us", true, "Dad helps us. That is me and the others."),
          card("big", false, "Big tells what someone is like. It does not tell who."),
          card("in", false, "In tells where. It does not tell who."),
        ],
        "Dad helps ___.",
      ),
      tell("Now you. Ask who at the gap. Which word can stand for a person?"),
    ],
    [
      tell("Another way: put in a name first.", "Dad helps [Ben and me]."),
      tryOut("It works with names. Which word can take their place?", [
        card("in", false, "Dad helps in. That does not tell who."),
        card("us", true, "Ben and me: that is us."),
      ]),
      tell("Now you. Put a name in the gap. Which word can take its place?"),
    ],
  ),
  young(
    "gap-read",
    "small-whose",
    "We sweep ___ classroom. (our, sweep, we)",
    [
      tell("Look just after the gap. Ask: whose, or which one?", "[whose] classroom?"),
      tryOut(
        "Which word tells whose classroom it is?",
        [
          card("our", true, "Our classroom. It belongs to all of us."),
          card("we", false, "We tells who sweeps, not whose it is."),
          card("sweep", false, "Sweep is what we do. It is not about whose."),
        ],
        "We sweep ___ classroom.",
      ),
      tell(
        "Now you. Which word can stand right in front, and tells whose or which one?",
        "our bag, not ours bag",
        "Ben's bag, not Ben bag",
      ),
    ],
    [
      tell("Another way: think of the thing and point to it. Say who it belongs to."),
      tryOut("You point to the classroom and say a word in front. Which fits?", [
        card("sweep classroom", false, "Now nobody knows whose it is."),
        card("our classroom", true, "I point to it, and I know whose it is."),
      ]),
      tell(
        "Now you. Point to it. Say each word right in front. Which one fits?",
        "our bag, not ours bag",
        "Ben's bag, not Ben bag",
      ),
    ],
  ),
  young(
    "gap-read",
    "small-point",
    "___ are my shoes. (These, Jump, With)",
    [
      tell("You can point to a thing and not say its name.", "[?] are my shoes."),
      tryOut(
        "Which small word can you say while you point?",
        [
          card("These", true, "I point to the shoes and say: these are my shoes."),
          card("Jump", false, "Jump is something we do. It does not stand for a thing."),
          card("With", false, "With joins two parts. It does not stand for a thing."),
        ],
        "___ are my shoes.",
      ),
      tell("Now you. Point to the thing in your mind. Which small word can you say?"),
    ],
    [
      tell("Another way: put a thing in the gap first.", "[The red ones] are my shoes."),
      tryOut("Now use one small word in its place. Which one can it be?", [
        card("With are my shoes.", false, "With what? It does not stand for the red ones."),
        card("These are my shoes.", true, "These stands for the red ones."),
      ]),
      tell("Now you. Put a thing in the gap. Which small word can take its place?"),
    ],
  ),
  young(
    "gap-read",
    "small-mine",
    "The red ball is ___. (yours, this, no)",
    [
      tell(
        "I know which ball: the red one. What can I still tell about it?",
        "The red ball is ...",
      ),
      tryOut(
        "Which word tells who it belongs to?",
        [
          card("yours", true, "It belongs to you. I do not have to say ball again."),
          card("this", false, "This points to a ball. But I know which ball already."),
          card("no", false, "No answers a question. It tells nothing about the ball."),
        ],
        "The red ball is ___.",
      ),
      tell("Now you. Which word tells who it belongs to?"),
    ],
    [
      tell("Another way: make it longer.", "It is your ball.", "The ball is [yours]."),
      tryOut("Which two words became the one word yours?", [
        card("the red", false, "Those words are still there: the red ball."),
        card("your ball", true, "Yours says both: you, and the ball."),
      ]),
      tell("Now you. Say who owns it, the long way. Which one word says the same?"),
    ],
  ),
  young(
    "gap-read",
    "small-much",
    "The mountain is ___ high. (really, climb, he)",
    [
      tell("Leave the gap out. I still understand it.", "The mountain is high."),
      tryOut(
        "Which word can stand before high and make it stronger?",
        [
          card("really", true, "Really high: more than just high."),
          card("climb", false, "Climb is something we do. It does not make high stronger."),
          card("he", false, "He stands for a boy or a man. It does not make high stronger."),
        ],
        "The mountain is ___ high.",
      ),
      tell("Now you. Look after the gap. Which word says more, or more than is good?"),
    ],
    [
      tell("Another way: show it with your hands.", "high", "[really] high"),
      tryOut("Show high. Then show really high. What did your hands do?", [
        card("they went up more", true, "The small word tells how much. It makes high bigger."),
        card(
          "they showed another mountain",
          false,
          "It is the same mountain. Only how high changed.",
        ),
      ]),
      tell("Now you. Take the word after the gap, but more of it. Which word says that?"),
    ],
  ),
  young(
    "gap-read",
    "small-helper",
    "You ___ wash the cup. (must, cup, she)",
    [
      tell("Find the doing word. There is room for a helper here.", "You ___ [wash] the cup."),
      tryOut(
        "Which word can help wash?",
        [
          card("must", true, "You must wash. The helper stands with the doing word."),
          card("she", false, "She stands for a girl. It is no helper."),
          card("cup", false, "A cup is a thing. It is not a helper."),
        ],
        "You ___ wash the cup.",
      ),
      tell("Now you. Find the doing word. Which word can help it?"),
    ],
    [
      tell("Another way: leave the gap out. Is the sentence still right?", "You wash the cup."),
      tryOut("It still works. So what did the small word add?", [
        card("a new thing", false, "No new thing comes in."),
        card("it has to be done", true, "Must adds it. A helper adds a little to the doing word."),
      ]),
      tell("Now you. Is it a question, or about what is possible? Find the helper."),
    ],
  ),
  young(
    "gap-read",
    "small-be",
    "The socks ___ wet. (were, sock, he)",
    [
      tell("Read it without the gap. Something is missing.", "The socks ... wet."),
      tryOut(
        "Which little verb joins the socks to wet?",
        [
          card("were", true, "The socks were wet. Now it is a sentence."),
          card("sock", false, "Sock is a thing. I know it already."),
          card("he", false, "He stands for a boy. I know what it is about: the socks."),
        ],
        "The socks ___ wet.",
      ),
      tell("Now you. Who is it about? What do you know about them? What joins the two?"),
    ],
    [
      tell("Another way: what kind of word is each card?", "a thing   a person   a little verb"),
      tryOut("The sentence has no verb yet. Which card is a verb?", [
        card("he", false, "He stands for a person. It is no verb."),
        card("were", true, "Were is a little verb, like the verb be."),
      ]),
      tell("Now you. Is there a verb in your sentence? Which card can be one?"),
    ],
  ),
  young(
    "gap-read",
    "clue",
    SHOES,
    [
      tell("There are two sentences. One of them gives a clue.", "[My shoes are wet.]"),
      tryOut(
        "My shoes are wet. So what did I do in the puddle?",
        [
          card("stepped", true, "I stepped in it. That is why my shoes are wet."),
          card("slept", false, "Nobody sleeps in a puddle. And why only the shoes?"),
          card("yellow", false, "Yellow is a colour. It does not tell what I did."),
        ],
        SHOES,
      ),
      tell("Now you. Read both sentences. What does the other one tell you?"),
    ],
    [
      tell("Another way: see both sentences in your mind, like a film.", SHOES),
      tryOut("In your film: what do the feet do, so that the shoes get wet?", [
        card("they step in the water", true, "Yes. So the missing word is about stepping."),
        card("they stay in bed", false, "Then my shoes stay dry. That is not the story."),
      ]),
      tell("Now you. See both sentences in your mind. Which word belongs in your film?"),
    ],
  ),
];

const line = (a: string, b: string, c: string) => [`before: ${a}`, `now: ${b}`, `later: ${c}`];
/** "Money" and "hours" are not poured: there the second way looks at the word itself. */
const ODD = /^(money|hours)$/i;
const byTheWord = (l: WordLesson): WordLesson => ({
  ...l,
  another: [
    tell("Another way: look for two words, one for one thing and one for more.", "spoon, spoon[s]"),
    tryOut("Take the s off spoons. What is left?", [
      card("spoon: a word for just one", true, "One spoon, more spoons. So we can count them."),
      card("nothing I know", false, "Read it again without the s: spoon."),
    ]),
    tell(
      "Soup has no such pair here. We do not say: one soup, two soups.",
      "one spoon, two spoons",
    ),
    tell("Now you. Make a pair for each word: one ..., two ... Which words have a pair?"),
  ],
  when: (q) => !l.when!(q) && l.when!({ ...q, options: q.options.filter((o) => !ODD.test(o)) }),
});
const time: WordLesson[] = [
  young(
    "when-sentence",
    "past",
    "Which sentence tells about last week?",
    [
      tell("Last week is over. So look for something that is over."),
      tryOut("Look at the verb in each sentence. Which one is over?", [
        card("Dad fixed the gate.", true, "Fixed. He did it, and it is over."),
        card("Dad fixes the gate.", false, "Fixes. That is now, or every day."),
        card("Dad will fix the gate.", false, "Will fix. He still has to do it."),
      ]),
      tell("Now you. Find the verb in each sentence. Which one is over?"),
    ],
    [
      tell(
        "Another way: put each sentence on a time line.",
        ...line("Dad fix[ed]", "Dad fixes", "Dad [will] fix"),
      ),
      tryOut("Where does last week go?", [
        card("before", true, "Yes. So I need the sentence on that line."),
        card("later", false, "Later still has to come. Last week is over."),
      ]),
      tell("Now you. Put each of your sentences on the line. Which one stands at before?"),
    ],
  ),
  young(
    "when-sentence",
    "future",
    "Which sentence tells about next month?",
    [
      tell("Next month must still come. So nobody has done it yet."),
      tryOut("Which sentence still has to happen?", [
        card("Gogo will plant beans.", true, "Will plant. She still has to do it."),
        card("Gogo planted beans.", false, "Planted. That is over."),
        card("Gogo is planting beans.", false, "Is planting. She is busy now."),
      ]),
      tell("Now you. Which sentence must still come? Look for a little word that helps."),
    ],
    [
      tell(
        "Another way: ask one question each time.",
        "Can I go and look at it now?",
        "Is it done?",
      ),
      tryOut("Gogo will plant beans. Can I see the beans in the ground now?", [
        card("no, not yet", true, "It is not done, and she is not busy. So it is later."),
        card("yes, now", false, "Will tells me: wait. It still has to happen."),
      ]),
      tell("Now you. Is it done, is it busy now, or must you wait?"),
    ],
  ),
  young(
    "when-sentence",
    "now",
    "Which sentence tells what you see this minute?",
    [
      tell("This minute: someone is busy. Two parts show that.", "[is] + cook[ing]"),
      tryOut("In which sentence is someone busy?", [
        card("Mom is cooking rice.", true, "Is and cooking. She is busy now."),
        card("Mom cooked rice.", false, "Cooked. That is over."),
        card("Mom will cook rice.", false, "Will cook. She still has to do it."),
      ]),
      tell("Now you. Look for am, is or are, and a word with ing."),
    ],
    [
      tell("Another way: be the camera. What can you film right now?", "click!"),
      tryOut("Which one can you film this minute?", [
        card("Mom cooked rice.", false, "The cooking is over. I can only film the plate."),
        card("Mom is cooking rice.", true, "I can film it: she stirs the pot now."),
      ]),
      tell("Now you. Which sentence can you film right now?"),
    ],
  ),
  young(
    "when-sentence",
    "make past",
    "Make it past: Ben kicks the tin.",
    [
      tell("Put yesterday in front. Then the verb must change.", "Yesterday Ben ..."),
      tryOut("Which one goes with yesterday?", [
        card("Ben kicked the tin.", true, "Kicked: it is over. With ed the s goes away."),
        card("Ben kicking the tin.", false, "Kicking needs a helper: is kicking. That is now."),
        card("Ben will kick the tin.", false, "Will kick still has to happen."),
      ]),
      tell("Some verbs have their own past word.", "kick: kick[ed]", "take: [took]"),
      tell("Now you. Say yesterday first. How does the verb change?"),
    ],
    [
      tell("Another way: change only the verb. All the other words stay.", "Ben [kicks] the tin."),
      tryOut("Kick is an ordinary verb. What do I add for the past?", [
        card("ing", false, "Kicking is for when he is busy."),
        card("ed", true, "Kick, kicked. Now I put it back in the sentence."),
      ]),
      tell("Now you. Find the verb. Ordinary verb: add ed. Or does it have its own word?"),
    ],
  ),
  young(
    "when-sentence",
    "make future",
    "Make it future: Sam opens the shop.",
    [
      tell("It must still happen. The helper will tells us that.", "Sam [will] ..."),
      tryOut("After will the verb gets no ending. Which one is that?", [
        card("Sam will open the shop.", true, "Will, and then just open."),
        card("Sam will opens the shop.", false, "After will there is no s."),
        card("Sam opened the shop.", false, "Opened is over. There is no will."),
      ]),
      tell("Now you. Look for will. Then look at the verb: no s, no ed."),
    ],
    [
      tell("Another way: build it from three parts.", "who + will + what they do"),
      inOrder("Put the parts in order.", [
        card("Sam", true, "Sam is the one who does it."),
        card("will", true, "Will tells me that it still must come.", "First I want to know who."),
        card("open", true, "Just open. Nothing is added to it.", "Will comes before it."),
        card("opens", false, "With will, the verb does not need the s."),
      ]),
      tell("Now you. Who is it? Then will. Then the verb with nothing added."),
    ],
  ),
  young(
    "past-own",
    "own",
    "What is the past of ring?",
    [
      tell("Most verbs take ed for the past. Some do not. They have their own word."),
      tryOut("The bell rings now. What did it do yesterday?", [
        card("rang", true, "The bell rang. The i became an a. No ed at the end."),
        card("ringed", false, "Ring does not take ed. Many children try this one first."),
        card("rings", false, "Rings is for now, or for every day."),
      ]),
      tell("You learn these words one by one.", "ring: [rang]", "take: [took]", "buy: [bought]"),
      tell("Now you. Say: yesterday I ... Which own word have you read or heard?"),
    ],
    [
      tell(
        "Another way: first take away the ones for now.",
        "ends with s: for now, or every day",
        "ends with ing: needs is or was",
      ),
      tryOut("Rang and ringed are left. Which one have you seen in a story?", [
        card("The bell ringed.", false, "I do not find that in books."),
        card("The bell rang.", true, "Yes. In stories the bell rang."),
      ]),
      tell("Now you. Take away the ones for now. Which of the others is in stories?"),
    ],
    { about: "ring" },
  ),
  young(
    "time-now",
    "ing",
    "Look! The monkey is ___ the tree.",
    [
      tell("Is stands before the gap. So someone is busy.", "The monkey [is] ..."),
      tryOut(
        "After am, is or are, a busy verb ends with ing. Which one fits?",
        [
          card("climbing", true, "Is climbing. The monkey is busy now."),
          card("climbs", false, "The monkey climbs: then there is no is in front."),
          card("climbed", false, "Climbed is over. But look: it is busy!"),
        ],
        "Look! The monkey is ___ the tree.",
      ),
      tell("Now you. Look for am, is or are. Then look for ing. You need both."),
    ],
    [
      tell(
        "Another way: show it with two fingers on the table. Say what you do.",
        "I am climb[ing].",
      ),
      tryOut("What do you say while you do it?", [
        card("I climbed.", false, "I say that when I am down again."),
        card("I am climbing.", true, "I say that while I am busy. Am and ing go together."),
      ]),
      tell("Now you. Show it with two fingers on the table. What do you say?"),
    ],
  ),
  young(
    "time-now",
    "time-word",
    "We visit Gogo ___. (every month, last month)",
    [
      tell("The verb is there. The time is missing.", "We [visit] Gogo ..."),
      look(["visit, visits", "visit[ed]"], "Look at the verb: visit. What does it tell?", [
        card("it still happens", true, "Visit has no ed. It happens again and again."),
        card("it is over", false, "For that we say visited."),
      ]),
      tryOut(
        "Which time goes with visit?",
        [
          card("every month", true, "Again and again. That goes with visit."),
          card("last month", false, "Last month is over. Then we say: we visited Gogo."),
        ],
        "We visit Gogo ___.",
      ),
      tell("Now you. Look at the verb. Over, or does it still happen? Find that time."),
    ],
    [
      tell("Another way: put a time in front. Then look at the verb.", "Last month we ... Gogo."),
      tryOut("Which verb goes with last month?", [
        card("visited", true, "Last month is over, so the verb must change."),
        card("visit", false, "Visit is for what still happens."),
      ]),
      tell("My sentence says visit. So last month does not fit.", "We [visit] Gogo ..."),
      tell("Now you. Put each time in front. Must the verb change? Then cross out that time."),
    ],
  ),
  young(
    "time-now",
    "usual",
    "Every night the owl ___ for food.",
    [
      tell("Every night: again and again. Tonight, and tomorrow night too."),
      tryOut(
        "Which word is for again and again?",
        [
          card("hunts", true, "Every night it hunts. One owl, so the verb gets an s."),
          card("hunt", false, "I, you, we and they hunt. But this is one owl."),
          card("hunting", false, "Hunting needs a helper in front: is hunting."),
        ],
        "Every night the owl ___ for food.",
      ),
      tell("Who does it? That tells you about the s.", "I, you, we, they: hunt", "it: hunt[s]"),
      tell("Now you. It happens again and again. Then look who does it."),
    ],
    [
      tell("Another way: put it on a week chart.", "Mon: yes   Tue: yes   Wed: yes"),
      tryOut("The owl does it on all the days. What do I write above the chart?", [
        card("The owl is hunting.", false, "That is only now. I need every day."),
        card("The owl hunts.", true, "That is true for every day on the chart."),
      ]),
      tell("Now you. Which word is true for every day? Who does it? Look at the s."),
    ],
  ),
];

const many: WordLesson[] = [
  young(
    "many-ending",
    "s",
    "Dad packs four ___. (shirt, shirts, shirtes)",
    [
      tell("Four is more than one. The word must show that at the end.", "shirt", "shirt[s]"),
      tryOut(
        "Which one shows more than one shirt?",
        [
          card("shirts", true, "Shirt and s. That is all it needs."),
          card("shirt", false, "That is only one. Dad has four."),
          card("shirtes", false, "Shirt does not need es. I can say shirts with no trouble."),
        ],
        "Dad packs four ___.",
      ),
      tell("Now you. Which word shows that there is more than one? Then check the end."),
    ],
    [
      tell("Another way: draw them, and write the word below.", "▢  shirt", "▢ ▢ ▢ ▢  shirt?"),
      tryOut("What is missing below the four?", [
        card("an s", true, "One shirt, four shirts. Only an s is added."),
        card("nothing", false, "Then I cannot see that there are four."),
      ]),
      tell("Now you. Draw it. Is it one, or more? What do you write at the end?"),
    ],
  ),
  young(
    "many-ending",
    "es",
    "We pack the lunch ___. (box, boxs, boxes)",
    [
      tell("Most words just take s. Say box with an s. It gets stuck.", "box + s ?"),
      tryOut("After x, s, sh and ch we add es. Which one is right?", [
        card("boxes", true, "Box-es. Now I can say it: two beats."),
        card("boxs", false, "The x already ends with an s sound. Another s does not fit."),
        card("box", false, "That is only one box."),
      ]),
      tell("Now you. Look at the last letters. Is it x, s, sh or ch?"),
    ],
    [
      tell(
        "Another way: clap it. One thing, then more than one.",
        "box: clap",
        "box·es: clap clap",
      ),
      tryOut("Sandwich, sandwiches. Did you hear one more clap?", [
        card("yes, one more", true, "That extra clap is es. So I write es."),
        card("no, the same", false, "Clap again: sand-wich. Sand-wich-es."),
      ]),
      tell("Now you. An extra clap? Is there an e at the end already? Then only s."),
    ],
  ),
  young(
    "many-ending",
    "find",
    "Which word names more than one: lid, lids or lip?",
    [
      tell("Find the two words that belong together. One has a bit more.", "lid", "lid[s]"),
      tryOut("Which one names more than one thing?", [
        card("lids", true, "Lid and s: more than one lid."),
        card("lid", false, "That is only one lid."),
        card("lip", false, "One lip. That is another word."),
      ]),
      tell("Not every s means more than one.", "gas, plus: take off the s. What is left?"),
      tell("Now you. Take off the s. Is a word for one thing left?"),
    ],
    [
      tell("Another way: put a number in front of each word.", "one ...", "five ..."),
      tryOut("Which word can stand after five?", [
        card("lid", false, "One lid. Not five lid."),
        card("lids", true, "Five lids. So it means more than one."),
      ]),
      tell("Now you. Say five in front of each word. Where does it fit?"),
    ],
  ),
  young(
    "count-noun",
    "which",
    "Which one can we count: spoons or soup?",
    [
      tell("Try to put numbers in front. One, two, three ...", "one spoon, two spoons"),
      tryOut("Which one can I count like that?", [
        card("spoons", true, "One spoon, two spoons, three spoons. I can count them."),
        card("soup", false, "One soup, two soup? I count the bowls, not the soup."),
      ]),
      tell("Careful: sometimes we count the bowls or the bags, not what is inside."),
      tell("Now you. Say one, two, three with each word. What does your question ask?"),
    ],
    [
      tell("Another way: think how you would pick it up."),
      tryOut("How do you move soup from the pot to your bowl?", [
        card("I pour or scoop it", true, "It has no separate pieces. We do not count it."),
        card("one by one", false, "That works for spoons. Soup runs through my fingers."),
      ]),
      tell(
        "We mostly do not count what we pour.",
        "We count coins and rands.",
        "We do not say: one money, two money.",
      ),
      tell("Now you. One by one, or do we pour it? Then read your question again."),
    ],
    { only: (_, q) => !q.options.some((o) => ODD.test(o)) },
  ),
  young(
    "count-noun",
    "gap",
    "How many ___ are in the drawer? (spoons, soup, jam)",
    [
      tell(
        "The word before the gap tells you what you need.",
        "a number, how many: we can count it",
        "how much, too much: we cannot count it",
      ),
      tryOut("How many ... I need something I can count. Which one is that?", [
        card("spoons", true, "One spoon, two spoons. I can count them."),
        card("soup", false, "I cannot say two soups here. I say: how much soup."),
        card("jam", false, "I cannot count jam. I say: how much jam."),
      ]),
      tell("Some goes with both. Look at the end.", "some jam: no s", "some spoon[s]: with s"),
      tell("Now you. Look just before the gap. Must you be able to count it?"),
    ],
    [
      tell(
        "Another way: make two boxes, and put each word in one.",
        "1, 2, 3: ...",
        "how much: ...",
      ),
      tryOut("Jam: in which box does it go?", [
        card("the how much box", true, "We do not count jam. So: how much jam."),
        card("the 1, 2, 3 box", false, "I count the jars. I do not count the jam."),
      ]),
      tell("Now you. Put each word in a box. Which box does your sentence want?"),
    ],
    { only: (_, q) => !q.options.some((o) => ODD.test(o)) },
  ),
  young(
    "agree",
    "verb",
    "The baker ___ at five. (wake, wakes)",
    [
      tryOut("Who is it about? One, or more than one?", [
        card("one", true, "One baker. I can say he or she."),
        card("more than one", false, "The baker is one person. No s at the end of baker."),
      ]),
      tell(
        "With he, she or it the verb gets an s.",
        "I, you, we, they: wake",
        "he, she, it: wake[s]",
        "catch: catch[es]   cry: cr[ies]",
      ),
      tryOut("Which one is right?", [
        card("The baker wakes.", true, "One baker: the verb gets the s."),
        card("The baker wake.", false, "That goes with more: the bakers wake."),
      ]),
      tell("Now you. Who is it about? I, you, we, they, or he, she, it?"),
    ],
    [
      tell("Another way: one s is enough. Where is it?", "the baker wake[s]", "the baker[s] wake"),
      tryOut("The bakers ... Who has the s now?", [
        card("the people", true, "Bakers has it. So the verb goes without: wake."),
        card("the verb", false, "Look again: baker-s. The people have it already."),
      ]),
      tell("It does not work for all words. I and you get no s too.", "I wake, you wake"),
      tell("Now you. Who or what does it? Then look if the verb needs the s."),
    ],
  ),
  young(
    "agree",
    "be",
    "The plates ___ clean. (is, are, am)",
    [
      tryOut("What is it about? One thing, or more?", [
        card("more than one", true, "Plates: more than one plate."),
        card("one", false, "Look at the end: plate-s."),
      ]),
      tell(
        "Each one has its own word.",
        "I [am]",
        "he, she, it, one thing [is]",
        "you, we, they [are]",
      ),
      tryOut("Which one is right?", [
        card("The plates are clean.", true, "More than one: are."),
        card("The plates is clean.", false, "Is goes with one plate."),
      ]),
      tell("Now you. Is it I, one, or more than one?"),
    ],
    [
      tell("Another way: use a short word for it.", "the plates: they", "the plate: it", "I: I"),
      tryOut("The plates: they. What comes after they?", [
        card("they is", false, "It is. They are."),
        card("they are", true, "They are clean. So: the plates are clean."),
      ]),
      tell("Two names together are they too.", "Zodwa and Ben: they"),
      tell("Now you. Say I, he, she, it or they. Which word goes with that?"),
    ],
    { only: (right) => !/\bare\b/.test(right) },
  ),
  young(
    "agree",
    "be",
    "The soup ___ hot. (is, are, am)",
    [
      tryOut("What is it about? One thing, or more?", [
        card("one", true, "The soup: one thing."),
        card("more than one", false, "Soup is one thing. I can say: it."),
      ]),
      tell(
        "Each one has its own word.",
        "I [am]",
        "he, she, it, one thing [is]",
        "you, we, they [are]",
      ),
      tryOut("Which one is right?", [
        card("The soup is hot.", true, "One thing: is."),
        card("The soup am hot.", false, "Am goes only with I."),
      ]),
      tell(
        "Now you. Is it I, one, or more than one?",
        "people: more than one",
        "Zodwa and Ben: more than one",
      ),
    ],
    [
      tell("Another way: use a short word for it.", "the soup: it", "Zodwa and Ben: they"),
      tryOut("The soup: it. What comes after it?", [
        card("it am", false, "I am. It is."),
        card("it is", true, "It is hot. So: the soup is hot."),
      ]),
      tell("Now you. Say I, he, she, it or they. Which word goes with that?"),
    ],
    { only: (right) => !/\bis\b/.test(right) },
  ),
];

const marks: WordLesson[] = [
  young(
    "belong-s",
    "write",
    "Whose bowl? It is ___ bowl. (Rex's, Rexs, Rex)",
    [
      tell("Who owns it? Rex. First write only the one owner.", "Rex"),
      tryOut("Then put the little mark up high, and s. Nothing else changes.", [
        card("Rex's bowl", true, "Owner, then 's, then the thing."),
        card("Rexs bowl", false, "There is an s. But the little mark up high is gone."),
        card("Rex bowl's", false, "The mark is on the bowl. But the bowl owns nothing."),
      ]),
      tell("Now you. Who is the one owner? Write it. Then the mark and s."),
    ],
    [
      tell("Another way: say it the long way. Then turn it round.", "the bowl of [Rex]"),
      tryOut("The bowl of Rex. Which name comes after of? That one gets the mark and s.", [
        card("Rex", true, "So: Rex's bowl."),
        card("the bowl", false, "It is not: Rex of the bowl. Rex owns it."),
      ]),
      tell("Now you. Say: the ... of ... Who comes after of? There goes 's."),
    ],
  ),
  young(
    "belong-s",
    "mean",
    "What does 'the cook's pot' mean?",
    [
      tell("Look at 's. It points from the owner to the thing.", "the cook['s] pot"),
      tryOut("So what do I know?", [
        card("the pot belongs to the cook", true, "One cook, and it is his or her pot."),
        card("there are many cooks", false, "That is cooks, with no mark."),
        card("the cook is a pot", false, "No. The cook has a pot."),
      ]),
      tell("Now you. Who stands before 's? What comes after it?"),
    ],
    [
      tell("Another way: ask whose.", "Whose pot is it?"),
      tryOut("Which answer fits the question?", [
        card("many cooks", false, "That tells how many. I asked whose."),
        card("the pot of the cook", true, "That tells whose it is."),
      ]),
      tell("Now you. Ask whose. Which answer tells who owns it?"),
    ],
  ),
  young(
    "short-not",
    "mean",
    "What does hasn't mean?",
    [
      tell(
        "The little mark up high is an apostrophe. There one or more letters went out.",
        "has n[']t",
      ),
      tryOut("Put the letter back. Which two words do you get?", [
        card("has not", true, "N, o, t. The o went out, and ' took its place."),
        card("had not", false, "Look at the first part: has, not had."),
        card("has now", false, "N and t are there. With an o that is not."),
      ]),
      tell("It works for other short words too.", "I'm: I am", "she's: she is", "we'll: we will"),
      tell("Now you. Which letters does the mark stand for? Put them back."),
    ],
    [
      tell("Another way: say a sentence with the short word.", "Ben hasn't eaten yet."),
      tryOut("Now say it with the long words. Which one means the same?", [
        card("Ben had not eaten.", false, "Had is for before. My sentence says has."),
        card("Ben has not eaten yet.", true, "The same meaning. Only longer."),
      ]),
      tell("Now you. Make a sentence. Swop the short word for the long words."),
    ],
  ),
  young(
    "short-not",
    "write",
    "Dad ___ home yet. (hasn't, hasnt, has'nt)",
    [
      tell("Start with the two long words.", "has not"),
      tryOut("One letter goes out. Which one?", [
        card("the o of not", true, "So the mark ' stands just there: between n and t."),
        card("the n of not", false, "I still see the n. It did not go."),
      ]),
      tell("Put the mark where the o was. In some words one n goes too.", "has n[o]t", "hasn[']t"),
      tell("Now you. Say the two long words. Where was the o?"),
    ],
    [
      tell("Another way: check each one. Ask the mark: whose place is this?"),
      tryOut("In which one does the mark stand in the place of the o?", [
        card("has'nt", false, "Here it is between s and n. No letter is gone there."),
        card("hasn't", true, "Between n and t. That is where the o was."),
        card("hasnt", false, "No mark. Nobody shows that the o is gone."),
      ]),
      tell("Now you. Look at the mark in each word. Did a letter go out there?"),
    ],
  ),
  young(
    "capitals",
    "name",
    "Which one is right: My cousin is zodwa, or My cousin is Zodwa?",
    [
      tell("Is it a name? Ask: is it one special person or place?", "cousin: any cousin"),
      tryOut("Which word is the name of one special person or place?", [
        card("Zodwa", true, "That is my cousin's own name. It starts with a big letter: Z."),
        card("cousin", false, "Many people have a cousin. It is not a name."),
        card("my", false, "My tells whose. It is not a name."),
      ]),
      tell("In Port Edward both words get a big letter.", "[P]ort [E]dward"),
      tell("Now you. Which one is a name of a person or place? How does it start?"),
    ],
    [
      tell("Another way: think of your own name on your book.", "[Y]our [N]ame"),
      tryOut("Which one is the name of one person, or a place on a map?", [
        card("Zodwa", true, "One person has that name on a book. It has a big Z."),
        card("dress", false, "That is any dress. No name, so a small letter."),
      ]),
      tell("Now you. One person's name, or a place on a map? Then it starts big."),
    ],
  ),
  young(
    "capitals",
    "first",
    "___ frog is green. (My, my)",
    [
      tell("Where is the gap? At the very start of the sentence.", "[___] frog is green."),
      tryOut("How does a sentence start?", [
        card("with a big letter: My", true, "My frog is green. The M shows: here it starts."),
        card("with a small letter: my", false, "In the middle, yes. But not at the start."),
      ]),
      tell("Now you. Is the gap at the start? Then look at the first letter."),
    ],
    [
      tell(
        "Another way: look in your book. Point to a full stop. What comes next?",
        "...[.] [T]he",
      ),
      tryOut("What do you see after a full stop?", [
        card("a big letter", true, "Every new sentence starts like that."),
        card("a small letter", false, "Look at the next sentence again. How does it start?"),
      ]),
      tell("Now you. Here a sentence starts. Which word looks like that?"),
    ],
  ),
];

const people: WordLesson[] = [
  young(
    "who-word",
    "one",
    "The lamp fell. ___ broke.",
    [
      tell("The second sentence does not say the name again.", "The [lamp] fell. [?] broke."),
      tryOut("What is it about? Is a lamp a boy, a girl or a thing?", [
        card("a thing", true, "For a thing we say it. It broke."),
        card("a girl", false, "A lamp is not a person. She is for a girl or a woman."),
      ]),
      tell("One boy or man: he. One girl or woman: she. One thing: it.", "he   she   it"),
      tell("Now you. Who or what is the first sentence about?"),
    ],
    [
      tell("Another way: put the name back in the gap first.", "The lamp fell. [The lamp] broke."),
      tryOut("Now choose a short word for the lamp.", [
        card("It broke.", true, "It stands for the lamp. The story stays the same."),
        card("He broke.", false, "Then a boy or a man broke. That is another story."),
      ]),
      tell("Now you. Put the name in the gap. Then swop it for a short word."),
    ],
  ),
  young(
    "who-word",
    "one",
    "My uncle is a nurse. ___ works at night.",
    [
      tell("The second sentence does not say it again.", "My [uncle] is a nurse. [?] works ..."),
      tryOut("Who is it about?", [
        card("one man", true, "An uncle is a man. So: he works at night."),
        card("one woman", false, "For a woman I say aunt, and she."),
        card("more than one", false, "One uncle. They is for more than one."),
      ]),
      tell("One boy or man: he. One girl or woman: she. One thing: it.", "he   she   it"),
      tell("Now you. Who or what is the first sentence about?"),
    ],
    [
      tell("Another way: put the name back in the gap first.", "[My uncle] works at night."),
      tryOut("Now choose a short word for my uncle.", [
        card("It works.", false, "That is for a thing, like a clock."),
        card("He works.", true, "He stands for my uncle. The story stays the same."),
      ]),
      tell("Now you. Put the name in the gap. Then swop it for a short word."),
    ],
  ),
  young(
    "who-word",
    "others",
    "The twins are late. ___ missed the bus.",
    [
      tell("Ask: who talks, and who is it about?", "I: me, who talks", "you: who I talk to"),
      tryOut("The twins: how many, and do I talk to them?", [
        card("more than one; I talk about them", true, "Then I say: they missed the bus."),
        card("one; I talk to her", false, "Twins are two. And I talk about them, not to them."),
      ]),
      tell("With me in the group it is we.", "Zodwa and Ben: they", "Zodwa and I: we"),
      tell("Now you. Is it me, you, we, or other people?"),
    ],
    [
      tell("Another way: act it with your finger. Point, and say it.", "I   you   we   they"),
      tryOut("You talk to Mom about the twins. They stand far off. Where do you point?", [
        card("at them: they", true, "I point at two people over there. They."),
        card("at me: I", false, "I is only for the one who talks."),
        card("at Mom: you", false, "You is the one I talk to."),
      ]),
      tell("Now you. Who talks in your sentence? Point, and say the word."),
    ],
  ),
  young(
    "who-word",
    "others",
    "Mom and I bake. ___ make a mess.",
    [
      tell("Ask: who talks, and who is it about?", "I: me, who talks", "you: who I talk to"),
      tryOut("Mom and I: who is that?", [
        card("me and one more", true, "I am in the group. So: we make a mess."),
        card("only me", false, "Mom bakes too. I is only for me."),
        card("Mom, and not me", false, "I am in it too: Mom and I."),
      ]),
      tell(
        "Now you. Is it me, the one I talk to, or a group?",
        "I am in the group: we",
        "I am not in the group: they",
      ),
    ],
    [
      tell("Another way: act it with your finger. Say the sentence and point.", "Mom and I bake."),
      tryOut("Where does your finger go?", [
        card("only to Mom", false, "Then I bake nothing. But I am there too."),
        card("to Mom and to me", true, "All of us in one ring. That word is we."),
      ]),
      tell("Now you. Who talks in your sentence? Point, and say the word."),
    ],
  ),
  young(
    "who-word",
    "own",
    "The king has a crown. It is ___ crown. (his, her, their)",
    [
      tell("Who owns it? Find that first.", "[The king] has a crown."),
      tryOut("Which one goes with the owner?", [
        card("his crown", true, "The king is one man. So: his."),
        card("her crown", false, "That is for one girl or woman, like a queen."),
        card("their crown", false, "That is for more than one owner."),
      ]),
      tell(
        "Each owner has a word.",
        "I: my   you: your   we: our",
        "he: his   she: her   they: their",
      ),
      tell("Now you. Who owns it? Find the word that goes with the owner."),
    ],
    [
      tell("Another way: let the owner hold it up and speak.", "The king: this is my crown!"),
      tryOut("The king says my. Now you tell a friend about the king. What do you say?", [
        card("my crown", false, "Then it is yours. But the king owns it."),
        card("his crown", true, "He owns it, and I talk about him."),
      ]),
      tell("Now you. Who holds it up? Do you talk about them, to them, or for yourself?"),
    ],
  ),
  young(
    "who-word",
    "own",
    "I have a drum. It is ___ drum. (my, his, her)",
    [
      tell("Who owns it? Find that first.", "[I] have a drum."),
      tryOut("Which one goes with the owner?", [
        card("my drum", true, "I own it, and I talk. So: my."),
        card("his drum", false, "That is for one boy or man."),
        card("her drum", false, "That is for one girl or woman."),
      ]),
      tell("One owner or more? And do you talk to the owner, or about the owner?"),
      tell("Now you. Who owns it? Is it one or more? Who talks?"),
    ],
    [
      tell("Another way: act it. One is the owner, one talks.", "[the owner] [the one who talks]"),
      tryOut("I have a drum. Who is the owner, and who talks?", [
        card("Mom owns it, and I talk", false, "The sentence says: I have a drum."),
        card("I do both", true, "So I point at me and say: my drum."),
      ]),
      tell("Now you. Act it. Who holds the thing? Who talks? Then say the word."),
    ],
  ),
  young(
    "place-word",
    "one",
    "The mouse runs ___ the mat. Nobody can see it now.",
    [
      tell("Make a picture. Where is the mouse, if nobody can see it?", "mouse ... mat"),
      tryOut("Put each word in the picture.", [
        card("under the mat", true, "The mat is on top. I cannot see the mouse."),
        card("on the mat", false, "Then it sits on top. I can see it."),
        card("between the mat", false, "Between needs two things: between the mat and the door."),
      ]),
      tell("Now you. See the picture. Where can it really be?"),
    ],
    [
      tell("Another way: use your hand and a book. Your hand is the mouse."),
      tryOut("Put your hand where nobody can see it. Where is it?", [
        card("on top of the book", false, "I can still see my hand."),
        card("under the book", true, "Now it is gone. So the word is under."),
      ]),
      tell("Now you. Show it with your hand and a book. Then say the word."),
    ],
  ),
  young(
    "place-word",
    "one",
    "Ben hides ___ the curtain. We only see his feet. (behind, on, into)",
    [
      tell("Make a picture. We see only his feet. Where is the rest of Ben?", "Ben ... curtain"),
      tryOut("Put each word in the picture.", [
        card("behind the curtain", true, "The curtain hangs in front of him. His feet show."),
        card("on the curtain", false, "Then he hangs on it. We can see all of him."),
        card("into the curtain", false, "He cannot go inside the cloth."),
      ]),
      tell("Now you. See the picture. Where can it really be?"),
    ],
    [
      tell("Another way: your hand is Ben, and a book is the curtain."),
      tryOut("Stand the book up. Show only your fingertips. Where is your hand?", [
        card("on the front of the book", false, "Then I see my whole hand."),
        card("behind the book", true, "The book hides it. So the word is behind."),
      ]),
      tell("Now you. Show it with your hand and a book. Then say the word."),
    ],
    { only: (right) => right === "under" },
  ),
  young(
    "sounds-alike",
    "meaning",
    "The ___ eats grass in the forest. (deer, dear)",
    [
      tell("Say the two words. They sound the same. Your ear cannot help.", "deer", "dear"),
      tryOut("So ask what each word means. Which one eats grass?", [
        card("deer, the animal", true, "An animal can eat grass. So: deer."),
        card("dear, as in Dear Gogo", false, "That starts a letter. It does not eat."),
      ]),
      tell("Now you. What does each word mean? Which meaning does the sentence need?"),
    ],
    [
      tell("Another way: make yourself a trick to remember.", "d[ee]r: two e, two ears"),
      tryOut("My trick: a deer has two ears, so two e's. Which word is the animal?", [
        card("dear", false, "Here e and a stand together. That is for a letter."),
        card("deer", true, "Two e's, two ears. That is the animal."),
      ]),
      tell("Now you. Look how the words differ. Make a trick. Then try the sentence."),
    ],
  ),
  ...(
    [
      ["a", "I have ___ old hat. (a, an)", "an old hat", "a old hat", "old", "o"],
      ["an", "We have ___ long road to walk. (a, an)", "a long road", "an long road", "long", "l"],
    ] as const
  ).map(([ask, prompt, right, other, next, sound]) =>
    young(
      "a-an",
      ask,
      prompt,
      [
        tell(
          "Look at the word just after the gap. Say its first sound.",
          `___ [${sound}]${next.slice(1)}`,
        ),
        tryOut("Is it a, e, i, o or u?", [
          card(
            sound === "o" ? "yes" : "no",
            true,
            sound === "o" ? "Old starts with o. So I use an." : "Long starts with l. So I use a.",
          ),
          card(sound === "o" ? "no" : "yes", false, `Say ${next} again. Hold the first sound.`),
        ]),
        tell(`So it is: ${right}.`, "an: before a, e, i, o, u sounds", "a: before other sounds"),
        tell("Now you. Say the word after the gap. What sound does it start with?"),
      ],
      [
        tell("Another way: say both out loud. Feel where your mouth gets stuck."),
        tryOut("Which one runs smoothly?", [
          card(
            other,
            false,
            sound === "o" ? "Two open sounds bump: a-old." : "N and l bump: an-long.",
          ),
          card(right, true, sound === "o" ? "The n helps me over: an-old." : "It runs on: a-long."),
        ]),
        tell("Now you. Say it with a, and then with an. Where does it bump?"),
      ],
    ),
  ),
];

const GOAT = [
  "Zinzi's goat climbs on the roof.",
  "Dad calls it. It stays there.",
  "Zinzi shows it a carrot. It jumps down.",
];
const RAIN = [
  "Musa wants to plant beans.",
  "The soil is hard. He digs and digs.",
  "At last all his beans are in the ground.",
];
const stories: WordLesson[] = [
  young(
    "main-idea",
    "story",
    "What is the story about? (the goat on the roof)",
    [
      tell("Read it all. Ask: what is in nearly every sentence?", ...GOAT),
      look(GOAT, "Now test each one. Is it all of the story, or one small bit?", [
        card("a goat on a roof", true, "It is in the whole story, from the start to the end."),
        card("a carrot", false, "The carrot comes only at the end. That is one small bit."),
        card("a trip to town", false, "Nobody goes to town. It is not in the story."),
      ]),
      tell("Now you. Test each answer: the whole story, a small bit, or not there?"),
    ],
    [
      tell("Another way: tell it to a friend in a few words. Who? And what happens?", ...GOAT),
      tryOut("Who, and what happens?", [
        card("Dad calls.", false, "He does. But the story goes on without him."),
        card(
          "A goat gets on the roof and comes down.",
          true,
          "Who, and what happens. All is in it.",
        ),
      ]),
      tell("Now you. Tell your story: who, and what happens? Which answer is like that?"),
    ],
  ),
  young(
    "main-idea",
    "story",
    "What is the story mostly about? (Musa and his beans)",
    [
      tell("Read it all. Do not stop at the first thing you know.", ...RAIN),
      look(RAIN, "Now test each one. Is it all of the story, or one small bit?", [
        card("Musa plants his beans.", true, "He wants to, he digs, he does it. All of it fits."),
        card("The soil is hard.", false, "True. But it is only one sentence of the story."),
        card("Musa eats beans.", false, "Beans are in the story. But nobody eats."),
      ]),
      tell("Now you. Test each answer: the whole story, a small bit, or not there?"),
    ],
    [
      tell("Another way: look at the start and the end. What joins them?", RAIN[0], RAIN[2]),
      tryOut("What happens from the start to the end?", [
        card("He gets his beans planted.", true, "He wants it, and then it is done."),
        card("The soil gets soft.", false, "The story does not say that."),
      ]),
      tell("Now you. What is at the start? What is at the end? What joins them?"),
    ],
  ),
];

export const ENG_WORD_LESSONS: WordLesson[] = mixed([
  ...gaps,
  ...time,
  ...many,
  ...many.filter((l) => l.kind === "count-noun").map(byTheWord),
  ...marks,
  ...people,
  ...stories,
]);

/** The second way for "story, stories": by eye, and by trying each step in turn. */
export const STORY_AGAIN = [
  tell("Another way: make two heaps. Look at the letter before the y.", "k[e]y   t[o]y", "story"),
  tryOut("Is the letter before y a vowel: a, e, i, o or u?", [
    card("key, toy: yes", true, "Those two only take s: keys, toys."),
    card("story: yes", false, "Look again: sto-r-y. R is not a vowel."),
  ]),
  tryOut("So story goes on the other heap. What do we do there?", [
    card("just write s", false, "That is the heap of key and toy."),
    card("cross out y, write ies", true, "Stor, and then ies. Nothing of the y is left."),
  ]),
  tell("Now you. Put your word on a heap. Then you know what to write."),
];
