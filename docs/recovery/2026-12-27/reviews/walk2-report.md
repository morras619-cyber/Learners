# Second walk, wt-p4 @ d9dfebb. AI-checked, made-up family, real taps at 390x664. NOT real children.
Pictures: this folder's p/<name>.png
## Notes as I go
- HIGH wrong explanation after twin: Naledi-mB-q06-twinres. Question 7,8 - 6,9; card explains 13,6 - 7,7 and ends "59 tenths is 5,9" under "right answer 0,9". Cause src/practice/show-me-how.ts finishedQuestion: `all.find(v => v.workedStep === shown.workedStep)`; stored lines without numbers are identical. Fix: also compare correctAnswer + prompt, or look at the twin try first when step==twin. Test.
- HIGH lesson does not fit: 13,5 x 100 gets 17,4 x 5 with estimating (Naledi-mB-q01-pre-L00). ends "So the comma goes here: 87." no comma, picture shows only "17,4 x 5 = ?"
- HIGH passive lesson: Write 0,75 as a fraction -> "Write it as an amount out of 100." -> "1/2=50/100=0,5=50%" empty picture repeating the question.
- MED: no hint after first mistake where no draft lesson; after lesson the "Not quite. Have another look. Show me how" box again (Elna-mB-q01-return, Naledi-mB-q01-return)
- Grade 5 Vermenigvuldiging round: 4 / 2, 3 / 3, 3 pens x R2; "Hierdie een is moeilik" for 3 / 3 = 1.
- HIGH opposite lesson: HCF of 15 and 5 -> "Show me how" teaches LCM of 4 and 28, "28 is the first number in both lists" (Naledi-mW-q05-wrong1, -L00, -L02). Cause freshExample in show-me-how.ts only filters by law/visual kind. Fix: hcf and lcm same `ask`.
- HIGH passive leftovers Grade 7: simplest form, fraction of amount, 0 rule, percent of fraction, prime factors; all [I show you], picture = question repeated (Naledi-mF-q02-L00, q06-L01, mW-q04-L00). No Now you, no tip on return.
- MED factor lesson: "Kan 17 kolletjies in gelyke groepe van 1 gaan?" for factor of 20 (Elna-mC-q04-L00..L05)
- MED Life Skills Gr2: tip after lesson says "What does the clue tell you to look for?" but clue is gone (Thabo-lsB-q01-return)
- MED twins repeat: Elna-nsB q1 and q3 gave the same "new" question, q2 and q5 too -> "Jy het dit self gedoen" second time is memory.
- LOW "1 year(s)" still (Naledi-mW-q07-ask)
- M8 fixed: Sums. M10 fixed: end has Stop + Carry on. H4 law fixed.
- MED/HIGH check-up fraction pad: right answer 5 (3 1/5 + 1 4/5) typed in the only active box is refused: "Fill in the top and bottom numbers." (M-56). DxCard.tsx fractionAnswer / dx-en.ts:219. Also check button and keys below fold (Z-04 851px), hint "Top number first" is wrong for mixed numbers.
- H2 fixed: "Question 4", no total.
- H1 partly: end screen honest and offers a fitting hands-on lesson (ZE-end, ZE-les1-L01), but after the lesson the child is back on the same screen with the same main button; home then offers a NEW check-up in Whole numbers, not fractions (Z3-home). Child with 15/15 right also reads "Thank you for trying!" + lesson.
- Reason card "How did you choose your answer?" 995px, 6 buttons (M2-13-END).
- My Progress after 2-3 full rounds: only "? We don't know yet" (Thabo-d-progress, Naledi-d-progress).
- Wraggies World: tile -> "This part isn't ready yet. Close"; box stuck to top edge.
- Parent: M4 fixed (same words everywhere, PD-3-*), M5 fixed ("Thabo can try ... alone", reason added), M6 fixed ("Today: 28 questions"), but Elna's card (with a level) drops the "Today" line; parent still reads "Calculations (context-free)" while child reads "Sums"; "No lessons this week / No lessons to report yet" after the child did several Show-me-how lessons.
- HIGH Homework Helper locked: after tapping the home's main button once (a check-up) and leaving, every sum is refused all day: "You started something today that shows what you know by yourself..." + "Go to my page" (Thabo-hw0, Elna-hw0, Naledi-hw0).
- HIGH home's main path is only tests: check-up of 1 question (Elna, plan has 1 item: 167 x 48) or 2 questions (Thabo, Naledi), no right/wrong, "Thank you for trying! ... another day", then home offers the next topic's check-up. No teaching. "A few questions" is 1. (EE-end, TE-end, CE-home)
- M8 partly: "Back to Calculations (context-free)" on check-up end (TE-end), parent pages.
- HIGH Homework Helper teaches with the OLD recipe lessons: 3,6 x 4 -> "Work without the comma, then put back 1 decimal place(s)." "So the answer is 32." (Naledi-hw0-les-L00/L01, second example); 1/2 + 1/3 -> "First make the bottom numbers the same: 20." (Naledi-hw1-les-L00); Gr2 5 x 3 -> "x 5 is half of x 10" (Thabo-hw1-les-L01). Practice has the good hands-on lessons for the same sums.
- MED twin about another idea: metaphor -> comma question (Naledi-en-q03-twinres), verb -> proverb/simile (Elna-af-q03-twinres), a/an -> comma list with praise "You did that one on your own" (Naledi-en-q04-twin). findTwin takes any same-topic item.
- MED non-maths help Gr5/7: only a one-line hint, no Show me how (languages, NS).

## First walk's findings, one line each
H1 partly (ZE-end) | H2 fixed (Z-04) | H3 partly: times tables, decimals fixed; 2+2+2, fractions, percent, 0-law, primes still passive (V1280-Thabo-les-L00, Naledi-mF-q06-L01) | H4 partly: laws fixed (Naledi-mW-q04-L00); HCF gets LCM (mW-q05-L00) | H5 partly: brackets, counting back, 36/3 fixed in practice; Homework Helper keeps the old lines; twin card explains the wrong sum | H6 fixed where the lesson has a closing tip (Thabo-mB-q02-return), not elsewhere (Naledi-mB-q01-return)
M1 fixed (Thabo-mB-q10-ask) | M2 fixed mostly, Gr5 5-option list 906-1024px (Elna-nsB-q03) | M3 partly | M4 fixed (PD-3-*) | M5 fixed | M6 partly (Elna card has no Today line) | M7 fixed (V375-Naledi) | M8 partly (TE-end, parent) | M9 fixed, new weak example groups of 1 (Elna-mC-q04-L05) | M10 fixed (Naledi-mB-end)

## Causes and fixes
1 src/homework/help.ts:200-275 uses explain(); route through showMeHow's howToLesson/freshExample. Never pick a whole-number example for a decimal sum.
2 src/homework/child.ts:68-91 checkOpen; let the home's check-up close when left, or button "Finish my questions" straight to it. Rule change = founder decision.
3 src/practice/show-me-how.ts finishedQuestion: match prompt+answer, not only workedStep.
4 src/practice/show-me-how.ts freshExample `like`: compare the kind of question (HCF/LCM; x10/100 vs x n), not only law/picture.
5 src/practice/session.ts:901-919 findTwin (authored): same format/idea first, exclude twins already used; otherwise no twin.
6 src/i18n/dx-en.ts:219 + DxCard.tsx fractionAnswer.
Pairs: pairs/*.png (first walk left, now right)
