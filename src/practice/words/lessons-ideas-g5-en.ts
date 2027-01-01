/**
 * DRAFT English lessons for the Grade 5 Term 1 Natural Sciences ideas of ideas.ts, not yet read by a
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

export const G5_IDEAS_EN: WordLesson[] = [
  idea(
    "idea-need-each-other",
    "A squirrel buries acorns and forgets a few. Who is helped: the squirrel or the oak tree?",
    tryOut("What happens to a forgotten acorn?", [
      card(
        "It can grow into a new oak tree.",
        true,
        "The squirrel planted it without knowing. The tree gave it food, and it helped the tree.",
      ),
      card("It turns into a squirrel.", false, "An acorn is a seed. What does a seed grow into?"),
      card(
        "It can never grow.",
        false,
        "It lies in the ground with soil and water. That is what a seed needs.",
      ),
    ]),
    tell(
      "Look at it from both sides.",
      "What the tree gives: acorns to eat, a place to sleep",
      "What the squirrel gives: seeds in new places",
    ),
    tell("Take one side away, and the other side feels it too."),
    tell("Now you. What does each one give, and what does each one get?"),
  ),
  idea(
    "idea-bones-inside",
    "A snail has a hard shell. Does that mean it has bones?",
    tell(
      "Do not go by how hard it feels on the outside. Ask what is inside.",
      "A row of small bones down the back: [vertebrate]",
      "No bones at all: [invertebrate]",
    ),
    tryOut("Feel down the middle of your own back. What are you?", [
      card(
        "a vertebrate",
        true,
        "Those bumps are your backbone. Every vertebrate has one, big or small.",
      ),
      card("an invertebrate", false, "You felt bumps. What are those bumps made of?"),
    ]),
    tell(
      "A snail is soft all the way through under its shell. There is no backbone.",
      "Snail: a hard outside, but no bones inside",
      "Slug: a soft outside, and no bones inside either",
    ),
    tell("Now you. Is there a backbone inside this animal? The outside does not count."),
  ),
  idea(
    "idea-bones-move",
    "Hold your leg straight and try to climb a step. Why is that so hard?",
    tell(
      "A bone is stiff. It cannot bend, and it cannot move by itself.",
      "Joint: the place where two bones meet and can turn",
      "Muscle: joined to the bones, and pulls on them",
    ),
    tryOut("What happens in your leg when you climb a step?", [
      card(
        "Muscles pull, and the leg bends at the knee.",
        true,
        "The bones stay straight. Only the place between them bends.",
      ),
      card("The long leg bone bends.", false, "A bone that bends like that would break."),
      card(
        "The bones push themselves up.",
        false,
        "A bone cannot pull or push by itself. What is joined to it?",
      ),
    ]),
    tell("Now you. What pulls here, and at which place does it bend?"),
  ),
  idea(
    "idea-frame-shell",
    "An umbrella and a tin of beans both keep their shape. Do they do it in the same way?",
    tell(
      "Look for the part that holds up the shape.",
      "Umbrella: thin, strong ribs under the cloth",
      "Tin: no ribs; the hard outside does all the work",
    ),
    tryOut("Which one is a frame?", [
      card(
        "the umbrella",
        true,
        "Strong parts are joined together, and the soft cloth goes over them.",
      ),
      card(
        "the tin",
        false,
        "There is nothing inside that holds it up. Its hard outside is a shell.",
      ),
    ]),
    tell(
      "Many animal skeletons are built in one of these two ways.",
      "Strong parts inside, soft parts around them: a frame",
      "Hard outside, soft parts in it: a shell",
    ),
    tell("Now you. Where is the hard part: inside, or all round the outside?"),
  ),
  idea(
    "idea-who-eats-what",
    "An owl never eats a leaf. Does it still need plants?",
    tell(
      "Three names tell you what an animal eats.",
      "Only plants: [herbivore]",
      "Only other animals: then it is the third name",
      "Both kinds of food: [omnivore]",
    ),
    tryOut("The owl eats a rat, and the rat ate maize. What if there were no maize?", [
      card(
        "The rat goes hungry, and later the owl too.",
        true,
        "So the owl also needs the plant, although it never tastes it.",
      ),
      card(
        "Nothing changes for the owl.",
        false,
        "What does the owl eat? And what does that animal eat?",
      ),
      card("The owl will eat grass.", false, "An owl cannot live on plants. What does it eat?"),
    ]),
    tell("Now you. What does this animal eat, and what did its food eat before that?"),
  ),
  idea(
    "idea-food-chain",
    "How do you read this? acorn → squirrel → eagle",
    tell(
      "Read each arrow as: is eaten by.",
      "acorn → squirrel: the acorn is eaten by the squirrel",
    ),
    tryOut("What does squirrel → eagle tell you?", [
      card(
        "The eagle eats the squirrel.",
        true,
        "The arrow points to the one that eats. The energy in the food goes that way too.",
      ),
      card(
        "The squirrel eats the eagle.",
        false,
        "That is the wrong way round. Put in the words: is eaten by.",
      ),
      card(
        "They are the same size.",
        false,
        "A food chain says nothing about size. It is only about food.",
      ),
    ]),
    tell(
      "Go back to the beginning and ask: who made the first food?",
      "An oak tree makes its own food with light from the Sun.",
      "An animal cannot do that, so it never comes first.",
    ),
    tell("Now you. Put in the words: is eaten by. Which way does the food go?"),
  ),
  idea(
    "idea-grow-change",
    "A puppy gets bigger. A pumpkin flower turns into a pumpkin. Is that the same thing?",
    tell(
      "Two words belong together here.",
      "Grow: get bigger or taller",
      "Develop: change, get new parts or learn new things",
    ),
    tryOut("The puppy gets its big teeth and learns to run. What is that?", [
      card(
        "It is developing.",
        true,
        "It has something new, and it can do something it could not do before.",
      ),
      card(
        "It is only getting bigger.",
        false,
        "New teeth and running are more than being bigger.",
      ),
      card("It is staying the same.", false, "Look again. What can it do now that it could not?"),
    ]),
    tell("A baobab that is hundreds of years old still makes new leaves and flowers."),
    tell("Now you. What gets bigger here? What is new or different?"),
  ),
];
