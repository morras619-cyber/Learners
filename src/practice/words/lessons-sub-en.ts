/**
 * DRAFT lessons for Geography, History, Economic and Management Sciences, Technology, Life Skills and
 * the arts, English, 1 January 2027. One lesson is one way of thinking (see kinds-sub.ts). The examples
 * are our own. A teacher must check each one.
 */
import { usualLesson } from "./kinds-sub";
import { ARTS_LESSONS_EN } from "./lessons-arts-en";
import { EMS_LESSONS_EN } from "./lessons-ems-en";
import { LIFE_LESSONS_EN } from "./lessons-life-en";
import { MORE_LESSONS_EN } from "./lessons-more-en";
import { SUB_MORE_EN } from "./lessons-sub-more-en";
import { SUB_THIRD_EN } from "./lessons-sub-third-en";
import { card, inOrder, mixed, tell, tryOut, type Card, type WordLesson } from "./lesson";

const see = (show: string[], say: string, cards: Card[]) => ({ ...tryOut(say, cards), show });

const money: WordLesson[] = [
  {
    kind: "sub-need-want",
    band: "4-7",
    when: usualLesson,
    prompt: "Heart pills for Ouma, or a gold watch for Themba?",
    steps: [
      tell(
        "Ask one thing each time: what happens if you never get it?",
        "it goes badly with you → a need",
        "life goes on well → a want",
      ),
      tryOut("The doctor gives Ouma heart pills. What happens if she never gets them?", [
        card("She becomes very ill", true, "Yes. She cannot go without them. That is a need."),
        card("She is a little bored", false, "Her heart depends on those pills. Try the other."),
      ]),
      tryOut("Themba sees a gold watch. What happens if he never gets it?", [
        card("His life goes on well", true, "Yes. It would be nice, and that is all: a want."),
        card("He becomes very ill", false, "A watch does not keep anybody healthy. Think again."),
      ]),
      tell(
        "There are two sorts of needs. Ask which one comes first.",
        "without it you cannot stay alive → primary need",
        "without it, every day gets hard → secondary need",
      ),
      tell("Now your question. Say about each thing: what happens without it?"),
    ],
    another: [
      tell(
        "Another way: you pack for a camp in winter. You have one small bag.",
        "first into the bag → needs",
        "stays behind → wants",
      ),
      tryOut("There is room for one more thing. What goes in?", [
        card("your glasses", true, "Yes. Without them you cannot see the path well."),
        card("the music speaker", false, "Nobody is worse off without music for a while."),
      ]),
      tryOut("The bag is too heavy. What goes out first?", [
        card("the box with toys", true, "Yes. You would miss them, but you are fine without them."),
        card(
          "the soap",
          false,
          "You must wash your hands before you eat. What can you do without?",
        ),
      ]),
      tell("Now pack the things in your question. What goes in first?"),
    ],
  },
  {
    kind: "sub-made-stage",
    band: "4-7",
    prompt: "A clay pot on a shelf: what was it before?",
    steps: [
      tell(
        "Follow a thing back to where it began. Did somebody change it on the way?",
        "nobody has changed it yet → primary",
        "worked into something new → manufactured (secondary)",
      ),
      tryOut("A potter digs clay out of the river bank. Is anything changed yet?", [
        card("No, it is as it came", true, "Yes. It was only dug up. Nobody has worked on it yet."),
        card("Yes, it is a new thing", false, "Digging up does not make a new thing. Look again."),
      ]),
      inOrder("Put the journey of the pot in order.", [
        card("clay in the river bank", true, "Yes. This is where it begins."),
        card(
          "a wet pot on the wheel",
          true,
          "Yes. Work makes it into something new.",
          "Dig first.",
        ),
        card("a hard pot from the oven", true, "Yes. Heat changes it again.", "Shape it first."),
        card("a painted pot in the shop", true, "Yes. Now it is ready.", "Bake it first."),
      ]),
      tell(
        "Each step puts work in, so the price goes up. What is added is the difference.",
        "clay R5 → pot R60",
        "60 - 5: R55 of value added",
      ),
      tell("Now your question. What was it before, and who changed it?"),
    ],
    another: [
      tell(
        "Another way: play the film backwards. See if there is an earlier thing.",
        "pot ← wet pot ← clay ← the earth",
      ),
      tryOut("Which of these can go back one more step?", [
        card("a window pane", true, "Yes. Before, it was sand. Somebody melted it."),
        card("sand on the beach", false, "Nobody made the sand. Here the film is at its start."),
      ]),
      see(
        ["cane R10 → basket R90 → painted basket R110"],
        "Look at the two arrows. Where does the price jump most?",
        [
          card("from cane to basket", true, "Yes. R80 more: that is where most work goes in."),
          card("at the painting", false, "That is R20 more. Work out the other jump as well."),
        ],
      ),
      tell("Now play your question backwards. Where does it begin?"),
    ],
  },
  {
    kind: "sub-money-way",
    band: "4-7",
    when: usualLesson,
    prompt: "A bicycle shop: what does each amount of money do?",
    steps: [
      tell(
        "Ask first: does money move now, or does the shop have or owe something?",
        "money moves → in or out",
        "no money moves → owns or owes",
      ),
      tryOut("A customer pays R80 for a tyre. Which way does the money go?", [
        card("into the shop", true, "Yes. Money that comes in is income."),
        card("out of the shop", false, "Follow the R80. Who has it in the end?"),
      ]),
      tryOut("The shop pays for a new lock. Which way does the money go now?", [
        card("out of the shop", true, "Yes. Money that goes out is an expense (expenditure)."),
        card("into the shop", false, "The shop is the one that pays. Follow the money again."),
      ]),
      tryOut("The shop has a pump, and owes R500 to a friend. Which one is a liability?", [
        card("the R500", true, "Yes. What you owe is a liability. What you own is an asset."),
        card("the pump", false, "The pump belongs to the shop. That is an asset."),
      ]),
      tell(
        "Now put two together. What you owe comes off what you own.",
        "own R3 000, owe R500 → net worth R2 500",
        "more goes out than comes in → a loss",
      ),
      tell("Now your question. Does money move in or out, or is it owned or owed?"),
    ],
    another: [
      tell(
        "Another way: draw the shop as a house with two doors and two lists.",
        "front door: money comes in",
        "back door: money goes out",
        "list 1: this is ours",
        "list 2: we must still pay this",
      ),
      tryOut("A helper gets her pay on Friday. Where do you draw that?", [
        card("at the back door", true, "Yes. That money leaves the house."),
        card("on list 1", false, "The shop does not keep it. Somebody walks out with it."),
      ]),
      tryOut("Six bicycles stand there and are not sold yet. Where do they go?", [
        card("on list 1", true, "Yes. They belong to the shop."),
        card("at the front door", false, "Nobody paid for them yet. So no money came in."),
      ]),
      tell("Now draw your question: which door, or which list?"),
    ],
  },
];

const places: WordLesson[] = [
  {
    kind: "sub-farm-kind",
    band: "4-7",
    prompt: "Farm A has two goats and Farm B has a dairy. What is each farm for?",
    steps: [
      tell(
        "Do not look at the animal or the plant. Ask who gets most of the food.",
        "mostly the family → subsistence farming",
        "mostly people who buy → commercial farming",
      ),
      tryOut("Farm A: the family drinks the milk of its own goats. Who gets the food?", [
        card("the family", true, "Yes. So this is subsistence farming."),
        card("people who buy", false, "Nobody pays for this milk. Who drinks it?"),
      ]),
      tryOut("Farm B: a lorry fetches the milk each morning. Who gets it?", [
        card("people who buy", true, "Yes. So this is commercial farming."),
        card("only one family", false, "One family cannot drink a lorry full of milk."),
      ]),
      tell(
        "Size is a clue too. If you sell a lot, you need big fields and machines.",
        "a little left over and sold → still mostly for the family",
      ),
      tell("Now your question. Who gets most of the food?"),
    ],
    another: [
      tell(
        "Another way: draw arrows from the field. A thick arrow means a lot of food.",
        "field ==> own kitchen",
        "field --> a neighbour",
      ),
      tryOut("Look at the thick arrow. What kind of farm did I draw?", [
        card("a subsistence farm", true, "Yes. Most of the food stays at home."),
        card("a commercial farm", false, "You looked at the thin arrow. Follow the thick one."),
      ]),
      tryOut("Ten lorries with cabbages leave a field. Where does the thick arrow go?", [
        card("to the market", true, "Yes. That food is for people who buy."),
        card("to the farmer's pot", false, "That is a lot of cabbage for one pot!"),
      ]),
      tell("Now draw the thick arrow in your question. Where does it go?"),
    ],
  },
  {
    kind: "sub-before-after",
    band: "4-7",
    prompt: "A hillside slides down: what came before it, and what came after it?",
    steps: [
      tell(
        "Draw the disaster in the middle of a line. Then ask: before it, or after it?",
        "cause → the hill slides → effect",
      ),
      tryOut("The soil was wet and heavy after ten days of rain. Where on the line?", [
        card("before it", true, "Yes. It helped to make the hill slide: a cause."),
        card("after it", false, "First the soil was wet. What happened then?"),
      ]),
      tryOut("The clinic cannot be reached any more. Where on the line?", [
        card("after it", true, "Yes. It is a result: an effect."),
        card("before it", false, "Did the hill slide because of the clinic? Turn it round."),
      ]),
      tryOut("In a dry year people plant trees on the slope. What are they doing?", [
        card("getting ready", true, "Yes. Preparing comes before. It makes the harm smaller."),
        card("helping afterwards", false, "Nothing has slid yet. Look when they plant."),
      ]),
      tell("After a disaster people respond: they help now, and then they build up again."),
      tell("Now your question. Put each answer on the line: before, or after?"),
    ],
    another: [
      tell(
        "Another way: be a reporter. You ask three questions.",
        "1  What made it happen?",
        "2  What did it do to people and land?",
        "3  What can people do about it?",
      ),
      tryOut("A farmer says: 'My fence is gone and my cows ran away.' Which question is that?", [
        card("question 2", true, "Yes. He tells what it did to him."),
        card("question 1", false, "A broken fence does not make a hill slide."),
      ]),
      tryOut("A woman says: 'We moved the clinic to safer ground.' Which question is that?", [
        card("question 3", true, "Yes. That is what people did about it."),
        card("question 2", false, "The hill did not do that. People chose to do it."),
      ]),
      tell("Now be the reporter. Which of the three does your question ask?"),
    ],
  },
  {
    kind: "sub-place-numbers",
    band: "4-7",
    prompt: "Where on the world map is 20° N, 50° W?",
    steps: [
      tell(
        "Two lines have the number 0. You count away from them.",
        "from the equator: up (N) or down (S) → latitude",
        "from Greenwich: right (E) or left (W) → longitude",
      ),
      tryOut("Look at the first part: 20° N. Which way from the equator?", [
        card("up", true, "Yes. N is north, to the top of the map."),
        card("down", false, "Down is S, to the south. Which letter do you see?"),
      ]),
      tryOut("And the second part: 50° W. Which way from Greenwich?", [
        card("to the left", true, "Yes. W is west, to the left of the map."),
        card("to the right", false, "Right is E, to the east. Which letter do you see?"),
      ]),
      tell(
        "The letter says which half of the Earth. Half of the Earth is a hemisphere.",
        "N or S → first half you name",
        "E or W → second half you name",
        "the number → how far from 0",
      ),
      tell("Now your question. First N or S, then E or W, and then the numbers."),
    ],
    another: [
      tell(
        "Another way: stand where the two lines cross, in the sea next to Africa.",
        "here you stand: 0°, 0°",
      ),
      tryOut("You sail to Brazil, at 10° S, 36° W. How do you go?", [
        card("down and left", true, "Yes. South is down, west is left."),
        card("up and right", false, "That way you reach Africa. Read the letters again."),
      ]),
      tryOut("One ship is at 15° E, another at 60° E. Which one went furthest from you?", [
        card("the one at 60°", true, "Yes. A bigger number is further from the line."),
        card("the one at 15°", false, "Count from 0. Which number do you reach last?"),
      ]),
      tell("Now walk from 0°, 0° to the place in your question."),
    ],
  },
  {
    kind: "sub-read-key",
    band: "4-7",
    prompt: "Zola's map has two small triangles next to a wavy line. What is there?",
    steps: [
      tell(
        "A map has a small box that explains its signs. Look there first.",
        "KEY",
        "^ = hut",
        "~ = stream",
        "+ = gate",
      ),
      see(["KEY   ^ = hut   ~ = stream   + = gate"], "What does the triangle ^ stand for?", [
        card("a hut", true, "Yes. The key says so."),
        card("a mountain", false, "It looks like one. But what does the key say?"),
      ]),
      see(["KEY   ^ = hut   ~ = stream   + = gate", "MAP   ^ ^ ~ ~ ~   +"], "What is at ~ ?", [
        card("a stream near two huts", true, "Yes. You read each sign with the key."),
        card("a gate near two huts", false, "A gate is + on this map. Look at the key again."),
      ]),
      tell(
        "On each map the signs can be different. So you begin with the key each time.",
        "a tiny picture: a ship",
        "a letter: T",
        "a colour: red",
        "a dot that stands for many things",
      ),
      tell("Now your question. Find the sign in the key, and then on the map."),
    ],
    another: [
      tell(
        "Another way: draw a map of your classroom for a friend.",
        "draw: 1 door, 6 desks, 1 bin",
      ),
      tryOut("You draw a small square for a desk. What must you write for your friend?", [
        card("square = desk", true, "Yes. Without that your friend must guess."),
        card("my map", false, "That is a name for the map. It does not explain the square."),
      ]),
      tryOut("Your friend sees six squares near the window. What does your friend know?", [
        card("Six desks stand there", true, "Yes. Each square is one desk."),
        card("Six windows are open", false, "Look at what you wrote: square = desk."),
      ]),
      tell("Now be the friend. What did the one who made your map write in the key?"),
    ],
  },
  {
    kind: "sub-read-graph",
    band: "4-7",
    prompt: "A bar graph shows the visitors to a museum. What does it tell you?",
    steps: [
      tell(
        "First read the name and the sides. What was counted?",
        "name: visitors to the museum",
        "side: the months",
        "length of the bar: how many",
      ),
      see(
        ["March  ■■  20", "April  ■■■■■■  60", "May    ■■■  30"],
        "Which month had the most visitors?",
        [
          card("April", true, "Yes. It has the longest bar."),
          card("March", false, "That is the shortest bar. Put your finger on the ends."),
        ],
      ),
      see(
        ["March  ■■  20", "April  ■■■■■■  60", "May    ■■■  30"],
        "How many more came in April than in May?",
        [
          card("30 more", true, "Yes. 60 - 30. 'How many more' is the gap between the bars."),
          card("90 more", false, "That is both months together. Look for the gap."),
        ],
      ),
      tell(
        "Other graphs work like this too.",
        "a line that goes up fast → a lot is added in a short time",
        "a slice of a circle → a share of everything",
        "climate graph: bars for rain, a line for temperature",
      ),
      tell("Now your question. What was counted, and what do you see?"),
    ],
    another: [
      tell(
        "Another way: tell the graph as a story, from left to right.",
        "water in the tank",
        "Mon 50 litres   Tue 45 litres   Wed 10 litres",
      ),
      see(
        ["Mon 50 litres   Tue 45 litres   Wed 10 litres"],
        "What is the story from Tuesday to Wednesday?",
        [
          card("A lot of water left the tank", true, "Yes. It went down by 35 litres in one day."),
          card("It rained hard", false, "Then there would be more in the tank. Is there?"),
        ],
      ),
      see(
        ["Mon 50 litres   Tue 45 litres   Wed 10 litres"],
        "Kea says: 'On Wednesday it was empty.' Is that so?",
        [
          card("No, 10 litres were left", true, "Yes. Say only what the graph shows."),
          card("Yes, it is the smallest", false, "The smallest is not nothing. Read the number."),
        ],
      ),
      tell("Now tell the story of your graph. Which answer fits that story?"),
    ],
  },
  {
    kind: "sub-per-share",
    band: "4-7",
    prompt: "Two farms have 60 sheep each. Where do the sheep stand closer together?",
    steps: [
      tell(
        "First share everything into pieces of the same size. Then you can compare.",
        "Farm A: 60 sheep on 10 hectares",
        "Farm B: 60 sheep on 3 hectares",
      ),
      see(["Farm A: 60 sheep on 10 hectares"], "How many sheep are on each hectare of Farm A?", [
        card("six", true, "Yes. 60 ÷ 10 = 6."),
        card("six hundred", false, "You made it more. Share the 60 sheep over 10 pieces."),
      ]),
      see(["A: 6 on each", "B: 60 ÷ 3 = 20 on each"], "Where do they stand closer together?", [
        card("on Farm B", true, "Yes. More sheep on each piece: a higher density."),
        card("on both the same", false, "They have the same sheep, but not the same land."),
      ]),
      tell(
        "'Per 1 000 people' works the same way. Make groups of 1 000 first.",
        "8 000 people → 8 groups",
        "16 babies ÷ 8 groups = 2 per 1 000",
      ),
      tell("Now your question. What must you share, and over how many pieces?"),
    ],
    another: [
      tell(
        "Another way: two small farms, six sheep each. Draw a box for a hectare and a dot for a sheep.",
        "A   |..|..|..|",
        "B   |......|",
      ),
      see(["A   |..|..|..|", "B   |......|"], "Which box is fuller?", [
        card("the box of B", true, "Yes. The same six dots must fit into one box."),
        card("a box of A", false, "Count the dots in one box only."),
      ]),
      tryOut("B gets two more boxes, and no more sheep. What happens in each box?", [
        card("fewer dots", true, "Yes. More room and the same sheep: less crowded."),
        card("more dots", false, "No new sheep came. They spread out over three boxes."),
      ]),
      tell("Now draw your question. How many boxes, and how many dots in each?"),
    ],
  },
  {
    kind: "sub-water-down",
    band: "4-7",
    prompt: "A stick falls into a river from a bridge. Who sees it next?",
    steps: [
      tell(
        "A river runs from high land to low land. Follow it with your finger.",
        "high slopes → valley → flat land → sea",
      ),
      tryOut("There are two more bridges. At which one will the stick come past?", [
        card("the lower bridge", true, "Yes. The water takes it along, down the river."),
        card("the higher bridge", false, "Then water would have to run up a hill."),
      ]),
      inOrder("Put the journey of the stick in order.", [
        card("a small stream on the slope", true, "Yes. Here it is high."),
        card("the big river in the valley", true, "Yes. The stream runs into it.", "Begin high."),
        card("the sea", true, "Yes. Lower than this it cannot go.", "What comes before that?"),
      ]),
      tell(
        "Small rivers run into bigger ones. What is in the small one goes along.",
        "stream + stream + stream → river",
      ),
      tell("Now your question. Where is it high, where is it low, and who is further down?"),
    ],
    another: [
      tell(
        "Another way: crumple a sheet of paper and open it a little. Those are your mountains.",
        "where a fold begins, high up → source",
        "a small fold that joins a big one → tributary",
        "where the big fold ends → mouth",
        "all paper whose water reaches the big fold → catchment area",
      ),
      tryOut("You drip water on it. Where does the water come together?", [
        card("in the folds", true, "Yes. Each fold collects the water from its own sides."),
        card("on the tops", false, "Try it with three drops. Do they stay up there?"),
      ]),
      tryOut("You put ink in one fold, high up. Where do you see it a little later?", [
        card("lower in that fold", true, "Yes. It goes along with the water."),
        card("in all the folds", false, "It cannot climb over the tops to the other side."),
      ]),
      tell("Now find the fold in your question. Which way does the water run?"),
    ],
  },
];

const past: WordLesson[] = [
  {
    kind: "sub-source-tells",
    band: "4-7",
    prompt: "You find a cinema ticket from 1962. What can it tell you?",
    steps: [
      tell(
        "Work like a detective. First say what you see, and only then what it means.",
        "I see ... → so I know ... → but I cannot know ...",
      ),
      see(["BOKDORP CINEMA   1962   Seat 14   20 cents"], "What do you see on the ticket itself?", [
        card("what a seat cost", true, "Yes. 20 cents. It is printed there."),
        card("if the film was good", false, "Look on the ticket. Does it say that?"),
      ]),
      see(["BOKDORP CINEMA   1962   Seat 14   20 cents"], "So what do you know about Bokdorp?", [
        card("It had a cinema in 1962", true, "Yes. You got that from what you see."),
        card("Everybody went every week", false, "One ticket cannot tell you about everybody."),
      ]),
      tell(
        "No source tells everything. Ask who made it, when, and what it leaves out.",
        "the ticket: the price, not the film",
      ),
      tell("Now your question. What do you see or read, and what follows from that?"),
    ],
    another: [
      tell(
        "Another way: it is the year 2150. Somebody digs up your school bag.",
        "a lunch tin, a pen, a bus card",
      ),
      tryOut("What can that person say about us?", [
        card(
          "This child probably took a bus",
          true,
          "Yes. The bus card points to that, for this one child.",
        ),
        card("All children liked pap", false, "Nothing in the bag shows that."),
      ]),
      tryOut("That person wants to know more about us. What helps best?", [
        card("finding other things too", true, "Yes. Then one thing can support another."),
        card("making up the rest", false, "A guess is not a trace of the past."),
      ]),
      tell("Now dig up the source in your question. What does it really show?"),
    ],
  },
];

const technology: WordLesson[] = [
  {
    kind: "sub-stiff-shape",
    band: "4-7",
    when: usualLesson,
    prompt: "A shelf hangs down and a lamp falls over. What makes them stand firm?",
    steps: [
      tell(
        "Push a corner of four sticks that are tied together. Then do it with three.",
        "four sides → leans over",
        "three sides → keeps its shape: triangulation",
      ),
      tryOut("A shelf on the wall hangs down in front. What can you put under it?", [
        card("a slanting stick", true, "Yes. Wall, shelf and stick now make a triangle."),
        card("a longer shelf", false, "That hangs down even more. Make a shape with three sides."),
      ]),
      tell(
        "Thin sheets bend easily. Give them another shape.",
        "rolled up → tubing",
        "bent into ridges or corners → folding",
      ),
      tryOut("A lamp on a thin pole falls over. What helps most?", [
        card("a wide, heavy foot", true, "Yes. Wide and heavy at the bottom: it stays standing."),
        card("a heavy lampshade", false, "Now the weight is at the top. It falls sooner."),
      ]),
      tell("Now your question. Does it lean, does it bend, or does it fall over?"),
    ],
    another: [
      tell(
        "Another way: test it. You need two books, one sheet of paper and a coin.",
        "book   ______   book",
      ),
      tryOut("The paper lies flat over the gap. You put the coin on it. What happens?", [
        card("The paper sags", true, "Yes. Flat paper has nothing to hold it up."),
        card("It stays straight", false, "Try it. The coin pulls the middle down."),
      ]),
      tryOut("Bend both long edges of the paper up, like a gutter. And now?", [
        card("It carries the coin", true, "Yes. The same paper, but another shape."),
        card("It is just as weak", false, "Try it. The edges that stand up do the work."),
      ]),
      tell("Now look for the shape in your question. What does that shape do?"),
    ],
  },
];

const art: WordLesson[] = [
  {
    kind: "sub-eye-art",
    band: "4-7",
    prompt: "One duck in a row of ducks wears a hat. What do your eyes do?",
    steps: [
      tell(
        "Look at a picture and watch your own eyes.",
        "they jump to one thing → emphasis",
        "they see the same again and again → repetition",
        "both sides feel equally heavy → balance",
      ),
      tryOut("Nine ducks are plain. One wears a hat. Where do your eyes go first?", [
        card("to the hat", true, "Yes. The artist gives that duck emphasis."),
        card("to the last duck", false, "Close your eyes and look once more. What calls you?"),
      ]),
      tryOut("Now there are ten ducks without hats. What do you see?", [
        card("the same, ten times", true, "Yes. That is repetition. It makes a pattern."),
        card("one thing that calls", false, "No duck is different now. Look at the whole row."),
      ]),
      tell(
        "There are more words for what you see.",
        "two things differ a lot → contrast",
        "the sizes fit each other → proportion",
        "all the parts belong together → unity, harmony",
      ),
      tell("Now your question. What do your eyes do? Then look for the word."),
    ],
    another: [
      tell("Another way: change the picture in your mind, and see what is gone."),
      tryOut("Put your hand over the duck's hat. What is different now?", [
        card("nothing calls you", true, "Yes. So the hat made the emphasis."),
        card("the ducks are bigger", false, "Your hand changes no sizes. What did the hat do?"),
      ]),
      tryOut("Fold a drawing of a face down the middle. What do the halves do?", [
        card("they match", true, "Yes. We call that symmetry."),
        card("they fight", false, "Look at the eyes: one on this side, one on that side."),
      ]),
      tell("Now change one thing in your question. What does the picture lose?"),
    ],
  },
  {
    kind: "sub-art-element",
    band: "4-7",
    prompt: "An artist draws an old rope. What can you notice about it?",
    steps: [
      tell(
        "Ask one question about the drawing at a time.",
        "Where does it run? → line",
        "What is it like to touch? → texture",
        "How light or dark is it? → value, or tone",
        "What is its outside edge? → shape",
        "Which red, blue or green is it? → colour",
      ),
      tryOut("The rope looks prickly. Which question did you answer?", [
        card("What is it like to touch?", true, "Yes. That is the texture."),
        card("How light is it?", false, "Prickly says nothing about light. Touch it in your mind."),
      ]),
      tryOut("The rope goes round in a long curl. Which question is that?", [
        card("Where does it run?", true, "Yes. Your finger can follow the line."),
        card("What is it like to touch?", false, "You do not feel the curl. You follow it."),
      ]),
      tell(
        "Two more things to look for.",
        "the open part around the rope → space",
        "thick, with sides → form",
      ),
      tell("Now your question. Which of these questions does it answer?"),
    ],
    another: [
      tell("Another way: close your eyes. A friend tells you about artworks."),
      tryOut("'It gets darker and darker to one side.' What is your friend telling you?", [
        card("light and dark: value", true, "Yes. You can see the shadow in your mind."),
        card("what you can touch: texture", false, "Your friend did not touch anything."),
      ]),
      tryOut("'It has a front, a side and a top, like a box.' What is that?", [
        card("full, not flat: form", true, "Yes. A shape cut from paper is thin: it has no side."),
        card(
          "flat, with an edge: shape",
          false,
          "Something flat has no side to look at. This one has.",
        ),
      ]),
      tell("Now read your question with your eyes closed. What do you see or feel?"),
    ],
  },
  {
    kind: "sub-note-beats",
    band: "4-7",
    when: usualLesson,
    prompt: "A minim and two quavers: how many beats is that?",
    steps: [
      tell(
        "Begin with the longest note. Each next name lasts half as long.",
        "semibreve → minim → crotchet → quaver → semiquaver",
      ),
      tryOut("A semibreve lasts four crotchet beats. How long does the next one, a minim, last?", [
        card("two beats", true, "Yes. Half of four. Now halve again for the next one."),
        card("eight beats", false, "That is double. The next one is shorter."),
      ]),
      tryOut("So a quaver is half a beat. How many beats are a minim and two quavers?", [
        card("three beats", true, "Yes. 2 + ½ + ½ = 3. Clap it."),
        card("four beats", false, "Work out ½ + ½ first. Then add the minim."),
      ]),
      tell(
        "A dot adds half of the note itself.",
        "just to practise, 10 beats with a dot: 10 + 5 = 15",
      ),
      tell("Now write the beats above each note in your question, and add or compare."),
    ],
    another: [
      tell(
        "Another way: cut a strip of paper. The whole strip is a semibreve.",
        "|---- semibreve ----|",
      ),
      tryOut("Fold it in two. What is one half?", [
        card("a minim", true, "Yes. Two of them are as long as the whole strip."),
        card("a quaver", false, "That one is much shorter. You folded only once."),
      ]),
      tryOut("Fold again. Each part is a crotchet now. How many lie next to each other?", [
        card("four parts", true, "Yes. And if you fold once more, you get the quavers."),
        card("two parts", false, "You folded twice. Open the strip and count."),
      ]),
      tell("Now lay the notes of your question on the strip. How long are they?"),
    ],
  },
];

/** The same thinking for both grade bands: only the last words differ. */
const shared = (band: WordLesson["band"]): WordLesson[] => [
  {
    kind: "sub-where-from",
    band,
    prompt: "Where does a straw hat come from?",
    steps: [
      tell("Go back one step at a time. What was it before?", "straw hat → dry grass → a plant"),
      tryOut("This comb is made of horn. What gave the horn?", [
        card("an animal", true, "Yes. The horn grew on an animal's head."),
        card("a plant", false, "Horn does not grow on a stem. What has horns?"),
      ]),
      tell(
        "So there are three places to begin.",
        "it grew → a plant",
        "a living body gave it → an animal",
        "it never lived and was dug up → the earth",
      ),
      tell("Now your question. Go back step by step. Where does it begin?"),
    ],
    another: [
      tell(
        "Another way: play yes or no.",
        "Did it grow on a plant, or as part of one?",
        "Did it come from something with eyes and a mouth?",
        "Is it like stone, dug out of the ground?",
      ),
      tryOut("A fish finger. Which question gets a yes?", [
        card("It came from something with eyes", true, "Yes. It was once a fish in the sea."),
        card("It grew on a plant", false, "Look past the crumbs. What is inside?"),
      ]),
      tryOut("Rooibos tea. Which question gets a yes?", [
        card("It grew", true, "Yes. The tea was once part of a bush."),
        card("It was dug up", false, "Tea is not under the ground. Look inside the bag."),
      ]),
      tell("Now ask the three questions about your answers. Where is the yes?"),
    ],
  },
  {
    kind: "sub-dirty-what",
    band,
    prompt: "A machine roars all night next to the houses. What does it spoil?",
    steps: [
      tell(
        "Ask: what is spoilt now?",
        "what we breathe → air",
        "dams and the sea → water",
        "the ground → land",
        "peace and quiet → noise",
      ),
      tryOut("The machine roars all night. What is spoilt?", [
        card("the quiet", true, "Yes. That is noise pollution."),
        card("the ground", false, "Nothing lies on the ground. What do people hear?"),
      ]),
      tryOut("Somebody lets paraffin run into a dam. What is spoilt?", [
        card("what fish swim in", true, "Yes. So the water is dirty."),
        card("what we breathe", false, "Where does the paraffin go? Look in the dam."),
      ]),
      tell("Now your question. What is clean first, and dirty after that?"),
    ],
    another: [
      tell(
        "Another way: who feels it first?",
        "fish and frogs → water",
        "noses and lungs → air",
        "ears → noise",
        "bare feet → land",
      ),
      tryOut("Somebody breaks bottles in the park. Who feels it first?", [
        card("bare feet", true, "Yes. So the land is dirty."),
        card("fish and frogs", false, "There is no pond in the story. Who walks there?"),
      ]),
      tryOut("A fire of old shoes stinks. Who feels it first?", [
        card("noses and lungs", true, "Yes. So the air is dirty."),
        card("ears", false, "You can hear a fire. But what does the stink do?"),
      ]),
      tell("Now your question. Who or what feels it first?"),
    ],
  },
];

const older: WordLesson[] = [
  {
    kind: "sub-germ-road",
    band: "4-7",
    prompt: "Bongani has a cold. How does it get to his sister?",
    steps: [
      tell(
        "Germs cannot walk. They need a road to the next body. Find that road.",
        "sick body → road → next body",
      ),
      tryOut("Bongani coughs in his hand and lends his sister a pen. What is the road?", [
        card("hand, pen, hand", true, "Yes. And then her hand goes to her mouth."),
        card("the pen's ink", false, "The ink stays in the pen. What did he touch before the pen?"),
      ]),
      tell(
        "Germs use these roads. Each illness has its own road. It does not use them all.",
        "air that somebody breathed out",
        "hands, and what hands touch",
        "dirty water, and food",
        "insects",
      ),
      tryOut("Ma puts fresh food on the table. Flies are near. How do you close that road?", [
        card("cover it before they land", true, "Yes. Now the flies cannot bring germs to it."),
        card("wait until they land", false, "Then the germs are on it already. What comes first?"),
      ]),
      tell("Now your question. Which road is it, and what closes that road?"),
    ],
    another: [
      tell(
        "Another way: play that germs are dust. Put a pinch of flour or chalk dust on one hand.",
        "play for five minutes, then look round",
      ),
      tryOut("Where do you find the dust now?", [
        card("on all I touched", true, "Yes. With germs it is the same, but you see nothing."),
        card("only on my hand", false, "You opened a door and took a cup. Look there too."),
      ]),
      tryOut("You sneeze with that dust on your hand, near a friend. Who gets some?", [
        card("the friend too", true, "Yes. It flies through the air in tiny bits."),
        card("nobody", false, "See it in your mind: a white cloud. Where does it land?"),
      ]),
      tell("Now think of the dust in your question. Where does it go, and what stops it?"),
    ],
  },
  {
    kind: "sub-careful-use",
    band: "4-7",
    prompt: "People fetch firewood from a small bush. Will there be wood for their children?",
    steps: [
      tell(
        "Compare two speeds: how fast it comes back, and how fast people take it.",
        "we take less than comes back → it lasts (sustainable)",
        "we take more than what comes back → it runs out",
      ),
      tryOut("Ten trees grow up each year. People chop thirty. What happens to the bush?", [
        card("it gets smaller", true, "Yes. Each year there are twenty fewer."),
        card("it stays the same", false, "Ten come and thirty go. Work out the difference."),
      ]),
      tryOut("What can people do so that there is always wood?", [
        card("chop ten a year at most", true, "Yes. Then the bush can keep up."),
        card("chop faster now", false, "Then it runs out sooner. Look at the two speeds."),
      ]),
      tell(
        "Some things are not used up, but spoilt. That harms the next user as well.",
        "dirty, bare or broken → harm",
        "little, clean and looked after → care",
      ),
      tell("Now your question. Will there be enough, and will it be clean, in years to come?"),
    ],
    another: [
      tell(
        "Another way: think of a jar with 20 sweets. Every evening Ma puts two in.",
        "+ 2 each evening",
      ),
      tryOut("You eat five every day. What do you see after a week?", [
        card("the bottom of the jar", true, "Yes. You take faster than Ma can fill."),
        card("a full jar", false, "Two come in and five go out. Try it with beans."),
      ]),
      tryOut("How many can you eat every day, for the rest of the year?", [
        card("two", true, "Yes. Then the jar never gets empty."),
        card("six", false, "Ma puts only two in. What is left then?"),
      ]),
      tell("Now find the jar in your question. What goes in, and what goes out?"),
    ],
  },
  {
    kind: "sub-reuse",
    band: "4-7",
    prompt: "Three things happen to old shoes. What is each one called?",
    steps: [
      tell(
        "Ask what happens to the thing itself.",
        "same thing, used once more → reuse",
        "same thing, made whole → repair",
        "the thing is gone, only its material is used → recycle",
        "take less of it from the start → reduce",
      ),
      tryOut("A flower grows in an old boot. What happened to the boot?", [
        card("It is still a boot", true, "Yes. It only has another job. That is reuse."),
        card("It was melted down", false, "You can still see the boot. Nothing melted."),
      ]),
      tryOut("A factory grinds old soles and makes a mat for a playground. And now?", [
        card("The soles are gone", true, "Yes. No sole is left, only its rubber."),
        card("The soles are whole", false, "They were ground. Can you still wear them?"),
      ]),
      tell("Now your question. Is it still the same thing, made whole, or something new?"),
    ],
    another: [
      tell(
        "Another way: ask who does the work.",
        "I use it again → reuse",
        "I, or somebody, mend it → repair",
        "a factory breaks it down first → recycle",
      ),
      tryOut("Ntombi glues the heel back onto her shoe. Who works, and at what?", [
        card("she mends her own shoe", true, "Yes. That is repair."),
        card("a factory makes mats", false, "No factory is needed for a bit of glue."),
      ]),
      tryOut("Her sister plays shop with the empty shoe box. What is that?", [
        card("the same box, a new job", true, "Yes. That is reuse."),
        card("a new box", false, "Nobody made a box. She took the one that was there."),
      ]),
      tell("Now your question. Who does the work, and what comes out?"),
    ],
  },
];

const young: WordLesson[] = [
  {
    kind: "sub-germ-road",
    band: "1-3",
    when: usualLesson,
    prompt: "Mia has a cold. How do the germs get to you?",
    steps: [
      tell(
        "Germs ride along on hands and things.",
        "hand → pencil → hand → mouth",
        "a cough or sneeze → the air → your nose",
        "So each one drinks from a cup of their own.",
      ),
      tryOut("Mia wipes her nose. Then she lends you her pencil. Where do the germs go?", [
        card("along to me", true, "Yes. From her hand to the pencil, and then to you."),
        card("up to the Moon", false, "They stay on what she touched. Who has it now?"),
      ]),
      tryOut("What can Mia do before she lends you the pencil?", [
        card("wash her hands with soap", true, "Yes. Soap takes most germs off."),
        card("hide her hands", false, "The germs are still on them. What takes them off?"),
      ]),
      tell("Now your question. Where are the germs, and what stops them?"),
    ],
    another: [
      tell("Another way: play that germs are red paint. One finger is full of paint."),
      tryOut("You touch the door, your nose and your bread. Where is the paint?", [
        card("on all three", true, "Yes. Germs do that too."),
        card("only on the door", false, "What else did your finger touch?"),
      ]),
      tryOut("You want no paint on your bread. What comes first?", [
        card("soap and water, then bread", true, "Yes. First clean, and then you take it."),
        card("bread, then soap and water", false, "Then the paint is on the bread already."),
      ]),
      tell("Now your question. Where would you see the paint?"),
    ],
  },
  {
    kind: "sub-water-care",
    band: "1-3",
    prompt: "Zinzi fills a glass and looks out of the window. What does the water do?",
    steps: [
      tell("Look at the water. Does it do a job, or does it just run away?"),
      tryOut("The glass is full, but water still runs. What is that water doing?", [
        card("nothing", true, "Yes. It helps nobody. That is waste."),
        card("a job", false, "Who drinks it? Who uses it? Look again."),
      ]),
      tryOut("Ma rinsed rice in a bowl. What can that water still do?", [
        card("help a tree", true, "Yes. Now it does two jobs. That saves water."),
        card("just run away", false, "Then it has only one job. Who is thirsty outside?"),
      ]),
      tell("Now your question. Does the water do a job, or does it run away?"),
    ],
    another: [
      tell("Another way: some children carry their water home. Play that you do too."),
      tryOut("How much do you take out each time?", [
        card("just what I need", true, "Yes. Then you need not walk again so soon."),
        card("lots, for fun", false, "Oh, then you must carry it home again!"),
      ]),
      tryOut("There is a hole in your bucket. What do you do?", [
        card("mend it today", true, "Yes. A small hole loses a lot of water."),
        card("leave it", false, "How much is left when you get home?"),
      ]),
      tell("Now your question. What would you do if you had to carry the water?"),
    ],
  },
  {
    kind: "sub-safe-water",
    band: "1-3",
    prompt: "There is water in an old bath outside. May we drink it?",
    steps: [
      tell(
        "Do not only look at the water. Ask: where has it been?",
        "boiled by a grown-up, and kept shut → safe",
        "from a river, even when shut → not safe",
        "anything can get in → not safe",
        "not sure? → ask a grown-up",
      ),
      tryOut("The old bath stands outside. What can get into it?", [
        card("dust and insects", true, "Yes. So we do not drink from it."),
        card("nothing at all", false, "It is open on top. Look up!"),
      ]),
      tryOut("A jug has a lid. What does the lid do?", [
        card("it keeps dust out", true, "Yes. So the water stays clean."),
        card("it makes water sweet", false, "A lid is not sugar. What can fall in without it?"),
      ]),
      tell("Now your question. Where was the water, and can anything get in?"),
    ],
    another: [
      tell("Another way: be a dirty little fly. You want to sit on the water."),
      tryOut("Where can you get in?", [
        card("a cup with no top", true, "Yes. And your dirty feet go in too!"),
        card("a bottle that is shut", false, "Bump! You cannot get in there."),
      ]),
      tryOut("The fly sat in the cup. Now it is gone. May you drink?", [
        card("no, get other water", true, "Yes. What was on its feet is still in there."),
        card("yes, it is gone", false, "The fly is gone. But where were its feet?"),
      ]),
      tell("Now your question. Can the fly get to the water?"),
    ],
  },
  {
    kind: "sub-plant-doctor",
    band: "1-3",
    prompt: "Sipho has two small trees in tins. One looks ill. Why?",
    steps: [
      tell("Be a plant doctor. Look at what each one gets, and what one does not get."),
      {
        ...tryOut("One tin stands in a cupboard. What is missing there?", [
          card("the Sun", true, "Yes. No sun can get in there."),
          card("a friend", false, "A plant does not need company. What can it not get?"),
        ]),
        show: ["tin 1: at the window", "tin 2: in the cupboard"],
      },
      tryOut("Now both stand at the window. One gets no drink for weeks. What happens?", [
        card("it hangs its head", true, "Yes. It is thirsty."),
        card("it gets a flower", false, "It cannot make flowers when it is thirsty."),
      ]),
      tell("Now your question. What does the plant get, and what is missing?"),
    ],
    another: [
      tell("Another way: be a small seed. You sit in the ground and want to come out."),
      tryOut("The ground is hard and dry. What do you call for?", [
        card("rain", true, "Yes. Then your skin gets soft and a root comes out."),
        card("a stone", false, "A stone is hard too. You are thirsty!"),
      ]),
      tryOut("Your first leaf comes up. Where can it work?", [
        card("out in the sun", true, "Yes. With that it makes its food."),
        card("in a shut box", false, "Can the Sun get in there?"),
      ]),
      tell("Now be the plant in your question. What would you call for?"),
    ],
  },
  {
    kind: "sub-reuse",
    band: "1-3",
    prompt: "What can happen to an old sock?",
    steps: [
      tell(
        "Look at the thing. Is it still the same thing?",
        "yes, with a new job → re-use",
        "no, a factory changed it → recycle",
      ),
      tryOut("Pa cleans his bike with an old sock. Is it still a sock?", [
        card("yes, still a sock", true, "Yes. It only has a new job. That is re-using."),
        card("no, it was changed", false, "Look: a heel and a toe. Nobody changed it."),
      ]),
      tryOut("A factory melts old cans. Out comes a pot. Are they still cans?", [
        card("no, they were changed", true, "Yes. They became something new: recycling."),
        card("yes, still cans", false, "Can you drink from them? They were melted."),
      ]),
      tell("Now your question. Is it still the same thing, or was it changed?"),
    ],
    another: [
      tell("Another way: who does the work? You at home, or a big factory?"),
      tryOut("You plant a seed in an old boot. Who did that?", [
        card("I did, at home", true, "Yes. That is re-using."),
        card("a factory", false, "No machine did it. It was your own two hands."),
      ]),
      tryOut("Old cans become a new spade. Who can do that?", [
        card("a factory with fire", true, "Yes. That is recycling."),
        card("I can, in my room", false, "You would need a very hot fire for that!"),
      ]),
      tell("Now your question. You at home, or a factory?"),
    ],
  },
  {
    kind: "sub-which-bin",
    band: "1-3",
    prompt: "A pumpkin skin and a birthday card: where must each one go?",
    steps: [
      tell(
        "Ask two things. Is it a scrap that rots? Is it clean?",
        "kitchen and garden scraps that rot → compost heap",
        "clean, and a factory can use it → recycle",
        "used or dirty, and all the rest → normal bin",
      ),
      tryOut("A pumpkin skin. Is it a scrap that rots?", [
        card("yes", true, "Yes. So it can rot and feed the soil."),
        card("no", false, "Think of an old pumpkin. What does it look like after a month?"),
      ]),
      tryOut("A clean birthday card. What is it made of?", [
        card("paper", true, "Yes. A factory can use clean paper once more."),
        card("glass", false, "Can you fold glass? Feel the card in your mind."),
      ]),
      tell("Now your question. Does it rot? Is it clean? What is it made of?"),
    ],
    another: [
      tell("Another way: leave it in the soil for a year. Then dig it up."),
      tryOut("You dig up a slice of bread after a year. What do you find?", [
        card("only dark soil", true, "Yes. It rotted. That is good for plants."),
        card("fresh bread", false, "Worms and tiny creatures were at it for a year!"),
      ]),
      tryOut("You dig up a marble after a year. What do you find?", [
        card("the same marble", true, "Yes. It does not rot."),
        card("dark soil", false, "No worm can eat a marble."),
      ]),
      tell("Now your question. Is it a scrap that rots, a clean thing, or used and dirty?"),
    ],
  },
  {
    kind: "sub-food-job",
    band: "1-3",
    prompt: "A plate has only pasta on it. Which job is not done?",
    steps: [
      tell(
        "Each food has a job in your body.",
        "pasta → to run and play (carbohydrates)",
        "lentils → to grow (proteins)",
        "pumpkin → to stay well (vitamins)",
        "maas → to grow, and strong bones (dairy)",
      ),
      tryOut("There is only pasta on the plate. Which job does nobody do?", [
        card("the growing job", true, "Yes. Pasta helps you run. What builds your body?"),
        card("the running job", false, "Pasta does that one. Look at the other jobs."),
      ]),
      tryOut("What can go next to the pasta, for the growing job?", [
        card("lentils", true, "Yes. Now two jobs are done."),
        card("more pasta", false, "That is the same job again. Look for a new one."),
      ]),
      tell("Now your question. What job does each food do?"),
    ],
    another: [
      tell(
        "Another way: your body is like a taxi.",
        "petrol → to go (carbohydrates)",
        "new parts → to grow and mend (proteins)",
        "strong frame → strong bones (dairy)",
        "a good check → to stay well (vitamins)",
      ),
      tryOut("The taxi has petrol, but its parts are old. What does it need?", [
        card("new parts", true, "Yes. In your body, lentils and meat do that."),
        card("more petrol", false, "The tank is full. What is old?"),
      ]),
      tryOut("The taxi gets all four. How does it go?", [
        card("it runs well", true, "Yes. So a good plate has some of each."),
        card("it stops", false, "Nothing is missing now. What does a good taxi do?"),
      ]),
      tell("Now your question. Which part of the taxi is each food?"),
    ],
  },
];

export const SUB_LESSONS_EN: WordLesson[] = mixed([
  ...money,
  ...places,
  ...past,
  ...technology,
  ...art,
  ...shared("1-3"),
  ...shared("4-7"),
  ...older,
  ...young,
  ...SUB_MORE_EN,
  ...SUB_THIRD_EN,
  ...LIFE_LESSONS_EN,
  ...ARTS_LESSONS_EN,
  ...EMS_LESSONS_EN,
  ...MORE_LESSONS_EN,
]);
