/** DRAFT English lessons for the language terms of kinds-terms.ts, not yet read by a teacher. */
import { asks } from "./kinds-language";
import { card, mixed, tell, tryOut, type WordLesson } from "./lesson";

const band = "4-7";

export const TERM_LESSONS_EN: WordLesson[] = mixed([
  {
    kind: "sound-pattern",
    band,
    when: asks("start"),
    prompt: "'Peter painted purple pots.' What makes this line fun to say?",
    steps: [
      tell(
        "Say the line slowly. Listen only to the first sound of each word.",
        "[P]eter [p]ainted [p]urple [p]ots.",
      ),
      tryOut("In which line does one first sound also come back again and again?", [
        card(
          "Naughty Nomsa nibbles nuts.",
          true,
          "N, n, n, n: you hear the same first sound in every word.",
        ),
        card(
          "The frog sat on a log.",
          false,
          "'Frog' and 'log' end with the same sound. That is rhyme. Listen to how words begin.",
        ),
        card(
          "The sea is a grey blanket.",
          false,
          "That is a picture in words. Which first sound comes back in most of the words?",
        ),
      ]),
      tell(
        "Use your ears, not your eyes. The sound counts, not the letter.",
        "[c]ute [k]ittens: the same first sound",
        "[c]ity [c]ars: different first sounds",
      ),
      tell("Now you. Say the words aloud. Does one first sound come back again and again?"),
    ],
  },
  {
    kind: "sound-pattern",
    band,
    when: asks("vowel"),
    prompt: "'Sue chews blue fruit.' What comes back inside the words?",
    steps: [
      tell(
        "Do not listen to the first sounds. Listen to the vowel sound inside each word.",
        "S[ue] ch[ew]s bl[ue] fr[ui]t: one vowel sound",
      ),
      tryOut("Which line also repeats one vowel sound?", [
        card(
          "Five white kites fly high.",
          true,
          "Five, white, kites, fly, high: the same long 'i' sound in them all.",
        ),
        card(
          "Silly Sam sold socks.",
          false,
          "Here the first sound comes back. That is alliteration. Listen inside the words.",
        ),
        card(
          "The old bus made a noise.",
          false,
          "Old, bus, made, noise: four different vowel sounds.",
        ),
      ]),
      tell(
        "Use your ears, not your eyes. One sound can be spelled in different ways.",
        "m[oo]n, bl[ue], fl[ew]: the same sound",
        "c[ow], l[ow]: different sounds",
      ),
      tell("Now you. Say the words slowly. Does one vowel sound come back again and again?"),
    ],
  },
  {
    kind: "sound-pattern",
    band,
    when: asks("noise"),
    prompt: "'The bees buzz.' Why does 'buzz' suit bees so well?",
    steps: [
      tell(
        "Some words copy a noise. Say the word and you almost hear the thing.",
        "bees [buzz]",
        "a balloon goes [pop]",
      ),
      tryOut("A stone falls into the dam. Which word copies the noise?", [
        card("splash", true, "Say it slowly: spl-ash. You can hear the water in it."),
        card("loud", false, "It tells you about a noise, but it does not sound like one."),
        card("water", false, "It names a thing. Saying it makes no water noise."),
      ]),
      tell("Now you. Say the words aloud. Does a word itself make the noise it is about?"),
    ],
  },
  {
    kind: "not-literal",
    band,
    prompt: "'Busi has a mountain of homework.' Is it a real mountain?",
    steps: [
      tell(
        "Picture exactly what the words say. Can it really happen like that?",
        "the exact words: a mountain next to her desk",
      ),
      tryOut("Homework is not made of rock. So what does the sentence mean?", [
        card(
          "She has far too much homework.",
          true,
          "The mountain is only a picture of how much it is. That is figurative language.",
        ),
        card(
          "There is a mountain in her room.",
          false,
          "That takes the words exactly as they are. That is literal. Does it make sense here?",
        ),
      ]),
      tryOut("One word can be used both ways. Where is 'broke' only a picture?", [
        card(
          "The sad news broke her heart.",
          true,
          "No heart lies in pieces. She felt very sad: figurative.",
        ),
        card("She broke a plate.", false, "There are real pieces on the floor: literal."),
      ]),
      tell(
        "Now you. Picture the exact words. Does it really happen (literal), or is it only a picture (figurative)?",
      ),
    ],
  },
  {
    kind: "picture-plan",
    band,
    when: asks("compare"),
    prompt: "You want to show how a seed becomes a flower. What do you draw?",
    steps: [
      tell(
        "Look at the shape of each drawing. What could each one show well?",
        "Venn diagram: two circles that overlap",
        "sequence chart: boxes joined by arrows",
        "mind map: one topic in the middle, with branches",
      ),
      tryOut("Seed, sprout, leaves, flower. What matters most here?", [
        card("what comes first, next and last", true, "So boxes with arrows fit: an order."),
        card(
          "what is the same and different",
          false,
          "You are not comparing two things. It is one plant that changes.",
        ),
        card(
          "many ideas about one topic",
          false,
          "You could move such ideas around. Could you put the flower before the seed?",
        ),
      ]),
      tell("Now you. Must it show same and different, an order, or ideas about one topic?"),
    ],
  },
  {
    kind: "picture-plan",
    band,
    when: asks("ideas"),
    prompt: "You want to show how a seed becomes a flower. What do you draw?",
    steps: [
      tell(
        "Ask first what the drawing must show.",
        "same and different → Venn diagram",
        "first, next, last → sequence chart",
        "many ideas about one topic → mind map",
      ),
      tryOut("Seed, sprout, leaves, flower. What matters most here?", [
        card("what comes first, next and last", true, "So boxes with arrows fit: an order."),
        card(
          "what is the same and different",
          false,
          "You are not comparing two things. It is one plant that changes.",
        ),
        card(
          "many ideas about one topic",
          false,
          "You could move such ideas around. Could you put the flower before the seed?",
        ),
      ]),
      tell("Now you. Must it show same and different, an order, or ideas about one topic?"),
    ],
  },
  {
    kind: "picture-plan",
    band,
    when: asks("order"),
    prompt: "You want to show how bees and ants are alike and not alike. What do you draw?",
    steps: [
      tell(
        "Look at the shape of each drawing. What could each one show well?",
        "Venn diagram: two circles that overlap",
        "sequence chart: boxes joined by arrows",
        "mind map: one topic in the middle, with branches",
      ),
      tryOut("Both live in groups. Only bees make honey. What matters most here?", [
        card(
          "what is the same and different",
          true,
          "So two circles that overlap fit. What both do goes in the middle.",
        ),
        card(
          "what comes first, next and last",
          false,
          "Nothing happens in a row here. Two animals stand next to each other.",
        ),
        card("many ideas about one topic", false, "There are two topics here: bees and ants."),
      ]),
      tell("Now you. Must it show same and different, an order, or ideas about one topic?"),
    ],
  },
  {
    kind: "feeling-word",
    band,
    prompt: "'Yuck! This milk is sour.' What does 'yuck' do here?",
    steps: [
      tell(
        "An interjection is a short burst of feeling. It stands apart from the sentence.",
        "[Yuck!] This milk is sour.",
      ),
      tryOut("Which word can you shout alone, only to show a feeling?", [
        card("hooray", true, "It is pure joy. It names nothing and describes nothing."),
        card("milk", false, "It names a thing. It is a noun."),
        card("sour", false, "It describes the milk. It is an adjective."),
      ]),
      tell(
        "In a sentence, you can often take the word away. A whole sentence is left.",
        "[Hooray!] We are going to the sea.",
        "We are going to the sea.",
      ),
      tell(
        "Now you. Look for a word that only shows a feeling. It names nothing and describes nothing.",
      ),
    ],
  },
  {
    kind: "before-noun",
    band,
    prompt: "Which word can start this sentence? '___ small dog barked.'",
    steps: [
      tell(
        "A determiner comes before a noun. It says which one, whose, how many or how much.",
        "[that] tree",
        "[our] tree",
        "[two] trees",
      ),
      tryOut(
        "Which word does that job here?",
        [
          card("My", true, "My small dog: it says whose dog it is."),
          card(
            "Brown",
            false,
            "It says what the dog looks like. 'Brown small dog barked' still misses a word.",
          ),
          card("Loudly", false, "It says how the dog barked. It has nothing to do with which dog."),
        ],
        "___ small dog barked.",
      ),
      tell(
        "Now you. Find each noun. Which word before it says which one, whose, how many or how much?",
      ),
    ],
  },
]);
