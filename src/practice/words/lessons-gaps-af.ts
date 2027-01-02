/**
 * DRAFT Afrikaans lessons for the small words of kinds-gaps.ts, not yet read by a teacher or a
 * first-language reviewer. Where Afrikaans has only two or three such words, the example's answer
 * can also be a child's answer.
 */
import { card, mixed, tell, tryOut, type WordLesson } from "./lesson";

const place: WordLesson = {
  kind: "place-word",
  band: "4-7",
  prompt: "Die besem staan ___ die oop deur.",
  steps: [
    tell(
      "'n Voorsetsel kan sê waar iets is. Soek eers albei dinge in die sin.",
      "[die besem] ___ [die oop deur]",
    ),
    tryOut(
      "Die deur steek die besem weg. Watter woord pas?",
      [
        card("agter", true, "Die deur is voor, daarom sien jy nie die besem nie."),
        card("bokant", false, "Dan sou die besem hoër as die deur hang."),
        card("voor", false, "Dan staan die besem voor die deur en jy sou dit sien."),
      ],
      "Die besem staan ___ die oop deur.",
    ),
    tell(
      "Beweeg iets? Sien dan die hele pad voor jou.",
      "[teen] die bult [op]",
      "[met] die pad [langs]",
      "[uit] die sak [uit]",
    ),
    tell("Nou jy. Stel jou albei dinge voor. Watter woord pas by die prent?"),
  ],
};
const own: WordLesson = {
  kind: "own-word",
  band: "4-7",
  prompt: "Dit is ons bal. Die bal is ___.",
  steps: [
    tell(
      "Kyk net ná die gaping. Staan daar 'n ding, of niks?",
      "Dit is ons [bal].",
      "Die bal is ___.",
    ),
    tryOut(
      "Daar kom niks ná die gaping nie. Wat kan alleen staan?",
      [
        card("ons s'n", true, "'Ons s'n' kan alleen staan. Dit beteken: ons bal."),
        card("ons", false, "Ons wat? Hierdie woord soek 'n ding ná hom: ons bal."),
        card("vir ons", false, "Dit sê wie iets kry, nie aan wie dit behoort nie."),
      ],
      "Die bal is ___.",
    ),
    tell(
      "Twee groepe woorde sê aan wie iets behoort.",
      "met 'n ding: my, jou, sy, haar, ons, julle, hulle",
      "alleen: myne, joune, syne, hare",
      "ook alleen: ons s'n, julle s'n, hulle s'n",
    ),
    tell("Nou jy. Aan wie behoort dit? Staan daar 'n ding ná die gaping?"),
  ],
};
const point: WordLesson = {
  kind: "point-word",
  band: "4-7",
  prompt: "___ boom ver op die berg is honderd jaar oud.",
  steps: [
    tell("Vra: is dit naby my of ver van my af?", "naby → hierdie", "ver → daardie"),
    tryOut(
      "Watter leidraad kry jy in die sin?",
      [
        card("Die boom is ver.", true, "'Ver op die berg' sê dit vir jou. Dan sê ons 'daardie'."),
        card("Die boom is naby.", false, "Naby sou wees: hier langs my. Lees weer waar dit staan."),
      ],
      "___ boom ver op die berg is honderd jaar oud.",
    ),
    tell(
      "Klein woordjies wys of iets naby of ver is.",
      "hier, voor my → naby",
      "daar, anderkant → ver",
    ),
    tell("Nou jy. Is dit naby of ver? Watter woord sê dit vir jou?"),
  ],
};
const who: WordLesson = {
  kind: "who-which",
  band: "4-7",
  prompt: "Die kind ___ skoen weg is, huil.",
  steps: [
    tell(
      "Die gaping wys terug na die woord net daarvoor. Watter woord is dit hier?",
      "Die [kind] ___ skoen weg is, huil.",
    ),
    tryOut(
      "Kyk nou ná die gaping. Wat is weg?",
      [
        card("iets van die kind", true, "Die skoen behoort aan die kind. Dan sê ons 'wie se'."),
        card("die kind self", false, "Die kind is hier en huil. Net die skoen is weg."),
      ],
      "Die kind ___ skoen weg is, huil.",
    ),
    tell(
      "Kies só:",
      "die mens, dier of ding self → wat",
      "iets wat aan iemand behoort → wie se",
      "'n mens ná 'met', 'vir', 'by' of 'van' → wie",
    ),
    tell(
      "Nou jy. Wat staan net voor die gaping? Noem die volgende woord iets wat daaraan behoort?",
    ),
  ],
};
const alike: WordLesson = {
  kind: "sounds-alike",
  band: "4-7",
  prompt: "Ons ___ vandag Ouma se verjaardag.",
  steps: [
    tell(
      "Homofone klink dieselfde, dus kan jou ore nie kies nie. Die betekenis moet vir jou kies.",
      "[v]ier",
      "[f]ier",
    ),
    tryOut(
      "Sê wat elkeen beteken. Watter betekenis pas?",
      [
        card("vier", true, "Om te vier is om fees te hou. Dit doen ons op 'n verjaardag."),
        card("fier", false, "Fier beteken trots. Die gaping soek iets wat ons doen."),
      ],
      "Ons ___ vandag Ouma se verjaardag.",
    ),
    tell("Dink aan 'n langer woord uit dieselfde familie. Dit help jou onthou.", "fees[vier]"),
    tell("Nou jy. Wat beteken elke woord? Gebruik elkeen in 'n ander sin. Watter een pas hier?"),
  ],
};
const askWord: WordLesson = {
  kind: "ask-word",
  band: "4-7",
  prompt: "___ is jy laat? Omdat die bus gebreek het.",
  steps: [
    tell(
      "'n Vraagwoord wys wat jy wil weet. Die antwoord verklap dit ook.",
      "___ is jy laat?",
      "[Omdat] die bus gebreek het.",
    ),
    tryOut("Wat gee hierdie antwoord?", [
      card("'n rede", true, "'Omdat' gee 'n rede. Ons vra vir 'n rede met 'hoekom'."),
      card("'n plek", false, "'n Plek sou wees: by die bushalte. Daarvoor vra ons 'waar'."),
      card("'n mens", false, "'n Mens sou wees: Pa. Daarvoor vra ons 'wie'."),
    ]),
    tell(
      "Is daar nie 'n antwoord nie? Kyk waaroor die vraag gaan.",
      "'n mens → wie, 'n ding → wat",
      "'n plek → waar, 'n tyd → wanneer",
      "kies uit 'n paar → watter",
      "die eienaar → wie (wie se)",
      "die gereedskap → waarmee",
    ),
    tell("Nou jy. Wat wil jy met hierdie vraag uitvind?"),
  ],
};
const time: WordLesson = {
  kind: "time-helper",
  band: "4-7",
  prompt: "Eergister ___ ons gewerk.",
  steps: [
    tell(
      "Soek eers 'n woord wat sê wanneer. Is daar nie een nie? Kyk dan na die laaste werkwoord.",
      "[Eergister] ___ ons gewerk.",
    ),
    tryOut("Wanneer is eergister?", [
      card("Dit is verby.", true, "Dit was twee dae gelede. Vir wat verby is, sê ons 'het'."),
      card("Dit moet nog kom.", false, "Dit sou oormôre wees. Daarvoor sê ons 'sal'."),
      card("Dit is nou.", false, "Dan is ons nog besig: ons werk nou."),
    ]),
    tell(
      "Die laaste werkwoord gee meestal nog 'n leidraad.",
      "Ons het [ge]werk.",
      "Ons sal [werk].",
    ),
    tell("Nou jy. Is dit verby, of moet dit nog kom? Kyk ook na die laaste werkwoord."),
  ],
};

export const GAP_LESSONS_AF: WordLesson[] = mixed([place, own, point, who, alike, askWord, time]);
