/**
 * DRAFT second ways for English lessons that had only one (2 January 2027). Each works with another
 * picture, test or strategy than the first way of the same lesson. Kept by the question of the
 * example. No teacher has read them; nobody knows yet whether they help a child.
 */
import { card, tell, tryOut, type Card, type WordStep } from "./lesson";

const see = (show: string[], say: string, cards: Card[]): WordStep => ({
  ...tryOut(say, cards),
  show,
});

const filmed = (change: string, place: boolean): WordStep[] => [
  tell(
    "Another way: make a film of the sentence. Every kind of adverb changes something else in it.",
    "where the film plays → place",
    "the clock on the wall → time",
    "the way it is done → manner",
    "a lot, a little or nearly → degree",
  ),
  tryOut(change, [
    card(
      "the way Lwazi does it",
      !place,
      place
        ? "Lwazi can still play in the same way. Something else is new."
        : "Yes. The place and the clock stay the same. Only the voice is different.",
    ),
    card(
      "where the film plays",
      place,
      place
        ? "Yes. The camera must go to another place."
        : "Lwazi can stand in the same spot. Something else is new.",
    ),
    card("the clock on the wall", false, "The time does not have to change."),
  ]),
  tell("Now you. Change the adverb in your sentence. What is different in your film?"),
];

const GIRLS = ["The girls ___ on the stage."];

const SEED: WordStep[] = [
  tell(
    "Another way: take one fact, and find its place in each drawing.",
    "fact: 'After that the leaves open.'",
  ),
  tryOut("Where does that fact belong?", [
    card("in a box, after another box", true, "Yes. 'After that' needs an arrow."),
    card("where two circles overlap", false, "Nothing is the same in two things here."),
    card("on any branch", false, "On branches the order is lost."),
  ]),
  tell("Now you. Think of one fact you must show. In which drawing does it have a place?"),
];

export const SECOND_ENG_MORE_EN: Record<string, WordStep[]> = {
  // ---- Grades 1 to 3
  "The boy ___ to the shop.": [
    tell(
      "Another way: say the verb with each small word.",
      "I, you, we, they: run",
      "he, she, it: run[s]",
    ),
    tryOut("The boy is one person. On which line is he?", [
      card("I, you, we, they", false, "The boy is not I or you. He is one boy."),
      card("he, she, it", true, "Yes. So read the verb on that line: it ends with s."),
    ]),
    tell("Now you. On which line is your person or thing?"),
  ],
  "The girls ___ on the stage.": [
    see(GIRLS, "Another way: put one small word in place of the girls. Which one?", [
      card("she", false, "She is for one girl. We have more."),
      card("they", true, "Yes. Now say it: they dance."),
      card("it", false, "It is for a thing or an animal."),
    ]),
    tell(
      "Say both. Your sentence sounds like one of them.",
      "[they] dance, [we] dance",
      "[she] dance[s], [he] dance[s]",
    ),
    tell("Now you. Use he, she, it, we or they. Then say your sentence."),
  ],
  "Say thumb. Which letter makes no sound?": [
    tell("Another way: give every sound its letters.", "sounds: th - u - m", "letters: th u m b"),
    tryOut("Th, u and m each have a sound. Who is left over?", [
      card("u", false, "I hear u in the middle of thumb."),
      card("b", true, "Yes. No sound belongs to b here."),
    ]),
    tell("Now you. Say the sounds one by one. Give each its letters. What is left?"),
  ],
  "Say sword. Which letter makes no sound?": [
    tell("Another way: give every sound its letters.", "sounds: s - or - d", "letters: s w or d"),
    tryOut("S, or and d each have a sound. Who is left over?", [
      card("w", true, "Yes. No sound belongs to w here."),
      card("d", false, "I hear d at the end of sword."),
    ]),
    tell("Now you. Say the sounds one by one. Give each its letters. What is left?"),
  ],
  "On which page is the word nail?": [
    tell("Another way: cover the word. Show only its first letter.", "[n] . . ."),
    tryOut("The word pen has an n too. Does pen go on the n page?", [
      card("No, pen starts with p.", true, "Yes. A letter at the end does not count."),
      card("Yes, I can see an n.", false, "That n is at the end. Look at the first letter."),
    ]),
    tell("Now you. Cover each word. Which first letters match your page?"),
  ],
  "Which one ends with nd?": [
    tell("Another way: cover the start of each word.", "ha[nd]"),
    tryOut("Which of these ends with the same two letters?", [
      card("lamb", false, "The last two letters are m and b."),
      card("pond", true, "Yes. The last two letters are n and d."),
    ]),
    tell("Now you. Look at the last two letters. Are they the ones you need?"),
  ],

  // ---- marks and capital letters
  "'Pack two things a towel and a cap.' Where does the colon go?": [
    tell(
      "Another way: start at the end. Find where the list, or the news, begins.",
      "Pack two things [a towel and a cap].",
    ),
    tryOut("The colon stands just in front of that. Is the part before it finished?", [
      card("Yes: 'Pack two things.'", true, "It could stop there. So the colon may come here."),
      card("No, it is not finished.", false, "Say it aloud: 'Pack two things.' That can stop."),
    ]),
    tell(
      "If the first part cannot stop there, no colon belongs there.",
      "In my bag there is. → not finished: no colon",
    ),
    tell("Now you. Find where the list or news begins. Could the part before it stop?"),
  ],
  "'Mia packed socks shirts and shoes.' Where does the comma go?": [
    tell("Another way: look for commas with no work to do, and cross those sentences out."),
    tryOut("Where does a comma in this list have no work?", [
      card("between socks and shirts", false, "There it has work: it keeps two things apart."),
      card("between packed and socks", true, "Right. The list has not started yet."),
      card("between shirts and shoes", false, "Two things stand there. Here 'and' does the work."),
    ]),
    tell(
      "So none after who does it, and none after the verb.",
      "Mia [|] packed [|] ...: no comma at these places",
    ),
    tell("Now you. Cross out every sentence with a comma that has no work. What is left?"),
  ],
  "'Zodwa your shoe is loose.' Where does the comma go?": [
    tell(
      "Another way: lift off the word at the front. Is the rest a whole sentence?",
      "[Zodwa]    your shoe is loose.",
    ),
    tryOut("Which part is a whole sentence by itself?", [
      card("shoe is loose", false, "Whose shoe? A word is gone. You lifted off too much."),
      card("your shoe is loose", true, "Yes. So the comma stands just in front of this part."),
    ]),
    tell("Now you. Lift off as little as you can, until a whole sentence is left."),
  ],
  "'in march our dog wagter ran away.' Which words need a capital letter?": [
    tell(
      "Another way: use a list, and hold every word next to it.",
      "the first word of the sentence, and the word I",
      "names of people, pets and places",
      "days, months and languages",
    ),
    tryOut("Which line of the list fits 'march'?", [
      card("names of people, pets and places", false, "March is not a person, pet or place."),
      card("days, months and languages", true, "Yes, it is a month. So it gets a capital."),
      card("none of these lines", false, "Think of the calendar. March comes after February."),
    ]),
    tell("Now you. Take the words one by one. Does a line of the list fit it?"),
  ],
  "'Something moved in the dark and then...' Why the dots?": [
    tell(
      "Another way: read aloud only what stands in the place of the dots.",
      "... and then [...]",
    ),
    tryOut("What is written there?", [
      card("nothing: I must guess", true, "Yes. The writer stopped on purpose."),
      card(
        "the rest of the sentence",
        false,
        "Look again. In the place of the dots there is no word.",
      ),
      card("an answer", false, "Nobody asked anything, and no word is there."),
    ]),
    tell("Now you. Who stops, and why? Is somebody thinking, or must you wait and wonder?"),
  ],
  "'Our cat (the black one) sleeps all day.' Why the brackets?": [
    tell(
      "Another way: make two sentences out of it.",
      "1. Our cat sleeps all day.",
      "2. It is the black one.",
    ),
    tryOut("Which sentence did the writer really want to tell you?", [
      card("It is the black one.", false, "That only helps you to know which cat."),
      card("Our cat sleeps all day.", true, "Yes. The other one is a small extra."),
    ]),
    tell("Now you. Make two sentences. Which one went into the brackets, from start to end?"),
  ],
  "Many cows have tails. Where does the apostrophe go in 'the cows tails'?": [
    tell(
      "Another way: cover everything from the apostrophe on. What you still see is the owner.",
      "the cow['s tails]",
    ),
    tryOut("Here you still see 'the cow'. How many cows is that?", [
      card("one", true, "Yes. So this is right for one cow, but not for many."),
      card("many", false, "You see 'cow' without an s. That is one."),
    ]),
    tell(
      "If the owners already end in s, no second s comes after the apostrophe.",
      "cows + ' → cows'",
    ),
    tell("Now you. Cover from each apostrophe on. Do you see the right owner?"),
  ],
  "Where does the apostrophe go in 'isnt'?": [
    tell(
      "Another way: read the apostrophe as the lost letter.",
      "isn't → is n[o]t",
      "is'nt → is [o]nt",
    ),
    tryOut("Which one gives two real words?", [
      card("is'nt", false, "'Is ont': the second part is no word."),
      card("isn't", true, "'Is not': two real words."),
    ]),
    tell("Now you. Read each apostrophe as a letter. Where do you get two real words?"),
  ],
  "The bird hurt (its, it's) wing. Which one?": [
    tell(
      "Another way: put 'his' in the gap. 'His' never has an apostrophe.",
      "The bird hurt [his] wing.",
    ),
    tryOut("Does the sentence still work with 'his'?", [
      card("Yes, it tells whose wing.", true, "So write it like 'his': no apostrophe."),
      card("No, it does not work.", false, "Read it again: the bird hurt his wing."),
    ]),
    tell("Now you. Put 'his' in your gap. Does it tell whose it is?"),
  ],

  // ---- the jobs of words
  "'Lwazi whispered softly.' What kind of adverb is 'softly'?": filmed(
    "Change 'softly' to 'loudly'. What is new in the film?",
    false,
  ),
  "'Lwazi played indoors.' What kind of adverb is 'indoors'?": filmed(
    "Change 'indoors' to 'upstairs'. What is new in the film?",
    true,
  ),
  "Which words take 'an', and which take 'a'?": [
    tell(
      "Another way: put 'a' in front and say it fast. Do two open sounds bump into each other?",
      "a + umbrella",
    ),
    tryOut("Which one makes you stop in the middle?", [
      card("a blanket", false, "B keeps the two apart. You can say it fast."),
      card("a umbrella", true, "Uh-uh: two open sounds bump. An n must come between them."),
      card("a useful tool", false, "'Useful' starts like 'you'. Nothing bumps."),
    ]),
    tell("Now you. Say 'a' and the next word fast. Is there a bump, or is it smooth?"),
  ],
  "The kite ___ got stuck is mine.": [
    tell(
      "Another way: make two sentences. Use he, she, it, his, her or its in the second.",
      "The kite is mine.",
      "[It] got stuck.",
    ),
    tryOut("Which small word did the gap take the place of?", [
      card("it", true, "Yes. 'It' is a thing, so the gap needs the word for things."),
      card("mine", false, "'Mine' is still in the sentence. Look at the second one."),
    ]),
    tell(
      "The small word shows you which joining word to take.",
      "he, she, they → who",
      "it → which, that",
      "his, her, its, their → whose",
    ),
    tell("Now you. Make two sentences. Which small word starts the second one?"),
  ],
  "That is our ball. The ball is ___.": [
    tell(
      "Another way: say it the long way first. Name the thing again.",
      "The ball is [our ball].",
    ),
    tryOut("You do not want to say 'ball' twice. What is the short way?", [
      card("our", false, "Then we still wait: our what?"),
      card("ours", true, "Yes. This one word means 'our ball'."),
      card("us", false, "'Us' is who we are, not what we own."),
    ]),
    tell("Most of these words end in s, without an apostrophe. 'My' goes its own way."),
    tell("Now you. Say the long way, with the thing named again. Which one word means that?"),
  ],
  "'Lwazi can kick the ball.' Which verb is the main verb?": [
    tell(
      "Another way: ask a question, and give a short answer.",
      "Can Lwazi kick the ball?",
      "Yes, he [can].",
    ),
    tryOut("Which verb is gone from the short answer?", [
      card("can", false, "'Can' is still there: 'Yes, he can.' It is the helper."),
      card("kick", true, "It is gone. The verb that falls away is the main verb."),
    ]),
    tell("Now you. Answer with yes. The helper stays, the main verb falls away."),
  ],
  "Make this sentence negative: 'Lwazi eats fish.'": [
    tell(
      "Another way: watch the ending. It leaves the verb and moves to 'do'.",
      "sing[s] → do[es] not sing",
      "cook[ed] → d[id] not cook",
    ),
    tryOut("'Lwazi eats fish.' Where does the s of 'eats' go?", [
      card("It stays: does not eats", false, "Then the s is there twice. It must move."),
      card("It is lost: do not eat", false, "'Do' goes with I, you, we and they. Lwazi is one."),
      card("It moves: does not eat", true, "Yes. 'Does' took the s, and 'eat' is plain."),
    ]),
    tell(
      "Some verbs have their own past form: that goes to 'did'. A plain verb just gets 'do not'.",
      "ran → d[id] not run",
      "I sing → I [do] not sing",
    ),
    tell("Now you. What does your verb lose? Give that to 'do', and keep the verb plain."),
  ],
  "___ are you late? Because the bus broke down.": [
    tell("Another way: make up an answer yourself. Then see which question it belongs to."),
    tryOut("Someone wants to know something about you being late. What could you say?", [
      card("Because I fell asleep.", true, "Yes, that fits. You gave a reason."),
      card("Under the table.", false, "That tells a place. You are not under it now."),
      card("My uncle.", false, "That tells a person. It does not fit here."),
    ]),
    tell(
      "Your answer shows the question word.",
      "my uncle → who?   my uncle's → whose?",
      "at noon → when?   in the hall → where?",
      "this one, not that one → which?   a drum → what?",
    ),
    tell("Now you. Make up an answer that fits. What does it tell?"),
  ],
  "Where does 'dusty' stand: before its noun, or later?": [
    tell(
      "Another way: take the noun with its small word. Is something squeezed in between?",
      "a [dusty] road",
      "The road is dusty. → the road: nothing in between",
    ),
    tryOut("'We met a friendly vet.' Which word is squeezed in?", [
      card("met", false, "'Met' stands before 'a'. Look between 'a' and 'vet'."),
      card("friendly", true, "Yes: a friendly vet. It stands just before its noun."),
    ]),
    tell("Now you. Look between 'a' or 'the' and each noun. Which words are squeezed in?"),
  ],
  "'We went home when the rain stopped.' What does the last part do?": [
    tell(
      "Another way: try one word in the place of the whole part.",
      "We went home [when the rain stopped].",
    ),
    tryOut(
      "Which word can take its place?",
      [
        card(
          "then",
          true,
          "Yes: we went home then. 'Then' is an adverb, so this part works like one.",
        ),
        card("it", false, "'We went home it' does not work. So it is not a noun."),
      ],
      "We went home ___.",
    ),
    tell(
      "The word that fits tells you the kind.",
      "then, there, for that reason → adverb",
      "it (after 'hope': for it) → noun",
      "a word like 'tall' next to a noun → adjective",
    ),
    tell("Now you. Which one word can take the place of your clause?"),
  ],
  "'The girl who won is my friend.' What does 'who won' do?": [
    tell(
      "Another way: try one word in the place of the whole part.",
      "The girl [who won] is my friend.",
    ),
    tryOut("Which word does the same work, next to 'girl'?", [
      card("then", false, "'The then girl'? That does not work."),
      card("tall", true, "Yes: the tall girl. It also tells which girl, like an adjective."),
      card("it", false, "'The it girl' tells nothing about her."),
    ]),
    tell(
      "The word that fits tells you the kind.",
      "then, there, for that reason → adverb",
      "it (after 'hope': for it) → noun",
      "a word like 'tall' next to a noun → adjective",
    ),
    tell("Now you. Which one word can take the place of your clause?"),
  ],
  "___ shells in my hand are pink.": [
    tell("Another way: point with your arm. Show how far, and show how many."),
    tryOut("The shells lie in my hand. How do I point?", [
      card("arm out, at many", false, "They are not far off. They are in my hand."),
      card("close to me, at many", true, "Yes. Near, and more than one."),
      card("close to me, at one", false, "Near is right. But I have more than one shell."),
    ]),
    tell(
      "Now say 'is' or 'are' after it. Only one of them sounds right.",
      "is → this, that",
      "are → these, those",
    ),
    tell("Now you. Point at your thing. Is your arm close or stretched out? At how many?"),
  ],
  "The baby laughed ___.": [
    tell("Another way: try to say it with 'in a ... way'.", "She laughed [in a happy way]."),
    tryOut("Which one word means 'in a happy way'?", [
      card("happiness", false, "That is the name of a feeling."),
      card("happily", true, "Yes. The ending -ly does the work of 'in a ... way'."),
      card("happy", false, "That tells about the baby. 'Way' is not in it."),
    ]),
    tell("Now you. Say your sentence with 'in a ... way'. Which word means that?"),
  ],
  "'The old red bus stopped here.' Which words belong to 'bus'?": [
    tell(
      "Another way: ask who or what, and give the longest answer without the verb.",
      "What stopped here?",
    ),
    tryOut("Which answer leaves out nothing about the bus?", [
      card("bus", false, "True, but which bus? You left words out."),
      card("the old red bus stopped", false, "'Stopped' is the verb. It tells what happened."),
      card("the old red bus", true, "Yes. All the words about the bus, and no verb."),
    ]),
    tell("Now you. Which group of words can answer 'who?' or 'what?'"),
  ],
  "'Lwazi hopes to win.' Which verb is the finite verb?": [
    tell("Another way: put 'he' straight in front of each verb.", "Lwazi [hopes] [to win]."),
    tryOut("Which one can stand straight after 'he'?", [
      card("he to win", false, "That is no sentence. With 'to' in front it is an infinitive."),
      card("he hopes", true, "Yes. It has its own person, so it is finite."),
    ]),
    tell(
      "Now you. Put 'he' or 'she' straight in front of each. Which can stand there? Which has 'to'?",
    ),
  ],
  "When I looked up, two birds ___ on the roof.": [
    tell(
      "Another way: draw it. The long line is what goes on. The mark is the moment.",
      "resting:    =============",
      "I look up:         |",
    ),
    tryOut("I looked up in the past. Where does the long line lie?", [
      card("still to come", false, "The mark is in the past, and the line goes through it."),
      card("in the past, around the mark", true, "Yes. So we need a helper for the past."),
      card("only after the mark", false, "They were resting before I looked up as well."),
    ]),
    tell(
      "The long line gives -ing. Its place gives the helper.",
      "past → was, were",
      "now → am, is, are",
      "still to come → will be",
    ),
    tell("Now you. Draw a line and a mark. Do they lie in the past, now or later?"),
  ],
  "Make a question: 'The soup is hot.'": [
    tell("Another way: start with the short answer.", "Yes, it [is]."),
    tryOut("The last word of the answer starts the question. Which word is it?", [
      card("Hot", false, "'Yes, it hot'? No. That is not the short answer."),
      card("Is", true, "Yes. Then comes the soup, and then the rest."),
      card("The", false, "With 'the' in front it still tells you something."),
    ]),
    tell(
      "It works with every helper.",
      "Yes, we [will]. → [Will] we win?",
      "Yes, he [has]. → [Has] he won?",
    ),
    tell("Now you. Give the short answer with yes. Which word must come first?"),
  ],
  "Make a question: 'Zodwa plays chess.'": [
    tell("Another way: start with the short answer.", "Yes, Zodwa ..."),
    tryOut("How do you finish the short answer?", [
      card("is", false, "'Is' goes with 'playing'. The sentence says 'plays'."),
      card("does", true, "Yes, Zodwa does. So the question needs 'does' too."),
      card("do", false, "'Yes, they do.' But Zodwa is one person."),
    ]),
    tell("The helper has the s now. So the verb does not need it.", "[Does] Zodwa play chess?"),
    tell("A word like 'where' still comes first.", "[Where] [does] she work?"),
    tell("Now you. Give a short answer first. Use its last word in front of the person."),
  ],
  "'Yuck! This milk is sour.' What does 'yuck' do here?": [
    tell("Another way: give every word its job.", "a name, something you do, or a describing word"),
    tryOut("Which of these jobs does 'yuck' have?", [
      card("It is a name.", false, "You cannot buy or see a yuck."),
      card("You can do it.", false, "'I yucked'? That is not an action here."),
      card("It has none of them.", true, "It is only the sound of a feeling."),
    ]),
    tell("Now you. Give each word a job. Which one is only the sound of a feeling?"),
  ],
  "Which word can start this sentence? '___ small dog barked.'": [
    tell(
      "Another way: determiners share one chair. 'The' can sit there in place of another one.",
      "[My] small dog barked.",
    ),
    tryOut("Who can give the chair to 'the'?", [
      card("small", false, "'My the dog barked' does not work."),
      card("my", true, "'The small dog barked' works. So 'my' is a determiner."),
      card("barked", false, "'My small dog the' does not work."),
    ]),
    tell("Now you. Put 'the' in the place of each word. Where does the sentence still work?"),
  ],
  "'Zanele and Lwazi play chess.' Which pronoun can take their place?": [
    tell(
      "Another way: draw a circle around the group. Where does the speaker stand?",
      "( Zanele   Lwazi )",
    ),
    tryOut("Someone says: 'Zanele and Lwazi play chess.' Where is the speaker?", [
      card(
        "inside the circle",
        false,
        "The speaker does not say 'I'. So the speaker is not in it.",
      ),
      card("outside the circle", true, "Yes. The speaker tells about other people."),
    ]),
    tell("Put your word in front of the verb. 'Them play' and 'us play' do not work."),
    tell("Now you. Draw the circle. Does 'I' stand inside it or outside?"),
  ],
  "'Cooking is easy.' What does 'cooking' do in this sentence?": [
    tell("Another way: put the name of a game in its place.", "[Soccer] is easy."),
    tryOut("That works. So what work does 'cooking' do here?", [
      card("It names something.", true, "Yes, just as the name of a game does."),
      card("It tells how.", false, "A word that tells how does not fit there: 'Slowly is easy.'"),
      card("It tells what someone does now.", false, "Nobody is busy with it in this sentence."),
    ]),
    tell("Now you. Put the name of a game there. What work does the -ing word do?"),
  ],
  "In which sentence is the -ing word a gerund?": [
    tell(
      "Another way: look at the neighbours of the -ing word.",
      "is, was, are in front → mostly busy doing it",
      "a noun straight after it → often describes",
    ),
    tryOut("'Fishing makes Oupa happy.' Who are the neighbours?", [
      card("neither of these two", true, "So it can be a name here: the gerund."),
      card("'is' in front", false, "Nothing stands in front of 'fishing'."),
      card("a noun straight after it", false, "'Makes' is a verb, not a noun."),
    ]),
    tell("Now you. Cross out the sentences with such neighbours. What is left?"),
  ],
  "'We swept up the fallen leaves.' What does 'fallen' do?": [
    tell(
      "Another way: make it longer, with 'that'.",
      "the fallen leaves → the leaves [that] have fallen",
    ),
    tryOut("'A boiling pot'. Which longer one says the same?", [
      card("a pot that someone has bought", false, "That is about buying, not about the heat."),
      card("a pot that is boiling", true, "Yes. It is still going on, so it ends in -ing."),
      card("a pot that has boiled dry", false, "Then it is over. 'Boiling' is still going on."),
    ]),
    tell("The word comes from a verb, but here it tells about a thing."),
    tell("Now you. Say it with 'that'. Is it still going on, or is it done?"),
  ],
  "Which sentence has a transitive verb?": [
    tell(
      "Another way: try to turn the sentence round.",
      "Ayesha opened the window.",
      "[The window] was opened.",
    ),
    tryOut("Which of these can you turn round like that?", [
      card("Pieter sneezed.", false, "What was sneezed? Nothing. It cannot turn."),
      card("Pieter broke a plate.", true, "Yes: a plate was broken. The plate is the object."),
    ]),
    tell("Now you. Which sentence can you turn round? What comes to the front?"),
  ],
  "Which verb has no object: 'Zola coughed' or 'Zola cut the bread'?": [
    tell("Another way: put 'it' straight after the verb.", "Zola cut [it].", "Zola coughed [it]."),
    tryOut("Which one sounds wrong with 'it'?", [
      card("Zola coughed it.", true, "You cannot cough a thing. This verb has no object."),
      card("Zola cut it.", false, "That is fine: she can cut the bread."),
    ]),
    tell("Now you. Put 'it' after the verb. Does it work, or does it sound wrong?"),
  ],

  // ---- plurals and counting
  "What is the plural of 'goose'?": [
    tell(
      "Another way: a few old words never take an s at the end. Know the best-known ones.",
      "foot, tooth, goose",
      "man, woman",
      "mouse, child",
    ),
    tryOut("'Goose' is on this list. So which words can you cross out?", [
      card("gooses and geeses", true, "Yes. Both end in s. What is left: one goose, two geese."),
      card("geese", false, "It has no s at the end, so it may stay."),
    ]),
    tell("Now you. Is your word on the list? Cross out the words with s. What is left for many?"),
  ],
  "We saw three ___ at the dam. (deer, deers, deeres)": [
    tell(
      "Another way: change the number, and watch which words move.",
      "I see [one] goat. I see [ten] goat[s].",
      "I see [one] deer. I see [ten] deer.",
    ),
    tryOut("What is different about 'deer'?", [
      card("It gets an s, like 'goats'.", false, "Read the second line again. There is no s."),
      card("Only the number moves.", true, "Yes. The animal word stands still."),
    ]),
    tell("Now you. Say it with one and with ten. Does your word move or stand still?"),
  ],
  "What is the plural of 'wolf'?": [
    tell(
      "Another way: put the word with others that end in the same way.",
      "half → hal[ves]",
      "shelf → shel[ves]",
      "wolf → ?",
    ),
    tryOut("Which one follows them?", [
      card("wolfs", false, "This word changes, just like half and shelf."),
      card("wolves", true, "Yes: f becomes v, and then es."),
    ]),
    tell("Now you. Find a word that rhymes with yours. What happens to its f for two?"),
  ],
  "What is the plural of 'bush'?": [
    tell("Another way: clap the word for one, and then for two.", "bush: 1 clap"),
    tryOut("How many claps do you need for two or more of them?", [
      card("2 claps", true, "Bush-es. Here the extra clap is written as es."),
      card("1 clap", false, "'Bushs' in one clap: try it. Your tongue gets stuck."),
    ]),
    tell("Now you. Clap your word for one and for many. Is there an extra clap?"),
  ],
  "Which one can you count: 'milk', 'plate' or 'luggage'?": [
    tell("Another way: imagine that you fetch it. Do you pick up pieces, or scoop and pour?"),
    tryOut("Which one do you scoop, and not count?", [
      card("brick", false, "You pick up bricks one by one: one, two, three."),
      card("soil", true, "You use a spade. Nobody says: three soils, please."),
      card("shoe", false, "You pick up a shoe, and then another one."),
    ]),
    tell(
      "Careful: some words name a whole group of things. We count the things, not that word.",
      "luggage: [two bags], not 'two luggages'",
    ),
    tell("Now you. Pieces, or scoop and pour? Or is it a name for a whole group?"),
  ],
  "Do we say 'much plates' or 'many plates'?": [
    tell("Another way: add some more. What do you see?"),
    tryOut("You put more plates on the table. What changes?", [
      card("There are more pieces.", true, "Yes, and you can count them. That goes with 'many'."),
      card("One heap gets bigger.", false, "That is how it is with sand: too much sand."),
    ]),
    tell("Now you. Add some more in your mind. More pieces, or one bigger heap?"),
  ],

  // ---- meaning and pictures in words
  "The wet floor was as slippery as ___.": [
    tell("Another way: start with the answers. What does everybody know about each thing?"),
    tryOut("What is a brick known for?", [
      card("It is slippery.", false, "Feel it in your mind. Your finger does not slide."),
      card("It is rough.", true, "Yes. So it does not help with a slippery floor."),
    ]),
    tell("Do the same with every answer.", "wet soap: [slippery]", "brick: [rough]"),
    tell("Now you. What is each thing known for? Which one matches your sentence?"),
  ],
  "'Busi has a mountain of homework.' Is it a real mountain?": [
    tell("Another way: ask what the two things have in common.", "a mountain  +  homework"),
    tryOut("In what way is the homework like a mountain?", [
      card("It is made of stone.", false, "Homework is paper and thinking, not stone."),
      card("It is huge, and hard to get over.", true, "Yes. Only this idea was borrowed."),
    ]),
    tell("If you must look for what they share, the words are only a picture."),
    tell("Now you. Are the words just true, or must you look for what two things share?"),
  ],
  "In which sentence does 'ring' mean a sound?": [
    tell("Another way: look at the neighbours of the word. They give the meaning away."),
    tryOut("Which neighbours go with a sound?", [
      card("gold, wears", false, "Those go with a ring on a finger."),
      card("heard, bell", true, "Yes. What you hear is a sound."),
      card("sat, around the fire", false, "Those go with a circle of people."),
    ]),
    tell("Now you. Which words in each sentence go with the meaning you need?"),
  ],
  "'Sipho hit the man with the umbrella.' What is strange here?": [
    tell(
      "Another way: put a few more words at the end. Try to change who has the umbrella.",
      "... with the umbrella [that Sipho was carrying].",
      "... with the umbrella [that the man was carrying].",
    ),
    tryOut("Did the first part have to change?", [
      card("No, both endings fit it.", true, "So the sentence alone does not tell you which."),
      card("Yes, it says something else now.", false, "Look: the first words are the same."),
    ]),
    tell("Now you. Can you add two different endings? What does each one tell?"),
  ],
  "Which sentence can mean two things?": [
    tell("Another way: ask 'who?' at every part of the sentence.", "We saw the boys on the hill."),
    tryOut("Who is on the hill?", [
      card("the boys, and nobody else", false, "Perhaps we stood there, and saw them far off."),
      card("the boys, or perhaps we", true, "Two answers. So the sentence has two meanings."),
    ]),
    tell("Now you. Ask 'who does it?' Where do you get two different answers?"),
  ],
  "You ___ touch a live wire. (mustn't, may, can)": [
    tell("Another way: ask what could happen if you choose wrongly."),
    tryOut("Somebody does touch the wire. What could happen?", [
      card("nothing special", false, "Electricity can hurt or kill a person."),
      card("something very bad", true, "Yes. So the sentence needs a strong word."),
    ]),
    tell("Then look which way each word points: to doing it, or to not doing it?"),
    tell("Now you. What could go wrong? Does the word say do it, or don't?"),
  ],
  "The bus is late. We ___ miss the start. (may, will not, did)": [
    tell(
      "Another way: think of ten such days.",
      "ten out of ten → I am sure",
      "some of the ten → perhaps",
      "none of the ten → I am sure it will not",
    ),
    tryOut("A late bus, ten times. How often do you miss the start?", [
      card("every time", false, "Sometimes the start is late too."),
      card("some of the times", true, "Yes. So you need a word for 'perhaps'."),
    ]),
    tell("Now you. Think of ten such days. How often does it happen?"),
  ],

  // ---- speech
  "Musa said that he was late. Change it to direct speech.": [
    tell("Another way: be Musa. Say it yourself, at that moment."),
    tryOut("You are Musa, and you run in late. What comes out of your mouth?", [
      card("He was late.", false, "You would not say 'he' about yourself."),
      card("I am late.", true, "Yes. These words go between the marks, and nothing else."),
      card("That he was late.", false, "That is how someone else tells it afterwards."),
    ]),
    tell("The moment is now again, so the verb moves too.", "was → am", "would → will"),
    tell("Now you. Be that person. What do you say? Which marks stand around exactly that?"),
  ],
  'The guard said, "Close the gate." Which is the indirect (reported) speech?': [
    tell("Another way: a friend did not hear it, and asks you.", "What did he tell us to do?"),
    tryOut("What is your answer?", [
      card("To close the gate.", true, "Yes. Put 'The guard told us' in front of it."),
      card("To closed the gate.", false, "After 'to' the verb is plain."),
      card("Close the gate!", false, "Now you give the order yourself. You only tell it."),
    ]),
    tell("Now you. Somebody asks: 'What must we do?' Start your answer with 'to'."),
  ],
  'Lwazi asked, "Where is my hat?" Which is the indirect (reported) speech?': [
    tell("Another way: start with 'I know where ...'. It has the same order of words."),
    tryOut("Which one is right?", [
      card("I know where is the shop.", false, "That sounds like a question. You only tell it."),
      card("I know where the shop is.", true, "First the shop, then the verb."),
    ]),
    tell(
      "Keep that order after 'asked'. Then move the verb to the past.",
      "where the shop [is] → asked where the shop [was]",
    ),
    tell("Now you. Say it with 'I know ...' first. Then put 'asked' there."),
  ],
  'Lwazi asked, "Is the shop open?" Which is the indirect (reported) speech?': [
    tell("Another way: start with 'I wonder if ...'. It has the same order of words."),
    tryOut("Which one is right?", [
      card("I wonder if the tap is broken.", true, "First the tap, then the verb."),
      card("I wonder if is the tap broken.", false, "That order is for a real question."),
    ]),
    tell(
      "Keep that order after 'asked'. Then move the verb to the past.",
      "if the tap [is] broken → asked if the tap [was] broken",
    ),
    tell("Now you. Say it with 'I wonder if ...' first. Then put 'asked' there."),
  ],

  // ---- reading
  "Why is 'STOP!' on the pool poster in big red letters?": [
    tell("Another way: pretend that you made it. Somebody asks why you did it like that."),
    tryOut("Finish your answer: 'I made STOP! big and red so that ...'", [
      card("... nobody can walk past it.", true, "Yes. It is about what the reader does."),
      card("... the poster has more words.", false, "It is the same word, big or small."),
      card("... they know it is a name.", false, "'Stop' is not a name. Look at what it says."),
    ]),
    tell("Your reason must fit what the words say, or what happens in the story."),
    tell("Now you. Finish it: 'I made it like this so that the reader ...'"),
  ],
  "Which word rhymes with 'chair'?": [
    tell(
      "Another way: make two lines of a song, and sing them aloud.",
      "Look at the chair,",
      "look at the ___!",
    ),
    tryOut(
      "Which word makes the two lines sound alike at the end?",
      [
        card("table", false, "Chair, table: they belong together, but they do not sound alike."),
        card("bear", true, "Chair, bear. You hear it, even if the letters differ."),
        card("chain", false, "They start the same. Listen to the end of the line."),
      ],
      "Look at the chair, look at the ___!",
    ),
    tell("Now you. Put your words at the end of two lines. Sing them. Do they match?"),
  ],
  "The broom is ___ the open door.": [
    tell("Another way: use your hands. Your fist is the door, your finger is the broom."),
    tryOut("The open door hides the broom. Where do you put your finger?", [
      card("on top of my fist", false, "Then everybody can see it."),
      card("at the back of my fist", true, "Yes. Now look for the word for that place."),
      card("next to my fist", false, "Then it is not hidden."),
    ]),
    tell("If something moves, let your finger move too. Where does it start? Where does it stop?"),
    tell("Now you. Show your sentence with your hands. Which word tells what you did?"),
  ],
  "What is the setting of Themba's story?": [
    tell("Another way: you must build the stage for this story. The actors are not there yet."),
    tryOut("What do you put on the stage?", [
      card("a boy who blows on his fingers", false, "He is an actor. He comes later."),
      card("a kraal with white frost", true, "Yes. Now we see the place, and that it is cold."),
      card("the search for the goat", false, "That is what happens, not where."),
    ]),
    tell("Then set the lights. Is it day or night, hot or cold, today or long ago?"),
    tell("Now you. Build the stage from the words in the text. Which answer looks like it?"),
  ],
  "What is the mood of the poem about load-shedding?": [
    tell(
      "Another way: choose music for it.",
      "Candles wink on the window sill,",
      "Gogo hums and the kettle sings,",
    ),
    tryOut("Which music fits these two lines?", [
      card("fast drums, like a race", false, "Nobody hurries here. Gogo hums."),
      card("a soft, warm song", true, "Yes. That is how the words feel."),
      card("a door that creaks slowly", false, "Nothing here wants to scare you."),
    ]),
    tell("Now you. Which music fits your text? Which answer feels like that music?"),
  ],
  "You want to show how a seed becomes a flower. What do you draw?": SEED,
  "Which drawing shows best how a seed becomes a flower?": SEED,
  "You want to show how bees and ants are alike and not alike. What do you draw?": [
    tell(
      "Another way: take one fact, and find its place in each drawing.",
      "fact: 'Both of them live in groups.'",
    ),
    tryOut("Where does that fact belong?", [
      card("in the first box of a row", false, "It is not the first thing that happens."),
      card("where two circles overlap", true, "Yes. It is true of both."),
      card("at the end of an arrow", false, "Nothing leads to it. It is just true of both."),
    ]),
    tell("Now you. Think of one fact you must show. In which drawing does it have a place?"),
  ],
  "Who tells the story about the lost key?": [
    tell(
      "Another way: make it a film. Where is the camera?",
      "I dropped the key. My brother laughed.",
    ),
    tryOut("You see it through somebody's eyes. Whose?", [
      card("the eyes of the child with the key", true, "Yes. 'I' and 'my' put you in that child."),
      card("nobody's: I look from above", false, "Then it would say 'he' or 'she', not 'I'."),
    ]),
    tell("Now you. Does the one who films say 'I', or call everybody he, she or they?"),
  ],
  "How many more birds did Kabelo see on Tuesday than on Monday?": [
    tell(
      "Another way: make pairs. Give every Monday bird a Tuesday bird.",
      "Monday: 6 birds",
      "Tuesday: 11 birds",
    ),
    tryOut("How many Tuesday birds have no partner?", [
      card("six", false, "Six of them have a partner. Count the others."),
      card("five", true, "Yes. Those are the extra ones: five more."),
      card("eleven", false, "That is all of them. Six have a partner."),
    ]),
    tell("Now you. Make pairs. How many are left without a partner?"),
  ],
  "True or false: The library lent out fewer books on Monday than on Friday.": [
    tell(
      "Another way: draw a bar for each of the two days.",
      "Monday 34:  ==================",
      "Friday 28:  ==============",
    ),
    tryOut("The sentence says 'fewer on Monday'. Which bar must then be the short one?", [
      card("Friday's bar", false, "Read it again: fewer on Monday."),
      card("Monday's bar", true, "Yes. But it is the long one, so the sentence is false."),
    ]),
    tell("Now you. Draw your two bars. Is the right one short or long?"),
  ],
  "True or false: The shop sold three times as many pies as rolls.": [
    tell(
      "Another way: build it with blocks. The small number is one block.",
      "rolls:  [ 8 ]",
      "pies:   [ 8 ][ 8 ][ 8 ] = 24",
    ),
    tryOut("How many blocks of 8 do you need for 24?", [
      card("2", false, "Two blocks make only 16."),
      card("3", true, "Three blocks. So it is three times as many."),
    ]),
    tell("Now you. Make the small number one block. How many blocks is the big one?"),
  ],
  "True or false: Tuesday was the windiest day of the week.": [
    tell("Another way: let two days play against each other. The loser is crossed out."),
    see(["Tuesday: 30   Thursday: 35"], "Which day had less wind and must go?", [
      card("Tuesday", true, "Yes. So Tuesday cannot be the windiest."),
      card("Thursday", false, "35 is more wind than 30. Thursday stays in."),
    ]),
    tell("Now you. Cross out the losers, one by one. Who is left at the end?"),
  ],
  "Where should this story get a new paragraph?": [
    tell(
      "Another way: write a heading next to every sentence.",
      "1. Our school has a garden. → The garden",
      "2. We grow spinach there. → The garden",
      "3. On Fridays we play netball. → ?",
    ),
    tryOut("Which heading goes with sentence 3?", [
      card("The garden", false, "Nobody plays netball in the garden here."),
      card("Sport", true, "A new heading. So a new paragraph starts here."),
    ]),
    tell("Now you. Think of a heading for each part. When do you need another one?"),
  ],
  "Why does a play have words between brackets?": [
    tell(
      "Another way: change the words in brackets into a full sentence.",
      "(whispering) → Sipho, please whisper this!",
    ),
    tryOut("Who says that sentence to whom?", [
      card("Sipho to the people who watch", false, "He does not say it. He does it."),
      card("the writer to the actor", true, "Yes. Now think what the note is for."),
    ]),
    tell("Now you. Make it a full sentence. Who gives the note, and who uses it?"),
  ],
  "How should the actor who plays Gogo say 'Who left the gate open?'": [
    tell("Another way: try the line in different voices, and watch your face."),
    see(["GOGO (crossly): Who left the gate open?"], "Which face goes with this line?", [
      card("a big yawn", false, "That is for someone who is tired."),
      card("a deep frown", true, "Yes. 'Crossly' gives you that face, and then the voice."),
      card("a shy smile", false, "Gogo is not shy here. Read the brackets."),
    ]),
    tell("Now you. Try your line with each answer. Which one fits what the play says?"),
  ],
  "Who is this advert for?": [
    tell(
      "Another way: ask who would throw it away at once.",
      "Tired of carrying heavy bags of dog food?",
    ),
    tryOut("Who does not need this advert at all?", [
      card("someone with two dogs", false, "That person reads on. The bags are heavy."),
      card("someone without a dog", true, "Yes. So it was not made for everybody."),
    ]),
    tell("Now you. Cross out the people who would throw it away. Who is left?"),
  ],
  "'The noisy children ruined the park again.' Is the writer fair?": [
    tell("Another way: put a camera in the park. It shows, but it does not judge."),
    tryOut("Which part could the camera film?", [
      card("children in a park", true, "Yes. That is what happened."),
      card(
        "that they ruined it",
        false,
        "Did they? A camera films a park, not what we think of it.",
      ),
    ]),
    tell("What the camera cannot film comes from the writer. Is it kind or unkind to one side?"),
    tell("Now you. What can a camera film? Which words are left over?"),
  ],
  "Which sentence wants to make you feel something?": [
    tell(
      "Another way: read it aloud like a robot, flat and cold.",
      "The lonely old dog waited, heartbroken, at the gate.",
    ),
    tryOut("Which words do not want to sound like a robot?", [
      card("dog, gate", false, "A robot can say those. They only name things."),
      card("lonely, heartbroken", true, "Yes. Your voice wants to change there."),
    ]),
    tell("Now you. Read each one like a robot. Where does your voice want to change?"),
  ],
  "Where does this text put a whole group of people in one box?": [
    tell(
      "Another way: put 'some' in front, and see what happens.",
      "Grandmothers love knitting.",
      "[Some] grandmothers love knitting.",
    ),
    tryOut("What changed?", [
      card("Nothing changed.", false, "Without 'some' it speaks of all grandmothers."),
      card("Now it is fair.", true, "Yes. The others may like something else."),
    ]),
    tell("Now you. Which line speaks of everybody in a group, and needs 'some' to be fair?"),
  ],
  "Which thing in this goat story could you really see one day?": [
    tell(
      "Another way: make two lists of things to do.",
      "animals can: eat, sleep, run, fly",
      "only people can: read, tell jokes, cook",
    ),
    tryOut("'A goat reads a newspaper.' Which list has 'reads'?", [
      card("animals can", false, "A goat can look at paper, but it cannot read."),
      card("only people can", true, "Yes. So a goat cannot do it in real life."),
    ]),
    tell("Now you. On which list is each action? Who does it in your story?"),
  ],
  "Why does the soup advert show a laughing family around the table?": [
    tell("Another way: take it away. Leave only the tin of soup on the page."),
    tryOut("What is gone now?", [
      card("the price of the soup", false, "The family never showed you a price."),
      card("the warm feeling", true, "Yes. That was the job of the picture."),
      card("the name of the soup", false, "The name is still on the tin."),
    ]),
    tell("Now you. Use a plain word or no picture. Which feeling or thought is gone?"),
  ],
  "Which words in this bread advert push you to buy?": [
    tell("Another way: ask after every part: 'Who says so? Can you show me?'"),
    tryOut("Which part cannot be shown?", [
      card("R18 a loaf", false, "I can show you the price on the shelf."),
      card("Bread like Gogo's!", true, "Nobody can show that. It wants to win you over."),
      card("Baked at 7 o'clock", false, "You could go and look at 7 o'clock."),
    ]),
    tell("Now you. Ask: 'Can you show me?' Also look for words that make you hurry."),
  ],
};
