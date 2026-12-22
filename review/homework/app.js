const portraits = PORTRAITS;
const workerSource = WORKER_SOURCE;
const $ = (id) => document.getElementById(id),
  canvas = $("photo"),
  edit = $("edit");
const ctx = canvas.getContext("2d"),
  actions = $("actions"),
  list = $("list");
let af = false,
  stage,
  worker,
  timer,
  job = 0,
  items = [],
  selected = -1,
  original,
  start,
  crop;
const tr = (en, afrikaans) => (af ? afrikaans : en);
function stop() {
  job++;
  clearTimeout(timer);
  worker?.terminate();
  worker = null;
}
function discard() {
  stop();
  original = null;
  canvas.width = canvas.height = 0;
  crop = start = null;
  $("file").value = $("camera").value = "";
}
function clearAll() {
  discard();
  items = [];
  skipped = false;
  selected = -1;
  edit.value = edit.defaultValue = "";
  $("paper").textContent = "";
  list.replaceChildren();
}
let expiry,
  skipped = false;
function expire() {
  clearTimeout(expiry);
  if (stage !== "home") expiry = setTimeout(reset, 10 * 60 * 1000);
}
for (const event of ["pointerdown", "input", "keydown"])
  document.addEventListener(event, expire, true);
function button(label, fn, style = "", parent = actions) {
  const b = document.createElement("button");
  b.textContent = label;
  b.className = style;
  b.onclick = fn;
  parent.append(b);
  return b;
}
function page(name, title, hint, note = "") {
  stage = name;
  expire();
  document.body.className = name === "home" ? "" : "working";
  $("title").textContent = title;
  $("hint").textContent = hint;
  $("note").textContent = note;
  for (const el of [canvas, list, edit, $("paper")]) el.hidden = true;
  actions.replaceChildren();
  $("title").focus({ preventScroll: true });
  scrollTo(0, 0);
}
function pickTeacher() {
  page("teacher", tr("Choose your teacher", "Kies jou onderwyser"), "");
  const names = {
    elephant: "Olifant",
    fox: "Jakkals",
    giraffe: "Kameelperd",
    lion: "Leeu",
    owl: "Uil",
    panda: "Panda",
    penguin: "Pikkewyn",
    rabbit: "Konyn",
    rhino: "Renoster",
    zebra: "Sebra",
  };
  const grid = document.createElement("div");
  grid.className = "gallery";
  for (const [key, src] of Object.entries(portraits)) {
    const img = new Image();
    img.src = src;
    img.alt = tr(key, names[key]);
    button(
      "",
      () => {
        document.querySelector(".teacher").src = src;
        reset();
      },
      "",
      grid,
    ).append(img);
  }
  actions.append(grid);
  button(tr("Back", "Terug"), reset);
}
function reset() {
  clearAll();
  page(
    "home",
    tr("Homework Helper", "Huiswerkhulp"),
    tr(
      "Show me printed maths or one handwritten sum.",
      "Wys vir my gedrukte wiskunde of een handgeskrewe som.",
    ),
    tr(
      "Private preview · Use a practice page without names. Photos stay on this device.",
      "Privaat voorskou · Gebruik ’n oefenblad sonder name. Foto’s bly op hierdie toestel.",
    ),
  );
  button(tr("Take a photo", "Neem ’n foto"), () => $("camera").click(), "gold");
  button(tr("Choose a photo", "Kies ’n foto"), () => $("file").click());
  const row = document.createElement("div");
  row.className = "row";
  actions.append(row);
  button(
    tr("Type a question", "Tik ’n vraag"),
    () => openEdit(-1),
    "quiet",
    row,
  );
  button(tr("My teacher", "My onderwyser"), pickTeacher, "quiet", row);
}
function exit() {
  button(tr("Clear and start over", "Vee uit en begin oor"), reset, "quiet");
}
function failure() {
  discard();
  page(
    "error",
    tr("Let’s try again", "Kom ons probeer weer"),
    tr(
      "I couldn’t read that page. Try one clear, upright question or type it.",
      "Ek kon nie die bladsy lees nie. Probeer een duidelike, regop vraag of tik dit.",
    ),
  );
  button(tr("Choose another photo", "Kies ’n ander foto"), reset, "gold");
  button(tr("Type a question", "Tik ’n vraag"), () => openEdit(-1));
}
async function load(input) {
  const file = input.files[0];
  if (!file) return;
  clearAll();
  const id = job;
  page("loading", tr("Opening photo…", "Maak foto oop…"), "");
  exit();
  if (
    file.size > 25000000 ||
    !/image\/(jpeg|png|webp|heic|heif|avif)$/.test(file.type)
  )
    return failure();
  try {
    const bitmap = await createImageBitmap(file);
    if (id !== job) {
      bitmap.close();
      return;
    }
    const scale = Math.min(1, 2300 / Math.max(bitmap.width, bitmap.height));
    original = document.createElement("canvas");
    original.width = Math.round(bitmap.width * scale);
    original.height = Math.round(bitmap.height * scale);
    original
      .getContext("2d")
      .drawImage(bitmap, 0, 0, original.width, original.height);
    bitmap.close();
    preview();
  } catch {
    if (id === job) failure();
  }
}
for (const input of [$("camera"), $("file")])
  input.onchange = () => load(input);
function draw() {
  canvas.width = original.width;
  canvas.height = original.height;
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(original, 0, 0);
  if (crop) {
    const [x, y, w, h] = crop;
    ctx.fillStyle = "#00232899";
    ctx.beginPath();
    ctx.rect(0, 0, canvas.width, canvas.height);
    ctx.rect(x, y, w, h);
    ctx.fill("evenodd");
    ctx.lineWidth = canvas.width / 140;
    ctx.strokeStyle = "#ffba26";
    ctx.strokeRect(x, y, w, h);
  }
}
function pos(e) {
  const r = canvas.getBoundingClientRect();
  return [
    Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * canvas.width,
    Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) * canvas.height,
  ];
}
canvas.onpointerdown = (e) => {
  if (stage !== "preview") return;
  canvas.setPointerCapture(e.pointerId);
  start = pos(e);
};
canvas.onpointermove = (e) => {
  if (!start) return;
  const [a, b] = start,
    [x, y] = pos(e);
  crop = [Math.min(a, x), Math.min(b, y), Math.abs(a - x), Math.abs(b - y)];
  draw();
};
canvas.onpointercancel = canvas.onpointerup = () => {
  start = null;
  if (crop && (crop[2] < 25 || crop[3] < 20)) {
    crop = null;
    draw();
  }
};
function preview() {
  page(
    "preview",
    tr("Check your photo", "Gaan jou foto na"),
    tr(
      "For handwriting, drag around one sum. Include every sign.",
      "Sleep om een handgeskrewe som. Sluit elke teken in.",
    ),
  );
  canvas.hidden = false;
  canvas.style.touchAction = "none";
  draw();
  button(tr("Read printed maths", "Lees gedrukte wiskunde"), scan, "gold");
  button(tr("Read handwriting", "Lees handskrif"), readPencil);
  const row = document.createElement("div");
  row.className = "row";
  actions.append(row);
  button(
    tr("Rotate", "Draai"),
    () => {
      const rotated = document.createElement("canvas");
      rotated.width = original.height;
      rotated.height = original.width;
      const c = rotated.getContext("2d");
      c.translate(rotated.width, 0);
      c.rotate(Math.PI / 2);
      c.drawImage(original, 0, 0);
      original = rotated;
      crop = null;
      draw();
    },
    "",
    row,
  );
  button(
    tr("Full page", "Hele bladsy"),
    () => {
      crop = null;
      draw();
    },
    "",
    row,
  );
  button(tr("Type from photo", "Tik vanaf foto"), () => openEdit(-1));
  exit();
}
function prepare(handwritten = false) {
  const [x, y, width, height] = crop || [0, 0, original.width, original.height];
  const factor = Math.min(2, 2100 / Math.max(width, height));
  const w = Math.round(width * factor) + 48,
    h = Math.round(height * factor) + 48;
  canvas.width = w;
  canvas.height = h;
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(original, x, y, width, height, 24, 24, w - 48, h - 48);
  const rgba = ctx.getImageData(0, 0, w, h).data;
  if (handwritten) {
    // A red rule on blue-grey paper is much lighter in the red channel.
    // Keep neutral or blue-black ink where a bar overlaps the rule.
    for (let i = 0; i < rgba.length; i += 4) {
      const red = rgba[i],
        green = rgba[i + 1],
        blue = rgba[i + 2];
      if (red > green + 22 && red > blue + 4)
        rgba[i] = rgba[i + 1] = rgba[i + 2] = Math.min(255, red + 24);
    }
  }
  return { ...normalize(rgba, w, h), lang: af ? "afr" : "eng" };
}
function readPencil() {
  const id = job;
  page("busy", tr("Checking the strokes…", "Ek kyk na die skrif…"), "");
  exit();
  setTimeout(() => {
    if (id !== job) return;
    try {
      const sample = prepare(true);
      const text = stacked(sample) || pencil(sample) || pencil(sample, 190);
      if (crop) {
        canvas.width = Math.round(crop[2]);
        canvas.height = Math.round(crop[3]);
        ctx.drawImage(original, ...crop, 0, 0, canvas.width, canvas.height);
      } else draw();
      items = [];
      skipped = false;
      if (!text) return unclear();
      items = [{ text, low: true, pencil: true }];
      openEdit(0);
    } catch {
      failure();
    }
  }, 40);
}
function scan() {
  const id = job;
  page(
    "busy",
    tr("Reading your page…", "Ek lees jou bladsy…"),
    tr("You can check every number next.", "Jy kan hierna elke getal nagaan."),
  );
  exit();
  try {
    const data = prepare();
    crop = null;
    draw();
    const url = URL.createObjectURL(
      new Blob([workerSource], { type: "text/javascript" }),
    );
    try {
      worker = new Worker(url);
    } finally {
      URL.revokeObjectURL(url);
    }
    worker.onerror = () => {
      if (id === job) failure();
    };
    timer = setTimeout(() => {
      if (id === job) failure();
    }, 60000);
    worker.onmessage = (e) => {
      if (id !== job) return;
      stop();
      if (e.data === null) return failure();
      const lines = segment(e.data);
      items = reviewable(lines);
      skipped = items.length < lines.length;
      if (!items.length) return unclear();
      choose();
    };
    worker.postMessage(data, [data.pixels.buffer]);
  } catch {
    failure();
  }
}
function unclear() {
  list.replaceChildren();
  page(
    "unclear",
    tr("Let’s try one question", "Kom ons probeer een vraag"),
    tr(
      "I couldn’t read this reliably. Crop one sum or type it here.",
      "Ek kon dit nie goed lees nie. Knip een som uit of tik dit hier.",
    ),
  );
  canvas.hidden = false;
  canvas.style.touchAction = "auto";
  button(tr("Type from photo", "Tik vanaf foto"), () => openEdit(-1), "gold");
  button(tr("Enter two fractions", "Vul twee breuke in"), () => {
    items = [{ text: "□/□ □ □/□", pencil: true, low: true }];
    openEdit(0);
  });
  button(tr("Read handwriting", "Lees handskrif"), readPencil);
  button(tr("Crop one question", "Knip een vraag uit"), preview);
  button(tr("Retake photo", "Neem weer ’n foto"), () => $("camera").click());
  exit();
}
function choose() {
  page(
    "choose",
    tr("Which question?", "Watter vraag?"),
    tr(
      "Choose a line to check or fix it.",
      "Kies ’n reël om dit na te gaan of reg te maak.",
    ),
    skipped
      ? tr(
          "Some lines were unclear or unsupported. You can type a missing question.",
          "Party reëls was onduidelik of word nog nie ondersteun nie. Jy kan ’n vraag bytik.",
        )
      : "",
  );
  list.hidden = false;
  list.replaceChildren();
  items.forEach(({ text, low }, i) => {
    const b = button(text, () => openEdit(i), "", list);
    if (low) {
      const tag = document.createElement("b");
      tag.textContent = tr("Check carefully", "Gaan mooi na");
      b.prepend(tag);
    }
  });
  button(tr("Add a missed question", "Voeg ’n vraag by"), () => openEdit(-1));
  if (original)
    button(tr("Scan a smaller area", "Lees ’n kleiner deel"), preview);
  exit();
}
// A single draft backs both correction modes. No guessing a phone cursor position.
const pairPattern = /^[0-9□]\/[0-9□] [+−×÷□] [0-9□]\/[0-9□]$/;
function correctionRow(symbols) {
  edit.hidden = symbols.hidden = true;
  const row = document.createElement("div");
  row.className = "digits";
  const pad = document.createElement("div");
  pad.className = "symbols";
  actions.append(row, pad);
  function paint(active = -1) {
    row.replaceChildren();
    pad.replaceChildren();
    pad.hidden = active < 0;
    const value = edit.value;
    const paired = pairPattern.test(value);
    row.classList.toggle("pair", paired);
    for (let at = 0; at < value.length; at++) {
      const ch = value[at];
      if (/\s/.test(ch) || (paired && ch === "/")) continue;
      const key = button(
        ch,
        () => paint(active === at ? -1 : at),
        at === active || ch === "□" ? "marked" : "",
        row,
      );
      key.setAttribute("aria-pressed", String(at === active));
      key.setAttribute("aria-label", tr("Change ", "Verander ") + ch);
      if (paired) {
        const position =
          at === 4
            ? tr("Operation", "Bewerking")
            : (at < 4 ? tr("Left ", "Linker") : tr("Right ", "Regter")) +
              (at === 0 || at === 6
                ? tr("numerator", "teller")
                : tr("denominator", "noemer"));
        key.setAttribute("aria-label", position + " " + ch);
      }
      if (at === active) key.focus({ preventScroll: true });
    }
    if (active < 0) return;
    const replace = (s) => {
      edit.value = value.slice(0, active) + s + value.slice(active + 1);
      if (!edit.value.trim()) return keyboard();
      paint();
      row.querySelector("button")?.focus({ preventScroll: true });
    };
    const digits = "1234567890",
      signs = "+−×÷=";
    const choices = /[0-9□]/.test(value[active])
      ? digits + signs
      : signs + digits;
    for (const s of paired ? (active === 4 ? "+−×÷" : digits) : choices)
      button(s, () => replace(s), "", pad);
    if (!paired)
      button(tr("Remove", "Verwyder"), () => replace(""), "remove", pad);
  }
  function keyboard() {
    row.remove();
    pad.remove();
    toggle.remove();
    edit.hidden = symbols.hidden = false;
    edit.focus();
    $("hint").textContent = tr(
      "Check the whole sum before confirming.",
      "Gaan die hele som na voor jy bevestig.",
    );
  }
  const toggle = button(
    tr("Use keyboard", "Gebruik sleutelbord"),
    keyboard,
    "quiet",
  );
  paint();
}
function openEdit(i, keep = false) {
  selected = i;
  page(
    "edit",
    tr("Check every symbol", "Gaan elke teken na"),
    tr(
      "Fix any mistakes. Keep just one question.",
      "Maak foute reg. Hou net een vraag.",
    ),
  );
  if (items[i]?.pencil) {
    $("hint").textContent = items[i].text.includes("□")
      ? tr(
          "Replace each □ and check every sign.",
          "Vervang elke □ en gaan elke teken na.",
        )
      : tr(
          "Compare every digit and sign with your photo.",
          "Vergelyk elke syfer en teken met jou foto.",
        );
  }
  canvas.hidden = !original;
  canvas.style.touchAction = "auto";
  edit.hidden = false;
  edit.setAttribute("aria-label", tr("Your question", "Jou vraag"));
  if (!keep) edit.value = items[i]?.text || "";
  const symbols = document.createElement("div");
  symbols.className = "symbols";
  for (const symbol of ["+", "−", "×", "÷", "/", ",", "."])
    button(
      symbol,
      () => {
        edit.setRangeText(
          symbol,
          edit.selectionStart,
          edit.selectionEnd,
          "end",
        );
        edit.focus();
      },
      "",
      symbols,
    );
  actions.append(symbols);
  if (
    items[i]?.pencil &&
    (pairPattern.test(edit.value) || /^[0-9+−×÷=□\s]+$/.test(edit.value))
  ) {
    $("hint").textContent = tr(
      "Tap a digit or sign to change or remove it.",
      "Tik op ’n syfer of teken om dit te verander of te verwyder.",
    );
    if (pairPattern.test(edit.value))
      $("hint").textContent = tr(
        "Check the top and bottom numbers. Tap one to fix it.",
        "Gaan die boonste en onderste getalle na. Tik om dit reg te maak.",
      );
    correctionRow(symbols);
  }
  button(
    tr("This matches my page", "Dit pas by my bladsy"),
    () => {
      if (edit.value.includes("□")) {
        if (edit.hidden) {
          $("hint").textContent = tr(
            "Tap □ to fill in the missing symbol.",
            "Tik op □ om die ontbrekende teken in te vul.",
          );
          actions.querySelector(".digits .marked")?.focus();
          return;
        }
        const at = edit.value.indexOf("□");
        edit.focus();
        edit.setSelectionRange(at, at + 1);
        return;
      }
      if (
        edit.hidden &&
        pairPattern.test(edit.value) &&
        edit.value.includes("/0")
      ) {
        $("hint").textContent = tr(
          "Check the bottom number. It cannot be zero.",
          "Gaan die onderste getal na. Dit kan nie nul wees nie.",
        );
        return;
      }
      if (!edit.value.trim()) {
        edit.focus();
        return;
      }
      if (selected < 0) selected = items.length;
      items[selected] = {
        text: edit.value.trim(),
        low: false,
        pencil: !!items[selected]?.pencil,
      };
      showTask();
    },
    "gold",
  );
  if (items[i]?.pencil) button(tr("Crop again", "Knip weer uit"), preview);
  else if (items.length) button(tr("Other questions", "Ander vrae"), choose);
  else if (original) button(tr("Back to photo", "Terug na foto"), preview);
  exit();
}
const labels = {
  chain: ["Several operations", "Verskillende bewerkings"],
  add: ["Addition", "Optelling"],
  sub: ["Subtraction", "Aftrekking"],
  mul: ["Multiplication", "Vermenigvuldiging"],
  div: ["Division", "Deling"],
  groups: ["Equal groups", "Gelyke groepe"],
  fractionAdd: ["Adding fractions", "Optel van breuke"],
  fractionSub: ["Subtracting fractions", "Aftrek van breuke"],
  of: ["Fraction of a number", "Breuk van ’n getal"],
};
function showTask() {
  const text = items[selected].text;
  const ambiguous =
    items.length > 1 &&
    /^\d{1,3}\.\d/.test(text) &&
    items.some((x) => /^\d{1,3}\.\s/.test(x.text));
  // Describing an operation does not establish a curriculum skill match.
  const unlinked = text.match(
    /^(\d+)\/([1-9]\d*)\s*([+−-])\s*(\d+)\/([1-9]\d*)$/,
  );
  const result = ambiguous
    ? null
    : interpret(text) ||
      (unlinked && {
        type: unlinked[3] === "+" ? "fractionAdd" : "fractionSub",
      });
  page(
    "task",
    result
      ? tr(...labels[result.type])
      : tr("I’m not sure yet", "Ek is nog nie seker nie"),
    result
      ? tr("Is this the maths you see?", "Is dit die wiskunde wat jy sien?")
      : ambiguous
        ? tr(
            "Is that a question number? Remove it if so.",
            "Is dit ’n vraagnommer? Verwyder dit dan.",
          )
        : tr(
            "Check the wording and symbols. I can’t identify this task safely.",
            "Gaan die woorde en tekens na. Ek kan nie dié taak met sekerheid herken nie.",
          ),
    result
      ? tr(
          "Preview ends at question selection. Nothing is marked.",
          "Die voorskou eindig by vraagkeuse. Niks word gemerk nie.",
        )
      : "",
  );
  $("paper").textContent = text;
  $("paper").hidden = false;
  button(tr("Edit question", "Wysig vraag"), () => openEdit(selected));
  button(tr("Other questions", "Ander vrae"), choose);
  exit();
}
$("lang").onclick = () => {
  const previous = stage;
  af = !af;
  document.documentElement.lang = af ? "af" : "en";
  $("lang").textContent = af ? "AF ⇄" : "EN ⇄";
  if (previous === "busy") stop();
  if (previous === "teacher") pickTeacher();
  else if (previous === "edit") openEdit(selected, true);
  else if (previous === "task") showTask();
  else if (previous === "unclear") unclear();
  else if (previous === "choose") choose();
  else if (original) preview();
  else reset();
};
document.querySelector(".teacher").src = portraits.rhino;
window.addEventListener("pagehide", reset);
reset();
