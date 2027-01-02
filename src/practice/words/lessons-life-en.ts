/**
 * DRAFT lessons for Life Skills, English, 2 January 2027: one way of thinking each, for many
 * questions of Grades 1 to 6 (the lists are in kinds-sub.ts). Knowledge and reasoning only: no
 * feelings, family, faith, manners or a child's own habits. The examples are our own. A teacher must
 * check each one.
 */
import { card, tell, tryOut, type WordLesson } from "./lesson";

const young: WordLesson[] = [
  {
    kind: "sub-who-works",
    band: "1-3",
    prompt: "Bheki's shoe has a hole. Who can mend it?",
    steps: [
      tell(
        "People learn to do a job. They also have the right things for it.",
        "painter → a brush, a ladder",
        "hairdresser → scissors, a comb",
      ),
      tryOut("Who can close the hole in the shoe?", [
        card("a shoemaker", true, "Yes. That job needs glue and a strong needle."),
        card("a painter", false, "Look at the painter's things. Will paint close a hole?"),
      ]),
      tell("Now your question. What must be done? Who has the right things for that?"),
    ],
    another: [
      tell("Another way: play a job without words. A friend guesses who you are."),
      tryOut("You spray water on rows of young trees. Who are you?", [
        card("a painter", false, "Look at your hands. Is that a brush?"),
        card("a gardener", true, "Yes. What you do shows your job."),
      ]),
      tell("Now play your question. What do you hold, and what do you do?"),
    ],
  },
  {
    kind: "sub-place-for",
    band: "1-3",
    prompt: "You see chairs, scissors and big mirrors. Which place is this?",
    steps: [
      tell("A place is made for something. The things inside show what it is for."),
      tryOut("Why do people come to the place with scissors and mirrors?", [
        card("to have a haircut", true, "Yes. That is what those things are for."),
        card("to swim", false, "For that you need deep water. Do you see any?"),
      ]),
      tell("Now your question. What is inside that place? What do people do with it?"),
    ],
    another: [
      tell("Another way: think of what you need. Then walk there in your mind."),
      tryOut("Dad's car is out of petrol. What must the right place have?", [
        card("a row of beds", false, "Who lies in a bed there? What does the car need?"),
        card("petrol pumps", true, "Yes. So he drives to a garage."),
      ]),
      tell("Now walk in your mind. What do you need, and where do you see it?"),
    ],
  },
  {
    kind: "sub-travel-way",
    band: "1-3",
    prompt: "A raft, a scooter and a glider: where does each one go?",
    steps: [
      tell(
        "Look at how each one is made.",
        "raft → flat, and it floats",
        "scooter → small wheels that roll",
        "glider → wide, light wings",
      ),
      tryOut("You put the scooter on a dam. What happens?", [
        card("it sinks", true, "Yes. Wheels are made for hard ground."),
        card("it floats", false, "Is it flat and light, like a raft?"),
      ]),
      tell("Now your question. How is each one made? Who or what fits in it?"),
    ],
    another: [
      tell("Another way: play with a box. You change it for every trip."),
      tryOut("Your box must carry forty children. What do you change?", [
        card("the colour of the box", false, "Now count the seats. Can everybody sit?"),
        card("make it long, with many seats", true, "Yes. Now everybody fits in."),
      ]),
      tryOut("Now your box must go through the air. What does it need?", [
        card("wings and an engine", true, "Yes. The engine pushes, the wings lift."),
        card("four more wheels", false, "Wheels roll on the ground. What holds it up in the air?"),
      ]),
      tell("Now build each one in your question from a box. What does it need?"),
    ],
  },
  {
    kind: "sub-six-legs",
    band: "1-3",
    prompt: "Is a scorpion an insect? Count first!",
    steps: [
      tell(
        "Small is not enough. An insect has two things. Count them.",
        "six legs",
        "a body in three parts",
      ),
      tryOut("A scorpion has eight legs and two claws. Is it an insect?", [
        card("no", true, "Yes, you counted well. Eight is too many."),
        card("yes, for it is small", false, "Small does not count. How many legs are there?"),
      ]),
      tell("Now your question. Count the legs of each one in your mind."),
    ],
    another: [
      tell("Another way: make an insect of clay. You roll three balls in a row."),
      tryOut("You have matchsticks for legs. How many go on each side?", [
        card("four", false, "Four and four is eight. That is too many."),
        card("three", true, "Yes. Three and three is six."),
      ]),
      tell("Now make the animals in your question. Which ones look like your insect?"),
    ],
  },
  {
    kind: "sub-sun-up",
    band: "1-3",
    prompt: "Ma takes a torch to look for the goat. Where is the sun?",
    steps: [
      tell(
        "The sun's light makes our day. We turn away from it, and it gets dark.",
        "sun comes up → day → sun goes down → dark",
      ),
      tryOut("Ma needs a torch outside. Where is the sun now?", [
        card("gone down", true, "Yes. We cannot see it, so it is dark here."),
        card("high up", false, "Then it would be light. Would Ma need a torch?"),
      ]),
      tell("Now your question. Is the sun up or down? What do you see outside?"),
    ],
    another: [
      tell("Another way: draw a yellow box and a dark blue box."),
      tryOut("Your shadow plays with you on the grass. Which box?", [
        card("the dark blue box", false, "A shadow needs strong light. Where does that come from?"),
        card("the yellow box", true, "Yes. The sun made your shadow."),
      ]),
      tryOut("A lamp burns behind a curtain. You see no lamp. Is it gone?", [
        card("no, the curtain covers it", true, "Yes. Things in the sky can be covered too."),
        card("yes, it is gone", false, "Open the curtain in your mind. What is there?"),
      ]),
      tell("Now put your question in a box. Which colour, and why?"),
    ],
  },
  {
    kind: "sub-weather-wear",
    band: "1-3",
    prompt: "There is ice on the grass. Which socks do you take?",
    steps: [
      tell("Ask about the weather first.", "Is it warm or cold?", "Is it wet, dry or windy?"),
      tryOut("There is ice on the grass. Which socks help your feet?", [
        card("thick, woolly socks", true, "Yes. They keep your own warmth in."),
        card("thin socks with holes", false, "Your warmth goes out of the holes. Try the other."),
      ]),
      tell("Now your question. What is the weather like? What does your body need then?"),
    ],
    another: [
      tell("Another way: you have a paper doll. You get her ready to go out."),
      tryOut("Her hands are blue with cold. What helps them?", [
        card("an open window", false, "Then more cold air comes in. What keeps it away?"),
        card("deep pockets", true, "Yes. In there, her own warmth stays with her."),
      ]),
      tell("Now put the doll in your question. Is she hot, cold or wet?"),
    ],
  },
  {
    kind: "sub-animal-home",
    band: "1-3",
    prompt: "A wasp, a warthog and a terrapin: how did each one get a home?",
    steps: [
      tell(
        "Animals get a home in three ways. Look at what the animal does.",
        "wasp → chews wood and makes a home",
        "warthog → moves into an old hole",
        "terrapin → its home goes along on its back",
      ),
      tryOut("A termite brings wet soil, bit by bit, and piles it up. What is it doing?", [
        card("moving into an old home", false, "Was the pile there before? Who made it?"),
        card("making a home", true, "Yes. Bit by bit it gets big."),
      ]),
      tell("Now your question. Is this animal more like the wasp, the warthog or the terrapin?"),
    ],
    another: [
      tell("Another way: you are the animal. Look at your body. What can it do?"),
      tryOut("You have strong front claws. What can you do with sand?", [
        card("dig in it", true, "Yes. Claws are good for that."),
        card("fly over it", false, "Do you feel any wings? Look at your claws."),
      ]),
      tryOut("You have no claws and no beak. It is cold. What do you look for?", [
        card("a beak to borrow", false, "Nobody lends that out. What is ready for you?"),
        card("a place that is ready", true, "Yes. You cannot make one, so you look around."),
      ]),
      tell("Now be the animal in your question. What can your body do?"),
    ],
  },
  {
    kind: "sub-who-feeds",
    band: "1-3",
    prompt: "A hamster, a donkey and a jackal are hungry. Who feeds each one?",
    steps: [
      tell(
        "Ask who looks after the animal.",
        "hamster → people at home",
        "donkey → the farmer",
        "jackal → nobody: it finds its own food",
      ),
      tryOut("A porcupine digs up roots in the veld at night. Who feeds it?", [
        card("nobody", true, "Yes. It looks after itself. We leave it in the veld."),
        card("a farmer", false, "Did a farmer bring the roots? Who dug them up?"),
      ]),
      tell("Now your question. Who looks after each animal? How much room does it need?"),
    ],
    another: [
      tell("Another way: draw a yard, a farm and the open veld."),
      tryOut("A warthog likes mud and lots of room. Where do you draw it?", [
        card("in a small yard", false, "Where would it run, dig and roll? Look for more room."),
        card("in the open veld", true, "Yes. There it has room, and nobody feeds it."),
      ]),
      tell("Now draw the animals in your question. Where can each one live well?"),
    ],
  },
  {
    kind: "sub-pet-needs",
    band: "1-3",
    prompt: "Zinzi's hamster lives in a cage. What must she do for it?",
    steps: [
      tell(
        "A pet in a cage cannot help itself.",
        "It cannot open the tap.",
        "It cannot open the bag of seeds.",
        "It cannot sweep its cage.",
      ),
      tryOut("The straw in the cage is wet and smells. Who can change it?", [
        card("the hamster", false, "Can it fetch new straw? Who can?"),
        card("Zinzi", true, "Yes. The hamster needs her for that."),
      ]),
      tell("Now your question. What does the animal need? Can it get that by itself?"),
    ],
    another: [
      tell("Another way: you are the pet for one day."),
      tryOut("Your cage is as small as a shoebox. What do you miss?", [
        card("room to run", true, "Yes. Your legs want to move."),
        card("a smaller cage", false, "Try to stretch your legs. Does it fit?"),
      ]),
      tell("Now be the animal in your question. How do you feel, and what helps?"),
    ],
  },
  {
    kind: "sub-plant-body",
    band: "1-3",
    prompt: "You pull up a weed and look at it. What is each bit for?",
    steps: [
      tell(
        "Look at the weed from the bottom to the top.",
        "down in the soil → it drinks and holds tight",
        "the long middle → it carries water up",
        "flat and green → it makes food in the sun",
      ),
      tryOut("You cut the weed in the middle. What does the top miss now?", [
        card("water", true, "Yes. It cannot get up to the top any more."),
        card("sun", false, "The sun still shines on it. What comes from below?"),
      ]),
      tell("Now your question. Where on the weed is that bit? What does it do?"),
    ],
    another: [
      tell("Another way: be a plant. Stand still with your toes in the sand."),
      tryOut("The wind pushes you. What keeps you up?", [
        card("my hair", false, "Your hair blows about. What holds you to the ground?"),
        card("my feet", true, "Yes. They hold on, deep down."),
      ]),
      tryOut("You spread your hands in the sun. Which bit of the plant is that?", [
        card("a flat, green one", true, "Yes. It catches the light."),
        card("one in the dark soil", false, "Is there sun under the soil? Look up."),
      ]),
      tell("Now show your question with your own body. Where is it?"),
    ],
  },
  {
    kind: "sub-seed-round",
    band: "1-3",
    prompt: "There are flat, white things inside a pumpkin. What can they become?",
    steps: [
      tell("Seeds go round and round.", "seed → young plant → big plant → fruit → new seeds"),
      tryOut("You plant one of the flat, white things. What do you see after two weeks?", [
        card("a big, ripe pumpkin", false, "That takes months. What comes first?"),
        card("a small green plant", true, "Yes. So that flat thing was a seed."),
      ]),
      tell("Now your question. Where in the round are you? What comes before and after?"),
    ],
    another: [
      tell("Another way: be a detective. Is it a seed, or does it only look like one?"),
      tryOut("You find a bead and a dry pea. How do you find out?", [
        card("plant both and wait", true, "Yes. A seed can grow. A bead cannot."),
        card("see which is round", false, "Both are round. What can only a seed do?"),
      ]),
      tell("Now be a detective with your question. What would grow, and what would not?"),
    ],
  },
  {
    kind: "sub-mostly-sugar",
    band: "1-3",
    prompt: "A mealie and a lollipop: which one feeds your body?",
    steps: [
      tell(
        "Look at what is in the food.",
        "mealie → it grew on a farm; your body can use it",
        "lollipop → it is mostly sugar",
      ),
      tryOut("Fudge is made of a lot of sugar. What is it more like?", [
        card("the lollipop", true, "Yes. It is nice now and then. It is not a meal."),
        card("the mealie", false, "Taste it in your mind. What is it full of?"),
      ]),
      tell("Now your question. What is in each one? What can your body use?"),
    ],
    another: [
      tell("Another way: you have two jars. One is big and one is small."),
      tryOut("The small jar is for now and then. What goes in it?", [
        card("spinach", false, "Spinach helps you stay well. You may have it often."),
        card("fudge", true, "Yes. It is for a special day."),
      ]),
      tell("Now put the food in your question in a jar. Why that jar?"),
    ],
  },
  {
    kind: "sub-keep-fresh",
    band: "1-3",
    prompt: "Cooked pasta and dry pasta stand in the kitchen. Which one goes off first?",
    steps: [
      tell(
        "Germs make food go off. Germs are alive, so they need things.",
        "warm and wet → many more germs",
        "cold → germs hardly grow",
        "dry → germs cannot drink",
      ),
      tryOut("The cooked pasta stands in the warm kitchen all day. What happens?", [
        card("germs grow in it", true, "Yes. It is warm and wet. Now it can make you sick."),
        card("it stays good", false, "It is warm and wet. Who likes that?"),
      ]),
      tell("Now your question. Is that food wet or dry? Where would germs hardly grow?"),
    ],
    another: [
      tell("Another way: you are a germ. You want to be a big family."),
      tryOut("Where do you go?", [
        card("into a bag of dry flour", false, "There is nothing to drink. You cannot grow there."),
        card("into warm, open soup", true, "Yes. Warm and wet: a party for germs."),
      ]),
      tryOut("Somebody puts your soup where it is ice cold. And now?", [
        card("I hardly grow", true, "Yes. You sit there, stiff and cold."),
        card("I grow faster", false, "You feel stiff and cold. Do you still want to grow?"),
      ]),
      tell("Now be the germ in your question. Where would you not like to live?"),
    ],
  },
  {
    kind: "sub-house-test",
    band: "1-3",
    prompt: "You sleep in an old tent on a stormy night. What goes wrong?",
    steps: [
      tell(
        "The weather tests a home.",
        "wind → it pushes",
        "rain → it looks for a way in",
        "cold → it creeps through thin things",
      ),
      tryOut("You have a sheet and a blanket. Which one stops the cold best?", [
        card("the sheet", false, "Hold it to the light. Is it thick or thin?"),
        card("the blanket", true, "Yes. The cold cannot creep through so easily."),
      ]),
      tell("Now your question. What does the weather do? What would stop it?"),
    ],
    another: [
      tell("Another way: build a home for a doll. Then you are the weather."),
      tryOut("You blow hard, and the tissue wall falls over. What now?", [
        card("use something stiff and heavy", true, "Yes. Now your wind cannot push it over."),
        card("use thinner tissue", false, "Blow again. Does it stand or fall?"),
      ]),
      tell("Now test the home in your question. Blow on it, and make it wet."),
    ],
  },
  {
    kind: "sub-sign-says",
    band: "1-3",
    prompt: "A sign shows stones falling off a mountain. What does it say?",
    steps: [
      tell("A sign talks without words. Look at the picture and think what could happen."),
      tryOut("Stones fall off the mountain in the picture. What does the sign say?", [
        card("Stones are for sale.", false, "Look again. Where are the stones going?"),
        card("Look out for stones.", true, "Yes. The picture shows what could happen here."),
      ]),
      tell("Now your question. What is in the picture? Who is the sign talking to?"),
    ],
    another: [
      tell("Another way: you draw the sign. Somebody who cannot read must understand it."),
      tryOut("There is deep mud on the path. What do you draw?", [
        card("a man up to his knees in mud", true, "Yes. Everybody sees what can happen."),
        card("a big smile", false, "A smile says it is fun. Would people walk in?"),
      ]),
      tell("Now think of the person who drew your sign. What did they want to say?"),
    ],
  },
  {
    kind: "sub-heart-works",
    band: "1-3",
    prompt: "You draw a picture. Then you hop ten times. What does your heart do?",
    steps: [
      tell(
        "Your body likes to work. Then it stays strong.",
        "big moves → the heart beats fast",
        "sit still → the heart beats slowly",
      ),
      tryOut("Themba pushes his wheelchair fast up a ramp. What works hard?", [
        card("his arms and his heart", true, "Yes. That is good for both of them."),
        card("nothing, for he is sitting", false, "Look at his arms. What do they do?"),
      ]),
      tell("Now your question. What works there? Would your heart beat faster?"),
    ],
    another: [
      tell("Another way: put a hand on your chest and feel."),
      tryOut("When does it go boom-boom-boom, very fast?", [
        card("when you draw", false, "Your hand moves only a little. Try something bigger."),
        card("after you hop ten times", true, "Yes. Your heart had to work."),
      ]),
      tell("Now do your question in your mind. Is it like drawing, or like hopping?"),
    ],
  },
  {
    kind: "sub-then-now",
    band: "1-3",
    prompt: "The power is off for a whole day. What can you still do?",
    steps: [
      tell(
        "Long ago, most homes had no electricity and no engines. So ask how a thing works.",
        "by hand, with fire or with an animal → it worked long ago",
        "with a plug, a battery or petrol → it came later",
      ),
      tryOut("You sweep with a bunch of dry grass. Could people do that long ago?", [
        card("no", false, "Look for a plug or a battery. Is there one?"),
        card("yes", true, "Yes. It needs only a hand."),
      ]),
      tell("Now your question. How does each thing work? What does it need?"),
    ],
    another: [
      tell("Another way: play a day with no plugs, no batteries and no petrol."),
      tryOut("You want music on that day. What do you do?", [
        card("sing and clap", true, "Yes. People have always done that."),
        card("switch on a radio", false, "It needs a plug or a battery. What needs nothing?"),
      ]),
      tell("Now put your question in that day. What works, and what does not?"),
    ],
  },
  {
    kind: "sub-star-or-not",
    band: "1-3",
    prompt: "A big, cold stone flies through space. Is it a star?",
    steps: [
      tell(
        "Ask two things about a light in the sky.",
        "Does it burn and make its own light? → a star",
        "Does it only get light from a star? → not a star",
      ),
      tryOut("The stone is cold. Light from far away falls on it. Is it a star?", [
        card("no", true, "Yes, that is right. A cold stone makes no light of its own."),
        card("yes", false, "Does a cold stone burn? Ask the first thing again."),
      ]),
      tell("Now your question. Which ones burn? Which ones only get light?"),
    ],
    another: [
      tell("Another way: play it in a dark room. You stand in the middle with a torch."),
      tryOut("A friend walks round you with a ball. What lights up the ball?", [
        card("the ball itself", false, "Switch off the torch. Do you still see the ball?"),
        card("my torch", true, "Yes. The ball only gets light from you."),
      ]),
      tell("Now find them in your question. Who is the torch? Who is the ball?"),
    ],
  },
  {
    kind: "sub-soil-grains",
    band: "1-3",
    prompt: "You press wet soil in your hand. Does it stay together?",
    steps: [
      tell(
        "Soil is made of small bits. How big are they?",
        "sand → big bits that lie loose",
        "clay → tiny bits that cling together",
      ),
      tryOut("You roll wet soil into a long snake. Nothing breaks. Which bits are in it?", [
        card("big, loose bits", false, "Those fall apart. What clings together?"),
        card("tiny bits", true, "Yes. They cling to one another when they are wet."),
      ]),
      tell("Now your question. Big bits or tiny bits? What would your fingers feel?"),
    ],
    another: [
      tell("Another way: take a little salt and a little flour. Rub them."),
      tryOut("Which one feels like sand?", [
        card("the salt", true, "Yes. You can feel every bit."),
        card("the flour", false, "It feels smooth. Can you feel one single bit?"),
      ]),
      tryOut("You drip water on both. Which one can you knead?", [
        card("the salt", false, "The bits slip away from one another. Try the other."),
        card("the flour", true, "Yes. Tiny bits with water cling together."),
      ]),
      tell("Now your question. Is it more like the salt, or more like the flour?"),
    ],
  },
  {
    kind: "sub-sense-part",
    band: "1-3",
    prompt: "Your eyes are closed. You know that the stone is cold. How?",
    steps: [
      tell("We find out about things in different ways.", "look, listen, sniff, taste, touch"),
      tryOut("Your eyes are closed, and the stone is cold. How do you know?", [
        card("I heard it", false, "Cold makes no sound. What does the stone touch?"),
        card("I felt it", true, "Yes. Your skin told you."),
      ]),
      tell("Now your question. What do you find out or do? Which part is busy?"),
    ],
    another: [
      tell("Another way: play that one part has a rest."),
      tryOut("You wear thick socks over your hands. What is hard now?", [
        card("to close a button", true, "Yes. The thick socks get in the way."),
        card("to sing a song", false, "Do you sing with your hands? Try it."),
      ]),
      tell("Now let a part in your question rest. What is hard to do then?"),
    ],
  },
];

/** The same thinking for both grade bands. */
const both = (band: WordLesson["band"]): WordLesson[] => [
  {
    kind: "sub-dirt-meets",
    band,
    prompt: "Somebody pours old paint into a stream. Who meets it next?",
    steps: [
      tell(
        "Dirt does not stay where it is. Follow it.",
        "paint → stream → a cow drinks there",
        "smoke → wind → somebody breathes it in",
      ),
      tryOut("The stream with the paint runs past the cows. What do they drink?", [
        card("clean water", false, "Where did the paint go? Follow the stream."),
        card(
          "water with paint in it",
          true,
          "Yes. The cows did nothing, but the dirt got to them.",
        ),
      ]),
      tell("Now your question. Where does the dirt go? Who or what does it meet?"),
    ],
    another: [
      tell("Another way: let one drop of ink fall into a glass of water."),
      tryOut("You wait a little. Where is the ink now?", [
        card("all through the glass", true, "Yes. It spreads by itself."),
        card("still in one drop", false, "Look at the colour of the water. What happened?"),
      ]),
      tryOut("You want the ink out again. How easy is that?", [
        card("very hard", true, "Yes. So it is better if it never gets in."),
        card("easy, with my fingers", false, "The ink is everywhere. Can you hold it?"),
      ]),
      tell("Now find the ink in your question. Where does it spread to?"),
    ],
  },
  {
    kind: "sub-use-less",
    band,
    prompt: "Neo boils a full kettle for one cup of tea. What is too much?",
    steps: [
      tell(
        "Ask two things about what we use.",
        "Does anybody need it now?",
        "Can it work with less?",
      ),
      tryOut("Soup cooks in an open pot, and the heat flies away. What needs less power?", [
        card("the lid on the pot", true, "Yes. The heat stays in, so the stove works less."),
        card("a hotter stove", false, "Then more heat flies away. How do you keep it in?"),
      ]),
      tell("Now your question. What is used there? Does anybody need all of it?"),
    ],
    another: [
      tell("Another way: count. What is in the rubbish or the drain at the end?"),
      tryOut("You buy one big bag of maize meal, or ten tiny ones. Which makes less rubbish?", [
        card("ten tiny bags", false, "Count the empty bags afterwards. How many lie there?"),
        card("one big bag", true, "Yes. It is the same meal, with one empty bag."),
      ]),
      tell("Now count in your question. What is gone for nothing at the end?"),
    ],
  },
];

const older: WordLesson[] = [
  {
    kind: "sub-clear-goal",
    band: "4-7",
    prompt: "'I want to be good at chess.' How will you know when you are?",
    steps: [
      tell(
        "A wish is not a plan yet. Three questions turn it into one.",
        "What exactly will I do?",
        "How much, or how often?",
        "When do I look whether it works?",
      ),
      tryOut("Which sentence about chess can you tick off on Friday?", [
        card("Be a chess star.", false, "How would you know on Friday? What would you tick?"),
        card("Play two games this week.", true, "Yes. You can count: two games, or not."),
      ]),
      tryOut("Zola writes: 'Play 500 games by tomorrow.' It is clear. What is the trouble?", [
        card("nobody can do that", true, "Yes. One day is too short. Make it smaller."),
        card("she cannot count it", false, "She can count games. Is there enough time?"),
      ]),
      tell("Now your question. Can you count it, do it in time, and look again later?"),
    ],
    another: [
      tell(
        "Another way: plan a walk with a friend.",
        "where to → how far each day → when we look at the map",
      ),
      tryOut("You say only: 'We walk a little, one day.' What does your friend ask?", [
        card("where to, and when?", true, "Yes. Without that, nobody starts walking."),
        card("nothing, it is all clear", false, "Try to meet your friend. Where will you wait?"),
      ]),
      tryOut("After two hours the map shows that you are on another road. What now?", [
        card(
          "walk on, a plan is a plan",
          false,
          "Each step takes you further away. What is the map for?",
        ),
        card("change the route", true, "Yes. That is why you look at the map on the way."),
      ]),
      tell("Now draw your question as a walk. What is missing, or what fits where?"),
    ],
  },
  {
    kind: "sub-water-hides",
    band: "4-7",
    prompt: "You stand next to a brown dam. How deep is it?",
    steps: [
      tell("Water hides things. Ask each time what you can see, and what you cannot see."),
      tryOut("You look into the brown dam. What do you know for sure?", [
        card(
          "that the water is brown",
          true,
          "Yes. And that is all. What lies below, you cannot know.",
        ),
        card("that it is shallow", false, "Can you see the ground? How do you know?"),
      ]),
      tryOut(
        "You throw a leaf on a river that looks calm. It is gone in a moment. What does that say?",
        [
          card("the leaf can swim", false, "A leaf cannot move by itself. What moved it?"),
          card("the water is moving fast", true, "Yes. It looked calm, but it is strong."),
        ],
      ),
      tell("Now your question. What does the water hide there? Who would see trouble in time?"),
    ],
    another: [
      tell(
        "Another way: three questions before anybody goes near water.",
        "What can I not see?",
        "What can change quickly?",
        "Who is there to help?",
      ),
      tryOut("The sky is black over the mountain where the river begins. Which question is that?", [
        card(
          "What can change quickly?",
          true,
          "Yes. The river can rise, even where it is dry now.",
        ),
        card("Who is there to help?", false, "That is about people. What does rain do to a river?"),
      ]),
      tell("Now ask the three questions about your question. Which one helps you most?"),
    ],
  },
];

export const LIFE_LESSONS_EN: WordLesson[] = [...young, ...both("1-3"), ...both("4-7"), ...older];
