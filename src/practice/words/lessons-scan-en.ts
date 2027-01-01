/**
 * DRAFT English lessons for finding, comparing and stage directions (kinds-scan.ts), not yet read
 * by a teacher.
 */
import { inPoints, SAYS_A_LINE } from "./kinds-scan";
import { card, inTheText, mixed, tell, tryOut, type WordLesson } from "./lesson";

const band = "4-7";
const TIMES = /\b(half|twice|times as)\b/i;
const MOST = /\b(driest|hottest)\b/i;

export const SCAN_LESSONS_EN: WordLesson[] = mixed([
  {
    kind: "read-find",
    band,
    when: inPoints,
    prompt: "How long must the glue dry?",
    steps: [
      tell(
        "This text has numbered points. You need not read every word. Pick one word to hunt for.",
        "How long must the [glue] dry?",
      ),
      inTheText("Let your eyes run down the points. Which one answers it?", [
        card("1. Cut the box open and press it flat for a minute.", false, "A time, but no glue."),
        card(
          "2. Put glue on the four edges.",
          false,
          "Glue, but no time yet. Look at the next one.",
        ),
        card(
          "3. Wait ten minutes until it is dry.",
          true,
          "'It' is the glue. Ten minutes is a time.",
        ),
        card("4. Paint the outside.", false, "This is what you do afterwards."),
      ]),
      tell(
        "The word glue was in point 2. The answer was just below it. Read one point further.",
        "2. ... [glue] ...",
        "3. Wait [ten minutes] ...",
      ),
      tell("Now you. Choose your hunting word. Then read the points just before and after it."),
    ],
  },
  {
    kind: "read-compare",
    band,
    when: (q) => !TIMES.test(q.prompt) && !MOST.test(q.prompt),
    prompt: "True or false: The library lent out fewer books on Monday than on Friday.",
    steps: [
      tell(
        "Which two things are compared? Which word compares them?",
        "[Monday] ... [fewer] than ... [Friday]",
      ),
      {
        ...tryOut("Which two numbers do you need?", [
          card("34 and 28", true, "Yes. Monday is 34 and Friday is 28. Only these two matter."),
          card("41 and 28", false, "41 is Wednesday. The sentence does not mention Wednesday."),
          card("34 and 41", false, "41 is Wednesday. Which day comes after 'than'?"),
        ]),
        show: ["Monday: 34   Wednesday: 41", "Friday: 28"],
      },
      tell("Put the numbers into the sentence, in the same order.", "[34] is fewer than [28]?"),
      tell(
        "34 is more than 28, not fewer. So this sentence is false.",
        "Right numbers, but the wrong comparing word.",
      ),
      tell("Now you. Put your two numbers in the sentence, in order. Is the sentence true?"),
    ],
  },
  {
    kind: "read-compare",
    band,
    when: (q) => TIMES.test(q.prompt),
    prompt: "True or false: The shop sold three times as many pies as rolls.",
    steps: [
      tell(
        "Find the two numbers. Then find the words that give you a sum.",
        "pies: 24   rolls: 8",
        "[three times as many]",
      ),
      tryOut("What can you work out to check it?", [
        card("3 × 8", true, "Yes. Three times the rolls gives 24, and that is the number of pies."),
        card("24 - 8", false, "That tells how many more. The sentence says how many times."),
        card("24 + 8", false, "That tells how many altogether. Nobody asked that."),
      ]),
      tell(
        "24 is the same as the number of pies. So this sentence is true.",
        "twice = 2 times",
        "half = divide by 2",
        "three times = 3 times",
      ),
      tell("Now you. Work it out first. Then compare your number with the one in the text."),
    ],
  },
  {
    kind: "read-compare",
    band,
    when: (q) => MOST.test(q.prompt),
    prompt: "True or false: Tuesday was the windiest day of the week.",
    steps: [
      tell(
        "A word with -est picks out just one day. Ask: do I want the biggest or the smallest number?",
        "windi[est] = the most wind = the biggest number",
      ),
      {
        ...tryOut("Look at every number. Which day had the most wind?", [
          card("Monday", false, "15 is in the middle. Two days had more."),
          card("Tuesday", false, "30 is big, but did you look at every day?"),
          card(
            "Thursday",
            true,
            "35 is the biggest number. The biggest number can stand anywhere.",
          ),
        ]),
        show: ["Monday: 15   Tuesday: 30", "Wednesday: 10   Thursday: 35"],
      },
      tell(
        "The text shows Thursday, but the sentence says Tuesday. So it is false.",
        "the text: [Thursday]",
        "the sentence: [Tuesday]",
      ),
      tell("Now you. Biggest or smallest? Look at every number. Then check the name next to it."),
    ],
  },
  {
    kind: "stage-notes",
    band,
    when: (q) => !SAYS_A_LINE.test(q.prompt),
    prompt: "Why does a play have words between brackets?",
    steps: [
      tell(
        "Here is one line of a play. Read it as if you are on a stage.",
        "SIPHO (whispering): Is anybody there?",
      ),
      tryOut("What does the audience hear Sipho say?", [
        card("Is anybody there?", true, "Only this. It comes after the colon."),
        card(
          "Whispering. Is anybody there?",
          false,
          "Try it. Would a scared boy call out 'whispering'?",
        ),
        card("Sipho. Is anybody there?", false, "His name only shows whose turn it is."),
      ]),
      tell(
        "So who needs the word in brackets? Sipho reads it, and then he makes his voice soft.",
        "(whispering) → you hear a soft voice",
        "(waving) → you see him wave",
        "Nobody hears the words in brackets.",
      ),
      tell(
        "Now you. Read your play line in your head. What would you hear, and what would you see?",
      ),
    ],
  },
  {
    kind: "stage-notes",
    band,
    when: (q) => SAYS_A_LINE.test(q.prompt),
    prompt: "How should the actor who plays Gogo say 'Who left the gate open?'",
    steps: [
      tell(
        "First find the line in the play. Then look at the words just before it.",
        "GOGO [(crossly)]: Who left the gate open?",
        "MUSA (looking down): I did, Gogo.",
      ),
      tryOut("How should Gogo sound?", [
        card("cross", true, "Yes. The brackets in Gogo's own line tell her."),
        card("shy", false, "Musa looks down. That is his line, not hers."),
        card("sleepy", false, "Nothing in her line tells you that."),
      ]),
      tell(
        "Check that the brackets belong to the same person. Then say the line that way.",
        "GOGO ( ... ): her line",
      ),
      tell("Now you. Find your line and read its brackets. Then say only the spoken words aloud."),
    ],
  },
]);
