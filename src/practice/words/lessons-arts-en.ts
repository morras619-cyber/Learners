/**
 * DRAFT lessons for the Creative Arts, Grade 7, English, 2 January 2027: one way of thinking each,
 * for many questions (the lists are in kinds-sub.ts). The examples are our own. A teacher must check
 * each one.
 */
import { card, tell, tryOut, type WordLesson } from "./lesson";

export const ARTS_LESSONS_EN: WordLesson[] = [
  {
    kind: "sub-dance-change",
    band: "4-7",
    prompt: "Lift one arm. Now lift it again, but differently. What did you change?",
    steps: [
      tell(
        "One movement can change in three ways.",
        "space → where it goes, how high, how big",
        "time → how fast, how long, when",
        "force (energy) → how hard your muscles work",
      ),
      tryOut("You lift your arm to the same height, but now it takes ten counts. What changed?", [
        card("the time", true, "Yes. Same road, same height, but it lasts longer."),
        card("the space", false, "Your arm went to the same place. What did you count?"),
      ]),
      tryOut("Now lift it as softly as smoke. What changed most?", [
        card("the space", false, "The arm goes where it went before. What do your muscles feel?"),
        card("the force", true, "Yes. Your muscles work only a little now."),
      ]),
      tell("Now your question. Where, how long or how hard: what changes, and what stays?"),
    ],
    another: [
      tell(
        "Another way: film a dance and watch it three times.",
        "first: draw the road on paper",
        "then: use a stopwatch",
        "last: feel in your own muscles how hard it is",
      ),
      tryOut("A dancer runs a huge circle, and then a tiny one. What shows that?", [
        card(
          "the drawing of the road",
          true,
          "Yes. On paper you see one big ring and one small one.",
        ),
        card(
          "the feeling in your muscles",
          false,
          "That shows how hard it is. What shows the size?",
        ),
      ]),
      tell("Now watch your question like that. Which of the three shows the difference?"),
    ],
  },
  {
    kind: "sub-dance-place",
    band: "4-7",
    prompt: "You dance inside a hoop on the floor. Do you come out of it?",
    steps: [
      tell(
        "Your body can move while you stay. It can also take you away.",
        "locomotor → the movement takes you away",
        "non-locomotor → you move, but you stay there",
      ),
      tryOut("You creep to the door like a cat. What happens to you and the hoop?", [
        card("I leave the hoop", true, "Yes. So creeping takes you away."),
        card("I stay in the hoop", false, "Where is the door? Where are you at the end?"),
      ]),
      tryOut("You nod your head many times. And now?", [
        card("I leave the hoop", false, "Look at your feet. Did they go anywhere?"),
        card("I stay in the hoop", true, "Yes. You move, but you go nowhere."),
      ]),
      tell("Now your question. Stand in the hoop and do it. Where are you at the end?"),
    ],
    another: [
      tell("Another way: you have wet paint under your shoes. Look at the floor afterwards."),
      tryOut("You see one pair of prints, and nothing else. What did the dancer do?", [
        card("moved on one spot", true, "Yes. The arms or the head may have been very busy."),
        card("moved through the room", false, "Then there would be a whole row of prints."),
      ]),
      tell("Now paint the shoes in your question. One pair of prints, or a trail?"),
    ],
  },
  {
    kind: "sub-move-shows",
    band: "4-7",
    prompt: "Nobody speaks on the stage. A woman keeps looking at the door. What does it show?",
    steps: [
      tell(
        "A body talks too. Ask when your own body would do that.",
        "I rub my hands → I am cold, or I cannot wait",
        "I hide my face → I am shy, or afraid",
      ),
      tryOut("The woman walks up and down and keeps looking at the door. What can it show?", [
        card("she is waiting for someone", true, "Yes. You do that too when somebody is late."),
        card("she is fast asleep", false, "Would she walk then? When do you look at a door?"),
      ]),
      tryOut("One movement can mean more than one thing. What helps you to choose?", [
        card(
          "the colour of the curtain",
          false,
          "That helps little. What else do you know of her?",
        ),
        card("the rest of the story", true, "Yes. See what came before, and who is with her."),
      ]),
      tell("Now your question. When would your own body do that? What fits the story?"),
    ],
    another: [
      tell("Another way: turn the movement round and see what goes missing."),
      tryOut("A man takes tiny, quick steps. Turn it round: long, slow steps. What is different?", [
        card(
          "he has plenty of time now",
          true,
          "Yes. So the tiny, quick steps said: I am in a hurry.",
        ),
        card("there is no difference", false, "Walk both ways yourself. Do they feel the same?"),
      ]),
      tell(
        "Now turn your question round. What does the opposite show? And so, what does this show?",
      ),
    ],
  },
  {
    kind: "sub-meter-name",
    band: "4-7",
    prompt: "A duet, a tricycle and a quad bike: what do their names count?",
    steps: [
      tell(
        "Some names have a number in them.",
        "duet → two singers",
        "tricycle → three wheels",
        "quad bike → four wheels",
      ),
      tryOut("You clap STRONG-soft-soft, STRONG-soft-soft. How many claps are in one round?", [
        card("three", true, "Yes. Then the strong one comes again."),
        card(
          "two",
          false,
          "Count from one strong clap to just before the next. Count the soft ones too.",
        ),
      ]),
      tell("Now your question. Count one round. Which name has that number in it?"),
    ],
    another: [
      tell("Another way: let your feet count. Stamp on the strong beat, and tap on the others."),
      tryOut("Your feet go stamp-tap-tap-tap, stamp-tap-tap-tap. How long is one round?", [
        card("three taps", false, "The stamp counts too. Start with it."),
        card("four beats", true, "Yes. One stamp and three taps."),
      ]),
      tell("Now stamp and tap your question. How many beats are in one round?"),
    ],
  },
  {
    kind: "sub-draw-sound",
    band: "4-7",
    prompt: "You want to draw the sound of a passing truck. What does your line look like?",
    steps: [
      tell("A drawing can show a sound. The mark does what the sound does."),
      tryOut("A truck comes from far away, drives past and is gone. Which line fits?", [
        card(
          "thin, then thick, then thin",
          true,
          "Yes. The line grows and shrinks with the sound.",
        ),
        card("equally thick all the way", false, "Listen in your mind. Is it always equally loud?"),
      ]),
      tryOut("Somebody knocks on the door three times. What do you draw?", [
        card(
          "one line without an end",
          false,
          "Does the knocking go on and on? Knock on the table.",
        ),
        card(
          "three separate marks",
          true,
          "Yes. Between the knocks it is quiet, so there is a gap.",
        ),
      ]),
      tell("Now your question. Hum or tap what you see. What does the sound do?"),
    ],
    another: [
      tell("Another way: the paper is a road, and your finger is a car."),
      tryOut("Your finger drives over an empty bit of paper. What do we hear?", [
        card("nothing, for a moment", true, "Yes. No mark, no sound. But your finger drives on."),
        card("the loudest sound", false, "Is there a mark? What would you play there?"),
      ]),
      tell("Now drive over the drawing in your question. What changes under your finger?"),
    ],
  },
  {
    kind: "sub-see-or-think",
    band: "4-7",
    prompt: "A photo shows one shoe on a beach. What do you see, and what do you think?",
    steps: [
      tell(
        "There are different things to say about a picture.",
        "describe → what you can point at",
        "interpret → what it may mean, with a reason",
        "judge → how good you find it",
      ),
      tryOut("'The sand is wet and dark.' What is that?", [
        card("I can point at it", true, "Yes. Everybody who looks can see it."),
        card(
          "I think it may mean something",
          false,
          "Put your finger on the photo. Can you touch it?",
        ),
      ]),
      tryOut("'Maybe a child ran away from a wave.' And this?", [
        card(
          "I can point at it",
          false,
          "Is there a child in the photo? Where does the idea come from?",
        ),
        card("I think it may mean that", true, "Yes. The photo made you think of a story."),
      ]),
      tell("Now your question. Can you point at it, or is it a thought about it?"),
    ],
    another: [
      tell("Another way: you phone a friend who cannot see the picture."),
      tryOut("Your friend wants to draw it. What do you say first?", [
        card(
          "It feels lonely.",
          false,
          "What must your friend draw now? Say something that can be drawn.",
        ),
        card("One shoe lies at the bottom left.", true, "Yes. Now the pencil can start."),
      ]),
      tryOut("The drawing is done. Your friend asks: 'And what is it about?' What do you say?", [
        card(
          "Somebody left in a hurry, I think.",
          true,
          "Yes. That is not in the lines. You worked it out.",
        ),
        card("The shoe has two laces.", false, "That can still be drawn. What is the story?"),
      ]),
      tell("Now phone with your question. Could a friend draw it, or is it about the story?"),
    ],
  },
  {
    kind: "sub-one-colour",
    band: "4-7",
    prompt: "You have one tube of purple, one of white and one of black. What can you paint?",
    steps: [
      tell(
        "The word tells you: mono is one, chroma is colour.",
        "one colour + white → a lighter one",
        "one colour + black → a darker one",
      ),
      tryOut("You have only purple, white and black. What can you paint?", [
        card("lilac clouds", true, "Yes. That is purple with a lot of white."),
        card("a yellow sun", false, "Mix your three tubes in your mind. Does yellow come out?"),
      ]),
      tryOut("A friend puts a red flower in your purple picture. Is it still one colour?", [
        card("no, now there are two", true, "Yes. Red does not come out of the purple tube."),
        card(
          "yes, for it is small",
          false,
          "Small does not count. Which tube does the red come from?",
        ),
      ]),
      tell("Now your question. Could all of it come from one tube, with white and black?"),
    ],
    another: [
      tell("Another way: hold a sheet of see-through red plastic in front of your eyes."),
      tryOut("You look at the street through it. What do you see?", [
        card(
          "every colour as it is",
          false,
          "Look again. What does the plastic do to the blue bus?",
        ),
        card("light red and dark red", true, "Yes. There is still light and dark, but one colour."),
      ]),
      tell("Now look at your question. Could you see it like that through one sheet?"),
    ],
  },
  {
    kind: "sub-staff-letters",
    band: "4-7",
    prompt: "One note is called B. What is the next one up called?",
    steps: [
      tell(
        "Lines and spaces are like the steps of a stair. Each step gets the next letter.",
        "A, B, C, D, E, F, G, and then A again",
      ),
      tryOut("A note on a line is B. Which letter is in the space just above it?", [
        card("C", true, "Yes. One step up, one letter on."),
        card("E", false, "That is three letters on. How many steps up is the space?"),
      ]),
      tell(
        "The sign at the start gives you your first letter.",
        "treble clef → its curl goes round the line of G",
        "bass clef → one dot above and one below the line of F",
      ),
      tell(
        "Now your question. Draw five lines. Start at that letter. Up is forwards, down is backwards.",
      ),
    ],
    another: [
      tell(
        "Another way: hold your hand sideways in front of you.",
        "five fingers → the five lines",
        "the gaps between them → the spaces",
      ),
      tryOut("You go from one finger to the next finger. How many letters do you move on?", [
        card("one", false, "There is a gap between the fingers. It has a letter too."),
        card("two", true, "Yes. One for the gap, and one for the finger."),
      ]),
      tell(
        "Now your question. Find the finger of the clef. Count up or down, and say each letter.",
      ),
    ],
  },
  {
    kind: "sub-music-word",
    band: "4-7",
    prompt: "You sing the same tune twice, but not in the same way. What can change?",
    steps: [
      tell(
        "Each music word asks one question. Two words are about time.",
        "tempo → how fast?",
        "meter → how are the beats grouped?",
      ),
      tell(
        "Three more are about the sounds themselves.",
        "dynamics → how loud?",
        "pitch → how high?",
        "texture → how many sounds together?",
      ),
      tryOut("You turn the radio down because the baby sleeps. Which question is that?", [
        card("how loud?", true, "Yes. The song goes on at the same speed."),
        card("how fast?", false, "Does the song take longer now? Listen in your mind."),
      ]),
      tryOut("A whistle slides from a low sound to a shrill one. Which question is that?", [
        card(
          "how many sounds together?",
          false,
          "There is one whistle all the time. What does it do?",
        ),
        card("how high?", true, "Yes. The sound climbs."),
      ]),
      tell("Now your question. What changes or is described? Which of the five does it answer?"),
    ],
    another: [
      tell("Another way: be the band yourself. What must your body do to make the change?"),
      tryOut("You drum with only your fingertips, not your whole hand. What do people hear?", [
        card("another speed", false, "You can tap just as fast with your fingertips. Try it."),
        card("less sound", true, "Yes. So this is about loud and soft."),
      ]),
      tryOut("Three friends stop singing, and you go on alone. What is different?", [
        card("there are fewer layers", true, "Yes. One voice is left where there were four."),
        card("the song must go faster", false, "You can keep the same speed. What is gone?"),
      ]),
      tell("Now be the band in your question. What does your body do, and what do people hear?"),
    ],
  },
  {
    kind: "sub-two-rhythms",
    band: "4-7",
    prompt:
      "In a car, the wipers go swish, swish. The indicator goes tick-tick-tick. Do they match?",
    steps: [
      tell("Each one has its own pattern, and you hear both. In music, that is a polyrhythm."),
      tryOut("Now the indicator is off. You hear only the wipers. Is it still a polyrhythm?", [
        card("no", true, "Right. One pattern is left. Poly means many."),
        card("yes", false, "How many patterns do you hear now?"),
      ]),
      tryOut("Ten cars wipe exactly in step. Do you hear a polyrhythm?", [
        card("yes, for there are ten cars", false, "Count patterns, not cars. Do they differ?"),
        card("no, for there is one pattern", true, "Yes. Many players, but one pattern."),
      ]),
      tell("Now your question. Count the patterns. Do they differ, and do they sound together?"),
    ],
    another: [
      tell(
        "Another way: count to six, over and over. Write a row of numbers for each pattern.",
        "row 1 → tap on 1 and 4",
        "row 2 → tap on 1, 3 and 5",
      ),
      tryOut("Row 1 taps on 1 and 4. Row 2 taps on 1, 3 and 5. When do both tap?", [
        card("on every number", false, "Check number 3. Does row 1 tap there?"),
        card("on 1", true, "Yes. They meet and part again. The same even count runs under both."),
      ]),
      tell("Now draw rows for your question. How many rows do you need, and do they differ?"),
    ],
  },
  {
    kind: "sub-shape-sort",
    band: "4-7",
    prompt: "A dinner plate and a splash of milk: which one can you draw with a tool?",
    steps: [
      tell(
        "There are two families of shapes.",
        "geometric → a ruler or a compass can draw it",
        "organic → your hand must follow it freely",
      ),
      tryOut("You draw the edge of a puddle. Which family?", [
        card("organic", true, "Yes. No ruler can follow that edge."),
        card("geometric", false, "Try it with a ruler. Does it fit along the edge?"),
      ]),
      tryOut("You draw a closed door. Which family?", [
        card("organic", false, "Look at the edges. Are they straight?"),
        card("geometric", true, "Yes. Four lines with a ruler, and it is done."),
      ]),
      tell("Now your question. Would a ruler or a compass help, or would it be in the way?"),
    ],
    another: [
      tell("Another way: who made the shape? Did it grow or flow, or did somebody measure it?"),
      tryOut("Two potatoes lie next to two bricks. Which two could you swap without seeing it?", [
        card("the bricks", true, "Yes. They were measured. Each potato grew in its own way."),
        card("the potatoes", false, "Look at their bumps. Are any two the same?"),
      ]),
      tell("Now your question. Did it grow, or was it measured?"),
    ],
  },
  {
    kind: "sub-body-or-voice",
    band: "4-7",
    prompt: "A friend listens to your play on the radio. What is lost?",
    steps: [
      tell(
        "An actor works with two things.",
        "the body → people see it (physical)",
        "the voice → people hear it (vocal)",
      ),
      tryOut("You play a soldier and you salute. Does your friend at the radio know?", [
        card("no, it must be seen", true, "Yes. A salute is work for the body."),
        card("yes, it can be heard", false, "Close your eyes. What does a salute sound like?"),
      ]),
      tryOut("You play a robot and you speak without any feeling. And now?", [
        card("it must be seen", false, "Close your eyes and speak like a robot. Is it gone?"),
        card("it can be heard", true, "Yes. The radio sends it along."),
      ]),
      tell("Now your question. Do you make it with your mouth, or with the rest of your body?"),
    ],
    another: [
      tell("Another way: stand in front of the mirror with your hands in your pockets."),
      tryOut("You want to sound like a bee. Can you do it with your hands in your pockets?", [
        card("no, I need my hands", false, "Try it: zzzz. What made the sound?"),
        card("yes, my mouth does it", true, "Yes. So that is your voice."),
      ]),
      tell(
        "Now do your question in front of the mirror. What moves: your mouth, or something else?",
      ),
    ],
  },
  {
    kind: "sub-story-part",
    band: "4-7",
    prompt: "'One winter, high on a mountain, a goat lost her bell.' What does this tell you?",
    steps: [
      tell(
        "Each part of a story answers one of these questions.",
        "who does it happen to?",
        "where is it? → the setting",
        "when is it? → the setting too",
        "what goes wrong?",
      ),
      tryOut("'High on a mountain.' Which question does that answer?", [
        card("where is it?", true, "Yes. You know the place. 'One winter' would tell you when."),
        card("when is it?", false, "Is a mountain a day or a season? Read it again."),
      ]),
      tryOut("'The goat lost her bell.' Which question does losing the bell answer?", [
        card("who does it happen to?", false, "That is the goat. What is the trouble here?"),
        card("what goes wrong?", true, "Yes. Now the story has a problem."),
      ]),
      tell("Now your question. Which questions do the words answer? Which one is still open?"),
    ],
    another: [
      tell("Another way: you are going to put the story on a stage. What must you get ready?"),
      tryOut("You hang up a cloth with snow and a moon. Which part of the story is that?", [
        card("the lesson", false, "A cloth cannot teach that. What does the snow show?"),
        card("where it is, and when", true, "Yes. You see a winter night."),
      ]),
      tell(
        "Now put your question on the stage. Is it an actor, the cloth, the trouble or the end?",
      ),
    ],
  },
];
