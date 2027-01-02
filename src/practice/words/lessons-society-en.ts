/**
 * Strategy lessons for Geography, History and Life Skills, Grades 4 to 7 (DRAFT, 2 January 2027),
 * in English. Each has a second way that thinks in another picture. The questions are in
 * kinds-society.ts. Not read by a teacher yet.
 */
import { card, tell, tryOut, type WordLesson } from "./lesson";

export const SOC_LESSONS_EN: WordLesson[] = [
  {
    kind: "soc-front-doors",
    band: "4-7",
    prompt: "One place has 3 front doors, another has 3 000. What is different there?",
    steps: [
      tell(
        "Count the front doors. The more people, the more they need.",
        "very few doors → open land all round",
        "some doors → people share one shop",
        "thousands of doors → blocks of flats, buses, hooters",
      ),
      tryOut("Twenty families live near one another. What do they probably share?", [
        card("a clinic or a shop", true, "Yes. A few families often share one."),
        card("ten banks", false, "Who would stand in ten banks? Count the families again."),
      ]),
      tryOut("More and more people come to live there. What gets less?", [
        card("traffic", false, "More people also bring more cars and taxis."),
        card("open land", true, "Yes. Houses, shops and roads stand there now."),
      ]),
      tell("Now your question. Think of the front doors in each place, from fewest to most."),
    ],
    another: [
      tell(
        "Another way: stand still in the place and listen.",
        "only cows and wind → hardly any people",
        "children, one shop door → some people",
        "hooters and sirens → very many people",
      ),
      tryOut("You hear one tractor all day, and no neighbours. How many people live there?", [
        card("one or two families", true, "Yes. There is much land and there are few people."),
        card("thousands", false, "Thousands of people make more noise than one tractor."),
      ]),
      tell("Now listen in each place of your question. What do you hear there?"),
    ],
  },
  {
    kind: "soc-work-needs",
    band: "4-7",
    prompt: "A beekeeper, a window cleaner and a hairdresser: where does each one work?",
    steps: [
      tell(
        "Ask what the work cannot do without.",
        "land, plants or animals → out in the open",
        "machines, tall buildings, many buyers → big places",
        "people who need help → nearly everywhere",
      ),
      tryOut("A beekeeper needs flowers for his bees. Where does he work?", [
        card("among fields and trees", true, "Yes. The bees find their flowers there."),
        card("on the tenth floor", false, "What will the bees find to eat in there?"),
      ]),
      tryOut("People in big and small places need haircuts. Where can a hairdresser work?", [
        card(
          "only where buildings are tall",
          false,
          "Does hair grow only where buildings are tall?",
        ),
        card("in nearly any place", true, "Yes. Wherever people live, somebody cuts hair."),
      ]),
      tell("Now your question. What does each worker need around them to do the job?"),
    ],
    another: [
      tell("Another way: look at what the worker has in their hands."),
      tryOut("Somebody holds a wooden frame full of honeycomb. What must be near?", [
        card("beehives", true, "Yes. What is in the hands shows where the work is."),
        card("a till", false, "A till is for taking money. What holds the honey?"),
      ]),
      tell("Now look at the hands in your question. Where do you find the thing they hold?"),
    ],
  },
  {
    kind: "soc-in-and-out",
    band: "4-7",
    prompt: "You cannot read the sign on a building. How do you find out what it is for?",
    steps: [
      tell(
        "Stand at the door and look.",
        "Who or what goes in?",
        "What happens inside?",
        "Who or what comes out?",
      ),
      tryOut("Dirty washing goes in, clean washing comes out. What happens inside?", [
        card("clothes are washed", true, "Yes. What changed inside tells you the job."),
        card("clothes are sewn", false, "They were clothes already. What changed?"),
      ]),
      tryOut("Hay goes in, and you hear neighing. Whom is this building for?", [
        card("people who read", false, "Who eats hay, and who neighs?"),
        card("horses", true, "Yes. Not every building is for people."),
      ]),
      tell("Now your question. Stand at each door. What goes in, and what comes out?"),
    ],
    another: [
      tell("Another way: close the place for a week. Who has a problem?"),
      tryOut("The laundry is closed. Who stands there with a problem?", [
        card(
          "people with dirty washing",
          true,
          "Yes. Who is stuck shows you what the place was for.",
        ),
        card(
          "people with a sore tooth",
          false,
          "They need somebody else. What do they wash there?",
        ),
      ]),
      tell("Now close each place in your question. Who cannot do what they came for?"),
    ],
  },
  {
    kind: "soc-stays-there",
    band: "4-7",
    prompt: "A friend must find your tent at a big camp. What do you tell her to look for?",
    steps: [
      tell(
        "A good landmark passes two tests.",
        "1  Will it still be there tomorrow?",
        "2  Can a stranger see it easily?",
      ),
      tryOut("Which one will still be there tomorrow?", [
        card(
          "a dog that sleeps near the path",
          false,
          "Dogs get up and walk. Then your friend has nothing.",
        ),
        card("the flagpole on the hill", true, "Yes. It stays there, and she sees it from far."),
      ]),
      tryOut(
        "Some things were built, others grew or formed by themselves. Which was the flagpole?",
        [
          card("built by people", true, "Yes. Somebody made it and put it up."),
          card("formed by itself", false, "Does a pole with a rope and a flag grow there?"),
        ],
      ),
      tell("Now your question. Test each thing: does it stay, can I see it, who made it?"),
    ],
    another: [
      tell("Another way: come back in your mind after a year, when all the people are gone."),
      tryOut("You look for the flagpole and the sleeping dog. What do you find?", [
        card("both of them", false, "Will the dog lie there for a whole year?"),
        card("only the flagpole", true, "Yes. So that is the one to use when you explain the way."),
      ]),
      tell("Now go back to the things in your question. What is still there? Did people build it?"),
    ],
  },
  {
    kind: "soc-turn-body",
    band: "4-7",
    prompt: "You ride west on your bicycle and turn right. Which way do you ride now?",
    steps: [
      tell(
        "Left and right belong to your body. Stand up, and turn along.",
        "Hold up the hand you write with. Left or right?",
        "Your feet point the way you go.",
        "Turn, and only then look again.",
      ),
      tryOut(
        "Face west. North is then at your right hand. You turn right. Where do your feet point?",
        [
          card("north", true, "Yes. You now face the place where your right hand pointed."),
          card("south", false, "South was at your other hand. Turn to your right hand."),
        ],
      ),
      tryOut(
        "A dam is on your left. You turn right round and ride back. On which side is it now?",
        [
          card("still on my left", false, "Turn round for real. Which hand is nearest to the dam?"),
          card("on my other side", true, "Yes. The dam stayed, but you turned."),
        ],
      ),
      tell("Now your question. Stand up and take each turn with your whole body."),
    ],
    another: [
      tell(
        "Another way: draw the road, and turn the paper so that the road always goes away from you.",
      ),
      tryOut("Your road goes up the page and turns to your left. What do you do with the paper?", [
        card(
          "turn it until the new road goes up",
          true,
          "Yes. Now left and right on paper are your own left and right.",
        ),
        card("leave it, and guess", false, "Then your left hand and the left on paper may differ."),
      ]),
      tell("Now draw the way in your question. Turn the paper at every corner."),
    ],
  },
  {
    kind: "soc-clear-way",
    band: "4-7",
    prompt: "A friend phones: 'Where is the tap at your camp?' What do you say?",
    steps: [
      tell(
        "The other person cannot see your finger. Your words must do all the work.",
        "Where do I begin?",
        "Where do I turn, and which way?",
        "How far, and what do I see there?",
        "How do I know that I have arrived?",
      ),
      tryOut("Which words help somebody on the phone?", [
        card(
          "Over there, past that thing.",
          false,
          "Which thing? On the phone nobody sees you point.",
        ),
        card("Turn right at the red gate.", true, "Yes. It says where to turn, and which way."),
      ]),
      tryOut("You also tell her that you are tired today. Does that help her to find the tap?", [
        card("yes, it shows the way", false, "Can she walk better now that she knows that?"),
        card("no, leave it out", true, "Right. Only say what gets her there."),
      ]),
      tell("Now your question. Close your eyes, and walk it with only those words."),
    ],
    another: [
      tell("Another way: be a little robot that only does what it is told."),
      tryOut("The robot hears: 'Go on a bit.' What does it do?", [
        card(
          "it stops, for it does not know how far",
          true,
          "Yes. A robot needs a place, a side or a distance.",
        ),
        card("it finds the tap by itself", false, "Did anybody tell it where to stop?"),
      ]),
      tell(
        "Now give the words of your question to the robot, one by one. Where must it begin, and where stop?",
      ),
    ],
  },
  {
    kind: "soc-four-sides",
    band: "4-7",
    prompt: "The Sun comes up behind a hill. How do you draw that on a map?",
    steps: [
      tell(
        "The four directions always stand in the same ring. Say them as a clock turns.",
        "N → E → S → W → and N again",
        "N and S are across from each other",
        "E and W are across from each other",
        "halfway between two → both names, N or S first",
      ),
      tryOut("You know where W is on a page. Where do you look for E?", [
        card("right across from it", true, "Yes. Those two are always opposite each other."),
        card("next to it", false, "Look at the ring. Who stands right across from W?"),
      ]),
      tryOut("A page lies skew, and N points down to your feet. Where is S now?", [
        card("still down there", false, "That side is taken. Turn the whole ring with the page."),
        card("at the top", true, "Yes. If one turns, they all turn along."),
      ]),
      tell("Now your question. Draw the ring, put N where the map says, and read off the rest."),
    ],
    another: [
      tell(
        "Another way: stand with your arms out and your nose to N.",
        "right arm → E, where the Sun comes up",
        "left arm → W, where the Sun goes down",
        "your back → S",
      ),
      tryOut("You stand like that in the morning. Which hand is on the side of the sunrise?", [
        card("the right hand", true, "Yes. That is E. Now you have the other three as well."),
        card("the left hand", false, "That one is on the side where the Sun goes down."),
      ]),
      tell(
        "Now stand in your mind on the map in your question, and face N. What lies at each arm?",
      ),
    ],
  },
  {
    kind: "soc-without-it",
    band: "4-7",
    prompt: "A family goes camping and forgets things at home. What do they really miss?",
    steps: [
      tell(
        "Take a thing away, and ask what goes wrong in the body or the home.",
        "not eating or drinking → weak",
        "no roof → wet, cold or burnt by the sun",
        "nobody to heal or comfort → it stays bad",
        "no way to cook or see → cold and dark",
      ),
      tryOut("They forgot the chess set. What goes wrong?", [
        card("they get weak", false, "Do people need chess to stay alive?"),
        card(
          "nothing bad, only less fun",
          true,
          "Yes. So that is nice to have, but not needed to live.",
        ),
      ]),
      tryOut("They forgot the gas for the little stove. What goes wrong?", [
        card("supper stays raw, and it is dark", true, "Yes. Gas gives heat and light."),
        card("they get thirsty", false, "What did the gas do for them every evening?"),
      ]),
      tell("Now your question. Take the thing away. What goes wrong, and what does it put right?"),
    ],
    another: [
      tell("Another way: one thing that people cannot do without can come in many ways."),
      tryOut(
        "In one camp people light a fire, in another they switch on a lamp. What do both get?",
        [
          card("something to drink", false, "Can you drink a lamp or a fire? What do they give?"),
          card("light", true, "Yes. Another way, but the same use."),
        ],
      ),
      tell("Now ask of each thing in your question: what do people get from it?"),
    ],
  },
  {
    kind: "soc-from-above",
    band: "4-7",
    prompt: "A candle stands on a table. What does a fly on the ceiling see?",
    steps: [
      tell(
        "Put your eye in the right place first, and only then draw.",
        "eye right above the thing = plan view",
        "eye next to the thing = side view",
      ),
      tryOut("The fly looks straight down on the candle. What does it draw?", [
        card(
          "a small ring with a dot",
          true,
          "Yes. The ring is the edge, and the dot is the wick.",
        ),
        card("a tall, thin stick", false, "You see that from the table. Where is the fly?"),
      ]),
      tryOut("You draw the flame, the wax and the saucer one above the other. Where is your eye?", [
        card("over the candle", false, "From there the flame would cover what is below."),
        card("next to the candle", true, "Yes. So you see what is high and what is low."),
      ]),
      tell("Now your question. Where is the eye? What can it see from there, and what not?"),
    ],
    another: [
      tell("Another way: stand things on paper and trace round them with a pencil."),
      tryOut("You trace round the candle and take it away. What is on the paper?", [
        card("a little round line", true, "Yes. A tracing is much like looking down from above."),
        card("how high the candle was", false, "Can you find the height anywhere on the paper?"),
      ]),
      tell(
        "Now trace each thing in your question in your mind. What stays on the paper, and what is gone?",
      ),
    ],
  },
  {
    kind: "soc-how-food",
    band: "4-7",
    prompt: "Five people come home with food. How did each one get it?",
    steps: [
      tell(
        "Ask in this order, and stop at the first yes.",
        "Did they pay somebody for it?",
        "Did they plant it and look after it first?",
        "Was it an animal? In water, or on land?",
        "If not: they picked what nobody had planted.",
      ),
      tryOut("Ayanda comes home with prickly pears from the veld. Which question gets a yes?", [
        card("she planted them first", false, "They came up there by themselves, years ago."),
        card("she picked what nobody had planted", true, "Yes. She only had to find them."),
      ]),
      tryOut("Ruth sowed pumpkin pips in October and ate pumpkin in March. Which one is that?", [
        card(
          "she planted and looked after it",
          true,
          "Yes. She worked for months before she could eat.",
        ),
        card("she paid somebody for it", false, "Did money change hands, or was it her own work?"),
      ]),
      tell("Now your question. Ask the questions one by one, and stop at the first yes."),
    ],
    another: [
      tell(
        "Another way: ask what the person took along.",
        "money, or a spade and seed",
        "a rod or a net",
        "a spear, and a dog to follow the tracks",
        "only a basket",
      ),
      tryOut("Somebody walks into the veld with only an empty basket. What will be in it later?", [
        card("what grows wild", true, "Yes. She took nothing to plant, pay or catch with."),
        card("bread and milk", false, "She has no money, and the veld has no till."),
      ]),
      tell("Now look what the people in your question took along. What did they do with it?"),
    ],
  },
  {
    kind: "soc-farm-animals",
    band: "4-7",
    prompt: "A farmer keeps geese, donkeys and alpacas. How do we sort them?",
    steps: [
      tell(
        "'Stock' here means animals on a farm, not plants. Ask two things.",
        "Does it have feathers? → the word for farm birds",
        "No feathers, and as big as a donkey, or bigger? → large",
        "No feathers, and smaller than a donkey? → small",
      ),
      tryOut("A goose lays eggs and has feathers. Where does it go?", [
        card("with the farm birds", true, "Yes. Feathers decide, and not the size."),
        card(
          "with the small four-legged animals",
          false,
          "How many legs does a goose have? What covers it?",
        ),
      ]),
      tryOut("A farmer plants only onions. Does he keep stock?", [
        card("yes, for it is a farm", false, "What walks around there? Onions do not walk."),
        card("no, those are plants", true, "Right. What grows in the soil is a crop."),
      ]),
      tell("Now your question. Find the animal first. Feathers? Small or large?"),
    ],
    another: [
      tell("Another way: load the animals. What do you need?"),
      tryOut("You must move a donkey to another farm. What do you need?", [
        card(
          "a strong trailer",
          true,
          "Yes. You cannot lift it. So it belongs with the large ones.",
        ),
        card("a crate under your arm", false, "That works for a hen. Can you carry a donkey?"),
      ]),
      tell(
        "Now load each animal in your question. Do you need a crate, two strong people, or a trailer?",
      ),
    ],
  },
  {
    kind: "soc-water-does",
    band: "4-7",
    prompt: "A car wash, an ice rink and a fish tank all use water. What does it do in each one?",
    steps: [
      tell(
        "Take the water away. What can no longer happen?",
        "nobody drinks, and nothing grows → living things",
        "nothing gets clean → washing",
        "nothing is made → workshops",
        "nobody plays → fun",
      ),
      tryOut("There is no water at the car wash. What can no longer happen?", [
        card("cars get clean", true, "Yes. So there the water is for washing."),
        card("cars grow", false, "What did people bring their cars there for?"),
      ]),
      tryOut("A potter cannot make cups without water. What was the water for?", [
        card("to have fun", false, "He may enjoy it. But what comes out of his workshop?"),
        card("to make something", true, "Yes. Without water the clay stays hard."),
      ]),
      tell("Now your question. Take the water away. What stops there?"),
    ],
    another: [
      tell("Another way: follow one drop, and look where it ends up."),
      tryOut("The drop goes into a goldfish tank. What does it do there?", [
        card("it keeps animals alive", true, "Yes. The drop's last place shows its job."),
        card("it washes a car", false, "Who swims where the drop is now?"),
      ]),
      tell("Now follow a drop in your question. In what, on what or round whom does it end?"),
    ],
  },
  {
    kind: "soc-dam-to-tap",
    band: "4-7",
    prompt: "Bread goes from a field to your table in steps. What if one step breaks?",
    steps: [
      tell(
        "Water also travels in steps to a house. Each step has its own job.",
        "1  catch and hold back a river",
        "2  make the water clean",
        "3  keep the clean water ready",
        "4  carry it to every street",
      ),
      tryOut("Why does step 2 come before step 3?", [
        card(
          "so that only clean water is kept ready",
          true,
          "Yes. Otherwise dirty water would reach the houses.",
        ),
        card("so that the river stops", false, "Who stopped the river already? Look at step 1."),
      ]),
      tryOut("With bread, the truck breaks down after the bakery. Who notices?", [
        card("the field", false, "The wheat is long gone from there. Look further on."),
        card(
          "the shop that waits for bread",
          true,
          "Yes. What comes after the break gets nothing.",
        ),
      ]),
      tell("Now your question. At which step are we? What came before it, and what comes after?"),
    ],
    another: [
      tell("Another way: eight friends stand in a row and pass buckets to a garden."),
      tryOut("Friend 5 sits down to rest. Who gets no water?", [
        card("friends 1 to 4", false, "They still get buckets. Who stands after friend 5?"),
        card(
          "friends 6 to 8 and the garden",
          true,
          "Yes. Before the gap all goes on, after it nothing comes.",
        ),
      ]),
      tell(
        "Now put the steps of your question in a row. Who passes to whom, and where is the gap?",
      ),
    ],
  },
  {
    kind: "soc-under-feet",
    band: "4-7",
    prompt: "It rains on dry sand, and soon there is no puddle. Where did the water go?",
    steps: [
      tell(
        "It sank in. Under your feet it stands between the stones and the sand.",
        "rain sinks in → it fills up, slowly",
        "people dig or drill → they reach it",
        "very deep down → something must bring it up",
      ),
      tryOut("A farmer scoops a shallow hole in a dry river bed. Water stands in it. Where from?", [
        card("from the sand all round and below", true, "Yes. The hole only opened a way to it."),
        card("from the sky, just now", false, "The sky is blue. Look at the sides of the hole."),
      ]),
      tryOut(
        "Ten people fill their cans from that hole all day. What happens to the water in it?",
        [
          card("it stands lower and lower", true, "Yes. More goes out than can seep in."),
          card(
            "it stays exactly as high",
            false,
            "It seeps in slowly. How fast do ten people fill cans?",
          ),
        ],
      ),
      tell(
        "Now your question. Draw the ground cut open. Where is the water, and how does it come up?",
      ),
    ],
    another: [
      tell("Another way: fill a glass with small stones and pour in some water."),
      tryOut(
        "From the side you see water between the stones. How do you get some without tipping the glass?",
        [
          card(
            "push in a straw and suck",
            true,
            "Yes. A narrow way down, and something that lifts.",
          ),
          card(
            "wait until it comes up",
            false,
            "In this glass the water lies still. What could lift it?",
          ),
        ],
      ),
      tell(
        "Now find the straw in your question. How deep and how wide is it, and who or what sucks?",
      ),
    ],
  },
  {
    kind: "soc-fit-holder",
    band: "4-7",
    prompt: "You may take a teaspoon, a flask or a bathtub along on a hike. Which one?",
    steps: [
      tell(
        "Think of what you want to do, and then test each thing.",
        "Does it keep the water in, and the dirt out?",
        "Is it big enough for all who need it?",
        "Can I move it, if I must?",
      ),
      tryOut("You walk for a whole day. What fits?", [
        card("the flask", true, "Yes. It closes, it holds enough, and you can carry it."),
        card("the bathtub", false, "It holds a lot. But who carries it up the hill?"),
      ]),
      tryOut("Somebody gives you a net bag for your water. What happens?", [
        card(
          "the water runs out through the holes",
          true,
          "Yes. So look at what it is made of too.",
        ),
        card("it keeps the water in all day", false, "What does water do when it finds a hole?"),
      ]),
      tell(
        "Now your question. Who needs the water, how much, and for how long? Then test each thing.",
      ),
    ],
    another: [
      tell("Another way: count how many glasses of water fit in."),
      tryOut("You pour a flask full of water into glasses. And a teaspoon?", [
        card(
          "the flask fills more glasses",
          true,
          "Yes. So you can put things in a row by glasses.",
        ),
        card(
          "the teaspoon fills more glasses",
          false,
          "How often must you scoop for even one glass?",
        ),
      ]),
      tell(
        "Now count glasses for your question. How many go in, for whom, and do they stay clean?",
      ),
    ],
  },
  {
    kind: "soc-far-from-tap",
    band: "4-7",
    prompt: "The lift in a tall building is broken. What changes for the people upstairs?",
    steps: [
      tell(
        "When the usual way is gone, people find another way. Ask two things.",
        "Why does the usual way not work here?",
        "What does the other way cost: time, strength, waiting?",
      ),
      tryOut("The lift stands still. Who has to find another way now?", [
        card(
          "only people on the ground floor",
          false,
          "They never needed the lift. Who lives higher up?",
        ),
        card("people on the top floors", true, "Yes. The usual way no longer reaches them."),
      ]),
      tryOut("They carry their shopping up the stairs. What does that cost them?", [
        card("time and strength", true, "Yes. It works, but it is harder than before."),
        card("nothing at all", false, "Walk up ten floors in your mind with two full bags."),
      ]),
      tell(
        "Now your question. Does a pipe bring water there? If not, how does it come, and what does that cost?",
      ),
    ],
    another: [
      tell("Another way: draw the trip from the water to the cup."),
      tryOut(
        "Drawing 1 has only a tap. Drawing 2 has many people, a truck and a can. What do you see?",
        [
          card("the second way has more steps", true, "Yes. At every step there can be a delay."),
          card("both ways are just as quick", false, "Count the things in each drawing."),
        ],
      ),
      tell("Now draw the trip in your question. At which step can it take long or go wrong?"),
    ],
  },
  {
    kind: "soc-land-words",
    band: "4-7",
    prompt: "A school has classes, a fence and an office. What does a country have like that?",
    steps: [
      tell(
        "Places fit inside each other, like boxes.",
        "Africa → a very big box with many boxes in it",
        "a country → has its own government",
        "a city → one place inside a country",
      ),
      tryOut("The school office may be a small room. Why is it still the main office?", [
        card(
          "it is the biggest room",
          false,
          "The hall is bigger. What do people do in the office?",
        ),
        card(
          "the school is run from there",
          true,
          "Yes. The job makes it the main one, not the size.",
        ),
      ]),
      tryOut("Our country stops, and our neighbours' country starts. What may mark that place?", [
        card(
          "a river or a fence",
          true,
          "Yes. On a map there is a line, and in the veld something real.",
        ),
        card("only a city", false, "Must there be houses where a country stops?"),
      ]),
      tell(
        "Now your question. Which box is it about? Is it about size, about a job, or about where something stops?",
      ),
    ],
    another: [
      tell("Another way: put the word in a sentence about a trip."),
      tryOut("You say: 'I drive out of Lesotho, and I show my passport.' What did you cross?", [
        card(
          "the place where one country stops",
          true,
          "Yes. On the other side there is another government.",
        ),
        card(
          "the middle of a town",
          false,
          "Who wants to see your passport in the middle of a town?",
        ),
      ]),
      tell("Now make such a sentence with each word in your question. Does it make sense?"),
    ],
  },
  {
    kind: "soc-walk-inland",
    band: "4-7",
    prompt: "You start on the beach and walk away from the sea. When do your legs get tired?",
    steps: [
      tell(
        "The beach is step 0, for everybody in the world. From there we count up.",
        "at the waves → 0 m",
        "the strip behind the beach → low",
        "a steep wall of mountains → up, up, up",
        "behind it → high, but nearly level again",
      ),
      tryOut(
        "You are 1 500 m above the waves, and a ball does not roll away. What does that tell you?",
        [
          card(
            "high land can also be level",
            true,
            "Yes. High and steep are two different things.",
          ),
          card("you are back at the beach", false, "The beach is 0 m. How far up did you climb?"),
        ],
      ),
      tryOut("One hut is at 200 m and another is at 1 800 m. Which one is nearer to the clouds?", [
        card("the one at 200 m", false, "Count up from the waves. Which number is further from 0?"),
        card(
          "the one at 1 800 m",
          true,
          "Yes. We count both from the same place, so we can compare.",
        ),
      ]),
      tell("Now your question. Walk in from the sea. Where do you climb, and where is it level?"),
    ],
    another: [
      tell(
        "Another way: build it with books on a table.",
        "the table top → the sea",
        "one thin book at the edge → the low strip",
        "a thick pile behind it → the high inside",
      ),
      tryOut("An ant walks from the table top over your books to the middle. What does it do?", [
        card(
          "it climbs, and then it walks level",
          true,
          "Yes. And when it goes back, it comes down the same wall.",
        ),
        card(
          "it goes down all the way",
          false,
          "The pile is in the middle. Is that higher or lower than the table?",
        ),
      ]),
      tell(
        "Now find the place in your question. Is it on the table, on the thin book, or on the pile?",
      ),
    ],
  },
  {
    kind: "soc-wall-in-river",
    band: "4-7",
    prompt: "Children build a wall of stones across a little stream. What changes on each side?",
    steps: [
      tell(
        "Look at the two sides of the wall apart.",
        "above the wall (upstream) → water stops and stands still",
        "below the wall (downstream) → what the wall lets through",
      ),
      tryOut("A leaf floats down and comes to the wall. What happens to it?", [
        card("it stays above the wall", true, "Yes. What the water carries is stopped there too."),
        card(
          "it swims over the wall",
          false,
          "A leaf goes where the water goes. Where does that stop?",
        ),
      ]),
      tryOut("An anthill stands just above the wall. What happens to it as the water rises?", [
        card("it dries out", false, "Where does the water go that cannot pass?"),
        card("it comes to stand under water", true, "Yes. What was land there is under water now."),
      ]),
      tell(
        "Now your question. Is it about above the wall, below it, or something that wants to get past?",
      ),
    ],
    another: [
      tell("Another way: pour water down a sloping tray, and hold your hand across it."),
      tryOut("Where does the water stand higher?", [
        card("above my hand", true, "Yes. Below it, only a little gets through."),
        card("below my hand", false, "The water comes from the top. What is in its way?"),
      ]),
      tell("Now put your hand in the river of your question. Who or what is on which side?"),
    ],
  },
  {
    kind: "soc-one-tool",
    band: "4-7",
    prompt: "You have a scale, a ruler and a stopwatch. Which one tells you how fast you ran?",
    steps: [
      tell(
        "Each instrument feels one thing only, and gives a number or a direction for it.",
        "What does it touch, catch or turn with?",
        "So what can it tell me, and what not?",
      ),
      tryOut("A scale shows 2 kg for your bag. What do you know now?", [
        card("how heavy it is", true, "Yes. One thing, and nothing about its colour or its price."),
        card(
          "how heavy and how old it is",
          false,
          "Does a scale feel years? It only feels weight.",
        ),
      ]),
      tryOut(
        "Somebody leans on the scale while you weigh the bag. What is wrong with the number?",
        [
          card(
            "it shows more than the bag",
            true,
            "Yes. So nothing else may touch what you measure.",
          ),
          card("nothing at all", false, "Whose weight does the scale feel now?"),
        ],
      ),
      tell(
        "Now your question. What happens in the air? What feels or catches it, and can something spoil it?",
      ),
    ],
    another: [
      tell("Another way: be the instrument, and say: 'I only feel ...'"),
      tryOut(
        "A stopwatch says: 'I only feel time.' Somebody asks it who was heavier. What does it say?",
        [
          card(
            "the one with the higher number",
            false,
            "That number is seconds. Can seconds be heavy?",
          ),
          card("I cannot know that", true, "Yes. A big number only says more of its own thing."),
        ],
      ),
      tell(
        "Now let each thing in your question say: 'I only feel ...' Is that weather? What does its number mean?",
      ),
    ],
  },
  {
    kind: "soc-wind-from",
    band: "4-7",
    prompt: "A visitor from Durban is a 'Durban visitor'. And a wind that starts in the south?",
    steps: [
      tell(
        "A wind gets its name from the place it comes from, just like a visitor.",
        "starts in the south → a south wind",
        "it blows on towards the other side",
      ),
      tryOut("A south wind blows your hat off. To which side does the hat fly?", [
        card("to the north", true, "Yes. The wind starts in the south and goes on to the north."),
        card("back to the south", false, "That is where the wind came from. Where is it going?"),
      ]),
      tryOut("Your long scarf blows out. What does the loose end show?", [
        card("where the wind goes to", true, "Yes. So the wind comes from the opposite side."),
        card("where the wind comes from", false, "Can something loose fly into the wind?"),
      ]),
      tell("Now your question. Put your finger where the wind starts. Which side is that?"),
    ],
    another: [
      tell("Another way: turn your face until you feel the wind on your nose."),
      tryOut("You feel the wind on your nose. What are you looking at?", [
        card("the side it comes from", true, "Yes. That side gives the wind its name."),
        card("the side it goes to", false, "Then you would feel it on your back."),
      ]),
      tell("Now stand in your question. Where is your nose when you feel that wind?"),
    ],
  },
  {
    kind: "soc-today-or-years",
    band: "4-7",
    prompt: "Your friend wears a raincoat today. Does she wear it all year?",
    steps: [
      tell(
        "One morning is not a whole year. It works like that with the air outside too.",
        "now, today, this week → weather",
        "usually, over many years → climate",
      ),
      tryOut("'The ice-cream man sells a lot in December.' Is that one day, or the usual way?", [
        card("one day", false, "Does it say which day? Or does it happen year after year?"),
        card("the usual way", true, "Yes. You could plan by that for next year too."),
      ]),
      tryOut("One day in winter is as hot as a day in summer. What has changed?", [
        card("only the weather", true, "Yes. One day in thirty years changes very little."),
        card(
          "the climate of the place",
          false,
          "Put that day next to thirty years. How much is it?",
        ),
      ]),
      tell("Now your question. Look for the time: is it now, or is it usually?"),
    ],
    another: [
      tell(
        "Another way: you have two cupboards.",
        "what I put on today → weather",
        "what stays in my cupboard for years → climate",
      ),
      tryOut("Somebody moves here for ten years and asks what to bring. What helps them?", [
        card(
          "what the sky looks like today",
          false,
          "That helps for one day. They stay for ten years.",
        ),
        card(
          "how summers and winters usually are",
          true,
          "Yes. They need the pattern, and not one day.",
        ),
      ]),
      tell("Now ask of each sentence in your question: does it help me today, or for years?"),
    ],
  },
  {
    kind: "soc-fit-to-place",
    band: "4-7",
    prompt: "A duck has webbed feet and a polar bear has thick fur. Why not the other way round?",
    steps: [
      tell(
        "First name the trouble of the place. Then look for what answers it.",
        "too little water → get it, keep it, or wait for it",
        "too hot → cool off, or find shade",
        "too much of something → get rid of it",
        "too little light → get up to the light",
      ),
      tryOut("What is the trouble for a polar bear?", [
        card("the cold", true, "Yes. And the thick fur answers it."),
        card("the heat", false, "Where does it live, and what lies on the ground there?"),
      ]),
      tryOut("Would that thick fur also help on a hot, dry plain?", [
        card(
          "yes, good fur helps everywhere",
          false,
          "What would you feel in a winter coat in the sun?",
        ),
        card(
          "no, there the trouble is another one",
          true,
          "Right. What helps in one place can hurt in another.",
        ),
      ]),
      tell("Now your question. What is the trouble? What answers it?"),
    ],
    another: [
      tell("Another way: send a plant to the wrong place, and see what goes wrong."),
      tryOut(
        "A water lily with big, wide leaves goes to a place with almost no rain. What happens?",
        [
          card(
            "it dries out",
            true,
            "Yes. Big leaves lose much water. That place needs something else.",
          ),
          card("it grows even faster", false, "What does it get to drink there every week?"),
        ],
      ),
      tell("Now go to your question's place. What keeps life going?"),
    ],
  },
  {
    kind: "soc-land-work",
    band: "4-7",
    prompt: "Where would you build a skate park: on sand, on a cliff or on hard, level ground?",
    steps: [
      tell(
        "The work asks for something, and the land gives something. They must fit.",
        "What does the work need: water, level ground, deep sea?",
        "What does the land give, and what is missing there?",
      ),
      tryOut("A rice farmer needs fields that stand under water. Where does that work?", [
        card("in a low, wet valley", true, "Yes. The land gives what the work asks for."),
        card("on a dry hilltop", false, "Where does water run to: the top or the bottom?"),
      ]),
      tryOut(
        "A place has only a little rain, but the farmer brings water from far. What does that show?",
        [
          card(
            "people can add what is missing",
            true,
            "Yes. But then they must bring it every season.",
          ),
          card("rain is not needed at all", false, "Why would anybody bring water, then?"),
        ],
      ),
      tell("Now your question. What does each work need, and which place gives that?"),
    ],
    another: [
      tell("Another way: try it the wrong way round, and see what goes wrong."),
      tryOut("You plant rice on the dry hilltop. What goes wrong first?", [
        card("the plants get thirsty", true, "Yes. So the trouble shows you what that work needs."),
        card("the plants drown", false, "Is there so much water on top of a dry hill?"),
      ]),
      tell("Now swap the places in your question. What goes wrong? So where does each one belong?"),
    ],
  },
  {
    kind: "soc-good-spot",
    band: "4-7",
    prompt:
      "It is long ago. Your group walks with cattle and looks for a place to stay. Where do you stop?",
    steps: [
      tell(
        "Walk over the land and ask about every day.",
        "Can we drink, and can our animals drink?",
        "Can we get food here, and can we build?",
        "Is it safe, and does somebody live here already?",
        "Can others reach us, and we them?",
      ),
      tryOut(
        "The first place has a fine view, but the nearest water is a day's walk away. Do you stay?",
        [
          card("no, we walk on", true, "Right. Without water near, every day is much harder."),
          card("yes, for the view", false, "What do the children and the cattle drink tonight?"),
        ],
      ),
      tryOut("Two roads cross at the second place, and there is a well. Who will come past?", [
        card("nobody", false, "Where do people who travel want to rest?"),
        card(
          "travellers who want to rest and swap things",
          true,
          "Yes. So a small place can grow into a big one.",
        ),
      ]),
      tell(
        "Now your question. Live there for a day in your mind. What helps you, and what makes it hard?",
      ),
    ],
    another: [
      tell(
        "Another way: give the place points.",
        "+1 for everything that makes living easier",
        "–1 for everything that makes it harder",
      ),
      tryOut("Deep mud all year, but plenty of fish. What do you write down?", [
        card("only +1", false, "Try to build a house in deep mud. What do you write for that?"),
        card("+1 and –1", true, "Yes. Most places have something of both."),
      ]),
      tell(
        "Now give points to the places in your question. Where do many people stay, and where only a few?",
      ),
    ],
  },
  {
    kind: "soc-how-deep",
    band: "4-7",
    prompt:
      "One sweet lies on top of the cake, another lies deep inside. How do you get each one out?",
    steps: [
      tell(
        "Ask how far down it lies. That decides how you get to it.",
        "just below the top → take the top off",
        "very deep → make a narrow way down",
        "Getting it out is one job. What you make of it is another.",
      ),
      tryOut("The sweet lies under a thin layer of icing. What is the quickest?", [
        card("scrape off the icing", true, "Yes. There is not much to move, so open up the top."),
        card(
          "push a long pipe right through",
          false,
          "That is a lot of trouble for something you can nearly see.",
        ),
      ]),
      tryOut(
        "You have the sweet. Now you put it on a biscuit to decorate it. Is that still getting it out?",
        [
          card(
            "yes, it is the same sweet",
            false,
            "It was out of the cake already. What are you doing now?",
          ),
          card(
            "no, that is the next job",
            true,
            "Right. What happens afterwards has its own name.",
          ),
        ],
      ),
      tell("Now your question. How deep does it lie? And is somebody still getting it out?"),
    ],
    another: [
      tell("Another way: count what you must move before you get to it."),
      tryOut(
        "In one field it lies 2 m down, in another 2 km. Where can a digger take everything off?",
        [
          card("at 2 m", true, "Yes. Nobody can lift off two kilometres of rock."),
          card("at 2 km", false, "Think of a hole as deep as a walk of half an hour."),
        ],
      ),
      tell("Now count for your question. What lies on top, and what comes up to the light?"),
    ],
  },
  {
    kind: "soc-dust-and-water",
    band: "4-7",
    prompt: "You shake out a bag of flour at the window. Who gets white spots?",
    steps: [
      tell(
        "Dirt does not stay where it was made. Find what carries it.",
        "fine and dry → the wind takes it along",
        "in water → it goes where the water goes",
        "something holds it or takes it out → it stays behind",
      ),
      tryOut(
        "There is a wind, and the neighbour's washing hangs outside. What happens to the flour?",
        [
          card("it stays at your window", false, "Blow on flour in your hand. Where does it go?"),
          card("it lands on the washing", true, "Yes. So somebody far away gets the trouble."),
        ],
      ),
      tryOut("You want to shake out the next bag without trouble. What helps?", [
        card(
          "make the flour a little wet first",
          true,
          "Yes. Wet flour is heavy, and then the wind cannot take it.",
        ),
        card("shake harder", false, "Then even more goes up. What could hold it down?"),
      ]),
      tell(
        "Now your question. What carries the dirt there, who gets it, and what would hold it back?",
      ),
    ],
    another: [
      tell("Another way: you are a grain of dirt. Travel until you stop."),
      tryOut("You fall into a ditch after the rain. Where do you go?", [
        card(
          "nowhere, for a ditch stands still",
          false,
          "It has just rained. What does the water in the ditch do?",
        ),
        card(
          "along, to a river and to other people",
          true,
          "Yes. What lives in that water meets you first.",
        ),
      ]),
      tell(
        "Now be the dirt in your question. Who do you meet on the way, and what could stop you?",
      ),
    ],
  },
  {
    kind: "soc-guard-body",
    band: "4-7",
    prompt: "A beekeeper wears a net over his face and thick gloves. Why both?",
    steps: [
      tell(
        "Name the danger, and then ask where it touches the body.",
        "What could hurt somebody here?",
        "Which part: head, eyes, skin or lungs?",
        "What can come between?",
        "Each danger needs its own protection.",
      ),
      tryOut("Bees sting. What does the net do, and what not?", [
        card("it guards the face, not the hands", true, "Yes. So he needs gloves as well."),
        card(
          "it guards him from everything",
          false,
          "Look at his hands. Is there a net over them?",
        ),
      ]),
      tryOut("Bees can crawl up his trouser legs. What helps?", [
        card(
          "trousers tucked into his boots",
          true,
          "Yes. That closes the very place where they get in.",
        ),
        card("a bigger hat", false, "What does a hat cover? And where are the bees now?"),
      ]),
      tell(
        "Now your question. What is the danger down there? Where does it reach the body, and what comes between?",
      ),
    ],
    another: [
      tell("Another way: take one protection away, and look who gets hurt."),
      tryOut("He forgets his gloves. What gets hurt?", [
        card("his feet", false, "What did the gloves cover?"),
        card("his hands", true, "Yes. So you know exactly what the gloves were for."),
      ]),
      tell("Now take away each protection in your question, one by one. What goes wrong then?"),
    ],
  },
  {
    kind: "soc-town-grows",
    band: "4-7",
    prompt:
      "A film crew works in a tiny village for two years, and then drives away. What happens there?",
    steps: [
      tell(
        "Follow the work. Where there is work, people come, and they need other things.",
        "work → people who come for it",
        "people → shops, homes, schools, a garage",
        "work gone → people look for it somewhere else",
      ),
      tryOut("Fifty people come to work on the film. Who else gets work now?", [
        card(
          "nobody else",
          false,
          "Fifty people must eat, sleep and wash. Who does that for them?",
        ),
        card("the baker and the guest house", true, "Yes. One job brings others with it."),
      ]),
      tryOut("The film is finished, and the crew leaves. What does the baker notice?", [
        card("he sells less bread", true, "Yes. So the village can get smaller again."),
        card("he sells just as much", false, "Who ate all that bread for two years?"),
      ]),
      tell(
        "Now your question. What work brings people there? What happens if the work or the road is gone?",
      ),
    ],
    another: [
      tell(
        "Another way: draw a ring with the work in the middle.",
        "ring 1 → who does the work",
        "ring 2 → who feeds and houses them",
        "ring 3 → who sells to all of them",
      ),
      tryOut("You rub out the middle of your drawing. What happens to ring 1?", [
        card("it stays just as it is", false, "What did those people come for?"),
        card("its people slowly move away", true, "Yes. And then rings 2 and 3 feel it too."),
      ]),
      tell(
        "Now draw the rings for your question. Does something come into the middle, or is it rubbed out?",
      ),
    ],
  },
  {
    kind: "soc-atlas-page",
    band: "4-7",
    prompt:
      "A cookbook has a list at the front and a list at the back. Which one finds 'pancakes' fast?",
    steps: [
      tell(
        "A big book has two kinds of helpers.",
        "the list in front → chapters, in the order of the book",
        "the list at the back → every name, A to Z",
        "The pages themselves each show one kind of thing.",
      ),
      tryOut("You want one recipe, and you know its name. Which list?", [
        card("the list at the back", true, "Yes. Look under P, and it gives you the page."),
        card(
          "read all the pages",
          false,
          "That works, but how long will it take? You know the name.",
        ),
      ]),
      tryOut("The book was printed last year. Can it tell you what milk costs today?", [
        card("yes, if it is a good book", false, "Can a printed page change tonight?"),
        card("no, it cannot know that", true, "Right. It holds what stays true for a long time."),
      ]),
      tell(
        "Now your question. Is it about a place, or about a kind of fact? Which helper or page has it?",
      ),
    ],
    another: [
      tell("Another way: you stand in a big shop. How do you find the candles?"),
      tryOut("The signs hang above the rows: 'Baking', 'Cleaning'. What are they like in a book?", [
        card("the list in front", true, "Yes. They go by groups, in the order you walk."),
        card("the list from A to Z", false, "Do the rows stand in the order of the alphabet?"),
      ]),
      tell("Now walk through the atlas in your question. Signs, the long A to Z list, or a shelf?"),
    ],
  },
  {
    kind: "soc-zoom",
    band: "4-7",
    prompt:
      "Two photos of an ant are both as big as your hand. Why do you see its eyes on only one?",
    steps: [
      tell(
        "The paper stays the same size. So you must choose.",
        "close by → things are drawn LARGE → large scale",
        "far away → things are drawn SMALL → small scale",
      ),
      tryOut("You see every hair on the ant. How much of the garden is in that photo?", [
        card("nearly nothing", true, "Yes. Much detail means a small piece of the real world."),
        card("the whole garden", false, "Is there still space on the photo beside that big ant?"),
      ]),
      tryOut("In the other photo you see the whole garden. How big is the ant now?", [
        card(
          "just as big as before",
          false,
          "The whole garden must fit on the same paper. What about the ant?",
        ),
        card("a tiny dot", true, "Yes. Much land means small drawings and little detail."),
      ]),
      tell(
        "Now your question. Is a house drawn large there, is it a dot, or is it not there at all?",
      ),
    ],
    another: [
      tell("Another way: pretend that you fly up from your school in a balloon."),
      tryOut("You are just above the roof. What can you draw well?", [
        card(
          "each door and window",
          true,
          "Yes. Everything looks large to you, so that is a large scale.",
        ),
        card("the whole country", false, "You only see what is right under you."),
      ]),
      tell(
        "Now ask for each map in your question: how high does the balloon hang? The higher, the smaller the scale.",
      ),
    ],
  },
  {
    kind: "soc-jump-count",
    band: "4-7",
    prompt: "On a treasure map 1 cm stands for 7 steps. The tree is 4 cm away. How far is that?",
    steps: [
      tell(
        "Draw two lines under each other, and jump along both at once.",
        "on the map, in cm:  1 → 2 → 3 → 4",
        "in real steps:  7 → 14 → 21 → ?",
      ),
      tryOut("One more jump on the map is one more jump of 7. What stands under 4 cm?", [
        card("28 steps", true, "Yes. 7 + 7 + 7 + 7, or 4 × 7."),
        card("11 steps", false, "That is 4 + 7. But every centimetre is worth 7 steps."),
      ]),
      tryOut("Another place is 35 steps away. How many centimetres is that on the map?", [
        card("245 cm", false, "Is your map two metres wide? Count how many sevens fit in 35."),
        card("5 cm", true, "Yes. From real to map we count how many jumps fit in."),
      ]),
      tell("Now your question. What is one jump worth? Do you go from map to real, or back?"),
    ],
    another: [
      tell("Another way: guess first, and then ask if your answer can be true."),
      tryOut("You got 11 steps. 1 cm is already 7 steps. Can 4 cm be only 11?", [
        card(
          "no, 2 cm is more than that already",
          true,
          "Right. A quick check like this catches many mistakes.",
        ),
        card("yes, that is right", false, "How far is 2 cm? And then you are only halfway."),
      ]),
      tell("Now guess for your question: about how many jumps? And is it m or km?"),
    ],
  },
  {
    kind: "soc-stretch-map",
    band: "4-7",
    prompt: "A scale says how long 1 cm on paper is in real life. How can you write that?",
    steps: [
      tell(
        "A scale can be written in words, or drawn as a line with marks.",
        "words: '1 cm is 5 m'",
        "line: 0 |——| 5 m |——| 10 m |——| 15 m",
      ),
      tryOut("You print a page at half its size. How long is a 6 cm line on it now?", [
        card("3 cm", true, "Yes. What is drawn changes along with the page."),
        card(
          "still 6 cm",
          false,
          "The whole page got smaller. Can the line still be as long as before?",
        ),
      ]),
      tryOut("A note says: '1 cm is 10 m'. Which line tells you the same?", [
        card(
          "marks at 1 m, 2 m and 3 m, each 1 cm apart",
          false,
          "One centimetre along that line, and how many metres is it?",
        ),
        card(
          "marks at 10 m, 20 m and 30 m, each 1 cm apart",
          true,
          "Yes. Every centimetre is worth 10 m, in the words and on the line.",
        ),
      ]),
      tell(
        "Now your question. Is that scale in words, or is it a line? Test it with one centimetre.",
      ),
    ],
    another: [
      tell("Another way: draw 2 cm on a rubber band, and pull."),
      tryOut("You pull the band until it is twice as long. How long is your 2 cm line now?", [
        card("still 2 cm", false, "Did only the rubber stretch, and not the ink on it?"),
        card("4 cm", true, "Yes. What is drawn stretches along with the band."),
      ]),
      tell(
        "Now pull the scale in your question, or lay a ruler next to it. What does each centimetre say?",
      ),
    ],
  },
  {
    kind: "soc-crow-road",
    band: "4-7",
    prompt: "A bee and a beetle both go from the tap to the gate. Who goes further?",
    steps: [
      tell(
        "There are two ways to measure between two points.",
        "the bee flies over everything → a straight line (direct)",
        "the beetle follows the path → every bend counts (indirect)",
      ),
      tryOut("The path bends round a big tree. Who feels that bend?", [
        card("the beetle", true, "Yes. Bends only make the way along the path longer."),
        card("the bee", false, "What does a tree matter to something that flies over it?"),
      ]),
      tryOut("You want to measure the beetle's way on a drawing. What do you use?", [
        card(
          "something straight and stiff",
          false,
          "Lay it along the bends. Does it lie on the path?",
        ),
        card(
          "something soft that bends along",
          true,
          "Yes. Afterwards you pull it straight and measure it.",
        ),
      ]),
      tell(
        "Now your question. Does it go like the bee or like the beetle? From which point to which point?",
      ),
    ],
    another: [
      tell("Another way: pull a piece of wool tight between two dots."),
      tryOut(
        "You let the wool go, and it lies in curls between the dots. How much wool is that now?",
        [
          card(
            "just as much, but it reaches less far",
            true,
            "Yes. With bends you need more wool for the same two dots.",
          ),
          card(
            "it became more wool",
            false,
            "You only let it go. Where would more wool come from?",
          ),
        ],
      ),
      tell(
        "Now think of wool in your question. Is it pulled tight between two points, or does it follow bends?",
      ),
    ],
  },
  {
    kind: "soc-over-border",
    band: "4-7",
    prompt: "Your class swaps comics with the class next door. Is a comic going out or coming in?",
    steps: [
      tell(
        "It depends on who tells the story. Stand in one place, and look at the door.",
        "it leaves my side → out (ex-, as in 'exit')",
        "it enters my side → in (im-, as in 'into')",
      ),
      tryOut("Your class gives its comic away. How does the class next door see that?", [
        card("something comes in", true, "Yes. One comic: out for you, and in for them."),
        card("something goes out", false, "Stand in their room. Which way does the comic move?"),
      ]),
      tryOut("Now you swap a comic for a pen in your own class. Is that in or out?", [
        card("neither of the two", true, "Yes. It is a swap, but nothing leaves the room."),
        card("out of the room", false, "Where is the comic after the swap?"),
      ]),
      tell(
        "Now your question. In which country do you stand? Do the goods come to you, or do they leave?",
      ),
    ],
    another: [
      tell(
        "Another way: draw two circles and one arrow.",
        "the arrow starts here → this country sends it out",
        "the arrow ends here → it comes into this country",
      ),
      tryOut("You draw an arrow from Kenya to France for roses. Where does France stand?", [
        card("where the arrow starts", false, "Who grew the roses, and who put them in a vase?"),
        card("where the arrow ends", true, "Yes. So for France the roses come in."),
      ]),
      tell(
        "Now draw the arrow for your question. Put your finger on the country it asks about. Start or end?",
      ),
    ],
  },
  {
    kind: "soc-fair-trade",
    band: "4-7",
    prompt:
      "A scarf costs only R10 in the shop. Somebody knitted it for two days. What do you want to know?",
    steps: [
      tell(
        "A price tells you what you pay. It does not tell you what the maker got.",
        "Did the maker earn enough to live on?",
        "Is the work safe, and are the hours bearable?",
        "Who pays for what the low price does not cover?",
      ),
      tryOut("The knitter paid R8 for wool, and she got R5 for the scarf. How did she do?", [
        card("she gained R5", false, "First take off what the wool cost her. What is left?"),
        card(
          "she lost money on her own work",
          true,
          "Yes. So somebody paid for the cheap price, and it was her.",
        ),
      ]),
      tryOut(
        "The buyers agree to pay her R60 for every scarf, this year and next year. What changes?",
        [
          card(
            "she can plan, and buy what she needs",
            true,
            "Yes. Then her whole family and village can feel it.",
          ),
          card(
            "nothing, for a scarf is a scarf",
            false,
            "What can she do with R60 that she could not do with R5?",
          ),
        ],
      ),
      tell("Now your question. Go to the maker first. What does the maker gain or lose?"),
    ],
    another: [
      tell("Another way: you swap places with the person who made it."),
      tryOut(
        "You sew until late at night, and for the last hours you get nothing. What do you say?",
        [
          card(
            "those hours are mine, and I want to be paid",
            true,
            "Yes. The seller gains from hours that nobody paid you for.",
          ),
          card(
            "the buyer is happy, so I am too",
            false,
            "What do you have yourself after those hours?",
          ),
        ],
      ),
      tell("Now swap places with each person in your question. Could you live well like that?"),
    ],
  },
  {
    kind: "soc-roots-hold",
    band: "4-7",
    prompt: "You pull out all the grass on a slope. Then it pours. What do you find the next day?",
    steps: [
      tell(
        "Plants do a lot of quiet work. Take them away, and that work stops.",
        "leaves → break the fall of the rain",
        "roots → hold the soil together",
        "dead leaves → rot and feed the soil again",
        "branches → a home and food for animals",
      ),
      tryOut("It pours on your bare slope. What is different about the water on the path?", [
        card("it is brown", true, "Yes. Now ask what made it brown."),
        card("nothing, it looks like rain", false, "Scoop some up and look. What floats in it?"),
      ]),
      tryOut("A weaver bird had its nest in your only tree, and the tree is gone. What now?", [
        card("the bird weaves a nest in the air", false, "What does a nest hang from?"),
        card(
          "the bird must leave, or it does not breed",
          true,
          "Yes. One tree away, and more than a tree is lost.",
        ),
      ]),
      tell("Now your question. Which quiet work has stopped there? What follows from that?"),
    ],
    another: [
      tell("Another way: pour water on two trays, one with grass and one with bare soil."),
      tryOut("You hold both trays skew. From which one does the water run off slowly?", [
        card("the one with grass", true, "Yes. The grass slows it, and some sinks in."),
        card("the bare one", false, "What could slow the water on bare soil?"),
      ]),
      tell(
        "Now pour the water over your question. What holds it back there, and what goes along with it?",
      ),
    ],
  },
  {
    kind: "soc-move-to-town",
    band: "4-7",
    prompt: "Birds leave a dry vlei and fly to a full dam. Two things made them go. Which two?",
    steps: [
      tell(
        "Somebody who chooses to move often has reasons at both ends.",
        "trouble in the old place → a push",
        "something good in the new place → a pull",
        "out in the country (rural) = farms and much open land",
        "in the city (urban) = close together, many streets",
      ),
      tryOut("The vlei is dry. Does that push the birds away, or does it pull them closer?", [
        card("it pushes them away", true, "Yes. It is something at the place they leave."),
        card("it pulls them closer", false, "Is the dry vlei the old place, or the new one?"),
      ]),
      tryOut("You drive for an hour and see only cattle and two gates. Where are you?", [
        card("in a big city", false, "How many streets did you see in that hour?"),
        card("out in the country", true, "Yes. There is much open land between the people."),
      ]),
      tell(
        "Now your question. What does it look like there? Is that reason at the old or the new place?",
      ),
    ],
    another: [
      tell("Another way: pack a suitcase, and write two letters."),
      tryOut("You write to the old place: 'I left because ...' What goes there?", [
        card(
          "there was no work any more",
          true,
          "Yes. And in the other letter: 'I came because ...'",
        ),
        card(
          "the new school is so near",
          false,
          "Is that about the place you left, or the one you came to?",
        ),
      ]),
      tell("Now write both letters for your question. Which sentence belongs in which letter?"),
    ],
  },
  {
    kind: "soc-plates-meet",
    band: "4-7",
    prompt:
      "A big pot of thick porridge cooks slowly, with pieces of skin on top. Where do you see movement?",
    steps: [
      tell(
        "The ground is like those pieces of skin. They lie on something hot that moves slowly.",
        "two pieces push → one goes under, or they fold up",
        "two pieces part → hot stuff rises into the gap",
        "two pieces scrape past → they catch, then jerk",
      ),
      tryOut("Where on the pot does most of it happen?", [
        card(
          "at the edges of the pieces",
          true,
          "Yes. In the middle of a big piece it stays mostly quiet.",
        ),
        card("in the middle of each piece", false, "Where do the pieces touch, catch and tear?"),
      ]),
      tryOut("What makes the pieces of skin move?", [
        card(
          "they decide that themselves",
          false,
          "Take the pot off the heat. What do the pieces do then?",
        ),
        card(
          "the hot porridge that turns below them",
          true,
          "Yes. Heat from below carries them along.",
        ),
      ]),
      tell("Now your question. Is there an edge? Do the pieces push, part or scrape past?"),
    ],
    another: [
      tell("Another way: lay two thin towels against each other on a table."),
      tryOut("You push them slowly towards each other. Where do they rise?", [
        card("where they meet", true, "Yes. Where they meet, they fold up."),
        card("at the far ends", false, "Look where your two towels touch."),
      ]),
      tell("Now move the two towels like the plates in your question. What opens, folds or slips?"),
    ],
  },
  {
    kind: "soc-in-minus-out",
    band: "4-7",
    prompt: "People come in at one door of a hall and go out at the other. Is it getting fuller?",
    steps: [
      tell(
        "One door alone tells you nothing. Look at the difference.",
        "in → babies born, people who move here",
        "out → people who die, people who move away",
        "in minus out → how much fuller it gets",
      ),
      tryOut("In an hour 50 come in and 42 go out. What happens in the hall?", [
        card("92 more people", false, "Did the ones who went out also make it fuller?"),
        card("8 more people", true, "Yes. We take away what went out."),
      ]),
      tryOut("Hall A: 90 in and 85 out. Hall B: 30 in and 10 out. Which one fills up faster?", [
        card(
          "hall A, for 90 is most",
          false,
          "Work out both differences first. What stays behind in A?",
        ),
        card("hall B", true, "Yes. B gets 20 more, and A only 5."),
      ]),
      tell("Now your question. What comes in, what goes out, and what is the difference?"),
    ],
    another: [
      tell("Another way: think of a bath with the tap open and the plug out."),
      tryOut("The tap runs as it did, but the plug hole gets wider. What does the water do?", [
        card(
          "it rises more slowly, or it drops",
          true,
          "Yes. You do not even need to touch the tap for that.",
        ),
        card("it rises faster", false, "What goes out faster now?"),
      ]),
      tell(
        "Now find the tap and the plug hole in your question. Which one changed? What does the water do?",
      ),
    ],
  },
  {
    kind: "soc-average-life",
    band: "4-7",
    prompt:
      "The kites of one class stay up for 10 minutes on average. Does each one land after exactly 10?",
    steps: [
      tell(
        "An average puts many different numbers into one number.",
        "4 min, 9 min, 17 min → together 30 min",
        "30 min shared over 3 kites → 10 min",
        "Not one of them stayed up for exactly 10 minutes.",
      ),
      tryOut("Somebody says: 'The average is 10, so no kite stays up longer.' Is that right?", [
        card("yes, 10 is the end", false, "Look at the third kite. How long did it stay up?"),
        card(
          "no, some stay up much longer",
          true,
          "Right. Others land sooner, and that evens it out.",
        ),
      ]),
      tryOut(
        "On a calm day many more kites land in the first minute. What happens to the average?",
        [
          card(
            "it drops",
            true,
            "Yes. Very short times pull it down, even if the others stay the same.",
          ),
          card("it stays 10", false, "Put a few zeros in the sum and share again."),
        ],
      ),
      tell("Now your question. What was counted? Which people pull that number up or down?"),
    ],
    another: [
      tell("Another way: put blocks in piles, and make all the piles equally high."),
      tryOut("Piles of 2, 5 and 8. You make them equally high. How high is each one?", [
        card("5 blocks", true, "Yes. 5 is the average, but there was a 2 and an 8 as well."),
        card("8 blocks", false, "Do you have enough blocks for three piles of 8?"),
      ]),
      tell("Now see piles in your question. More low ones, or fewer? And the average?"),
    ],
  },
  {
    kind: "soc-fewer-die",
    band: "4-7",
    prompt:
      "A town puts a light at a dark crossing. A year later fewer people are hurt. How did that work?",
    steps: [
      tell(
        "Make a chain, and say 'so' between the links.",
        "something new → so a danger gets smaller",
        "→ so fewer people fall ill or die",
        "→ so people live longer, and there are more people",
      ),
      tryOut("The light shines. What is the next link in the chain?", [
        card(
          "so drivers see the people who cross",
          true,
          "Yes. The next link must follow from the one before.",
        ),
        card("so more babies are born", false, "What does a light at a crossing change first?"),
      ]),
      tryOut("If fewer people die and as many are born, what happens to the number of people?", [
        card("it grows faster", true, "Yes. More people stay, so there are more."),
        card("it gets smaller", false, "Who leaves the count? Is that now more or fewer people?"),
      ]),
      tell("Now your question. Make the chain, link by link."),
    ],
    another: [
      tell("Another way: turn it round, and take the good thing away."),
      tryOut("The light breaks, and it stays dark for a year. What do you expect?", [
        card("more people get hurt again", true, "Yes. So you know what the light had been doing."),
        card("nobody notices", false, "What did the drivers see before there was a light?"),
      ]),
      tell("Now take away each thing. Would more people fall ill?"),
    ],
  },
  {
    kind: "soc-visit-nature",
    band: "4-7",
    prompt:
      "A hundred visitors a day want to see your secret waterfall. What do you want to agree on first?",
    steps: [
      tell(
        "Put two things on the scale, and then ask who is doing it.",
        "Does nature stay whole?",
        "Do the people who live there gain?",
        "neighbours look after nature → their own project",
        "guests pay to enjoy nature → tourism; it can be both",
      ),
      tryOut("A company from far away builds a big car park right on the spring. What is wrong?", [
        card(
          "nothing, for guests need to park",
          false,
          "Look at the spring, and then at who gets the money.",
        ),
        card(
          "nature loses, and so do the people there",
          true,
          "Yes. Neither of the two questions gets a yes.",
        ),
      ]),
      tryOut(
        "Another plan: few guests, a plank path, and villagers show the way. Does it get a yes twice?",
        [
          card(
            "yes, both questions",
            true,
            "Yes. The ferns stay whole, and the village earns from it.",
          ),
          card(
            "no, for guests are always bad",
            false,
            "Look at the plants, and at who shows the way. What goes wrong?",
          ),
        ],
      ),
      tell("Now your question. What do nature and the people there gain? Do guests pay?"),
    ],
    another: [
      tell("Another way: come back after ten years. What do you find?"),
      tryOut("They cut down the trees for a view. What do you find after ten years?", [
        card("fewer birds, and then fewer guests", true, "Yes. What people came for was used up."),
        card("more birds than ever", false, "Where would they sit and nest now?"),
      ]),
      tell("Now look ten years ahead in your question. What is there, and who is glad?"),
    ],
  },
  {
    kind: "soc-why-fence",
    band: "4-7",
    prompt:
      "In a corner of the school grounds stands a sign: 'Leave this grass. Larks nest here.' Why there?",
    steps: [
      tell(
        "Look for three things: what lives there, what harms it, and what stops the harm.",
        "what lives there → larks on the ground",
        "what harms it → feet and mowers",
        "what stops that → a sign, a rope, a rule",
      ),
      tryOut("Why does the sign not stand next to the parking area?", [
        card("no lark nests there", true, "Right. We protect the place where the thing itself is."),
        card("nobody can read there", false, "What is the sign for? Where are the nests?"),
      ]),
      tryOut("Dogs are the trouble, and not feet. What helps now?", [
        card(
          "a sign for the mower",
          false,
          "Does the mower chase the larks? The answer must fit the trouble.",
        ),
        card(
          "a rule: dogs on a lead here",
          true,
          "Yes. First find what harms, and then choose what stops it.",
        ),
      ]),
      tell("Now your question. What lives there, what harms it, and which answer fits that harm?"),
    ],
    another: [
      tell("Another way: you keep the last tin of your gran's rusks for the whole family."),
      tryOut("What do you do so that there are still rusks next week?", [
        card(
          "lock them up, so nobody gets any ever",
          false,
          "Then what are they for? People may use them, but how?",
        ),
        card(
          "everybody gets a few, and we bake again",
          true,
          "Yes. Look after it, use a little, and let it come back.",
        ),
      ]),
      tell("Now think of your question like that. What do people want to keep for later, and how?"),
    ],
  },
  {
    kind: "soc-living-source",
    band: "4-7",
    prompt:
      "You want to know everything about a fishing village. Do you read, dig, or go and stay there?",
    steps: [
      tell(
        "Each road gives something else.",
        "things they left in the ground → may be very, very old",
        "what somebody wrote → only from when people wrote it",
        "people who live there now → ask first, then go along",
      ),
      tryOut(
        "The villagers let you stay for a month, and take you out on the boats. Whom do you learn from?",
        [
          card(
            "people who are alive now",
            true,
            "Yes. You see what they do and hear what they say.",
          ),
          card("bones in the ground", false, "Who sits next to you in the boat?"),
        ],
      ),
      tryOut(
        "A fish hook of bone lies in the sand. The first book about the village came later. Which is older?",
        [
          card(
            "the book",
            false,
            "Who could write about the village before there was any writing there?",
          ),
          card("the hook", true, "Yes. Things can be much older than the first words about them."),
        ],
      ),
      tell(
        "Now your question. Does somebody read there, dig there, or live along with the people?",
      ),
    ],
    another: [
      tell("Another way: look into the bag of the one who wants to know."),
      tryOut("In the bag are a small brush, a trowel and labels. What is the plan?", [
        card(
          "to look for things in the ground",
          true,
          "Yes. The bag shows the road that was chosen.",
        ),
        card("to ask people about today", false, "What would you do with a trowel in a talk?"),
      ]),
      tell(
        "Now pack the bag for each person in your question. Spade, library card or sleeping mat?",
      ),
    ],
  },
  {
    kind: "soc-share-hunt",
    band: "4-7",
    prompt:
      "Six friends camp without a fridge. Today one of them catches a fish as long as an arm. What now?",
    steps: [
      tell(
        "Think two days ahead.",
        "today → one has too much, five have nothing",
        "tomorrow → the rest of the fish is bad",
        "the day after → somebody else catches one, or nobody",
      ),
      tryOut(
        "The friend eats alone and hides the rest. Tomorrow he catches nothing. Who helps him?",
        [
          card("everybody, gladly", false, "How did they feel yesterday when they got nothing?"),
          card("perhaps nobody", true, "Yes. When all share, nobody stays hungry on a bad day."),
        ],
      ),
      tryOut(
        "They all know beforehand how every catch is divided. What does each one know at supper?",
        [
          card(
            "that there is a part for me",
            true,
            "Yes. Nobody has to wonder about it, whoever caught the fish.",
          ),
          card("that only the catcher eats", false, "How did they agree to divide each catch?"),
        ],
      ),
      tell("Now your question. What would happen in such a group if one person kept everything?"),
    ],
    another: [
      tell("Another way: play it with six cups and a bag of beans."),
      tryOut(
        "Every day another cup gets all the beans. How do you make sure that no cup stays empty?",
        [
          card(
            "pour some into every cup each time",
            true,
            "Yes. Then it does not matter whose turn was lucky.",
          ),
          card(
            "give the strongest cup the most",
            false,
            "Look at the weak cups on the days between.",
          ),
        ],
      ),
      tell(
        "Now lay the beans for your question. Who gets some, and what stays away because of that?",
      ),
    ],
  },
  {
    kind: "soc-homestead",
    band: "4-7",
    prompt: "Your family and your uncle's family camp in the wild. How do you put up the tents?",
    steps: [
      tell(
        "Ask two things about the plan.",
        "What is worth most to us? → keep it where we all see it",
        "Who belongs together? → sleep near one another",
        "One tent, a ring of tents, a few rings: it grows.",
      ),
      tryOut("All your bicycles must be safe at night. Where do they go?", [
        card(
          "in the middle of the ring",
          true,
          "Yes. There everybody can watch them, from every tent.",
        ),
        card("far away behind the bushes", false, "Who would hear it if somebody took them?"),
      ]),
      tryOut(
        "A week later three more rings of tents stand near yours. What do you call all of it together?",
        [
          card("one tent", false, "Count the tents. Is that the smallest part, or much more?"),
          card(
            "a whole camp",
            true,
            "Yes. Small parts together make something bigger with its own name.",
          ),
        ],
      ),
      tell(
        "Now your question. What was worth most to those people? And which part fits inside which?",
      ),
    ],
    another: [
      tell("Another way: draw rings inside each other, with the smallest first."),
      tryOut(
        "You draw a bed, a tent round it, and a ring of tents round that. What do you draw next?",
        [
          card(
            "something that has many such rings in it",
            true,
            "Yes. Each new ring holds all the ones before it.",
          ),
          card("a smaller bed", false, "Do you go in or out? The rings get bigger."),
        ],
      ),
      tell(
        "Now draw the rings for your question. What lies right in the middle, and what goes round it?",
      ),
    ],
  },
  {
    kind: "soc-river-year",
    band: "4-7",
    prompt:
      "Every January Gran's low field stands under water, and then it is the best field of all. How?",
    steps: [
      tell(
        "Walk through the year, and ask at each stop: what can people do now?",
        "water over the field → no hoe, other work",
        "water goes away → soft, rich mud stays behind",
        "plants grow and get ripe → bring in the food",
      ),
      tryOut("It is January, and the field is a lake. What does Gran do?", [
        card("she hoes the field", false, "Could you hoe a lake? What can she do on dry ground?"),
        card(
          "she mends her roof and helps others",
          true,
          "Yes. When one job rests, people have time for another.",
        ),
      ]),
      tryOut("A leaf falls on a river. Which way does it go by itself?", [
        card(
          "with the stream, down to the sea",
          true,
          "Yes. A boat that must go back up needs wind, oars or a rope.",
        ),
        card("against the stream", false, "Does water carry you up, or down?"),
      ]),
      tell(
        "Now your question. What time of the year is it, or where do they go? What does the river give?",
      ),
    ],
    another: [
      tell("Another way: take the river away, and look what is left."),
      tryOut("Gran's river dries up for good. What does she lose first?", [
        card("only a nice view", false, "What did the river leave on her field every year?"),
        card(
          "water and the rich mud for her plants",
          true,
          "Yes. And after that the food, the fish and the trips by boat.",
        ),
      ]),
      tell(
        "Now take the river out of your question. What is gone there, and what would people still have?",
      ),
    ],
  },
  {
    kind: "soc-few-at-top",
    band: "4-7",
    prompt:
      "A big sailing ship has one captain and eighty sailors. Who sits down to write up the food?",
    steps: [
      tell(
        "Ask three things about each group on board.",
        "Who gives orders, and who carries them out?",
        "How many of them are there?",
        "Who has a skill that only a few have?",
      ),
      tryOut("There are eighty sailors and one captain. Where are most people?", [
        card("at the top", false, "How many captains does one ship have?"),
        card("at the bottom", true, "Yes. Those many do the heavy work that feeds and moves all."),
      ]),
      tryOut(
        "Somebody must write down how many sacks came on board. What must that person be able to do?",
        [
          card(
            "read, write and count",
            true,
            "Yes. Few could do that long ago, so it was an important job.",
          ),
          card("climb up the mast", false, "How would climbing help with a list of sacks?"),
        ],
      ),
      tell(
        "Now your question. Who gives orders, who carries them out, and how many are in each group?",
      ),
    ],
    another: [
      tell("Another way: follow one sack of flour through the ship."),
      tryOut("Who carried it, who wrote it down, and who decided what happens with it?", [
        card("three different people", true, "Yes. Each one had his own place on the steps."),
        card("the captain did it all alone", false, "Would he carry eighty sacks himself?"),
      ]),
      tell(
        "Now follow one sack in your question. Through whose hands does it go, from the field up to the top?",
      ),
    ],
  },
  {
    kind: "soc-fair-vote",
    band: "4-7",
    prompt: "Your class votes: a trip to the dam or to the museum. How do you make it fair?",
    steps: [
      tell(
        "Test the vote with four questions.",
        "Does every vote count the same?",
        "Can nobody see or punish what I chose?",
        "Does somebody count who gains nothing from it?",
        "May we think again next time?",
      ),
      tryOut(
        "The class must call out its choice, and one learner stares hard at each one. What goes wrong?",
        [
          card(
            "people call out what that learner wants",
            true,
            "Yes. Somebody who is afraid no longer chooses freely.",
          ),
          card(
            "nothing, for everybody had a turn",
            false,
            "Would you call out something else right next to that learner?",
          ),
        ],
      ),
      tryOut("Who should count the notes?", [
        card(
          "the one who wants to go to the dam",
          false,
          "What could that person do if the museum gets more?",
        ),
        card(
          "somebody who is not going along",
          true,
          "Yes. That person gains nothing from either answer.",
        ),
      ]),
      tell(
        "Now your question. Put the four questions to it. Who decides, and may people say what they think?",
      ),
    ],
    another: [
      tell("Another way: break one rule, and see who gets angry."),
      tryOut("This year's winners say: 'We win next year as well, without notes.' What is gone?", [
        card(
          "the chance to choose again",
          true,
          "Yes. Without a next time nobody has to listen to you any more.",
        ),
        card("nothing important", false, "What if you want the museum next year?"),
      ]),
      tell(
        "Now break the rule in each answer of your question. Would the people still be choosing?",
      ),
    ],
  },
  {
    kind: "soc-body-learns",
    band: "4-7",
    prompt:
      "A goalkeeper practises with soft shots all week. On Saturday a hard one comes. What now?",
    steps: [
      tell(
        "The body can also practise, before the real thing comes.",
        "something much weaker that looks like it → practice",
        "the body remembers what it looks like",
        "the real illness comes → the body is better prepared",
      ),
      tryOut("When does the goalkeeper's practice help him most?", [
        card(
          "before the match",
          true,
          "Yes. So it is not medicine for somebody who is already ill.",
        ),
        card("after the match", false, "Then the ball is already in the net."),
      ]),
      tryOut("Every team gets a goalkeeper who stops that shot. What happens to the shot?", [
        card("it scores more and more", false, "Count again. How many of those shots still score?"),
        card(
          "it hardly ever scores, and people stop using it",
          true,
          "Yes. If a shot hardly ever works, it can slowly disappear.",
        ),
      ]),
      tell(
        "Now your question. What was the practice there, and when did it happen: before the illness, or after?",
      ),
    ],
    another: [
      tell(
        "Another way: draw two lines of days.",
        "line 1:  practice → illness comes → ?",
        "line 2:  illness comes → ?",
      ),
      tryOut("On which line does the body already know what to do?", [
        card("on line 1", true, "Yes. It knew the illness before the illness came."),
        card("on line 2", false, "On that line the body meets it for the first time."),
      ]),
      tell("Now put the people of your question on a line. What did their bodies already know?"),
    ],
  },
  {
    kind: "soc-too-small-to-see",
    band: "4-7",
    prompt:
      "You fill two flowerpots with clean soil. Later one is full of weeds. Where did they come from?",
    steps: [
      tell(
        "Something can be too small for your eyes, and still do a lot.",
        "it gets in → with wind, hands or tools",
        "it grows there → then we see what it does",
        "so people can: see it, stop it, or kill it",
      ),
      tryOut(
        "One pot had a sheet of glass over it, and no weeds came up there. What does that show?",
        [
          card(
            "the soil makes weeds by itself",
            false,
            "Both pots had the same soil. What was different?",
          ),
          card(
            "the weed seeds blew in",
            true,
            "Yes. The glass was the only difference, so it came from outside.",
          ),
        ],
      ),
      tryOut("Long ago nobody had a strong magnifying glass. What could people not know?", [
        card(
          "that tiny seeds lie on their hands",
          true,
          "Yes. So they could not know why clean hands help.",
        ),
        card(
          "that weeds are green",
          false,
          "You see that with your own eyes. What do you not see?",
        ),
      ]),
      tell("Now your question. What tiny thing? What did people know?"),
    ],
    another: [
      tell("Another way: be a detective, and change only one thing."),
      tryOut("You want to know if it is your hands that bring the seeds. What do you do?", [
        card(
          "one pot with washed hands, one without",
          true,
          "Yes. All the rest stays the same, so the difference tells you.",
        ),
        card("guess, and ask who agrees", false, "Could many people also guess wrong together?"),
      ]),
      tell("Now be your question's detective. What was different?"),
    ],
  },
  {
    kind: "soc-do-or-have",
    band: "4-7",
    prompt:
      "Amina whistles like a bird, and she has a silver whistle. Which one can nobody take away from her?",
    steps: [
      tell(
        "Ask about each thing: how did it come to you?",
        "somebody bought it or gave it → I have it",
        "it is just so (my age, my street) → I have it",
        "I practise it, do it or show it → I can do it",
      ),
      tryOut("She loses the silver whistle. What does she still have?", [
        card("nothing at all", false, "What can her mouth do without the whistle?"),
        card(
          "her own whistling",
          true,
          "Yes. It goes with her wherever she goes, without a thing.",
        ),
      ]),
      tryOut(
        "For weeks she taught her little brother to whistle one tune. Nobody clapped. Did she do something?",
        [
          card(
            "yes, it took her own effort",
            true,
            "Yes. It does not need a cup or a big crowd to count.",
          ),
          card("no, for she won nothing", false, "Who worked for it, week after week?"),
        ],
      ),
      tell("Now your question. Was it effort or a good quality? Or did they just get it?"),
    ],
    another: [
      tell("Another way: move to an island, with nothing in your hands."),
      tryOut("You have a cap, a bag and a way of making people laugh. What comes along?", [
        card("the cap", false, "Your hands are empty. What needs no hands to carry?"),
        card("making people laugh", true, "Yes. That is in you, and not in your bag."),
      ]),
      tell("Now your question. What goes along because the person practised it or worked for it?"),
    ],
  },
  {
    kind: "soc-now-or-one-day",
    band: "4-7",
    prompt:
      "Ravi bakes bread, asks everybody about boats, and wonders what he will be. Are these three the same?",
    steps: [
      tell(
        "Three words, and three different questions.",
        "able → does it work today?",
        "interested → do you go back to it, even with no one asking?",
        "possible → could it work later, if you keep on?",
      ),
      tryOut("Ravi asks everybody about boats, but he has never sailed one. What is that?", [
        card(
          "something he is able to do",
          false,
          "Can he sail today, or does he want to know more about it?",
        ),
        card(
          "something he is interested in",
          true,
          "Yes. You can love something that you cannot do yet.",
        ),
      ]),
      tryOut(
        "He takes lessons, so that he can perhaps sail a boat one day. What does 'perhaps one day' tell you?",
        [
          card(
            "it is still possible, not done yet",
            true,
            "Yes. It lies ahead, and the lessons bring it closer.",
          ),
          card("he can sail a boat already", false, "Look at the word 'perhaps'. Is that today?"),
        ],
      ),
      tell(
        "Now your question. What is 'able', 'interested' or 'possible' there? Do they help each other?",
      ),
    ],
    another: [
      tell(
        "Another way: draw a plant.",
        "what stands above the ground now",
        "the sun that pulls it up",
        "the height it can still reach",
      ),
      tryOut(
        "Ravi bakes bread that everybody eats with pleasure. Which part of the drawing is that?",
        [
          card(
            "what stands there now",
            true,
            "Yes. It already works. The rest is what pulls him, and what may come.",
          ),
          card(
            "the height it can still reach",
            false,
            "Is he still going to learn it, or does he do it today?",
          ),
        ],
      ),
      tell("Now draw your question's plant. What is there, what pulls, how high could it go?"),
    ],
  },
  {
    kind: "soc-own-label",
    band: "4-7",
    prompt: "In the shed stands a lemonade bottle with something clear in it. What is it?",
    steps: [
      tell(
        "You cannot see what it is, and you never try it out. Ask three things.",
        "Was it made to eat or drink?",
        "Is it in its own bottle, with its own words on it?",
        "Is it meant for me, and can small hands get at it?",
      ),
      tryOut(
        "The bottle says 'lemonade', but it stands next to the paint brushes. What do you do?",
        [
          card(
            "I leave it and ask a grown-up",
            true,
            "Yes. The outside may tell you something that is not true.",
          ),
          card(
            "I take a small sip to find out",
            false,
            "What if it is not lemonade? You cannot take a sip back.",
          ),
        ],
      ),
      tryOut("Your cousin is two and cannot read. What keeps that child safe?", [
        card("a big word on the bottle", false, "What does a word help somebody who cannot read?"),
        card(
          "a place that small hands cannot reach",
          true,
          "Yes. Then nothing in there can be opened by mistake.",
        ),
      ]),
      tell(
        "Now your question. Put the three questions to each thing. Where does one of them get a 'no'?",
      ),
    ],
    another: [
      tell("Another way: look at the room through the eyes of a two-year-old."),
      tryOut("The child sees a pretty bottle on the floor. What does it think?", [
        card(
          "something nice to drink",
          true,
          "Yes. So a small child needs grown-ups to think ahead.",
        ),
        card("I must first read the label", false, "How old is the child? Can it read already?"),
      ]),
      tell(
        "Now look at your question with those eyes. What could be mistaken for something nice, and what prevents that?",
      ),
    ],
  },
  {
    kind: "soc-water-leaves",
    band: "4-7",
    prompt: "A watering can has a hole in the bottom. How do you keep it from getting empty?",
    steps: [
      tell(
        "Your body is mostly water, with some salts. Ask what goes out, and what comes in.",
        "more out than in → the body dries out",
        "signs of that → things that are wet become dry",
        "the same in as out → the body can carry on",
      ),
      tryOut(
        "Water runs out of the can all the time. Somebody says: 'Then stop pouring!' What happens?",
        [
          card("the hole closes", false, "Does the hole care whether you pour?"),
          card(
            "the can gets empty sooner",
            true,
            "Yes. What goes out goes on, and nothing comes in any more.",
          ),
        ],
      ),
      tryOut("A plant in a pot gets too little water. What do you see?", [
        card(
          "limp leaves and dry soil",
          true,
          "Yes. What should be wet is dry, and the plant hangs.",
        ),
        card("the plant jumps about", false, "Has it the strength for that, with so little water?"),
      ]),
      tell(
        "Now your question. What goes out, and what must come in? If it goes on, a grown-up asks the clinic.",
      ),
    ],
    another: [
      tell(
        "Another way: keep count with glasses on paper.",
        "lost today: 6 glasses",
        "drunk today: 2 glasses",
      ),
      tryOut("What does this count tell you?", [
        card("the body is four glasses short", true, "Yes. So it needs more than on other days."),
        card(
          "the body has four glasses too many",
          false,
          "What went out was more. Which way does the count go?",
        ),
      ]),
      tell(
        "Now make such a count for your question. What goes out, what comes in, and what is short?",
      ),
    ],
  },
  {
    kind: "soc-behind-choice",
    band: "4-7",
    prompt:
      "Three children all wear green shoes, each for another reason. How do you find the reason?",
    steps: [
      tell(
        "Ask about each child: what made this choice, and not another one?",
        "the shop had only these, or this price",
        "somebody near me wears them",
        "we always do it like this at home",
        "I saw it on a screen, or I just felt like it",
      ),
      tryOut("Child 1: 'The shop had no other shoes in my size.' What made the choice?", [
        card("what the shop had", true, "Yes. There was nothing else to choose from."),
        card("a friend", false, "Does the child say anything about a friend?"),
      ]),
      tryOut("Child 2: 'My best friend has green ones too.' And now?", [
        card("the price", false, "Read again. Does the child speak of money, or of a person?"),
        card("somebody close to the child", true, "Yes. The same shoes, but quite another reason."),
      ]),
      tell(
        "Now your question. What does the person say or do? Which reason stands behind that, and which does not?",
      ),
    ],
    another: [
      tell("Another way: change one thing, and see if the choice changes too."),
      tryOut(
        "Child 2's friend now wears red shoes. Child 2 wants red ones as well. What was the reason?",
        [
          card("the friend", true, "Yes. The friend changed, and the choice changed along."),
          card("the size of the shoe", false, "Did the size change? What was different this time?"),
        ],
      ),
      tell(
        "Now change one thing in your question. Would the person still choose the same? So what was the reason?",
      ),
    ],
  },
];
