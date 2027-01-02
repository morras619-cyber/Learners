/**
 * DRAFT English lessons for the questions of kinds-science-more.ts, each with a second way that does
 * something else. Not yet read by a teacher. The example is never the one in the child's question.
 */
import { card, inOrder, mixed, tell, tryOut, type WordLesson, type WordStep } from "./lesson";
import type { ScienceKind } from "./kinds-science-more";

const lesson = (
  kind: ScienceKind,
  prompt: string,
  steps: WordStep[],
  another: WordStep[],
): WordLesson => ({ kind, band: "4-7", prompt, steps, another });

export const SCIENCE_LESSONS_EN: WordLesson[] = mixed([
  lesson(
    "sci-goes-in",
    "You dissolve bath salts in a warm bath. Which one goes in, and which one takes it in?",
    [
      tell(
        "The science words look alike. Look at how each one ends.",
        "ends in -vent: it takes the other one in",
        "ends in -ute: it is the one that goes in",
        "ends in -ble: it is able to go in",
      ),
      tryOut("Which one takes the other in?", [
        card(
          "the bath water",
          true,
          "Yes. There is much more of it, and the salts spread out in it.",
        ),
        card("the bath salts", false, "They were dry grains. What did they spread out in?"),
      ]),
      tell("When it has happened, the whole bath gets a name as well. That one ends in -tion."),
      tell("Now you. Who goes in, and who takes it in? Then look at the end of the word."),
    ],
    [
      tell(
        "Another way: think of a hotel and its guests.",
        "the hotel → the word with -vent",
        "the guests → the word with -ute",
        "in- at the front of a word → here it means: not",
      ),
      tryOut("You make jelly with jelly crystals and a jug of warm water. Who are the guests?", [
        card("the crystals", true, "Yes. They go in, and then you cannot see them any more."),
        card(
          "what is in the jug",
          false,
          "That was there to take in the others. So it is the hotel.",
        ),
      ]),
      tryOut("A pebble drops into the jug as well. Does it get a room?", [
        card(
          "No, it stays a pebble.",
          true,
          "Yes. Some guests can never go in, however long you stir.",
        ),
        card(
          "Yes, it is in the jug.",
          false,
          "It lies at the bottom. Nothing of it has spread out.",
        ),
      ]),
      tell(
        "Now you. Who is the hotel in your question? And who are the guests, if they can go in?",
      ),
    ],
  ),
  lesson(
    "sci-circle-inside",
    "Every rose is a flower. Is every flower a rose?",
    [
      tell(
        "Draw a big circle, and a small circle inside it.",
        "the big circle: all flowers",
        "the small circle inside: only the roses",
      ),
      tryOut("Where does a daisy go?", [
        card(
          "in the big circle, but not in the small one",
          true,
          "Yes. It is a flower, but it is not a rose.",
        ),
        card("in the small circle", false, "Only roses live there. Is a daisy a rose?"),
        card("outside both", false, "Then it would not be a flower at all."),
      ]),
      tell(
        "Now do it with things that somebody has put together.",
        "the big circle: two or more things in one pot",
        "the small circle inside: one has dissolved in the other",
      ),
      tell("Now you. Is it in the big circle? Is it in the small one too?"),
    ],
    [
      tell(
        "Another way: ask two questions, always in this order.",
        "1. Are there two or more things in it?",
        "2. Has one of them dissolved in the other?",
      ),
      tryOut("Nuts and raisins lie in one bowl. What do you answer?", [
        card("yes, and then no", true, "Yes. Two things, but you can still pick out every raisin."),
        card(
          "yes, and then yes",
          false,
          "Look into the bowl. Did a nut spread out in a raisin until you could not see it?",
        ),
        card("no", false, "Count them: nuts and raisins. That makes two."),
      ]),
      tell(
        "You can only ask question 2 after a yes to question 1. So a double yes is a special case.",
      ),
      tell("Now you. What do you answer to question 1, and then to question 2?"),
    ],
  ),
  lesson(
    "sci-word-part",
    "A hiker is dehydrated. What has her body run short of?",
    [
      tell(
        "Scientists build long words from short old ones. You already know some of them.",
        "[hydr]o- : a fire [hydr]ant, de[hydr]ated",
        "[lith]o- : a mono[lith] is one huge block of it",
        "[atmo]- : from an old word for vapour",
      ),
      tryOut("What is a hiker short of when she is dehydrated?", [
        card("water", true, "Yes. So a word with hydro- in it has to do with that."),
        card(
          "stones",
          false,
          "Nobody faints from that. What does she ask for when she is so thirsty?",
        ),
        card("wind", false, "There is plenty of that on a mountain. What does she want to drink?"),
      ]),
      tell("Now you. Find the short old word inside the long one. What does it tell you?"),
    ],
    [
      tell(
        "Another way: stand on a beach, and look for three things.",
        "under your feet: what you can stand on",
        "in front of you: what you can swim in",
        "around your face: what you can breathe",
      ),
      tryOut("A kite hangs over the beach. Where is it?", [
        card("in what you can breathe", true, "Yes. It hangs on the wind, with the gulls."),
        card("in what you can swim in", false, "Then it would be wet. Look up."),
      ]),
      tryOut("A crab has made a hole and sits deep inside it. Where is it?", [
        card("in what you can stand on", true, "Yes. Its hole is in the beach itself."),
        card(
          "in what you can breathe",
          false,
          "There is a little of that in the hole. But what are its walls?",
        ),
      ]),
      tell(
        "Now you. Would you stand on it, swim in it or breathe it? Which long word goes with that?",
      ),
    ],
  ),
  lesson(
    "sci-in-the-middle",
    "Four children walk in rings around a lamp. What stands still?",
    [
      tell(
        "Each child keeps to a ring of their own.",
        "the nearest ring: a short walk",
        "the farthest ring: a long walk",
      ),
      tryOut("What do all the rings go round?", [
        card("the lamp", true, "Yes. It lights up every child, and it stays where it is."),
        card(
          "the tallest child",
          false,
          "That child is walking as well, on a ring like the others.",
        ),
        card("the child on the nearest ring", false, "She walks too. What does she walk around?"),
      ]),
      tell("We live on one of the walkers, and it spins as well. So the lamp seems to go past."),
      tell("Now you. What is in the place of the lamp, and who walks? What do you call the ring?"),
    ],
    [
      tell(
        "Another way: your mother stands still in a field. Your friend walks around her in a ring, and films her.",
      ),
      tryOut("In the film the trees behind your mother slide past. What is really happening?", [
        card(
          "My friend goes round, and she stands still.",
          true,
          "Yes. What you see going past need not be moving.",
        ),
        card(
          "She and the trees run round.",
          false,
          "Trees cannot run. Whose feet walked while the film was made?",
        ),
      ]),
      tryOut("You want to know who really goes round. Where can you see that best?", [
        card(
          "from high above",
          true,
          "Yes. From there you see what stays in the middle, and who goes round it.",
        ),
        card(
          "in the film",
          false,
          "In the film everything else seems to move. That is the trouble.",
        ),
      ]),
      tell("Now you. Look down from far above. What stays in the middle? Who goes round it?"),
    ],
  ),
  lesson(
    "sci-line-through",
    "Spin an orange on a plate. Which part of it does not go round in a ring?",
    [
      tryOut("A bit of peel at the side goes round in a ring. And the spot right on top?", [
        card(
          "It stays where it is, and only turns.",
          true,
          "Yes. And so does the spot right at the bottom.",
        ),
        card(
          "It makes the biggest ring.",
          false,
          "Put a dot on top and one on the side, and compare them.",
        ),
      ]),
      tell(
        "Now think of a straight line between those two spots. The orange turns around it.",
        "spot on top → through the middle → spot at the bottom",
      ),
      tryOut("An adult cuts the orange open. Do you find the line?", [
        card(
          "No. I can only think of it.",
          true,
          "Yes. It shows how something turns. It is not a thing.",
        ),
        card("Yes, a thin stick.", false, "There is only orange inside. Nobody put a stick in it."),
      ]),
      tell(
        "Now you. Put the Earth in the place of the orange. Where does its line begin, pass and end?",
      ),
    ],
    [
      tell("Another way: stand up, stretch out your arms and turn round slowly on one spot."),
      tryOut(
        "Your hands draw a big ring in the room. What stays above the same spot all the time?",
        [
          card("the line from my head to my heels", true, "Yes. You turn around that line."),
          card("my elbows", false, "They draw a ring too, only a smaller one than your hands."),
        ],
      ),
      tryOut("Now you walk around a table. Is that the same movement?", [
        card(
          "No. Now I follow a path.",
          true,
          "Yes. Turning on a spot and following a path are two things, each with its own name.",
        ),
        card(
          "Yes, I go round both times.",
          false,
          "Look at your feet. The first time they stayed on one spot.",
        ),
      ]),
      tell(
        "Now you. Is it the line you turn around, or a path that you follow? Could you touch it?",
      ),
    ],
  ),
  lesson(
    "sci-lean",
    "A fence post leans a little. From where do you measure how much?",
    [
      tell(
        "Think of a line that goes straight up from the foot of the post. Start there.",
        "post on that line: 0°",
        "post flat on the grass: 90°",
      ),
      tryOut("This post leans 10°. What does it look like?", [
        card("nearly straight up", true, "Yes. 10 is close to 0, so there is only a small gap."),
        card("nearly flat", false, "Flat is 90. How far is 10 from that?"),
      ]),
      tell(
        "Sometimes you need a number too: how far the Earth's line leans. Look it up in your book.",
      ),
      tell("Now you. Start at straight up. How far has it gone over? Is that a little or a lot?"),
    ],
    [
      tell(
        "Another way: look at a clock. The long hand is the post.",
        "on the 12: it does not lean at all",
        "on the 1: 30°",
        "on the 3: it is flat, 90°",
      ),
      tryOut("The hand is halfway between the 12 and the 1. How much does it lean?", [
        card("15°", true, "Yes. That is half of 30."),
        card("60°", false, "That is at the 2. You are still before the 1."),
      ]),
      tell("Now you. Where on the clock would each one point? Which one is the closest to the 12?"),
    ],
  ),
  lesson(
    "sci-still-done",
    "You want one cup of tea. How much water do you put in the kettle?",
    [
      tell(
        "To save is not to go without. Ask two things.",
        "Do I still get what I want?",
        "Does it take less electricity?",
      ),
      tryOut("How much water do you put in?", [
        card(
          "one cup",
          true,
          "Yes. You get the same tea, and the kettle is on for a shorter time.",
        ),
        card(
          "as much as goes in",
          false,
          "You get the same one cup of tea. The rest got hot for nothing.",
        ),
      ]),
      tell("There is one more way: stop what runs while nobody has any use for it."),
      tell("Now you. Is the work still done? Does it take less, or more? Or is it on for nothing?"),
    ],
    [
      tell("Another way: stand in front of the electricity meter, and watch the numbers run."),
      tryOut("Everybody goes out for the day. The numbers still run fast. Why?", [
        card(
          "Something was left on.",
          true,
          "Yes. It costs money, and nobody gets anything for it.",
        ),
        card(
          "The meter does not know we are out.",
          false,
          "A meter only counts. What does it count?",
        ),
      ]),
      tryOut("You dry the washing on a line, not in a machine. What does the meter do?", [
        card(
          "It runs slower, and the washing still gets dry.",
          true,
          "Yes. That is saving: less used, and nothing lost.",
        ),
        card("It runs faster.", false, "How much electricity does a washing line use?"),
      ]),
      tell("Now you. Watch the meter. Does it run faster or slower? Does anybody go without?"),
    ],
  ),
  lesson(
    "sci-what-decides",
    "Two lunch tins both keep bread fresh, and both are strong. How do you choose?",
    [
      tell(
        "First ask whether both can do the work. Only then do other things count.",
        "the work: keep bread fresh, and not break",
        "other things: the price, the look, the feel",
      ),
      tryOut("You take the green one, because your team wears green. What did you go by?", [
        card("the look", true, "Yes. Green keeps bread no fresher than red does."),
        card(
          "the work",
          false,
          "The red one does that just as well. So that cannot have decided it.",
        ),
      ]),
      tell("Now you. What is the same for both? What is left over, and decided it?"),
    ],
    [
      tell(
        "Another way: hide one thing, and see whether you can still choose.",
        "turn the price tag over",
        "close your eyes",
        "put on thick gloves",
      ),
      tryOut(
        "Two blankets are equally warm. With thick gloves on you cannot choose any more. What was it about?",
        [
          card("the feel", true, "Yes. The gloves took it away, and nothing else was different."),
          card(
            "the price",
            false,
            "You can read a price with gloves on. What can you not do with them?",
          ),
        ],
      ),
      tell(
        "But what if one blanket lets the cold in? Then it cannot do its work. That always comes first.",
      ),
      tell("Now you. What would you have to hide, so that nobody could choose any more?"),
    ],
  ),
  lesson(
    "sci-seeds-inside",
    "Is a brinjal a vegetable or a fruit?",
    [
      tell(
        "It depends on who you ask.",
        "a cook: is it sweet?",
        "a scientist: does it hold the seeds?",
      ),
      tryOut(
        "An adult cuts a brinjal open. It is full of small seeds. What does a scientist say?",
        [
          card("It is a fruit.", true, "Yes. It is not sweet, but that is the cook's question."),
          card(
            "It is no fruit, for nobody eats it raw.",
            false,
            "That is about eating. What did you see in it?",
          ),
        ],
      ),
      tell("Now you. Ask the scientist's question. What would you see if it was cut open?"),
    ],
    [
      tell("Another way: do not cut anything. Go back to the day when the plant was in bloom."),
      inOrder("Put the story of a brinjal in order.", [
        card("A purple flower opens.", true, "Yes. It all begins with a flower."),
        card(
          "The petals fall off.",
          true,
          "A small green knob stays behind.",
          "What must be there before something can fall off it?",
        ),
        card(
          "The knob gets big and shiny.",
          true,
          "So the brinjal and its seeds hang where the flower was.",
          "Where does this knob come from? Look for it first.",
        ),
      ]),
      tryOut("A turnip gets big and round too. Does it hang where a flower was?", [
        card("No, it sits under the ground.", true, "Yes. So it is another part of the plant."),
        card(
          "Yes, it is round as well.",
          false,
          "Round is not enough. Where do you pull a turnip from?",
        ),
      ]),
      tell("Now you. Was there first a flower in that place, or did it get big somewhere else?"),
    ],
  ),
  lesson(
    "sci-built-to-travel",
    "A feather, a cork, a crust of bread and some Velcro lie in the grass. Which goes where?",
    [
      tell(
        "Do not go by the name. Look at how each one is built.",
        "feather: wide, and it weighs almost nothing",
        "cork: light, and no water gets in",
        "Velcro: full of tiny claws",
        "crust of bread: somebody wants to eat it",
      ),
      tryOut("A dog runs through the grass. Which one goes along with it?", [
        card(
          "the Velcro",
          true,
          "Yes. The tiny claws grab its coat. Later they let go somewhere else.",
        ),
        card("the cork", false, "It is too smooth to hold on. What is it better at?"),
      ]),
      tryOut("It rains so hard that a stream runs past. Which one sails away?", [
        card("the cork", true, "Yes. It stays on top, and the stream does the work."),
        card("the Velcro", false, "It clings to the grass. Look for the one that stays on top."),
      ]),
      tell("Now you. How is it built? What does it need to get away from the old plant?"),
    ],
    [
      tell(
        "Another way: be a plant. You cannot walk, and your young ones need their own place in the sun.",
      ),
      tryOut("You live on the bank of a river. Which of your seeds get far away?", [
        card(
          "light ones in a coat that keeps them dry",
          true,
          "Yes. They stay on top, and the river carries them.",
        ),
        card("ones as heavy as lead", false, "They sink next to you. Who would carry them?"),
      ]),
      tryOut("An animal passes by. Which of your seeds go along with it?", [
        card(
          "the ones with a snack around them",
          true,
          "Yes. It stops for the snack, and the seeds travel with it.",
        ),
        card("the ones under your bark", false, "It cannot find those. What would make it stop?"),
      ]),
      tell("Now you. Look at how this seed is built. What could carry it away from the old plant?"),
    ],
  ),
  lesson(
    "sci-life-pieces",
    "A gecko hears a moth, runs up the wall and swallows it. What makes it a living thing?",
    [
      tell(
        "Cut the story into small pieces. Each piece is something that living things do.",
        "It hears the moth: it picks up what happens near it.",
        "It runs: it goes from one place to another.",
        "It swallows: it gets its food.",
      ),
      tryOut(
        "Later its droppings have a white tip. That is waste that its body made. Which piece is that?",
        [
          card("It gets rid of waste.", true, "Yes. Every living thing has to do that as well."),
          card("It gets its food.", false, "That was earlier. Is this going in, or coming out?"),
        ],
      ),
      tell(
        "Not everything is such a piece. Ask: does every living thing do it, a tree as well?",
        "A tree turns its leaves to the light: yes, only slowly",
        "A tree tells a joke: no",
      ),
      tell("One piece is not enough. A living thing does all of them, and a machine does not."),
      tell(
        "Now you. What is this one doing? Find the word for that, and ask: would a tree do it too?",
      ),
    ],
    [
      tell(
        "Another way: put a wind-up mouse next to a real mouse.",
        "Both run over the floor. Both make a noise.",
      ),
      tryOut("What does only the real mouse do?", [
        card("It has young ones.", true, "Yes. No toy has ever done that."),
        card("It runs over the floor.", false, "The toy does that too, when you wind it up."),
      ]),
      tell(
        "So one thing alone proves nothing. Something alive does all of them, each in its own way.",
      ),
      tryOut("You come back after a month. What can you see that the real mouse did?", [
        card("It is bigger than before.", true, "Yes. The toy is still just as small."),
        card(
          "It is painted another colour.",
          false,
          "Somebody can do that to the toy. What does a body do by itself?",
        ),
      ]),
      tell(
        "Now you. Does every living thing do this, even a tree in its own way? What is it called?",
      ),
    ],
  ),
  lesson(
    "sci-hard-around-soft",
    "Why does a watch have a pane of glass over its hands?",
    [
      tell(
        "Something fine sits behind something hard.",
        "fine and easy to break: the hands of the watch",
        "hard, and in front of it: the glass",
      ),
      tryOut("Tap gently on your head, and then on your tummy. Where do you find a hard wall?", [
        card("on my head", true, "Yes. So there must be something soft behind it."),
        card("on my tummy", false, "You can push that in a little. Feel your head again."),
      ]),
      tryOut("Put your hands on your sides and take a deep breath. What do you feel?", [
        card(
          "hard bars that go up and down",
          true,
          "Yes. So what moves behind them when you breathe?",
        ),
        card("one closed box", false, "Feel with your fingertips. There are gaps in it."),
      ]),
      tell(
        "Now you. Find the place on your own body. What soft part sits just behind the hard part?",
      ),
    ],
    [
      tell(
        "Another way: pack three soft things in hard boxes, to send them by post.",
        "1. a round pudding",
        "2. a long soft cord that has to bend",
        "3. two balloons that keep on swelling",
      ),
      tryOut("What do you use for the two balloons?", [
        card(
          "a cage that can open a little",
          true,
          "Yes. The bars guard them, and there is still room to swell.",
        ),
        card("a tight tin", false, "Then they could never swell. And they must, all day long."),
      ]),
      tryOut("And for the long cord?", [
        card(
          "a tube made of many short pieces",
          true,
          "Yes. It is hard, and yet it bends with the cord.",
        ),
        card("one long stiff pipe", false, "It would be safe, but how would it bend?"),
      ]),
      tell("Now you. Is your soft part round, or long, or does it swell? Which bones are its box?"),
    ],
  ),
  lesson(
    "sci-hold-and-let-go",
    "It pours with rain on a tar road and on a lawn. Where is the rain an hour later?",
    [
      tryOut("What happens on the tar road?", [
        card(
          "It all runs off at once.",
          true,
          "Yes. The drains are full, and then the road is dry again.",
        ),
        card("It sinks into the tar.", false, "Tar lets nothing in. So where must it go?"),
      ]),
      tryOut("And what happens on the lawn?", [
        card(
          "It sinks in, and comes out later, bit by bit.",
          true,
          "Yes. So the drain gets less at a time, but for longer.",
        ),
        card("The same as on the road.", false, "Walk over it tomorrow. Your shoes still get wet."),
      ]),
      tell(
        "Now you. Is this place like the road or like the lawn? What does the river get, and when?",
      ),
    ],
    [
      tell(
        "Another way: three hundred cars leave a car park.",
        "all the exits open at once",
        "or one boom that lets out one car at a time",
      ),
      tryOut("When does the street outside get too full?", [
        card(
          "when they all drive out at once",
          true,
          "Yes. The street cannot take so many at the same time.",
        ),
        card(
          "when one drives out at a time",
          false,
          "Then there are a few at a time, and the street keeps moving.",
        ),
      ]),
      tryOut("It is late, and only the one boom was used. What do you see in the street?", [
        card(
          "Cars are still driving there.",
          true,
          "Yes. Those that waited inside are still coming out.",
        ),
        card(
          "It has been empty for hours.",
          false,
          "That is so if they all came out at once. What is still inside now?",
        ),
      ]),
      tell("Now you. What is the car park, what are the cars, and what is the street?"),
    ],
  ),
  lesson(
    "sci-feel-or-see",
    "You sit with your eyes closed, and the shade moves off you. How do you know?",
    [
      tryOut("Your eyes are closed. What tells you that you are in the sun?", [
        card("My skin gets warm.", true, "Yes. That is one thing that comes to us from the Sun."),
        card("I hear it hum.", false, "Listen well. The Sun is quiet. What does your skin say?"),
      ]),
      tryOut("Now open your eyes, with your back to the Sun. What else has come to you?", [
        card("I can see where I am.", true, "Yes. That is the other thing, and you need no lamp."),
        card(
          "I can smell the grass.",
          false,
          "The smell comes from the grass. What lets you see it?",
        ),
      ]),
      tell("Now you. Is it something you feel on your skin, or something you see by?"),
    ],
    [
      tell(
        "Another way: lay a thick blanket over one end of a wooden table outside. Leave the rest open.",
      ),
      tryOut("After an hour you feel the table top at both ends. What is different?", [
        card("It is cooler under the blanket.", true, "Yes. So something was kept out there."),
        card(
          "There is no difference.",
          false,
          "Try it on a sunny day. Put your hand flat on both.",
        ),
      ]),
      tryOut("Peep in at one corner. What else was kept out?", [
        card("It is dark there.", true, "Yes. So the blanket keeps out two different things."),
        card("It is noisy there.", false, "The blanket makes no noise. What can you not do there?"),
      ]),
      tell(
        "Now you. What would not happen under the blanket: would it not get warm, or not be bright?",
      ),
    ],
  ),
  lesson(
    "sci-row-of-names",
    "How do you keep a long row of names in the right order?",
    [
      tell(
        "Make a sentence. Each word begins with the same letter as a name, and the row stays the same.",
        "Many Very Early Mornings, Jabu Sings Under Nets",
        "the first word: the closest to the Sun",
      ),
      tryOut("Two words begin with an M. How do you know which name goes with which?", [
        card(
          "I count where the word stands.",
          true,
          "Yes. One is the first word, and the other is the fourth.",
        ),
        card("I guess.", false, "You need not guess. Count the words on your fingers."),
      ]),
      tell("Now you. Say the sentence, and put a name to each word. Which word do you need?"),
    ],
    [
      tell(
        "Another way: hold up eight fingers, with your thumbs folded in and your palms away from you.",
        "left little finger: the closest to the Sun",
        "then on, finger by finger, to the right",
      ),
      tryOut("You touch them one by one. On which hand is number five?", [
        card("on the right hand", true, "Yes. Four on the left, and then the far four begin."),
        card("on the left hand", false, "Count again. How many fingers are up on that hand?"),
      ]),
      tell(
        "Look up the row of names in your book. Give one to each finger, and say them without looking.",
      ),
      tell("Now you. Touch your way to the finger that you need. Who stands on each side of it?"),
    ],
  ),
  lesson(
    "sci-rot-or-melt",
    "An old newspaper and an apple core lie on the table. Where should each one go?",
    [
      tell(
        "Ask what can still be done with it.",
        "Can a factory make it into something new?",
        "Did it come from something alive, and will it rot away?",
        "Neither of the two? Then it goes to the dump.",
      ),
      tryOut("Where does the apple core go?", [
        card(
          "back to the garden, to rot",
          true,
          "Yes. Worms and tiny living things turn it into food for the soil.",
        ),
        card(
          "to a factory",
          false,
          "No factory can press a core into a new apple. What does it do by itself?",
        ),
      ]),
      tryOut("And the newspaper, if it is clean and dry?", [
        card(
          "to a factory that makes new paper",
          true,
          "Yes. It gets soaked and pressed, and is used again.",
        ),
        card("to the dump", false, "There it lies under the ground. But it can still be used."),
      ]),
      tell("Now you. Ask both questions. Could it be made new, could it rot, or neither?"),
    ],
    [
      tell(
        "Another way: bury it in your mind, and dig it up again after a year.",
        "a cabbage leaf: you find only dark soil",
        "a fork: it is still a fork",
      ),
      tryOut("What does the fork tell you?", [
        card("The garden cannot use it.", true, "Yes. So melt it, and make something new from it."),
        card(
          "It has to lie there longer.",
          false,
          "It would lie there when you are old. What else can be done with it?",
        ),
      ]),
      tryOut(
        "You find a greasy paper plate with a shiny layer on it. A factory does not want it. What now?",
        [
          card(
            "It has to go to the dump.",
            true,
            "Yes. It does not rot, and no factory has any use for it.",
          ),
          card(
            "It goes with the clean bottles.",
            false,
            "One dirty thing can spoil a whole bag. Keep it apart.",
          ),
        ],
      ),
      tell(
        "Now you. What would you find after a year? And if it is still there, who could use it?",
      ),
    ],
  ),
  lesson(
    "sci-far-from-shop",
    "You go hiking for five days, far from any shop. What goes into your bag?",
    [
      tell(
        "Ask three things about every food.",
        "Does it keep for days without a fridge?",
        "Can I cook it on one small fire?",
        "Does it feed the body, or make the pot taste good?",
      ),
      tryOut("Which one gets a yes three times?", [
        card("lentils", true, "Yes. They keep for months, and they cook in one pot."),
        card(
          "fresh mince",
          false,
          "It is good food, but on the second hot day it is not safe any more.",
        ),
        card("toffees", false, "They keep well. But can a body walk all day on toffees?"),
      ]),
      tell("Now you. Ask the three things. And who will eat it: somebody very small too?"),
    ],
    [
      tell(
        "Another way: follow the food on its journey, and see where it gets stuck.",
        "truck → store tent → pot → plate",
      ),
      tryOut("A crate of yoghurt goes on this journey in summer. Where does it get stuck?", [
        card(
          "in the store tent",
          true,
          "Yes. It is hot in there for days, and there is no fridge.",
        ),
        card("on the plate", false, "It never gets that far. Where does it have to wait?"),
      ]),
      tryOut("And a frozen pizza that arrives on a cold truck today?", [
        card("at the pot", true, "Yes. There is a fire, but there is no oven."),
        card(
          "on the truck",
          false,
          "The truck was cold, so it got that far. What do you need next?",
        ),
      ]),
      tell(
        "Now you. Send each food on this journey. Who waits at the plate, and can they grow strong on it?",
      ),
    ],
  ),
]);
