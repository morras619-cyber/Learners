/**
 * DRAFT English lessons for more science ideas of Grades 5 to 7 (ideas.ts), not yet read by a
 * teacher. The example is never the one in the child's question, and the lesson leaves the last
 * step, from the example to the question, to the child.
 */
import { card, tell, tryOut, type WordLesson } from "./lesson";
import type { IdeaKind } from "./ideas";

const idea = (kind: IdeaKind, prompt: string, ...steps: WordLesson["steps"]): WordLesson => ({
  kind,
  band: "4-7",
  prompt,
  steps,
});

export const MORE_IDEAS_EN: WordLesson[] = [
  idea(
    "idea-diet",
    "A friend says 'I am on a diet.' A doctor asks 'What is your diet?' Is it the same?",
    tell(
      "One word, two uses. In science we use it the way the doctor does.",
      "Friend: I eat less for a while.",
      "Doctor: tell me what you eat, day after day.",
    ),
    tryOut(
      "A cat gets pellets every day, and now and then catches a lizard. Does it have a diet?",
      [
        card("Yes", true, "Pellets and lizards: that is what it eats, day after day."),
        card("No, it is not trying to get thin.", false, "That is the friend's use of the word."),
      ],
    ),
    tell("Now you. Which use of the word is this: the friend's or the doctor's?"),
  ),
  idea(
    "idea-moon-spin",
    "A horse walks once around a round track. Does its body also turn?",
    tell(
      "Watch its nose while it walks.",
      "At the start: it points north",
      "Halfway: it points south",
      "Back at the start: north again",
    ),
    tryOut("While it walked one round, what did its body do?", [
      card("It made one full turn.", true, "North, south, north again: that is a full turn."),
      card(
        "It did not turn at all.",
        false,
        "Then its nose would point north all the time. Halfway, it would walk backwards.",
      ),
    ]),
    tell(
      "The Moon goes round us as the horse goes round the track. One trip takes about four weeks.",
    ),
    tell("Now you. What does the horse's body do in one round? Is the Moon different?"),
  ),
  idea(
    "idea-moon-orbit",
    "Phobos is a small moon of Mars. Which one goes around the other?",
    tell(
      "Ask which one is much heavier. Its gravity holds the other one.",
      "Mars: a planet, very heavy",
      "Phobos: a rock as big as a city",
    ),
    tryOut("Which one goes around the other?", [
      card("Phobos goes around Mars.", true, "The heavy planet holds the small moon in its path."),
      card("Mars goes around Phobos.", false, "Phobos is far too light to hold a whole planet."),
    ]),
    tell("Our Moon's trip takes about as long as from one full Moon to the next: four weeks."),
    tell("Now you. Which one is heavier? And four weeks: how many days is that?"),
  ),
  idea(
    "idea-moon-sun",
    "You run circles around your mother while she walks to the shop. Where do you end up?",
    tell(
      "Two movements can happen together.",
      "You: around and around your mother",
      "Your mother: to the shop",
    ),
    tryOut("She reaches the shop. Where are you?", [
      card("At the shop too", true, "You circled her all the way, so you made her trip as well."),
      card(
        "Still at home",
        false,
        "Then you would have stopped circling her. You stayed with her all the way.",
      ),
    ]),
    tell("Now you. Who circles whom? And who is taken along on the longer trip?"),
  ),
  idea(
    "idea-ecosystem",
    "A wet, rotten log in the forest is a small ecosystem. Who needs what there?",
    tell(
      "Make two lists: what lives there, and what does not live.",
      "Living: moss, beetles, mushrooms",
      "Not living: water, air, light, soil",
    ),
    tryOut("The log dries out. Who is affected?", [
      card(
        "The moss, the beetles and the birds",
        true,
        "Each one needs another, so one change reaches all of them.",
      ),
      card("Only the moss", false, "The beetles hide in damp wood, and birds eat the beetles."),
      card(
        "Nobody: water is not alive.",
        false,
        "Right, it is not alive. But could the moss and beetles do without it?",
      ),
    ]),
    tell("Now you. What lives there, what does not, and who needs what?"),
  ),
  idea(
    "idea-less-power",
    "A family takes shorter showers. What changes far away, at the power station?",
    tell(
      "Follow it back, step by step.",
      "less hot water → the geyser is on for less time",
      "→ it takes less electricity",
      "→ the station has to make less",
    ),
    tryOut("Most of our electricity comes from stations that burn fuel. What happens there?", [
      card("They burn a little less.", true, "Less electricity to make, so less fuel to burn."),
      card(
        "Nothing, it is too far away.",
        false,
        "The wires join them. What we use must be made there.",
      ),
    ]),
    tell("Look at home too. The meter counts every bit that we use."),
    tell("Now you. Is more used, or less? What does that do at the station, and to what we pay?"),
  ),
  idea(
    "idea-rock-kind",
    "Mudstone and concrete are both hard and grey. Which one is a sedimentary rock?",
    tell(
      "Ask how each one was made.",
      "Mudstone: layers of mud in an old lake, pressed very long",
      "Concrete: mixed by people and poured",
    ),
    tryOut("Which one is a sedimentary rock?", [
      card(
        "mudstone",
        true,
        "Layers, pressed and stuck together by nature, over a very long time.",
      ),
      card("concrete", false, "It is hard as a rock, but people made it in a day or two."),
    ]),
    tell("Now you. Did nature press it from layers? Often the name says what it was made of."),
  ),
  idea(
    "idea-any-stage",
    "Ten ducklings hatch. Will all ten of them grow old?",
    tell(
      "Look at what happens to three of them.",
      "One is caught by a crow in its first week.",
      "One dies of an illness soon after it is full-grown.",
      "One lives for twelve years.",
    ),
    tryOut("Which sentence fits these ducks?", [
      card("Not every life reaches the last stage.", true, "Illness, danger or hunger can end it."),
      card("Each one lives until it is old.", false, "Look at the first two again."),
    ]),
    tell("Now you. Does something have to grow old before its life can end?"),
  ),
  idea(
    "idea-element",
    "Gold and water are both pure. Which one can be broken down into something simpler?",
    tell(
      "Scientists tried it with both.",
      "water → hydrogen and oxygen",
      "gold → gold, whatever they do",
    ),
    tryOut("Only the simplest substances have a place on the Periodic Table. Which one is there?", [
      card("gold", true, "Nothing simpler comes out of it, so it has its own place."),
      card("water", false, "Two simpler substances come out of it. Those two have a place."),
    ]),
    tell("Now you. Can it be broken down into something simpler? Or is it several things mixed?"),
  ),
  idea(
    "idea-boiling",
    "A puddle dries up in the sun. Did the water boil?",
    tell(
      "Both times water becomes a gas. Look at how it happens.",
      "Puddle: slowly, only from the top",
      "Pot on the stove: fast, with bubbles all through it",
    ),
    tryOut("Which one is boiling?", [
      card(
        "the pot",
        true,
        "It is so hot that gas forms everywhere in the water, even at the bottom.",
      ),
      card("the puddle", false, "It never got that hot. It evaporated slowly, from the top."),
    ]),
    tell("Each liquid has its own temperature for this. Melted gold needs far more than water."),
    tell("Now you. What does it change from, and into? And is it hot enough for that liquid?"),
  ),
  idea(
    "idea-same-tilt",
    "You walk around a table with an umbrella that leans north. Which way does it lean later?",
    tell(
      "Keep it leaning north all the way round.",
      "On this side of the table: north",
      "At the back of the table: north",
    ),
    tryOut("You moved. What happened to the umbrella's lean?", [
      card("Nothing. Only its place changed.", true, "It still leans as much, and the same way."),
      card(
        "It always leans towards the table.",
        false,
        "Then you would have to swing it round as you walk. You did not.",
      ),
    ]),
    tell("Now you. The Earth moves around the Sun. Does its tilt change, or only its place?"),
  ),
  idea(
    "idea-flower-job",
    "Hail knocks all the blossoms off a peach tree. What will be missing in summer?",
    tell(
      "Follow one blossom through the year.",
      "blossom → peach → pip",
      "A pip can grow into a new tree.",
    ),
    tryOut("What will be missing?", [
      card("peaches with pips", true, "They grow out of the blossoms. No blossoms, no pips."),
      card(
        "green leaves",
        false,
        "Leaves do not grow out of the blossoms. New ones can still come.",
      ),
    ]),
    tell("Now you. What grows out of a flower, and what is that for?"),
  ),
  idea(
    "idea-inherited",
    "A mother has curly hair and speaks four languages. Which can her baby get from her at birth?",
    tell("Some things are passed on in the body. Others must be learned, by each person again."),
    tryOut("Which one can be passed on in the body?", [
      card("curly hair", true, "The baby's body has instructions for that, from both parents."),
      card("four languages", false, "A baby learns to speak by listening. Nobody is born with it."),
      card("a scar on her knee", false, "It came from a fall. It is not in the instructions."),
    ]),
    tell(
      "Now you. Did it come in the body, from the parents? Was it learned? Or was it an injury?",
    ),
  ),
  idea(
    "idea-mixture",
    "You stir salt into soup. You cannot see it any more. Is it gone?",
    tell(
      "Ask what each part still does.",
      "the soup: still hot, orange and wet",
      "the salt: you cannot see it, but ...",
    ),
    tryOut("How do you find out if the salt is still there?", [
      card("Taste the soup.", true, "It is salty. The salt kept its taste, in very small bits."),
      card(
        "Look for the grains.",
        false,
        "They are too small to see now. That does not mean gone.",
      ),
    ]),
    tell(
      "Each one keeps what belongs to it. That is how we can get them apart again.",
      "size, what dissolves, what a magnet pulls",
    ),
    tell("Now you. Is there more than one substance? What does each one still do?"),
  ),
  idea(
    "idea-all-directions",
    "Four children sit in a circle around a fire. Who feels the heat?",
    tell(
      "Draw lines from the fire to every side.",
      "to the front, to the back, to both sides, and up",
    ),
    tryOut("Who feels the heat?", [
      card("all four", true, "The fire does not choose a side."),
      card(
        "only the one the wind blows at",
        false,
        "Smoke goes with the wind. Warmth goes out to each child.",
      ),
    ]),
    tell("A child far away feels little: most of the heat goes past, to other places."),
    tell("Now you. Think of the Sun in the place of the fire, and the planets in the circle."),
  ),
  idea(
    "idea-backbone",
    "An eel is long and smooth, like an earthworm. Do they belong in the same group?",
    tell(
      "The outside does not tell you. Ask what is inside the back.",
      "Eel: a backbone inside, from head to tail",
      "Earthworm: soft all the way through",
    ),
    tryOut("Which one is a vertebrate?", [
      card("the eel", true, "It has a backbone. That is what the word asks for."),
      card("the earthworm", false, "There is not one bone in it, so it has no backbone."),
      card("both, for they look alike", false, "Looks can fool you. Ask about the bones inside."),
    ]),
    tell("Now you. What it looks like does not count. Is there a backbone inside?"),
  ),
  idea(
    "idea-day-length",
    "A shop opens at 08:00 and shuts at 17:00. How can a day be like a shop?",
    tell(
      "Sunrise opens the day and sunset shuts it. So count the hours in between.",
      "shop: 08:00 → 17:00, 9 hours open",
    ),
    tryOut("Now the shop opens later and shuts earlier. What happens to its open hours?", [
      card("It is open for fewer hours.", true, "Yes. You lose a bit at both ends."),
      card("Nothing changes.", false, "Try it: from 09:00 to 16:00. Count again."),
    ]),
    tell(
      "Now think of your own evenings. Remember a cold month, and then a hot one.",
      "When do you switch on the lights at home?",
      "Is it light when you wake up?",
    ),
    tell("Now you. When does the Sun open the day, and when does it shut it?"),
  ),
];
