/**
 * LE1.09, LE7.18: with the intelligent homepage switch the website's Pizza Shop shows no
 * star-funded decorations, no star total, no stars for an order and no "double stars". The packed
 * game file is not changed: the website changes the copy it shows, and the server sends no stars
 * or decorations (game.ts, api.ts). The phone shows the packed game as it is.
 *
 * Both ways into the "Decor" sheet carry data-a="shop"; one of them is also the star counter.
 */
const HIDE = '<style data-calm>[data-a="shop"]{display:none!important}</style>';

/**
 * The game's own words about stars, and what the website says instead. decor.test.ts reads the
 * audited game and checks that each is still there exactly once and that none is left over.
 */
export const STAR_WORDS: [string, string][] = [
  // After an order: "+2" and a star.
  ["'</p><p>'+icon(5)+' +'+starNumber(Game.reward(s))+'</p>'+", "'</p>'+"],
  [
    "t('You earned '+starNumber(Game.reward(s))+' ★! Spend stars in the shop to decorate.','Jy het '+starNumber(Game.reward(s))+' ★ verdien! Gebruik sterre in die winkel om te versier.')",
    "t('This order is done.','Hierdie bestelling is klaar.')",
  ],
  ["Your stars and decorations are saved.", "Your shop is saved."],
  ["Jou sterre en versierings is gestoor.", "Jou winkel is gestoor."],
  // Help costs nothing, so it is not offered at the price of half a star.
  [" With help, this order earns half a star instead of one.", ""],
  [" Met hulp verdien hierdie bestelling ’n halwe ster in plaas van een.", ""],
  ["t('Use help','Gebruik hulp')+' · ½ '+icon(5)", "t('Use help','Gebruik hulp')"],
  ["+(s.orderAssisted?' · ½ ★':'')", ""],
  // Before the no-hints check.
  [" Do well and your order stars are doubled.", ""],
  [" As dit goed gaan, kry jy dubbel soveel bestelsterre.", ""],
  // After the check: how it really went, which the server says apart from any bonus.
  [
    '(check.bonus ? "<p>" + icon(5) + " +" + check.bonus + t(" bonus stars!", " bonussterre!") + "</p>"',
    '(check.passed ? "<p>" + t("Well done. You worked these out on your own.", "Mooi so. Jy het dit self uitgewerk.") + "</p>"',
  ],
  [
    '(before.bonus ? "<p>" + icon(5) + " +" + before.bonus + t(" bonus stars!", " bonussterre!") + "</p>"',
    '(before.passed ? "<p>" + t("Well done. You worked these out on your own.", "Mooi so. Jy het dit self uitgewerk.") + "</p>"',
  ],
  // When the connection drops.
  ["Stars will be added when the connection is back.", "There is no connection just now."],
  ["Jou sterre kom by wanneer die verbinding terug is.", "Daar is nou geen verbinding nie."],
];

export const withoutStars = (html: string) =>
  STAR_WORDS.reduce((h, [from, to]) => h.replace(from, () => to), html).replace(
    "</head>",
    () => `${HIDE}</head>`,
  );
