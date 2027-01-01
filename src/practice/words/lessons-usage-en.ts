/** DRAFT English lessons for the grammar and word use of kinds-usage.ts, not yet read by a teacher. */
import { asks } from "./kinds-language";
import { matches } from "./kinds-usage";
import { card, keep, mixed, tell, tryOut, type WordLesson } from "./lesson";

const band = "4-7";

// ---- words: groups, short forms, plurals, two meanings
const words: WordLesson[] = [
  {
    kind: "group-word",
    band,
    when: (q) => asks("which")(q) && !matches(q, "bees", "birds", "fish", "sheep"),
    prompt: "Which word fits: a ___ of bees?",
    steps: [
      tell(
        "One word can name a whole group. Which word we use depends on who or what is in it.",
        "birds: a [flock]",
        "fish: a [school]",
      ),
      tryOut("Thousands of bees fly past together. Which word fits them?", [
        card("swarm", true, "A swarm is a big cloud of insects that move together."),
        card("flock", false, "A flock is a group of birds, or of sheep."),
        card("school", false, "That is for fish that swim together."),
      ]),
      tell(
        "Not sure? Put each word with a group you know, and cross it out.",
        "flock: birds",
        "school: fish",
        "swarm: insects",
      ),
      tell("Now you. Which words belong to another group? Cross those out first."),
    ],
  },
  {
    kind: "group-word",
    band,
    when: (q) => asks("which")(q) && !matches(q, "elephants", "lions", "wolves"),
    prompt: "Which word fits: a ___ of elephants?",
    steps: [
      tell(
        "One word can name a whole group. Which word we use depends on who or what is in it.",
        "wild dogs: a [pack]",
        "lions: a [pride]",
      ),
      tryOut("Twenty elephants walk to the water together. Which word fits them?", [
        card("herd", true, "Big animals that eat plants and walk together are a herd."),
        card("pack", false, "A pack is a group that hunts together, like wild dogs."),
        card("pride", false, "That word is only for lions."),
      ]),
      tell(
        "Not sure? Put each word with a group you know, and cross it out.",
        "pride: lions",
        "pack: wild dogs",
        "herd: animals that graze",
      ),
      tell("Now you. Which words belong to another group? Cross those out first."),
    ],
  },
  {
    kind: "group-word",
    band,
    when: asks("find"),
    prompt: "Which word is a collective noun: crew, sailor, boat or sea?",
    steps: [
      tell(
        "A collective noun is one word for many together. Ask: can one person or animal be this?",
        "one player, two players ... a [team]",
      ),
      tryOut("Which word is the name of a whole group of people?", [
        card("crew", true, "One person is not a crew. All the people on the ship together are."),
        card("sailor", false, "One person can be a sailor. So it does not name the group."),
        card("boat", false, "That is one thing, not a group."),
      ]),
      tell(
        "Watch out: a plural is not a group word. It only says there are more.",
        "sailors: more than one sailor",
        "a crew: one group",
      ),
      tell("Now you. Ask about each word: can just one person or animal be this?"),
    ],
  },
  {
    kind: "short-form",
    band,
    when: asks("kind"),
    prompt: "What kind of short form is 'flu'?",
    steps: [
      tell("Say the short form aloud. Do you say letters, or do you say a word?", "U-S-B: letters"),
      tryOut("There are three ways to make a word short. How was 'flu' made?", [
        card(
          "a piece of a longer word",
          true,
          "Influenza was clipped, and we say only the piece. With 'Sept.' we still say the full word.",
        ),
        card(
          "said letter by letter",
          false,
          "You do not say f-l-u. You say one word. Said by letters, it is an initialism.",
        ),
        card(
          "first letters, read as a word",
          false,
          "Then each letter would stand for its own word.",
        ),
      ]),
      tryOut(
        "And 'laser'? Each letter starts a word: Light, Amplification, Stimulated, Emission, Radiation.",
        [
          card(
            "first letters that make a new word",
            true,
            "Nobody says the letters. You say one new word. That is an acronym.",
          ),
          card("letters you say one by one", false, "Nobody says l-a-s-e-r. Say it aloud again."),
        ],
      ),
      tell("Now you. Say each short form aloud. Letters, a new word, or a piece of a word?"),
    ],
  },
  {
    kind: "short-form",
    band,
    when: asks("full"),
    prompt: "What does 'Sept.' stand for?",
    steps: [
      tell(
        "A short form borrows its letters from the full word, in the same order.",
        "Ave. → [Ave]nue",
      ),
      tryOut("Which full word has S, e, p, t in that order?", [
        card("September", true, "[Sept]ember: all the letters are there, in the right order."),
        card("step", false, "The same letters, but in another order."),
        card("Spring", false, "It has an S and a p, but no e and no t."),
      ]),
      tell(
        "More than one word can fit the letters. Then read the sentence around it.",
        "a rope of 5 m: metres",
        "a prize of R5 m: million",
      ),
      tell(
        "Now you. Find the letters in the full words. Does more than one fit? Look for a capital letter too.",
      ),
    ],
  },
  {
    kind: "plural-form",
    band,
    when: asks("es"),
    prompt: "What is the plural of 'bush'?",
    steps: [
      tell("Most nouns only get an s. Try to say that here.", "bush + s = bushs?"),
      tryOut("Say 'bushs' aloud. It hisses! Which plural is easier to say?", [
        card("bushes", true, "Bush-es. After a hissing sound we add es: one more clap."),
        card("bush's", false, "The apostrophe shows that something belongs to the bush."),
        card("bush", false, "That is still only one."),
      ]),
      tell(
        "Listen to the end of the word. Does it hiss or buzz? Then add es.",
        "glas[s] → glass[es]",
        "bran[ch] → branch[es]",
      ),
      tell("Now you. Say the word. Does it end with a hiss?"),
    ],
  },
  {
    kind: "plural-form",
    band,
    when: asks("f"),
    prompt: "What is the plural of 'wolf'?",
    steps: [
      tell("Say the word and listen to the last sound.", "wol[f]"),
      tryOut("Now say it for two. Which sound do you hear before the s?", [
        card("wolves", true, "Wolvz: the f turned into v, and then es was added."),
        card("wolfs", false, "Say it aloud. We do not say it with an f."),
        card("wolfes", false, "Es was added, but the f is still there."),
      ]),
      tell(
        "Many words that end in f or fe do this. Some just take s.",
        "sel[f] → sel[ves]",
        "roof → roof[s]",
      ),
      tell("Now you. Say your word for one, and then for two. Do you hear f or v?"),
    ],
  },
  {
    kind: "plural-form",
    band,
    when: asks("same"),
    prompt: "We saw three ___ at the dam. (deer, deers, deeres)",
    steps: [
      tell(
        "A few animal names do not change at all. One or ten: the word stays the same.",
        "one deer",
        "ten [deer]",
      ),
      tryOut("How do you know then that there are more than one?", [
        card(
          "another word in the sentence tells me",
          true,
          "Three, many, are: those words show that there is more than one.",
        ),
        card(
          "I add an s to be sure",
          false,
          "These words never take an s. The number already tells it.",
        ),
      ]),
      tell("Now you. Is your word one of the few animal names that never change?"),
    ],
  },
  {
    kind: "plural-form",
    band,
    when: asks("own"),
    prompt: "What is the plural of 'goose'?",
    steps: [
      tell(
        "A few old words do not take an s. The inside of the word changes, or the end.",
        "ox → ox[en]",
        "man → m[e]n",
      ),
      tryOut("Listen: one goose, two ...", [
        card("geese", true, "The double o became a double e. No s is needed."),
        card("gooses", false, "It follows the s rule, but this old word has its own plural."),
        card("geeses", false, "That has two plurals in one: the change and an s."),
      ]),
      tell("Learn these as pairs. Say them aloud together: one goose, two geese."),
      tell("Now you. Which word have you heard after 'two' or 'many'? It has no s."),
    ],
  },
  {
    kind: "two-senses",
    band,
    prompt: "In which sentence does 'ring' mean a sound?",
    steps: [
      tell(
        "One word, two meanings. Take the word out, and put the meaning in its place.",
        "meaning: [a sound]",
      ),
      tryOut("In which sentence can it be a sound?", [
        card(
          "I heard the ring of the school bell.",
          true,
          "I heard the sound of the bell. That makes sense.",
        ),
        card(
          "Gogo wears a gold ring.",
          false,
          "Gogo wears a gold sound? No. Here it is something for a finger.",
        ),
        card(
          "We sat in a ring around the fire.",
          false,
          "We sat in a sound? No. Here it is a circle.",
        ),
      ]),
      tell("Now you. Put the meaning in the place of the word, in each sentence."),
    ],
  },
  {
    kind: "word-feel",
    band,
    when: asks("feeling"),
    prompt: "'Brave' or 'reckless': which one is an insult?",
    steps: [
      tell(
        "Two words can mean almost the same, but feel different. Say each one about a friend.",
        "You are so [brave]!",
        "You are so [reckless]!",
      ),
      tryOut("Which one would make your friend upset?", [
        card(
          "reckless",
          true,
          "It also means taking risks, but without thinking. It feels negative.",
        ),
        card("brave", false, "Your friend would smile. This word is praise: it feels positive."),
      ]),
      tell("Now you. Say each word about a friend. Would they smile or be upset?"),
    ],
  },
  {
    kind: "word-feel",
    band,
    when: asks("jargon"),
    prompt: "Which word is jargon: 'The chef will julienne the carrots'?",
    steps: [
      tell(
        "Some words belong to one job, sport or hobby. People outside it often do not know them.",
        "[julienne]: to cut into thin sticks",
      ),
      tryOut("Which word would you have to explain to someone who never cooks?", [
        card("julienne", true, "Cooks use it every day. Other people ask what it means."),
        card("carrots", false, "Everybody knows that word, cook or not."),
        card("the", false, "We all use that word, all day long."),
      ]),
      tell("Now you. Which word would only people of that job or sport use?"),
    ],
  },
  {
    kind: "word-feel",
    band,
    when: asks("everyday"),
    prompt: "'Eish, I'm finished, hey!' Who would you say this to?",
    steps: [
      tell("Think of two people: your best friend, and the school principal."),
      keep("Eish, I'm finished, hey!", "To whom would you say it just like this?", [
        card(
          "my best friend",
          true,
          "Short, relaxed words, as we chat every day. That is informal language.",
        ),
        card(
          "the principal, in a letter",
          false,
          "There you would write: I am very tired. That is careful, polite language.",
        ),
      ]),
      tell("Now you. Is it how friends chat, or how you write to someone important?"),
    ],
  },
];

// ---- sentences: two meanings, feelings, sides, marks, paragraphs
const texts: WordLesson[] = [
  {
    kind: "two-ways",
    band,
    when: asks("why"),
    prompt: "'Sipho hit the man with the umbrella.' What is strange here?",
    steps: [
      tell("Draw it in your head. Then ask: could somebody else draw another picture?"),
      keep("Sipho hit the man with the umbrella.", "Who has the umbrella?", [
        card(
          "It could be Sipho, or it could be the man.",
          true,
          "Two different pictures fit the same words. So the sentence is not clear.",
        ),
        card(
          "Only Sipho can have it.",
          false,
          "Perhaps the man was carrying it. The sentence does not say.",
        ),
      ]),
      tell(
        "To repair it, put the words next to the person they belong to.",
        "[With his umbrella], Sipho hit the man.",
      ),
      tell("Now you. Which two pictures can you draw for your sentence?"),
    ],
  },
  {
    kind: "two-ways",
    band,
    when: asks("which"),
    prompt: "Which sentence can mean two things?",
    steps: [
      tell("Draw each sentence in your head. Could somebody else draw another picture?"),
      tryOut("Which sentence fits two different pictures?", [
        card(
          "We saw the boys on the hill.",
          true,
          "Were the boys on the hill, or were we? Both fit.",
        ),
        card("We climbed the hill at noon.", false, "There is only one picture: we climb a hill."),
        card("From the hill we saw the boys.", false, "Here it is clear: we were on the hill."),
      ]),
      tell("Now you. Try to draw two pictures for each sentence. Where can you do it?"),
    ],
  },
  {
    kind: "loaded-word",
    band,
    when: asks("feeling"),
    prompt: "Which sentence wants to make you feel something?",
    steps: [
      tell(
        "Some sentences only give information. Others choose words that make you sad, angry or happy.",
      ),
      tryOut("Which sentence tries to touch your heart?", [
        card(
          "The lonely old dog waited, heartbroken, at the gate.",
          true,
          "'Lonely' and 'heartbroken' make you feel sorry. Those are feeling words.",
        ),
        card(
          "The dog sat at the gate from two to four.",
          false,
          "It tells where and when. You feel nothing special.",
        ),
        card("The gate is made of steel.", false, "That is only information about a gate."),
      ]),
      tell(
        "Test it: take the feeling words out. Does the heart go out of the sentence?",
        "The dog waited at the gate.",
      ),
      tell("Now you. Look for words that make you feel, not words that only inform."),
    ],
  },
  {
    kind: "loaded-word",
    band,
    when: asks("side"),
    prompt: "'The noisy children ruined the park again.' Is the writer fair?",
    steps: [
      tell(
        "First find what really happened. Then look for the words that say what the writer thinks.",
      ),
      keep("The noisy children ruined the park again.", "Which word is not fair to them?", [
        card(
          "ruined",
          true,
          "It makes one group look bad. A camera would only show children playing.",
        ),
        card("park", false, "That is only the place where it happened."),
        card("the", false, "This word judges nobody."),
      ]),
      tell(
        "A fair writer tells both sides, and lets you decide.",
        "Forty children played in the park on Saturday.",
      ),
      tell("Now you. Does the writer take a side? Which words show it?"),
    ],
  },
  {
    kind: "special-mark",
    band,
    when: asks("dots"),
    prompt: "'Something moved in the dark and then...' Why the dots?",
    steps: [
      tell(
        "Read it aloud. At the three dots, stop for a moment, as if you are not finished.",
        "Something moved in the dark and then[...]",
      ),
      tryOut("What do you feel when the reader stops there?", [
        card(
          "I want to know what comes next.",
          true,
          "There is more, but the writer does not give it yet. You have to wait.",
        ),
        card("It is over. I can close the book.", false, "That is what one full stop does."),
        card(
          "Somebody wants an answer from me.",
          false,
          "For that there is another mark: a question mark.",
        ),
      ]),
      tell("Now you. Read it aloud and wait at the dots. Why does the speaker or writer wait?"),
    ],
  },
  {
    kind: "special-mark",
    band,
    when: asks("brackets"),
    prompt: "'Our cat (the black one) sleeps all day.' Why the brackets?",
    steps: [
      tell(
        "Cover the words in brackets with your finger. Read what is left.",
        "Our cat ... sleeps all day.",
      ),
      tryOut("Is it still a whole sentence?", [
        card(
          "Yes, it still makes sense.",
          true,
          "So 'the black one' is only a little more to know. Brackets go around such words.",
        ),
        card("No, something is missing.", false, "Read it again: our cat sleeps all day."),
      ]),
      tell(
        "So both brackets must close around the part that you can leave out.",
        "right: My bike (a red one) is old.",
        "wrong: My bike a (red one is) old.",
      ),
      tell("Now you. Cover the words in the brackets. Does the rest still work?"),
    ],
  },
  {
    kind: "new-paragraph",
    band,
    prompt: "Where should this story get a new paragraph?",
    steps: [
      tell(
        "Listen for the place where the text starts to talk about something else.",
        "1. Our school has a garden.",
        "2. We grow spinach there.",
        "3. On Fridays we play netball.",
      ),
      tryOut("Before which sentence would you start a new one?", [
        card("sentence 3", true, "First it was about the garden. Now it is about sport."),
        card("sentence 2", false, "Spinach grows in the garden. That still belongs together."),
      ]),
      tell(
        "It has nothing to do with long or short, or with how full the page is.",
        "garden + spinach: together",
        "netball: something else",
      ),
      tell("Now you. What changes in the text just before a new paragraph?"),
    ],
  },
  {
    kind: "make-question",
    band,
    when: asks("swap"),
    prompt: "Make a question: 'The soup is hot.'",
    steps: [
      tell("Find the small helping word: is, are, can, will, has or have.", "The soup [is] hot."),
      tryOut("Let it jump over the person or thing. Which question do you get?", [
        card("Is the soup hot?", true, "'Is' jumped to the front. The other words stayed."),
        card("The soup is hot?", false, "Only the mark is new. 'Is' must still jump."),
        card("Is hot the soup?", false, "Too much jumped. Only the small word moves."),
      ]),
      tell(
        "Nothing is added and nothing is left out.",
        "[Zodwa] [can] sing. → [Can] [Zodwa] sing?",
      ),
      tell("Now you. Find the small helping word, and let only that word jump."),
    ],
  },
  {
    kind: "make-question",
    band,
    when: asks("do"),
    prompt: "Make a question: 'Zodwa plays chess.'",
    steps: [
      tell(
        "There is no helping word here that can jump to the front. So we borrow one: do or does.",
        "Zodwa [plays] chess.",
      ),
      tryOut("Zodwa is one person. Which question is right?", [
        card("Does Zodwa play chess?", true, "'Does' took the s. So the verb goes back to 'play'."),
        card("Does Zodwa plays chess?", false, "That is one s too many. 'Does' already has it."),
        card("Plays Zodwa chess?", false, "In English this verb does not jump. We borrow a word."),
      ]),
      tell("For I, you, we and they we borrow 'do'.", "They play chess. → [Do] they play chess?"),
      tell(
        "Now you. Is it he, she or it? Borrow 'does'. If not, borrow 'do'. Then check the verb.",
      ),
    ],
  },
];

// ---- grammar: jobs of words and groups of words
const jobs: WordLesson[] = [
  {
    kind: "noun-phrase",
    band,
    prompt: "'The old red bus stopped here.' Which words belong to 'bus'?",
    steps: [
      tell(
        "First find the naming word. Then collect every word that tells more about it.",
        "The old red [bus] stopped here.",
      ),
      tryOut("Swap the whole group for 'it'. Which group did you take out?", [
        card("The old red bus", true, "It stopped here. The whole group is gone, and it works."),
        card("red bus", false, "The old it stopped here? Some words were left behind."),
        card("bus stopped", false, "'Stopped' is what it did. That does not belong to the name."),
      ]),
      tell("Now you. Which whole group can you swap for he, she, it or they?"),
    ],
  },
  {
    kind: "ing-noun",
    band,
    when: asks("find"),
    prompt: "In which sentence is the -ing word a gerund?",
    steps: [
      tell(
        "An -ing word can be a name. Then it is the gerund. Swap it for 'it' to test.",
        "[Cooking] is easy. → [It] is easy.",
      ),
      tryOut("In which sentence can you swap the -ing word for 'it'?", [
        card(
          "Fishing makes Oupa happy.",
          true,
          "It makes Oupa happy. So 'fishing' is the name of something he does.",
        ),
        card(
          "Oupa is fishing at the dam.",
          false,
          "Oupa is it at the dam? No. Here it tells what he is busy doing.",
        ),
        card(
          "The sleeping dog did not move.",
          false,
          "The it dog did not move? No. Here it tells which dog.",
        ),
      ]),
      tell("Now you. Swap every -ing word for 'it'. Where does the sentence still work?"),
    ],
  },
  {
    kind: "ing-noun",
    band,
    when: asks("job"),
    prompt: "'Cooking is easy.' What does 'cooking' do in this sentence?",
    steps: [
      tell(
        "An -ing word can do different jobs. Ask what it does in this sentence.",
        "[Cooking] is easy.",
      ),
      tryOut("Try to swap it for 'it'. What do you find?", [
        card("It is easy. That works!", true, "So the word names something, just like a noun."),
        card(
          "It tells what someone is busy doing.",
          false,
          "Then you would see a person and a helper: Mama is cooking.",
        ),
        card("It tells how it is done.", false, "How is another question: quickly, slowly, well."),
      ]),
      tell("Now you. The -ing word does the work of a noun here. Which names can you cross out?"),
    ],
  },
  {
    kind: "verb-describer",
    band,
    prompt: "'We swept up the fallen leaves.' What does 'fallen' do?",
    steps: [
      tell(
        "This word comes from a verb: fall. But look at what it does here.",
        "the [fallen] leaves",
      ),
      tryOut("What does 'fallen' tell you in this sentence?", [
        card(
          "which leaves we swept up",
          true,
          "It describes the leaves. A verb form does the work of a describing word.",
        ),
        card("what we did", false, "We swept. 'Fallen' is not what we did."),
        card("where the leaves were", false, "No word here tells where."),
      ]),
      tell(
        "Before a noun: -ing if it is busy doing it, -ed or -en if it is finished.",
        "a [leaking] tap: it is leaking",
        "a [painted] wall: someone painted it",
      ),
      tell("Now you. Is the noun busy doing it, or is it finished? Which form says that?"),
    ],
  },
  {
    kind: "strong-word",
    band,
    when: asks("rule"),
    prompt: "You ___ touch a live wire. (mustn't, may, can)",
    steps: [
      tell("First think about real life. Is it a rule, good advice, or only possible?"),
      tryOut(
        "A live wire can kill you. Which word says: never do it?",
        [
          card("mustn't", true, "It is a strong word for: this is not allowed."),
          card("may", false, "That gives permission. You do not want to allow this!"),
          card("can", false, "That only says you are able to. It gives no warning."),
        ],
        "You ___ touch a live wire.",
      ),
      tell(
        "So each small word has its own job.",
        "mustn't: not allowed",
        "may: allowed, if you want to",
        "can: able to do it",
      ),
      tell("Now you. Is it a rule, advice or something you are able to do?"),
    ],
  },
  {
    kind: "strong-word",
    band,
    when: asks("maybe"),
    prompt: "The bus is late. We ___ miss the start. (may, will not, did)",
    steps: [
      tell("How sure are you? Nobody knows yet whether you will miss the start."),
      tryOut(
        "Which word says: perhaps, but I am not sure?",
        [
          card("may", true, "Perhaps we miss it, perhaps not. It leaves both open."),
          card("will not", false, "That sounds sure. But the bus is already late."),
          card("did", false, "That is about the past. The start still has to come."),
        ],
        "We ___ miss the start.",
      ),
      tell("From sure to not sure:", "It will rain: I am sure.", "It may rain: perhaps."),
      tell("Now you. Is the sentence sure of it, or only guessing? Which word guesses?"),
    ],
  },
  {
    kind: "verb-object",
    band,
    when: asks("with"),
    prompt: "Which sentence has a transitive verb?",
    steps: [
      tell(
        "Say the verb, and ask 'what?' straight after it. Does the sentence answer?",
        "Ayesha opened ... what? [the window]",
      ),
      tryOut("In which sentence do you get an answer to 'what?'", [
        card(
          "Pieter broke a plate.",
          true,
          "Broke what? A plate. The verb passes its action on to something.",
        ),
        card("Pieter sneezed.", false, "Sneezed what? There is no answer, and none is needed."),
        card("Pieter sat on the step.", false, "Sat what? 'On the step' tells where, not what."),
      ]),
      tell("Now you. Say each verb and ask 'what?' Who gives you an answer?"),
    ],
  },
  {
    kind: "verb-object",
    band,
    when: asks("without"),
    prompt: "Which verb has no object: 'Zola coughed' or 'Zola cut the bread'?",
    steps: [
      tell(
        "Say the verb, and ask 'what?' straight after it.",
        "Zola cut ... what? [the bread]",
        "Zola coughed ... what?",
      ),
      tryOut("Which sentence gives no answer to 'what?'", [
        card("Zola coughed.", true, "Nothing was coughed. The verb stands alone: no object."),
        card("Zola cut the bread.", false, "Cut what? The bread. So there is an object."),
      ]),
      tell(
        "Words for where, when and how are not an answer to 'what?'",
        "Zola coughed [loudly at night].",
      ),
      tell("Now you. Say the verb and ask 'what?' Is there an answer?"),
    ],
  },
  {
    kind: "apostrophe",
    band,
    when: asks("left-out"),
    prompt: "Where does the apostrophe go in 'isnt'?",
    steps: [
      tell(
        "Two words were pushed together, and a letter fell out. Write both words first.",
        "is not → is n[o]t",
      ),
      tryOut("Which letter fell out? Put the apostrophe right there.", [
        card("isn't", true, "It stands where the o was, between n and t."),
        card("is'nt", false, "Nothing fell out between s and n. Look for the o."),
        card("isnt'", false, "At the end nothing is missing."),
      ]),
      tell("Now you. Write the two full words. Where did the letter fall out?"),
    ],
  },
  {
    kind: "apostrophe",
    band,
    when: asks("owners"),
    prompt: "Many cows have tails. Where does the apostrophe go in 'the cows tails'?",
    steps: [
      tell(
        "First ask: who owns it? Write the owner down, and stop there.",
        "the tail of the [cow]",
        "the tails of the [cows]",
      ),
      tryOut("The tails belong to many cows. Where does the apostrophe go?", [
        card(
          "the cows' tails",
          true,
          "The owners are 'cows'. The apostrophe goes right after that word.",
        ),
        card("the cow's tails", false, "Then the owner is 'cow': one cow with many tails!"),
        card("the cows tails'", false, "The tails own nothing. Put it after the owners."),
      ]),
      tell(
        "For one owner it is the same step: write the owner, then 's.",
        "[Lebo] + 's → Lebo's pen",
      ),
      tell("Now you. Who owns it? Put the apostrophe right after the owner."),
    ],
  },
  {
    kind: "apostrophe",
    band,
    when: asks("its"),
    prompt: "The bird hurt (its, it's) wing. Which one?",
    steps: [
      tell("There is a quick test. Read the sentence with 'it is'.", "The bird hurt [it is] wing."),
      tryOut("Does that work?", [
        card(
          "No, that makes no sense.",
          true,
          "So no letter was left out, and no apostrophe is needed. Think of 'his' and 'her'.",
        ),
        card("Yes, that works.", false, "Say it aloud: hurt it is wing. Does your ear agree?"),
      ]),
      tell(
        "Here the test does work, so here we write an apostrophe.",
        "[It's] cold. = [It is] cold.",
      ),
      tell("Now you. Read your sentence with 'it is'. Does it work?"),
    ],
  },
  {
    kind: "adj-place",
    band,
    prompt: "Where does 'dusty' stand: before its noun, or later?",
    steps: [
      tell(
        "A describing word can stand in two places.",
        "the [dusty] road: just before the noun",
        "The road is [dusty]: after the verb",
      ),
      tryOut("An attributive adjective stands just before its noun. Where do you see one?", [
        card("A sleepy cat lay there.", true, "'Sleepy' stands right before 'cat'."),
        card("The cat was sleepy.", false, "It describes the cat, but it comes after 'was'."),
        card("The cat slept.", false, "There is no describing word here at all."),
      ]),
      tell(
        "Now you. Is each describing word before its noun? Another describing word may stand between them.",
      ),
    ],
  },
  {
    kind: "clause-job",
    band,
    when: asks("noun", "adjective"),
    prompt: "'We went home when the rain stopped.' What does the last part do?",
    steps: [
      tell(
        "A clause has its own verb, and does the job of one word. Ask which question it answers.",
        "We went home [when the rain stopped].",
      ),
      tryOut("Which question does this part answer?", [
        card(
          "When did we go home?",
          true,
          "When, where and why: that is what an adverb tells. So this clause acts like one.",
        ),
        card("Which person do you mean?", false, "No person is described here."),
        card("What do you know?", false, "Nobody knows or says anything here."),
      ]),
      tell(
        "Three questions, three jobs:",
        "Which one? It works like an adjective.",
        "Say what? Know what? It works like a noun.",
        "When, where, why? It works like an adverb.",
      ),
      tell("Now you. Which of the three questions does the clause answer?"),
    ],
  },
  {
    kind: "clause-job",
    band,
    when: asks("adverb"),
    prompt: "'The girl who won is my friend.' What does 'who won' do?",
    steps: [
      tell(
        "A clause has its own verb, and does the job of one word. Ask which question it answers.",
        "The girl [who won] is my friend.",
      ),
      tryOut("Which question does this part answer?", [
        card(
          "Which girl?",
          true,
          "It tells which one, as an adjective does. So this clause acts like an adjective.",
        ),
        card("When did she win?", false, "The sentence does not say when."),
        card("Why is she my friend?", false, "No reason is given here."),
      ]),
      tell(
        "Three questions, three jobs:",
        "Which one? It works like an adjective.",
        "Say what? Know what? It works like a noun.",
        "When, where, why? It works like an adverb.",
      ),
      tell("Now you. Which of the three questions does the clause answer?"),
    ],
  },
  {
    kind: "agree",
    band,
    when: asks("after"),
    prompt: "There ___ two goats at the gate this morning. (was, were)",
    steps: [
      tell(
        "'There' is not who it is about. Look after the gap.",
        "There ... [two goats] at the gate.",
      ),
      tryOut(
        "Two goats: one, or more than one?",
        [
          card("were", true, "Two goats were there. More than one."),
          card("was", false, "That goes with one goat. Count them again."),
        ],
        "There ___ two goats at the gate.",
      ),
      tell(
        "It is the same in a question: the person comes after the gap.",
        "... [your brother] at home?",
        "one brother → [Was] your brother at home?",
      ),
      tell("Now you. Look after the gap. Is it one, or more than one?"),
    ],
  },
  {
    kind: "agree",
    band,
    when: asks("as one"),
    prompt: "Everybody ___ when the music starts. (dance, dances)",
    steps: [
      tell(
        "'Everybody' is many people. But English counts them one by one.",
        "every [body]: each one, one at a time",
      ),
      tryOut(
        "So use the verb that goes with he or she.",
        [
          card("dances", true, "Everybody dances. Just like: she dances."),
          card("dance", false, "That goes with 'they'. 'Everybody' counts as one."),
        ],
        "Everybody ___ when the music starts.",
      ),
      tell(
        "These count as one too:",
        "each of the girls: one girl at a time",
        "nobody, somebody, neither",
        "one family, one group: one thing",
      ),
      tell("Now you. Is it one group, or each one by itself? Then the verb is for one."),
    ],
  },
];

export const USAGE_LESSONS_EN: WordLesson[] = mixed([...words, ...texts, ...jobs]);
