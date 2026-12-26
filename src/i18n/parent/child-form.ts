/**
 * The words of "Add a child" and "Child profile" (LE8.25). The Afrikaans is a DRAFT for a
 * first-language reader (open question 432). The consent sentence is not here, and WHAT_WE_ASK
 * has no Afrikaans: both stay English until a lawyer has checked an Afrikaans one (393), and the
 * page says so.
 */
import type { Language } from "../languages";

/** What we store about a child: a privacy statement, so in English only for now. */
export const WHAT_WE_ASK =
  "We only ask for what we need: a nickname, grade, picture and PIN. No surname, photo, school or birthday.";

/** #104: said by the server when a parent adds a child without choosing. */
export const CHOOSE_HOME_LANGUAGE = "Please choose the Home Language your child takes at school.";

const EN = {
  fix: "Please fix the highlighted parts below.",
  nickname: "Nickname",
  nicknameHint: "A first name or nickname only - no surname. Your child will see this.",
  grade: "Grade",
  chooseGrade: "Choose a grade",
  gradeN: (n: number) => `Grade ${n}`,
  learningLanguage: "Learning language",
  learningLanguageHint:
    "Questions, the tutor and your child's screens use this language. You can change it later.",
  subjects: "Language subjects",
  subjectsHint:
    "At school your child takes one Home Language and one First Additional Language. Your child only sees these two language subjects.",
  home: { en: "English Home Language", af: "Afrikaans Home Language" },
  additional: {
    en: "English First Additional Language",
    af: "Afrikaans First Additional Language",
  },
  arts: "Creative Arts (choose two)",
  artsHint:
    "In Grade 7 your child takes two of the four art forms. Your child only sees these two.",
  buddy: "Choose your buddy",
  buddyHint: "Pick a character to be your learning buddy in Wraggies.",
  previous: "Previous buddy",
  next: "Next buddy",
  buddyHow: (n: number) =>
    `Swipe or use the arrows to see all ${n}. The buddy in the middle is chosen. Your child taps it to log in, and it keeps them company while they learn.`,
  /** The buddies' own names; English uses the list in src/lib/avatars.ts. */
  buddies: {} as Record<string, string>,
  add: "Add child",
  save: "Save changes",
  pin: "PIN (4 numbers)",
  pinHint: "Your child types this to log in. Choose something they can remember.",
  pinAgain: "Type the PIN again",
  changePin: "Change PIN",
  locked: (n: string) =>
    `${n}'s profile is locked after too many wrong PINs. Set a new PIN to unlock it now, or wait 15 minutes.`,
  savePin: "Save new PIN",
  pinSaved: "New PIN saved. The profile is unlocked and your child has been logged out.",
  back: "Back to progress",
  /** What the server says about a field, in English: learners.ts, pin.ts. */
  errors: {} as Record<string, string>,
};
export type ChildFormWords = typeof EN;

const AF: ChildFormWords = {
  fix: "Maak asseblief die gemerkte dele hieronder reg.",
  nickname: "Noemnaam",
  nicknameHint: "Net 'n voornaam of noemnaam, geen van nie. U kind sal dit sien.",
  grade: "Graad",
  chooseGrade: "Kies 'n graad",
  gradeN: (n) => `Graad ${n}`,
  learningLanguage: "Leertaal",
  learningLanguageHint:
    "Vrae, die tutor en u kind se skerms gebruik hierdie taal. U kan dit later verander.",
  subjects: "Taalvakke",
  subjectsHint:
    "Op skool neem u kind een Huistaal en een Eerste Addisionele Taal. U kind sien net hierdie twee taalvakke.",
  home: { en: "Engels Huistaal", af: "Afrikaans Huistaal" },
  additional: {
    en: "Engels Eerste Addisionele Taal",
    af: "Afrikaans Eerste Addisionele Taal",
  },
  arts: "Skeppende Kunste (kies twee)",
  artsHint: "In Graad 7 neem u kind twee van die vier kunsvorme. U kind sien net hierdie twee.",
  buddy: "Kies jou maatjie",
  buddyHint: "Kies 'n karakter om jou leermaatjie in Wraggies te wees.",
  previous: "Vorige maatjie",
  next: "Volgende maatjie",
  buddyHow: (n) =>
    `Vee of gebruik die pyle om al ${n} te sien. Die maatjie in die middel is gekies. U kind tik daarop om aan te meld, en dit hou hulle geselskap terwyl hulle leer.`,
  buddies: {
    lion: "Leeu",
    owl: "Uil",
    elephant: "Olifant",
    zebra: "Sebra",
    fox: "Jakkals",
    rabbit: "Haas",
    giraffe: "Kameelperd",
    penguin: "Pikkewyn",
    panda: "Panda",
    rhino: "Renoster",
  },
  add: "Voeg kind by",
  save: "Stoor veranderinge",
  pin: "PIN (4 syfers)",
  pinHint: "U kind tik dit om aan te meld. Kies iets wat hulle kan onthou.",
  pinAgain: "Tik die PIN weer",
  changePin: "Verander PIN",
  locked: (n) =>
    `${n} se profiel is gesluit ná te veel verkeerde PIN's. Stel 'n nuwe PIN om dit nou oop te sluit, of wag 15 minute.`,
  savePin: "Stoor nuwe PIN",
  pinSaved: "Nuwe PIN gestoor. Die profiel is oopgesluit en u kind is afgemeld.",
  back: "Terug na vordering",
  errors: {
    "Please enter a nickname.": "Tik asseblief 'n noemnaam in.",
    "Nicknames can have at most 30 letters.": "'n Noemnaam kan hoogstens 30 letters hê.",
    "Use letters only (spaces, - and ' are fine). No numbers or symbols.":
      "Gebruik net letters (spasies, - en ' is reg). Geen syfers of simbole nie.",
    "Please choose a grade.": "Kies asseblief 'n graad.",
    "Please choose a picture.": "Kies asseblief 'n prent.",
    "Please choose a language.": "Kies asseblief 'n taal.",
    "Please choose the language subjects.": "Kies asseblief die taalvakke.",
    [CHOOSE_HOME_LANGUAGE]: "Kies asseblief die Huistaal wat u kind op skool neem.",
    "Please choose two art forms.": "Kies asseblief twee kunsvorme.",
    "PIN must be 4 digits": "Die PIN moet 4 syfers wees",
    "The two PINs are different.": "Die twee PIN's verskil.",
  },
};
export const childFormWords = (language: Language) => (language === "af" ? AF : EN);
