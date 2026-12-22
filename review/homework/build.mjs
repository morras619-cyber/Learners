import { readFileSync as read, writeFileSync, mkdirSync } from "node:fs";
const text = (p) => read(p, "utf8"),
  b64 = (p) => read(p).toString("base64");
const core = "node_modules/tesseract.js-core/";
const models = Object.fromEntries(
  ["eng", "afr"].map((l) => [
    l,
    b64(
      "node_modules/@tesseract.js-data/" +
        l +
        "/4.0.0_best_int/" +
        l +
        ".traineddata.gz",
    ),
  ]),
);
const worker =
  text(core + "tesseract-core-lstm.wasm.js") +
  "\nconst models=" +
  JSON.stringify(models) +
  ";\n" +
  text("worker.js");
const root = "../../",
  assets = root + "mobile/assets/",
  fonts = root + "src/app/kids/home/fonts/";
const roster = root + "docs/design/intelligent-teaching/A1.15/";
const teachers = JSON.parse(text(roster + "library.json")).teachers;
const portraits = Object.fromEntries(
  Object.entries(teachers).map(([id, t]) => [
    id,
    "data:image/webp;base64," + b64(roster + t.poses.encouraging),
  ]),
);
const resources = {
  logo: assets + "brand/Wraggies-Wordmark.png",
  room: assets + "workshop/treehouse.webp",
  wood: assets + "adventure/wood.webp",
  font: fonts + "Fredoka_600SemiBold.ttf",
};
let html = text("index.html")
  .replace(
    "/*app*/",
    () =>
      text("rules.mjs").replaceAll("export function", "function") +
      "\n" +
      text("pencil.js") +
      "\n" +
      text("stacked.js") +
      "\n" +
      text("preprocess.js") +
      "\n" +
      text("app.js"),
  )
  .replace("PORTRAITS", () => JSON.stringify(portraits))
  .replace("WORKER_SOURCE", () =>
    JSON.stringify(worker).replaceAll("<", "\\u003c"),
  );
for (const [k, path] of Object.entries(resources))
  html = html.replaceAll(
    "@" + k + "@",
    "data:" +
      { ttf: "font/ttf", webp: "image/webp", png: "image/png" }[
        path.split(".").pop()
      ] +
      ";base64," +
      b64(path),
  );
html = html.replace("NOTICES", () =>
  [text("NOTICE.txt"), text(core + "LICENSE"), text(fonts + "LICENSE_FONT")]
    .join("\n")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;"),
);
mkdirSync("dist", { recursive: true });
writeFileSync("dist/Homework.html", html);
