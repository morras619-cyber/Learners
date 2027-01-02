/**
 * DRAFT second ways of explaining Natural Sciences ideas that had only one, English, 2 January 2027
 * (see lessons-second-en.ts). Each one does something else than the first way: a test, a model, a
 * thing taken away, or the steps backwards. A teacher must confirm each one (open question 607).
 */
import { card, inOrder, tell, tryOut, type Card, type WordStep } from "./lesson";

const see = (show: string[], say: string, cards: Card[]): WordStep => ({
  ...tryOut(say, cards),
  show,
});

export const SECOND_SCIENCE_MORE_EN: Record<string, WordStep[]> = {
  "Would you make a frying pan out of chocolate? Why not?": [
    tell(
      "Another way: swap the materials of two things in your head, and see what goes wrong.",
      "a jersey made of steel",
      "a kettle made of wool",
    ),
    tryOut("You pull on the steel jersey. What goes wrong?", [
      card(
        "It is an old jersey.",
        false,
        "New or old, it is steel. What must a jersey do when you move?",
      ),
      card("It does not bend with me.", true, "Yes. Steel is a good material, but not for this."),
    ]),
    tryOut("You fill the wool kettle. What goes wrong?", [
      card("It leaks.", true, "Yes. Wool lets water through, so it cannot do a kettle's work."),
      card("It feels nice.", false, "That is true of wool. But what must a kettle do with water?"),
    ]),
    tell("So no material is simply good or bad. It has to fit the work that the thing does."),
    tell(
      "Now you. Swap the material for a silly one. What goes wrong? So what must the right one do?",
    ),
  ],
  "You stir crushed chalk into water, and it turns white. Did the chalk dissolve?": [
    tell(
      "Another way: pour it through a clean cloth, as you pour tea through a strainer.",
      "Dissolved: nothing stays behind, and the rest is clear",
      "Not dissolved: bits stay behind, or it is cloudy or floats",
    ),
    tryOut("Wet tea leaves go through the cloth. What do you find?", [
      card(
        "leaves on the cloth",
        true,
        "So the leaves did not dissolve. Only their colour went into the water.",
      ),
      card(
        "an empty cloth",
        false,
        "Look into a teapot. The leaves are still there when the tea is finished.",
      ),
    ]),
    tryOut(
      "Honey, stirred into hot water for a long time, goes through. What stays on the cloth?",
      [
        card(
          "lumps of honey",
          false,
          "The honey spread out so finely that no lump is left to catch.",
        ),
        card("nothing", true, "The honey is in the clear water under the cloth. It dissolved."),
      ],
    ),
    tell("You can stir tea leaves all day, and the cloth still catches them."),
    tell("Now you. Pour it through the cloth in your mind. What stays behind? Is the rest clear?"),
  ],
  "Cheese is made from milk. Where did it begin?": [
    tell(
      "Another way: take something away from the world. See what nobody can make any more.",
      "a world without plants",
      "a world without animals",
      "a world where nobody digs in the ground",
    ),
    tryOut("There are no plants left. What can nobody make any more?", [
      card("popcorn", true, "Yes. Popcorn is the seed of a plant, so it grew."),
      card("a diamond", false, "No plant made it. Diamonds lie deep in rock."),
    ]),
    tryOut("Now there are plants again, but nobody may dig. What is missing now?", [
      card("a feather pillow", false, "Feathers come from birds. Nobody has to dig for them."),
      card("a diamond ring", true, "Yes. Somebody has to dig in the rock for the diamond."),
    ]),
    tell(
      "Now you. Take away plants, then animals, then digging. When can this thing no longer be made?",
    ),
  ],
  "You warm your hands at a fire. Where do you stand?": [
    tell(
      "Another way: pretend that the Sun has a knob, like a radio.",
      "one way: more",
      "the other way: less",
    ),
    tryOut("You turn it far up. A bird wants to drink from a puddle. What happens?", [
      card("The bird gets more to drink.", false, "A much stronger Sun dries up the puddle."),
      card(
        "The puddle dries up, and the bird goes thirsty.",
        true,
        "Yes. More is not better. Living things need their water too.",
      ),
    ]),
    tryOut("You turn it almost off. What happens to spinach, and to the snail that eats it?", [
      card(
        "The spinach stops growing, and the snail goes hungry.",
        true,
        "Yes. First the leaves suffer, and then those that eat them.",
      ),
      card("Only the spinach feels it.", false, "The snail is cold too. And what will it eat?"),
    ]),
    tell("Now you. Turn the knob in your question, or leave it just so. Who feels it?"),
  ],
  "In a dark room you see a candle and a mirror. Both look bright. What is different?": [
    tell(
      "Another way: ask what you would find if you could travel there.",
      "a ball of glowing gas, nowhere to stand → a star",
      "ground to stand on, and dark at night → no star",
    ),
    tryOut(
      "You stand on Mars. There are red stones, and in the evening it gets dark. What does that tell you?",
      [
        card(
          "Mars is a star.",
          false,
          "A star glows all over. It never gets dark there, and there is no ground.",
        ),
        card(
          "Mars is lit by something else.",
          true,
          "Yes. When it turns away from that light, it is night.",
        ),
      ],
    ),
    tryOut("Close one eye and hold up your thumb. It hides a whole tree. Why?", [
      card(
        "My thumb is close to me.",
        true,
        "Yes. What is near looks big, and what is far looks small.",
      ),
      card("My thumb is bigger.", false, "Walk to the tree and hold your thumb against it."),
    ]),
    tell("Now you. Does it glow, or is there ground and night? And how far away is it?"),
  ],
  "A snail has a hard shell. Does that mean it has bones?": [
    tell(
      "Another way: think of an X-ray picture, as they take at a hospital.",
      "It looks right through the outside and shows the bones.",
    ),
    tryOut("They take one of a mouse. What can you see?", [
      card(
        "nothing at all",
        false,
        "A mouse is small, but there are bones in it, from its head to its tail.",
      ),
      card(
        "a long row of small bones",
        true,
        "Yes. That row runs down the back. So a mouse is a vertebrate.",
      ),
    ]),
    tryOut("Now they take one of a prawn. Its outside is hard. Are there bones in the picture?", [
      card(
        "no, none",
        true,
        "Peel a prawn: there is only soft meat inside. It is an invertebrate.",
      ),
      card(
        "yes, for it feels hard",
        false,
        "The hard part is the outside. What is inside when you peel it?",
      ),
    ]),
    tell("Now you. Think of the X-ray picture of this animal. Is there a row of bones in it?"),
  ],
  "A road sign shines brightly when a car comes at night. Is there a lamp in it?": [
    tell(
      "Another way: follow the light backwards, from your eye to the place where it began.",
      "eye ← ? ← ?",
    ),
    inOrder("You read a book by a lamp. Put the journey of the light in order.", [
      card("The lamp makes light.", true, "Yes. Here it begins."),
      card(
        "The light falls on the page.",
        true,
        "The page lies there and is lit up.",
        "Where did this light come from? Start there.",
      ),
      card(
        "The page sends it on to my eye.",
        true,
        "So you see the page, with the lamp's light.",
        "Has any light reached the page yet?",
      ),
    ]),
    tryOut("Somebody switches the lamp off. What does the page do?", [
      card(
        "It glows for a while.",
        false,
        "Try it in a dark room. A page does not keep any light.",
      ),
      card("It is dark at once.", true, "Yes. It had nothing of its own to send."),
    ]),
    tell("Now you. Go back from your eye. Is this thing the lamp, or the page?"),
  ],
  "Phobos is a small moon of Mars. Which one goes around the other?": [
    tell(
      "Another way: swing a soft sock on a string slowly around you. Gravity works like the string.",
      "you, in the middle → the heavy one",
      "the sock → the light one",
    ),
    tryOut("Who goes around whom?", [
      card("I go around the sock.", false, "Look at your feet. You stayed in the middle."),
      card(
        "The sock goes around me.",
        true,
        "Yes. You are heavy, and you hold on. The light sock has to come round.",
      ),
    ]),
    tryOut(
      "Now the time. Count the full Moons from one birthday to the next. How many are there?",
      [
        card(
          "twelve or thirteen",
          true,
          "So the Moon makes that many trips while you get one year older.",
        ),
        card("only one", false, "Look at the sky a few weeks later. It is full again."),
      ],
    ),
    tell("Now you. Who is in the middle, and who comes round? And how often in a year?"),
  ],
  "A door bangs once. Next door, someone drills from morning to night. Which one is worse?": [
    tell(
      "Another way: think of the inside of your ear as a patch of grass, and of sound as feet.",
      "a soft sound → soft feet",
      "a loud sound → heavy feet",
    ),
    tryOut("One person walks over the grass once. What happens to it?", [
      card("It dies.", false, "Look again tomorrow. One pair of feet is not enough for that."),
      card(
        "It bends, and stands up again.",
        true,
        "Yes. One sound, and then it is quiet: most days are like that.",
      ),
    ]),
    tryOut("A crowd in heavy boots walks there all day, every day. What happens?", [
      card(
        "It becomes a bare path.",
        true,
        "Yes. And worn-out parts of an ear do not grow back as grass can.",
      ),
      card("The grass gets used to it.", false, "Look at a path to a tap. Nothing grows there."),
    ]),
    tell("Now you. Is it one pair of feet, or a crowd all day long? What is left of the grass?"),
  ],
  "Hold your leg straight and try to climb a step. Why is that so hard?": [
    tell(
      "Another way: make an arm from two flat sticks, a pin and a string.",
      "sticks → bones",
      "the pin they turn on → joint",
      "string → muscle",
    ),
    tryOut("You take the string off. What does the arm do?", [
      card("It lifts itself.", false, "A stick cannot decide to move. What made it move before?"),
      card("It hangs still.", true, "Yes. The sticks are fine, but nothing pulls them."),
    ]),
    tryOut("The string is back, but there is glue on the pin. You pull. What happens?", [
      card("The arm stays straight.", true, "Yes. There is a pull, but no place that can turn."),
      card("The stick bends like rubber.", false, "A stick is hard. It breaks before it bends."),
    ]),
    tell("Now you. Which one is your question about: the sticks, the pin or the string?"),
  ],
  "A fossil tooth is wide and flat. What did the animal eat?": [
    tell(
      "Another way: play detective. You find one glove in the street.",
      "It is very small.",
      "It has five fingers.",
      "There is blue paint on it.",
    ),
    tryOut("What may you say?", [
      card("It belongs to a girl called Zinzi.", false, "Nothing on the glove tells you a name."),
      card("It probably fits a child.", true, "Yes. You compared it with hands that you know."),
      card(
        "I may say nothing, for I was not there.",
        false,
        "You were not there, but the glove itself tells you something.",
      ),
    ]),
    tryOut("No shop sells gloves like this any more. What does that tell you?", [
      card("There never was one.", false, "But you are holding it in your hand."),
      card(
        "People made them once, and then stopped.",
        true,
        "Yes. What you found shows that it was once there.",
      ),
    ]),
    tell(
      "Now you. Your fossil is the glove. What looks like it today? What do you still not know?",
    ),
  ],
  "You stir salt into the water for the pap. You cannot see it any more. Is it gone?": [
    tell(
      "Another way: fill a glass with marbles, and shake fine sugar over them.",
      "the marbles → water, seen from very, very close",
      "the sugar → what you stir into it",
    ),
    tryOut("You shake the glass a little. Where does the sugar go?", [
      card("It is used up.", false, "Pour everything out on a tray. All the sugar is still there."),
      card(
        "into the gaps, at the top and at the bottom",
        true,
        "Yes. There is room between the marbles, all the way down.",
      ),
      card("It becomes marbles.", false, "Each grain stays sugar, and each marble stays a marble."),
    ]),
    tell("In a real glass the pieces are far too small to see. So you see only clear water."),
    tell(
      "Now you. Think of the marbles. Where is the thing that dissolved, and is it still the same?",
    ),
  ],
  "A penguin swims in icy water. Why does it not freeze?": [
    tell(
      "Another way: take a part away, and see what the animal can no longer do.",
      "a mole without its broad front claws",
    ),
    tryOut("What goes wrong for this mole?", [
      card("It cannot dig.", true, "Yes. So those claws suit a life under the ground."),
      card("It cannot see well.", false, "Moles see badly anyway. What did the claws do for it?"),
    ]),
    tryOut("Did one mole get those claws because it wanted to dig?", [
      card(
        "Yes, from trying hard.",
        false,
        "You can practise digging all year. It does not give you other hands.",
      ),
      card(
        "No, it was born with them.",
        true,
        "Its parents had them too. Wanting something does not change a body.",
      ),
    ]),
    tell("Now you. Take the part away. What goes wrong, and where would that matter most?"),
  ],
  "Two gardens: 500 roses, or 40 things that are all different. Which is richer in life?": [
    tell(
      "Another way: walk through a place and write down the name of each kind, but only once.",
      "sheep, sheep, sheep, sheep → one name on your list",
    ),
    see(
      ["Field: 300 sheep, short grass", "Pond: reeds, 6 frogs, 2 herons, dragonflies, green slime"],
      "Whose list is the longest?",
      [
        card("the field's", false, "There are many sheep, but you write their name only once."),
        card("the pond's", true, "Yes. Five names against two."),
      ],
    ),
    tryOut("Somebody fills the pond with sand, but hurts no frog. What happens to the list?", [
      card("Names go off it.", true, "Yes. The frogs, reeds and dragonflies have nowhere to live."),
      card(
        "It stays as long as it was.",
        false,
        "Come back next year. Where would a frog lay its eggs?",
      ),
    ]),
    tell("Now you. Write the list. What is too small to see? Who needs that place?"),
  ],
  "A mother has curly hair and speaks four languages. Which can her baby get from her at birth?": [
    see(
      [
        "Two puppies of one mother grow up in two homes.",
        "Both: long ears",
        "One: sits when you tell it",
        "One: a torn ear",
      ],
      "Another way: see what both puppies have. What came from their mother?",
      [
        card(
          "the torn ear",
          false,
          "That happened in one home. Her next puppies will not be born like that.",
        ),
        card("the long ears", true, "Yes. Both have them, in both homes. They came with the body."),
        card("sitting when told", false, "Only one can do that, because somebody taught it."),
      ],
    ),
    tell(
      "So ask: would it be there in any home, or did it come from what happened or what was taught?",
    ),
    tell("Now you. Ask that about each thing in your question."),
  ],
  "A daisy and a sunflower both have flowers. So are they the same?": [
    tell(
      "Another way: draw two circles that partly lie over each other.",
      "left: only the bat",
      "in the middle, where they overlap: both",
      "right: only the hen",
    ),
    tryOut("Where do you write: has wings?", [
      card("on the left", false, "Then a hen would have none. Look at her."),
      card("in the middle", true, "Yes. Both have wings, so it belongs to both."),
    ]),
    tryOut("Where do you write: is covered in fur?", [
      card(
        "on the left",
        true,
        "Yes. Only the bat has fur. What covers the hen goes on the right.",
      ),
      card("in the middle", false, "Stroke a hen in your mind. Is that fur?"),
    ]),
    tell("Now you. Fill in the circles for your two. What is in the middle, and what is not?"),
  ],
  "Put a spoon, some juice and your breath into three balloons. What does each one do?": [
    tell(
      "Another way: take it out of its jar, put it on a plate and wait one minute.",
      "It stands there as it was: solid",
      "It lies flat over the plate: liquid",
      "It is off the plate and all over the room: gas",
    ),
    tryOut("You put a slice of cheese on the plate. What do you see after a minute?", [
      card("It lies there as it was.", true, "So it is a solid, although it is soft."),
      card("It runs over the edge.", false, "Cheese may be soft, but a slice stays a slice."),
    ]),
    tryOut("And a spoon of rice? The heap slides apart.", [
      card("So rice is a liquid.", false, "Look at one grain. Did that grain change its shape?"),
      card("Each grain stays as it was.", true, "Yes. So rice is made of many small solids."),
    ]),
    tell("Now you. Put it on the plate in your mind. What is there after one minute?"),
  ],
  "You drink a glass of milk. Where did the energy in the milk begin?": [
    tell(
      "Another way: lay a thick black sheet over a whole vegetable garden for a month.",
      "lettuce → snail → hedgehog",
    ),
    inOrder("Who is in trouble first? Tap them in order.", [
      card("the lettuce", true, "Yes. No light falls on it, so it cannot make food."),
      card(
        "the snail",
        true,
        "The lettuce is finished, so the snail has nothing to eat.",
        "Is there still lettuce for it at the start?",
      ),
      card(
        "the hedgehog",
        true,
        "Now the snails are gone as well.",
        "Are there still snails for it to eat?",
      ),
    ]),
    tell("All their energy came in at one place. The sheet closed that place."),
    tell(
      "Now you. Pull the sheet over your chain. Who needs the light itself, and who needs the one before?",
    ),
  ],
  "A hammer falls on a metal bowl and on a glass bowl. What happens to each?": [
    tryOut(
      "Another way: take a paper clip and a stick of chalk. Try to bend both. What does the clip do?",
      [
        card("It snaps.", false, "That is what the chalk does. Try the clip again."),
        card(
          "It bends and stays like that.",
          true,
          "Yes. Metal gives way. That is why people can press it and pull it.",
        ),
      ],
    ),
    tryOut("Rub both on an old cloth. Which one gleams?", [
      card("the clip", true, "Yes. Clean metal throws the light back."),
      card("the chalk", false, "The chalk leaves only white dust on the cloth."),
    ]),
    tell("Put both in the hot sun. Neither goes runny, as chocolate does."),
    tell("Now you. Would it do what the clip does, or what the chalk does?"),
  ],
  "A stone in a river is smooth and round. How did its sharp corners go?": [
    tell(
      "Another way: think of a bucket. Each day one single grain of sand falls into it.",
      "Each grain broke off a rock somewhere.",
    ),
    tryOut("You look into the bucket after a week. What do you see?", [
      card("Half a bucket of sand.", false, "Count them: seven days, seven grains."),
      card("You can hardly see the sand.", true, "Yes. Seven grains. You need very much patience."),
    ]),
    tryOut("At last the bucket is full. Somebody kicks it over. When is it full again?", [
      card(
        "not in my whole life",
        true,
        "Yes. One kick, and all those years of waiting start again.",
      ),
      card("next week", false, "It fills as slowly as before: one grain a day."),
    ]),
    tell("Now you. Where did each grain come from? What goes slowly, and what goes fast?"),
  ],
  "You shake sand, soil and water in a jar and leave it overnight. What do you see?": [
    tell(
      "Another way: lay twenty wet sheets of newspaper on each other, with a heavy stone on top.",
    ),
    tryOut("You come back when it is all dry. What do you find?", [
      card(
        "loose sheets, as before",
        false,
        "The stone pressed them together for days. They stick to each other.",
      ),
      card("one stiff board", true, "Yes. Weight and time made one piece out of many."),
    ]),
    tryOut("Look at the board from the side. What do you see?", [
      card(
        "thin lines, one above the other",
        true,
        "Yes. Each line was once a sheet. The lowest lay there first.",
      ),
      card("one plain colour", false, "Look closer. You can still see where each sheet was."),
    ]),
    tell("In nature there is no newspaper, but mud and sand. And it takes far, far longer."),
    tell("Now you. Who brings the sheets, where do they lie down, and what presses them?"),
  ],
  "Mudstone and concrete are both hard and grey. Which one is a sedimentary rock?": [
    tell(
      "Another way: take a magnifying glass, and look at three things from close by.",
      "1. grains or thin sheets, stuck together in bands",
      "2. smooth and see-through, no grains",
      "3. loose crumbs that fall through your fingers",
    ),
    tryOut("Which one did nature press together, band after band?", [
      card("number 2", false, "No grains, no bands: this was melted and poured."),
      card("number 1", true, "Yes. The bands tell you that it lay down bit by bit."),
      card("number 3", false, "These are only crumbs. Nothing has pressed them together yet."),
    ]),
    tell(
      "People can also stick grains together, in an oven or a mixer. So ask as well: who made it?",
    ),
    tell("Now you. Would you see grains, sheets or bits of shell, stuck together by nature?"),
  ],
  "You run circles around your mother while she walks to the shop. Where do you end up?": [
    tell(
      "Another way: a fly buzzes round the driver's head in a bus. The bus drives round a town.",
      "the fly → round the driver",
      "the bus → round the town",
    ),
    tryOut("The bus is back after one round. Has the fly been round the town?", [
      card(
        "No, only round the driver.",
        false,
        "It did go round him. But where was the driver all that time?",
      ),
      card(
        "Yes, it was in the bus.",
        true,
        "Yes. It went round him many times, and round the town once.",
      ),
    ]),
    tryOut("Does the town go round the bus?", [
      card("No, it stays where it is.", true, "Yes. It is the big thing in the middle."),
      card(
        "Yes, I see houses going past.",
        false,
        "That is how it looks from the window. Who is moving?",
      ),
    ]),
    tell("Now you. Who is the fly, who is the bus, and what is the town?"),
  ],
  "Red litmus turns blue in soapy water. What does that tell you?": [
    tell(
      "Another way: write down three names, and cross out those it cannot be.",
      "acid · neutral · base",
    ),
    tryOut("Blue paper turns red. Which names do you cross out?", [
      card("only base", false, "What does blue paper do in something neutral? Nothing."),
      card(
        "neutral and base",
        true,
        "Yes. They leave blue paper blue. One name is left, so you know.",
      ),
    ]),
    tell(
      "A paper that changes crosses out two names. A paper that stays the same crosses out only one.",
    ),
    tell(
      "Now you. What can you cross out? How many names are left, and what would help you choose?",
    ),
  ],
  "A washing machine moves, hums and gets warm. Which of these do you want?": [
    tryOut(
      "Another way: your hair dryer breaks, and you take it back to the shop. What do you say?",
      [
        card(
          "It does not hum any more.",
          false,
          "Nobody buys it to hear it hum. What did you buy it for?",
        ),
        card("It does not blow warm air any more.", true, "Yes. That is what you paid for."),
      ],
    ),
    tell(
      "So the same kind of energy can be wanted in one thing and wasted in another.",
      "hair dryer: you want it warm",
      "fridge: its warm motor is wasted energy",
    ),
    tell("Now you. This thing breaks. What do you complain about in the shop?"),
  ],
  "Three tomato plants look sick, each for a different reason. How do you find out why?": [
    tell(
      "Another way: put two plants next to each other that differ in only one thing.",
      "pot 1: window, open air, water",
      "pot 2: window, open air, no water",
    ),
    tryOut(
      "After two weeks plant 2 hangs its leaves, and plant 1 does not. What do you know now?",
      [
        card(
          "It wanted a bigger pot.",
          false,
          "Both pots are the same size, so that cannot be the reason.",
        ),
        card("It was short of water.", true, "Yes. That was the only thing that was not the same."),
      ],
    ),
    tryOut("Now you want to test light. What do you change for plant 2?", [
      card("only the light", true, "Yes. All the other things must stay the same."),
      card(
        "the light and the water",
        false,
        "If it gets sick, you do not know which of the two did it.",
      ),
    ]),
    tell(
      "Now you. Put a plant that has everything next to yours. What is the one thing that differs?",
    ),
  ],
  "You breathe on a cold window and it gets misty. Later the mist is gone. What happened?": [
    tell("Another way: draw three stairs.", "top: gas", "middle: liquid", "bottom: solid"),
    tryOut("Butter lies in a warm pan. Which way does it go on the stairs?", [
      card("one stair down", false, "It was hard, and now it runs. Which stair is that?"),
      card("one stair up", true, "Yes. From solid to liquid. It got warmer."),
    ]),
    tryOut("Steam touches the cold lid of a pot, and drops hang there. Which way did it go?", [
      card("one stair down", true, "Yes. From gas to liquid. It got colder."),
      card("one stair up", false, "Steam is already at the top. Where are the drops?"),
    ]),
    tell("Nothing falls off the stairs. What went up can come down again."),
    tell("Now you. On which stair does it begin, and on which does it end?"),
  ],
  "An astronaut steps onto the Moon. Why does she wear a suit with a tank on her back?": [
    tryOut("Another way: send things to the Moon and see what use they are. First a kite.", [
      card(
        "It flies higher than here.",
        false,
        "A kite hangs on the wind. Is there any on the Moon?",
      ),
      card("It lies there.", true, "Yes. No wind, no kite. There is nothing to blow it up."),
    ]),
    tryOut("Now a white plate. It lies where the Sun does not reach. Can you see it from here?", [
      card(
        "No, nothing shines on it.",
        true,
        "Yes. It has to be lit by the Sun before you see it.",
      ),
      card(
        "Yes, it is white, so it shines.",
        false,
        "Look at a white plate in a dark cupboard. Does it shine?",
      ),
    ]),
    tell("Now you. What would be of no use there? And is the Sun shining on that part?"),
  ],
  "A squirrel buries acorns and forgets a few. Who is helped: the squirrel or the oak tree?": [
    tell(
      "Another way: build a glass house over a garden. Not one insect or other animal can come in.",
    ),
    tryOut("The pumpkins in there have big flowers. What happens next?", [
      card(
        "There are more pumpkins than ever.",
        false,
        "Who takes the pollen across to the next flower?",
      ),
      card(
        "Hardly any pumpkins grow.",
        true,
        "Yes. The pollen stays where it is. Nobody takes it across.",
      ),
    ]),
    tryOut("Now a glass house with goats, and no plants at all. What happens?", [
      card(
        "They go hungry and find no shade.",
        true,
        "Yes. And even the air they breathe needs plants.",
      ),
      card(
        "The goats manage very well.",
        false,
        "What would they eat? Where would they rest when it is hot?",
      ),
    ]),
    tell("Now you. Shut one of the two out. What does the other one lose?"),
  ],
  "A puppy gets bigger. A pumpkin flower turns into a pumpkin. Is that the same thing?": [
    tell(
      "Another way: take a photo of something young. Make it bigger, until it is as big as the old one.",
      "the same now → it only grew",
      "still not the same → it also developed",
    ),
    tryOut("You make a photo of a newborn kitten as big as a cat. Is it the same as the cat?", [
      card(
        "Yes, only the size was different.",
        false,
        "Look at its eyes: still shut. And can it jump onto a wall?",
      ),
      card(
        "No, more has changed.",
        true,
        "Yes. The cat can see, jump and hunt. So it developed as well.",
      ),
    ]),
    tell("It is the same with a bean plant. A big photo of the sprout still has no pods."),
    tell("Now you. Make the young one bigger in your mind. What is still missing?"),
  ],
  "Ten ducklings hatch. Will all ten of them grow old?": [
    tell(
      "Another way: think of a life as a walk along a path with four stones.",
      "egg → young → grown-up → old",
    ),
    tryOut("A pond dries up while the tadpoles are still small. Where does their walk end?", [
      card(
        "at the last stone",
        false,
        "They never got that far. Where were they when the water went?",
      ),
      card("at the second stone", true, "Yes. They did not first walk on to the end."),
    ]),
    tell("The path shows what can come next. It does not promise that everyone gets there."),
    tell("Now you. At which stone did this walk end? Did it have to go on to the last one?"),
  ],
  "An adult closes the lid and all the air holes of a braai. The fire goes out. Why?": [
    tell(
      "Another way: think of a stool with three legs. Take one leg away, and it falls.",
      "leg 1: fuel",
      "leg 2: heat",
      "leg 3: oxygen",
    ),
    tryOut("Firefighters spray water on burning planks. Which leg do they take away most of all?", [
      card("the fuel", false, "The planks are still lying there. What did the water do to them?"),
      card("the heat", true, "Yes. The water cools the planks so much that they stop burning."),
    ]),
    tryOut("Rangers clear a wide strip of grass around a camp. Which leg will a fire miss there?", [
      card("the fuel", true, "Yes. There is nothing on that strip that can burn."),
      card("the heat", false, "The fire is as hot as before. What does it need on that strip?"),
    ]),
    tell("Now you. Which legs are standing here? Which one is missing, or must be kept away?"),
  ],
  "Your hands are wet, and you want to put in a plug. What do you do first?": [
    tell(
      "Another way: draw the road. Electricity always looks for a road to the ground.",
      "wire → something wet or metal → you → the ground",
    ),
    tryOut("After a storm a wire hangs in a wet hedge. You see no sparks. Is there a road?", [
      card(
        "No, for I see nothing.",
        false,
        "You can never see it. Look for water, metal and a person.",
      ),
      card(
        "Yes, the hedge is wet.",
        true,
        "Yes. So you stay far away, and an adult phones for help.",
      ),
    ]),
    tell("You close the road by staying away and staying dry. An adult does the rest."),
    tell(
      "Now you. Draw the road in your question. Does it run through you? How do you stay off it?",
    ),
  ],
  "Are mealies only a carbohydrate food?": [
    see(
      ["Label on a bottle of milk:", "carbohydrates · proteins · fats · minerals"],
      "Another way: read the label at the back. How many groups are in the milk?",
      [
        card("just the top one", false, "Read on. What stands after it?"),
        card(
          "several",
          true,
          "Yes. And nobody mixed them in. They were in the milk from the start.",
        ),
      ],
    ),
    tell(
      "A name such as 'protein food' gives you only the top line of a label. It leaves out the rest.",
    ),
    tell("Now you. Think of the label on this food. Does it have one line, or several?"),
  ],
  "A friend says 'I am on a diet.' A doctor asks 'What is your diet?' Is it the same?": [
    tell(
      "Another way: keep a list. Write down everything that goes into a mouth in one week.",
      "a horse: grass, hay, an apple, grass, hay",
    ),
    tryOut("Is that list the horse's diet?", [
      card(
        "No, it does not want to get thinner.",
        false,
        "The list does not say why. It says what it eats.",
      ),
      card(
        "Yes, that is what it eats.",
        true,
        "Yes. Whether it is much or little, and for what reason, does not matter.",
      ),
    ]),
    tryOut("Who has no list at all?", [
      card("nobody who eats", true, "Yes. Young or old, much or little: everyone has a list."),
      card("somebody who eats a lot", false, "That list is only longer."),
    ]),
    tell("Now you. Does it go on the list: does it go into the mouth, day after day?"),
  ],
  "A family takes shorter showers. What changes far away, at the power station?": [
    tell(
      "Another way: let us say that one lamp uses one scoop of fuel in an hour.",
      "1 lamp, 1 hour → 1 scoop",
      "3 lamps, 2 hours → ? scoops",
    ),
    tryOut("How many scoops do three lamps use in two hours?", [
      card("one", false, "That is one lamp for one hour. Count every lamp and every hour."),
      card(
        "six",
        true,
        "Yes. Three in the first hour and three in the second. Each scoop costs money.",
      ),
    ]),
    tryOut("You put out two lamps. What happens to the heap of fuel?", [
      card("It gets smaller more slowly.", true, "Yes. It still shrinks, but it lasts longer."),
      card("It gets bigger again.", false, "No lamp puts any fuel back. What is used stays used."),
    ]),
    tell("Now you. Does your question need more scoops, or fewer? And what about the bill?"),
  ],
  "A horse walks once around a round track. Does its body also turn?": [
    tell(
      "Another way: be the Moon. Put a chair in the middle, and walk around it once.",
      "Keep your face turned to the chair all the way.",
    ),
    tryOut("At the start you see the window behind the chair. What do you see halfway round?", [
      card(
        "still the window",
        false,
        "Halfway you are standing next to the window. It is behind you now.",
      ),
      card("the opposite wall", true, "Yes. So your body has turned, without your noticing it."),
    ]),
    tryOut("You are back at the start. How often has your body turned?", [
      card("once", true, "Yes. You have looked at all four walls. One walk, one turn."),
      card("never", false, "Then you would have looked at the same wall the whole time."),
    ]),
    tell("Now you. One walk, one turn. How long does the Moon take over its walk?"),
  ],
  "A dry bone lies in the veld. Does it count as part of the biosphere?": [
    tell(
      "Another way: you have green stickers. Stick one wherever something lives.",
      "And one on whatever a living thing has left behind.",
    ),
    tryOut("Where do you stick none?", [
      card("under a stone in the veld", false, "Lift the stone. Ants and woodlice live there."),
      card(
        "in the hot middle of the Earth",
        true,
        "Yes. Nothing can live there, so it gets no sticker.",
      ),
    ]),
    tryOut("An old bird's nest of dry twigs lies in the grass. Does it get a sticker?", [
      card("yes", true, "Yes. The twigs once grew, and now small creatures feed on them."),
      card("no, it is empty", false, "The bird has gone. But where did the twigs come from?"),
    ]),
    tell("Now you. Would you put a sticker here? What lives there, or what did it come from?"),
  ],
  "You mix yeast, warm water and sugar. Soon it bubbles. Why?": [
    see(
      [
        "Two glasses stand in the sun for two weeks.",
        "sand and clean water: looks the same",
        "pond water: has turned green",
      ],
      "Another way: do not look for legs or leaves. Wait. What happened in the pond water?",
      [
        card("The water got old.", false, "The other glass is just as old, and it is still clear."),
        card(
          "Something tiny fed and multiplied.",
          true,
          "Yes. One alone is too small to see. Millions together look green.",
        ),
      ],
    ),
    tell("So what you cannot see at first can still be alive. Time shows it."),
    tell("Now you. Would it multiply if you waited? Could you see one single one of them?"),
  ],
  "A steam train is a system. What makes it one?": [
    tryOut("Another way: ask how you can stop it. How do you stop a clock that you wind up?", [
      card("Pull out the plug.", false, "It has none. What is moving inside it?"),
      card(
        "Hold one of its wheels.",
        true,
        "Yes. The wheels work together. One stands still, and so do all of them.",
      ),
    ]),
    tryOut("The clock has run down. You wind it up. Where is the energy before the wheels move?", [
      card("stored in the spring", true, "Yes. Your hand put it there. Then it becomes movement."),
      card("It is not there yet.", false, "You turned the key. Where did that go?"),
    ]),
    tell("Now you. What would stop it: no current, no heat, a part that is held, or no food?"),
  ],
  "On a harbour wall, limpets live in one strip only. Why there?": [
    see(
      [
        "morning: dry, and crabs hide under stones",
        "midday: under the sea",
        "evening: dry again",
        "midnight: under the sea",
      ],
      "Another way: keep a diary of one spot halfway down the rocks. What comes at midday?",
      [
        card("nothing", false, "Look at the second line. What is over the rocks then?"),
        card("the sea, with bits of food in it", true, "Yes. Anemones open up and catch it."),
      ],
    ),
    tryOut("One day the sea stops coming up. What will the diary say after that?", [
      card(
        "dry, dry, dry",
        true,
        "Yes. And what needs the sea to come back cannot go on living there.",
      ),
      card(
        "the same as always",
        false,
        "The second and the fourth line are gone. Who needed them?",
      ),
    ]),
    tell("Now you. Write the diary for your spot. When is the sea there, and what does it bring?"),
  ],
  "You mix flour, milk and eggs and bake a pancake. Can you get the flour back?": [
    tell(
      "Another way: give it a job that it could not do before.",
      "a raw egg and a hard-boiled egg",
    ),
    tryOut("You want to put slices of egg on your bread. Which one can do that?", [
      card("the raw one", false, "It runs off the bread. You cannot cut it."),
      card(
        "the boiled one",
        true,
        "Yes. It can do something new, so it is no longer the same material.",
      ),
    ]),
    tryOut("You stir red beads into blue beads. What can the mix do that it could not do before?", [
      card(
        "nothing new",
        true,
        "Yes. They are still beads, only mixed. You can pick them out again.",
      ),
      card("It is now a new material.", false, "Take out one bead. Has anything about it changed?"),
    ]),
    tell("Now you. What can it do afterwards that it could not do before?"),
  ],
  "You cut a slice of layer cake. How do you tell someone which layer is which?": [
    tell("Another way: build the land yourself in a tall jar. Begin at the bottom."),
    inOrder("What goes into the jar? Tap it in order.", [
      card("big stones, close together", true, "Yes. The hardest part carries all the rest."),
      card(
        "pale, hard ground with few roots",
        true,
        "This lies on the stones.",
        "What must lie under it?",
      ),
      card(
        "dark, soft ground full of roots",
        true,
        "This comes last, so it is on top.",
        "Roots need air and rain. Is its place down there?",
      ),
    ]),
    tryOut("A strong wind blows over your jar. What does it blow away first?", [
      card("the stones", false, "They lie right at the bottom, with everything on top of them."),
      card("the dark ground", true, "Yes. Nothing lies on it to hold it down."),
    ]),
    tell("Now you. Look at your jar from the top down. Which name belongs where?"),
  ],
  "Is an empty glass really empty?": [
    tryOut(
      "Another way: tear paper in half, again and again, until you cannot see the bits. What is there now?",
      [
        card(
          "No paper any more.",
          false,
          "You threw nothing away. It only became too small for your eyes.",
        ),
        card(
          "Paper, in bits I cannot see.",
          true,
          "Yes. You could go on, until you get to the very smallest bits.",
        ),
      ],
    ),
    tryOut(
      "Close the end of a bicycle pump with your thumb, and push. It pushes back. What is in there?",
      [
        card(
          "air",
          true,
          "Yes. You cannot see it, but it takes up room. So it is made of tiny bits too.",
        ),
        card("nothing", false, "Nothing cannot push back. Something is in the way."),
      ],
    ),
    tell("Now you. Could you halve it again and again? Does it take up room?"),
  ],
};
