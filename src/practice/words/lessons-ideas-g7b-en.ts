/**
 * DRAFT English lessons for more Natural Sciences ideas of Grade 7 (ideas.ts), not yet read by a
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

export const G7_LATER_IDEAS_EN: WordLesson[] = [
  idea(
    "idea-adapted",
    "A penguin swims in icy water. Why does it not freeze?",
    tell(
      "Look at its body, and ask what each part is good for.",
      "Tight, oily feathers: keep cold water out",
      "A layer of fat: keeps warmth in",
    ),
    tryOut("You move one penguin to a hot, dry place. What happens to its body?", [
      card(
        "It stays a body for cold water.",
        true,
        "One animal cannot change its body because it needs to. Penguins are adapted to cold water.",
      ),
      card(
        "It soon loses its fat and feathers.",
        false,
        "Needing a new body does not give you one. A whole kind changes only over very many births.",
      ),
    ]),
    tell("Now you. Look at the body first. In which place would it be useful?"),
  ),
  idea(
    "idea-biosphere",
    "A dry bone lies in the veld. Does it count as part of the biosphere?",
    tell(
      "Soil, water and air belong too. For a dead object, ask two things.",
      "Is it alive?",
      "If not: did it come from something that lived?",
    ),
    tryOut("The bone is not alive. Does it still belong?", [
      card(
        "Yes, it came from an animal.",
        true,
        "It was made by a living body. We call it dead organic matter, and it belongs.",
      ),
      card(
        "No, only living things belong.",
        false,
        "Then the food of worms and mushrooms would be left out. They live on what has died.",
      ),
      card(
        "Yes, every object belongs.",
        false,
        "A glass bottle lies there too. It never was part of a living body.",
      ),
    ]),
    tell("Now you. Is it alive, did it come from a living thing, or does anything live in it?"),
  ),
  idea(
    "idea-microbe",
    "You mix yeast, warm water and sugar. Soon it bubbles. Why?",
    tell(
      "Yeast looks like dry brown powder. Under a microscope you see tiny round bodies.",
      "They feed on the sugar.",
      "They give off a gas: the bubbles.",
      "They make more of themselves.",
    ),
    tryOut("Is yeast alive?", [
      card(
        "Yes, it feeds and makes more of itself.",
        true,
        "That is what living things do. Being tiny does not matter.",
      ),
      card(
        "No, it is too small.",
        false,
        "Size does not decide. Look at what it does with the sugar.",
      ),
      card(
        "No, it is not an animal or a plant.",
        false,
        "True, it is neither. But those are not the only groups of living things.",
      ),
    ]),
    tell("Now you. Does it feed and make more of itself? Do you need a microscope to see it?"),
  ),
  idea(
    "idea-biodiversity",
    "Two gardens: 500 roses, or 40 things that are all different. Which is richer in life?",
    tell(
      "Do not count how many there are. Count how many different kinds.",
      "Garden A: 500 roses, all one kind",
      "Garden B: herbs, bees, frogs, a pond, moss",
    ),
    tryOut("Which garden has the richest variety of life?", [
      card("Garden B", true, "Fewer things, but many kinds. Variety is what counts."),
      card("Garden A", false, "It has the most plants, but they are all the same kind."),
    ]),
    tell(
      "The pond counts too. Without it, where would the frogs live?",
      "Lose a place to live: lose the kinds that need it",
    ),
    tell("Now you. What lives there that you cannot even see? And what needs that place?"),
  ),
  idea(
    "idea-invertebrate-group",
    "A slug has no shell. What kind of animal is it?",
    tell(
      "Neither of these has a backbone. Feel the outside, then look for legs.",
      "Grasshopper: hard outside, legs with joints",
      "Slug: soft body, no legs with joints",
    ),
    tryOut("A snail has a shell and the slug has none. Are they in one group?", [
      card(
        "Yes, both bodies are soft.",
        true,
        "Both are molluscs. Many molluscs have a shell, but not all of them.",
      ),
      card(
        "No, the shell decides.",
        false,
        "Look inside the shell: the same soft body without jointed legs.",
      ),
    ]),
    tell(
      "The grasshopper is in the other group, the arthropods.",
      "Hard outside + jointed legs: arthropod",
      "Insects, like the grasshopper, have six legs.",
    ),
    tell("Now you. Is the body soft, or is it hard outside with jointed legs?"),
  ),
  idea(
    "idea-seed-place",
    "A cypress tree and a tomato plant both make seeds. Where do the seeds grow?",
    tell(
      "Watch each plant for a year.",
      "Cypress: small woody cones, never a flower",
      "Tomato: yellow flowers, and then tomatoes",
    ),
    tryOut("Where do the seeds of the tomato start?", [
      card(
        "In the yellow flower",
        true,
        "A part inside the flower becomes the tomato. The seeds grow in there.",
      ),
      card(
        "In a cone",
        false,
        "You will not find a cone on a tomato plant. Cones are for plants like the cypress.",
      ),
    ]),
    tell(
      "The two groups have names.",
      "Seeds in cones: gymnosperms",
      "Seeds from flowers: angiosperms, also if the flower is tiny",
    ),
    tell("Now you. Does this plant ever have flowers or fruit? Or does it have cones?"),
  ),
  idea(
    "idea-seed-leaves",
    "Barley or tomato: which one has a seed with one seed leaf?",
    tell(
      "You need not open the seed. Three clues go together.",
      "Barley: long, thin leaves, with lines side by side",
      "Barley: a bunch of thin roots, all the same",
      "Barley: one seed leaf, a monocotyledon",
    ),
    tryOut("A tomato leaf is broad, with lines like a net. How many seed leaves?", [
      card(
        "Two",
        true,
        "A net of lines and one main root go with two seed leaves. It is a dicotyledon.",
      ),
      card("One", false, "One seed leaf goes with lines that run side by side, as in barley."),
    ]),
    tell("Now you. Look at the lines or the roots. A thin leaf alone is not enough."),
  ),
  idea(
    "idea-acid-base",
    "Tomato, toothpaste, petroleum jelly: three groups. How do you sort them?",
    tell(
      "Foods and cleaners can both belong to these groups. Look for a clue.",
      "Foods with a sour taste: acids",
      "Many things that clean: bases",
      "No sign of either: often neutral",
    ),
    tryOut("Tomato juice with sugar tastes sweet. Which group is it in?", [
      card("Still the acids", true, "The sugar hides the sour taste. The acid is still in there."),
      card("Now the bases", false, "Sugar does not turn an acid into a base."),
      card("Now neutral", false, "Sugar itself is neutral, but it does not take the acid away."),
    ]),
    tell("Now you. Is it a sour food, a cleaner, or neither? Never taste anything to find out."),
  ),
  idea(
    "idea-alkali",
    "Two bases go into water. Only one is also an alkali. Which one?",
    tell(
      "Many cleaners are bases. A strong one can burn your skin, so people wear gloves.",
      "Bases feel slippery. Never touch one to find out.",
    ),
    tell(
      "Now stir two other bases into water.",
      "Washing soda: disappears in the water",
      "Crushed eggshell: lies at the bottom",
    ),
    tryOut("An alkali is a base that dissolves. Which one is it?", [
      card("The washing soda", true, "It is a base, and it dissolves. Both must be true."),
      card("The crushed eggshell", false, "It is a base, but it does not dissolve."),
      card("Both", false, "Both are bases. But only one of them dissolves."),
    ]),
    tell("Now you. Is it a base? Then ask: does it dissolve, and could it harm my skin?"),
  ),
  idea(
    "idea-system",
    "A steam train is a system. What makes it one?",
    tell(
      "Look for parts, and for what they do together.",
      "Fire, boiler, pipes, wheels",
      "Take one part away and the train stands still.",
    ),
    tryOut("The fire is not lit yet. Where is the energy?", [
      card(
        "Waiting in the coal",
        true,
        "It is stored there as potential energy. The fire lets it out, and then the wheels move.",
      ),
      card(
        "There is none yet.",
        false,
        "Fire does not make energy from nothing. It lets out what was stored.",
      ),
      card("In the wheels", false, "The wheels stand still. Moving energy comes only later."),
    ]),
    tell(
      "What makes it work gives the system its kind.",
      "Heat?  A current in wires?  Moving parts?  A living body?",
    ),
    tell("Now you. Which parts work together? Where does the energy wait, and where does it go?"),
  ),
  idea(
    "idea-useful-output",
    "A washing machine moves, hums and gets warm. Which of these do you want?",
    tell(
      "Electrical energy goes in. More than one kind comes out.",
      "Moving drum",
      "Humming noise",
      "Warm motor",
    ),
    tryOut("Why did someone buy this machine? Tap what it is for.", [
      card("The moving drum", true, "Moving the washing is its work. So that output is useful."),
      card("The humming", false, "It hums, but nobody buys it for the noise."),
      card("The warm motor", false, "The motor gets warm, but that does not wash anything."),
    ]),
    tell("Now you. What is this thing for? That is its useful output."),
  ),
  idea(
    "idea-shore",
    "On a harbour wall, limpets live in one strip only. Why there?",
    tell(
      "Twice a day the sea rises up the wall and sinks again.",
      "Top of the wall: always dry",
      "Middle strip: under water, then dry",
      "Bottom: always under water",
    ),
    tryOut("What does the rising sea give the limpets?", [
      card(
        "Water, and food on the wet wall",
        true,
        "When the sea sinks, limpets clamp tightly to the wall so that they do not dry out.",
      ),
      card("Nothing", false, "They feed on tiny algae that need the water."),
      card("A dry place to rest", false, "That comes when the sea sinks, not when it rises."),
    ]),
    tell(
      "So the living things, the wall and the moving sea belong together.",
      "No rising sea: the life in the strip would change.",
    ),
    tell("Now you. Which strip is it? What does the moving water do for the life there?"),
  ),
];
