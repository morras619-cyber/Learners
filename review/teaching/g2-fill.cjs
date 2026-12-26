// A1 (founder, 21 December 2026: "Why isn't it full screen?"). Astra's G2 scene is a fluid CSS
// layout; g2-scene.json holds its boxes measured at one size per view. A screen whose shape
// differs from that size used to get plain bands at the sides (or top and bottom). Here the
// scene grows to the screen's shape instead:
//   - the chalkboard takes up the extra room (it is the elastic part), as do the sky, desk and
//     desk lip bands that run alongside it;
//   - the teacher, speech bubble, read-aloud button, wordmark and close button keep their size
//     and move with the stretch at their own place (the teacher with the desk lip, so it stays
//     standing behind the desk; the read-aloud button with its bubble);
//   - the scale (k) is the same as before, so text, pictures and touch targets keep their size.
// A screen far from the design shape grows the scene by at most MAX_GROW of the design size in
// each direction; anything beyond that is still banded, so nothing gets absurdly wide.
// Pure: no React, no measuring.
const MAX_GROW = 0.35;

/** A function moving a coordinate on one axis: the board's span [a, b] stretches by d. */
function stretch(a, b, d) {
  const span = b - a;
  return (c) => (c <= a ? c : c >= b ? c + d : c + (d * (c - a)) / span);
}

/**
 * The geometry `g` grown to fill a screen of sw x sh, and the scale k to draw it at.
 * Returns { g, k, grow: { w, h } } (grow in design units).
 */
function fillScreen(g, sw, sh) {
  const k = Math.min(sw / g.w, sh / g.h);
  if (!(k > 0)) return { g, k: 1, grow: { w: 0, h: 0 } };
  const dw = Math.max(0, Math.min(sw / k - g.w, g.w * MAX_GROW));
  const dh = Math.max(0, Math.min(sh / k - g.h, g.h * MAX_GROW));
  if (dw < 0.5 && dh < 0.5) return { g, k, grow: { w: 0, h: 0 } };
  const X = stretch(g.slate.x, g.slate.x + g.slate.w, dw);
  const Y = stretch(g.slate.y, g.slate.y + g.slate.h, dh);
  const band = (b) => ({ ...b, x: X(b.x), y: Y(b.y), w: X(b.x + b.w) - X(b.x), h: Y(b.y + b.h) - Y(b.y) });
  const shift = (b, mx, my) => ({ ...b, x: b.x + mx, y: b.y + my });
  const moveX = (b) => X(b.x + b.w / 2) - (b.x + b.w / 2);
  const moveY = (b) => Y(b.y + b.h / 2) - (b.y + b.h / 2);
  const heroY = Y(g.lip.y) - g.lip.y;
  // The bubble speaks for the teacher: it keeps its height beside the teacher.
  const bubbleX = moveX(g.bubble);
  const bubbleY = heroY;
  return {
    k,
    grow: { w: dw, h: dh },
    g: {
      ...g,
      w: g.w + dw,
      h: g.h + dh,
      sky: band(g.sky),
      desk: band(g.desk),
      lip: band(g.lip),
      slate: band(g.slate),
      hero: shift(g.hero, moveX(g.hero), heroY),
      bubble: shift(g.bubble, bubbleX, bubbleY),
      sound: shift(g.sound, bubbleX, bubbleY),
      logo: shift(g.logo, moveX(g.logo), moveY(g.logo)),
      exit: shift(g.exit, moveX(g.exit), moveY(g.exit)),
    },
  };
}

module.exports = { MAX_GROW, fillScreen };
