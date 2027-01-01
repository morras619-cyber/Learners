/**
 * DRAFT English lessons for the Natural Sciences and Technology ideas of Grade 4 (ideas.ts), not yet
 * read by a teacher. The example is never the one in the child's question, and the lesson leaves
 * the last step, from the example to the question, to the child.
 */
import { card, tell, tryOut, type WordLesson } from "./lesson";
import type { IdeaKind } from "./ideas";

const idea = (kind: IdeaKind, prompt: string, ...steps: WordLesson["steps"]): WordLesson => ({
  kind,
  band: "4-7",
  prompt,
  steps,
});

export const G4_IDEAS_EN: WordLesson[] = [
  idea(
    "idea-alive",
    "A wind-up toy walks by itself. So is it alive?",
    tell(
      "Moving is not enough. Ask more questions.",
      "Does it eat or make food?",
      "Does it grow?",
      "Can it make young ones of its own kind?",
    ),
    tryOut("Ask these questions about a mushroom. What do you find?", [
      card(
        "It feeds, grows and makes new mushrooms.",
        true,
        "So a mushroom is a living thing, even though it stays in one place.",
      ),
      card(
        "It does not walk, so it is not alive.",
        false,
        "Walking is only one way of moving. Ask the other questions too.",
      ),
    ]),
    tell("Now you. Ask all the questions, not just one. Is every answer yes?"),
  ),
  idea(
    "idea-once-alive",
    "A snail shell, a coin and an acorn lie on a shelf. None of them moves. Are they the same?",
    tell(
      "Ask two questions about each one.",
      "Was it ever part of a living thing?",
      "Could it still wake up and grow?",
    ),
    tryOut("What do you say about the empty snail shell?", [
      card(
        "It was part of a snail, but it cannot grow again.",
        true,
        "So it is from something that lived, and it is dead now.",
      ),
      card(
        "It was never part of anything living.",
        false,
        "Who made the shell and carried it around?",
      ),
    ]),
    tell(
      "The acorn is different. It rests, and it waits for water and warmth.",
      "acorn → oak tree",
    ),
    tell("Now you. Was it ever part of something alive? Could it still wake up?"),
  ),
  idea(
    "idea-plant-parts",
    "You eat a carrot, a piece of sugar cane and some spinach. Which part of the plant is each?",
    tell(
      "Ask where the part sits and what it does.",
      "takes up water from the soil",
      "holds the plant up",
      "catches the sunlight",
    ),
    tryOut("You pull a carrot out of the soil. What did it do there?", [
      card(
        "It took up water and stored food.",
        true,
        "So you eat the part that lives in the ground.",
      ),
      card("It caught the sunlight.", false, "It is dark under the ground."),
    ]),
    tell("Look inside too. An apple is soft and sweet, but what is hidden in the middle?"),
    tell("Now you. Where does this part sit, and what job does it do?"),
  ),
  idea(
    "idea-same-different",
    "A daisy and a sunflower both have flowers. So are they the same?",
    tell(
      "Compare one thing at a time. Then you see what is the same and what is not.",
      "size? shape? colour? what covers it?",
    ),
    tryOut("Compare an eagle and a sunbird by size only. What do you say?", [
      card(
        "An eagle is much bigger.",
        true,
        "Both are birds with feathers, but one is far bigger than the other.",
      ),
      card(
        "One is brown and the other shines.",
        false,
        "That is true, but it is about colour. We asked about size.",
      ),
    ]),
    tell(
      "The same kind of part can look different, and it can do a different job.",
      "a mole's legs dig, a hare's legs run",
    ),
    tell("Now you. What are you comparing? Look at that one thing in each of them."),
  ),
  idea(
    "idea-plant-needs",
    "Three tomato plants look sick, each for a different reason. How do you find out why?",
    tell(
      "A plant needs several things at once. Check them one by one.",
      "Does it stand in the light?",
      "Is the soil damp?",
      "Can it breathe, or is it shut in?",
    ),
    tryOut("One plant stands in the sun, in soil as dry as dust. What is missing?", [
      card("water", true, "It has plenty of light, but light cannot do the work of water."),
      card("more sun", false, "It has enough sun. Feel the soil again."),
    ]),
    tell(
      "One thing cannot take the place of another. More of one does not help if another is missing.",
    ),
    tell("Now you. Go through the list. What does this plant have, and what is missing?"),
  ),
  idea(
    "idea-cutting",
    "Gogo breaks a twig off her geranium and gives it to you. What use is it?",
    tell(
      "We call that twig a cutting. Put it in damp soil, and after some weeks it has its own roots.",
      "twig → roots → a whole new geranium",
    ),
    tryOut("Did you need a seed for this?", [
      card(
        "No, the twig grew on by itself.",
        true,
        "The twig made its own roots. Nobody planted a seed.",
      ),
      card(
        "Yes, one was hidden in the twig.",
        false,
        "Seeds are made in flowers and fruit, not in a twig.",
      ),
    ]),
    tell("Whichever way you choose, the new plant is the same kind as the old one."),
    tell("Now you. Which piece of the plant do you have? Could a new plant come from it?"),
  ),
  idea(
    "idea-seed-wakes",
    "Gran kept pea seeds in a jar all winter. Why did they not sprout in the jar?",
    tell(
      "A seed rests until two things come together.",
      "It can take up water.",
      "It is not too cold.",
    ),
    tryOut("You put some peas in the freezer, in a wet cloth. Will they sprout?", [
      card(
        "No, it is far too cold.",
        true,
        "They have water now, but the second thing is missing.",
      ),
      card("Yes, they have water.", false, "Look at the list again. Water is only one of the two."),
    ]),
    tell("A seed has food inside. Only later, above the ground, does the young plant need light."),
    tell("Now you. Check both things. Are they both there?"),
  ),
  idea(
    "idea-habitat",
    "A frog sleeps under a stone. Is the stone all that the frog needs?",
    tell(
      "Follow the frog for a whole day.",
      "It eats insects near the pond.",
      "It hides from a heron in the reeds.",
      "It lays its eggs in the water.",
    ),
    tryOut("So where does the frog live?", [
      card(
        "in and around the whole pond",
        true,
        "All that it needs is there: food, water, hiding places and a place for its eggs.",
      ),
      card("only under its stone", false, "It would be hungry there. Where does it find its food?"),
    ]),
    tell("Each kind of place has its own look: how wet, how hot, how many trees."),
    tell("Now you. What is this place like? What does a plant or animal get from it?"),
  ),
  idea(
    "idea-shelter",
    "Termites build a mound, and Dad builds a rabbit hutch. What is different about the two?",
    tell("Ask first: who made it?", "An animal, or nature itself", "A person, for an animal"),
    tryOut("Who made the home of a mole, under the ground?", [
      card("the mole itself", true, "No person helped, so it belongs with the things from nature."),
      card(
        "a person with a spade",
        false,
        "Nobody digs holes for a mole. It digs with its own paws.",
      ),
    ]),
    tell(
      "Then look at how it is made. And does it fit the animal?",
      "one hard cover: a shell",
      "many thin parts joined together: a frame",
    ),
    tell("Now you. Who made it, how is it made, and which animal must fit in?"),
  ),
  idea(
    "idea-solid-liquid-gas",
    "Put a spoon, some juice and your breath into three balloons. What does each one do?",
    tell(
      "The spoon stays a spoon. The juice runs down and takes up the bottom. Your breath fills it all.",
      "solid: keeps its shape",
      "liquid: runs to the bottom",
      "gas: fills all the space",
    ),
    tryOut("Honey moves very slowly. Which one is it like?", [
      card(
        "like the juice",
        true,
        "Slow or fast, it still runs down and fits itself into the jar.",
      ),
      card("like the spoon", false, "Would a drop of honey stay a round drop on a plate?"),
      card("like your breath", false, "Then it would float out of the jar by itself."),
    ]),
    tell("If it is made of tiny bits, look at only one bit. What does that bit do?"),
    tell("Now you. Does it keep its shape, run to the bottom, or fill all the space?"),
  ),
  idea(
    "idea-heat-cool",
    "You breathe on a cold window and it gets misty. Later the mist is gone. What happened?",
    tell(
      "First ask: does it get warmer or colder?",
      "Your warm breath touches cold glass: it cools down.",
      "The mist gets warm in the sun: it heats up.",
    ),
    tryOut("Where did the mist come from?", [
      card(
        "from water in my breath",
        true,
        "You could not see it while it was a gas. Cold glass turned it into tiny drops.",
      ),
      card("through the glass from outside", false, "Water cannot pass through glass."),
    ]),
    tell(
      "It is still the same stuff, only in another form. And it can change back.",
      "heat: solid → liquid → gas",
      "cold: gas → liquid → solid",
    ),
    tell("Now you. Is it warmed or cooled? What was it before, and what is it after?"),
  ),
  idea(
    "idea-right-material",
    "Would you make a frying pan out of chocolate? Why not?",
    tell(
      "First think of the job. Then ask what the material must be like.",
      "Job of a pan: stand on a hot stove",
      "So it must not melt",
    ),
    tryOut("You need something to sit on. What must a cushion be like?", [
      card("It must be soft.", true, "We say what it is like, not what it costs or who made it."),
      card("It must be cheap.", false, "That is about the price. Think of sitting on it."),
    ]),
    tell(
      "The same material can be just right for one job and no good for another.",
      "Sponge: good for washing, bad for a boat",
    ),
    tell("Now you. What is the job? What must the material be like to do it?"),
  ),
  idea(
    "idea-folded-strong",
    "An egg box is only thin cardboard. How can it carry so many eggs?",
    tell("Look at it from the side. It is full of bumps and folds. That makes it stiff."),
    tryOut(
      "Hold a playing card by one end, coin on the other. Then bend it into a gutter. What happens?",
      [
        card(
          "The bent card holds the coin better.",
          true,
          "It is the same card. Only its shape is different.",
        ),
        card("It makes no difference.", false, "Try it with an old card. The flat one droops."),
      ],
    ),
    tell(
      "So you do not need more paper. You need another shape.",
      "long and thin, or wide and hollow",
      "count the sides: three, four or round",
    ),
    tell("Now you. Is it still flat? If not, what shape did it get?"),
  ),
  idea(
    "idea-stiff-frame",
    "Fasten four cardboard strips together at the corners with split pins. Push one corner. What happens?",
    tryOut("What do you see?", [
      card(
        "It leans over and goes skew.",
        true,
        "The corners can turn, so four strips do not hold their shape.",
      ),
      card("It stays just as it was.", false, "Try it with cardboard strips. The corners turn."),
    ]),
    tell("Now fasten only three strips together and push. Nothing turns. No corner can move."),
    tell(
      "So a frame with four sides can be helped. What must you add to get shapes with three sides?",
    ),
    tell("Now you. Count the sides of each shape in the frame. Which one cannot go skew?"),
  ),
  idea(
    "idea-body-energy",
    "You lie in bed and do nothing all night. In the morning you are hungry. Why?",
    tryOut("What did your body do all night?", [
      card(
        "It breathed and my heart kept beating.",
        true,
        "So your body was working, even while you slept.",
      ),
      card("Nothing at all.", false, "Feel your chest. Does your heart ever take a rest?"),
    ]),
    tell(
      "A body works all the time, sometimes hard and sometimes only a little.",
      "asleep: a little",
      "climbing a hill: a lot",
    ),
    tell("That work uses up your supper. Water and sleep are good for you, but they are not fuel."),
    tell("Now you. Is a body working here, even a little? What keeps it going?"),
  ),
  idea(
    "idea-energy-chain",
    "You drink a glass of milk. Where did the energy in the milk begin?",
    tell("Go back one step at a time.", "milk ← cow ← leaves ← ?"),
    tryOut("The leaves did not eat anything. So how did they get energy?", [
      card(
        "They caught light from the sky.",
        true,
        "Leaves can make their own food with light. No animal can do that.",
      ),
      card(
        "They ate the soil.",
        false,
        "Leaves have no mouth. Think of what falls on a leaf all day.",
      ),
    ]),
    tell(
      "In a chain the arrow points to the one that gets the energy.",
      "leaves → caterpillar → robin",
    ),
    tell("Now you. Go back to the very first step. Or follow the arrows: who gives, and who gets?"),
  ),
  idea(
    "idea-in-out",
    "A hairdryer hums and blows warm air. What goes in, and what do you want out?",
    tell("Draw two arrows, one going in and one coming out.", "in → hairdryer → out"),
    tryOut("What goes in, to make it work?", [
      card(
        "electricity from the plug",
        true,
        "In a power cut it does nothing. So that is what goes in.",
      ),
      card("warm air", false, "That comes out at the front. What does it need before it can blow?"),
    ]),
    tell(
      "More than one thing can come out. Ask: what did I switch it on for?",
      "warm air: yes, that is why",
      "the hum: no, nobody needs that",
    ),
    tell("Now you. What goes in, and from where? What do you get out of it?"),
  ),
  idea(
    "idea-vibrate",
    "Press a ruler onto the table and flick the end. Why does it buzz?",
    tryOut("Look at the end of the ruler while it buzzes. What do you see?", [
      card("It goes up and down very fast.", true, "That fast shaking is what makes the sound."),
      card("It does not move.", false, "Flick it again and watch from a little way off."),
    ]),
    tell("The ruler shakes what is next to it. That shakes the next bit, all the way to your ear."),
    tell(
      "It shakes everything around it, not only on one side.",
      "Ear on the table, a friend taps far away: you hear it too",
    ),
    tell("Now you. What moves here? What lies between that and the ear?"),
  ),
  idea(
    "idea-loud-high",
    "A kitten meows loudly and a lion growls softly. Which one is higher, and which one is louder?",
    tell(
      "These are two different questions.",
      "How strong? A whisper or a shout",
      "How high? A bird's peep or a cow's moo",
    ),
    tryOut("You tap two bottles just as hard, one small and one large. What is different?", [
      card(
        "The small one sounds higher.",
        true,
        "Small things shake faster. Faster shaking makes a higher sound.",
      ),
      card("The small one sounds deeper.", false, "Think of a mouse and a cow. Which one squeaks?"),
    ]),
    tell("Clap gently, then with more effort. Only one of the two questions gets a new answer."),
    tell("Now you. Did the effort change, or the thing itself: its size, length or tightness?"),
  ),
  idea(
    "idea-noise",
    "A door bangs once. Next door, someone drills from morning to night. Which one is worse?",
    tell("Ask two questions about a sound.", "Is it loud or unpleasant?", "Does it go on and on?"),
    tryOut("What do you say about the door?", [
      card(
        "It was loud, but over at once.",
        true,
        "Only one answer is yes. With the drill both are yes.",
      ),
      card("It is just as bad as the drill.", false, "How long did the bang last?"),
    ]),
    tell(
      "Deep in your ear, tiny parts feel sound. Too much noise breaks them, and they never grow back.",
    ),
    tell("Now you. Is it loud, and does it go on for long? What could it do to an ear?"),
  ),
  idea(
    "idea-globe",
    "You look out of a spacecraft at our planet. What do you see?",
    tell(
      "From up there you see what we cannot see from the ground.",
      "no edge anywhere, whichever way you fly",
      "white clouds",
      "large blue parts, and some brown and green",
    ),
    tryOut("Which of these do you see more of?", [
      card("blue", true, "That is why people call it the blue planet. What is it that looks blue?"),
      card(
        "brown and green",
        false,
        "Look at a globe and turn it round slowly. Which colour comes up most?",
      ),
    ]),
    tell(
      "Dig deep enough anywhere, even at the bottom of the sea, and you reach something hard.",
      "Around it all: a narrow blue haze. What could it be?",
    ),
    tell("Now you. Picture it from space. What do you see, and what is under it or around it?"),
  ),
  idea(
    "idea-land-sea",
    "You sail around Robben Island and come back to where you began. What does that tell you?",
    tryOut("What lies on every side of Robben Island?", [
      card("the sea", true, "That is why you could sail all the way round it."),
      card("more land", false, "Then your boat would have run onto a beach."),
    ]),
    tell(
      "Then ask how big it is. You can walk across Robben Island in an hour or so.",
      "The continent Africa: weeks by car from end to end",
    ),
    tell("Now you. Is it land or water? What lies around it? How big is it?"),
  ),
  idea(
    "idea-own-light",
    "In a dark room you see a candle and a mirror. Both look bright. What is different?",
    tryOut("You blow out the candle. What happens to the mirror?", [
      card(
        "It goes dark as well.",
        true,
        "The mirror had no light of its own. It only gave back the candle's light.",
      ),
      card("It keeps on shining.", false, "Think again. Where would its light come from?"),
    ]),
    tell(
      "In space it is the same. Some things have their own light. Others are lit up, like the mirror.",
      "own light: stars",
      "lit up: planets and moons",
    ),
    tell(
      "And some things only look small because they are far away.",
      "a big truck, far down the road: as small as a toy",
    ),
    tell("Now you. Does it make its own light? How far away is it? When can we see it?"),
  ),
  idea(
    "idea-just-right",
    "You warm your hands at a fire. Where do you stand?",
    tryOut("You stand right against the flames. What happens?", [
      card(
        "I burn.",
        true,
        "Too near is bad. Too far away is bad too, because then you stay cold.",
      ),
      card("I get nice and warm.", false, "Not for long! That close it is dangerous."),
    ]),
    tell(
      "So there is a good place in between. Where do you think our planet lies?",
      "Mercury, near the Sun: by day hotter than a kitchen oven",
      "Neptune, far away: colder than any freezer",
    ),
    tell("Warmth is not all. Without light no plant can make food, and then nobody has food."),
    tell(
      "Now you. What does this living thing get from the Sun? What if it got much more, or much less?",
    ),
  ),
  idea(
    "idea-visit-moon",
    "An astronaut steps onto the Moon. Why does she wear a suit with a tank on her back?",
    tryOut("What is in the tank?", [
      card(
        "something to breathe",
        true,
        "She cannot find that on the Moon, so she must bring it along.",
      ),
      card(
        "light, because the Moon is dark",
        false,
        "She stands in bright sunshine. Think of what her body needs.",
      ),
    ]),
    tell(
      "She can jump high, and nothing blows around. Her footprints stay there for very many years.",
    ),
    tell(
      "From home we see her standing place lit up, then dark, then lit up again.",
      "the whole Moon: full, half, thin slice, dark, full again",
      "Half is always sunlit. How much of it we see changes.",
    ),
    tell(
      "Now you. Think of her standing there. What is missing? Where does the brightness come from?",
    ),
  ),
  idea(
    "idea-rocket",
    "Blow up a balloon and let it go without tying it. What does it do?",
    tryOut("The air rushes out at one end. Where does the balloon go?", [
      card(
        "the other way",
        true,
        "It pushes the air out one way, and that pushes the balloon the other way.",
      ),
      card(
        "the same way as the air",
        false,
        "Try it and watch the opening. It is always at the tail.",
      ),
    ]),
    tell("Only the balloon and its own air did that. Nothing stood behind it to push against."),
    tell(
      "High above us there is no air. Wings and propellers need air, so they do not work there.",
    ),
    tell(
      "Now you. What gives the push? Which way does it go? Would it work where there is no air?",
    ),
  ),
];
