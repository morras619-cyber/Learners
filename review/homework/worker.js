// One disposable WASM instance per scan. No URL loads or persistent caches.
onmessage = async ({ data: { pixels, w, h, lang } }) => {
  try {
    const core = await TesseractCore({ print() {}, printErr() {} });
    for (const language of lang === "afr" ? ["eng", "afr"] : ["eng"]) {
      const stream = new Blob([
        Uint8Array.from(atob(models[language]), (c) => c.charCodeAt(0)),
      ]).stream();
      const bytes = await new Response(
        stream.pipeThrough(new DecompressionStream("gzip")),
      ).arrayBuffer();
      core.FS.writeFile("/" + language + ".traineddata", new Uint8Array(bytes));
    }
    const api = new core.TessBaseAPI();
    if (api.Init("/", lang === "afr" ? "eng+afr" : "eng", 1) !== 0)
      throw Error();
    api.SetPageSegMode(6);
    api.SetVariable("user_defined_dpi", "300");
    api.SetVariable("preserve_interword_spaces", "1");
    const ptr = core._malloc(w * h);
    core.HEAPU8.set(pixels, ptr);
    api.SetImage(ptr, w, h, 1, w);
    const tsv = api.GetTSVText(0);
    api.End();
    core._free(ptr);
    postMessage(refine(tsv, pixels, w, h));
  } catch {
    postMessage(null);
  }
};

// Verify isolated symbols against ink. Only align when the number of
// separated glyphs exactly matches the recognised token length.
function runs(counts) {
  const out = [];
  for (let i = 0; i < counts.length; i++) {
    if (!counts[i]) continue;
    const a = i;
    while (counts[i + 1]) i++;
    out.push([a, i + 1]);
  }
  return out;
}
function refine(tsv, pixels, w, h) {
  return tsv
    .split("\n")
    .map((row) => {
      const f = row.split("\t");
      if (f[0] !== "5" || !f[11] || !/[.+*]/.test(f[11])) return row;
      const [left, top, width, height] = f.slice(6, 10).map(Number);
      if (
        !width ||
        !height ||
        left < 0 ||
        top < 0 ||
        left + width > w ||
        top + height > h
      )
        return row;
      const ink = (x, y) => pixels[(top + y) * w + left + x] < 125;
      const cols = new Uint32Array(width);
      for (let y = 0; y < height; y++)
        for (let x = 0; x < width; x++) cols[x] += ink(x, y);
      const glyphs = runs(cols),
        chars = [...f[11]];
      if (glyphs.length !== chars.length) return row;
      for (const [i, [x, end]] of glyphs.entries()) {
        if (
          chars[i] === "." &&
          /^\d{1,3}\.\d/.test(f[11]) &&
          i === f[11].indexOf(".") &&
          glyphs[i + 1][0] - end > height * 0.32
        ) {
          chars[i] = ". ";
          f[10] = "0";
        }
        if (!["+", "*"].includes(chars[i])) continue;
        const rows = new Uint32Array(height);
        for (let y = 0; y < height; y++)
          for (let j = x; j < end; j++) rows[y] += ink(j, y);
        const bars = runs(rows),
          size = end - x;
        if (
          bars.length === 3 &&
          Math.max(...rows) > 0.85 * size &&
          bars[1][0] < height * 0.65 &&
          [0, 2].every((k) => Math.max(...rows.slice(...bars[k])) < size * 0.45)
        ) {
          chars[i] = "÷";
          f[10] = "0";
        }
        if (
          chars[i] === "*" &&
          bars.length === 1 &&
          Math.max(...rows) > 0.88 * size &&
          Math.max(...cols.slice(x, end)) > 0.86 * (bars[0][1] - bars[0][0])
        ) {
          chars[i] = "+";
          f[10] = "0";
        }
      }
      f[11] = chars.join("");
      return f.join("\t");
    })
    .join("\n");
}
