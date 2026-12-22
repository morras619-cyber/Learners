// Remove broad shadows using a local mean. Estimate small camera roll from
// horizontal ink concentration, leaving sparse or ambiguous images alone.
function normalize(rgba, w, h) {
  const pixels = new Uint8Array(w * h),
    sum = new Uint32Array((w + 1) * (h + 1));
  const stride = w + 1;
  for (let y = 0, i = 0; y < h; y++) {
    let row = 0;
    for (let x = 0; x < w; x++, i++) {
      pixels[i] =
        (rgba[i * 4] * 3 + rgba[i * 4 + 1] * 6 + rgba[i * 4 + 2]) / 10;
      row += pixels[i];
      sum[(y + 1) * stride + x + 1] = sum[y * stride + x + 1] + row;
    }
  }
  const points = [];
  const margin = 24;
  for (let y = 0, i = 0; y < h; y++) {
    const t = Math.max(margin, y - 42),
      b = Math.min(h - margin, y + 43);
    for (let x = 0; x < w; x++, i++) {
      if (x < margin || y < margin || x >= w - margin || y >= h - margin) {
        pixels[i] = 255;
        continue;
      }
      const l = Math.max(margin, x - 42),
        r = Math.min(w - margin, x + 43);
      const avg =
        (sum[b * stride + r] -
          sum[b * stride + l] -
          sum[t * stride + r] +
          sum[t * stride + l]) /
        ((b - t) * (r - l));
      pixels[i] = Math.min(255, Math.max(0, (pixels[i] - avg + 90) * 3.8));
      if (
        pixels[i] < 100 &&
        x % 4 === 0 &&
        y % 2 === 0 &&
        points.length < 80000
      )
        points.push(x, y);
    }
  }
  let best = 0,
    flat = 0,
    angle = 0;
  for (let a = -24; a <= 24; a++) {
    const bins = new Uint32Array(h + w),
      slope = Math.tan((a * Math.PI) / 720);
    let score = 0;
    for (let i = 0; i < points.length; i += 2)
      score += bins[
        Math.floor((points[i + 1] + w / 2 - points[i] * slope) / 3)
      ]++;
    if (!a) flat = score;
    if (score > best) {
      angle = (a * Math.PI) / 720;
      best = score;
    }
  }
  if (points.length < 500 || !angle || best < flat * 1.1)
    return { pixels, w, h };
  const cos = Math.cos(angle),
    sin = Math.sin(angle);
  const W = Math.ceil(w * cos + h * Math.abs(sin)),
    H = Math.ceil(h * cos + w * Math.abs(sin));
  const dst = new Uint8Array(W * H).fill(255);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const u = Math.floor((x - W / 2) * cos - (y - H / 2) * sin + w / 2);
      const v = Math.floor((x - W / 2) * sin + (y - H / 2) * cos + h / 2);
      if (u >= 0 && u < w && v >= 0 && v < h)
        dst[y * W + x] = pixels[v * w + u];
    }
  return { pixels: dst, w: W, h: H };
}
