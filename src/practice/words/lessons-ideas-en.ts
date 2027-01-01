/**
 * DRAFT English lessons for the ideas of ideas.ts, not yet read by a teacher. Each takes one thing
 * children often mix up, in an example of its own, and lets the child decide with a reason.
 */
import { card, inOrder, mixed, tell, tryOut, type WordLesson } from "./lesson";
import type { IdeaKind } from "./ideas";
import { G4_IDEAS_EN } from "./lessons-ideas-g4-en";
import { G5_IDEAS_EN } from "./lessons-ideas-g5-en";
import { G5_LATER_IDEAS_EN } from "./lessons-ideas-g5b-en";
import { G7_LATER_IDEAS_EN } from "./lessons-ideas-g7b-en";
import { MORE_IDEAS_EN } from "./lessons-ideas-more-en";
import { NST_IDEAS_EN } from "./lessons-ideas-nst-en";

const idea = (kind: IdeaKind, prompt: string, ...steps: WordLesson["steps"]): WordLesson => ({
  kind,
  band: "4-7",
  prompt,
  steps,
});

export const IDEA_LESSONS_EN: WordLesson[] = mixed([
  idea(
    "idea-classify",
    "Is a bat a bird or a mammal?",
    tell(
      "A bat flies, like a dove. Look at the body before you decide.",
      "A bat: fur, and it feeds its babies milk",
      "A dove: feathers and a beak, and it lays eggs",
    ),
    tryOut("Which clue tells you the bat's group?", [
      card(
        "Fur, and milk for its babies",
        true,
        "All mammals feed their babies milk. So a bat is a mammal.",
      ),
      card("It flies.", false, "Bees fly too. What an animal can do does not decide its group."),
      card("It sleeps in a cave.", false, "Very different animals can share one home."),
    ]),
    tell(
      "Scientists group living things by the features they share.",
      "Ask: what is its body like?",
      "Not: where does it live, or how does it move?",
    ),
    tell("Now you. Look for the features in the question. Who else shares them?"),
  ),
  idea(
    "idea-pollen",
    "How does a pea flower end up with peas inside a pod?",
    inOrder("Tap the steps in the order they happen.", [
      card("Pollen lands on the stigma.", true, "Yes, first the pollen must arrive."),
      card(
        "A male sex cell joins the egg cell.",
        true,
        "The pollen brought the male cell. Now the two cells become one.",
        "The male cell comes with the pollen. Has any pollen arrived yet?",
      ),
      card(
        "A pea starts to grow.",
        true,
        "A pea is a seed. It can only start once the two cells have joined.",
        "A pea is a seed. What must join before a seed can start?",
      ),
    ]),
    tell(
      "Two steps, two names. Do not mix them up.",
      "Pollen of the same species arrives: [pollination]",
      "Two cells join: [fertilisation]",
    ),
    tryOut("A bee has brought pollen. Is that enough for a seed?", [
      card(
        "No, the two cells must still join.",
        true,
        "Pollen is the start. The joining comes later.",
      ),
      card("Yes, the bee makes the seed.", false, "The bee only carries pollen. It makes no seed."),
      card(
        "No, the bee must come back.",
        false,
        "The bee's work is done. The rest is in the flower.",
      ),
    ]),
    tell("Now you. Is it about pollen arriving, or about two cells joining?"),
  ),
  idea(
    "idea-pollinator",
    "What could carry the pollen of a pumpkin flower?",
    tell(
      "A flower gives clues about what carries its pollen.",
      "Bright, with scent or nectar: animals come",
      "Small and dull, with lots of light pollen: moving air",
    ),
    tryOut("A pumpkin flower is big and yellow, with sweet nectar. What happens?", [
      card(
        "Bees come to feed and get pollen on them.",
        true,
        "They come for food. The pollen rubs off on the next flower they visit.",
      ),
      card(
        "Bees come because they want to help.",
        false,
        "Bees only look for food. Carrying pollen happens by accident.",
      ),
      card("The nectar blows away.", false, "Nectar is food for visitors. It is not pollen."),
    ]),
    tell("Now you. How does the pollen travel here? Look for clues in the question."),
  ),
  idea(
    "idea-species",
    "Are a pug and a sheepdog the same species?",
    tell(
      "They look very different. Is that enough to make two species?",
      "A pug: small, with a flat nose",
      "A sheepdog: big, with a long nose",
    ),
    tryOut("What shows that they are one species?", [
      card(
        "Together they have puppies that can have puppies.",
        true,
        "All kinds of dogs can have puppies together, and those puppies grow up to have puppies too.",
      ),
      card("Both have four legs.", false, "So do cats and cows. One shared feature is not enough."),
      card(
        "Both live with people.",
        false,
        "So do cats and chickens. Where they live does not decide.",
      ),
    ]),
    tell(
      "One species can have many looks. We call that variation.",
      "Other colour, size or shape: can be one species",
      "Together have young that can have young: one species",
    ),
    tell("Now you. One species, or two? Think of the pug and the sheepdog."),
  ),
  idea(
    "idea-metal",
    "Sulfur is a yellow solid. Is it a metal?",
    tell(
      "Put the clues together. One clue, like colour, can trick you.",
      "Metals: shiny, bend, conduct; left of the Periodic Table",
      "Non-metals: often dull and brittle, or gases; right side",
      "Semi-metals, in between: some clues of each",
    ),
    tryOut("Which clue about sulfur helps you most?", [
      card(
        "It crumbles when you hit it.",
        true,
        "A metal would bend or go flat. Sulfur is brittle, so it is not a metal.",
      ),
      card("It is yellow.", false, "Gold is yellow too, and gold is a metal."),
      card("It is a solid.", false, "Most metals are solid, but so are carbon and sulfur."),
    ]),
    tell("Now you. Which clues does the question give? What do they say together?"),
  ),
  idea(
    "idea-separate",
    "How would you get the tea leaves out of tea?",
    tell(
      "First ask: how are the two things different?",
      "Tea leaves: solid bits, too big for tiny holes",
      "Tea: a liquid, so it runs through",
    ),
    tryOut("Which way uses that difference?", [
      card(
        "Pour it through a strainer.",
        true,
        "The holes let the tea through and stop the leaves.",
      ),
      card("Hold a magnet over it.", false, "A magnet pulls iron and steel. There is none in tea."),
      card(
        "Boil it until it is dry.",
        false,
        "The leaves stay behind, but then the tea is gone too.",
      ),
    ]),
    tell(
      "Every way of separating uses one difference.",
      "Looks different: pick it out by hand",
      "Dry pieces of different sizes: a sieve",
      "Solid bits in a liquid: a filter",
    ),
    tell(
      "Other differences need other ways.",
      "Iron or steel in it: a magnet",
      "A solid dissolved in water: evaporate or distil",
      "Colours in ink: chromatography",
    ),
    tell("Now you. How are the things in the mixture different? Which way uses that?"),
  ),
  idea(
    "idea-litmus",
    "Red litmus turns blue in soapy water. What does that tell you?",
    tell(
      "Look for a change. A change tells you what the liquid is.",
      "Acid: blue turns red",
      "Base: red turns blue",
      "Neutral: both papers stay as they are",
    ),
    tryOut("The red paper turned blue. What is soapy water?", [
      card("a base", true, "Only a base turns the red paper blue. The blue paper then checks it."),
      card("an acid", false, "An acid changes the other paper: from blue to red."),
      card("I cannot tell yet", false, "You can. The paper changed, and only one group does that."),
    ]),
    tell("We always use both colours. If one paper stays the same, two groups are still possible."),
    tell("Now you. Which paper is it, and did it change? What can it still be?"),
  ),
  idea(
    "idea-renewable",
    "Can we use up all the wind? And all the coal?",
    tell(
      "Ask one thing: when we use it, does nature soon make more?",
      "Wind: it blows again tomorrow",
      "Coal: it took millions of years to form",
    ),
    tryOut("A power station burns a truck full of coal. What then?", [
      card(
        "That coal is gone for good.",
        true,
        "New coal takes millions of years. So coal is non-renewable: it can run out.",
      ),
      card(
        "New coal is there next year.",
        false,
        "That is far too soon. Think of millions of years.",
      ),
      card(
        "The ash turns into coal again.",
        false,
        "Ash is what is left. It does not become coal again.",
      ),
    ]),
    tell("Now you. Does nature soon make more of it, or not?"),
  ),
  idea(
    "idea-fossil",
    "How did sunlight get into a piece of coal?",
    inOrder("Tap the story of coal in order.", [
      card("A plant takes in sunlight.", true, "Yes. The energy starts here, long ago."),
      card(
        "The plant dies and is buried.",
        true,
        "The energy is still stored in what is left of the plant.",
        "First the plant must live and store energy.",
      ),
      card(
        "Mud and soil press on it for millions of years.",
        true,
        "More layers press harder. Slowly the remains change.",
        "What is there to press on? Something must be buried first.",
      ),
      card(
        "People dig it up and burn it.",
        true,
        "The stored energy comes out as heat and light.",
        "It is not coal yet. What must still happen under the ground?",
      ),
    ]),
    tryOut("Which buried plants become coal?", [
      card("those under many heavy layers", true, "It must be buried deep, under many layers."),
      card(
        "only the very big ones",
        false,
        "Size is not the reason. Coal formed from many small leaves too.",
      ),
    ]),
    tell("Now you. Which part of the story of coal does the question ask about?"),
  ),
  idea(
    "idea-energy-kind",
    "A swing is held up high, and then let go. What happens to its energy?",
    tell(
      "Ask: is the energy waiting, or is something moving?",
      "Waiting, stored: potential energy",
      "Moving: kinetic energy",
    ),
    tryOut("Which one has kinetic energy now?", [
      card("the swing rushing down", true, "It is moving, so it has kinetic energy."),
      card(
        "the swing held up high",
        false,
        "It is not moving. Its energy is stored and waiting: potential.",
      ),
      card("a full battery in a drawer", false, "Nothing moves. Its energy is stored and waiting."),
    ]),
    tell("Now you. Is something moving, or is energy stored and waiting?"),
  ),
  idea(
    "idea-energy-change",
    "You clap your hands and then stop. Where did the energy go?",
    tell(
      "Energy does not come from nothing, and it does not vanish. So follow it.",
      "food → moving hands → ?",
    ),
    tryOut("Your hands have stopped. Where is their energy now?", [
      card(
        "in the sound and in warm hands",
        true,
        "It was passed on and changed form. None of it was lost.",
      ),
      card("nowhere: it was used up", false, "It is not gone. Listen, and feel your hands."),
      card(
        "still in my moving hands",
        false,
        "They stopped moving. So the energy went somewhere else.",
      ),
    ]),
    tell("Now you. What gives the energy? What gets it, and in which form?"),
  ),
  idea(
    "idea-heat-direction",
    "You hold an ice cube. Which way does the heat go?",
    tell(
      "Two things touch. Find the hotter one first.",
      "your hand: warm",
      "the ice cube: very cold",
    ),
    tryOut("Why does your hand feel cold?", [
      card("Heat goes out of my hand.", true, "Your hand is hotter, so it gives heat to the ice."),
      card(
        "Cold comes into my hand.",
        false,
        "It feels like that. But cold is not a thing that moves: only heat moves.",
      ),
      card(
        "The ice gives me heat.",
        false,
        "The ice is the colder one. It takes heat in, and melts.",
      ),
    ]),
    tell("Heat goes on moving until both are equally warm. Then neither gives more than it gets."),
    tell("Now you. Which one is hotter? Heat leaves that one, until both are equal."),
  ),
  idea(
    "idea-heat-way",
    "Your feet are on a hot-water bottle in bed. How does the heat get to them?",
    tell(
      "Heat travels in three ways. Ask what is between the hot thing and the other.",
      "Through a solid, or where things touch: [conduction]",
      "Warm liquid or gas moves along: [convection]",
      "Nothing is needed between them: [radiation]",
    ),
    tryOut("Your feet touch the bottle. Which way is it?", [
      card("conduction", true, "They touch, so the heat passes straight from one to the other."),
      card(
        "convection",
        false,
        "Then warm air or water would have to carry the heat to your feet.",
      ),
      card("radiation", false, "That way needs no touching. Here your feet do touch the bottle."),
    ]),
    tell(
      "Now you. Do things touch? Does moving air or water carry the heat there? Or is nothing needed?",
    ),
  ),
  idea(
    "idea-insulate",
    "Does a jersey make you warm?",
    tell("Put a jersey on a stone. The stone stays cold. So what does a jersey do?"),
    tryOut("What does the jersey do for you?", [
      card(
        "It slows down the heat that leaves me.",
        true,
        "The heat is your own. Wool lets it out slowly: wool is an insulator.",
      ),
      card("It makes heat for me.", false, "Then the stone would get warm too."),
      card("It lets heat through quickly.", false, "Then you would soon be cold. Metals do that."),
    ]),
    tell(
      "An insulator works both ways: hot stays hot, and cold stays cold.",
      "Quick (good conductors): most metals",
      "Slow (insulators): wool, wood, foam and still air",
    ),
    tell("Now you. Must the heat get through quickly here, or slowly?"),
  ),
  idea(
    "idea-dark-shiny",
    "Two cars stand in the sun. Which seat gets hot first: black or white?",
    tell(
      "The same sunshine falls on both seats. What do they do with it?",
      "Dark and dull: takes heat in (absorbs)",
      "Light colour or shiny: sends heat back (reflects)",
    ),
    tryOut("Which seat would you rather not sit on in shorts?", [
      card("the black one", true, "It takes in more heat, so it gets hot faster."),
      card("the white one", false, "It sends a lot of the heat back, so it stays cooler."),
      card(
        "no difference",
        false,
        "The colour does matter: one takes in more heat than the other.",
      ),
    ]),
    tell("Now you. Is it dark and dull, or light and shiny? What happens to the heat?"),
  ),
  idea(
    "idea-wasted",
    "A hairdryer dries your hair and hums. Is all of its energy useful?",
    tell(
      "First ask: what do we want from it?",
      "We want: warm air that moves",
      "We did not ask for: the humming",
    ),
    tryOut("Where does the energy for the humming come from?", [
      card(
        "It is part of what went in.",
        true,
        "So less is left for drying. The part we do not want is called wasted.",
      ),
      card(
        "The hairdryer makes extra energy.",
        false,
        "No machine makes energy. It can only change it.",
      ),
      card("Humming needs no energy.", false, "All sound is energy. It must come from somewhere."),
    ]),
    tell(
      "Everything that goes in comes out again, in parts.",
      "energy in = useful part + wasted part",
    ),
    tell("Now you. What is the machine for? All the other energy that comes out is wasted."),
  ),
  idea(
    "idea-seasons",
    "Why is it hot in South Africa in January, but cold in France?",
    tell(
      "The Earth's axis is tilted, so one half of the Earth leans towards the Sun.",
      "January: our half leans towards the Sun",
      "July: our half leans away from the Sun",
    ),
    tryOut("Why does it get hot on the half that leans towards the Sun?", [
      card(
        "The light falls more directly.",
        true,
        "Then each piece of ground gets more. The days are longer there too.",
      ),
      card(
        "That half is much closer to the Sun.",
        false,
        "France is on the same Earth, almost exactly as far from the Sun. Yet it is winter there.",
      ),
      card(
        "The Sun burns hotter then.",
        false,
        "If that were so, France would also be hot in January.",
      ),
    ]),
    tell(
      "Light that comes at a slant is spread out over more ground.",
      "Straight down: strong, less ground",
      "At a slant: weak, more ground",
    ),
    tell("Now you. Which half leans towards the Sun? How does the light fall there?"),
  ),
  idea(
    "idea-sun-food",
    "A jackal eats a hare. Where did the jackal's energy begin?",
    tell(
      "Go back one step at a time.",
      "The jackal ate a hare.",
      "The hare ate grass.",
      "The grass ... ?",
    ),
    tryOut("Where did the grass get its energy?", [
      card(
        "from sunlight",
        true,
        "Grass uses light from the Sun to make its own food. So the energy began in the Sun.",
      ),
      card(
        "from the soil",
        false,
        "Roots take in water and minerals. The energy does not come from there.",
      ),
      card("from the hare", false, "The hare eats the grass. It gives the grass no energy."),
    ]),
    tell("Now you. Go back step by step. Who made the first food, and with what?"),
  ),
  idea(
    "idea-gravity",
    "Does a pencil pull on you?",
    tell(
      "All things pull each other, with or without air. We call this pull gravity.",
      "More mass: a stronger pull",
      "Further apart: a weaker pull",
    ),
    tryOut("So why do you not feel the pencil's pull?", [
      card(
        "It has very little mass.",
        true,
        "It does pull, but so weakly that you never notice it.",
      ),
      card("A pencil does not pull at all.", false, "It does. Everything that has mass pulls."),
      card(
        "The air stops the pull.",
        false,
        "Air does not stop it. The pull even works through empty space.",
      ),
    ]),
    tell("Now you. What pulls on what? Think of mass and of distance, not of air."),
  ),
  idea(
    "idea-tides",
    "At noon the sea reaches the harbour steps. When will they be dry?",
    tell(
      "The Moon pulls on the sea. The Earth turns, so the water rises and falls.",
      "high → low → high → low",
      "a little more than 6 hours each time",
    ),
    tryOut("The water is high at noon. When is it low?", [
      card(
        "early that evening",
        true,
        "About six hours later. After that the water comes up again.",
      ),
      card(
        "the next day at noon",
        false,
        "Too long. In one day it rises and falls more than once.",
      ),
      card(
        "only when the wind turns",
        false,
        "Wind makes waves. The rise and fall follow the Moon.",
      ),
    ]),
    tell(
      "At New Moon and Full Moon, the Sun and the Moon pull in one line: spring tides.",
      "High water extra high, low water extra low",
      "In every season of the year",
    ),
    tell("Now you. What pulls the water? Is it an ordinary day, or New or Full Moon?"),
  ),
  ...NST_IDEAS_EN,
  ...G5_IDEAS_EN,
  ...G5_LATER_IDEAS_EN,
  ...G4_IDEAS_EN,
  ...G7_LATER_IDEAS_EN,
  ...MORE_IDEAS_EN,
]);
