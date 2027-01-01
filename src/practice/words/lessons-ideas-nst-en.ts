/**
 * DRAFT English lessons for the Grade 6 Natural Sciences ideas of ideas.ts, not yet read by a
 * teacher. The example is never the one in the child's question, and the lesson leaves the last
 * step, from the example to the question, to the child.
 */
import { card, inOrder, tell, tryOut, type WordLesson } from "./lesson";
import type { IdeaKind } from "./ideas";

const idea = (kind: IdeaKind, prompt: string, ...steps: WordLesson["steps"]): WordLesson => ({
  kind,
  band: "4-7",
  prompt,
  steps,
});

export const NST_IDEAS_EN: WordLesson[] = [
  idea(
    "idea-plant-food",
    "Some farmers grow lettuce in water, with no soil at all. How can it grow?",
    tell(
      "A plant does not eat. It builds its own food, mostly in its green leaves.",
      "It needs: water, a gas from the air, and light",
      "It builds: a kind of sugar",
    ),
    tryOut("The lettuce has no soil. Where does its food come from?", [
      card(
        "The lettuce builds it.",
        true,
        "It has light, air and water. That is all it needs to build sugar.",
      ),
      card(
        "It eats the water.",
        false,
        "Water is only one of the things it uses. Without light it would build nothing.",
      ),
      card(
        "It lives without food.",
        false,
        "Every living thing needs food. A plant is special: it builds its own.",
      ),
    ]),
    tell(
      "What do roots do, then? They take up water and minerals.",
      "Minerals: help the plant to stay healthy",
      "Food: gives the plant energy",
    ),
    tell("Now you. Does the plant build this, or only take it up?"),
  ),
  idea(
    "idea-gas-swap",
    "Snails and a water plant live in a closed jar in the light. How do they help each other?",
    tell(
      "Two gases go round and round between them. Call them A and B.",
      "Snails breathe: they use A and give out B",
      "Plant makes food: it uses B and gives off A",
    ),
    tryOut("You add many more snails, but no plants. What happens?", [
      card(
        "Gas A gets less and less.",
        true,
        "More animals use it up, but no extra plants give it off.",
      ),
      card(
        "Gas B gets less and less.",
        false,
        "Every snail gives out gas B. More snails make more of it.",
      ),
      card("Nothing changes.", false, "Count again. Who uses gas A? Did that number change?"),
    ]),
    tell(
      "Which gas is which? Two clues help you.",
      "A: every animal must breathe it in to stay alive",
      "B: it also makes the bubbles in fizzy drinks",
    ),
    tell("Now you. Is it breathing or making food? Then: which gas goes in, which comes out?"),
  ),
  idea(
    "idea-food-groups",
    "Are mealies only a carbohydrate food?",
    tell(
      "We often call a food by the group it has most of. That is not all it has.",
      "Mealies: mostly carbohydrates",
      "Also in them: some protein, vitamins and minerals",
    ),
    tryOut("People call mealies a carbohydrate food. What do they mean?", [
      card(
        "That is what they have most of.",
        true,
        "Yes. The other groups are there too, only less.",
      ),
      card(
        "There is nothing else in them.",
        false,
        "Mealies have some protein too. The name tells you only the main group.",
      ),
      card(
        "They are the only food with carbohydrates.",
        false,
        "Potatoes, rice, beans and fruit have carbohydrates too.",
      ),
    ]),
    tell("Now you. What does the food have most of? What else could be in it?"),
  ),
  idea(
    "idea-decomposer",
    "A mango falls and lies under the tree. After some months it is gone. Where did it go?",
    tell(
      "It did not just vanish. Living things too small to see were feeding on it.",
      "Decomposers: they break the mango into tiny parts",
      "Those parts go into the ground.",
    ),
    tryOut("How do these tiny living things get their food?", [
      card(
        "They feed on dead things.",
        true,
        "The dead mango is their meal. What is left makes the ground richer.",
      ),
      card("They live on rainwater.", false, "Water alone is not food. Why are they on the mango?"),
      card(
        "They need no food.",
        false,
        "They are alive, and all living things need food. What lies in front of them?",
      ),
    ]),
    tell(
      "Then it goes round again. Follow it.",
      "dead mango, richer ground, a growing tree, a new mango",
    ),
    tell("Now you. What was once alive here? Who feeds on it, and what goes back?"),
  ),
  idea(
    "idea-particles",
    "Is an empty glass really empty?",
    tell(
      "Push a glass upside down, straight into a bucket of water. The water does not fill it.",
      "Something in the glass is in the way.",
    ),
    tryOut("What keeps the water out?", [
      card(
        "The air in the glass",
        true,
        "You cannot see air, but it takes up space. It is real stuff, like the glass.",
      ),
      card("Nothing. It is just empty.", false, "Then the water would go right to the top."),
      card(
        "The sides of the glass",
        false,
        "The sides are only round the outside. The water could come in from below.",
      ),
    ]),
    tell(
      "All real stuff is built from bits far too small to see. We call them particles.",
      "One drop of water: more than you could ever count",
      "A shadow or a thought: not stuff, so not built from them",
    ),
    tell("Now you. Is it real stuff that takes up space? Being able to see it does not matter."),
  ),
  idea(
    "idea-particle-space",
    "Why does ice keep its shape, but water runs all over the table?",
    tell(
      "Think of the particles as children at school.",
      "Solid: all in rows at their desks, only wriggling",
      "Liquid: a full classroom, everyone squeezing past",
      "Gas: a few children running over a whole sports field",
    ),
    tryOut("Which picture is like a glass of milk?", [
      card(
        "the full classroom",
        true,
        "Still close, but nobody has a fixed place. That is why milk can pour.",
      ),
      card("the rows of desks", false, "Then milk would keep its shape, like ice."),
      card(
        "the sports field",
        false,
        "Then there would be wide gaps, and the milk would float off into the air.",
      ),
    ]),
    tell("Now you. Is it a solid, a liquid or a gas? Then think of that picture of the children."),
  ),
  idea(
    "idea-dissolve",
    "You stir salt into the water for the pap. You cannot see it any more. Is it gone?",
    tryOut("The water weighs 200 g. You stir in 10 g of salt. What does it weigh now?", [
      card(
        "210 g",
        true,
        "Nothing went away. The salt is still in there, in bits too small to see.",
      ),
      card("200 g", false, "Then the salt would be gone. But you can still taste it."),
      card("190 g", false, "Nothing was taken out, so it cannot get lighter."),
    ]),
    tell(
      "The salt grains came apart into particles. The moving water carried them everywhere.",
      "At the top, in the middle, at the bottom: the same",
      "Salt stays salt, and water stays water",
    ),
    tell("Now you. You cannot see it any more. Where is it, and how could you find out?"),
  ),
  idea(
    "idea-get-back",
    "Bath salts are dissolved in water, and flower petals float in it. How do you get each one out?",
    tell(
      "First ask how small the pieces are.",
      "Petals: you can see them, so a cloth can catch them",
      "Dissolved bath salts: far too tiny to be caught",
    ),
    tryOut("The petals are out. How do you get the bath salts back?", [
      card(
        "Let the dish dry out in the sun.",
        true,
        "The water goes off into the air. The bath salts cannot, so they stay in the dish.",
      ),
      card(
        "Use a cloth with finer holes.",
        false,
        "What is dissolved goes through the finest cloth, together with the water.",
      ),
      card(
        "Wait for them to sink.",
        false,
        "They are dissolved, so they are spread through all of the water.",
      ),
    ]),
    tell("Now you. Can you see the pieces, or are they dissolved? Then choose the way."),
  ),
  idea(
    "idea-saturated",
    "What has a full bus to do with a cup of water?",
    tell(
      "A bus has 60 seats, and each child must have a seat. Child number 61 comes.",
      "The bus is full.",
      "Children can still ride in buses.",
    ),
    tryOut("Child number 61 cannot get in. What does that tell you?", [
      card(
        "This bus has no seats left.",
        true,
        "Right. In a second bus there would be a seat. The child is not the trouble.",
      ),
      card(
        "This child can never ride in a bus.",
        false,
        "The first 60 could. This one is just the same as they are.",
      ),
      card(
        "The driver must wait a little longer.",
        false,
        "Waiting gives no extra seats. The number stays the same.",
      ),
    ]),
    tell("Water is like the bus: it has room for only a certain amount of dissolved solid."),
    tell("Now you. A saturated solution is a full bus. What is the bus, and who are the children?"),
  ),
  idea(
    "idea-soluble",
    "You stir crushed chalk into water, and it turns white. Did the chalk dissolve?",
    tell(
      "Do not decide yet. Let the glass stand, then look again.",
      "Dissolved: you can see through it, and no bits are left",
      "Not dissolved: it stays cloudy, or bits lie at the bottom",
    ),
    tryOut("After an hour a white layer lies at the bottom. Why?", [
      card(
        "The chalk only floated around.",
        true,
        "The bits were small, but they were still bits of chalk. They did not dissolve.",
      ),
      card(
        "It dissolved, then came back.",
        false,
        "The water was never clear. The bits were there the whole time.",
      ),
      card(
        "I must stir for longer.",
        false,
        "Stirring only lifts the bits up again. Wait, and they will sink again.",
      ),
    ]),
    tell("Now you. Picture the glass after an hour. What would you see?"),
  ),
  idea(
    "idea-dissolve-speed",
    "Mama wants a stock cube to dissolve quickly for the soup. What can she do?",
    tell(
      "A solid dissolves only where water touches it.",
      "A whole cube: water touches only the outside",
      "Moving water: new water touches it all the time",
      "Heat: the water particles move and bump more",
    ),
    tryOut("The pot must stay just as it is. What can Mama do to the cube?", [
      card(
        "Crumble it.",
        true,
        "Now the water also touches what was inside. It dissolves in a much shorter time.",
      ),
      card(
        "Put in two cubes.",
        false,
        "Then there is more to dissolve. That will not save any time.",
      ),
      card("Press it hard together.", false, "Then the water still touches only the outside."),
    ]),
    tell(
      "Do you compare two cups? Then only one thing may differ.",
      "Otherwise you cannot tell which thing helped.",
    ),
    tell("Now you. Where does the water touch more of the solid, or bump into it more?"),
  ),
  idea(
    "idea-power-station",
    "A wind farm burns nothing at all. How does it still make electricity?",
    inOrder("Tap what happens at the wind farm, in order.", [
      card("Wind pushes the blades.", true, "Yes. Something must do the pushing first."),
      card(
        "The turning blades turn a generator.",
        true,
        "The turning goes from one part to the next.",
        "What makes the blades turn? That comes first.",
      ),
      card(
        "Electricity flows out along the wires.",
        true,
        "A generator makes electricity only while it is being turned.",
        "Not yet. What must turn before there is any electricity?",
      ),
    ]),
    tell(
      "Any power station that turns a generator works like this.",
      "Something pushes. A turbine turns. A generator turns.",
      "Only the thing that pushes is different.",
      "Think: what lifts the lid of a pot that boils?",
    ),
    tell("Now you. What does the pushing in your question? How is that thing made?"),
  ),
  idea(
    "idea-moonlight",
    "A road sign shines brightly when a car comes at night. Is there a lamp in it?",
    tryOut("The car drives away, and the sign goes dark. Why?", [
      card(
        "The light came from the car.",
        true,
        "The sign only threw the car's light back to your eyes.",
      ),
      card(
        "It switched itself off.",
        false,
        "It has no lamp and no switch. What went away when it became dark?",
      ),
      card(
        "It saves light for the next car.",
        false,
        "Then it would shine for a while after the car has gone.",
      ),
    ]),
    tell(
      "You can see a thing in two ways.",
      "It makes light and heat: a lamp, a fire, a star",
      "Light from somewhere else falls on it: a sign, a wall",
    ),
    tell("Now you. Does it make its own light and heat, or is it like the road sign?"),
  ),
  idea(
    "idea-spin-orbit",
    "A spinning top and an athlete on a track both go round. Is it the same?",
    tell(
      "Look for the middle. What does it turn around?",
      "The top turns around itself: it [rotates]",
      "The athlete goes around the field: he [revolves]",
    ),
    tryOut("A dancer stands on one spot and twirls. What is she doing?", [
      card("She rotates.", true, "She turns around herself, like the top."),
      card(
        "She revolves.",
        false,
        "Then she would have to go around something else, like the athlete.",
      ),
      card("She does both.", false, "She stays on one spot, so she goes around nothing else."),
    ]),
    tell(
      "The Earth does both, but one takes much longer than the other.",
      "One turn around itself: from one sunrise to the next",
      "One trip around the Sun: from one birthday to the next",
    ),
    tell("Now you. Around itself, or around something else? Then think how long that takes."),
  ),
  idea(
    "idea-day-night",
    "Why does it get dark every evening, while the Sun keeps shining?",
    tell(
      "Hold a ball in front of a torch, in a dark room. Put one sticker on the ball.",
      "Only one half of the ball is lit up.",
      "The torch stays where it is.",
    ),
    tryOut("The sticker is in the light. How do you get it into the dark?", [
      card(
        "Turn the ball.",
        true,
        "The sticker moves out of the light, and the other side of the ball moves in.",
      ),
      card(
        "Carry the torch all the way round.",
        false,
        "That would work with a torch. But our Sun does not travel around us.",
      ),
      card("Switch the torch off.", false, "The Sun never switches off. It goes on shining."),
    ]),
    tell("Now you. You live on the sticker. Which way are you facing?"),
  ),
];
