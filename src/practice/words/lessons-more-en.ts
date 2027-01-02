/**
 * DRAFT lessons for Life Skills, Grades 4 to 6, and Drama, Grade 7, English, 2 January 2027: one way of
 * thinking each, for several questions (the lists are in kinds-sub.ts). Knowledge and reasoning only.
 * The examples are our own. A teacher must check each one.
 */
import { card, tell, tryOut, type WordLesson } from "./lesson";

export const MORE_LESSONS_EN: WordLesson[] = [
  {
    kind: "sub-food-jobs",
    band: "4-7",
    prompt:
      "You build a car with an engine, but without wheels and without brakes. Can you drive it?",
    steps: [
      tell(
        "A body needs more than one thing too. Food gives three kinds of help.",
        "for running and thinking → energy",
        "for growing and mending → building",
        "against illness → protection",
      ),
      tryOut("Themba cut his knee. New skin must grow. Which help does he need from his food?", [
        card("building", true, "Yes. His body makes new skin from it."),
        card("energy", false, "That is for running. What must be made on his knee?"),
      ]),
      tryOut(
        "An astronaut packs only honey for three months. He is never hungry. What is the trouble?",
        [
          card("he gets no energy", false, "Honey is full of energy. What is there little of?"),
          card("some jobs are not done", true, "Yes. One food cannot do every job."),
        ],
      ),
      tell("Now your question. Which job does each food do? Is there a job that no food does?"),
    ],
    another: [
      tell("Another way: the foods on your plate are a soccer team."),
      tryOut("The team has eleven goalkeepers. What goes wrong?", [
        card("nobody scores goals", true, "Yes. They do one job well, and the rest is not done."),
        card("nothing, they are all good", false, "Who runs forward with the ball?"),
      ]),
      tryOut("Three players in your food team all bring energy. Who is still missing?", [
        card("the ones that build and protect", true, "Yes. All three do mostly one job."),
        card(
          "the ones for running",
          false,
          "All three do that job already. What else must be done?",
        ),
      ]),
      tell("Now look at the food in your question as a team. Who does which job?"),
    ],
  },
  {
    kind: "sub-tooth-time",
    band: "4-7",
    prompt: "You had a sip of juice. You swallow, and it is gone. Is it over for your teeth?",
    steps: [
      tell(
        "Tiny germs live in your mouth.",
        "they use sugar and make acid",
        "the acid makes teeth weak",
        "without sugar they make far less acid",
      ),
      tryOut(
        "You eat five raisins at once, or one every hour. When is there acid in your mouth most often?",
        [
          card(
            "with one every hour",
            true,
            "Yes. Each time the germs begin again, and your teeth get no rest.",
          ),
          card("with five at once", false, "That is one time. How often does the other one come?"),
        ],
      ),
      tryOut("What would you do for your teeth after the juice?", [
        card("take one more sip", false, "Then the germs get more sugar. What takes it away?"),
        card("rinse with water", true, "Yes. Less sugar stays behind."),
      ]),
      tell("Now your question. Is there sugar, and how much of the day is it there?"),
    ],
    another: [
      tell("Another way: draw a clock. Colour in the time that sugar lies on your teeth."),
      tryOut("You chew a piece of cucumber. How much do you colour?", [
        card("hardly anything", true, "Yes. There is very little sugar in it."),
        card("half the clock", false, "Taste it in your mind. How sweet is it?"),
      ]),
      tell("Now colour the clock for your question. Which one has the most colour?"),
    ],
  },
  {
    kind: "sub-germ-clock",
    band: "4-7",
    prompt: "Somebody forgot an egg sandwich in a hot car. What happens inside it?",
    steps: [
      tell(
        "Germs are too small to see. What does their place do to them?",
        "warm and wet → they multiply fast",
        "cold → they multiply slowly",
        "dry → they can hardly grow",
      ),
      tryOut("One germ becomes two, then four, then eight. What does one more warm hour do?", [
        card("nothing much", false, "Go on counting: eight, sixteen, thirty-two ..."),
        card("it makes very many more", true, "Yes. So time counts, and not only the place."),
      ]),
      tryOut("Now the sandwich lies in an icy place. Are the germs dead?", [
        card("no, cold does not kill them", true, "Yes. Cold gives you time, but not for ever."),
        card("yes, cold kills them all", false, "Put it in a warm place again. What happens then?"),
      ]),
      tell("Now your question. How warm, how wet and how long? Can germs get to it?"),
    ],
    another: [
      tell("Another way: every food has a clock. It runs fast when the food is warm and wet."),
      tryOut("Milk stands next to a hot oven. What does its clock do?", [
        card("it runs fast", true, "Yes. It is warm and wet, so there is little time."),
        card("it stands still", false, "Hold your hand there in your mind. Is it cold?"),
      ]),
      tryOut("Dry noodles lie in a closed box. What does their clock do?", [
        card("it runs fast", false, "Touch the noodles. Are they wet?"),
        card("it hardly moves", true, "Yes. Without water, germs can hardly grow."),
      ]),
      tell(
        "Now look at the clocks in your question. What makes one run fast, and what slows it down?",
      ),
    ],
  },
  {
    kind: "sub-shake-sound",
    band: "4-7",
    prompt: "Hold a ruler over the edge of a table and flick it. Why does it hum?",
    steps: [
      tell(
        "A sound comes from something that shakes.",
        "it shakes fast → a high, thin sound",
        "it shakes slowly → a low, deep sound",
      ),
      tryOut(
        "You let more of the ruler stick out. Now you see it swing slowly. What do you hear?",
        [
          card("a deep hum", true, "Yes. More of it must move, so it shakes slowly."),
          card("a thin squeak", false, "Look at the ruler. Is it quick or slow now?"),
        ],
      ),
      tryOut("A mosquito beats its wings faster than a bee. Which one sounds thinner?", [
        card("the bee", false, "Bees hum deep. Whose wings are quicker?"),
        card("the mosquito", true, "Yes. Quick wings, a thin sound."),
      ]),
      tell("Now your question. Which one shakes quickly, and which one slowly?"),
    ],
    another: [
      tell(
        "Another way: draw the sound as hills on paper.",
        "hills close together → quick",
        "wide hills → slow",
      ),
      tryOut("You draw wide, lazy hills. What would you hum?", [
        card("something deep, like a cow", true, "Yes. The cow's sound shakes slowly."),
        card(
          "something thin, like a whistle",
          false,
          "A whistle shakes very fast. How close are its hills?",
        ),
      ]),
      tell("Now draw hills for your question. Which ones lie closer together?"),
    ],
  },
  {
    kind: "sub-who-sounds",
    band: "4-7",
    prompt: "A unicycle has one wheel. What could 'uni' mean when many people speak?",
    steps: [
      tell(
        "Long words are built from parts that help you.",
        "uni → one",
        "solo → alone",
        "cumul → heaping up",
        "anti → opposite each other",
      ),
      tryOut("Fifty people sound as if they had one mouth. Which part fits?", [
        card("uni", true, "Yes. Many people, but one sound."),
        card("solo", false, "How many people are busy? Is anybody alone?"),
      ]),
      tryOut("One drum plays. A second one joins it, and then a third. Which part fits?", [
        card(
          "anti",
          false,
          "Do they stand opposite each other and wait? Or do they come on top of each other?",
        ),
        card("cumul", true, "Yes. The sounds heap up, one on top of another."),
      ]),
      tell("Now your question. Who makes a sound, and when? Which part of a word tells you that?"),
    ],
    another: [
      tell(
        "Another way: give each group its own row on paper. Colour it when that group makes a sound.",
      ),
      tryOut("You colour row 1, then row 2, then row 1, then row 2. What are the groups doing?", [
        card("they wait for each other", true, "Yes. When one sounds, the other is quiet."),
        card(
          "they all sound at once",
          false,
          "Look at row 2 while row 1 has colour. Is there any?",
        ),
      ]),
      tell("Now draw the rows for your question. When is there colour in more than one row?"),
    ],
  },
  {
    kind: "sub-from-middle",
    band: "4-7",
    prompt: "Look at a bicycle wheel from the side. Where do the spokes begin?",
    steps: [
      tell("Some patterns begin in one point and go out to all sides, like those spokes."),
      tryOut("You drop a stone in a quiet dam. How do the rings move?", [
        card("out from one point", true, "Yes. They go the same way to all sides."),
        card(
          "from left to right",
          false,
          "Stand above it in your mind. Where did the stone go in?",
        ),
      ]),
      tryOut("You see a row of bricks in a wall. Is there one point where it all begins?", [
        card(
          "yes, in the middle",
          false,
          "Go with your finger along the row. Do the bricks turn round a point?",
        ),
        card("no, it runs along", true, "Yes. It goes on in one direction."),
      ]),
      tell("Now your question. Is there a middle, and does everything go out from it?"),
    ],
    another: [
      tell("Another way: fold a round piece of paper like a slice of pizza."),
      tryOut("You cut one small piece from the edge and open the paper. What do you see?", [
        card("the same hole all the way round", true, "Yes. Every slice looks like the next one."),
        card("one hole on one side", false, "How many layers did you cut through?"),
      ]),
      tell("Now fold your question in your mind. Are all the slices alike?"),
    ],
  },
  {
    kind: "sub-animal-needs",
    band: "4-7",
    prompt: "Cows stand in a truck in a long line of cars. It is very hot. What can they not do?",
    steps: [
      tell(
        "A free animal goes and looks for what it needs. One that is shut in cannot.",
        "Is it thirsty, hungry or hot?",
        "Is it tired or ill? Is it in pain?",
        "Who must see to that?",
      ),
      tryOut("The water bowl in a parrot's cage has fallen over. What can the parrot do?", [
        card("fly to the river", false, "Look at the door of the cage. Can it get out?"),
        card("only wait for somebody", true, "Yes. So somebody must look every day."),
      ]),
      tryOut("A horse limps, and it must still run a race. What did people forget?", [
        card("that its leg is sore", true, "Yes. It cannot tell us, so we must look."),
        card("that it wants to win", false, "Look at how it walks. What does its leg say?"),
      ]),
      tell("Now your question. What does the animal need there, and does it get that?"),
    ],
    another: [
      tell(
        "Another way: look like a vet, from top to bottom.",
        "its eyes and its coat",
        "its legs and how it walks",
        "the place where it stands",
      ),
      tryOut(
        "A sheep has dirty wool over its eyes and walks into a gate. What tells you that it needs help?",
        [
          card("that it is a sheep", false, "Many sheep are well. What do you see on this one?"),
          card(
            "the wool over its eyes",
            true,
            "Yes. It cannot see, and it cannot cut its own wool.",
          ),
        ],
      ),
      tell("Now look like a vet at the animal in your question. What do you see?"),
    ],
  },
  {
    kind: "sub-right-duty",
    band: "4-7",
    prompt: "You may borrow any book from the library. What must you do for the next child?",
    steps: [
      tell(
        "A right and a duty (responsibility) belong together. But you never lose the right.",
        "my right → what I must get",
        "my duty → what I do so that it works, for me and for others",
      ),
      tryOut("Children have the right to play. Somebody breaks the swing. Who loses something?", [
        card("every child who wants to swing", true, "Yes. So looking after the swing is a duty."),
        card("nobody", false, "Who comes to the park tomorrow? What do they find?"),
      ]),
      tryOut("You have the right to say what you think. Which duty belongs to it?", [
        card("to speak the loudest", false, "Then nobody hears the others. What is their right?"),
        card("to let others finish speaking", true, "Yes. They have the same right as you."),
      ]),
      tell(
        "Now your question. What does the child get there? Or what does the child do so that it works?",
      ),
    ],
    another: [
      tell("Another way: hold out your two hands. One gets, and the other helps."),
      tryOut("In one hand lies the right to rest. What belongs in the other one?", [
        card(
          "being quiet when others sleep",
          true,
          "Yes. You get rest, and you help others to rest too.",
        ),
        card("playing loud music at night", false, "How do the neighbours rest then?"),
      ]),
      tell("Now your question. What lies in the hand that gets, and what in the hand that helps?"),
    ],
  },
  {
    kind: "sub-who-knows",
    band: "4-7",
    prompt: "Two people tell you that it will hail on Friday. Which one do you believe?",
    steps: [
      tell(
        "Ask three things before you believe something.",
        "Who says this?",
        "How can this person know it?",
        "Does this person want to sell me something?",
      ),
      tryOut("One works at the weather office. The other one tossed a coin. Who can know?", [
        card(
          "the one at the weather office",
          true,
          "Yes. That one measures, and can show you how.",
        ),
        card(
          "the one with the coin",
          false,
          "What does a coin know about clouds? What did the other one do?",
        ),
      ]),
      tryOut(
        "'Our umbrellas keep you healthy!' says the umbrella shop. What do you think of first?",
        [
          card(
            "it is printed, so it is true",
            false,
            "Anybody can print something. What does the shop want?",
          ),
          card(
            "the shop wants to sell umbrellas",
            true,
            "Yes. So ask somebody who does not sell umbrellas.",
          ),
        ],
      ),
      tell("Now your question. Who says it, and how can that person know?"),
    ],
    another: [
      tell("Another way: be a detective. Write a name next to every clue."),
      tryOut("A paper without a name says: 'No school tomorrow.' What does a detective do?", [
        card("stays at home", false, "And if somebody made a joke? Who can tell you?"),
        card("phones the school", true, "Yes. You go to somebody who really knows."),
      ]),
      tell("Now be a detective in your question. Where can you go and check it?"),
    ],
  },
  {
    kind: "sub-finger-text",
    band: "4-7",
    prompt: "'Jabu stepped into a puddle. He walked home with one wet shoe.' Why was the shoe wet?",
    steps: [
      tell(
        "Read the question first. Then look for the answer in the text, and not only in your head.",
      ),
      tryOut("Which words in the text tell you why?", [
        card("'stepped into a puddle'", true, "Yes. Put your finger there: that is your proof."),
        card("'walked home'", false, "That came later. What made the shoe wet?"),
      ]),
      tryOut("'Jabu's mother was angry.' Does the text say so?", [
        card("yes", false, "Put your finger on the words. Are they there?"),
        card("no", true, "Right. You may think it, but the text does not say so."),
      ]),
      tell("Now your question. Put your finger on the words that give the answer."),
    ],
    another: [
      tell("Another way: draw the text as a small comic, one drawing for each sentence."),
      tryOut("You draw Jabu on his way home. What must be in your drawing?", [
        card(
          "one dry shoe and one wet one",
          true,
          "Yes. Only one shoe was wet, so the other one was dry.",
        ),
        card("a red bicycle", false, "Who told you about a bicycle? Look at the text."),
      ]),
      tell("Now draw the text of your question. Which answer can you see in your drawings?"),
    ],
  },
  {
    kind: "sub-skill-seen",
    band: "4-7",
    prompt:
      "Pieter sorts his nails into jars, from small to big. What does that tell you about his work?",
    steps: [
      tell(
        "Look at what somebody does.",
        "What exactly does this person do?",
        "What must you be good at to do that?",
      ),
      tryOut("What must Pieter be good at to sort like that?", [
        card("keeping order", true, "Yes. You can see it in what he does."),
        card("running fast", false, "Does he run anywhere? Look at the jars."),
      ]),
      tryOut("Rina explains the way to visitors until they nod. What is she good at?", [
        card("making things clear", true, "Yes. They nod because they understand her."),
        card("lifting heavy things", false, "What does she use: her arms, or her words?"),
      ]),
      tell("Now your question. What does each person do? What must you be good at for that?"),
    ],
    another: [
      tell("Another way: take away what the person does, and see what goes wrong."),
      tryOut("At a stall, nobody locks the door at night any more. What goes wrong?", [
        card("the stall gets too tidy", false, "Think of the things inside. Who can get at them?"),
        card("things go missing", true, "Yes. So looking after things was an important skill."),
      ]),
      tell("Now take it away in your question. What goes wrong? So what was it good for?"),
    ],
  },
  {
    kind: "sub-show-helpers",
    band: "4-7",
    prompt: "In the play it must start to snow. Who thinks it out, and who makes it snow tonight?",
    steps: [
      tell(
        "Many people help with a show. Ask two things.",
        "Is it planned before, or done tonight?",
        "What does this person work with?",
      ),
      tryOut("A woman drew the snow weeks ago. What was her work?", [
        card("to think it out", true, "Yes. Others can now make what she drew."),
        card("to make it snow tonight", false, "She drew it weeks ago. Who is busy tonight?"),
      ]),
      tryOut("A man drops paper snow from above tonight. What must he know very well?", [
        card("the right moment", true, "Yes. Snow that falls too soon spoils the story."),
        card("the price of a ticket", false, "Does the snow need that? When must it fall?"),
      ]),
      tell("Now your question. Is it planning or doing? What does this person work with?"),
    ],
    another: [
      tell("Another way: one helper is ill tonight. See what goes wrong."),
      tryOut("The man at the curtain rope stays at home. What does the audience see?", [
        card("a curtain that stays shut", true, "Yes. So you know what his work was."),
        card("actors without words", false, "Do the actors learn words from the rope?"),
      ]),
      tell("Now keep somebody at home in your question. What goes wrong then?"),
    ],
  },
  {
    kind: "sub-last-row",
    band: "4-7",
    prompt: "An actor kneels behind a high table. What does a man in the last row see?",
    steps: [
      tell(
        "Go and sit in the last row in your mind.",
        "What do I see from here?",
        "What do I hear?",
        "Where do my eyes go?",
      ),
      tryOut("What does the man see of the actor?", [
        card("only the table", true, "Yes. So the actor must come out from behind it."),
        card(
          "the actor's whole face",
          false,
          "The table is high. Draw a line from his eye to the actor.",
        ),
      ]),
      tryOut(
        "Everybody on the stage stands still. One girl slowly lifts a lamp. Where do your eyes go?",
        [
          card("to the curtain", false, "What moves? What is different from the rest?"),
          card("to the lamp", true, "Yes. What is different from the rest draws your eye."),
        ],
      ),
      tell("Now your question. Sit in the last row. What do you see, and what do you miss?"),
    ],
    another: [
      tell("Another way: make a camera with your fingers and walk round the stage."),
      tryOut("From a high seat your camera gets only hats. What must the actors change?", [
        card("where they look", true, "Yes. Then the camera up there gets faces too."),
        card(
          "the name of the play",
          false,
          "Would that show you a face? What is wrong in your film?",
        ),
      ]),
      tell("Now film your question. From which seat is the picture not clear yet?"),
    ],
  },
  {
    kind: "sub-stage-clue",
    band: "4-7",
    prompt: "The curtain opens. There is sand on the stage, and a camel groans. Where are you?",
    steps: [
      tell("The audience knows only what it sees and hears. So the actors must leave clues."),
      tryOut("The sand stays, but now you hear waves and sea birds. What has changed?", [
        card("the place", true, "Yes. One sound, and we are at the sea."),
        card("the actors' names", false, "You hear waves. Where do you hear those?"),
      ]),
      tryOut("On the table stands a telephone with a dial and a cord. What does that clue say?", [
        card(
          "it is raining",
          false,
          "Would a phone tell you that? When did most people have such a phone?",
        ),
        card("it is long ago", true, "Yes. One old thing takes us back in time."),
      ]),
      tell("Now your question. Which clues do you see or hear? What do they tell you?"),
    ],
    another: [
      tell("Another way: take one clue away and ask the audience again."),
      tryOut("No camel and no sound: there is only sand. What does the audience know now?", [
        card("less than before", true, "Yes. It can be a beach, a desert or a building site."),
        card("just as much", false, "Where can you find sand? Count the places."),
      ]),
      tell("Now take the clues of your question away, one by one. Which one do you miss?"),
    ],
  },
];
