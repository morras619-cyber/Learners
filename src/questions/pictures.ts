/**
 * Picture-words for Grades 1-3 language questions (Stage 35): a child who cannot read yet taps
 * a picture ("Which one starts with b?"). Each picture is an emoji from the phone's own font,
 * so nothing is downloaded.
 *
 * Rules for this list (a teacher checks it, see the Stage 35 review sheet):
 * - each picture has one clear name a South African six-year-old would use;
 * - the word is spelled the South African (British) way;
 * - only emoji that phones have had for years (Unicode 12, 2019, or older);
 * - left out on purpose: pictures South African children call something else (the minibus is
 *   a "taxi", the trainer a "takkie", the corn cob a "mealie", the gift a "present", the coat a
 *   "jacket", the turtle looks like a tortoise) or that look like another animal (ox, wolf).
 * A question may only use pictures from this list: the file checks refuse any other word.
 */
export const PICTURES = {
  // a
  ant: "🐜",
  apple: "🍎",
  axe: "🪓",
  // b
  ball: "⚽",
  banana: "🍌",
  bat: "🦇",
  bear: "🐻",
  bed: "🛏️",
  bee: "🐝",
  bell: "🔔",
  bike: "🚲",
  bird: "🐦",
  book: "📖",
  box: "📦",
  bread: "🍞",
  bus: "🚌",
  // c
  cake: "🎂",
  car: "🚗",
  carrot: "🥕",
  cat: "🐈",
  clock: "🕰️",
  cow: "🐄",
  crab: "🦀",
  // d
  dog: "🐕",
  dolphin: "🐬",
  door: "🚪",
  drum: "🥁",
  duck: "🦆",
  // e
  egg: "🥚",
  elephant: "🐘",
  // f
  fire: "🔥",
  fish: "🐟",
  flag: "🚩",
  flower: "🌸",
  foot: "🦶",
  fox: "🦊",
  frog: "🐸",
  // g
  girl: "👧",
  glasses: "👓",
  goat: "🐐",
  grapes: "🍇",
  guitar: "🎸",
  // h
  hand: "✋",
  hat: "🎩",
  heart: "❤️",
  hippo: "🦛",
  horse: "🐎",
  house: "🏠",
  // j
  jeans: "👖",
  juice: "🧃",
  // k
  kangaroo: "🦘",
  key: "🔑",
  kite: "🪁",
  // l
  leaf: "🍃",
  lemon: "🍋",
  lion: "🦁",
  // m
  mango: "🥭",
  map: "🗺️",
  milk: "🥛",
  monkey: "🐒",
  moon: "🌙",
  mouse: "🐁",
  // n
  net: "🥅",
  nose: "👃",
  // o
  octopus: "🐙",
  orange: "🍊",
  // p
  pear: "🍐",
  pen: "🖊️",
  pencil: "✏️",
  penguin: "🐧",
  pig: "🐖",
  pineapple: "🍍",
  pizza: "🍕",
  plane: "✈️",
  // r
  rabbit: "🐇",
  rain: "🌧️",
  rat: "🐀",
  ring: "💍",
  rocket: "🚀",
  rose: "🌹",
  // s
  snail: "🐌",
  snake: "🐍",
  socks: "🧦",
  spider: "🕷️",
  spoon: "🥄",
  star: "⭐",
  sun: "☀️",
  swan: "🦢",
  // t
  tent: "⛺",
  tiger: "🐅",
  tomato: "🍅",
  tooth: "🦷",
  train: "🚆",
  tree: "🌳",
  // u
  umbrella: "☂️",
  // v
  violin: "🎻",
  volcano: "🌋",
  // w
  watch: "⌚",
  web: "🕸️",
  whale: "🐋",
  // y
  "yo-yo": "🪀",
  // z
  zebra: "🦓",
  // sh, ch, th
  cheese: "🧀",
  cherries: "🍒",
  chicken: "🐔",
  chips: "🍟",
  sheep: "🐑",
  shell: "🐚",
  ship: "🚢",
  thumb: "👍",
  // more for rhymes and blends
  chair: "🪑",
  crown: "👑",
  ten: "🔟",
  snowman: "⛄",
  // Stage 36 (English FAL themes and sounds). Left out: "mom"/"dad" (any grown-up could be
  // anyone's parent), "mad"/"grumpy" (one face, many names), "cup" (looks like coffee).
  // feelings
  happy: "😀",
  sad: "😢",
  angry: "😠",
  scared: "😨",
  // people and family
  baby: "👶",
  boy: "👦",
  grandmother: "👵",
  grandfather: "👴",
  // body
  ear: "👂",
  eye: "👁️",
  leg: "🦵",
  // clothes
  shirt: "👕",
  dress: "👗",
  cap: "🧢",
  scarf: "🧣",
  gloves: "🧤",
  shorts: "🩳",
  tie: "👔",
  boot: "👢",
  // food
  pie: "🥧",
  potato: "🥔",
  watermelon: "🍉",
  sandwich: "🥪",
  chocolate: "🍫",
  sweets: "🍬",
  // school and home
  bag: "🎒",
  scissors: "✂️",
  ruler: "📏",
  crayon: "🖍️",
  bin: "🗑️",
  tin: "🥫",
  pin: "📌",
  pan: "🍳",
  bath: "🛁",
  brick: "🧱",
  phone: "📱",
  six: "6️⃣",
  clap: "👏",
  // weather
  cloud: "☁️",
  snow: "❄️",
  rainbow: "🌈",
} as const satisfies Record<string, string>;

export type PictureWord = keyof typeof PICTURES;
export const isPictureWord = (w: string): w is PictureWord => Object.hasOwn(PICTURES, w);
