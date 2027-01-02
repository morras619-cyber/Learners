/** The words of "Link a child's phone" (LE8.25). The Afrikaans is a DRAFT (open question 432). */
import type { Language } from "../languages";

const EN = {
  intro:
    "Your child can use Wraggies on their own phone without your email or password. You show a one-time code here; their phone shows only the children you choose, and each child still types their PIN.",
  who: "Who will use this phone?",
  whoHint: "Tick one child for their own phone, or several for a shared tablet.",
  making: "Making the code...",
  show: "Show the code",
  open: "On your child's phone, open the Wraggies Kids page and either:",
  camera: "point the phone's camera at this QR code and open the link, or",
  type: 'tap "I have a code" and type the code below.',
  qr: "QR code that links your child's phone",
  code: "Code",
  until: (time: string) =>
    `The code works once, until ${time}. Only show it to your child. Their phone will show only the children you ticked.`,
  done: "Done",
  /** What the server says (phones/actions.ts), in English. */
  errors: {} as Record<string, string>,
};
export type LinkPhoneWords = typeof EN;

const AF: LinkPhoneWords = {
  intro:
    "U kind kan Wraggies op 'n eie foon gebruik sonder u e-posadres of wagwoord. U kry hier 'n eenmalige kode. Daardie foon wys net die kinders wat u kies, en elke kind tik steeds 'n eie PIN in.",
  who: "Wie gaan hierdie foon gebruik?",
  whoHint:
    "Merk een kind as die foon net vir daardie kind is, of meer as een as julle 'n tablet deel.",
  making: "Ons maak die kode...",
  show: "Wys die kode",
  open: "Maak die Wraggies Kids-bladsy op u kind se foon oop, en doen dan een van die volgende:",
  camera: "rig die foon se kamera op hierdie QR-kode en maak die skakel oop, of",
  // The child's button is in the child's own language: "I have a code" / "Ek het 'n kode".
  type: 'tik op "Ek het \'n kode" en tik die kode hieronder in.',
  qr: "QR-kode wat u kind se foon koppel",
  code: "Kode",
  until: (time) =>
    `Die kode werk een keer, tot ${time}. Wys dit net vir u kind. Die foon sal net die kinders wys wat u gemerk het.`,
  done: "Klaar",
  errors: {
    "You have made many codes in the last hour. Please try again later.":
      "U het in die laaste uur baie kodes gemaak. Probeer asseblief later weer.",
    "Please tick at least one child.": "Merk asseblief ten minste een kind.",
  },
};
export const linkPhoneWords = (language: Language) => (language === "af" ? AF : EN);
