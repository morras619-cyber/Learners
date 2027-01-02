/**
 * DRAFT second ways of explaining, English. A child who was not helped by the first way gets the
 * same example in a really different way (way-that-failed.ts), not the same words again. Kept by the
 * example's own question, so that the first way stays as it was. A teacher must confirm each one
 * (open question 607).
 */
import { card, inOrder, inTheText, tell, tryOut, type Card, type WordStep } from "./lesson";
import { SECOND_LANGUAGE_EN } from "./second-language-en";
import { SECOND_SCIENCE_EN } from "./second-science-en";
import { SECOND_SCIENCE_MORE_EN } from "./second-science-more-en";
import { SECOND_ENG_EN } from "./second-eng-en";
import { SECOND_ENG_MORE_EN } from "./second-eng-more-en";
import { SECOND_SUB_EN } from "./second-sub-en";

const see = (show: string[], say: string, cards: Card[], frame?: string): WordStep => ({
  ...tryOut(say, cards, frame),
  show,
});

const LUNCH = ["Palesa drops her lunch.", "A boy sees it.", "He gives her half of his bread."];
const GATE = [
  "Sam locked the gate.",
  "[Before that] he had fed the dog.",
  "[Then] he ran for the bus.",
];

const KETTLE = [
  "Zinhle kept her broken kettle a secret.",
  "For days she drank cold tea.",
  "At last she told Dad. He fixed it in a minute.",
];

export const SECOND_WAYS_EN: Record<string, WordStep[]> = {
  ...SECOND_LANGUAGE_EN,
  ...SECOND_SCIENCE_EN,
  ...SECOND_SCIENCE_MORE_EN,
  ...SECOND_ENG_EN,
  ...SECOND_ENG_MORE_EN,
  ...SECOND_SUB_EN,
  "Put the story in order.": [
    see(LUNCH, "Another way: how does the story end?", [
      card("They share the bread.", true, "Yes. That is the last thing that happens."),
      card("Palesa has no lunch.", false, "That is the trouble. Stories often start with it."),
    ]),
    see(LUNCH, "Two cards are left. Which one is the start?", [
      card("A boy sees her.", false, "What does he see? Something happened before this."),
      card("Palesa has no lunch.", true, "Yes. The other card goes in the middle."),
    ]),
    tell("Now you. Find the end of your story first. Then find the start."),
  ],
  "Put the events in order.": [
    see(GATE, "Another way: take only two cards. Which of these happened earlier?", [
      card("Sam locks the gate.", false, "The text says 'before that' about the dog."),
      card("Sam feeds the dog.", true, "Yes. 'Before that' puts the dog earlier than the gate."),
    ]),
    see([GATE[2]], "Now the third card: Sam runs for the bus. Where does it go?", [
      card("before both", false, "He still had to lock the gate. Look at 'then'."),
      card("between the two", false, "'Then' comes after the gate, not before it."),
      card("after both", true, "Yes. 'Then' puts it after the gate, so after the dog too."),
    ]),
    tell("Now you. Start with two cards. Then find a place for each of the others."),
  ],
  "My sister ___ the goats every morning.": [
    tell(
      "Another way: say the verb with everybody. Only one line gets an s.",
      "I, you, we, they: feed",
      "he, she, it: feed[s]",
    ),
    tryOut("In which line does 'my sister' belong?", [
      card("I, you, we, they", false, "My sister is one girl. She is not in this line."),
      card("he, she, it", true, "Yes. One girl is 'she'. Her verb gets the s."),
    ]),
    tell("The verb 'be' has three forms.", "I: am", "you, we, they: are", "he, she, it: is"),
    tell("Now you. In which line is your person or thing? Say the verb of that line."),
  ],
  "The dogs behind the gate ___ all night.": [
    tryOut("Another way: make a picture in your head. Who has an open mouth?", [
      card("the gate", false, "A gate makes no noise like that. It only shows where."),
      card("the dogs", true, "Yes. They make the noise, so the verb goes with them."),
    ]),
    tell("The gate is in the picture too. But it does not bark, so it cannot choose the verb."),
    tryOut("One of the taxis stops at our gate. Make that picture. How many taxis stop?", [
      card("just one", true, "Yes. 'One of' and 'each of' look at one at a time."),
      card("all of them", false, "The others drive on. Only one of them stops."),
    ]),
    tell("Now you. Make your picture. Which word is it really about: one, or more than one?"),
  ],
  "There ___ two goats at the gate this morning. (was, were)": [
    tell(
      "Another way: turn the sentence round, so that the goats stand in front.",
      "There ... two goats at the gate.",
      "[Two goats] ... at the gate.",
    ),
    tryOut(
      "Now it is an ordinary sentence. Which one fits?",
      [
        card("was", false, "One goat was. Here there are two."),
        card("were", true, "Yes. Now put it back into the first sentence."),
      ],
      "Two goats ___ at the gate.",
    ),
    tell("Now you. Put the person or thing in front. Then choose."),
  ],
  "Everybody ___ when the music starts. (dance, dances)": [
    see(
      ["Ben dances.", "Lindi dances.", "Gogo dances."],
      "Another way: see them one by one. How does the verb end each time?",
      [
        card("with an s", true, "Yes. 'Everybody' also takes them one by one, so keep the s."),
        card("without an s", false, "Look at the end of the verb in each line."),
      ],
    ),
    tell(
      "A team has many people too. But it is one team.",
      "the team → it",
      "everybody, each, neither → one at a time",
    ),
    tell("Now you. Is it one group, or one at a time? Say the sentence about that one."),
  ],
  "Kagiso had a cold, ___ he sang beautifully.": [
    tell(
      "Another way: read up to each joining word and stop. What must come after it?",
      "a cold, because ... → how he got the cold",
      "a cold, so ... → what the cold made him do",
      "a cold, but ... → something you do not expect",
    ),
    tryOut("He sang beautifully. Which of the three is that?", [
      card("how he got the cold", false, "Singing does not give you a cold."),
      card("what the cold made him do", false, "A cold makes singing harder, not beautiful."),
      card("something I do not expect", true, "Yes. So 'but' is the word that leads to it."),
    ]),
    tell(
      "Other joining words lead to other things.",
      "Take the red one or ... → another thing to choose",
      "Stay in bed until ... → when the staying ends",
    ),
    tell(
      "And these lead somewhere else again.",
      "Phone me when ... → the moment to do it",
      "I whisper so that ... → what I hope to reach",
      "He went swimming although ... → what could have stopped him",
    ),
    tell("Now you. Read up to the gap with each word. What must come next?"),
  ],
  "The tap was broken, ___ we fetched water from the river.": [
    tell(
      "Another way: read up to each joining word and stop. What must come after it?",
      "was broken, because ... → who or what broke it",
      "was broken, but ... → something you do not expect",
      "was broken, so ... → what we had to do",
    ),
    tryOut("We fetched water from the river. Which of the three is that?", [
      card("who or what broke it", false, "Fetching water did not break the tap."),
      card("something I do not expect", false, "No tap, no water. I do expect this."),
      card("what we had to do", true, "Yes. So 'so' is the word that leads to it."),
    ]),
    tell("Now you. Read up to the gap with each word. What must come next?"),
  ],
  "By the time the rain came, we ___ the washing.": [
    tell(
      "Another way: take a photo in your mind, at the moment the rain came.",
      "click! [the first drops fall]",
    ),
    tryOut("The washing was safe by then. What is in the photo?", [
      card("an empty washing line", true, "Yes. The fetching was done before the click."),
      card("us with our arms full of washing", false, "Then we were still busy, not finished."),
      card("wet washing on the line", false, "Then the rain was first. But the washing was safe."),
    ]),
    tell(
      "Now ask: when is the photo taken? That chooses the helper.",
      "a photo from the past → had fetched",
      "a photo of today → have fetched, has fetched",
      "a photo still to be taken → will have fetched",
    ),
    tell("Now you. Take the photo at your moment. Is it from the past, or still to be taken?"),
  ],
  "'Brave' or 'reckless': which one is an insult?": [
    tell(
      "Another way: split each word in two, a fact and a feeling. The fact is almost the same.",
      "brave = takes risks + [I like that!]",
      "reckless = takes risks + [...]",
    ),
    tryOut("What belongs on the dots after 'reckless'?", [
      card(
        "I don't like that!",
        true,
        "Yes. The word complains about the risk. Its feeling is negative.",
      ),
      card("I like that!", false, "That is praise. It belongs with 'brave', the positive word."),
      card("nothing at all", false, "Then it would only tell the fact. But this word blames."),
    ]),
    tell("Now you. After each word, say 'I like that!' or 'I don't like that!' Which one fits?"),
  ],
  "Which word is jargon: 'The chef will julienne the carrots'?": [
    tell(
      "Another way: listen in three places. Where do you hear each word?",
      "a restaurant kitchen   a taxi   a playground",
    ),
    tryOut("Where do you hear 'julienne'?", [
      card("mostly in the kitchen", true, "Yes. It stays with the people who do that work."),
      card("in all three places", false, "In a taxi most people would ask what you mean."),
    ]),
    tell(
      "Careful: a word about a job is not always jargon.",
      "chef → everybody says it, so no jargon",
      "julienne → cooks say it, so jargon",
    ),
    tell(
      "Now you. Choose three places, one of them where people do that job or sport. Which word stays mostly there?",
    ),
  ],
  "'Eish, I'm finished, hey!' Who would you say this to?": [
    tell(
      "Another way: be a detective. Look for clues in the words themselves.",
      "[Eish], [hey] → little sounds from a chat",
      "[I'm] → two words made short",
      "[finished] → friends say it for 'very tired'",
    ),
    tryOut("Which of these has the same kind of clues?", [
      card(
        "Ja, no, I'm coming now-now!",
        true,
        "'Ja, no', 'I'm' and 'now-now': just right for a chat with a friend.",
      ),
      card(
        "I shall arrive at ten o'clock.",
        false,
        "Full words and no chat sounds. This is formal language.",
      ),
    ]),
    tell("Now you. Look for chat sounds, short forms and words that friends use. Do you find any?"),
  ],
  "Change to the passive voice: 'The goat ate the mealies.'": [
    inOrder("Another way: build it, with the mealies in front. Tap in order.", [
      card("The mealies", true, "They come first. The sentence is about them now."),
      card(
        "were eaten",
        true,
        "This is what happened to them, and the time is still past.",
        "What was eaten? Put that first.",
      ),
      card(
        "by the goat.",
        true,
        "Last comes who did it, after 'by'.",
        "The one who did it goes to the end now.",
      ),
      card("ate", false, "Mealies cannot eat. This verb belongs to the goat."),
    ]),
    tell(
      "Now you. Build it in three parts: what it happens to, what happens, by whom. Keep the time.",
    ),
  ],
  "Change to the active voice: 'The mealies were eaten by the goat.'": [
    inOrder("Another way: build it, with the goat in front. Tap in order.", [
      card("The goat", true, "The goat does it, so the goat comes first."),
      card(
        "ate",
        true,
        "One verb is enough now, and the time is still past.",
        "Who did it? Put that one first.",
      ),
      card(
        "the mealies.",
        true,
        "Last comes what the goat ate. 'By' is gone.",
        "First who did it, then what that one did.",
      ),
      card("were", false, "'Were' belongs to the passive voice. Here the goat does it itself."),
    ]),
    tell(
      "Now you. Build it in three parts: who does it, what that one does, to what. Keep the time.",
    ),
  ],
  "What is the message of the story about Zinhle's kettle?": [
    tell("Another way: read the story once more. Then we help a friend with it.", ...KETTLE),
    tryOut("A friend hides a broken cellphone. What does this story tell them?", [
      card("Drink cold tea.", false, "That only happened to Zinhle. It does not help the friend."),
      card("Do not wait. Tell somebody.", true, "Yes. It fits the kettle and the cellphone."),
      card("Buy a new kettle.", false, "The friend's trouble is not a kettle."),
    ]),
    tell("What fits both of them is the message. What fits only Zinhle is a part of the story."),
    tell("Now you. Think of somebody with another problem. What would your story say to them?"),
  ],
  "Who is asking, and who is telling?": [
    tryOut("Another way: try to answer it. Which one can you answer?", [
      card("When is lunch", true, "I can say: at one. So it asks."),
      card("Lunch is at one", false, "There is nothing to answer. So it tells."),
    ]),
    tell("Now you. Does your sentence wait for an answer? Then it asks."),
  ],
  "Ouch, that hurts: which mark?": [
    tryOut("Another way: say 'Ouch, that hurts' in two ways. Which way sounds real?", [
      card("like a robot", false, "A robot feels nothing. But this hurts!"),
      card("like a sore toe", true, "Yes. So much feeling needs an exclamation mark."),
    ]),
    tell("Now you. Say your sentence in both ways. Which way sounds real?"),
  ],
  "lwazi lives in polokwane: where do capitals go?": [
    inTheText("Another way: which words are the name of one person or one place? Tap them.", [
      card("lwazi", true, "Yes. It is what we call him. Big L."),
      card("lives", false, "This is what he does. It is not a name."),
      card("polokwane", true, "Yes. It is what we call that place. Big P."),
    ]),
    tell("Now you. Find the names. The first word also gets a big letter."),
  ],
  "mats cups and plates: where does the comma go?": [
    see(
      ["[mats] ... [cups] and [plates]"],
      "Another way: put a finger between every two things. Where is there no 'and'?",
      [
        card("between mats and cups", true, "Yes. No 'and' there, so a comma comes there."),
        card("between cups and plates", false, "There 'and' already stands between them."),
      ],
    ),
    tell("Now you. Put your finger between every two things. No 'and'? Then a comma comes there."),
  ],
  "One drum, three ___.": [
    see(
      ["one cat", "two cat[s]"],
      "Another way: start with a word you know. Do the same with drum.",
      [
        card("drum", false, "That is still one. Cat changed at the end."),
        card("drums", true, "Yes. Cats, drums: both get an s."),
      ],
    ),
    tell("Now you. One cat, two cats. Do the same with your word."),
  ],
  "One lunch, two ___.": [
    see(["one box", "two box[es]"], "Another way: start with box. Do the same with lunch.", [
      card("lunchs", false, "Boxes got es, not only s."),
      card("lunches", true, "Yes. Box-es, lunch-es: one more beat each time."),
    ]),
    tell("Now you. Say your word for one and for two. Is there one more beat?"),
  ],
  "Your feet are on a hot-water bottle in bed. How does the heat get to them?": [
    tell(
      "Another way: think of a ball. There are three ways to get it to a friend.",
      "You stand close and hand it over: conduction",
      "Somebody walks across with it: convection",
      "You throw it across: radiation",
    ),
    tryOut("Your feet touch the bottle. Which one is most like that?", [
      card("somebody walks across", false, "No air or water has to carry the heat to your feet."),
      card("you hand it over", true, "Yes. They touch, so the heat goes straight over."),
      card("you throw it", false, "That is for when there is a space between them."),
    ]),
    tell("Heat is not a ball. It is energy. Only the way it gets there is like the ball."),
    tell("Now you. Is the heat handed over, carried across, or thrown across?"),
  ],
  "Why is it hot in South Africa in February, but cool in August?": [
    tell(
      "Another way: lay paper flat. Shine a torch straight down on it. Then tilt the torch.",
      "Straight down: a small, bright circle",
      "Tilted: a long, weak patch",
    ),
    tryOut("In February our half leans towards the Sun. Which patch is like our light then?", [
      card(
        "the small, bright circle",
        true,
        "Yes. The same light on less ground, so it heats more.",
      ),
      card("the long, weak patch", false, "That is how the light falls on us in August."),
    ]),
    tell("Now you. Is the light there like the small circle, or like the long patch?"),
  ],
  "You hold an ice cube. Which way does the heat go?": [
    tryOut(
      "Another way: a pipe joins the bottoms of a full jar and a nearly empty jar. Where does water go?",
      [
        card("into the full jar", false, "Water does not climb up into a fuller jar by itself."),
        card(
          "into the nearly empty jar",
          true,
          "Yes, until both stand equally high. Then it stops.",
        ),
      ],
    ),
    tell(
      "Heat is not water. But it also goes by itself: from the hotter one to the colder one.",
      "the full jar → your warm hand",
      "the nearly empty jar → the ice cube",
    ),
    tell("Now you. Which one is hotter? That is your full jar. When will it stop?"),
  ],
  "Does a pencil pull on you?": [
    tryOut(
      "Another way: stand on a bathroom scale on Mars. It shows less than here. What pulls you down?",
      [
        card("Mars itself", true, "Yes. Mars has mass, so it pulls."),
        card("nothing", false, "Then the scale would show 0."),
      ],
    ),
    tell(
      "So Mars pulls you less than the Earth does. Look at the mass.",
      "Mars: less mass, a weaker pull",
      "The Earth: more mass, a stronger pull",
      "A pencil: very little mass, a pull you cannot feel",
    ),
    tell("Now you. What is pulling? Does it have a lot of mass, or a little?"),
  ],
  "Why does it get dark every evening, while the Sun keeps shining?": [
    tryOut("Another way: face a bright window. Turn round slowly. When is your face in the dark?", [
      card("when my back is to it", true, "Yes. The window still shines. You turned away."),
      card("when the window goes dark", false, "The window stays bright all the time."),
    ]),
    tell("You are the Earth, and the window is the Sun. Once round is one day and night."),
    tell("Now you. Is that place facing the window, or has it turned away?"),
  ],
  "A toy train needs its whole track. What if you take one piece out?": [
    tryOut(
      "Another way: think of a bicycle chain. It runs all the way round. One link breaks. And now?",
      [
        card("The wheel turns slower.", false, "Nothing takes your push to the wheel any more."),
        card(
          "You pedal, but the wheel gets no push.",
          true,
          "Yes. One break, and all of it stops.",
        ),
      ],
    ),
    tell(
      "A circuit must also go all the way round. But its wires do not move.",
      "your legs → the battery or the power station",
      "the chain → the path",
      "the wheel → the bulb",
    ),
    tell("Now you. Does the path go all the way round, like the chain, or does it end somewhere?"),
  ],
  "Does a jersey make you warm?": [
    tryOut("Another way: wrap one ice cube in a jersey. Leave one on a plate. Which melts first?", [
      card("the one in the jersey", false, "A jersey has no heat of its own to give."),
      card(
        "the one on the plate",
        true,
        "Yes. The jersey lets the heat of the room in only slowly.",
      ),
    ]),
    tell(
      "It is the same jersey. Around you it slows heat going out. Around the ice it slows heat going in.",
    ),
    tell("Now you. Where is the heat? Must it get through, or must it stay there?"),
  ],
};
