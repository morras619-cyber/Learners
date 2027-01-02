/**
 * DRAFT lessons for Economic and Management Sciences, Grade 7, English, 2 January 2027: one way of
 * thinking each, for several questions (the lists are in kinds-sub.ts). The examples are our own. A
 * teacher must check each one.
 */
import { card, tell, tryOut, type WordLesson } from "./lesson";

export const EMS_LESSONS_EN: WordLesson[] = [
  {
    kind: "sub-swot-box",
    band: "4-7",
    prompt:
      "Buses will no longer stop near a good tailor. What is his own, and what comes from outside?",
    steps: [
      tell(
        "Ask two things about every fact.",
        "Is it inside? → he can change it himself",
        "Is it outside? → it happens around him",
        "Does it help him, or does it hurt him?",
      ),
      tryOut("The tailor's sewing machine keeps breaking. Where does that belong?", [
        card("inside", true, "Yes. It is his own machine, and he can have it mended."),
        card("outside", false, "Whose machine is it? Who can do something about it?"),
      ]),
      tryOut("Winter comes early, and people want coats. What is that for the tailor?", [
        card(
          "something that hurts him",
          false,
          "What do people do when they want coats? Think of his work.",
        ),
        card(
          "something that helps him",
          true,
          "Yes. And it comes from outside: he did not make the winter.",
        ),
      ]),
      tell("Now your question. Inside or outside? Does it help or hurt?"),
    ],
    another: [
      tell(
        "Another way: draw four blocks.",
        "inside, helps → S (strength)",
        "inside, hurts → W (weakness)",
        "outside, helps → O (opportunity)",
        "outside, hurts → T (threat)",
      ),
      tryOut("The tailor works fast and neatly. Which block?", [
        card("inside, helps", true, "Yes. It is his own, and it helps him. So it goes in block S."),
        card(
          "outside, hurts",
          false,
          "That block is for trouble from outside. Whose hands work so well?",
        ),
      ]),
      tell("Now put each fact of your question in a block. Which letter stands there?"),
    ],
  },
  {
    kind: "sub-cost-moves",
    band: "4-7",
    prompt: "A taxi does one trip, or five trips. Which costs grow with the trips?",
    steps: [
      tell(
        "Ask one thing: if I do one more, must I pay more?",
        "yes → a cost that changes (variable)",
        "no → a cost that stays (fixed)",
      ),
      tryOut("The petrol: what happens to it with every trip?", [
        card("more trips, more petrol to pay", true, "Yes. So petrol is a cost that changes."),
        card(
          "it stays the same",
          false,
          "Five trips are further than one. What does the engine use on the way?",
        ),
      ]),
      tryOut("The name is painted on the door once. What do five trips change about that cost?", [
        card(
          "it becomes five times as much",
          false,
          "Does the painter come again after every trip?",
        ),
        card("nothing", true, "Yes. It was paid once, however often he drives."),
      ]),
      tell("Now your question. Make or sell one more in your mind. Must you pay that cost again?"),
    ],
    another: [
      tell(
        "Another way: draw each cost as a line, from few to many.",
        "a flat line → it stays",
        "a line that climbs → it changes",
      ),
      tryOut("You make kites. Every kite needs its own ball of string. Which line is the string?", [
        card("the flat line", false, "Ten kites: how many balls of string? And twenty kites?"),
        card("the line that climbs", true, "Yes. More kites, more string, more money."),
      ]),
      tell("Now draw the costs in your question. Which lines climb?"),
    ],
  },
  {
    kind: "sub-sees-gap",
    band: "4-7",
    prompt:
      "At the station, everybody's shoes are full of mud after the rain. What could somebody do with that?",
    steps: [
      tell(
        "Somebody who starts a business does three things.",
        "sees what people miss",
        "puts in money and work",
        "may gain, and may also lose",
      ),
      tryOut(
        "Nomsa cleans shoes for a boss, for the same pay every day. Nobody comes today. Who loses money?",
        [
          card("Nomsa", false, "She gets her pay. Who pays it, with no customers?"),
          card("the boss", true, "Yes. The boss took the chance, not Nomsa."),
        ],
      ),
      tryOut("Nomsa buys her own brushes and opens her own shoe stand. Who takes the chance now?", [
        card("Nomsa", true, "Yes. Now it is her plan, her money and her gain."),
        card("her old boss", false, "Who paid for the brushes? Whose stand is it?"),
      ]),
      tell("Now your question. Who sees what people miss, and who starts something of their own?"),
    ],
    another: [
      tell("Another way: walk down a street and write down what is not there."),
      tryOut("People wait an hour for the bus, and there is nowhere to sit. What do you write?", [
        card(
          "somebody could rent out chairs",
          true,
          "Yes. What people miss can become a business.",
        ),
        card(
          "people must just stand",
          false,
          "Then nothing starts. What would they gladly pay for?",
        ),
      ]),
      tell(
        "Now walk through your question. What do people there miss, and who does something about it?",
      ),
    ],
  },
  {
    kind: "sub-make-sell-do",
    band: "4-7",
    prompt:
      "One woman makes ladders, one sells ladders, and one cleans roofs. How does each one earn?",
    steps: [
      tell(
        "Ask what happens to the thing.",
        "made → material becomes something new",
        "bought and sold → it stays as it is",
        "done for you → you get help, not a thing",
      ),
      tryOut("The third woman cleans your roof. What do you get from her?", [
        card("work that helps me", true, "Yes. You pay for what she does, not for a thing."),
        card("a ladder", false, "The ladder goes home with her. What did you pay for?"),
      ]),
      tryOut("The second woman gets ten ladders from a factory. What does she do to them?", [
        card("she builds them", false, "They were ladders when they came. Did anything change?"),
        card(
          "she passes them on as they are",
          true,
          "Yes. She earns because she sells them for more.",
        ),
      ]),
      tell("Now your question. Is something made, sold on, or done for somebody?"),
    ],
    another: [
      tell("Another way: let the thing tell its own story."),
      tryOut(
        "A table says: 'Yesterday I was a plank in this very shop.' What happens in the shop?",
        [
          card("things are made there", true, "Yes. A plank went in, and a table came out."),
          card("things are only sold on", false, "Then it would have been a table yesterday too."),
        ],
      ),
      tell(
        "Now let the thing in your question speak. What was it before? Or is there no thing at all?",
      ),
    ],
  },
  {
    kind: "sub-own-owe",
    band: "4-7",
    prompt: "Lwazi has a guitar and R50. He must still give his aunt R30 back. What is really his?",
    steps: [
      tell(
        "Two words for two kinds of things.",
        "asset → I have it, and it is worth money",
        "liability → I must still pay it",
      ),
      tryOut("What he must still give his aunt: which kind is that?", [
        card("a liability", true, "Yes. It is a debt. He must still pay it."),
        card("an asset", false, "Does he keep it, or must he still pay it?"),
      ]),
      tryOut("He gives his aunt her R30. What is left?", [
        card("the guitar and R80", false, "Does he get R30, or does he give it away?"),
        card("the guitar and R20", true, "Yes. That is really his."),
      ]),
      tell("Now your question. Does the person have it, or must the person still pay it?"),
    ],
    another: [
      tell(
        "Another way: make two heaps on the floor.",
        "left → everything I have",
        "right → a note for every debt",
      ),
      tryOut(
        "A new note lands on the right, and the left stays the same. How is Lwazi doing now?",
        [
          card("better", false, "What must he do one day with that note?"),
          card("worse", true, "Yes. He has the same things, but he must pay more."),
        ],
      ),
      tell("Now make the two heaps for your question. What lies left, and what lies right?"),
    ],
  },
  {
    kind: "sub-money-works",
    band: "4-7",
    prompt: "You plant one bean, and you put one bean in a jar. What do you have next summer?",
    steps: [
      tell(
        "Money is a little like the two beans.",
        "in the jar → it stays as it is",
        "put to work → it can become more, or get lost",
      ),
      tryOut("Ouma buys three hens and sells the eggs. What does her money do?", [
        card("it works", true, "Yes. Every week a little comes back to her."),
        card("it lies still", false, "What does she get from the hens, week after week?"),
      ]),
      tryOut("A jackal catches two of the hens. What does that show?", [
        card(
          "that Ouma may never try again",
          false,
          "One bad night is not the end. What can happen to money that works?",
        ),
        card(
          "that money at work can also be lost",
          true,
          "Yes. So think first, and do not use all you have.",
        ),
      ]),
      tell("Now your question. Does the money lie still, or does it work? What can go wrong?"),
    ],
    another: [
      tell("Another way: ask of each thing you pay for: who pays me back next year?"),
      tryOut("You buy a big ice cream. Who pays you for it next year?", [
        card("nobody", true, "Yes. You enjoyed it, and the money is gone."),
        card("the shop", false, "Does the shop owe you anything after that?"),
      ]),
      tryOut("You buy a camera and take photos at weddings. And now?", [
        card("nobody", false, "Think of the couples. What do they give you for the photos?"),
        card("the people who marry", true, "Yes. The camera helps to bring money back."),
      ]),
      tell("Now ask it of your question. Who pays the person back, and when?"),
    ],
  },
  {
    kind: "sub-take-turns-save",
    band: "4-7",
    prompt:
      "Five friends each want a wheelbarrow. Nobody can save alone. What can they do together?",
    steps: [
      tell(
        "They make a plan together.",
        "every month each one puts in R100",
        "that is R500 in all",
        "every month another friend gets the R500",
      ),
      tryOut("Sam is first and gets R500. What must he do next month?", [
        card("put in R100 again", true, "Yes. Otherwise the others get less than he did."),
        card("stop, for he has his money", false, "What do the other four get then?"),
      ]),
      tryOut("Whose money did Sam get?", [
        card("money from a big shop", false, "Did a shop put anything in? Look at the plan."),
        card("his own and his friends' money", true, "Yes. Now think: what if one of them stops?"),
      ]),
      tell("Now your question. Who puts money in, who gets it, and what keeps the plan going?"),
    ],
    another: [
      tell("Another way: play it with five friends, a bowl and some stones."),
      tryOut(
        "Everyone puts in a stone; one takes the bowl. After five rounds, how often has each had it?",
        [
          card("once", true, "Yes. And each one put in five stones and got five."),
          card("five times", false, "Only one gets it each round. Count the rounds."),
        ],
      ),
      tell("Now play your question with stones. What goes wrong if one of you stays away?"),
    ],
  },
  {
    kind: "sub-advert-reach",
    band: "4-7",
    prompt: "You have four riding hats to sell. Where do you put the advert?",
    steps: [
      tell(
        "Think of the person first, and then of the place.",
        "Who must see or hear it?",
        "Where are these people?",
        "Can I pay for it?",
      ),
      tryOut("Who buys a riding hat, and where are they?", [
        card("people at the stables", true, "Yes. There everybody who looks may need a hat."),
        card(
          "people at the swimming pool",
          false,
          "What do they need for swimming? Who sits on a horse?",
        ),
      ]),
      tryOut("An advert in the whole country costs more than your four hats. What do you do?", [
        card("I pay it, for more is better", false, "Count: what do you have left after that?"),
        card("I choose something smaller", true, "Yes. You need only four people."),
      ]),
      tell("Now your question. Who must know about it, and what reaches them?"),
    ],
    another: [
      tell("Another way: be the customer for one day, from morning to night."),
      tryOut(
        "You are a baker. You work at night with your hands in the dough. What can reach you?",
        [
          card("a voice in the room", true, "Yes. Your ears are free, even if your hands are not."),
          card(
            "a poster in the street",
            false,
            "You are inside, and it is dark. What is still free?",
          ),
        ],
      ),
      tell("Now be the customer in your question. Where are you, and what do you see or hear?"),
    ],
  },
  {
    kind: "sub-true-advert",
    band: "4-7",
    prompt:
      "An advert shows a bicycle with a bell. You unpack it, and there is no bell. What went wrong?",
    steps: [
      tell(
        "Put two things next to each other.",
        "what the advert makes me think",
        "what I really get",
        "Are they the same? Then it is honest.",
      ),
      tryOut(
        "'This glue mends everything!' Your cup falls apart again. What was wrong with the advert?",
        [
          card("it promised too much", true, "Yes. What it said was not what you got."),
          card(
            "its letters were too big",
            false,
            "Big letters do not break a cup. What did it promise?",
          ),
        ],
      ),
      tryOut("A note says only: 'Nice things!' What does a buyer still miss?", [
        card(
          "nothing, for it is short",
          false,
          "Try to buy something now. Where do you go, and with how much?",
        ),
        card("nearly everything", true, "Yes. What is it, where is it, and how much?"),
      ]),
      tell("Now your question. What would a buyer think, and what would a buyer really get?"),
    ],
    another: [
      tell("Another way: be the buyer, with your money in your hand."),
      tryOut("'Two goats, R900 each, Mr Nel, Farm 6.' Can you go and buy?", [
        card("yes, I know enough", true, "Yes. You know what, how much and where."),
        card("no, it is too plain", false, "What more do you need to know before you go?"),
      ]),
      tell(
        "Now be the buyer in your question. Would you know enough? Would you feel cheated afterwards?",
      ),
    ],
  },
  {
    kind: "sub-machine-helps",
    band: "4-7",
    prompt: "A washing machine hums in the corner. Whose work is it doing?",
    steps: [
      tell(
        "Ask three things about a machine or a tool.",
        "Who did this by hand before?",
        "What is quicker or better now?",
        "What must people learn for it?",
      ),
      tryOut(
        "By hand, all that washing takes a whole morning. What does the machine give people?",
        [
          card(
            "time for other things",
            true,
            "Yes. The machine works, and they can do something else.",
          ),
          card("more washing by hand", false, "What is the machine doing in the meantime?"),
        ],
      ),
      tryOut("The machine stops and floods the floor. What does that show?", [
        card(
          "that washing was never needed",
          false,
          "The clothes are still dirty. What does the machine need now?",
        ),
        card("that a machine needs care", true, "Yes. Somebody must be able to mend it."),
      ]),
      tell(
        "Now your question. Which work does the machine or tool take over, and how does that help?",
      ),
    ],
    another: [
      tell("Another way: switch everything off for one day, and watch."),
      tryOut("At the clinic the computer is off. How does the nurse find your card?", [
        card(
          "she looks through heaps of paper",
          true,
          "Yes. So you see what the computer did for her.",
        ),
        card(
          "she finds it sooner than ever",
          false,
          "Where are all the names now? How does she search?",
        ),
      ]),
      tell("Now switch it off in your question. What becomes slow or heavy?"),
    ],
  },
  {
    kind: "sub-same-start",
    band: "4-7",
    prompt:
      "Two children run a race. One must start ten steps behind. Is the winner simply faster?",
    steps: [
      tell(
        "Look at the start before you look at the winner. Not everybody in a country starts at the same line.",
      ),
      tryOut("How do you make this race fair?", [
        card(
          "tell the last one to try harder",
          false,
          "She runs as fast as she can. What is different for her?",
        ),
        card("let both start at one line", true, "Yes. Then you see what each one can do."),
      ]),
      tryOut(
        "One town has a library, and the next town has none. Who gets the better start with reading?",
        [
          card(
            "children in the town with books",
            true,
            "Yes. The others are just as clever, but they often get fewer books.",
          ),
          card(
            "it makes no difference",
            false,
            "Where does a child without a library get a new book?",
          ),
        ],
      ),
      tell(
        "Now your question. Does it pull the starting lines apart, or bring them closer together?",
      ),
    ],
    another: [
      tell("Another way: think of two ladders against a wall."),
      tryOut("The bottom steps of one ladder are gone. What helps that climber?", [
        card("put the steps back", true, "Yes. Now both can begin to climb."),
        card("shout: climb!", false, "Where must the first foot go?"),
      ]),
      tell("Now your question. Does it take steps out of a ladder, or put steps in?"),
    ],
  },
  {
    kind: "sub-close-or-far",
    band: "4-7",
    prompt:
      "In one tall building live 900 people. On one farm live nine. What is hard in each place?",
    steps: [
      tell(
        "Ask how close together people live.",
        "many, close together → things fill up",
        "few, far apart → things are far away",
      ),
      tryOut("Every house needs a water pipe. Where is the pipe to each house the shortest?", [
        card("where houses stand close together", true, "Yes. One pipe passes many doors."),
        card(
          "where houses stand far apart",
          false,
          "Draw the pipe from house to house. How long is it?",
        ),
      ]),
      tryOut("Everybody wants to use the lift at the same time. Where do you see that?", [
        card("on the farm with nine people", false, "How many would be waiting there?"),
        card(
          "in the building with 900 people",
          true,
          "Yes. There are more people than places in the lift.",
        ),
      ]),
      tell(
        "Now your question. Does it come from too many people close together, or from people too far apart?",
      ),
    ],
    another: [
      tell("Another way: a dot is a family, and a page is the land. Draw two pages."),
      tryOut(
        "Ten dots lie all over the page, and one cross is the library. What lies in between?",
        [
          card("a long road", true, "Yes. The library is there, but far away."),
          card(
            "only a few steps",
            false,
            "Measure from a dot at the edge of the page. Is that near?",
          ),
        ],
      ),
      tell("Now draw the page for your question. Are the dots in a heap, or far from each other?"),
    ],
  },
  {
    kind: "sub-map-photo",
    band: "4-7",
    prompt: "You draw a map for a trip, and you take a photo on the trip. Which one is made first?",
    steps: [
      tell(
        "Papers about money are like that too.",
        "like the map → before: what I expect",
        "like the photo → after: what happened",
      ),
      tryOut("A slip says: 'Paid, R60, 4 May.' When was it written?", [
        card(
          "after the money changed hands",
          true,
          "Yes. It is like the photo: it shows what happened.",
        ),
        card("before anybody had paid", false, "Look at the first word on the slip."),
      ]),
      tryOut("A list says: 'Next week: sell 40 mats, buy wool.' When was it written?", [
        card(
          "after the 40 mats were sold",
          false,
          "Look at the first two words. Is it already over?",
        ),
        card("before anything was sold", true, "Yes. It is like the map: it shows the way ahead."),
      ]),
      tell("Now your question. Is it about what will happen, or about what has happened?"),
    ],
    another: [
      tell(
        "Another way: listen to the little words.",
        "'will', 'hopes to', 'next month' → still to come",
        "'paid', 'sold', 'yesterday' → over",
      ),
      tryOut("'I will buy twelve chairs.' How much money has gone already?", [
        card("the price of twelve chairs", false, "Hear the word 'will'. Has it happened?"),
        card("none", true, "Yes. So far it is only a plan."),
      ]),
      tell("Now look for such words in your question. What do they tell you about the paper?"),
    ],
  },
];
