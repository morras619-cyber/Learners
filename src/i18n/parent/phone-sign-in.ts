/** The words of the parent's sign-in on the phone app (#83). The Afrikaans is a DRAFT (question 432). */
import type { Language } from "../languages";

const EN = {
  title: "Open your parent area on your phone",
  start: "Did you just tap “For parents” in the Wraggies app? Then type your password.",
  notYou: "If you did not, or if you want to stop, log out here.",
  password: "Your password",
  stay: "Keep me logged in on this browser too",
  stayHint: "Leave this empty on a phone your child also uses.",
  show: "Show my code",
  busy: "Checking...",
  code: "Your code",
  type: "Go back to the Wraggies app and type this code there. It works once, for 10 minutes.",
  secret: "Never give this code to anyone. Wraggies never asks for it by phone or message.",
  logOut: "Log out of this browser",
  loggedOut: "You are now logged out in this browser.",
  gone: "This page is too old. Go back to the Wraggies app and tap “For parents” again.",
  wrong: "That password is not right. Please try again.",
  tooMany: "Too many tries. Please wait 15 minutes.",
  open: "Your parent area is open on a phone.",
  close: "Close it on all phones",
};
export type PhoneSignInWords = typeof EN;

const AF: PhoneSignInWords = {
  title: "Maak die oorsig vir ouers op u foon oop",
  start: "Het u nou net op “Vir ouers” in die Wraggies-app getik? Tik dan u wagwoord in.",
  notYou: "As dit nie u was nie, of as u wil ophou, meld hier af.",
  password: "U wagwoord",
  stay: "Hou my ook in hierdie blaaier aangemeld",
  stayHint: "Los dit leeg op 'n foon wat u kind ook gebruik.",
  show: "Wys my kode",
  busy: "Ons kyk gou...",
  code: "U kode",
  type: "Gaan terug na die Wraggies-app en tik hierdie kode daar in. Die kode werk net een keer, en net vir 10 minute.",
  secret:
    "Moet nooit hierdie kode vir iemand gee nie. Wraggies vra dit nooit per foon of boodskap nie.",
  logOut: "Meld in hierdie blaaier af",
  loggedOut: "U is nou in hierdie blaaier afgemeld.",
  gone: "Hierdie bladsy is te oud. Gaan terug na die Wraggies-app en tik weer op “Vir ouers”.",
  wrong: "Daardie wagwoord is nie reg nie. Probeer asseblief weer.",
  tooMany: "U het te veel keer probeer. Wag asseblief 15 minute.",
  open: "U ouerarea is op 'n foon oop.",
  close: "Maak dit op alle fone toe",
};
export const phoneSignInWords = (l: Language) => (l === "af" ? AF : EN);
