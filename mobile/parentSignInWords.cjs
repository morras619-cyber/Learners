/**
 * The words of the parent's sign-in on the phone (#83): [English, Afrikaans]. DRAFT, for the
 * founder and a first-language Afrikaans reader (open question 432). The website's page has its own
 * (src/i18n/parent/phone-sign-in.ts); "For parents" is the same words there.
 */
const SIGN_IN_WORDS = [
  {
    title: "For parents",
    how: "Log in on the website. It shows you a code to type here.",
    open: "Open the website",
    code: "Your code",
    enter: "Open the parent area",
    again: "Start again",
    close: "Close",
    otherLanguage: "Wys in Afrikaans",
    ended: "The parent area is closed. Sign in again to open it.",
    errors: {
      bad_code: "That code is not right. Please check it.",
      not_found: "That code no longer works. Please start again.",
      not_available: "The parent area is not switched on yet.",
      busy: "Please try again in a few minutes.",
      other: "We could not connect. Please try again.",
    },
  },
  {
    title: "Vir ouers",
    how: "Meld op die webwerf aan. Dit wys vir u 'n kode om hier in te tik.",
    open: "Maak die webwerf oop",
    code: "U kode",
    enter: "Maak die ouerarea oop",
    again: "Begin weer",
    close: "Maak toe",
    otherLanguage: "Show in English",
    ended: "Die ouerarea is toe. Meld weer aan om dit oop te maak.",
    errors: {
      bad_code: "Daardie kode is nie reg nie. Kyk asseblief weer.",
      not_found: "Daardie kode werk nie meer nie. Begin asseblief weer.",
      not_available: "Die ouerarea is nog nie aangeskakel nie.",
      busy: "Probeer asseblief oor 'n paar minute weer.",
      other: "Ons kon nie koppel nie. Probeer asseblief weer.",
    },
  },
];
module.exports = { SIGN_IN_WORDS };
