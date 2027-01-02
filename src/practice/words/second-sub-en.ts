/**
 * DRAFT second ways of explaining more ideas of Natural Sciences, English, 1 January 2027 (see
 * lessons-second-en.ts). Each one has something to do or to imagine, where the first way explains.
 * A teacher must confirm each one.
 */
import { card, inOrder, tell, tryOut, type WordStep } from "./lesson";

export const SECOND_SUB_EN: Record<string, WordStep[]> = {
  "You stir salt into soup. You cannot see it any more. Is it gone?": [
    tell(
      "Another way: play that you can shrink. You dive into the glass or the bowl.",
      "Count the sorts of things that swim past you.",
    ),
    tryOut("You dive into fizzy orange drink. What swims past you?", [
      card("water, sugar, colour and gas", true, "Yes. Different sorts together: mixed."),
      card("only one sort of thing", false, "Look round again. What makes it sweet? What fizzes?"),
    ]),
    tryOut("Now you dive into a jar with nothing but pure water. And now?", [
      card("one sort, everywhere", true, "Yes. There is nothing mixed in here."),
      card("lots of sorts", false, "Everything round you is water. What else is there?"),
    ]),
    tell("Now dive into your question. How many sorts swim past, and can you still see each one?"),
  ],
  "A frog sleeps under a stone. Is the stone all that the frog needs?": [
    tell(
      "Another way: pack a suitcase for an animal that must move house.",
      "to eat · to drink · to hide · for its babies",
    ),
    tryOut("You move a wild duck to a dry koppie. What is it short of?", [
      card("nearly everything", true, "Yes. No pond, no water plants, no reeds to hide in."),
      card("only a soft bed", false, "And what will it eat and drink there? Look at the list."),
    ]),
    tryOut("How do you choose a better place for the duck?", [
      card("tick off the list there", true, "Yes. A place where all four are found will do."),
      card("take the prettiest place", false, "A duck cannot eat a pretty view. Use the list."),
    ]),
    tell("Now take the list to your question. What does this place give, and who would fit in?"),
  ],
  "A car stands still with a full tank. Is there any energy in it?": [
    tell(
      "Another way: think of a money box. Nothing moves, but you can still spend it.",
      "money box: full → you can buy something",
      "money box: empty → you can do nothing with it",
    ),
    tryOut("Which of these is like a full money box?", [
      card("a new gas bottle", true, "Yes. It stands still, but you can still cook with it."),
      card("a heap of ash", false, "That is an empty money box. It has already burnt."),
    ]),
    tryOut(
      "A grown-up cooks with the gas bottle every day. Then the flame goes out. What happened?",
      [
        card("It was all spent", true, "Yes. What was saved up has been used."),
        card("It went to sleep", false, "There is nothing left in it. Where did it go?"),
      ],
    ),
    tell("Now find the money box in your question. Is it full, and what can it pay for?"),
  ],
  "Blow up a balloon and let it go without tying it. What does it do?": [
    tell(
      "Another way: imagine that you float in space with a heavy bag in your arms.",
      "Nothing round you to hold on to.",
    ),
    tryOut("You throw the bag away from you, hard. What do you do?", [
      card("I drift the other way", true, "Yes. You push the bag, and the bag pushes you."),
      card("I drift after the bag", false, "Feel it: the throw pushes you back, not along."),
    ]),
    tryOut("There is no air up there. Does it still work?", [
      card(
        "Yes, the bag is enough",
        true,
        "Yes. You need something to throw. You do not need air.",
      ),
      card("No, I need some wind", false, "You did not use wind. What did you push?"),
    ]),
    tell("Now your question. What is thrown out, and which way does the rest go?"),
  ],
  "Mama wants a stock cube to dissolve quickly for the soup. What can she do?": [
    tell(
      "Another way: water is a crowd of tiny people who carry grains away.",
      "They can only take a grain that they can reach.",
    ),
    tryOut("All the grains sit in one big lump. Who cannot be reached?", [
      card("the grains in the middle", true, "Yes. They must wait until the outside is gone."),
      card("the grains outside", false, "Those are taken first. Who is behind them?"),
    ]),
    tryOut("How can you help the crowd to work quickly?", [
      card("wake them and mix them up", true, "Yes. Warmth and movement bring them to new grains."),
      card("let them stand in the cold", false, "Then they are slow and stay in one place."),
    ]),
    tell("Now look for the crowd in your question. Do they reach more grains, or move more?"),
  ],
  "Tomato, toothpaste, petroleum jelly: three groups. How do you sort them?": [
    tell(
      "Another way: walk through a house with three boxes.",
      "kitchen: things like sour milk → box 1, acids",
      "under the sink: things like soap → box 2, bases",
      "what is like neither → box 3, neutral",
    ),
    tryOut("Some people scrub pots with wood ash. Which box?", [
      card(
        "the one with soap",
        true,
        "Yes. Ash in water is a base, like soap. It can burn skin: leave it to grown-ups.",
      ),
      card("the one with sour milk", false, "Ash is not sour food. What do they use it for?"),
    ]),
    tryOut("You find a granadilla. It is sweet, but a little sharp as well. Which box?", [
      card("the one with sour milk", true, "Yes. Sweet or not, it is a sharp fruit."),
      card("the third box", false, "Think of the taste. Is there nothing sharp in it?"),
    ]),
    tell("Now walk through your question with the three boxes. Never taste a cleaner!"),
  ],
  "An umbrella and a tin of beans both keep their shape. Do they do it in the same way?": [
    tell(
      "Another way: play that you can take off the outside, like a coat.",
      "Does it still stand up? Then a frame was inside.",
      "Does nothing hold it up now? Then it was a shell.",
    ),
    tryOut("Take the cloth off a tent. What do you see?", [
      card("poles that still stand", true, "Yes. So a tent is a frame with a skin over it."),
      card("nothing at all", false, "Who held the cloth up? Look under it."),
    ]),
    tryOut("Take away the outside of a ping-pong ball. What is left?", [
      card("only air", true, "Yes. The outside did all the work: a shell."),
      card("little poles", false, "Open one and look. There is nothing in it."),
    ]),
    tell("Now take off the outside in your question. What is left standing?"),
  ],
  "A snail shell, a coin and an acorn lie on a shelf. None of them moves. Are they the same?": [
    tell(
      "Another way: play a film of each thing. First backwards, and then forwards.",
      "backwards → was it ever alive, or part of a living thing?",
      "forwards → can it still grow or hatch?",
    ),
    tryOut("Play the film of a woollen sock backwards. What do you see?", [
      card("a sheep in a field", true, "Yes. So it was once part of something alive."),
      card("a sock in a mine", false, "Nobody digs up wool. Where does it come from?"),
    ]),
    tryOut("Play the film of a sunflower pip forwards, with rain. What do you see?", [
      card("a green shoot", true, "Yes. It was only waiting. It is still alive."),
      card("still a pip, for ever", false, "Let it rain in your film. What comes out?"),
    ]),
    tell("Now play both films for your question. What do you see?"),
  ],
  "Bath salts are dissolved in water, and flower petals float in it. How do you get each one out?":
    [
      tell(
        "Another way: water flies away when it gets warm. Who can fly along?",
        "water → up into the air",
        "what was in the water → stays behind",
      ),
      tryOut("Ma's kettle has white crust inside. Where does it come from?", [
        card("It was in the water", true, "Yes. The water flew off as steam. The rest stayed."),
        card("It fell in from above", false, "The lid was on. What was in the kettle each day?"),
      ]),
      tryOut("Could you have caught that white stuff with a net beforehand?", [
        card(
          "No, it slips through",
          true,
          "Yes. Dissolved bits are smaller than the holes in a net.",
        ),
        card("Yes, with a clean net", false, "You could not even see it. How big are the holes?"),
      ]),
      tell("Now your question. Who flies away, who stays, and who slips through the holes?"),
    ],
  "You lie in bed and do nothing all night. In the morning you are hungry. Why?": [
    tell(
      "Another way: feel it on yourself. Sit very still and put a hand on your chest.",
      "Count what still moves.",
    ),
    tryOut("You sit as still as a stone. What do you feel?", [
      card("something beats in there", true, "Yes. That work never stops, and it costs fuel."),
      card("nothing at all", false, "Wait a little longer and breathe out slowly. And now?"),
    ]),
    tryOut("Your body is like a taxi that never switches off. What must go in again and again?", [
      card("a plate of something", true, "Yes. That is the fuel of a body."),
      card("a good wash", false, "That is pleasant, but a clean taxi without fuel stands still."),
    ]),
    tell("Now your question. What is working here, and where does the fuel come from?"),
  ],
  "Termites build a mound, and Dad builds a rabbit hutch. What is different about the two?": [
    tell(
      "Another way: be a builder's inspector. You have a form with three lines.",
      "Builder: animal / nature / person",
      "Made like: a hard cover / poles and sticks",
      "For whom, and is it big enough?",
    ),
    tryOut("You stand in front of a pigsty with a tin roof. What goes on line 1?", [
      card("a person", true, "Yes. No pig can saw and hammer. Made by a person."),
      card("an animal", false, "Who held the hammer? The pig only lives there."),
    ]),
    tryOut("Could a cow sleep in that pigsty? What goes on line 3?", [
      card("No, far too small", true, "Yes. Each animal needs a size that fits."),
      card("Yes, it has a roof", false, "Try to push the cow in. What gets stuck?"),
    ]),
    tell("Now fill in the form for your question, one line at a time."),
  ],
  "A cypress tree and a tomato plant both make seeds. Where do the seeds grow?": [
    tell(
      "Another way: be a seed and look round. What is your house like?",
      "woody scales that open when they are dry → a cone",
      "soft fruit or a pod, where a flower used to be → a flower",
    ),
    tryOut("You are a pip in a guava. How did your house begin?", [
      card("as a flower", true, "Yes. The flower fell off, and the fruit grew round you."),
      card("as a cone", false, "A guava is soft and sweet. Where are the woody scales?"),
    ]),
    inOrder("Put the life of the guava pip's house in order.", [
      card("a white flower opens", true, "Yes. It begins here."),
      card("a bee comes to visit", true, "Yes. Now a seed can begin.", "What must open first?"),
      card("the fruit gets big", true, "Yes. With you in it.", "Who must visit first?"),
    ]),
    tell("Now be the seed in your question. Do you live in a cone, or did a flower open first?"),
  ],
  "Snails and a water plant live in a closed jar in the light. How do they help each other?": [
    tell(
      "Another way: draw a shop where animals and plants swap bags.",
      "Each one brings the bag that the other one wants.",
    ),
    tryOut("You breathe out on a cold window. Who wants what is in your breath?", [
      card("the plants outside", true, "Yes. They make food from it, in the light."),
      card("the cat next to me", false, "The cat brings the same bag as you. Who swaps?"),
    ]),
    tryOut("A leaf made food all day in the sun. Who wants the bag it puts down?", [
      card("everybody who breathes", true, "Yes. You, the cat and the snail."),
      card("nobody", false, "You need that bag each minute of the day. Breathe in!"),
    ]),
    tell("Now stand in the shop. Who brings a bag in your question, and who takes one away?"),
  ],
  "A kitten meows loudly and a lion growls softly. Which one is higher, and which one is louder?": [
    tell(
      "Another way: try it with a ruler on the edge of a table.",
      "Hold one end down and flick the other end.",
    ),
    tryOut("First flick it gently, and then with more force. What do you hear?", [
      card("the same hum, stronger", true, "Yes. More effort gives a bigger movement: louder."),
      card("a bird's peep", false, "You changed only the force. Try it once more."),
    ]),
    tryOut("Now pull the ruler in, so that a short piece sticks out. What do you hear?", [
      card("a thinner, higher hum", true, "Yes. A short piece moves to and fro faster."),
      card("a deeper hum", false, "That is a long piece. Try long and short."),
    ]),
    tell("Now your question. Did somebody use more force, or make the piece shorter or tighter?"),
  ],
  "Two cars stand in the sun. Which seat gets hot first: black or white?": [
    tell(
      "Another way: sunshine is a ball that somebody throws at a wall.",
      "dark and dull → a wall of wet clay: the ball sticks",
      "light or shiny → a hard wall: the ball jumps back",
    ),
    tryOut("The ball sticks in the wall. What does that mean for the heat?", [
      card("It goes into the thing", true, "Yes. So the thing itself gets warm."),
      card("It goes back to the Sun", false, "Then it would have jumped back. Did it?"),
    ]),
    tryOut("A silver kettle stands in the sun. Where does the ball go?", [
      card(
        "off the kettle, away",
        true,
        "Yes. The heat goes back, and the kettle takes in little.",
      ),
      card("deep into the kettle", false, "Silver is a hard wall. What does a ball do there?"),
    ]),
    tell("Now throw the ball in your question. Does it stick, or does it jump back?"),
  ],
  "A slug has no shell. What kind of animal is it?": [
    tell(
      "Another way: be a guard at a door. You let animals in with two questions.",
      "1  Do your legs bend at a joint, like a knee?",
      "2  Is there armour round your body?",
      "two times yes → arthropods",
      "soft body, no jointed legs, often a shell → molluscs",
      "worms → yet another door",
    ),
    tryOut("A cricket hops up. What does it say to your two questions?", [
      card("yes and yes", true, "Yes. Its knees bend, and it crunches: armour."),
      card("no and no", false, "Look at those back legs. How does it hop?"),
    ]),
    tryOut("A cuttlefish floats along. What do you feel?", [
      card("soft, and no knees", true, "Yes. Its arms bend everywhere, not at a joint."),
      card("armour and knees", false, "Press gently. Does it crunch?"),
    ]),
    tell("Now stand at the door. Which two answers does the animal in your question give?"),
  ],
};
