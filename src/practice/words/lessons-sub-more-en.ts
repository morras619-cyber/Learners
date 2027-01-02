/**
 * More DRAFT lessons for the other subjects, English, 1 January 2027: for sound questions that a
 * lesson of lessons-sub-en.ts did not fit. Some serve only a few questions of a kind (`when`,
 * OWN_LESSON in kinds-sub.ts), because the usual lesson would show their answer. The examples are
 * our own. A teacher must check each one.
 */
import { ownLesson } from "./kinds-sub";
import { card, tell, tryOut, type Card, type WordLesson } from "./lesson";

const see = (show: string[], say: string, cards: Card[]) => ({ ...tryOut(say, cards), show });

export const SUB_MORE_EN: WordLesson[] = [
  {
    kind: "sub-climate-place",
    band: "4-7",
    prompt: "A climate graph: hot every month, rain from October to March. What grows there?",
    steps: [
      tell(
        "A climate graph tells you two things. Together they show what can grow there.",
        "How warm is it, and in which months?",
        "How much rain falls, and in which months?",
      ),
      tryOut(
        "This place is hot every month, but it only rains from October to March. When is the grass green?",
        [
          card(
            "in the wet months",
            true,
            "Yes. It is warm all the time, so here the rain decides.",
          ),
          card("all year", false, "Look at July. Where would the grass get water?"),
        ],
      ),
      tell(
        "So ask what the plants get.",
        "warm, with water all year → plants never stop growing",
        "warm, with almost no water → very few plants",
        "long, hard frost → only trees with thin, tough leaves",
      ),
      {
        ...tryOut("In January Sizwe swims in Durban. What does his cousin in London wear?", [
          card("a thick coat", true, "Yes. The two halves of the Earth take turns."),
          card(
            "a swimsuit",
            false,
            "London lies in the northern half. Which half leans to the Sun now?",
          ),
        ]),
        show: [
          "one half of the Earth leans towards the Sun: summer",
          "the other half leans away: winter",
          "right in the middle: warm all year",
        ],
      },
      tell("Now your question. How warm is it, how much rain falls, and in which months?"),
    ],
    another: [
      tell("Another way: you go and live there for a year. Pack your bag from the graph."),
      see(
        ["December: 32 °C", "June: 12 °C"],
        "In which month do you need the jersey, and is that the same as at home?",
        [
          card("June, just like us", true, "Yes. So this place is in our half of the Earth."),
          card("December, unlike us", false, "At 32 °C you will not want a jersey. Look at June."),
        ],
      ),
      tryOut("In another place only six weeks are free of ice. Can tall trees grow there?", [
        card("no, only low plants", true, "Yes. A tree needs a longer summer than that."),
        card("yes, palm trees", false, "They would freeze. How long is it warm here?"),
      ]),
      tell("Now pack for your question. What do you need, when, and what grows round you?"),
    ],
  },
  {
    kind: "sub-map-height",
    band: "4-7",
    prompt: "A map of a bay: light blue, blue and dark blue. What do the colours tell you?",
    steps: [
      tell(
        "A physical map shows the Earth itself.",
        "Take away all people, houses and borders.",
        "What is still there to draw?",
      ),
      see(
        ["beach | light blue | blue | dark blue"],
        "A boat leaves the beach. What changes under it with each colour?",
        [
          card("how deep the water is", true, "Yes. The colours go in steps, like a staircase."),
          card(
            "how many fish there are",
            false,
            "Nobody counted them. How far down is the bottom?",
          ),
        ],
      ),
      tell(
        "On land each step has its own colour as well. The key shows which one.",
        "the lowest step → then the next → up to the tops",
      ),
      tryOut("Where on the land is the lowest step: next to the sea, or far inland on the peaks?", [
        card("next to the sea", true, "Yes. In an atlas, look which colour often lies there."),
        card("on the peaks", false, "Water runs down to the sea. So which end is low?"),
      ]),
      tell("Now your question. Think of the land without people, and begin at the sea."),
    ],
    another: [
      tell("Another way: make a clay mountain in a bowl and pour in a little water."),
      tryOut("You draw a line all along the edge of the water. What is the same along that line?", [
        card("how high the clay is", true, "Yes. Every spot on the line is just as high."),
        card("how steep the clay is", false, "Look: some sides are steep and some are not."),
      ]),
      tryOut("You add water three times and paint each strip. Which strip do you paint first?", [
        card("the one at the bottom", true, "Yes. Water gets there first, and then it climbs."),
        card("the one at the top", false, "The water gets there last. Where does it begin?"),
      ]),
      tell("Now look at your question as if it is your clay mountain. What is painted?"),
    ],
  },
  {
    kind: "sub-colour-mix",
    band: "4-7",
    prompt: "Kea has purple paint. She wants lilac for a flower. What happens in the pot?",
    steps: [
      tryOut("She stirs white paint into the purple. How does it look now?", [
        card("like a lighter purple", true, "Yes. That is lilac: still purple, only lighter."),
        card(
          "like a new colour",
          false,
          "There is only purple and white in it. Is it still purple?",
        ),
      ]),
      tell(
        "Light and dark of one colour have names. Another colour does something else.",
        "lighter than it was → a tint",
        "darker than it was → a shade",
        "red with yellow in it → orange, another colour",
        "one colour, only lighter or darker → monochromatic",
      ),
      tryOut("Now she wants dark purple for a cave. What must she watch out for?", [
        card("that it stays purple", true, "Yes. Darker, but still the same colour."),
        card("that it gets lighter", false, "She wants the other way. What must stay the same?"),
      ]),
      tell("Now your question. Does it get lighter or darker, or is it another colour?"),
    ],
    another: [
      tell(
        "Another way: a purple ball lies on the grass, half in the sun.",
        "sunny side | side away from the sun",
      ),
      tryOut("How does the purple look on the side away from the sun?", [
        card("darker", true, "Yes. That side lies in the shade. So think of the word shade."),
        card("lighter", false, "No sun falls on that side. Look at a ball outside."),
      ]),
      tryOut("You paint the sunny side. What do you stir into the purple?", [
        card("something light", true, "Yes. It is the same ball, so it stays purple."),
        card("something green", false, "Then it turns muddy. Is the sunny side muddy?"),
      ]),
      tell("Now hold the colour in your question in the sun. Which side of the ball is it?"),
    ],
  },
  {
    kind: "sub-part-job",
    band: "4-7",
    prompt: "An old water mill grinds maize. What does each part do?",
    steps: [
      tell(
        "In a machine each part does something to the next part. Start at the beginning.",
        "river → wheel → stones → ?",
      ),
      tryOut("The river runs against the wheel. What does that do to the wheel?", [
        card("It makes it go round", true, "Yes. So the job of the river is to push the wheel."),
        card(
          "It grinds the maize",
          false,
          "The river never touches the maize. What does it touch?",
        ),
      ]),
      tryOut("The wheel sits on the same pole as the stones. What is the job of the wheel?", [
        card("to move the stones", true, "Yes. The job of a part is what it does to the next."),
        card("to push the river", false, "That is backwards. Who pushes whom here?"),
      ]),
      tell(
        "Only the last part gives what people want: here it is flour.",
        "Which part is first? Which one is last?",
      ),
      tell("Now your question. Put the parts in a row. What does each do to the next?"),
    ],
    another: [
      tell("Another way: stand in a row with two friends. Each one is a part of the mill."),
      tryOut("You are the wheel. Whom do you tap on the shoulder?", [
        card("the friend who is the stones", true, "Yes. Then the stones know: now I must move."),
        card("the friend who is the river", false, "The river tapped you first. Who is next?"),
      ]),
      tryOut("The wheel goes home. What comes out at the end of the row?", [
        card("nothing", true, "Yes. Each part waits for the one before it."),
        card("the same flour", false, "Who will tap the stones now? Try it in your row."),
      ]),
      tell("Now give each part in your question to a friend. Who taps whom?"),
    ],
  },
  {
    kind: "sub-note-beats",
    band: "4-7",
    when: ownLesson("note names"),
    prompt: "A strange note has three flags. Is it long or short?",
    steps: [
      tell(
        "Draw the note and look at it. Each thing you add makes it half as long.",
        "open ring → with a stem → filled in → one flag → two flags",
      ),
      tryOut("Two notes: one has two flags and one has three. Which one is shorter?", [
        card("the one with three", true, "Yes. The third flag halves it once more."),
        card("the one with two", false, "Add a flag and it gets shorter. Which has more flags?"),
      ]),
      tryOut(
        "You hold a note for eight claps. Then you halve it, and halve it again. How long now?",
        [
          card("two claps", true, "Yes. Eight, four, two. Go on like that from the longest note."),
          card("four claps", false, "That is halved only once. Do it again."),
        ],
      ),
      tell(
        "A dot next to a note does not halve it. It adds half of the note.",
        "just to practise, 10 beats with a dot: 10 + 5 = 15",
      ),
      tell("Now draw each note in your question. Halve for each thing added. Then look for a dot."),
    ],
    another: [
      tell("Another way: a friend claps steadily. Your feet walk the notes."),
      tryOut("You take one step for every two claps. Then you walk twice as fast. What now?", [
        card("one step on each clap", true, "Yes. Twice as fast is half as long for each step."),
        card("one step in four claps", false, "That is slower. Your feet must hurry now."),
      ]),
      tryOut("In the same time Ma takes 3 steps and a mouse takes 48. Whose step lasts longest?", [
        card("Ma's step", true, "Yes. Few steps in the same time: each one is long."),
        card("the mouse's step", false, "The mouse hurries. How long does one tiny step last?"),
      ]),
      tell("Now walk each note in your question. Which one lets you stand still the longest?"),
    ],
  },
  {
    kind: "sub-stiff-shape",
    band: "4-7",
    when: ownLesson("stiff test"),
    prompt: "Is a strip of two layers stiffer than a strip of one? How do you find out?",
    steps: [
      tell(
        "Do not guess. Do a test, really or in your head.",
        "a strip: hold one end. Does the other end hang down?",
        "a frame: push a corner. Does it lean over?",
      ),
      tryOut("You glue two strips of paper on top of each other. What does the loose end do?", [
        card("It hangs down less", true, "Yes. So that helped: it is harder to bend now."),
        card("It hangs down more", false, "Try it with two strips. Two layers are thicker."),
      ]),
      tryOut(
        "A frame of four sticks leans over. You fix a stick from corner to corner. Push again!",
        [
          card("It stays as it is", true, "Yes. So that helped too. Count the sides of each half."),
          card("It leans just as far", false, "The new stick is in the way. Draw it and look."),
        ],
      ),
      tell("Now your question. Test each answer. Does it bend or lean less after that?"),
    ],
    another: [
      tell("Another way: be a detective. Look for things that may not sag."),
      tryOut("An old curtain hangs loosely between two chairs. Can it carry a cup in the middle?", [
        card("no, it sags", true, "Yes. Nothing in the cloth keeps it in shape."),
        card("yes, easily", false, "Think of the cup. Where does the cloth go?"),
      ]),
      tryOut("The same curtain lies on a wooden door now. Why does the cup stay up?", [
        card("the door does not bend", true, "Yes. That is what stiff means: it keeps its shape."),
        card("the cup is lighter", false, "It is the same cup. What lies under it now?"),
      ]),
      tell("Now test each answer on a sheet of card or a frame of sticks. What gets stiffer?"),
    ],
  },
  {
    kind: "sub-need-want",
    band: "4-7",
    when: ownLesson("how wants behave"),
    prompt: "Lindi got the kite she asked for. Is her list of wishes empty now?",
    steps: [
      tell("Ask two children what they would like to have. Ask again a year later. Then compare."),
      see(["Lindi: a kite", "Sipho: a drum"], "Why is there not the same thing on both lists?", [
        card("they like other things", true, "Yes. What is nice for one is dull for another."),
        card("one list is wrong", false, "Nobody is wrong. What does each of them enjoy?"),
      ]),
      see(
        ["Lindi last year: a kite", "she got it", "Lindi this year: a cap like her friend's"],
        "What happened after she got the kite?",
        [
          card("a new wish came", true, "Yes. Look at your own wishes of last year."),
          card("she wished for nothing", false, "Read the last line. What is on her list now?"),
        ],
      ),
      tell(
        "Needs are not like that. Make that list as well and lay it next to the first one.",
        "Lindi and Sipho, last year and now: water, food, a home",
      ),
      tell("Now your question. Hold each sentence against the two lists."),
    ],
    another: [
      tell("Another way: you have a shop. Watch what people ask for."),
      tryOut("In winter everybody asked for red caps. Now the red caps stay on the shelf. Why?", [
        card("they like something else now", true, "Yes. You will have to order something new."),
        card("nobody has a head now", false, "The heads are still there! What did change?"),
      ]),
      tryOut("The same people come in for bread. What will you sell next year as well?", [
        card("the bread", true, "Yes. They need food this year and next year."),
        card("the red caps", false, "They are already out of fashion. What do people always need?"),
      ]),
      tell("Now stand behind your counter with your question. Which answer do you see there?"),
    ],
  },
  {
    kind: "sub-germ-road",
    band: "1-3",
    when: ownLesson("what washes"),
    prompt: "Sam has mud on his hands. Can he wash with jam?",
    steps: [
      tell("Something to wash with must do two things.", "the dirt goes away", "no new mess"),
      tryOut("Sam rubs jam on his muddy hands. What does he have now?", [
        card("mud and jam", true, "Yes. Jam sticks. So it does not wash."),
        card("clean hands", false, "Jam sticks! Look at his hands again."),
      ]),
      tell("Now your question. Rub each one on your hands. When are they clean?"),
    ],
    another: [
      tell("Another way: wash a doll in a bath."),
      tryOut("You rub the doll with green paint. Is she clean now?", [
        card("no, she is full of paint", true, "Yes. Paint leaves marks on her."),
        card("yes, she is clean", false, "Look at her face. What did the paint do?"),
      ]),
      tell("Now wash the doll with each thing in your question. Which one helps her?"),
    ],
  },
  {
    kind: "sub-need-want",
    band: "4-7",
    when: ownLesson("hard month"),
    prompt: "Glasses, a gold watch and a haircut: three kinds of spending. What is different?",
    steps: [
      tell(
        "Three children sort what they spend money on.",
        "Ayanda, under needs: my glasses",
        "Sipho, under wants: a gold watch",
        "Zanele, under services: a haircut",
      ),
      tryOut("Take the glasses and the watch away for a year. Who has a hard time at school?", [
        card("Ayanda", true, "Yes. She cannot read the board."),
        card("Sipho", false, "He may be sad. But what can he still do at school?"),
      ]),
      tryOut("What did Zanele pay for?", [
        card("work that somebody did", true, "Yes. She cannot put it in a bag."),
        card("a thing for her shelf", false, "Look for it on her shelf. What did she really get?"),
      ]),
      tell("Now your question. Is it most like the glasses, the watch or the haircut?"),
    ],
    another: [
      tell(
        "Another way: money is short this month. Ma looks at her list.",
        "maize meal, taxi money for work, a computer game",
      ),
      tryOut("One thing must be crossed out. Which one hurts the family least?", [
        card("the computer game", true, "Yes. Nobody goes hungry or loses a job."),
        card("the maize meal", false, "Think of supper time. What will they eat?"),
      ]),
      tell("About what stays on the list, Ma says: 'These are our needs.'"),
      tell("Now your question. Does it stay on Ma's list this month? What does she call it?"),
    ],
  },
  {
    kind: "sub-money-way",
    band: "4-7",
    when: ownLesson("in and out words"),
    prompt: "'Exit', 'export', 'exhale': what do the three words share?",
    steps: [
      tell(
        "Some long words give a clue with their first letters.",
        "ex-: exit, export, exhale",
        "in-: indoors, inside, inhale",
      ),
      tryOut("A farm exports oranges. Where do the oranges go?", [
        card("out of the country", true, "Yes. In many words, 'ex' tells you: out."),
        card("into the country", false, "Those are imports. Think of the exit of a shop."),
      ]),
      tryOut("Inhale. Where does the air go?", [
        card("into your lungs", true, "Yes. In many words, 'in' tells you just that."),
        card("out of your lungs", false, "Do it slowly. Does your chest get bigger or smaller?"),
      ]),
      tell("Not every word has such a clue. Do the words with a clue first."),
      tell("Now your question. Look at the first letters. Which way does the money go?"),
    ],
    another: [
      tell(
        "Another way: Nomsa sells vetkoek. Her notebook has three pages.",
        "page 1: my guess for next month",
        "page 2: R20 from a customer",
        "page 3: R35 for gas",
      ),
      tryOut("She sells four more vetkoeke. On which page does she write it?", [
        card("page 2", true, "Yes. Now there is more in her tin."),
        card("page 3", false, "Look in her tin. Is there more in it now, or less?"),
      ]),
      tryOut("For next month she writes: 'flour, R120'. What will that do to her tin?", [
        card("make it emptier", true, "Yes. It has not happened yet, but it is the same way."),
        card("make it fuller", false, "Who gets the R120: Nomsa or the shop?"),
      ]),
      tell("Now your question. Is it a guess ahead, a fuller tin or an emptier tin?"),
    ],
  },
];
