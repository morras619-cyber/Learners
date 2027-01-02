/**
 * What a parent reads about the Homework Helper (LE6.25): how it works and what it does not do.
 * Says nothing about the child, and no promise about marks. DRAFT: the founder reads the tone and a
 * first-language reader the Afrikaans (open question 424).
 */
type S = string;
const en = {
  title: "How the Homework Helper works",
  link: "How the Homework Helper works",
  back: (name: S) => `Back to ${name}`,
  intro: (name: S) =>
    `${name} can open Homework Helper from the home page to get unstuck with a maths sum. It explains; ${name} does the work.`,
  howTitle: "What happens",
  how: [
    "Your child types a sum, or picks what the question looks like and fills in the numbers.",
    "For a word sum your child chooses what happens in the story, what we know and what must be found. The app does not read the story.",
    "The app shows the question back, and your child says if it is the right one.",
    "It then shows a worked example of the same kind with other numbers.",
    "Your child works out their own answer. The app says if it is right, and gives a hint if it is not.",
    "After three tries it stops and says to ask a teacher or a grown-up.",
  ],
  kindsTitle: (grade: number) => `What it can help with in Grade ${grade}`,
  kindsNote:
    "Each kind follows the school curriculum for the grade. With anything else the app says that it cannot help with it yet.",
  notTitle: "What it does not do",
  not: [
    "It never gives the answer to your child's own sum.",
    "It does not keep the sums or answers your child types. They are gone when the page closes.",
    "It does not change your child's progress, stars or learning plan, and it tells you nothing about how the homework went.",
    "It does not take photos and has no chat.",
    "Your child's homework answers are not sent to any outside artificial intelligence (AI) service.",
    "It helps with maths only, for now.",
  ],
  waitTitle: "When it waits",
  wait: "If your child has something open that must be done without help, such as a test, Homework Helper waits until it is finished.",
  helpTitle: "If you want to help",
  help: "Ask your child to explain the example to you in their own words. If a sum still makes no sense after that, a note to the teacher is a good next step.",
};
export type HomeworkParentWords = typeof en;
const af: HomeworkParentWords = {
  title: "Hoe die Huiswerkhulp werk",
  link: "Hoe die Huiswerkhulp werk",
  back: (name) => `Terug na ${name}`,
  intro: (name) =>
    `${name} kan Huiswerkhulp op die tuisblad oopmaak wanneer ’n wiskundesom moeilik is. Dit verduidelik; ${name} doen die werk.`,
  howTitle: "Wat gebeur",
  how: [
    "U kind tik ’n som in, of kies hoe die vraag lyk en vul die getalle in.",
    "By ’n woordsom kies jou kind wat in die storie gebeur, wat ons weet en wat ons moet uitvind. Wraggies lees nie die storie nie.",
    "Wraggies wys die vraag weer, en u kind sê of dit die regte een is.",
    "Dan wys dit ’n uitgewerkte voorbeeld van dieselfde soort met ander getalle.",
    "Jou kind werk self die antwoord uit. Wraggies sê of dit reg is, en gee ’n wenk as dit nog nie reg is nie.",
    "Ná drie probeerslae stop dit en sê jou kind moet ’n onderwyser of ’n grootmens vra.",
  ],
  kindsTitle: (grade) => `Waarmee dit in Graad ${grade} kan help`,
  kindsNote:
    "Elke soort pas by die skool se plan vir die graad. As dit iets anders is, sê Wraggies dat ons nog nie daarmee kan help nie.",
  notTitle: "Wat dit nie doen nie",
  not: [
    "Dit gee nooit die antwoord op jou kind se eie som nie.",
    "Dit hou nie die somme of antwoorde wat jou kind tik nie. Dit is weg wanneer die bladsy toegaan.",
    "Dit verander nie u kind se vordering, sterre of studieplan nie, en ons wys u nie hoe die huiswerk gegaan het nie.",
    "Dit neem nie foto’s nie, en kinders kan nie daarmee gesels nie.",
    "Jou kind se huiswerkantwoorde word nie na enige kunsmatige-intelligensie-diens (KI) buite Wraggies gestuur nie.",
    "Dit help vir eers net met wiskunde.",
  ],
  waitTitle: "Wanneer dit wag",
  wait: "As u kind met iets besig is wat sonder hulp gedoen moet word, soos ’n toets, kan die Huiswerkhulp eers daarna oopgemaak word.",
  helpTitle: "As u wil help",
  help: "Vra u kind om die voorbeeld in eie woorde aan u te verduidelik. As die som dan nog nie duidelik is nie, kan u gerus vir die onderwyser ’n briefie skryf.",
};
export const homeworkParentFor = (language: unknown): HomeworkParentWords =>
  language === "af" ? af : en;
