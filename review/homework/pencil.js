// Offline single-line reader for separated pencil strokes. Templates describe
// individual glyphs only. No expressions, answers or learner data in the model.
const strokes = {
  0: [
    "M11 2 C-2 0 -1 30 10 30 C23 30 20 1 11 2",
    "M8 1 C-1 6 0 31 12 29 C25 27 12 0 9 2",
  ],
  1: ["M9 1 L11 30", "M4 8 L10 1 L10 30", "M3 9 L10 1 L10 29 M2 29 H18"],
  2: ["M2 8 Q10 -5 17 5 Q23 11 2 29 L19 29", "M1 5 Q29 -7 4 24 L1 29 H19"],
  3: [
    "M1 4 Q23 -5 16 6 L7 14 Q29 17 6 30",
    "M2 5 C23 -8 21 12 9 14 C24 12 21 36 1 26",
    "M0 2 L18 1 L6 14 Q30 19 4 30",
  ],
  4: ["M13 1 L1 20 H19 M14 1 V30", "M5 1 L1 19 H19 M14 5 V30"],
  5: [
    "M19 2 C12 0 5 3 10 17 C23 9 21 39 1 22",
    "M17 1 Q6 1 7 17 C21 9 23 37 1 23",
    "M18 1 H4 L2 14 C20 5 26 31 8 30 L1 26",
    "M17 2 Q-1 -2 5 16 Q17 8 18 23 Q15 35 2 26",
  ],
  6: [
    "M16 1 C5 13 -3 31 11 29 C25 27 16 10 4 18",
    "M17 2 C-2 3 -3 33 12 29 C29 21 11 6 2 19",
  ],
  7: ["M1 2 H19 L6 30", "M1 2 H19 L7 30 M5 15 H19"],
  8: ["M10 14 C-14 0 35 -6 10 14 C-18 34 38 36 10 14"],
  9: [
    "M17 12 C2 29 -6 0 10 1 Q21 -1 15 30",
    "M17 12 C-1 30 -5 1 11 1 Q23 5 8 30",
  ],
  "×": ["M2 1 L18 29 M18 1 L2 29", "M1 5 L19 26 M19 5 L1 26"],
  "+": ["M10 2 V29 M0 15 H20"],
  "=": ["M0 7 H20 M0 23 H20"],
  "÷": ["M0 15 H20 M10 2 v1 M10 28 v1"],
};
const side = 22;
function shape(points) {
  const grid = new Uint8Array(side * side).fill(60);
  const ink = [];
  for (const [x, y] of points) {
    const k =
      1 + Math.round(x * (side - 3)) + side * (1 + Math.round(y * (side - 3)));
    if (grid[k]) ink.push(k);
    grid[k] = 0;
  }
  for (const dir of [1, -1]) {
    for (let i = 0; i < grid.length; i++) {
      const k = dir === 1 ? i : grid.length - 1 - i;
      grid[k] = Math.min(
        grid[k],
        (grid[k - dir] ?? 60) + 1,
        (grid[k - dir * side] ?? 60) + 1,
      );
    }
  }
  return { grid, ink };
}
let prototypes;
function glyphLibrary() {
  const c = document.createElement("canvas");
  c.width = 48;
  c.height = 70;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.lineWidth = 1.6;
  g.lineCap = "round";
  const out = [];
  for (const [symbol, paths] of Object.entries(strokes))
    for (const path of paths) {
      g.resetTransform();
      g.clearRect(0, 0, 48, 70);
      g.setTransform(2, 0, 0, 2, 4, 4);
      g.stroke(new Path2D(path));
      const data = g.getImageData(0, 0, 48, 70).data;
      const pts = [];
      for (let i = 0; i < 48 * 70; i++)
        if (data[4 * i + 3] > 100) pts.push([i % 48, Math.floor(i / 48)]);
      const xs = pts.map((p) => p[0]),
        ys = pts.map((p) => p[1]);
      const l = Math.min(...xs),
        t = Math.min(...ys),
        w = Math.max(...xs) - l,
        h = Math.max(...ys) - t;
      out.push([
        symbol,
        shape(pts.map(([x, y]) => [(x - l) / w, (y - t) / h])),
      ]);
    }
  return out;
}
function score(a, b) {
  return a.ink.reduce((s, k) => s + b.grid[k], 0) / a.ink.length;
}
// Count enclosed white regions away from the outside of the glyph.
// Two substantial loops are necessary for an 8. An open shape can abstain.
function loopCount({ grid }) {
  const seen = new Uint8Array(grid.length);
  let count = 0;
  for (let i = 0; i < grid.length; i++) {
    if (seen[i] || grid[i] === 0) continue;
    const todo = [i];
    seen[i] = 1;
    let outer = false;
    for (let j = 0; j < todo.length; j++) {
      const k = todo[j],
        x = k % side;
      if (x === 0 || x === side - 1 || k < side || k >= grid.length - side) {
        outer = true;
      }
      for (const next of [k - 1, k + 1, k - side, k + side]) {
        if (!seen[next] && grid[next] > 0) {
          seen[next] = 1;
          todo.push(next);
        }
      }
    }
    if (!outer && todo.length >= 8) count++;
  }
  return count;
}
function identify(pts, ratio) {
  if (ratio > 3.6) return "−";
  if (ratio < 0.17) return "1";
  const best = {};
  const loops = loopCount(shape(pts));
  for (const skew of [0, 0.16, -0.16]) {
    const adjusted = pts.map(([x, y]) => [x + skew * y, y]);
    let l = Infinity,
      r = -Infinity;
    for (const [x] of adjusted) {
      l = Math.min(l, x);
      r = Math.max(r, x);
    }
    const target = shape(adjusted.map(([x, y]) => [(x - l) / (r - l), y]));
    for (const [s, model] of (prototypes ??= glyphLibrary())) {
      const d = score(target, model) + score(model, target);
      best[s] = Math.min(best[s] ?? Infinity, d);
    }
  }
  if (
    loops < 2 &&
    best["8"] === Math.min(...Object.values(best)) &&
    best["5"] - best["8"] < 0.7
  )
    return "□";
  if (loops < 2) delete best["8"];
  if (loops >= 2 && best["8"] < 3.3) return "8";
  const [[s, d], [, next]] = Object.entries(best).sort((a, b) => a[1] - b[1]);
  return d < 3.3 && next - d > 0.16 ? s : "□";
}
function pencil({ pixels, w, h }, threshold = 130) {
  // Find connected strokes and discard isolated paper texture and page rims.
  const mask = new Uint8Array(w * h),
    queue = new Int32Array(w * h);
  for (let i = w; i < mask.length - w; i++) mask[i] = pixels[i] < threshold;
  const parts = [];
  for (let i = w; i < mask.length - w; i++) {
    if (!mask[i]) continue;
    let l = w,
      r = 0,
      t = h,
      b = 0,
      n = 1;
    mask[i] = 0;
    queue[0] = i;
    for (let j = 0; j < n; j++) {
      const k = queue[j],
        x = k % w,
        y = Math.floor(k / w);
      l = Math.min(l, x);
      r = Math.max(r, x);
      t = Math.min(t, y);
      b = Math.max(b, y);
      for (const u of [
        k - w - 1,
        k - w,
        k - w + 1,
        k - 1,
        k + 1,
        k + w - 1,
        k + w,
        k + w + 1,
      ]) {
        if (mask[u]) {
          queue[n++] = u;
          mask[u] = 0;
        }
      }
    }
    if (n >= 9 && r - l < w * 0.5 && b - t < h * 0.9) {
      parts.push({ l, r, t, b, ink: queue.slice(0, n) });
      if (parts.length > 1200) return null;
    }
  }
  const large = parts.filter(
    (p) =>
      p.b - p.t >= Math.max(12, h * 0.038) && p.ink.length >= (p.b - p.t) * 0.8,
  );
  if (large.length < 2 || large.length > 32) return null;
  const median = (a) => a.sort((x, y) => x - y)[Math.floor(a.length / 2)];
  const height = median(large.map((p) => p.b - p.t));
  const cy = median(large.map((p) => (p.b + p.t) / 2));
  // A long narrow mark at the page boundary may be a torn-up
  // edge. Require evidence that it continues above or below the row.
  function edge(p) {
    const width = p.r - p.l,
      mid = (p.l + p.r) / 2;
    if (width > height * 0.21 || Math.min(mid, w - mid) > height * 0.65)
      return false;
    return parts.some(
      (q) =>
        q !== p &&
        q.b - q.t > height * 0.5 &&
        q.r - q.l < height * 0.28 &&
        Math.abs((q.l + q.r) / 2 - mid) < height * 0.22 &&
        (q.b < p.t || q.t > p.b) &&
        Math.min(Math.abs(q.b - p.t), Math.abs(q.t - p.b)) < height * 0.35 &&
        (q.b > cy + height || q.t < cy - height),
    );
  }
  const band = parts
    .filter(
      (p) =>
        Math.abs((p.b + p.t) / 2 - cy) < height * 0.78 &&
        p.b - p.t < height * 1.9 &&
        p.ink.length > height * 0.23 &&
        !edge(p),
    )
    .sort((a, b) => a.l - b.l);
  const groups = [];
  for (const p of band) {
    let g = groups.at(-1);
    if (!g || p.l > g.r + height * 0.025) {
      g = { ...p, parts: [] };
      groups.push(g);
    }
    g.r = Math.max(g.r, p.r);
    g.t = Math.min(g.t, p.t);
    g.b = Math.max(g.b, p.b);
    g.parts.push(p);
  }
  if (groups.length < 3 || groups.length > 25) return null;
  const chars = groups.map((g) => {
    const width = g.r - g.l,
      gh = g.b - g.t;
    if (Math.max(width, gh) < height * 0.26 || width > height * 1.6) return "□";
    if (
      width < gh * 0.18 &&
      (gh > height * 1.43 ||
        gh < height * 0.53 ||
        Math.abs((g.b + g.t) / 2 - cy) > height * 0.42)
    )
      return "□";
    const points = [];
    for (const p of g.parts)
      for (const k of p.ink)
        points.push([
          ((k % w) - g.l) / Math.max(1, width),
          (Math.floor(k / w) - g.t) / Math.max(1, gh),
        ]);
    return identify(points, width / Math.max(1, gh));
  });
  const text = chars.join("");
  if (!/\d/.test(text) || !/[+×÷−=]/.test(text) || /=.|□.*□.*□/.test(text))
    return null;
  return text.replace(/([+×÷−=])/g, " $1 ").trim();
}
