// A1.15 on phones with React Native Skia (founder, 22 December 2026). Astra's rigs run unchanged
// on a Skia-backed canvas (livingMascot/skiaCanvas.cjs). These tests draw with Skia's own
// engine (CanvasKit, the same Skia as on the phone, in Node) and compare with Astra's original
// browser rig drawn by Chromium (the fixtures), plus the rules around it.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const M = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(M, f), "utf8");
const S = require("../livingMascot/skiaCanvas.cjs");
const { build } = require("../livingMascot/build-native.cjs");
const { lessonPose, resultPose } = require("../livingMascot/phonePoses.cjs");

let skia = null;
async function headless() {
  if (skia) return skia;
  global.CanvasKit = await require("canvaskit-wasm/bin/canvaskit.js")();
  skia = require("@shopify/react-native-skia/lib/commonjs/headless").getSkiaExports().Skia;
  return skia;
}
const PIXELS = { width: 704, height: 672, colorType: 4, alphaType: 2 };

async function render(teacher, pose, ms, jaw) {
  const Skia = await headless();
  const doc = S.createSkiaDocument(Skia);
  const { adapters, names, createMotion } = require("../livingMascot/adaptersNative.cjs")(doc);
  const imgs = names.map((p) =>
    Skia.Image.MakeImageFromEncoded(Skia.Data.fromBytes(fs.readFileSync(path.join(M, `assets/mascots/poses/${teacher}/${p}.webp`)))),
  );
  const canvas = Object.assign(doc.createElement("canvas"), { width: 704, height: 672 });
  const draw = adapters[teacher](canvas, imgs);
  const E = createMotion(() => {});
  const t = E.begin({ id: "f1", teacher, pose, mode: "teaching", authorised: true });
  const s = E.sample(t, ms, { reducedMotion: false, systemReduced: false, muted: false });
  if (jaw != null) s.jaw = jaw;
  draw(s);
  const surface = Skia.Surface.Make(704, 672);
  surface.getCanvas().drawPicture(canvas.picture());
  surface.flush();
  return surface.makeImageSnapshot().readPixels(0, 0, PIXELS);
}
async function decode(file) {
  const Skia = await headless();
  return Skia.Image.MakeImageFromEncoded(Skia.Data.fromBytes(fs.readFileSync(file))).readPixels(0, 0, PIXELS);
}
/** Share of the painted pixels where any channel differs by more than 16 of 255. */
function differ(a, b) {
  let n = 0;
  let painted = 0;
  for (let i = 0; i < a.length; i += 4) {
    if (a[i + 3] > 8 || b[i + 3] > 8) painted++;
    let m = 0;
    for (let k = 0; k < 4; k++) m = Math.max(m, Math.abs(a[i + k] - b[i + k]));
    if (m > 16) n++;
  }
  return n / painted;
}

test("the phone runs Astra's rig code byte for byte (adaptersNative.cjs is adapters.js wrapped, up to date)", () => {
  assert.equal(read("livingMascot/adaptersNative.cjs"), build());
  assert.ok(build().includes(read("livingMascot/adapters.js")));
});

test("the mesh is Astra's own vertex shader (the copy the adapter follows has not drifted)", () => {
  const src = read("livingMascot/adapters.js");
  const start = src.indexOf("shader(gl.VERTEX_SHADER,`") + "shader(gl.VERTEX_SHADER,`".length;
  assert.equal(src.slice(start, src.indexOf("`)", start)), S.VERTEX_SHADER);
});

test("Skia enum values match React Native Skia", () => {
  const T = "@shopify/react-native-skia/lib/commonjs/skia/types";
  const { FilterMode, MipmapMode } = require(`${T}/Image/Image`);
  const { ClipOp } = require(`${T}/Canvas`);
  const { BlendMode } = require(`${T}/Paint/BlendMode`);
  const { VertexMode } = require(`${T}/Vertices/Vertices`);
  const { TileMode } = require(`${T}/ImageFilter/ImageFilter`);
  const { ColorType } = require(`${T}/Image/ColorType`);
  const { AlphaType } = require(`${T}/Image/ImageFactory`);
  assert.equal(S.SK.ClipOp.Intersect, ClipOp.Intersect);
  assert.equal(S.SK.FilterMode.Linear, FilterMode.Linear);
  assert.equal(S.SK.MipmapMode.Linear, MipmapMode.Linear);
  assert.equal(S.SK.TileMode.Clamp, TileMode.Clamp);
  assert.equal(S.SK.BlendMode.Src, BlendMode.Src);
  assert.equal(S.SK.BlendMode.Clear, BlendMode.Clear);
  assert.equal(S.SK.VertexMode.Triangles, VertexMode.Triangles);
  assert.equal(S.SK.ColorType.RGBA_8888, ColorType.RGBA_8888);
  assert.equal(S.SK.AlphaType.Unpremul, AlphaType.Unpremul);
});

test("drawImage clips its source to the picture as browsers do", () => {
  assert.deepEqual(S.clipSource(100, 100, -10, 0, 20, 10, 0, 0, 40, 20), [0, 0, 10, 10, 20, 0, 20, 20]);
  assert.equal(S.clipSource(100, 100, 120, 0, 10, 10, 0, 0, 10, 10), null);
  // The mesh at rest leaves every point where it is (plus the canvas offset).
  assert.deepEqual(S.meshPoint(320, 200, [0, 0, 0, 0], [-500, -500, -500, -500], [0, 0, 0, 0]), [352, 219]);
  const { tex, indices } = S.meshConstants();
  assert.equal(tex.length, 81 * 81);
  assert.equal(indices.length, 80 * 80 * 6);
});

test("Skia draws the same frame as Astra's browser rig (lion waving, fox opening a smile)", async () => {
  const cases = [
    ["lion", "welcoming", 700, null, "web-lion-welcoming-700ms.png"],
    ["fox", "encouraging", 600, 0.4, "web-fox-encouraging-600ms-jaw0.4.png"],
  ];
  for (const [teacher, pose, ms, jaw, file] of cases) {
    const sk = await render(teacher, pose, ms, jaw);
    const web = await decode(path.join(__dirname, "fixtures/living-mascot", file));
    const still = await render(teacher, pose, 0, null);
    // Within half a percent of the browser; the movement itself changes about a third.
    assert.ok(differ(sk, web) < 0.005, `${teacher} ${pose}: ${differ(sk, web)}`);
    assert.ok(differ(still, web) > 0.2, `${teacher} ${pose} moves`);
  }
});

test("no mouth glitch: with no real voice the mouth is never moved (the painted mouth stays)", () => {
  const { createMotion } = require("../livingMascot/adapters.js");
  const LivingTeacher = require("../livingMascot/controller.js");
  for (const pose of ["welcoming", "explaining", "pointing", "thinking", "encouraging", "celebrating"]) {
    const E = createMotion(() => {});
    const t = E.begin({ id: "f", teacher: "lion", pose, mode: "teaching", authorised: true, narration: true });
    for (let ms = 0; ms <= LivingTeacher.duration[pose]; ms += 16) {
      // The phone app reads nothing aloud: muted, no audio.
      const s = E.sample(t, ms, { reducedMotion: false, systemReduced: false, muted: true }, null);
      if (!s) break;
      assert.equal(s.mouth, 0, `${pose} ${ms}`);
      assert.equal(s.jaw ?? 0, 0, `${pose} ${ms}`);
    }
  }
});

test("phone poses: lessons welcome, explain and cheer; after an answer only in guided parts", () => {
  assert.deepEqual([0, 1, 2, 3].map((i) => lessonPose(i, 4)), ["welcoming", "explaining", "explaining", "celebrating"]);
  assert.equal(lessonPose(0, 1), "welcoming");
  assert.equal(resultPose({ journey: true, mode: "hint", right: true }), "celebrating");
  assert.equal(resultPose({ journey: true, mode: "example", right: false }), "explaining");
  assert.equal(resultPose({ journey: true, mode: "try-first", right: false }), "explaining");
  assert.equal(resultPose({ journey: true, mode: "extra", right: true }), "celebrating");
  // Only the guided modes move: independent, unknown, missing and future modes stay still.
  for (const mode of ["alone", "memory", "lesson-check", null, undefined, "", "retest", "some-future-mode"])
    assert.equal(resultPose({ journey: true, mode, right: true }), null, String(mode));
  assert.equal(resultPose({ journey: false, mode: null, right: true }), null);
});

test("the host label cannot bypass cue.cjs: no valid pose, teacher or frame, no cue", () => {
  const { cueFor } = require("../livingMascot/cue.cjs");
  const base = { host: "lesson", phase: "show", state: "plain", teacher: "lion", frame: "f" };
  assert.ok(cueFor({ ...base, pose: "welcoming" }));
  assert.equal(cueFor({ ...base, pose: null }), null, "resultPose null: no cue");
  assert.equal(cueFor({ ...base, pose: "dancing" }), null);
  assert.equal(cueFor({ ...base, pose: "welcoming", teacher: "" }), null);
  assert.equal(cueFor({ ...base, pose: "welcoming", frame: "" }), null);
  // TeacherMascot shows the old still portrait, with no cue at all, when there is no pose.
  assert.match(read("TeacherMascot.js"), /\|\| !pose\)\s*return <Mascot /);
});

test("the teaching screens use the one shared component; switched off they show exactly the old portrait", () => {
  const host = read("TeacherMascot.js");
  assert.match(host, /if \(!LIVING_LAYER_ON \|\| !teacher \|\| !poseArt\[teacher\] \|\| !pose\)\s*return <Mascot source=\{mascotExpression\(buddy, expression\)\} style=\{style\} \/>;/);
  assert.match(host, /<LivingMascot art=\{poseArt\[teacher\]\}/);
  assert.match(read("LiveLesson.js"), /<TeacherMascot[\s\S]*?pose=\{lessonPose\(index, steps\.length\)\}[\s\S]*?expression=\{last \? "excited" : "neutral"\}/);
  assert.match(read("LiveSession.js"), /<TeacherMascot[\s\S]*?pose=\{resultPose\(\{ journey, mode: view\.mode, right \}\)\}[\s\S]*?expression=\{right \? "excited" : "neutral"\}/);
  // Every teacher's six poses are bundled for the phone.
  const art = read("livingMascot/poseArt.js");
  for (const t of ["rhino", "elephant", "lion", "zebra", "panda", "owl", "giraffe", "fox", "rabbit", "penguin"])
    for (const p of ["welcoming", "pointing", "thinking", "explaining", "encouraging", "celebrating"])
      assert.ok(art.includes(`require("../assets/mascots/poses/${t}/${p}.webp")`), `${t} ${p}`);
});

test("the phone layer: Skia only, idle between gestures, background and fallback rules", () => {
  const layer = read("livingMascot/LiveLayer.js");
  assert.match(layer, /@shopify\/react-native-skia\/src\/skia\/NativeSetup/);
  assert.match(layer, /bindAdapters\(createSkiaDocument\(Skia\)\)/);
  assert.match(layer, /AppState\.addEventListener\("change", \(s\) => \{\s*if \(s !== "active"\) E\.cancel\(\);/);
  assert.match(layer, /try \{\s*draw\(state\);[\s\S]*?\} catch \{\s*return stop\("draw-error"\);/);
  assert.match(layer, /if \(pace\.frame\(now\) === "slow"\) return stop\("slow"\);/);
  assert.match(layer, /if \(E\.current\(t\)\) E\.cancel\(\);/);
  assert.match(layer, /if \(stopped\) return undefined;/);
  assert.doesNotMatch(layer, /AsyncStorage|SecureStore|fetch\(/, "nothing is stored or sent");
  // The layer loads only when the switch is on; if it cannot load, the still pose stays.
  const m = read("LivingMascot.js");
  assert.match(m, /const LiveLayer = LIVING_LAYER_ON \? loadLayer\(\) : null;/);
  assert.match(m, /try \{\s*return require\("\.\/livingMascot\/LiveLayer"\)\.default \?\? null;\s*\} catch \{\s*return null;/);
  // The version Expo Go has for this SDK.
  const pkg = JSON.parse(read("package.json"));
  assert.equal(pkg.dependencies["@shopify/react-native-skia"], require("expo/bundledNativeModules.json")["@shopify/react-native-skia"]);
});
