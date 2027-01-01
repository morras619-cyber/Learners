/**
 * DRAFT lessons for History, Life Skills (the arts), Technology and EMS, English, 1 January 2027.
 * Each one serves a kind of question (kinds-sub.ts), not one question. The examples are our own and
 * never come from the questions. Both ways were written to be really different: one reasons, the
 * other lets the child act or imagine. A teacher must check each one (docs/open-questions.md, 625).
 */
import { ownLesson } from "./kinds-sub";
import { card, inOrder, tell, tryOut, type Card, type WordLesson } from "./lesson";

const see = (show: string[], say: string, cards: Card[]) => ({ ...tryOut(say, cards), show });
const band = "4-7" as const;

export const SUB_THIRD_EN: WordLesson[] = [
  {
    kind: "sub-then-now",
    band,
    prompt: "Ouma grew up on a farm without electricity. How did she keep the milk cool?",
    steps: [
      tell(
        "First mark the time. Then test every answer with two questions.",
        "1  Did people have this then?",
        "2  Does it fit these people and this place?",
      ),
      see(
        ["Ouma's farm: no electricity · a deep well · a shady tree"],
        "Could she put the milk in a fridge?",
        [
          card("No, it would not work", true, "Yes. A fridge needs power, and the farm had none."),
          card("Yes, just like us", false, "Look at the board. What would the fridge run on?"),
        ],
      ),
      tryOut("Which answer passes both questions?", [
        card(
          "hang it in the cool well",
          true,
          "Yes. The well was there, and deep down it is cool.",
        ),
        card("order ice with an app", false, "Who had an app when Ouma was small?"),
      ]),
      tell(
        "Some old things are still in use. So go by the time in the question.",
        "a candle: long ago and now",
        "an app: only now",
      ),
      tell(
        "Now find the time and the place in your question. Test each answer with both questions.",
      ),
    ],
    another: [
      tell(
        "Another way: you check a film about the past. Nothing may be in it that does not belong.",
      ),
      see(
        ["baskets · a donkey · a plastic bag · clay pots"],
        "The film shows a market 300 years ago. What must come out of the picture?",
        [
          card("the plastic bag", true, "Yes. Plastic came much later."),
          card("the clay pots", false, "People made those long before that. Look again."),
        ],
      ),
      tryOut("A woman in the film buys a basket. What may not be in her hand?", [
        card("a bank card", true, "Yes. Nobody had one yet."),
        card("a coin", false, "Coins are older than that. Look for what came later."),
      ]),
      tell(
        "Now film your question. Who is there, when is it, and what must come out of the picture?",
      ),
    ],
  },
  {
    kind: "sub-first-ones",
    band,
    prompt: "Somebody builds the very first robot that washes dishes. What will it be like?",
    steps: [
      tell(
        "The first one of its kind is often not like the ones that come later. Ask:",
        "How big and how fast is it?",
        "What does it cost?",
        "What must people still do by hand?",
      ),
      tryOut("The inventor builds one robot by hand. What will it probably cost?", [
        card("a lot", true, "Yes. One that is made by hand takes long. Few people can buy it."),
        card("as much as a spoon", false, "Who pays for all those months of work?"),
      ]),
      tryOut("Will the very first one do everything by itself?", [
        card("probably not", true, "Yes, that is likely. People improve a thing step by step."),
        card("yes, from day one", false, "Things get better bit by bit. What might come later?"),
      ]),
      tell("Ask also what was not there yet. The first one could not use that."),
      tell("Now go back to the first ones in your question. What could they do, and what not yet?"),
    ],
    another: [
      tell(
        "Another way: draw a staircase. Today's thing stands at the top, the first one at the bottom.",
        "lamp on the wall",
        "oil lamp",
        "candle",
        "fire",
      ),
      tryOut("You walk down the stairs of light. What do you lose first?", [
        card("the switch", true, "Yes. An oil lamp has no switch and no wire."),
        card(
          "the flame",
          false,
          "The flame is there on the lower stairs. What is only at the top?",
        ),
      ]),
      tryOut("What must people do themselves on the lower stairs?", [
        card("light it and watch it", true, "Yes. Lower down people do more of the work."),
        card("nothing at all", false, "Who sees to it that the flame does not go out?"),
      ]),
      tell(
        "Now draw the stairs for your question. Walk down to the first one. What is gone there?",
      ),
    ],
  },
  {
    kind: "sub-what-moves",
    band,
    prompt: "A kite, a toy car and an electric gate: what makes each one go?",
    steps: [
      tell(
        "Look for what pushes or pulls. Where does that push come from?",
        "people or animals",
        "moving air or water",
        "an engine that burns fuel",
        "electricity",
      ),
      tryOut("There is no motor in a kite. What holds it up in the sky?", [
        card("moving air", true, "Yes. When the air is still, the kite comes down."),
        card("burning fuel", false, "There is no tank in a kite. What do you wait for?"),
      ]),
      tryOut("The gate has an electric motor. The power goes off. What happens?", [
        card("it stays where it is", true, "Yes. No power, no push. So that is what it needs."),
        card("it opens faster", false, "What pushes the gate if the motor stands still?"),
      ]),
      tell(
        "Each way has its own problem.",
        "fuel: it runs out, and the engine gives off fumes",
        "air: some days it does not move",
      ),
      tell("Now find the push in your question. Where does it come from, and what does it need?"),
    ],
    another: [
      tell("Another way: you are a mechanic. Everybody brings you something that does not go."),
      tryOut("A toy car. Underneath is a little door for batteries. What do you check?", [
        card("the batteries", true, "Yes. Its push comes from there."),
        card("the petrol", false, "There is no tank. What belongs behind the little door?"),
      ]),
      tryOut("A wheelbarrow. It has a wheel and two handles. What is missing?", [
        card("somebody who pushes", true, "Yes. There is no motor in it. A person is the motor."),
        card("a new battery", false, "Where would you put it? Look at the handles."),
      ]),
      tell(
        "Now take your question to the workshop. Look for a motor, a tank or somebody's muscles.",
      ),
    ],
  },
  {
    kind: "sub-load-road",
    band,
    prompt: "Forty goats must cross a wide river. Which vehicle do you choose?",
    steps: [
      tell(
        "Ask three things before you choose.",
        "What must go? How much, and how heavy?",
        "Over what? Land, water or air?",
        "How soon must it be there?",
      ),
      tryOut("Forty goats, a wide river and no bridge. What can you cross out first?", [
        card("what cannot cross water", true, "Yes. A bakkie stops at the river."),
        card("what is slow", false, "The goats are not in a hurry. What lies in the way?"),
      ]),
      tryOut("A flat boat can cross. What do you still check?", [
        card("if forty goats fit", true, "Yes. It must also be big and strong enough."),
        card("if it is painted", false, "Do the goats care? Think of the load again."),
      ]),
      tell("Now put the load, the road and the hurry of your question side by side. What fits?"),
    ],
    another: [
      tell(
        "Another way: be the vehicle yourself. Say what you are good at.",
        "I am a wheelbarrow: small loads, short roads, slow",
      ),
      tryOut("You are a motorbike with a box on the back. Which job do you take?", [
        card("medicine across town", true, "Yes. Small, light and in a hurry: that is you."),
        card("a piano to a farm", false, "Feel how heavy it is. What can your box hold?"),
      ]),
      tryOut("You are a wheelbarrow. When do you say: not for me?", [
        card("sand for the next town", true, "Yes. That is much too far for one person."),
        card("sand for the garden", false, "That is a small load and a short road: just right."),
      ]),
      tell("Now be each vehicle in your question. What does it say about the load and the road?"),
    ],
  },
  {
    kind: "sub-message-way",
    band,
    prompt: "The school bell rings. What travels to you, and what carries it?",
    steps: [
      tell(
        "Ask three things about a message.",
        "What goes along: words, a voice, pictures, a sign?",
        "What carries it, and what does that need?",
        "How soon, and how many people get it?",
      ),
      tryOut("The bell rings. What goes along to the children?", [
        card("a sign: time to go in", true, "Yes. Everybody has agreed what the sign means."),
        card("the principal's voice", false, "Listen again. Do you hear a person or a bell?"),
      ]),
      tryOut("What carries the ringing to your ears?", [
        card("the air", true, "Yes. So everybody near hears it at once."),
        card("a sheet of paper", false, "Nobody brings you anything. What is between you two?"),
      ]),
      tell("Now ask the three things about your question. What can this message do, and what not?"),
    ],
    another: [
      tell("Another way: be the message yourself, and go along on the trip."),
      tryOut("You are a note that is passed on in class. How do you get there?", [
        card("from hand to hand", true, "Yes. You are paper, so somebody must carry you."),
        card("to everybody at once", false, "There is only one of you. Who holds you now?"),
      ]),
      tryOut("You are a shout across the playground. Who gets you?", [
        card(
          "all who stand near",
          true,
          "Yes. Quick, and for many. But not for somebody far away.",
        ),
        card("one friend in another town", false, "How far does a shout get?"),
      ]),
      tell(
        "Now be the message in your question. Who or what carries you, and how long does it take?",
      ),
    ],
  },
  {
    kind: "sub-source-kind",
    band,
    prompt: "An old button, a school report and a lullaby: how does the past reach you?",
    steps: [
      tell(
        "A source is anything that tells us something. Ask how it reaches you.",
        "made or used: you can hold it",
        "drawn or painted: you look at it",
        "written: you read it",
        "told or sung: you listen",
        "people living now: you watch and ask",
      ),
      tryOut("Ouma sings a song that her own ouma sang. Nobody wrote it down. A source?", [
        card("yes, I listen to it", true, "Yes. It was passed on from mouth to mouth."),
        card("no, there is no paper", false, "It still comes from long ago. How did you get it?"),
      ]),
      tryOut("You find a button from an old coat. What do you do with it?", [
        card("hold it and look closely", true, "Yes. Somebody made it and somebody wore it."),
        card("read the words on it", false, "There are none. What is it made of? What was it for?"),
      ]),
      tell("Now ask of each thing in your question: hold, look, read, listen, or watch people?"),
    ],
    another: [
      tell(
        "Another way: build a museum with four tables and a door.",
        "table 1: things to hold · table 2: pictures",
        "table 3: words to read · table 4: a voice that tells",
        "the door: go out and see how people live today",
      ),
      tryOut("You have a rusty key from an old house. Where does it go?", [
        card("on table 1", true, "Yes. It is a thing that people used."),
        card("on table 4", false, "A key has no voice. What can you do with it?"),
      ]),
      tryOut("You have a list of names from 1920. Where does it go?", [
        card("on table 3", true, "Yes. Somebody wrote it, and you can read it."),
        card("out of the door", false, "These names are from 1920. What is on the paper?"),
      ]),
      tell("Now carry what is in your question into the museum. Where does it go, and why there?"),
    ],
  },
  {
    kind: "sub-count-years",
    band,
    prompt: "In which century was the year 650?",
    steps: [
      tell(
        "We count from the year 1. A century is 100 years.",
        "years 1 to 100: the 1st century",
        "years 101 to 200: the 2nd century",
      ),
      tryOut("In which century was the year 650?", [
        card("the 7th", true, "Yes. Six hundreds are full, and the seventh has begun."),
        card("the 6th", false, "The 6th stops at the year 600. Where is 650?"),
      ]),
      tell(
        "How much time lies between two years? Take the small one from the big one.",
        "from 650 to 850: 850 − 650 = 200 years",
      ),
      tryOut("History often says 'about'. Which one is about 200 years?", [
        card("190 years", true, "Yes. That is close to 200."),
        card("20 000 years", false, "Count the noughts. That is a hundred times as long."),
      ]),
      tell("Now write your years on a line. Count the hundreds, and look well at the noughts."),
    ],
    another: [
      tell(
        "Another way: walk back in time. One step is 100 years, longer than most people live.",
        "10 steps: 1 000 years",
        "10 000 steps: 1 000 000 years",
      ),
      tryOut("You take five steps back. How long ago is that?", [
        card("500 years", true, "Yes. Five times a hundred."),
        card("50 years", false, "That is only half a step. Count in hundreds."),
      ]),
      tryOut("You want to go a million years back. How do you get there?", [
        card("walk for hours", true, "Yes. Ten thousand steps. Kings and towns lie much nearer."),
        card("take about ten steps", false, "Ten steps is 1 000 years. Compare the noughts."),
      ]),
      tell("Now walk to the time in your question. Is it a few steps, dozens, or many thousands?"),
    ],
  },
  {
    kind: "sub-change-same",
    band,
    prompt: "A school in 1960 and the same school now: what is new, and what went on?",
    steps: [
      tell(
        "Put then and now next to each other. Compare one thing at a time.",
        "then: 80 children · two rooms · a bell",
        "now: 600 children · twenty rooms · a bell",
      ),
      see(
        ["then: two rooms · a bell", "now: twenty rooms · a bell"],
        "What is the same in both lines?",
        [
          card("the bell", true, "Yes. It was there then, and it is there now."),
          card("the rooms", false, "Count them in both lines. What do you see?"),
        ],
      ),
      tryOut("The school needed eighteen more rooms. What does that show you?", [
        card("more children came", true, "Yes. What you find tells you how life changed."),
        card("everybody left", false, "Who would build rooms for nobody?"),
      ]),
      tell("Both can be true at the same time. The place changes, and the lessons go on."),
      tell(
        "Now make two lines for your question: earlier and later. What is new, and what goes on?",
      ),
    ],
    another: [
      tell(
        "Another way: be a big tree in the school grounds. You stand there for a hundred years.",
      ),
      tryOut("What do you see every single year?", [
        card("children who play", true, "Yes. Other children each time, but the playing goes on."),
        card("the same children", false, "They grow up and leave. What comes back every year?"),
      ]),
      tryOut("One year there is a gate, and one person decides who comes in. What is new?", [
        card("who decides", true, "Yes. Before that, everybody just walked in."),
        card("that children come", false, "They always came. What was not there last year?"),
      ]),
      tell(
        "Now be the tree in your question. What do you see all the time, and what is suddenly new?",
      ),
    ],
  },
  {
    kind: "sub-food-way",
    band,
    prompt: "One family fishes, one keeps goats, one grows pumpkins. How does each one live?",
    steps: [
      tell(
        "First ask how people get their food. Much of their life follows from that.",
        "from the wild: they go where the food is",
        "from herds: they go where the grass is",
        "from fields: they stay near their crops",
      ),
      tryOut("The grass is finished where the goat family lives. What do they do?", [
        card("go on to new grass", true, "Yes. Their animals must eat, so they move along."),
        card("sit and wait for pumpkins", false, "They live from goats. What do goats need?"),
      ]),
      tryOut("The pumpkins are still green. Why does that family stay?", [
        card("the crop needs care", true, "Yes. Nobody can carry a field along."),
        card("they follow the goats", false, "That is the other family. What grows here?"),
      ]),
      tell("People also mixed these ways and learnt from each other. Look for what mattered most."),
      tell(
        "Now ask about the people in your question: wild, herds or fields? What follows from that?",
      ),
    ],
    another: [
      tell("Another way: help a family to pack. Take only what fits the way they live."),
      tryOut("This family lives from wild food and walks far. What do you leave out?", [
        card("a plough", true, "Yes. They plant nothing, and it is heavy to carry."),
        card("a bag for berries", false, "They use that every day. What do they never need?"),
      ]),
      tryOut("This family lives from sheep. What do they look after first when they move?", [
        card("the animals", true, "Yes. Milk and wool both come from them."),
        card("the garden", false, "They leave the land behind. What walks along with them?"),
      ]),
      tell(
        "Now pack for the people in your question. What goes in, and what would they never have?",
      ),
    ],
  },
  {
    kind: "sub-heritage",
    band,
    prompt: "An old lighthouse, a clapping game and a waterfall: are they all heritage?",
    steps: [
      tell(
        "Heritage comes from before us, and we want to keep it. Ask what kind it is.",
        "made by people, you can touch it: tangible",
        "people sing, tell or do it: intangible",
        "made by nature: natural",
      ),
      tryOut("Children teach each other a clapping game. Can you put it in a box?", [
        card("no, you have to do it", true, "Yes. It lives because people go on doing it."),
        card("yes, in a glass case", false, "You can keep a photo. But where is the game itself?"),
      ]),
      tryOut("Who made the waterfall?", [
        card("nature did", true, "Yes. We did not build it, but we can look after it."),
        card("a builder, long ago", false, "Water and rock did this work. Nobody drew a plan."),
      ]),
      tell("We also remember people for what they did.", "a nurse who started the first clinic"),
      tell(
        "Now ask: can I touch it, do people do it, did nature make it, or did somebody achieve it?",
      ),
    ],
    another: [
      tell("Another way: how do you save it, so that it is still there in a hundred years?"),
      tryOut("The old lighthouse stands in wind and rain. What does it need?", [
        card("somebody who repairs it", true, "Yes. Stone and wood wear away."),
        card(
          "somebody who learns it",
          false,
          "You cannot learn a wall by heart. What does rain do?",
        ),
      ]),
      tryOut("The clapping game gets forgotten. What does it need?", [
        card("children who play it", true, "Yes. It has to go from one person to the next."),
        card("a lock on the door", false, "Locked up, nobody learns it. Then it is gone."),
      ]),
      tell(
        "Now save what is in your question. Repair it, pass it on, protect the land, or tell of it?",
      ),
    ],
  },
  {
    kind: "sub-why-trade",
    band,
    prompt: "One village has plenty of fish, the next one plenty of honey. What happens?",
    steps: [
      tell(
        "Goods go from where there is plenty to where people want them.",
        "village A: plenty of fish, no honey",
        "village B: plenty of honey, no fish",
      ),
      see(["A: plenty of fish", "B: plenty of honey"], "What leaves village A?", [
        card("fish", true, "Yes. They have more of it than they need."),
        card("honey", false, "Where would A get it? Look at what it has plenty of."),
      ]),
      tryOut("Zodwa buys fish in A for 5 shells and sells it in B for 8. What does she gain?", [
        card(
          "3 shells",
          true,
          "Yes. She did not catch one fish. She carried it where it is wanted.",
        ),
        card("nothing", false, "She gave 5 and got 8. What is left in her hand?"),
      ]),
      tell("Others can gain too: who carries the goods, and who rules the road and the market."),
      tell("Now ask what each place in your question has plenty of. Which way does each thing go?"),
    ],
    another: [
      tell("Another way: load a cart. It may not drive empty, not there and not back."),
      tryOut(
        "Your village makes baskets. The town by the sea has shells. What do you load at home?",
        [
          card("baskets", true, "Yes. In the town people do not have them."),
          card("shells", false, "You have none at home. Where do they lie?"),
        ],
      ),
      tryOut("The baskets are sold. What do you load for the way back?", [
        card("shells", true, "Yes. At home they are scarce, so people want them."),
        card("the same baskets", false, "At home everybody has some. Who would want them?"),
      ]),
      tell(
        "Now load the cart in your question. What goes, what comes back, and who earns from it?",
      ),
    ],
  },
  {
    kind: "sub-led-to",
    band,
    prompt: "In 1950 a small town got a railway station. What led to it, and what came of it?",
    steps: [
      tell(
        "A cause comes first and helps to make something happen. A result follows from it.",
        "cause → what happened → result",
      ),
      tryOut("In 1948 a mine opened near the town. Its ore had to get away. Where does that go?", [
        card("it is a cause", true, "Yes. It came first, and it gave people a reason to build."),
        card("it is a result", false, "Look at the years. What was there before the station?"),
      ]),
      tryOut("By 1960 there were shops round the station. Where does that go?", [
        card("it is a result", true, "Yes. People came by train, and then the shops came."),
        card("it is a cause", false, "Did those shops stand there in 1950? Look at the years."),
      ]),
      tryOut("The mayor moved house in 1949. Is that also a cause?", [
        card("no, earlier is not enough", true, "Yes. The station would have come without it too."),
        card("yes, it was earlier", false, "Did the station come because of that move?"),
      ]),
      tell("Now ask of each answer: before or after, and did it really help to make it happen?"),
    ],
    another: [
      tell("Another way: ask two small questions over and over.", "← why?          and then? →"),
      tryOut("In a dry year people left a village. Ask: why?", [
        card(
          "the wells were empty",
          true,
          "Yes. And why were they empty? So you can go on asking.",
        ),
        card("the school closed", false, "That happened after they left. Look the other way."),
      ]),
      tryOut("The people had left. Ask: and then?", [
        card("nobody used the fields", true, "Yes. One thing leads to the next."),
        card("it had not rained", false, "That was there already. Ask what happened afterwards."),
      ]),
      tell("There is often more than one reason.", "no water · work in town · family there"),
      tell(
        "Now look: does your question ask 'why?' or 'and then?' Go that way, and only that way.",
      ),
    ],
  },
  {
    kind: "sub-law-who",
    band,
    prompt: "A soccer league has a founding book, a committee and a referee. Who does what?",
    steps: [
      tell(
        "Ask three things about a law or a rule.",
        "Who makes it?",
        "Who decides if it was broken?",
        "Who must keep to it?",
      ),
      tryOut("A player says: 'That was no foul!' Who decides?", [
        card(
          "the referee",
          true,
          "Yes. The referee does not write rules, but judges what happened.",
        ),
        card("the committee", false, "They write the rules. Who judges during the match?"),
      ]),
      tryOut("The committee wants a rule that goes against the founding book. May it?", [
        card("no, the book is higher", true, "Yes. Every new rule has to agree with it."),
        card("yes, it makes the rules", false, "It does, but it too must keep to the book."),
      ]),
      tryOut("Who must keep to the rule about boots?", [
        card(
          "every player in the league",
          true,
          "Yes, the star too. But not people in the street.",
        ),
        card("only the new players", false, "Would that be fair? Then it is not the same for all."),
      ]),
      tell("Now ask the three things about your question. And which one stands above the others?"),
    ],
    another: [
      tell(
        "Another way: follow a made-up law on its way: 'Every bicycle must have a bell.'",
        "desk 1: people talk about it and vote",
        "desk 2: people see to it that it happens",
        "desk 3: people listen to both sides and decide",
      ),
      tryOut("Somebody says: 'My horn is also a bell!' At which desk does that belong?", [
        card("at desk 3", true, "Yes. The law is there already. Now somebody must judge."),
        card("at desk 1", false, "There they make new laws. This law is there already."),
      ]),
      tryOut("Ma says: 'No bicycles in our kitchen!' Does that need a desk?", [
        card("no, it is for our house", true, "Yes. It counts for a small group only."),
        card("yes, it is for everybody", false, "Must your neighbour also keep to it?"),
      ]),
      tell("Now bring your question to the right desk, or leave it at home. Who must keep to it?"),
    ],
  },
  {
    kind: "sub-tool-solves",
    band,
    prompt: "What is a wheelbarrow for? Look at how it is made.",
    steps: [
      tell(
        "Look at the thing and ask two questions.",
        "What was difficult without it?",
        "What can it do, because it is made like that?",
      ),
      tryOut(
        "A wheelbarrow has a wheel, a deep tray and two handles. What was difficult without it?",
        [
          card(
            "moving heavy loads",
            true,
            "Yes. The wheel carries, and the tray holds it together.",
          ),
          card("telling the time", false, "Look at the parts. What does a deep tray do?"),
        ],
      ),
      tryOut("A sieve is a bowl full of small holes. Which problem does it solve?", [
        card("getting lumps out", true, "Yes. The fine bits fall through, the lumps stay behind."),
        card("carrying water", false, "Look at the holes. What would the water do?"),
      ]),
      tell(
        "Now ask the two questions about your question. What is the thing like, and what does it help?",
      ),
    ],
    another: [
      tell("Another way: take the thing away, and see what goes wrong."),
      tryOut("You take the rope and bucket away from a deep well. What goes wrong?", [
        card("nobody can get water", true, "Yes. So that was their job: to reach deep down."),
        card("the well runs dry", false, "The water is still there. What can people not do now?"),
      ]),
      tryOut("You take the lid off a tin of rusks. What goes wrong?", [
        card("they get damp and soft", true, "Yes. So the lid keeps the air and ants out."),
        card("they roll away", false, "They lie still. What can get in now?"),
      ]),
      tell("Now take each thing in your question away. What can people not do any more?"),
    ],
  },
  {
    kind: "sub-sound-made",
    band,
    prompt: "A guitar, a gong and an old bowl: how does each one make a sound?",
    steps: [
      tell("Ask what your hands or your mouth must do.", "hit it · shake it · pluck it · blow"),
      tryOut("A guitar has six strings. What do your fingers do?", [
        card("pluck the strings", true, "Yes. Then the strings tremble, and you hear them."),
        card("shake the whole guitar", false, "Nothing rattles inside it. Look at the strings."),
      ]),
      tryOut("Which one from the kitchen goes on sounding after a tap?", [
        card("a steel bowl", true, "Yes. It is hard and can tremble freely."),
        card("a folded cloth", false, "It is soft and cannot tremble. You hear almost nothing."),
      ]),
      tryOut("Can you play a whole tune on one gong?", [
        card("no, it has one note", true, "Yes. A tune needs notes from low to high."),
        card("yes, any tune", false, "Sing a tune you know. Does it stay on one note?"),
      ]),
      tell("Now play each thing in your question in the air. What do your hands or your mouth do?"),
    ],
    another: [
      tell("Another way: close your eyes while somebody plays. Listen to how the sound begins."),
      tryOut("First you hear a breath, and then a long note. What was it?", [
        card("something you blow", true, "Yes. The player's breath makes the air sound."),
        card("something you shake", false, "That gives lots of small clicks. What was first?"),
      ]),
      tryOut("You hear many tiny clicks, like rain on a roof. What was it?", [
        card("something you shake", true, "Yes. Small things inside knock against each other."),
        card("something with strings", false, "A string hums on. These clicks are short."),
      ]),
      tell("Now listen in your mind to each thing in your question. How does its sound begin?"),
    ],
  },
  {
    kind: "sub-beats-bar",
    band,
    prompt: "A song is in 5/4 time. How do you count it?",
    steps: [
      tell(
        "Look at the numbers. The top number counts the beats. A 4 below means crotchet beats.",
        "5/4:  | tap tap tap tap tap | tap tap ..",
      ),
      tryOut("So when do you begin again at one?", [
        card("after five", true, "Yes. Then the bar is full, and a new one begins."),
        card("after every line", false, "A line of music can have many bars. Look at the 5."),
      ]),
      tryOut("There are two minims in a bar of 5/4. What can you still add?", [
        card("one more beat", true, "Yes. 2 + 2 + 1 = 5. Now the bar is full."),
        card("nothing more", false, "A minim lasts two beats. Add up: is it five yet?"),
      ]),
      tell("Now count your question aloud. Lean on your voice each time you begin again at one."),
    ],
    another: [
      tell(
        "Another way: think of egg boxes. Each box is a bar, and each hole is one beat.",
        "5/4: every box has five holes",
      ),
      tryOut("A minim fills two holes. How many minims go into a box with five holes?", [
        card("two, and one hole is left", true, "Yes. A shorter note must fill that hole."),
        card("five", false, "Each one takes two holes. Fill the box and count."),
      ]),
      tryOut("You march while you fill the boxes. At which hole do you stamp your foot?", [
        card("the first of each box", true, "Yes. So everybody hears where the bar begins."),
        card("the last of each box", false, "Try it: where do you feel a new start?"),
      ]),
      tell("Now take boxes with the right number of holes for your question. Fill them and count."),
    ],
  },
  {
    kind: "sub-listen-for",
    band,
    prompt: "A mosquito flies closer and closer to your ear. What changes in its sound?",
    steps: [
      tell(
        "A sound can change in many ways. Ask about one thing at a time.",
        "high or low?  ·  loud or soft?",
        "fast or slow?  ·  long or short?",
        "separate or joined?",
      ),
      tryOut("The mosquito flies closer. What changes most?", [
        card(
          "it gets louder",
          true,
          "Yes. And your heart beats faster: sounds make you feel things.",
        ),
        card("it gets longer", false, "It was buzzing all the time. What is different close by?"),
      ]),
      tryOut("You walk evenly and clap the names Sam and No-ma-thi. What never changes?", [
        card("your steps", true, "Yes. Your hands clap a pattern on top of those steps."),
        card("your claps", false, "One name has more claps than the other. And your feet?"),
      ]),
      tell("A sound can also paint a picture. Then it copies what the real thing does."),
      tell(
        "Now ask the questions about the sounds in your question. What do they do, or what do they paint?",
      ),
    ],
    another: [
      tell(
        "Another way: let your hand draw the sound in the air.",
        "hand up: high · wide hand: loud · quick hand: fast",
      ),
      tryOut("A tired bee hums lower and slower. What does your hand do?", [
        card("sinks slowly", true, "Yes. Two things changed, and your hand showed both."),
        card("jumps up quickly", false, "Hum it yourself. Does it go up or down?"),
      ]),
      tryOut("Somebody tiptoes over dry leaves. Which sound draws that?", [
        card("paper, crushed gently", true, "Yes. Soft and short, just like the steps."),
        card("one long drum roll", false, "That is loud and long. How do tiptoes sound?"),
      ]),
      tell("Now draw the sounds in your question in the air. What does your hand do?"),
    ],
  },
  {
    kind: "sub-colour-wheel",
    band,
    prompt: "Two colours on the colour wheel: are they neighbours, or do they face each other?",
    steps: [
      tell(
        "Draw a circle with six slices. Put the three primary colours in, and skip one slice each time.",
        "red · ? · yellow · ? · blue · ?",
        "each ? is the mixture of the two next to it",
      ),
      tryOut("You stand on one slice. How many slices on is the one facing you?", [
        card("three", true, "Yes. Colours that face each other are complementary."),
        card("one", false, "That is next door. Walk on to the other side of the circle."),
      ]),
      tryOut("What do two colours next door to each other share?", [
        card("some of the same paint", true, "Yes. That is why they look alike. They are related."),
        card("nothing at all", false, "One of them was mixed with the other. Look at the circle."),
      ]),
      tell("Colours that face each other look least alike. Side by side they stand out strongly."),
      tell("Now fill in your circle yourself. Where do the colours of your question stand?"),
    ],
    another: [
      tell("Another way: forget the circle. Take three pots of paint.", "red · yellow · blue"),
      tryOut("You mix two of them, and one pot stays shut. What is that colour to your mixture?", [
        card("its opposite", true, "Yes. Your mixture has nothing of it: complementary."),
        card("its neighbour", false, "A neighbour is in the mixture. This pot stayed shut."),
      ]),
      tryOut("How do you find out if two colours are related?", [
        card("see if they share a pot", true, "Yes. Related colours have some of the same paint."),
        card("see which one is nicer", false, "People differ about that. Ask what is in them."),
      ]),
      tell("Now open the pots for your question. What goes into each colour, and what stays shut?"),
    ],
  },
  {
    kind: "sub-note-beats",
    band,
    when: ownLesson("note values"),
    prompt: "Two semiquavers and a crotchet: how long do they last together?",
    steps: [
      tell(
        "The crotchet is our beat: one tap of your foot. Work out every other note from there.",
        "each flag on the stem: half as long",
        "an open note with a stem: twice as long",
        "an open note without a stem: twice as long again",
      ),
      tryOut("A semiquaver has two flags. How many of them fit in one tap?", [
        card("four", true, "Yes. Halve the crotchet, and halve it again."),
        card("eight", false, "That is one flag too many. Halve once for each flag."),
      ]),
      tryOut("Two semiquavers and a crotchet: how long is that?", [
        card("one and a half beats", true, "Yes. ¼ + ¼ + 1. Write it above the notes and add."),
        card("three long beats", false, "Two of them are very short. How much is each one?"),
      ]),
      tell("A rest is a silence, but it also takes time. It has the name of a note."),
      tell(
        "Now write the beats above each note or rest in your question. Start from the crotchet.",
      ),
    ],
    another: [
      tell(
        "Another way: lay strips of paper on a table. A crotchet strip is as long as your finger.",
        "shorter notes: fold the strip",
        "longer notes: lay more strips in a row",
      ),
      tryOut("You need a strip for a semiquaver, the one with two flags. What do you do?", [
        card("fold it, and fold again", true, "Yes. One fold for each flag."),
        card("lay a strip next to it", false, "That makes it longer. What does a flag do?"),
      ]),
      tryOut("There is a rest in the music. What do you lay down?", [
        card("a gap of the right length", true, "Yes. You hear nothing, but the time goes on."),
        card("nothing, I close up", false, "Then the next note comes too soon."),
      ]),
      tell("Now lay the strips for your question in a row. How many fingers long is the row?"),
    ],
  },
  {
    kind: "sub-design-stage",
    band,
    prompt: "Themba makes a hat for his baby sister. What comes first, and what comes after that?",
    steps: [
      tell("Designing is a journey with stops.", "find out → plan → make → test → show"),
      inOrder("Tap the steps of Themba's journey in the right order.", [
        card("measure her head", true, "Yes. First find out what is needed."),
        card("draw the hat", true, "Yes. Now there is a plan.", "He does not know the size yet."),
        card("cut and sew", true, "Yes. That is the making.", "Without a plan, where must he cut?"),
        card("try it on her", true, "Yes. Now he sees if it works.", "There is no hat yet."),
      ]),
      tryOut("The hat falls over her eyes. What now?", [
        card("go back and change it", true, "Yes. A test shows you which stop to go back to."),
        card("call it finished", false, "Then the test was for nothing. What did it show?"),
      ]),
      tell("The making has an order of its own too.", "thread the needle → sew → cut the thread"),
      tell(
        "Now look for the stop in your question. What is done already, and what must come next?",
      ),
    ],
    another: [
      tell("Another way: listen to what somebody says. It tells you how far they are."),
      tryOut("'What do other hats look like, and what goes wrong with them?' How far is she?", [
        card("still finding out", true, "Yes. She wants to learn from what is there already."),
        card("busy testing her own", false, "She does not have one yet. What is she asking about?"),
      ]),
      tryOut("'Where is my cloth, and where are my scissors?' How far is she?", [
        card("starting to make it", true, "Yes. Getting everything ready belongs to the making."),
        card("showing it to others", false, "There is nothing to show yet. What does she need?"),
      ]),
      tell("Now listen to your question. Is somebody asking, planning, working or judging?"),
    ],
  },
  {
    kind: "sub-brief-spec",
    band,
    prompt: "'Design a bird table.' 'It must carry 2 kg.' 'We have R50.' Are these the same?",
    steps: [
      tell(
        "These sentences look alike, but each has its own job. Ask what it does.",
        "the whole task → design brief",
        "something to check on the product → specification",
        "a limit on your time, money or materials → constraint",
      ),
      tryOut("'Design a bird table for the old-age home.' What does this sentence do?", [
        card(
          "gives the whole task",
          true,
          "Yes. You know what, and who it is for. No details yet.",
        ),
        card("gives one exact size", false, "Look for a number. There is none."),
      ]),
      tryOut("'It must carry 2 kg of seed and water.' What can you do with this one?", [
        card(
          "check it with a scale",
          true,
          "Yes. In the end you can say: it does, or it does not.",
        ),
        card("only guess", false, "Put 2 kg on the table. What do you see?"),
      ]),
      tryOut("'There is only R50 to spend.' What does this one do?", [
        card("sets a limit", true, "Yes. It is not about the table, but about what you have."),
        card("says who it is for", false, "No person is named. What may you not do?"),
      ]),
      tell(
        "Now ask what each sentence in your question does: whole task, something to check, or limit?",
      ),
    ],
    another: [
      tell("Another way: you phone a carpenter. Play the call in your mind."),
      tryOut("What do you say first?", [
        card(
          "what I need, and who for",
          true,
          "Yes. Without that she does not know where to start.",
        ),
        card("use 3 cm screws", false, "Screws for what? She knows nothing about the table yet."),
      ]),
      tryOut("She asks: 'How will we see that it is good?' What is a helpful answer?", [
        card("it must not tip over", true, "Yes. She can try that out."),
        card("it must be super nice", false, "What is nice? Give her something to check."),
      ]),
      tell(
        "Now put the sentences of your question in the call. Which opens it? Which can she check?",
      ),
    ],
  },
  {
    kind: "sub-fit-purpose",
    band,
    prompt:
      "Which shoe is best for a hike on wet rocks: the smartest, the newest or the one that grips?",
    steps: [
      tell(
        "Do not ask what you like best. Ask what it must do.",
        "Who uses it, where, and for what?",
        "What can go wrong there?",
      ),
      tryOut("A hike on wet rocks. What must the shoe do first?", [
        card("grip the rock", true, "Yes. That is where it can go wrong."),
        card("match my shirt", false, "The rocks do not see your shirt. What can go wrong there?"),
      ]),
      tryOut("This shoe grips, but it weighs 4 kg. Is it good for the hike?", [
        card(
          "no, think of the walking",
          true,
          "Yes. One good point is not enough. Check them all.",
        ),
        card("yes, it grips", false, "Now lift your foot a thousand times. And then?"),
      ]),
      tryOut("A friend says: 'I just do not like it.' Does that help the maker?", [
        card("no, give a reason", true, "Yes. 'It slips on wet stone' helps. That can be fixed."),
        card("yes, that is enough", false, "What must the maker change? Nobody knows."),
      ]),
      tell("Now list what the thing in your question must do. Hold each answer next to that list."),
    ],
    another: [
      tell("Another way: send the thing to work for a day, and watch what happens to it."),
      tryOut("A paper bag must carry shopping home in the rain. What do you see?", [
        card("the bottom tears", true, "Yes. So it is good for bread, but not for this job."),
        card("it gets stronger", false, "What does water do to paper? Look at the bottom."),
      ]),
      tryOut("Two bags want the job. How do you choose fairly?", [
        card("give both the same test", true, "Yes. The same load, the same rain, the same road."),
        card("take my friend's bag", false, "Does a friend's bag carry better? Test it."),
      ]),
      tell(
        "Now send the thing in your question to work. What goes well there, and what goes wrong?",
      ),
    ],
  },
  {
    kind: "sub-drawing-job",
    band,
    prompt: "You want to build a rabbit hutch. What must your drawing show?",
    steps: [
      tell(
        "Drawings have different jobs. Ask who needs the drawing, and when.",
        "you, now: quick and rough, before the idea is gone",
        "somebody who wants to see it: with depth",
        "somebody who must build it: flat, with every size",
      ),
      tryOut("The carpenter must saw the planks. What does she need on paper?", [
        card("the exact sizes", true, "Yes. With those she can begin."),
        card("grass and rabbits", false, "That is pretty, but where must she saw?"),
      ]),
      tryOut("Your friend wants to see how deep the hutch is. What do you draw?", [
        card(
          "slanted lines to the back",
          true,
          "Yes. The front stays flat, and the depth slants away.",
        ),
        card("only the front", false, "From the front nobody can see how deep it is."),
      ]),
      tell(
        "Begin with faint lines: you will rub them out. At the end, go over the edges you can see.",
      ),
      tell("Now ask who needs the drawing in your question, and for what. What must be on it?"),
    ],
    another: [
      tell("Another way: hold a small box up in front of one eye."),
      tryOut("You see only one side of it. How would you draw that?", [
        card("flat, like a window", true, "Yes. Long and high, but no depth."),
        card("with slanted lines", false, "You cannot see anything slanted yet. Turn the box."),
      ]),
      tryOut("You turn the box a little. What do you see now that you did not see before?", [
        card("how deep it is", true, "Yes. Now there is a third direction in your drawing."),
        card(
          "how many cm it is",
          false,
          "Nobody can see that. Somebody must measure and write it.",
        ),
      ]),
      tell("Now hold the thing in your question like that. One side or depth? Rough or measured?"),
    ],
  },
  {
    kind: "sub-structure",
    band,
    prompt: "A washing rack, a ping-pong ball and a brick: what holds each one up?",
    steps: [
      tell(
        "Ask how it is built. Cut it open in your mind.",
        "separate parts, joined → frame",
        "a thin outside, hollow → shell",
        "full all the way through → solid",
      ),
      tryOut("A ping-pong ball is thin, and there is only air inside. How is it built?", [
        card("like a shell", true, "Yes. The thin outside does all the work."),
        card("like a brick", false, "A brick is full. What is inside this ball?"),
      ]),
      tryOut("A washing rack is rods with air between them. Is it weak because of the gaps?", [
        card("no, the rods carry it", true, "Yes. They are joined, so they hold each other up."),
        card("yes, it must be filled", false, "It carries wet washing. What does that work?"),
      ]),
      tell("Nature builds like this as well.", "a snail's house · a skeleton · a rock"),
      tell(
        "Now cut each thing in your question open in your mind. Parts, a thin outside, or full?",
      ),
    ],
    another: [
      tell("Another way: build a small house in three ways. What does each one feel like?"),
      tryOut("You tie sticks together with string. What do you have?", [
        card("something you see through", true, "Yes. Like a skeleton, and light to carry."),
        card("a heavy lump", false, "There is air between the sticks. Lift it up."),
      ]),
      tryOut("You make it from one big lump of clay, without a room inside. What do you have?", [
        card("something heavy and full", true, "Yes. It is strong because there is so much of it."),
        card("something thin and hollow", false, "You did not leave a room. What is inside?"),
      ]),
      tell(
        "Now ask how you would copy the things in your question: sticks, a thin sheet or a lump?",
      ),
    ],
  },
  {
    kind: "sub-push-pipe",
    band,
    prompt:
      "You squeeze a closed bottle, first with water in it and then with air. What do you feel?",
    steps: [
      tell(
        "Ask two things about a push through a pipe.",
        "1  What is inside: air (pneumatic) or liquid?",
        "2  Which end is wider?",
      ),
      tryOut("The bottle is closed tightly. When can you squeeze it in more?", [
        card("with air in it", true, "Yes. Air can be squashed. Water hardly can."),
        card("with water in it", false, "Try it. Water leaves no room to squeeze."),
      ]),
      tryOut("You pour a narrow glass of water into a wide dish. How high does the water stand?", [
        card(
          "lower than in the glass",
          true,
          "Yes. The same water, but spread out. It rises less.",
        ),
        card("just as high", false, "The dish is much wider. Where does the water go?"),
      ]),
      tell("With liquid you swap: what you lose in distance, you win in force. Never both."),
      tell("Now ask the two things about your question. What happens to the push along the way?"),
    ],
    another: [
      tell("Another way: push a row of toy blocks over the table. The last one must move."),
      tryOut("The blocks all touch each other. You push the first. What does the last one do?", [
        card("moves at once", true, "Yes. That is how liquid passes on a push."),
        card("waits a little", false, "There is no gap anywhere. What can it wait for?"),
      ]),
      tryOut("You put a soft sponge between the blocks. What does the last one do now?", [
        card("moves later and less", true, "Yes. First the sponge gives in. Air does that too."),
        card("moves further", false, "Part of your push goes into the sponge. What is left?"),
      ]),
      tryOut(
        "One bucket of water goes into a narrow pipe and one into a wide pipe. Where is it deepest?",
        [
          card(
            "in the narrow pipe",
            true,
            "Yes. In the wide one it rises less, but there it pushes against more.",
          ),
          card("in the wide pipe", false, "There it has more room sideways. So how high is it?"),
        ],
      ),
      tell(
        "Now look at your question. Is there a sponge in the pipe, and is an end narrow or wide?",
      ),
    ],
  },
  {
    kind: "sub-magnet-pick",
    band,
    prompt: "A magnet moves over Ouma's sewing box. What jumps up, and what stays?",
    steps: [
      tell(
        "A magnet does not pull every metal. Ask what the thing is made of.",
        "iron in it → the magnet pulls it",
        "no iron in it → most metals just stay there",
      ),
      tryOut("The pins jump up. Ouma's gold ring stays. What does that tell you?", [
        card(
          "there is iron in the pins",
          true,
          "Yes. Both are metal, but only one has iron in it.",
        ),
        card("the ring is too heavy", false, "It is light. What is it made of?"),
      ]),
      tryOut(
        "The pins must fall back into the box by themselves. Which kind of magnet can do that?",
        [
          card(
            "one that works on current",
            true,
            "Yes. No current, no pull. Then everything falls.",
          ),
          card("one that is stronger", false, "That one holds the pins even better."),
        ],
      ),
      tell("Do not mix up two things.", "Does a magnet pull it?", "Does current flow through it?"),
      tell(
        "Now ask: what is the thing in my question made of, and must the magnet be able to let go?",
      ),
    ],
    another: [
      tell("Another way: be the magnet yourself. All kinds of rubbish goes past you on a belt."),
      tryOut("A glass jar, a foil pie dish and a rusty bolt go past. What do you grab?", [
        card("the rusty bolt", true, "Yes. Rust is a sign of iron."),
        card("the pie dish", false, "It is metal, but without iron. You feel nothing."),
      ]),
      tryOut("You hang over the right bin with your bolt. How does it get in?", [
        card("my current is cut", true, "Yes. That is why such a magnet is so useful."),
        card("I pull harder", false, "Then it sticks even tighter. What must stop?"),
      ]),
      tell(
        "Now be the magnet in your question. What do you feel, what not, and who switches you off?",
      ),
    ],
  },
  {
    kind: "sub-make-use",
    band,
    prompt:
      "Gogo sews curtains, and Mr Adams washes dogs. Who makes, who buys, and what do you get?",
    steps: [
      tell(
        "Ask two things.",
        "Who makes or does it? The producer.",
        "Who buys and uses it? The consumer.",
      ),
      tryOut("Gogo sews curtains to sell. Today she buys thread. Which one is she today?", [
        card(
          "the one who buys",
          true,
          "Yes. Yesterday she made something, today she buys. Both can be.",
        ),
        card("the one who sells", false, "That was yesterday. What is she doing in the shop?"),
      ]),
      tryOut("Mr Adams washes your dog. What can you put in your bag afterwards?", [
        card(
          "nothing, it was work",
          true,
          "Yes. Work for somebody is a service. A thing is a good.",
        ),
        card("the washing", false, "It happened, and then it was over. What did you pay for?"),
      ]),
      tell("Now ask about your question: who makes or does, who uses? Can it go in a bag?"),
    ],
    another: [
      tell(
        "Another way: draw two arrows between two people.",
        "money →",
        "← the thing or the work",
      ),
      tryOut("You pay a neighbour to cut your grass. Who gets the money?", [
        card("the neighbour", true, "Yes. The money goes to the one who does the work."),
        card(
          "the one with the lawn",
          false,
          "That is you, and you pay. Which way does the arrow go?",
        ),
      ]),
      tryOut("Can the neighbour cut your grass today and keep that work on a shelf?", [
        card("no, it happens now", true, "Yes. You can keep a spade, but not the cutting."),
        card(
          "yes, next to the spade",
          false,
          "The spade is a thing. What does the work look like?",
        ),
      ]),
      tell(
        "Now draw the two arrows for your question. Who stands at each end, and what goes along?",
      ),
    ],
  },
  {
    kind: "sub-barter",
    band,
    prompt: "You have eggs and you need a blanket. There is no money anywhere. What now?",
    steps: [
      tell(
        "Without money people make things themselves, or swap. Then three things must work out.",
        "Does the other one want what I have?",
        "How many eggs for one blanket?",
        "Will my eggs last until then?",
      ),
      tryOut("The weaver does not want eggs. What can you do?", [
        card("look for somebody else", true, "Yes. And that can take a long time."),
        card("give her a coin", false, "There are no coins in this story. What do you have?"),
      ]),
      tryOut("Now there is money. What can it do that an egg cannot?", [
        card("lie in a tin for a year", true, "Yes. And every shop takes it."),
        card("break on the floor", false, "That is what the egg does. What is better about money?"),
      ]),
      tell(
        "Money has three jobs. In each story, ask which one it is doing.",
        "you pay · you put it away · you see what costs more",
      ),
      tell(
        "Now look at your question. Do people swap or pay, and what does that make easy or hard?",
      ),
    ],
    another: [
      tell(
        "Another way: play a game with cards: soap, shoes, bread. The first round has no money.",
      ),
      tryOut("You have 'soap' and want 'bread'. The bread player wants 'shoes'. What now?", [
        card("first swap for shoes", true, "Yes. One wish takes you two swaps."),
        card("just take the bread", false, "She wants something for it. What does she want?"),
      ]),
      tryOut("In round two everybody has play money too. What happens?", [
        card("the game goes faster", true, "Yes. Everybody takes it, so one swap is enough."),
        card("nobody can play", false, "You have more to offer now. Try the same wish again."),
      ]),
      tell("Now play your question. Is it round one or round two? How can you tell?"),
    ],
  },
  {
    kind: "sub-in-out-make",
    band,
    prompt: "A popcorn stall: what goes in, and what comes out?",
    steps: [
      tell(
        "Draw one arrow in and one arrow out.",
        "in: maize, a pot, somebody who works → inputs",
        "out: what they sell → output",
      ),
      tryOut("On which arrow does the pot belong?", [
        card("the arrow in", true, "Yes. They use it to make popcorn. They do not sell it."),
        card("the arrow out", false, "Does the customer go home with the pot?"),
      ]),
      tryOut("One bag of maize gave 50 packets. Now less burns, and it gives 60. What is better?", [
        card("more out, the same in", true, "Yes. They get more from what they use."),
        card("more in, the same out", false, "It was one bag both times. What did change?"),
      ]),
      tryOut("The stall buys a popcorn machine. What is true?", [
        card(
          "it helps, and it costs",
          true,
          "Yes. Somebody must pay for it, learn it and mend it.",
        ),
        card("it needs nothing", false, "What goes in, and who switches it on?"),
      ]),
      tell(
        "Now draw the two arrows for your question. What goes in, what comes out, what changes?",
      ),
    ],
    another: [
      tell("Another way: stand at the gate of a jersey workshop. Watch what drives in and out."),
      tryOut("A lorry full of wool drives in. What is the wool for?", [
        card("to make something of it", true, "Yes. It is used up inside the workshop."),
        card("it is ready to wear", false, "Could you put on a ball of wool?"),
      ]),
      tryOut("There is a new knitting machine. What could you see at the gate?", [
        card(
          "more jerseys go out",
          true,
          "Yes. And perhaps somebody who comes to mend the machine.",
        ),
        card("no more wool goes in", false, "A machine cannot knit without wool."),
      ]),
      tell(
        "Now stand at the gate in your question. What drives in, what drives out, and how much?",
      ),
    ],
  },
  {
    kind: "sub-profit-left",
    band,
    prompt: "Lindi's tin is full of money from her lemonade. Is all of it hers to keep?",
    steps: [
      tell(
        "Do not look only at what comes in. First take away everything it cost.",
        "what customers paid − all the costs = what is left",
      ),
      see(
        ["customers paid R120", "lemons R40 · cups R20 · taxi R10"],
        "How much is left for Lindi?",
        [
          card("R50", true, "Yes. 120 − 40 − 20 − 10 = 50. That is her profit."),
          card("R120", false, "She still has to pay for the lemons, the cups and the taxi."),
        ],
      ),
      tryOut("Tomorrow she wants more to be left. What helps?", [
        card(
          "good lemons that cost less",
          true,
          "Yes. Lower costs leave more, if people still buy.",
        ),
        card("a price of R1 a cup", false, "A cup costs her more than that. What is left then?"),
      ]),
      tell("One more thing: a full jug on the table brings in nothing. A customer does."),
      tell(
        "Now find what comes in and what must be paid in your question. What is left, and when?",
      ),
    ],
    another: [
      tell("Another way: take two jars. One is for what customers pay, one is for all the bills."),
      tryOut(
        "You pay every bill from the first jar. There are still coins in it. Whose are they?",
        [
          card("mine, I earned them", true, "Yes. The costs are covered, and this is over."),
          card("the lemon farmer's", false, "That bill is paid already. All of them are."),
        ],
      ),
      tryOut(
        "Next week the first jar is empty, and one bill is still lying there. What happened?",
        [
          card("it cost more than came in", true, "Yes. That is a loss."),
          card(
            "there was too much money",
            false,
            "The jar is empty. Which was more: bills or coins?",
          ),
        ],
      ),
      tell(
        "Now fill the two jars for your question. What belongs in which one, and which has more?",
      ),
    ],
  },
];
