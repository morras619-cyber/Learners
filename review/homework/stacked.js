// Two stacked, single-digit fractions with one central operator. Detect
// the arrangement before interpreting any digits or assigning a topic.
function stacked({ pixels, w, h }) {
  const solid = new Uint8Array(pixels.length);
  for (let i = w + 1; i < pixels.length - w - 1; i++) {
    if (pixels[i] >= 142) continue;
    let neighbours = 0;
    for (let dy = -w; dy <= w; dy += w)
      for (let dx = -1; dx <= 1; dx++)
        if (pixels[i + dy + dx] < 142) neighbours++;
    solid[i] = neighbours >= 5;
  }
  const cols = new Uint32Array(w);
  const ink = (x, y) => solid[y * w + x];
  for (let i = 0; i < pixels.length; i++) if (solid[i]) cols[i % w]++;
  const spans = [];
  const gap = Math.max(3, Math.round(w * 0.009));
  for (let x = 0; x < w; x++) {
    if (cols[x] < Math.max(3, h * 0.002)) continue;
    const prev = spans.at(-1);
    if (!prev || x - prev.r > gap) spans.push({ l: x, r: x });
    else prev.r = x;
  }
  const groups = spans.filter((s) => s.r - s.l > Math.max(6, w * 0.018));
  if (groups.length !== 3) return null;

  function bounds({ l, r }, start = 0, end = h) {
    let left = w,
      right = -1,
      top = h,
      bottom = -1;
    const points = [];
    for (let y = Math.max(0, start); y < Math.min(h, end); y++) {
      for (let x = l; x <= r; x++) {
        if (!ink(x, y)) continue;
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
        points.push([x, y]);
      }
    }
    return {
      left,
      right,
      top,
      bottom,
      width: right - left + 1,
      height: bottom - top + 1,
      points,
    };
  }
  function read(box, allowed) {
    if (box.width < 2 || box.height < 2 || box.points.length < 10) return "□";
    const pts = box.points.map(([x, y]) => [
      (x - box.left) / (box.width - 1),
      (y - box.top) / (box.height - 1),
    ]);
    const glyph = identify(pts, box.width / box.height);
    return allowed.includes(glyph) ? glyph : "□";
  }
  function fraction(span) {
    const all = bounds(span);
    if (
      all.height < all.width * 0.9 ||
      all.height > all.width * 4.5 ||
      all.height < 36
    )
      return null;
    const radius = Math.max(2, Math.round(all.width * 0.045));
    let bar = -1,
      score = 0;
    // Prefer a long horizontal stroke near the middle over a digit's foot.
    for (
      let y = all.top + Math.floor(0.29 * all.height);
      y < all.bottom - 0.28 * all.height;
      y++
    ) {
      let covered = 0,
        density = 0;
      for (let x = span.l; x <= span.r; x++) {
        let found = false;
        for (let j = -radius; j <= radius; j++) {
          if (ink(x, y + j)) {
            found = true;
            density += 1 - Math.abs(j) / (radius + 1);
          }
        }
        if (found) covered++;
      }
      if (covered < all.width * 0.74) continue;
      const rank =
        covered +
        density / (radius * 4) -
        Math.abs(y - (all.top + all.bottom) / 2) * 0.25;
      if (rank > score) {
        score = rank;
        bar = y;
      }
    }
    if (bar < 0) return null;
    const top = bounds(span, all.top, bar - radius - 1);
    const bottom = bounds(span, bar + radius + 2, all.bottom + 1);
    if (
      [top, bottom].some(
        (b) => b.height < all.height * 0.19 || b.width > 1.4 * b.height,
      )
    )
      return null;
    return {
      bar,
      height: all.height,
      values: [top, bottom].map((b) => read(b, "0123456789")),
    };
  }
  const a = fraction(groups[0]),
    b = fraction(groups[2]);
  if (!a || !b) return null;
  const size = Math.max(a.height, b.height);
  if (
    Math.abs(a.bar - b.bar) > size * 0.22 ||
    Math.min(a.height, b.height) < size * 0.5
  )
    return null;
  const mid = bounds(groups[1]);
  if (
    Math.abs((mid.top + mid.bottom - a.bar - b.bar) / 2) > size * 0.18 ||
    mid.height > size * 0.64 ||
    mid.width > size * 0.85
  )
    return null;
  const sign = read(mid, "+−×÷");
  if ([...a.values, ...b.values].filter((x) => x === "□").length > 2)
    return null;
  return a.values.join("/") + " " + sign + " " + b.values.join("/");
}
