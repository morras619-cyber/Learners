// A1.15 living mascot: the preview-only switch, the phone's reduced-motion setting and the
// still fallback (founder, 22 December 2026: "Continue integrating the mascot animation and
// conduct appropriate device testing").
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { RELEASED, livingLayerOn, createPaceGuard, PACE_FRAMES, SLOW_MEDIAN_MS } = require("../livingMascot/switch.cjs");

const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const root = (f) => fs.readFileSync(path.join(__dirname, "..", "..", f), "utf8");

test("one release switch: on in development and the private test environment, off in store builds until released", () => {
  assert.equal(RELEASED, false, "flipped to true after the founder's phone check");
  assert.equal(livingLayerOn({ flag: undefined, dev: false }), false, "store build before release");
  assert.equal(livingLayerOn({ flag: undefined, dev: false, released: true }), true, "store build after release");
  assert.equal(livingLayerOn({ flag: undefined, dev: true }), true, "expo start / review player");
  assert.equal(livingLayerOn({ flag: "1", dev: false }), true, "private test environment");
  assert.equal(livingLayerOn({ flag: "0", dev: true, released: true }), false, '"0" always wins');
  assert.equal(livingLayerOn({ flag: "yes", dev: false }), false, "only exactly 1 turns it on");
});

test("no build profile holds it back: the release change is the one line in switch.cjs", () => {
  const eas = JSON.parse(read("eas.json"));
  for (const b of Object.values(eas.build)) assert.equal(b.env?.EXPO_PUBLIC_LIVING_MASCOT, undefined);
  assert.match(read("livingMascot/switch.cjs"), /^const RELEASED = false;$/m);
  assert.match(root("docs/mobile/release-checklist.md"), /const RELEASED = true;/);
  const wf = root(".github/workflows/test-environment.yml");
  // Set only in the step that starts the app for Expo Go, never for the whole workflow.
  const expoStep = wf.slice(wf.indexOf("- name: Start the app for Expo Go"));
  assert.match(expoStep.slice(0, expoStep.indexOf("run: |")), /EXPO_PUBLIC_LIVING_MASCOT: "1"/);
  assert.equal(wf.match(/EXPO_PUBLIC_LIVING_MASCOT/g).length, 1);
});

test("the component reads the switch once, statically (so Expo can inline it)", () => {
  const m = read("LivingMascot.js");
  assert.match(m, /export const LIVING_LAYER_ON = livingLayerOn\(\{\s*flag: process\.env\.EXPO_PUBLIC_LIVING_MASCOT,/);
  assert.match(m, /dev: typeof __DEV__ !== "undefined" && __DEV__ === true/);
  assert.match(m, /const LiveLayer = LIVING_LAYER_ON \? loadLayer\(\) : null;/);
  assert.match(m, /const live = LiveLayer && cue && still && cue\.pose === still && !calm \? cue : null;/);
  assert.match(m, /\{live && <LiveLayer /);
});

test("reduced motion: the host's choice and the phone's own setting both mean the still pose", () => {
  const m = read("LivingMascot.js");
  assert.match(m, /const calm = reducedMotion \|\| systemReduced;/);
  assert.match(m, /AccessibilityInfo\.isReduceMotionEnabled/);
  assert.match(m, /"reduceMotionChanged"/);
  // Reduced until the phone answers, so a gesture never starts and then stops.
  assert.match(m, /const \[reduced, setReduced\] = useState\(true\);/);
  const layer = read("livingMascot/LiveLayer.web.js");
  assert.match(layer, /systemReduced: systemReduced === true/);
  assert.doesNotMatch(layer, /systemReduced: false/);
});

test("still fallback: a smooth phone keeps moving, a slow one goes back to the still pose", () => {
  const run = (gap, hitch = 0) => {
    const g = createPaceGuard();
    let t = 0;
    let out = "ok";
    for (let i = 0; i < PACE_FRAMES + 2; i++) {
      t += i === 1 ? hitch : gap;
      const r = g.frame(t);
      if (r === "slow") out = r;
    }
    return out;
  };
  assert.equal(run(16.7), "ok", "60 fps");
  assert.equal(run(33.3), "ok", "30 fps (CPU slowed 4x on the desktop)");
  assert.equal(run(16.7, 400), "ok", "one start-up hitch is not stutter");
  assert.equal(run(SLOW_MEDIAN_MS + 10), "slow", "under 20 fps");
  // A very slow phone (3 frames a second) is judged within the gesture, not after 30 frames.
  const crawl = createPaceGuard();
  const verdicts = [0, 330, 660, 990, 1320, 1650].map((t) => crawl.frame(t));
  assert.ok(verdicts.includes("slow"), verdicts.join());
  assert.ok(verdicts.indexOf("slow") * 330 < 2300, "before the shortest gesture would end");
  // It judges once per gesture and then stays quiet.
  const g = createPaceGuard({ frames: 2, slowMs: 10 });
  assert.deepEqual([0, 100, 200, 300, 400].map((t) => g.frame(t)), ["ok", "ok", "ok", "slow", "ok"]);
});

test("the layer stops for the session on a drawing error or a slow phone, and on a failed load cancels", () => {
  const layer = read("livingMascot/LiveLayer.web.js");
  assert.match(layer, /if \(stopped\) \{\s*canvas\.current\?\.setAttribute\("data-fallback", stopped\);\s*return undefined;/);
  assert.match(layer, /try \{\s*draw\(state\);\s*\} catch \{\s*return stop\("draw-error"\);/);
  assert.match(layer, /if \(pace\.frame\(now\) === "slow"\) return stop\("slow"\);/);
  assert.match(layer, /const stop = \(reason\) => \{\s*stopped = reason;[\s\S]*?E\.cancel\(\);/);
  assert.match(layer, /if \(E\.current\(t\)\) E\.cancel\(\);/);
  // Phones draw with Skia and follow the same rules (livingMascotSkia.test.cjs).
  assert.match(read("livingMascot/LiveLayer.js"), /if \(pace\.frame\(now\) === "slow"\) return stop\("slow"\);/);
});
