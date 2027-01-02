/**
 * DRAFT second ways of explaining Natural Sciences ideas, English, January 2027 (see lessons-second-en.ts).
 * A teacher must confirm each one (open question 607).
 */
import { card, inOrder, tell, tryOut, type Card, type WordStep } from "./lesson";

const see = (show: string[], say: string, cards: Card[]): WordStep => ({
  ...tryOut(say, cards),
  show,
});

export const SECOND_SCIENCE_EN: Record<string, WordStep[]> = {
  "A spinning top and an athlete on a track both go round. Is it the same?": [
    tell(
      "Another way: be the Earth yourself. Put a chair in the middle of the room.",
      "the chair → the Sun",
      "you → the Earth",
    ),
    tryOut("Stay on one spot and turn round slowly, once. The chair comes past. What is that?", [
      card("one birthday", false, "You have not gone round the chair yet. You are on one spot."),
      card(
        "from one morning to the next",
        true,
        "Yes. The Sun comes into sight, goes away and comes back.",
      ),
    ]),
    tryOut(
      "Now walk round the chair, and keep turning slowly. Stop if you get dizzy. What is done first?",
      [
        card("one turn", true, "Yes. You turn many times before you are back where you began."),
        card("the whole walk", false, "That is the long one. How often did you turn on the way?"),
      ],
    ),
    tell(
      "You get dizzy after a few turns. The Earth turns hundreds of times on one walk.",
      "a turn on the spot → from one morning to the next",
      "the walk round the chair → one birthday",
    ),
    tell("Now you. Which one is it: the turn on the spot, or the long walk?"),
  ],
  "At noon the sea reaches the harbour steps. When will they be dry?": [
    tell(
      "Another way: picture the sea as a coat round the Earth. The Moon pulls it into an egg.",
      "the end near the Moon: high",
      "the far end, where the pull is weakest: high too",
      "the sides of the egg: low",
    ),
    tryOut(
      "The Earth turns inside the egg. Your beach is near the Moon. And a quarter turn later?",
      [
        card("It is at the far end.", false, "That is half a turn, so about twelve hours."),
        card("It is at a side, and low.", true, "Yes. A quarter turn takes about six hours."),
      ],
    ),
    tell(
      "The real egg is almost round. At New Moon and Full Moon the Sun makes it longer.",
      "a longer egg: higher ends, lower sides",
    ),
    tell("Now you. Where on the egg is the beach? What is pulling the egg out?"),
  ],
  "You clap your hands and then stop. Where did the energy go?": [
    tryOut("Another way: pour a glass of water into two cups. The glass is empty. And the water?", [
      card("It is gone.", false, "Look next to the glass. All of it is in the cups."),
      card("It is in the cups now.", true, "Yes. The glass lost it, but the cups got it."),
    ]),
    tryOut("Now one cup goes into the freezer. What is different?", [
      card("Only its form.", true, "Yes. It is ice now, but nothing was lost and nothing added."),
      card("There is less of it.", false, "No drop got away. It only looks different."),
    ]),
    tell(
      "You cannot see energy or pour it. But it also moves on, and it also changes form.",
      "from the glass to the cups → to another thing",
      "water to ice → to another form",
    ),
    tell("Now you. Which thing is the glass here? Which things are the cups?"),
  ],
  "A hairdryer dries your hair and hums. Is all of its energy useful?": [
    tryOut("Another way: you have R50 for a book. The taxi costs R20. What can the book cost?", [
      card("R50", false, "The taxi took some of that. You need the taxi to get there."),
      card("R30 at most", true, "Yes. What you want to buy never gets all of the money."),
      card("R70", false, "Nobody gave you more money on the way."),
    ]),
    tell(
      "A machine is like that shopping trip.",
      "the R50 → all the energy that goes in",
      "the book → what we want the machine for",
      "the taxi → the energy we call wasted",
    ),
    tryOut("Is the taxi money gone from the world?", [
      card("No, the driver has it.", true, "Yes. Wasted energy is not gone either. It got away."),
      card("Yes, it is gone.", false, "You do not have it any more. But who does?"),
    ]),
    tell("Now you. What is the book here, and what is the taxi?"),
  ],
  "A hairdryer hums and blows warm air. What goes in, and what do you want out?": [
    tryOut("Another way: think of a juice machine. You put in a coin. What do you want out?", [
      card("the juice", true, "Yes. You gave the coin to get the juice."),
      card("the coin", false, "That is what you put in. You want something else for it."),
      card("the humming", false, "It may hum, but nobody gives a coin for that."),
    ]),
    tryOut("A windmill pumps water for the cows. What is its 'coin'?", [
      card("the water", false, "That is the juice: it is what the farmer wants."),
      card("the blowing wind", true, "Yes. No wind, no water. It must go in first."),
    ]),
    tell(
      "A coin never turns into juice. But the energy that goes in does change into the energy that comes out.",
      "coin → what goes in",
      "juice → what we want out",
    ),
    tell("Now you. What is the coin here, and what is the juice?"),
  ],
  "Why does ice keep its shape, but water runs all over the table?": [
    tryOut(
      "Another way: two closed plastic bottles. One is full of air, one is full of water. Which can you squash?",
      [
        card(
          "the one with water",
          false,
          "Its particles are close already. They cannot move closer.",
        ),
        card("the one with air", true, "Yes. There is empty space between its particles."),
      ],
    ),
    tryOut("You cannot squash a stone either. But water pours, and a stone does not. Why?", [
      card(
        "Its particles keep their places.",
        true,
        "Yes. They tremble (vibrate), but never swap places.",
      ),
      card("A stone has no particles.", false, "Everything here is made of particles, stones too."),
    ]),
    tell(
      "So two tests tell you about the particles.",
      "You can squash it: much empty space, particles flying about",
      "It pours, but does not squash: close, swapping places",
      "It does neither: close, each in its own place",
    ),
    tell(
      "Careful with these two.",
      "a sponge: the air in its holes is squashed out",
      "sand: each grain keeps its own shape",
    ),
    tell("Now you. Could you squash it? Could you pour it? What do its particles do then?"),
  ],
  "How would you get the tea leaves out of tea?": [
    tryOut(
      "Another way: a colander stops noodles. You pour salty water into it. What does the salt do?",
      [
        card(
          "It stays behind.",
          false,
          "The salt is dissolved. Its bits are far too tiny to be stopped.",
        ),
        card(
          "It runs through too.",
          true,
          "Yes. So the same tool does not work for every mixture.",
        ),
      ],
    ),
    tryOut("Leave the salty water in a dish in the sun. What will only the water do?", [
      card(
        "It goes into the air.",
        true,
        "Yes, and the salt cannot. That is the difference we need.",
      ),
      card("It sinks.", false, "The salt and water stay mixed. Think of a puddle on a hot day."),
    ]),
    tell(
      "Test the parts in your head.",
      "Goes through holes? Floats? Dries up?",
      "Jumps to a magnet? Can I see it and pick it out?",
    ),
    tell("Now you. What will one part do that the other part will not?"),
  ],
  "Sulfur is a yellow solid. Is it a metal?": [
    tell(
      "Another way: walk along one row of the Periodic Table, from left to right.",
      "silver, tin: shiny, and you can bend them",
      "antimony: shiny, but brittle",
      "iodine: dark, and it crumbles; then xenon: a gas",
    ),
    tryOut("What happens to the metal clues on your walk?", [
      card(
        "They get fewer and fewer.",
        true,
        "Yes. That is why the place in the row is a clue too.",
      ),
      card("They stay the same.", false, "Silver bends. Would a gas bend?"),
    ]),
    tryOut("Antimony shines like tin and breaks like iodine. So what is it?", [
      card("half tin, half iodine", false, "There is no tin in it. It is an element of its own."),
      card("something in between", true, "Yes. Look where it stands in the row as well."),
    ]),
    tell("Now you. Where in the row would it stand? Which neighbours is it like?"),
  ],
  "Are a pug and a sheepdog the same species?": [
    tell(
      "Another way: follow two families.",
      "a horse and a donkey → a mule → almost never any foals",
      "a big horse and a small pony → a foal → more foals",
    ),
    tryOut("A horse and a donkey look alike. What does their mule tell you?", [
      card("They are two species.", true, "Yes. They can have a mule, but there the family stops."),
      card("They are one species.", false, "Then the mule could have young too, and so on."),
    ]),
    tryOut("The big horse and the small pony look very different. And they?", [
      card("two species", false, "Look at the family again. Does it stop anywhere?"),
      card("one species", true, "Yes. The family goes on and on. Size does not matter."),
    ]),
    tell("Now you. Would the family go on, or would it stop, or never start?"),
  ],
  "Is a bat a bird or a mammal?": [
    see(
      ["Box A, lives in water: duck, frog, crab", "Box B, has feathers: duck, dove, ostrich"],
      "Another way: a new animal is in each box. You cannot see it. Which box tells you more?",
      [
        card("Box A", false, "You know where it lives. But does it have legs, scales or a shell?"),
        card("Box B", true, "Yes. I can guess: a beak, two legs, and it lays eggs."),
      ],
    ),
    tell("A good box lets you guess more. That is why scientists do not use just any box."),
    tryOut("An otter swims with fish. It has fur, and milk for its babies. Who is in its box?", [
      card("the cow and the mouse", true, "Yes. They have hair and give milk too."),
      card("the fish", false, "They share the river. But does a fish have fur, or milk?"),
    ]),
    tell("Now you. Make a good box. Who fits in it, and what will they all have?"),
  ],
  "What could carry the pollen of a pumpkin flower?": [
    tell(
      "Another way: you want to send a note to a friend, but you cannot walk. Two plans:",
      "Throw notes into the wind.",
      "Get somebody to take one along.",
    ),
    tryOut("You throw them into the wind. How many notes do you need?", [
      card("just one", false, "It could land anywhere. Will it land at your friend's door?"),
      card("a huge heap", true, "Yes. Nearly all of them land in the wrong place."),
    ]),
    tryOut("Somebody must take one along. What helps?", [
      card("a bright sign and a snack", true, "Yes. They must see you, and have a reason to come."),
      card("a huge heap of notes", false, "They need one. But why would they stop at your door?"),
    ]),
    tell(
      "A flower does not plan anything. But it is built for one of these ways.",
      "the note → the pollen (on the wind, or sometimes on water)",
      "the sign and the snack → petals, scent, nectar",
    ),
    tell("Now you. Is this flower built for the first plan, or for a visitor? Which visitor?"),
  ],
  "How does a pea flower end up with peas inside a pod?": [
    tryOut(
      "Another way: Gogo has half a photo. The other half comes by post. Is the photo whole now?",
      [
        card(
          "Yes, it has arrived.",
          false,
          "It is still in the envelope. What must Gogo do with it?",
        ),
        card("Not yet.", true, "Yes. It has arrived, but the halves are not joined."),
      ],
    ),
    tell(
      "A flower also needs two halves: a male cell and an egg cell.",
      "the envelope arrives → [pollination]",
      "the halves become one → [fertilisation]",
      "the photo is whole → now a pea can grow",
    ),
    tryOut("By mistake the post brings half of a stranger's photo. And now?", [
      card("It does not fit.", true, "Yes. So the pollen must be from the same kind of plant."),
      card("Any half will do.", false, "Half a house and half a face do not make a photo."),
    ]),
    tell("Now you. Is it about the envelope that arrives, or the halves that become one?"),
  ],
  "A jackal eats a hare. Where did the jackal's energy begin?": [
    inOrder(
      "Another way: think the Sun away. Whose food runs out first, and whose last? Tap in order.",
      [
        card("the grass", true, "Yes. Without light it can make no food, not even for itself."),
        card(
          "the hare",
          true,
          "Soon there is no fresh grass for it to eat.",
          "It can still nibble what is left. Who stops making food at once?",
        ),
        card(
          "the jackal",
          true,
          "It is last. When the hares are gone, its food is gone too.",
          "It can still catch a hare. What does that hare eat?",
        ),
      ],
    ),
    tell(
      "The jackal never ate light. Still it ends up hungry. So its energy came that way too.",
      "light → grass → hare → jackal",
    ),
    tell("Now you. Think the Sun away. Who feels it first, and who feels it later?"),
  ],
  "Some farmers grow lettuce in water, with no soil at all. How can it grow?": [
    tryOut(
      "Another way: a farmer carts 100 trucks of pumpkins off one field. What happens to the soil?",
      [
        card("There is a big hole.", false, "Look at a field after the harvest. Is there a hole?"),
        card("It is still there.", true, "Yes. Only a tiny bit is gone."),
      ],
    ),
    tryOut("So what was most of the pumpkins made of?", [
      card(
        "water and air",
        true,
        "Yes. The leaves build food from them, and light gives the energy.",
      ),
      card("soil", false, "Then there would be a big hole in the field."),
    ]),
    tell(
      "And that tiny bit? Those are minerals, like a pinch of salt in your food.",
      "a pinch is needed, but it is not the meal",
    ),
    tell("Now you. Is this about the meal, or about the pinch? Where is the meal made?"),
  ],
  "A wind-up toy walks by itself. So is it alive?": [
    tryOut("Another way: a toy dog and a young tree stand outside for a year. Which one grew?", [
      card("the toy dog", false, "It got dirty. Nothing in it can make it bigger."),
      card("the young tree", true, "Yes. It took in water and air, made food and grew."),
    ]),
    tryOut("Its branches now lean to the sunny side. Who did that?", [
      card("the tree itself", true, "Yes. It felt the light and slowly grew that way."),
      card("nobody, trees cannot move", false, "They do, but so slowly that you do not see it."),
    ]),
    tell(
      "Wait a few more years.",
      "the tree: seeds, and small new trees",
      "the toy dog: never a puppy",
    ),
    tell("Now you. Think of it years from now. Will it feed, grow and have young ones?"),
  ],
  "You wind up a toy mouse and put it down. Why does it run without a battery?": [
    tryOut(
      "Another way: squeeze a clothes peg open and hold it. Nothing moves. What do you feel?",
      [
        card("It pushes back.", true, "Yes. What you put in is waiting there, inside the spring."),
        card("nothing at all", false, "Hold it a little longer. What makes your fingers tired?"),
      ],
    ),
    tryOut("Keep your other hand away and let go. Snap! Where did the energy for that come from?", [
      card("It came from nowhere.", false, "Energy never does. Who opened the peg?"),
      card("from my own squeeze", true, "Yes. You put it in, and the spring gave it back."),
    ]),
    tell(
      "The more you put in, the more you get back.",
      "open a little → a soft snap",
      "open wide → a hard snap",
    ),
    tell("Now you. Where is the spring or elastic? Who put energy in, and has it been let go?"),
  ],
  "Press a ruler onto the table and flick the end. Why does it buzz?": [
    tryOut("Another way: put your fingers on your throat and hum. What do you feel?", [
      card(
        "nothing",
        false,
        "Rest your fingers there lightly and hum a deep note. Can you feel it now?",
      ),
      card("It trembles.", true, "Yes. And when you are quiet, the trembling is gone too."),
    ]),
    tryOut(
      "Friends hold hands in a row. One squeezes, and each passes it on. What gets to the end?",
      [
        card(
          "the squeeze",
          true,
          "Yes. Nobody walked. Each one moved a little and gave it to the next.",
        ),
        card("the first friend", false, "He stayed where he was. Only the squeeze went on."),
      ],
    ),
    tell(
      "Sound goes from bit to bit in the same way. But it does not keep to one row.",
      "the first squeeze → what trembles (vibrates)",
      "the friends → what is in between",
    ),
    tell("Now you. What trembles first? What passes it on?"),
  ],
  "How did sunlight get into a piece of coal?": [
    tryOut(
      "Another way: a solar lamp shines in the garden at midnight. Where is that energy from?",
      [
        card("from the night air", false, "Leave it in a dark cupboard all day. Will it shine?"),
        card(
          "from the day before",
          true,
          "Yes. It caught sunlight then, and kept it in a battery.",
        ),
      ],
    ),
    tell(
      "Coal is a bit like a very, very old battery.",
      "green leaves catch sunlight → it is filled",
      "buried in the ground → it is kept",
      "burnt in a fire → the energy comes out, only once",
    ),
    tryOut(
      "What does mud on top do? Ten heavy blankets lie in a heap. Which one is squashed flattest?",
      [
        card(
          "the one right at the bottom",
          true,
          "Yes. It carries all the others. Leaves under mud are a bit like that.",
        ),
        card("the one on top", false, "Nothing lies on it. Which one carries all the others?"),
      ],
    ),
    tell("Now you. Is it about the filling, the squeezing, or the energy that comes out?"),
  ],
  "A cat walks over wet cement and loses a claw in it. What does it leave behind?": [
    tryOut("Another way: a lizard comes back to fetch its things. What fits back onto it?", [
      card("the hole it dug", false, "It made the hole. The hole never grew on it."),
      card("its tail bone", true, "Yes. That bone was once a part of the lizard."),
      card(
        "its tracks in the sand",
        false,
        "It left them when it walked. They were never part of it.",
      ),
    ]),
    tell(
      "That test gives you the name.",
      "It fits back on: it is from the [body].",
      "It never was a part of it: it is a [trace].",
    ),
    tryOut("Thousands of years go by. What is most likely still there?", [
      card("the lizard's teeth", true, "Yes. They are hard, so they do not rot away so easily."),
      card("the lizard's tongue", false, "It is soft. It is soon eaten, or it rots."),
    ]),
    tell("Now you. The animal or plant comes back. Would this fit onto it again?"),
  ],
  "A swing is held up high, and then let go. What happens to its energy?": [
    tryOut(
      "Another way: a slide ride takes four energy blocks. Thabo sits still at the top. How many does he have?",
      [
        card(
          "none, he is not moving",
          false,
          "How can he go fast later? He must have them already.",
        ),
        card("all four", true, "Yes. They are all stored in him up there: potential energy."),
      ],
    ),
    see(
      ["top: 4 potential, 0 kinetic", "halfway: 2 potential, 2 kinetic"],
      "Now he slides. What happens to the blocks?",
      [
        card(
          "They change, one by one.",
          true,
          "Yes. Stored ones become kinetic ones while he speeds up.",
        ),
        card("He gets new ones.", false, "Count them halfway. There are still four."),
      ],
    ),
    tell("On a real slide a few blocks also become heat and sound. They do not vanish."),
    tell("Now you. Stop the film at that moment. Is it speeding along, or are the blocks stored?"),
  ],
  "Can we use up all the wind? And all the coal?": [
    tryOut(
      "Another way: you drink from a stream and from a bottle. Which is just as full tomorrow?",
      [
        card("the stream", true, "Yes. New water comes down, whether you drank or not."),
        card("the bottle", false, "Nobody fills it. What you drank is gone from it."),
      ],
    ),
    tryOut("Now think of a bottle as big as a house. Is it a stream now?", [
      card(
        "Yes, it will never be empty.",
        false,
        "Nothing comes in. Every sip still makes it emptier.",
      ),
      card("No, it only lasts longer.", true, "Yes. 'A lot' is not the same as 'it keeps coming'."),
    ]),
    tell(
      "Nature does drip a little into the big bottle. But a drop takes longer than people have existed.",
      "a stream: [renewable]",
      "a bottle: [non-renewable]",
    ),
    tell("Now you. Is it a stream, or a big bottle?"),
  ],
  "A bicycle lamp shines only while you pedal. Why does it go out when you stop?": [
    tryOut(
      "Another way: a bakery has good ovens, but the flour is finished. How much bread can it bake?",
      [
        card(
          "as much as always",
          false,
          "What would the bread be made from? An oven is not enough.",
        ),
        card("none", true, "Yes. A baker changes flour into bread. He cannot bake with nothing."),
      ],
    ),
    tryOut("The baker next door has no wheat flour. She has mealie meal. Can she bake bread?", [
      card(
        "Yes, mealie bread.",
        true,
        "Yes. She needs something to bake with, but not always the same.",
      ),
      card(
        "No, only wheat will do.",
        false,
        "Have you ever eaten mealie bread? That is bread too.",
      ),
    ]),
    tell(
      "You cannot hold energy like flour. But it must also come from somewhere.",
      "the bakery → the power station",
      "the bread → the electricity",
    ),
    tell("Now you. What is the flour here? Could it work with another kind of 'flour'?"),
  ],
  "You look out of a spacecraft at our planet. What do you see?": [
    tryOut(
      "Another way: stand on the beach. A ship sails far away. Which part of it disappears first?",
      [
        card(
          "the bottom of the ship",
          true,
          "Yes. The sea curves, and the curve hides the bottom first.",
        ),
        card(
          "all of it at once",
          false,
          "Watch the top. You still see it when the rest is hidden.",
        ),
      ],
    ),
    tryOut("Cut the outside of a globe into ten equal pieces. How many will be blue?", [
      card("about three", false, "That is how many are brown and green. Count the others."),
      card("about seven", true, "Yes. You could sail over those and never see a field."),
    ]),
    tell(
      "Now make two trips.",
      "Down: under soil and sea you hit something hard.",
      "Up: soon you can no longer breathe.",
    ),
    tell("Now you. Which one helps: the ship, the ten pieces, the trip down or the trip up?"),
  ],
  "True or false? All birds can fly.": [
    tryOut("Another way: say when the sentence would be false. What is enough for that?", [
      card("No bird can fly.", false, "That is too much. You do not need all of them."),
      card(
        "One kind of bird cannot fly.",
        true,
        "Yes. Just one kind, and 'all' is not true any more.",
      ),
    ]),
    tryOut("So go and look for that one. Which one is it?", [
      card("a penguin", true, "Yes. It is a bird, but its wings are for swimming."),
      card(
        "a dove that sits",
        false,
        "It can fly, but it is resting. Look for one that never can.",
      ),
    ]),
    tell(
      "Now you. First say what would make it false. Then look for that. None? Then it can be true.",
    ),
  ],
  "True or false? All insects have six legs.": [
    tell(
      "Another way: some things are only usual. Others belong to what a thing is.",
      "usual: dogs have tails",
      "what it is: a triangle has three sides",
    ),
    tryOut("Why will you never find a kind of insect with eight legs?", [
      card(
        "Nobody has looked well.",
        false,
        "People have looked at very many. There is a better reason.",
      ),
      card(
        "Six legs is part of the name.",
        true,
        "Yes. With eight legs we would not call it an insect.",
      ),
    ]),
    tell(
      "Now you. Does it have to be so, or is it only usual? Not sure? Look for one that differs.",
    ),
  ],
  "A shop opens at 08:00 and shuts at 17:00. How can a day be like a shop?": [
    tell(
      "Another way: a lamp is the Sun and a ball is the Earth. Stick a dot on the ball.",
      "the dot: between the middle and the top",
    ),
    tryOut(
      "Turn the ball once, with the top leaning towards the lamp. Where is the dot most of the time?",
      [
        card("in the light", true, "Yes. The smaller part of its turn is in the dark."),
        card("in the dark", false, "Turn it slowly. When does the lamp shine on the dot?"),
      ],
    ),
    tryOut("Now let the top lean away from the lamp, and turn it once more. What changes?", [
      card("the ball turns faster", false, "You turn it just as before. Look at the dot."),
      card(
        "more of the turn is dark",
        true,
        "Yes. The ball turns just as fast. Only the way it leans is different.",
      ),
    ]),
    tell("Now you. Our half leans too. When does it lean towards the Sun, and when away?"),
  ],
};
