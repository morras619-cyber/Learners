/**
 * DRAFT English lessons for the Natural Sciences and Technology ideas of Grade 5, Terms 2 to 4 (ideas.ts),
 * not yet read by a teacher. The example is never the one in the child's question, and the
 * lesson leaves the last step, from the example to the question, to the child.
 */
import { card, tell, tryOut, type WordLesson } from "./lesson";
import type { IdeaKind } from "./ideas";

const idea = (kind: IdeaKind, prompt: string, ...steps: WordLesson["steps"]): WordLesson => ({
  kind,
  band: "4-7",
  prompt,
  steps,
});

export const G5_LATER_IDEAS_EN: WordLesson[] = [
  idea(
    "idea-metal-or-not",
    "A hammer falls on a metal bowl and on a glass bowl. What happens to each?",
    tryOut("What happens to the metal bowl?", [
      card(
        "It gets a dent, but stays in one piece.",
        true,
        "Metal gives way and takes a new shape.",
      ),
      card(
        "It breaks into sharp bits.",
        false,
        "That is what the glass does. Metal gives way instead.",
      ),
    ]),
    tell(
      "Now look at them. Metal that is clean catches the light, like a mirror.",
      "New coin: catches the light",
      "Old brick: does not",
    ),
    tell("One more test is heat. A metal pan stands on a hot stove every day and keeps its shape."),
    tell(
      "Now you. Think of the thing itself. How does it look, and what happens when you hit or heat it?",
    ),
  ),
  idea(
    "idea-trace-back",
    "Cheese is made from milk. Where did it begin?",
    tell(
      "Go back one step at a time. Ask each time: and where did that come from?",
      "cheese ← milk ← cow",
    ),
    tryOut("Go back from a packet of hot chips. Where did it begin?", [
      card("as a plant", true, "Chips are cut from potatoes, and a potato grows on a plant."),
      card("in a shop", false, "The shop only sells it. Who made it, and from what?"),
      card("in a factory", false, "The factory made it from something. What was that?"),
    ]),
    tell(
      "Some things grow. Other things were never alive: people have to look for them in the ground.",
    ),
    tell("Now you. Go back step by step. Did it grow, or was it never alive?"),
  ),
  idea(
    "idea-new-material",
    "You mix flour, milk and eggs and bake a pancake. Can you get the flour back?",
    tell(
      "Describe it before and after. Use the same kind of words each time.",
      "Before: loose white powder, runny milk and egg",
      "After: one flat, soft piece that you can roll up",
    ),
    tryOut("What does that tell you?", [
      card(
        "The pancake is a new material.",
        true,
        "It looks and feels different from everything that went in.",
      ),
      card(
        "The flour is just hiding in it.",
        false,
        "Try to shake the flour out. You cannot, because it has changed.",
      ),
      card("Nothing changed.", false, "Could you roll up a cup of flour and milk?"),
    ]),
    tell("Now you. How did it feel before? How does it feel after? Is that the same?"),
  ),
  idea(
    "idea-stored-energy",
    "A car stands still with a full tank. Is there any energy in it?",
    tryOut("The car drives all day. What happens to the petrol?", [
      card(
        "It gets less and less.",
        true,
        "The energy to drive came out of the petrol. It was there all along.",
      ),
      card("It stays the same.", false, "Then nobody would ever have to fill up again."),
    ]),
    tell(
      "So energy can wait quietly. You cannot see it until something uses it.",
      "Paraffin in a tin: waiting",
      "Paraffin in a burning lamp: in use",
    ),
    tell("Two questions help you. Can it burn? Is it food for a person or an animal?"),
    tell("Now you. Is energy waiting in it? Who or what could use that energy, and for what?"),
  ),
  idea(
    "idea-fire-needs",
    "An adult closes the lid and all the air holes of a braai. The fire goes out. Why?",
    tell(
      "A fire needs three things at the same time.",
      "1. something that can burn",
      "2. enough heat to start it",
      "3. oxygen from the air",
    ),
    tryOut("Which one did the lid take away?", [
      card("the oxygen", true, "No fresh oxygen can get in, so the fire slowly goes out."),
      card(
        "the charcoal",
        false,
        "The charcoal is still there, under the lid. It stays hot for a long time.",
      ),
    ]),
    tell(
      "Adults can stop a fire by taking one of the three away. To stay safe, keep them apart.",
      "First of all: get away and call an adult.",
      "Never throw water on burning oil.",
    ),
    tell("Now you. Which of the three is there? Which one is missing, or can be taken away?"),
  ),
  idea(
    "idea-circuit-loop",
    "A toy train needs its whole track. What if you take one piece out?",
    tryOut("What happens to the train?", [
      card("It cannot go on.", true, "It needs a path that goes all the way round, with no gap."),
      card(
        "It jumps over the gap.",
        false,
        "Try it with a toy train. It stops or falls off the track.",
      ),
    ]),
    tell(
      "Electricity also needs a path. On the way it brings energy to where we use it.",
      "Track with no gap: the train goes",
      "Track with a gap: the train stands still",
    ),
    tell(
      "Now you. Follow the path with your finger. Does it go all the way round, or is there a gap?",
    ),
  ),
  idea(
    "idea-power-source",
    "A bicycle lamp shines only while you pedal. Why does it go out when you stop?",
    tell("The lamp does not make light out of nothing. Your legs give it the energy."),
    tryOut("You stop pedalling. What is gone?", [
      card("what gave it energy", true, "No pedalling, no energy, so no light."),
      card("the lamp", false, "The lamp is still there, and it is not broken."),
    ]),
    tell(
      "There is more than one way to turn a wheel.",
      "a mill in the wind",
      "a wheel in a stream",
      "steam from a hot boiler",
    ),
    tell("Now you. What goes in, so that electricity can come out? Is there only one way?"),
  ),
  idea(
    "idea-spring-store",
    "You wind up a toy mouse and put it down. Why does it run without a battery?",
    tell("Winding is hard work. The energy of your hand goes into the spring inside the mouse."),
    tryOut("You wind it only a little. What will the mouse do?", [
      card(
        "It runs a short way.",
        true,
        "You put in a little energy, so only a little can come out.",
      ),
      card("It runs very far.", false, "Where would all that energy come from?"),
      card(
        "It runs for ever.",
        false,
        "The spring unwinds. After that no more energy can come out of it, so the mouse stops.",
      ),
    ]),
    tell(
      "Two moments belong together.",
      "First: your hand puts energy in",
      "Then: it is free, and the energy comes out",
    ),
    tell("Now you. Who puts the energy in, and how much? What moves when it comes out?"),
  ),
  idea(
    "idea-crust",
    "You and an adult stand in the shallow water of a dam. What is under the water?",
    tryOut("What do your feet touch?", [
      card(
        "mud, sand or stones",
        true,
        "The water lies on top of the ground. The ground does not stop there.",
      ),
      card("nothing, only more water", false, "Then the water would have nothing to lie on."),
    ]),
    tell(
      "Think of the peel of an orange. It goes all the way round, with no holes.",
      "bumps and hollows, but one peel",
      "loose bits and hard stone: both are peel",
    ),
    tell("Now you. Is this part of the Earth's own peel, or something lying on it or around it?"),
  ),
  idea(
    "idea-soil-layers",
    "You cut a slice of layer cake. How do you tell someone which layer is which?",
    tell("Start at the top and go down, one layer at a time."),
    tell(
      "The names of the layers of soil help you too.",
      "top: you know where that is",
      "sub: under, as in [sub]marine",
    ),
    tryOut("You dig a hole. Where do you find most dead leaves and worms?", [
      card(
        "near the grass",
        true,
        "Leaves fall on the surface, and worms feed there. Deeper down it gets harder.",
      ),
      card("as deep as you can go", false, "Very deep down it is hard, with little to eat."),
      card("the same everywhere", false, "Leaves fall from above. So where do they land?"),
    ]),
    tell(
      "Now you. Draw the slice. What is on top, what comes next, and what is right at the bottom?",
    ),
  ),
  idea(
    "idea-soil-slow",
    "A stone in a river is smooth and round. How did its sharp corners go?",
    tryOut("What took the corners off?", [
      card(
        "Water and other stones, bit by bit.",
        true,
        "Each time a tiny piece broke off. That went on for very many years.",
      ),
      card(
        "One big flood in one night.",
        false,
        "One night is too short to make a hard stone round.",
      ),
      card("It grew like that.", false, "A stone is not alive, so it does not grow."),
    ]),
    tell(
      "Where did all those tiny pieces go? They did not disappear.",
      "big and hard → small pieces → even smaller grains",
    ),
    tell("Waiting for a stone to get round takes longer than a person lives."),
    tell("Now you. What was it before? How long did it take? So what if it washes away?"),
  ),
  idea(
    "idea-sediment",
    "You shake sand, soil and water in a jar and leave it overnight. What do you see?",
    tryOut("What happens when the water stands still?", [
      card(
        "The sand and soil sink down.",
        true,
        "Moving water can carry them. When it slows down, it drops them.",
      ),
      card(
        "They keep floating for ever.",
        false,
        "Look again in the morning. The water is much clearer.",
      ),
    ]),
    tell(
      "Next week you add red sand, and later white sand.",
      "Each time it lies on top of what was there before.",
    ),
    tell(
      "Imagine a big lake, with sand as high as a house on the bottom. What does all that weight do?",
    ),
    tell("Now you. What carried it, where did it settle, and what did the weight and the time do?"),
  ),
  idea(
    "idea-fossil-type",
    "A cat walks over wet cement and loses a claw in it. What does it leave behind?",
    tell(
      "Two things stay behind in the cement.",
      "the claw: it was once a piece of the cat",
      "the paw marks: the cat only made them",
    ),
    tryOut("A bird's feather falls into the wet cement. What is it?", [
      card("a piece of the bird itself", true, "It grew on the bird's body."),
      card(
        "only a sign that it was there",
        false,
        "A sign is something it made or did. Where did the feather grow?",
      ),
    ]),
    tell(
      "Hard things last longest. Soft things rot or are eaten.",
      "a [trace] is another word for a sign",
    ),
    tell("Now you. Was it a piece of the living thing itself, or something it made or laid?"),
  ),
  idea(
    "idea-fossil-tells",
    "A fossil tooth is wide and flat. What did the animal eat?",
    tell(
      "Nobody was there to see it. So look for an animal you can see today with teeth like that.",
      "A cow: wide, flat teeth for chewing grass",
    ),
    tryOut("What can you say about the fossil animal?", [
      card(
        "It probably ate plants.",
        true,
        "Its teeth are like a cow's. We say probably, because nobody saw it eat.",
      ),
      card(
        "It was a cow.",
        false,
        "One thing looks the same. That does not make it the same animal.",
      ),
      card("We can say nothing.", false, "The shape of the tooth is a clue. What is it good for?"),
    ]),
    tell("The place is also a clue: an animal's bones in the rock mean that it was there."),
    tell(
      "Now you. What do you see? Does anything alive today look like it? What may you say, and what not?",
    ),
  ),
  idea(
    "idea-electric-safe",
    "Your hands are wet, and you want to put in a plug. What do you do first?",
    tryOut("What do you do first?", [
      card(
        "Dry my hands very well.",
        true,
        "Water helps electricity to get to your body, and that can kill you.",
      ),
      card("Do it quickly.", false, "Electricity is much faster than you are."),
      card("Hold the plug with one finger.", false, "One wet finger is enough to get a shock."),
    ]),
    tell(
      "Your body can also be a path for electricity. So look out for three things.",
      "water",
      "metal you can see inside a wire",
      "high power lines and the poles they hang on",
    ),
    tell(
      "You cannot see electricity. Near high wires it can jump to you before you even touch them.",
    ),
    tell("Now you. Is one of the three here? What could happen to you? Which grown-up can help?"),
  ),
];
