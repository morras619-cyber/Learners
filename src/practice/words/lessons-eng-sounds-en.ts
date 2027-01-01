/**
 * DRAFT lessons about sounds, letters and spelling for English of Grades 1 to 3 (kinds-eng.ts). Each
 * has a second way that works differently: first the ear, then the eye or a word the child knows.
 * Made up for Learners; no teacher has read them.
 */
import type { Ask } from "./kinds";
import { asksEng } from "./kinds-eng";
import { card, mixed, tell, tryOut, type Card, type WordLesson, type WordStep } from "./lesson";

/** One small lesson for Grades 1 to 3: the kind, which side of it, and the two ways. */
export const young = (
  kind: WordLesson["kind"],
  ask: string | string[],
  prompt: string,
  steps: WordStep[],
  another: WordStep[],
  { about, only }: { about?: string; only?: (right: string, q: Ask) => boolean } = {},
): WordLesson => ({
  kind,
  band: "1-3",
  prompt,
  ...(about && { about }),
  when: (q) =>
    asksEng(...[ask].flat())(q) &&
    !showsAnswer([...steps, ...another], q) &&
    (only?.(q.right[0]?.toLowerCase() ?? "", q) ?? true),
  steps,
  another,
});
/** "It broke." is the whole answer to "My cup fell. ___ broke.": then another example is needed. */
export function showsAnswer(steps: WordStep[], q: Ask): boolean {
  if (q.format === "true_false") return false;
  const words = (s: string) => ` ${s.toLowerCase().replace(/[^\p{L}' ]/gu, "")} `;
  return steps.some(
    (s) =>
      s.act?.kind === "try" &&
      s.act.cards.some((c) => c.fits && q.right.some((r) => words(c.text).includes(words(r)))),
  );
}
/** Something to try with lines still on the board. */
export const look = (show: string[], say: string, cards: Card[]): WordStep => ({
  ...tryOut(say, cards),
  show,
});

const soundTrue: WordLesson[] = [
  young(
    "sound-true",
    "start-one",
    "True or false: Lemon starts with m.",
    [
      tell("Say lemon slowly. Listen to the very start.", "[l] emon"),
      tryOut("What do you hear first?", [
        card("l", true, "Lll-emon. I hear the sound lll first."),
        card("m", false, "M is in the middle: le-m-on. It is not first."),
      ]),
      tell("The sentence says m. I hear another sound. So it is false.", "says: m", "hear: [l]"),
      tell("Now you. Say the word slowly. Do you hear the letter of the sentence first?"),
    ],
    [
      tryOut("Another way: think of a word you know with m. Mat! Which one starts like mat?", [
        card("lemon", false, "Mat, lemon. They do not start the same."),
        card("monkey", true, "Mat, monkey. Mmm and mmm. The same start."),
      ]),
      tell("Lemon does not start like mat. So: false.", "[m]at", "[l]emon"),
      tell("Now you. Think of a word you know with that letter. Say both words."),
    ],
  ),
  young(
    "sound-true",
    "start-one",
    "True or false: Puddle starts with p.",
    [
      tell("Say puddle slowly. Listen to the very start.", "[p] uddle"),
      tryOut("What do you hear first?", [
        card("d", false, "D is in the middle: pu-dd-le. It is not first."),
        card("p", true, "P-uddle. My lips pop. I hear p first."),
      ]),
      tell("The sentence says p. I hear p. So it is true.", "says: p", "hear: [p]"),
      tell("Now you. Say the word slowly. Do you hear the letter of the sentence first?"),
    ],
    [
      tryOut("Another way: I know pot starts with p. Which one starts like pot?", [
        card("puddle", true, "Pot, puddle. P and p. The same start."),
        card("bubble", false, "Pot, bubble. P and b are not the same sound."),
      ]),
      tell("Puddle starts like pot. So: true.", "[p]ot", "[p]uddle"),
      tell("Now you. Think of a word you know with that letter. Say both words."),
    ],
  ),
  young(
    "sound-true",
    "start-two",
    "True or false: Drill starts with tr.",
    [
      tell("Two letters must fit. Check the first one. Then the next one.", "[d] [r] ill"),
      tryOut("Say drill slowly. What do you hear at the start?", [
        card("d, then r", true, "D-r-ill. First d. Then r."),
        card("t, then r", false, "T-rill? Say it again: d-rill. It starts with d."),
      ]),
      tell("The r fits. The first letter does not. So it is false.", "says: tr", "hear: [dr]"),
      tell("Now you. Does the start fit? Check both letters."),
    ],
    [
      tryOut("Another way: I know tree starts with tr. Which one starts like tree?", [
        card("drill", false, "Tree, drill. The starts are not the same."),
        card("trunk", true, "Tree, trunk. Tr and tr. The same start."),
      ]),
      tell("Drill does not start like tree. So: false.", "[tr]ee   [tr]unk", "[dr]ill"),
      tell("Now you. Find a word you know with those two letters. Say both words."),
    ],
  ),
  young(
    "sound-true",
    "start-pair",
    "True or false: Thumb starts with sh.",
    [
      tell("S and h make one sound together: shhh.", "[sh]"),
      tryOut("Say thumb slowly. What do you hear at the start?", [
        card("the same sound as in think", true, "Th-umb, th-ink. T and h make that one sound."),
        card("shhh, as in hush", false, "Say thumb again. Nobody says shhh-umb."),
      ]),
      tell("The sentence says sh. I hear th. So it is false.", "says: sh", "hear: [th]"),
      tell("Now you. The two letters make one sound. Do you hear it at the start?"),
    ],
    [
      tell("Another way: feel your tongue. Say shhh. Then say the start of thumb.", "sh", "th"),
      tryOut("Where is your tongue when you start thumb?", [
        card("behind my teeth, as for shhh", false, "Start thumb again, slowly. Feel the tip."),
        card("the tip touches my top teeth", true, "For shhh it does not. So thumb is not sh."),
      ]),
      tell("Now you. Say the two letters. Then say your word. Does it feel the same?"),
    ],
  ),
  young(
    "sound-true",
    "end",
    "True or false: Milk ends with lt.",
    [
      tell("Put your hand over the start. Look only at the end.", "mi[lk]"),
      tryOut("Which letters do you see at the end?", [
        card("lt", false, "I see l. But after it I see k, not t."),
        card("lk", true, "Yes. First l, then k."),
      ]),
      tell("The sentence says lt. I see lk. So it is false.", "says: lt", "see: [lk]"),
      tell("Now you. Cover the start of the word. Do the last letters fit?"),
    ],
    [
      tryOut("Another way: say it, and hold the end. What is the last thing you hear?", [
        card("k", true, "Mil-k. It stops at the back of my mouth: k."),
        card("t", false, "For t my tongue taps behind my teeth. It does not do that in milk."),
      ]),
      tell("Now you. Say it and hold the end. Then look. The letters have the last say."),
    ],
  ),
  young(
    "sound-true",
    "start-same",
    "True or false: Lake and leg start the same.",
    [
      tell("Say the two words. Say only the start of each one.", "[l] ake", "[l] eg"),
      tryOut("What do you hear at the start of lake and of leg?", [
        card("lll and lll", true, "Two times the same sound. So it is true."),
        card("lll and g", false, "G is at the end of leg. I listen only to the start."),
      ]),
      tell("Now you. Say only the start of each word. Is it the same sound?"),
    ],
    [
      tell("Another way: swop the starts. Put the start of leg on ake.", "lake", "[l]ake"),
      tryOut("Is it still the same word?", [
        card("yes, still lake", true, "Nothing changed. So the two starts are the same sound."),
        card("no, a new word", false, "Say it again: l, ake. That is lake, as before."),
      ]),
      tell("Now you. Swop the start of one word for the other. Same word?"),
    ],
  ),
  young(
    "sound-true",
    "start-same",
    "True or false: Jeep and tap start the same.",
    [
      tell("Say the two words. Say only the start of each one.", "[j] eep", "[t] ap"),
      tryOut("What do you hear at the start of jeep and of tap?", [
        card("j and t", true, "Two sounds that are not the same. So it is false."),
        card("p and p", false, "Both words end with p. I listen only to the start."),
      ]),
      tell("Now you. Say only the start of each word. Is it the same sound?"),
    ],
    [
      tell("Another way: swop the starts. Put t in front of eep.", "jeep", "[t]eep"),
      tryOut("Is teep still the same word as jeep?", [
        card("no", true, "The word changed. So t and j are not the same sound."),
        card("yes", false, "Say them both: jeep, teep. Can you hear the change?"),
      ]),
      tell("Now you. Put the start of one word on the other. Does the word change?"),
    ],
  ),
  young(
    "sound-true",
    "rhyme",
    "True or false: Lake and shake rhyme.",
    [
      tell(
        "Words rhyme when they sound the same from the middle to the end.",
        "l [ake]",
        "sh [ake]",
      ),
      tryOut("Take the start off. What is left of lake and of shake?", [
        card("ake and ake", true, "The same sound. So they rhyme. It is true."),
        card("l and sh", false, "That is the start. To rhyme, the end must be the same."),
      ]),
      tell("Now you. Take the start off both words. Do the ends sound the same?"),
    ],
    [
      tell(
        "Another way: put the words at the end of two lines. Say it like a song.",
        "We swam in the lake.",
        "The cold made us shake.",
      ),
      tryOut("Do the two lines sound like a song?", [
        card("yes", true, "Lake, shake. The ends sing the same. They rhyme."),
        card("no", false, "Say the last word of each line again: lake, shake."),
      ]),
      tell("Now you. Say the two words like a song. Do the ends sing the same?"),
    ],
  ),
  young(
    "sound-true",
    "rhyme",
    "True or false: Lake and lace rhyme.",
    [
      tell(
        "Words rhyme when they sound the same from the middle to the end.",
        "l [ake]",
        "l [ace]",
      ),
      tryOut("Take the start off. What is left of lake and of lace?", [
        card("ake and ake", false, "Say lace again. At the end I hear sss."),
        card("ake and ace", true, "Not the same sound. So they do not rhyme. It is false."),
      ]),
      tell("Now you. Take the start off both words. Do the ends sound the same?"),
    ],
    [
      tell(
        "Another way: put the words at the end of two lines. Say it like a song.",
        "We swam in the lake.",
        "My dress has some lace.",
      ),
      tryOut("Do the two lines sound like a song?", [
        card("no", true, "Lake, lace. They start the same. But the ends do not sing the same."),
        card("yes", false, "The starts are the same. Listen to the ends: lake, lace."),
      ]),
      tell("Now you. Say the two words like a song. Do the ends sing the same?"),
    ],
  ),
];

const teams: WordLesson[] = [
  young(
    "letter-team",
    "in",
    "Which word has igh?",
    [
      tell("The letters must stand together, in the same order.", "i g h"),
      tryOut("Put a finger under each letter. Tap the word that has the team.", [
        card("sight", true, "S, then i-g-h, then t. They stand together."),
        card("sink", false, "There is an i. But g and h are not there."),
        card("ghost", false, "There is g and h. But no i before them."),
      ]),
      tell("Now you. Do not stop at the first letter. Look for the whole team."),
    ],
    [
      tell("Another way: the team makes one sound. I know it from night.", "n[igh]t"),
      tryOut("Read each word. Where do you hear the sound of night?", [
        card("ghost", false, "Ghost. I hear o, as in go."),
        card("sight", true, "Night, sight. The same sound in the middle."),
        card("sink", false, "Sink. I hear i, as in pin."),
      ]),
      tell("Now you. What sound does your team make? Read each word and listen."),
    ],
  ),
  // "Photo, foot, fog": the same sound, other letters. Here the ear cannot choose.
  young(
    "letter-team",
    "in-eye",
    "Which word has wh?",
    [
      tell("Your ear is not enough here. You must look. The letters stand together.", "w h"),
      tryOut("Put a finger under each letter. Tap the word that has the team.", [
        card("wheel", true, "W, then h. They stand together at the start."),
        card("weed", false, "There is a w. But no h after it."),
        card("how", false, "H and w are there. But not together, and not in that order."),
      ]),
      tell("Now you. Do not stop at the first letter. Look for the whole team."),
    ],
    [
      tell("Another way: write the team on a slip. Slide it along each word.", "[wh]"),
      tryOut("Slide it along each word. Where do the letters match?", [
        card("weed", false, "We... The second letter on my slip is h. No match."),
        card("wheel", true, "Wh and wh. Both letters match."),
      ]),
      tell("Now you. Write your letters down. Slide them along each word. Where do they match?"),
    ],
  ),
  young(
    "letter-team",
    "start-eye",
    "Which word starts with kn?",
    [
      tell("Your ear is not enough here. Look at the first two letters.", "[k] [n]"),
      tryOut("Which word starts with both letters?", [
        card("knot", true, "First k, then n. You do not hear the k. You see it."),
        card("nut", false, "It sounds the same at the start. But there is no k."),
        card("kite", false, "There is a k. But the next letter is i, not n."),
      ]),
      tell("Now you. Check the first letter. Then the next one. Look, do not only listen."),
    ],
    [
      tell("Another way: write the two letters on a slip. Put it on each word.", "[kn]"),
      tryOut("Put it on the start of each word. Where do both letters match?", [
        card("nut", false, "The slip starts with k. Nut starts with n. No match."),
        card("knot", true, "Kn and kn. Both letters match."),
      ]),
      tell("Now you. Write your letters. Put them on the start of each word."),
    ],
  ),
  young(
    "letter-team",
    "end-eye",
    "Which word ends with dge?",
    [
      tell("Your ear is not enough here. Look at the last letters.", "...[dge]"),
      tryOut("Put your hand over the start. Which word ends with all three?", [
        card("bridge", true, "D, g, e. All three are there, in that order."),
        card("cage", false, "It sounds the same at the end. But there is no d."),
        card("bird", false, "There is a d. But no g and no e after it."),
      ]),
      tell("Now you. Cover the start of each word. Is every letter there?"),
    ],
    [
      tell("Another way: write the letters on a slip. Put it on the end of each word.", "[dge]"),
      tryOut("Where do all the letters match?", [
        card("cage", false, "A, g, e. The first letter on my slip is d. No match."),
        card("bridge", true, "Dge and dge. Every letter matches."),
      ]),
      tell("Now you. Write your letters. Put them on the end of each word."),
    ],
  ),
  young(
    "letter-team",
    "hear-sort",
    "Which one has ou like out: shout or soup?",
    [
      tell("Both words have ou. So looking is not enough. You must listen.", "sh[ou]t", "s[ou]p"),
      tryOut("Say out. Then say each word slowly. Where do you hear the same sound?", [
        card("shout", true, "Out, shout. The same sound."),
        card("soup", false, "Out, soup. The same letters, but another sound."),
      ]),
      tell("Now you. Say each word slowly. Listen for the sound, not only the letters."),
    ],
    [
      tell(
        "Another way: feel your mouth. Say out. Say soup.",
        "out: starts wide, then closes",
        "soup: small and round",
      ),
      tryOut("Say each word slowly. Where does your mouth do the same as for out?", [
        card("soup", false, "My lips stay small and round. That is not the mouth of out."),
        card("shout", true, "It starts wide and then closes, just as for out."),
      ]),
      tell("Take only the words with your letters. Say your question word, then each one."),
      tell("Now you. Is the mouth the same? Is the sound just as long?"),
    ],
  ),
  young(
    "letter-team",
    "start",
    "Which word starts with squ?",
    [
      tell("Check the letters one by one. Start on the left.", "[s] [q] [u]"),
      tryOut("Which word starts with all three?", [
        card("squash", true, "S, q, u. All three, in the right order."),
        card("skunk", false, "S fits. But the next letter is k, not q."),
        card("queen", false, "Q and u are there. But there is no s in front."),
      ]),
      tell("Now you. Check the first letter, then the next one. All of them must fit."),
    ],
    [
      tell("Another way: say the start of the team. Then add the rest.", "s... squ... squash"),
      tryOut("Say each word slowly. Which one starts with s, then qu?", [
        card("queen", false, "Qu-een. I do not hear s first."),
        card("squash", true, "S-qu-ash. First s, then qu."),
        card("skunk", false, "S-k-unk. After s and k I hear u, as in up."),
      ]),
      tell("Now you. Say the letters together. Which word starts just like that?"),
    ],
  ),
  young(
    "letter-team",
    "end",
    "Which word ends with mp?",
    [
      tell("Put your hand over the start. Look only at the last letters.", "...[mp]"),
      tryOut("Which word ends with both letters?", [
        card("stump", true, "M, then p. They are the last two letters."),
        card("swim", false, "It ends with m. There is no p after it."),
        card("step", false, "It ends with p. There is no m before it."),
      ]),
      tell("Now you. Cover the start of each word. Are all the letters there at the end?"),
    ],
    [
      tell("Another way: make your own words with that ending.", "la[mp]   ca[mp]   da[mp]"),
      tryOut("Say the end of each word. Which one ends like lamp?", [
        card("step", false, "Lamp, step. Step has no mmm before the p."),
        card("stump", true, "Lamp, stump. Mp and mp. The same end."),
        card("swim", false, "Lamp, swim. My lips stay closed. There is no p."),
      ]),
      tell("Now you. Think of a word with your ending. Which word ends the same?"),
    ],
  ),
  young(
    "letter-team",
    "hear",
    "Which one has aw?",
    [
      tell("The two letters make one sound. I know it from saw.", "s[aw]"),
      tryOut("Say each word slowly. Where do you hear the sound of saw?", [
        card("hawk", true, "Saw, hawk. I hear the same sound in the middle."),
        card("hat", false, "Hat. I hear a short a. Not the sound of saw."),
        card("hen", false, "Hen. I hear e. Not the sound of saw."),
      ]),
      tell("Now you. Think of a word you know with your two letters. Listen for that sound."),
    ],
    [
      tell("Another way: write each word in the air. Look for the team.", "h a w k"),
      tryOut("Which word do you write with a and w next to each other?", [
        card("hen", false, "H-e-n. No a and no w."),
        card("hawk", true, "H-aw-k. There stand a and w, side by side."),
        card("hat", false, "H-a-t. There is an a. But no w."),
      ]),
      tell("Now you. Write each word in the air. Do you need those two letters?"),
    ],
  ),
  ...(
    [
      ["a", "trap", "trip", "drum", "ant", "My mouth is wide open: aaa."],
      ["i", "trip", "trap", "drum", "in", "My mouth is a small smile: i."],
    ] as const
  ).map(([v, yes, no1, no2, friend, feel]) =>
    young(
      "letter-team",
      "vowel",
      `In which word do you hear ${v}, like ${friend}?`,
      [
        tell("Take off the start and the end. Say the middle.", `${yes.slice(0, 2)} [${v}] p`),
        tryOut(`Say each word slowly. Which one has ${v} in the middle?`, [
          card(yes, true, `${feel} I hear it in the middle.`),
          card(no1, false, `${no1}. The start and the end are the same. The middle is not.`),
          card(no2, false, "Drum. In the middle I hear u, as in up."),
        ]),
        tell("Now you. Hold the middle sound of each word. Which one fits?"),
      ],
      [
        tell(
          `Another way: say ${friend}. Only the first sound. Then look for that letter.`,
          `[${v}]${friend.slice(1)}`,
        ),
        tryOut("Cover the letters before and after the middle sound. What do you see?", [
          card(no2, false, "I see u. It does not fit."),
          card(yes, true, `I see ${v}, and I hear it too. It fits.`),
          card(no1, false, `I see ${no1[2]}. It does not fit.`),
        ]),
        tell("Now you. Look at the letter in the middle. Then say its sound."),
      ],
      { about: v },
    ),
  ),
];

const blend: WordLesson[] = [
  young(
    "blend",
    "single",
    "Blend the sounds: l-a-m-p",
    [
      tell("Say every sound. Then say them again, faster.", "l - a - m - p", "l-a-m-p"),
      tryOut("Say them so fast that they touch. What word is it?", [
        card("lamp", true, "L, a, m, p. Every sound is there. Lamp!"),
        card("lap", false, "L, a, p. I lost the m."),
        card("limp", false, "L, i, m, p. The second sound must be a."),
      ]),
      tell("Now you. Say the sounds slowly, then fast. Is every sound in your word?"),
    ],
    [
      tell("Another way: build it up. Add one sound at a time.", "la", "la[m]", "lam[p]"),
      tryOut("I have la. Then lam. What do I get with p?", [
        card("lap", false, "That is la with p. The m must stay."),
        card("lamp", true, "La, lam, lamp. I never let go of the first part."),
      ]),
      tell("Now you. Say the first two sounds together. Then add the next one."),
    ],
  ),
  young(
    "blend",
    "team",
    "Blend the sounds: ch-i-n",
    [
      tell("Letters with no line between them make one part. Say them together.", "[ch] - i - n"),
      tryOut("Say the parts, slowly and then fast. What word is it?", [
        card("chin", true, "Ch, i, n. Every part is there. Chin!"),
        card("tin", false, "That starts with t. My first part is ch."),
        card("chick", false, "Ch and i fit. But the last sound must be n."),
      ]),
      tell("Now you. Which letters stand together? Say them as one. Then go faster."),
    ],
    [
      tell("Another way: build it up. Say ch, then i as in it.", "ch", "ch[i]", "chi[n]"),
      tryOut("I hold ch and i together. What do I get with n at the end?", [
        card("chick", false, "That has another sound at the end. I need n."),
        card("chin", true, "I kept the first part and added n."),
      ]),
      tell("Now you. Say the first two parts together. Hold them. Then add the next."),
    ],
  ),
];

const spelling: WordLesson[] = [
  young(
    "spell-look",
    "look",
    "Which word is spelt right: gril, gerl or girl?",
    [
      tell("Test one: read just what is there. Does it say the word?", "g r i l", "g e r l"),
      tryOut("The word is girl. Tap each one and read its letters.", [
        card("girl", true, "G-ir-l. It says girl. And I know it from my books."),
        card("gril", false, "G-r-i-l. The r is too early. It does not say girl."),
        card("gerl", false, "It can say girl. But I never see it in a book."),
      ]),
      tell("Test two: which one have you seen in a book?", "g[ir]l"),
      tell("Now you. Read what is there. Then ask: which one do I see in books?"),
    ],
    [
      tell(
        "Another way: find the place where they are not the same.",
        "g[ir]l",
        "g[er]l",
        "g[ri]l",
      ),
      tryOut("Do you know another word with that sound? I know bird.", [
        card("berd", false, "I do not see that in my books."),
        card("bird", true, "Bird has ir. So girl can have ir too."),
      ]),
      tell("Some words just have to be learnt. Look, cover it, write it, then check."),
      tell("Now you. Where are your words not the same? Do you know a word like it?"),
    ],
  ),
  young(
    "spell-look",
    "look",
    "Which word is spelt right: nife, knife or knif?",
    [
      tell("Test one: read just what is there. Does it say the word?", "n i f e", "k n i f"),
      tryOut("The word is knife. Tap each one and read its letters.", [
        card("knife", true, "The k is quiet. I know it looks like this in books."),
        card("nife", false, "It sounds right. But my books have a quiet k in front."),
        card("knif", false, "With no e at the end the i is short. It does not say knife."),
      ]),
      tell("Your ear is not enough. Your eyes must know the word too.", "[k]nife"),
      tell("Now you. Read what is there. Then ask: which one do I see in books?"),
    ],
    [
      tell("Another way: find the place where they are not the same.", "[kn]ife", "[n]ife"),
      tryOut("Do you know another word that starts like that? I know knee.", [
        card("nee", false, "I do not see that in my books."),
        card("knee", true, "Knee has a quiet k. So knife can have one too."),
      ]),
      tell("Some words just have to be learnt. Look, cover it, write it, then check."),
      tell("Now you. Where are your words not the same? Do you know a word like it?"),
    ],
  ),
];

const magicE: WordLesson[] = [
  young(
    "magic-e",
    "add",
    "Add e to pin. What word is it?",
    [
      tell("Write pin. Put e at the end. Change nothing else.", "pin", "pin[e]"),
      tryOut("The e is quiet. But now the i says its own name. What word is it?", [
        card("pine", true, "P, then i says its name, then n. Pine, like a pine tree."),
        card("pane", false, "That has an a. I must keep the i."),
        card("pin", false, "That has no e at the end."),
      ]),
      tell("Now you. Keep every letter. Add the e. Let the vowel say its name."),
    ],
    [
      tell("Another way: look at the letters. Only one thing may change.", "p i n", "p i n [e]"),
      tryOut("Cross out each one that lost or changed a letter. What is left?", [
        card("pane", false, "The i became an a. Cross it out."),
        card("pine", true, "P, i, n are all there, and then e. This one is left."),
        card("pen", false, "The i is gone. Cross it out."),
      ]),
      tell("Now you. Which word has all the old letters, and then an e?"),
    ],
    { about: "pin" },
  ),
  young(
    "magic-e",
    "find",
    "In which word does the vowel say its name: grape, grab or grass?",
    [
      tell(
        "A quiet e at the end often helps the vowel to say its name.",
        "gr[a]p[e]",
        "long a: a says its name",
        "not in have or come",
      ),
      tryOut("Say each word. Where does the a say its own name?", [
        card("grape", true, "Gr-A-pe. I hear the name of a. I do not hear the e."),
        card("grab", false, "Grab. The a is short, as in cat. No e at the end."),
        card("grass", false, "The a does not say its name. No e at the end."),
      ]),
      tell("Now you. Say the word. Does the vowel say its name? Is there an e?"),
    ],
    [
      tell("Another way: cover the e at the end. What do you read then?", "hide", "hid"),
      tryOut("Hide became hid. What did the e do?", [
        card(
          "it lets the i say its name",
          true,
          "Hid is short. With e it is hide: i says its name.",
        ),
        card("nothing", false, "Say hid, then hide. The i is not the same."),
      ]),
      tell("Now you. Say the word with its e, and then without it. What changes?"),
    ],
  ),
];

export const ENG_SOUND_LESSONS: WordLesson[] = mixed([
  ...soundTrue,
  ...teams,
  ...blend,
  ...spelling,
  ...magicE,
]);
