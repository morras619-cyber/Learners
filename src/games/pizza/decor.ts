/**
 * LE7.18: with the intelligent homepage switch the Pizza Shop shows no star-funded decorations.
 * The packed game file is not changed: the website adds this one style rule to the copy it shows,
 * and the server sends no decorations (game.ts). Both ways into the "Decor" sheet carry
 * data-a="shop"; one of them is also the star counter, so no XP total is shown either.
 */
const HIDE = '<style data-calm>[data-a="shop"]{display:none!important}</style>';

export const withoutDecor = (html: string) => html.replace("</head>", `${HIDE}</head>`);
