// One coordinate system for native points and browser CSS pixels.
// Artwork extends through system insets. Only interactive frames respect them.
// Child touch targets (calendar, bottom navigation) never drop below 48 (WUI6R).
const destinations = ["practice", "exams", "homework", "world", "plan", "club"];
function horizon(width, height, inset = { top: 0, bottom: 0, left: 0, right: 0 }) {
  const box = (left, top, width, height) => ({ left, top, width, height });
  const w = width - inset.left - inset.right,
    h = height - inset.top - inset.bottom;
  const wide = w >= h * 0.95 && w >= 460;
  const cx = inset.left + w / 2;
  const rail = Math.round(height * (wide ? 0.384 : 0.308));
  const pad = Math.max(5, Math.min(w, h) * 0.016);
  const navH = Math.min(84, Math.max(48, h * 0.076));
  const navW = Math.min(w - 2 * pad, 1100, wide ? h * 1.55 : w);
  const nav = box(cx - navW / 2, height - inset.bottom - pad - navH, navW, navH);
  const start = rail + height * (wide ? 0.047 : 0.027);
  const area = nav.top - pad - start;
  const gap = Math.min(22, Math.max(4, area * 0.024));
  const calH = Math.min(114, Math.max(48, area * (wide ? 0.25 : 0.14)));
  const boardH = wide ? Math.min(area - gap - calH, w * 0.19) : Math.min(area * 0.32, w * 0.34);
  const boardW = Math.min(w * 0.94, boardH * 3.1, wide ? w * 0.415 : w);
  const gridH = wide ? area : area - boardH - calH - gap * 2;
  const gridLimit = wide ? Math.min(w * 0.54, w - boardW - 2 * (gap + pad)) : w * 0.96;
  const tileW = Math.min((gridLimit - 2 * gap) / 3, (gridH - gap) * (gridH < 140 ? 0.84 : 0.72));
  const tileH = Math.min((gridH - gap) / 2, tileW * 1.07);
  const gridW = tileW * 3 + 2 * gap;
  const boardX = wide ? cx - (boardW + gridW + gap * 2) / 2 : cx - boardW / 2;
  const gridX = wide ? boardX + boardW + gap * 2 : cx - gridW / 2;
  const gridY = (wide ? start : start + boardH + gap) + (gridH - 2 * tileH - gap) / 2;
  const mission = box(
    boardX,
    start + (wide ? (area - boardH - gap - calH) / 2 : 0),
    boardW,
    boardH,
  );
  const calendar = box(
    boardX,
    wide ? mission.top + boardH + gap : nav.top - pad - calH,
    boardW,
    calH,
  );
  const tiles = destinations.map((_, i) =>
    box(gridX + (i % 3) * (tileW + gap), gridY + Math.floor(i / 3) * (tileH + gap), tileW, tileH),
  );
  const logoH = Math.min(105, Math.max(36, rail * 0.2), w * 0.17);
  const logo = box(inset.left + pad, inset.top + pad, logoH * 2.55, logoH);
  const controlW = Math.min(160, Math.max(94, w * 0.18));
  const control = box(
    width - inset.right - pad - controlW,
    inset.top + pad,
    controlW,
    Math.max(44, logoH * 0.8),
  );
  const signW = Math.min(
    w * (wide ? 0.36 : 0.6),
    rail * 1.32,
    wide ? Infinity : (rail - control.top - control.height) * 1.48,
  );
  const sign = box(
    cx + w * (wide ? 0.105 : 0.212) - signW / 2,
    wide ? inset.top : control.top + control.height - 2,
    signW,
    signW * 0.5,
  );
  const buddyH = Math.min(
    w * (wide ? 0.29 : 0.44),
    rail - (wide ? inset.top + pad : logo.top + logo.height + 10),
  );
  const buddy = box(
    cx - w * (wide ? 0.225 : 0.247) - buddyH * 0.54,
    rail - buddyH,
    buddyH * 1.08,
    buddyH,
  );
  // Anchor the rail while cropping extra scenery on tall or square screens.
  const artH = Math.max(height, Math.min(height * 1.32, width * (wide ? 0.563 : 2.11)));
  const artW = Math.max(width, artH * (wide ? 1.777 : 0.474));
  const backdrop = box(
    (width - artW) / 2,
    Math.min(0, Math.max(height - artH, rail - artH * (wide ? 361 / 941 : 562 / 1823))),
    artW,
    artH,
  );
  return { wide, rail, backdrop, logo, control, sign, buddy, mission, calendar, tiles, nav };
}
module.exports = { horizon, destinations };
