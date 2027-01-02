// A1 (founder, 21 December 2026): Astra's A1.12 Living Mascot Library in the teaching scene.
// Checks that her files are here unchanged, that the shared mascot component reuses them rather
// than re-creating them, that a cue comes only from an authored teaching frame (never in
// independent assessment), that the mouth follows real narration only, and that the D1 host and
// the home screen keep their boundaries.
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, "../..");
const read = (f: string) => readFileSync(path.join(ROOT, f), "utf8");
const A112 = "docs/design/intelligent-teaching/A1.12/"; // a folder (trailing slash)
const A115 = "docs/design/intelligent-teaching/A1.15/"; // task 365: founder-approved motion
const TEACHER_ART = "docs/design/intelligent-teaching/teachers/";
const SOURCE_ART = "docs/design/intelligent-teaching/source/";
const LivingTeacher = require("../../mobile/livingMascot/controller.js");
const { adapters, library, createMotion } = require("../../mobile/livingMascot/adapters.js");
const { cueFor, cueKey, POSES } = require("../../mobile/livingMascot/cue.cjs");
const {
  createNarration,
  syllables,
  wordMs,
  WORD_MS,
  TAIL_MS,
} = require("../../mobile/livingMascot/narration.cjs");
const { build } = require("../../review/teaching/d1-build.cjs");
const P = require("../../review/teaching/g5-pictures.cjs");

type Loose = ReturnType<typeof JSON.parse>;
const TEACHERS = [
  "rhino",
  "elephant",
  "lion",
  "zebra",
  "panda",
  "owl",
  "giraffe",
  "fox",
  "rabbit",
  "penguin",
];
const engine = () => LivingTeacher.create(library, () => {}, adapters);
const PREFS = { reducedMotion: false, systemReduced: false, muted: false };
const FRAME = {
  id: "f1",
  teacher: "lion",
  pose: "explaining",
  mode: "teaching",
  authorised: true,
};

describe("A1: Astra's A1.12 library is here, unchanged", () => {
  const sums = new Map(
    read(`${A112}SHA256SUMS`)
      .trim()
      .split("\n")
      .map((l) => l.split(/\s+/))
      .map(([h, f]) => [f, h] as [string, string]),
  );

  it("every A1.12 file matches Astra's own checksums", () => {
    const files = [
      "README.md",
      "Review.html",
      "adapters.js",
      "build.cjs",
      "check.py",
      "controller.js",
      "library.json",
      "verify.cjs",
    ];
    for (const f of files) {
      const hash = createHash("sha256")
        .update(readFileSync(path.join(ROOT, A112, f)))
        .digest("hex");
      expect(hash, f).toBe(sums.get(`A1.12/${f}`));
    }
  });

  it("the teacher artwork it animates is the approved G3.11 artwork, unchanged", () => {
    let checked = 0;
    for (const [f, h] of sums) {
      if (!f.startsWith("teachers/") && !f.startsWith("source/")) continue;
      const hash = createHash("sha256")
        .update(
          readFileSync(
            path.join(
              ROOT,
              f.startsWith("teachers/") ? TEACHER_ART : SOURCE_ART,
              f.replace(/^[a-z]+\//, ""),
            ),
          ),
        )
        .digest("hex");
      expect(hash, f).toBe(h);
      checked++;
    }
    expect(checked).toBe(71); // 60 poses + 10 layouts + the manifest
  });

  it("Astra's own controller check passes (60 pose mappings, bounds, mute, cancellation)", () => {
    const out = execFileSync("node", [path.join(ROOT, A112, "verify.cjs")], { encoding: "utf8" });
    expect(out).toMatch(/60 pose mappings/);
  });

  it("the app copies are hers byte for byte: the controller exactly, the A1.15 rigs with only a header", () => {
    // The controller is unchanged from A1.12 to A1.15; the rigs are her A1.15 motion (task 365).
    expect(read("mobile/livingMascot/controller.js")).toBe(read(`${A112}controller.js`));
    expect(read("mobile/livingMascot/controller.js")).toBe(read(`${A115}controller.js`));
    const lines = read("mobile/livingMascot/adapters.js").split("\n");
    expect(lines.slice(2).join("\n")).toBe(read(`${A115}adapters.js`));
    expect(lines.slice(0, 2).join("\n")).toBe(
      '/* global document */ // Copied unchanged from docs/design/intelligent-teaching/A1.15/adapters.js (Astra). Web only.\nconst LivingTeacher = require("./controller.js");',
    );
  });

  it("every A1.15 code file matches Astra's own checksums, and her controller check passes", () => {
    const sums = new Map(
      read(`${A115}SHA256SUMS`)
        .trim()
        .split("\n")
        .map((l) => l.split(/\s+/))
        .map(([h, f]) => [f.replace(/^\.\//, ""), h] as [string, string]),
    );
    const files = readdirSync(path.join(ROOT, A115)).filter((f) => f !== "SHA256SUMS");
    expect(files.sort()).toEqual(
      [
        "README.md",
        "adapters.js",
        "build.cjs",
        "controller.js",
        "face.js",
        "landmarks.js",
        "library.json",
        "lion.js",
        "runtime.js",
        "skeleton.js",
        "verify.cjs",
      ].sort(),
    );
    for (const f of files) {
      const hash = createHash("sha256")
        .update(readFileSync(path.join(ROOT, A115, f)))
        .digest("hex");
      expect(hash, f).toBe(sums.get(f));
    }
    const out = execFileSync("node", [path.join(ROOT, A115, "verify.cjs")], { encoding: "utf8" });
    expect(out).toMatch(/60 pose mappings/);
  });

  it("A1.15 animates the 60 approved pose paintings already in the app (no copies)", () => {
    const sums = read(`${A115}SHA256SUMS`);
    let checked = 0;
    for (const t of TEACHERS)
      for (const pose of library.poses) {
        const f = `mobile/assets/mascots/poses/${t}/${pose}.webp`;
        expect(library.teachers[t].poses[pose]).toBe(f);
        const hash = createHash("sha256")
          .update(readFileSync(path.join(ROOT, f)))
          .digest("hex");
        expect(sums).toContain(`${hash}  ./${f}`);
        checked++;
      }
    expect(checked).toBe(60);
  });

  it("A1.15 keeps the painted mouth unless real voice plays for this cue (the damped jaw)", () => {
    const m = createMotion(() => {});
    const t = m.begin({ ...FRAME, narration: true });
    // Silent: no jaw at all, so the rig draws the original painted mouth.
    const silent = m.sample(t, 120, PREFS, null);
    expect(silent.jaw ?? 0).toBe(0);
    expect(silent.mouth).toBe(0);
    // Speaking: the jaw follows the voice smoothly, a little at a time, never past 0.92.
    const audio = { ticket: t, playing: true, openness: 0.8 };
    let last = 0;
    for (let ms = 140; ms < 400; ms += 20) {
      const s = m.sample(t, ms, PREFS, audio);
      expect(s.jaw).toBeGreaterThanOrEqual(0);
      expect(s.jaw).toBeLessThan(0.92);
      last = s.jaw;
    }
    expect(last).toBeGreaterThan(0);
    // Muted, another cue's voice, or cancelled: back to the painted mouth or nothing.
    expect(m.sample(t, 420, { ...PREFS, muted: true }, audio).jaw ?? 0).toBe(0);
    expect(m.sample(t, 440, PREFS, { ...audio, ticket: {} }).jaw ?? 0).toBe(0);
    m.cancel();
    expect(m.sample(t, 460, PREFS, audio)).toBeNull();
    // Thinking and celebrating ignore voice.
    const think = m.begin({ ...FRAME, pose: "thinking", narration: true });
    expect(m.sample(think, 300, PREFS, { ticket: think, playing: true, openness: 1 }).mouth).toBe(
      0,
    );
  });

  it("the moving layer has one release switch (founder, 22 December 2026): off in store builds until verified", () => {
    expect(read("mobile/LivingMascot.js")).toMatch(
      /export const LIVING_LAYER_ON = livingLayerOn\(/,
    );
    expect(read("mobile/livingMascot/switch.cjs")).toMatch(/^const RELEASED = false;$/m);
    expect(read("mobile/livingMascot/LiveLayer.web.js")).toMatch(/createMotion\(/);
  });

  it("one rig per teacher, for all ten teachers, and the same six poses", () => {
    expect(Object.keys(adapters).sort()).toEqual([...TEACHERS].sort());
    expect(Object.keys(library.teachers).sort()).toEqual([...TEACHERS].sort());
    expect([...library.poses].sort()).toEqual([...POSES].sort());
  });

  it("no films, masters or reference package are copied into the app or the preview build", () => {
    const sh = read("review/teaching/prepare.sh");
    expect(sh).not.toMatch(/\.mp4|A1\.\d+\/|source\/|Review\.html/);
    const walk = (d: string): string[] =>
      readdirSync(path.join(ROOT, d)).flatMap((f) => {
        const p = `${d}/${f}`;
        return statSync(path.join(ROOT, p)).isDirectory() ? walk(p) : [p];
      });
    const files = walk("mobile/livingMascot");
    expect(files.sort()).toEqual(
      [
        "LiveLayer.js",
        "LiveLayer.web.js",
        "adapters.js",
        "controller.js",
        "cue.cjs",
        "narration.cjs",
        "switch.cjs",
        // A1.15 on phones with React Native Skia (founder, 22 December 2026).
        "adaptersNative.cjs",
        "build-native.cjs",
        "geometry.cjs",
        "phonePoses.cjs",
        "poseArt.js",
        "skiaCanvas.cjs",
      ]
        .map((f) => `mobile/livingMascot/${f}`)
        .sort(),
    );
    const bytes = files.reduce((n, f) => n + statSync(path.join(ROOT, f)).size, 0);
    // Code only: the poses are the 640 px copies already in the app. The phone's copy of the rigs
    // (adaptersNative.cjs) is adapters.js wrapped, so it counts twice.
    expect(bytes).toBeLessThan(110_000);
  });
});

describe("A1: a cue comes only from an authored teaching frame", () => {
  const base = {
    host: "lesson",
    phase: "show",
    state: "plain",
    pose: "pointing",
    teacher: "lion",
    frame: "f1",
  };

  it("independent assessment and any other host: no cue at all", () => {
    for (const host of ["later", "independent", "assessment", "", undefined, "LESSON"])
      expect(cueFor({ ...base, host })).toBeNull();
  });

  it("taught and guided frames map to Astra's modes; a thank-you screen and unknown phases do not move", () => {
    expect(cueFor(base).mode).toBe("teaching");
    expect(cueFor({ ...base, phase: "together" }).mode).toBe("teaching");
    expect(cueFor({ ...base, phase: "try" }).mode).toBe("guided-practice");
    expect(cueFor({ ...base, phase: "prediction" }).mode).toBe("guided-prediction");
    for (const state of ["right", "help", "reveal"])
      expect(cueFor({ ...base, phase: "try", state }).mode).toBe("teaching");
    expect(cueFor({ ...base, state: "thanks" })).toBeNull();
    expect(cueFor({ ...base, phase: "quiz" })).toBeNull();
  });

  it("no pose (the neutral portrait), an unknown pose, teacher or frame: no cue", () => {
    for (const pose of [null, undefined, "neutral", "waving"])
      expect(cueFor({ ...base, pose })).toBeNull();
    expect(cueFor({ ...base, teacher: "" })).toBeNull();
    expect(cueFor({ ...base, frame: " " })).toBeNull();
  });

  it("a cue is authorised, frozen and keyed by its frame, so a new frame cancels the old one", () => {
    const c = cueFor({ ...base, narration: true });
    expect(c).toEqual({
      id: "f1",
      teacher: "lion",
      pose: "pointing",
      mode: "teaching",
      authorised: true,
      narration: true,
    });
    expect(Object.isFrozen(c)).toBe(true);
    expect(cueKey(c)).not.toBe(cueKey(cueFor({ ...base, frame: "f2", narration: true })));
    expect(cueKey(null)).toBe("none");
  });

  it("a guided prediction never animates: Astra's controller refuses it without a permitted visual cue", () => {
    const E = engine();
    expect(E.begin(cueFor({ ...base, phase: "prediction" }))).toBeNull();
  });

  it("every D1 lesson frame (both languages, all ten teachers) gives a cue the controller accepts; every later question gives none", () => {
    const d1 = build() as Loose;
    let lesson = 0;
    for (const l of d1.lessons)
      for (const locale of ["en", "af"]) {
        const { scenes, tasks } = l[locale];
        for (const teacher of TEACHERS) {
          for (const s of scenes) {
            const states = [s.kind === "ask" ? "ask" : "plain", "right", "help", "reveal"];
            for (const st of states) {
              const pose = P.teacherPose("lesson", st, s.pose, d1.responsePoses);
              const cue = cueFor({
                host: "lesson",
                phase: s.phase,
                state: st,
                pose,
                teacher,
                frame: `${s.id}:${st}`,
              });
              expect(cue, `${l.lessonId} ${s.id} ${st}`).not.toBeNull();
              const E = engine();
              const ticket = E.begin(cue);
              expect(ticket, `${l.lessonId} ${s.id} ${st} ${teacher}`).not.toBeNull();
              expect(E.sample(ticket, 400, PREFS).static).toBe(false);
              lesson++;
            }
          }
          for (const t of tasks)
            for (const st of ["ask", "thanks"]) {
              const pose = P.teacherPose("later", st, t.pose, d1.responsePoses);
              expect(pose).toBeNull();
              expect(
                cueFor({ host: "later", phase: "try", state: st, pose, teacher, frame: t.id }),
              ).toBeNull();
            }
        }
      }
    expect(lesson).toBeGreaterThan(1000);
  });
});

describe("A1: the mouth follows real narration, never simulated speech", () => {
  const cue = cueFor({
    host: "lesson",
    phase: "show",
    state: "plain",
    pose: "explaining",
    teacher: "owl",
    frame: "f1",
    narration: true,
  });

  it("no speech, or speech for another frame: the mouth stays closed", () => {
    const n = createNarration();
    expect(n.audio("f1", 100, "T")).toEqual({ ticket: "T", playing: false, openness: 0 });
    n.start("f0");
    n.word("f0", 90);
    expect(n.audio("f1", 100, "T").openness).toBe(0);
  });

  it("opens briefly after each real word boundary, then closes; nothing after the line ends or is stopped", () => {
    const n = createNarration();
    n.start("f1");
    expect(n.audio("f1", 50, "T").openness).toBe(0); // started, but no word yet
    n.word("f1", 1000);
    expect(n.audio("f1", 1115, "T").openness).toBeGreaterThan(0.9);
    expect(n.audio("f1", 1500, "T").openness).toBe(0);
    n.word("f1", 2000);
    n.end("f1", 2000);
    expect(n.audio("f1", 2000 + TAIL_MS, "T")).toEqual({
      ticket: "T",
      playing: false,
      openness: 0,
    });
    n.start("f1");
    n.word("f1", 3000);
    n.stop();
    expect(n.playing("f1")).toBe(false);
    expect(n.audio("f1", 3100, "T")).toEqual({ ticket: "T", playing: false, openness: 0 });
  });

  // A1.1 smoothness: sampled every frame through a line, the mouth never jumps, a new word does
  // not snap it shut, it does not slam closed between words, and it closes gently at the end.
  function run(fps: number, words: [number, string][], endAt: number) {
    const n = createNarration();
    n.start("f1");
    const out: number[] = [];
    const step = 1000 / fps;
    let w = 0;
    let ended = false;
    for (let t = 0; t < endAt + 400; t += step) {
      while (w < words.length && words[w][0] <= t) n.word("f1", words[w][0], words[w++][1]);
      if (!ended && t >= endAt) {
        n.end("f1", endAt);
        ended = true;
      }
      out.push(n.audio("f1", t, "T").openness);
    }
    return out;
  }
  const LINE: [number, string][] = [
    [100, "Let's"],
    [330, "bundle"],
    [700, "ten"],
    [850, "ones"],
    [1100, "together"],
  ];

  it("the mouth moves smoothly at 60 and 30 frames a second (no jumps)", () => {
    for (const fps of [60, 30]) {
      const o = run(fps, LINE, 1700);
      const biggest = Math.max(...o.slice(1).map((v, i) => Math.abs(v - o[i])));
      expect(biggest).toBeLessThan(fps === 60 ? 0.4 : 0.6);
      expect(Math.max(...o)).toBeGreaterThan(0.8);
      expect(o[o.length - 1]).toBe(0);
    }
  });

  it("a word that arrives while the mouth is open does not snap it shut", () => {
    const o = run(
      60,
      [
        [100, "ten"],
        [220, "ones"],
      ],
      900,
    );
    const at = (ms: number) => o[Math.round(ms / (1000 / 60))];
    expect(at(235)).toBeGreaterThan(0.2);
  });

  it("the line ending closes the mouth over a short moment, not in one frame, and then stops", () => {
    const o = run(60, [[100, "together"]], 300);
    const at = (ms: number) => o[Math.round(ms / (1000 / 60))];
    expect(at(300)).toBeGreaterThan(0.3);
    expect(at(320)).toBeGreaterThan(0);
    expect(at(320)).toBeLessThan(at(300));
    expect(at(300 + TAIL_MS + 20)).toBe(0);
  });

  it("longer words keep the mouth moving longer, with a beat per syllable", () => {
    expect(syllables("ten")).toBe(1);
    expect(syllables("together")).toBe(3);
    expect(syllables("saamgevoeg")).toBe(3);
    expect(wordMs("ten")).toBe(WORD_MS);
    expect(wordMs("together")).toBeGreaterThan(wordMs("ten"));
    expect(wordMs("onvoorwaardelikheid")).toBeLessThanOrEqual(560);
  });

  it("the controller moves the mouth only while this cue's line plays and sound is on", () => {
    const E = engine();
    const ticket = E.begin(cue);
    const n = createNarration();
    expect(E.sample(ticket, 500, PREFS, n.audio("f1", 500, ticket)).mouth).toBe(0);
    n.start("f1");
    n.word("f1", 400);
    expect(E.sample(ticket, 500, PREFS, n.audio("f1", 500, ticket)).mouth).toBeGreaterThan(0);
    expect(E.sample(ticket, 500, { ...PREFS, muted: true }, n.audio("f1", 500, ticket)).mouth).toBe(
      0,
    );
    expect(E.sample(ticket, 500, PREFS, n.audio("f1", 500, "another ticket")).mouth).toBe(0);
  });

  it("reduced motion: Astra's controller gives a still pose (and the host does not even mount the layer)", () => {
    const E = engine();
    const s = E.sample(E.begin(cue), 500, { ...PREFS, reducedMotion: true });
    expect(s.static).toBe(true);
    expect(read("mobile/LivingMascot.js")).toMatch(
      /const calm = reducedMotion \|\| systemReduced;/,
    );
    expect(read("mobile/LivingMascot.js")).toMatch(/!calm \? cue : null/);
  });
});

describe("A1: one shared component, used only by teaching hosts", () => {
  const layer = read("mobile/livingMascot/LiveLayer.web.js");
  const mascot = read("mobile/LivingMascot.js");

  it("the layer cancels on a new cue, unmount, a hidden page, leaving the page and failed loads, and checks the ticket after loading", () => {
    expect(layer).toMatch(/visibilitychange/);
    expect(layer).toMatch(/pagehide/);
    expect(layer).toMatch(/return \(\) => \{[\s\S]*E\.cancel\(\);/);
    expect(layer).toMatch(/if \(!alive \|\| !E\.current\(t\) \|\| !el\) return;/);
    expect(layer).toMatch(/if \(E\.current\(t\)\) E\.cancel\(\);/);
    expect(layer).toMatch(/cancelAnimationFrame\(raf\)/);
    // It reuses Astra's controller and rigs and draws nothing of its own.
    expect(layer).toMatch(/require\("\.\/controller\.js"\)/);
    expect(layer).toMatch(/adapters\[t\.teacher\]\(el, imgs\)/);
    expect(layer).not.toMatch(/drawImage|Path2D|rotate\(/);
  });

  it("only the selected teacher's six poses are loaded, from the app's own bundled files", () => {
    expect(layer).toMatch(/names\.map\(async \(pose\)/);
    expect(layer).not.toMatch(/https?:\/\//);
  });

  it("phones draw Astra's unchanged rigs with React Native Skia (no browser document)", () => {
    const native = read("mobile/livingMascot/LiveLayer.js");
    expect(native).toMatch(/require\("\.\/adaptersNative\.cjs"\)/);
    expect(native).toMatch(/createSkiaDocument\(Skia\)/);
    expect(native).not.toMatch(/\bdocument\.|window\./);
    expect(read("mobile/livingMascot/adaptersNative.cjs")).toContain(
      read("mobile/livingMascot/adapters.js"),
    );
  });

  it("the layer is mounted only for a cue; the neutral portrait has none", () => {
    expect(mascot).toMatch(/\{live && <LiveLayer/);
    expect(mascot).toMatch(/aria-hidden|Decorative/);
  });

  it("D1 passes a cue only from the authored frame, and none on your own", () => {
    const child = read("review/teaching/D1Child.js");
    expect(child).toMatch(
      /cueFor\(\{ host: mode, phase: scene\.phase, state: st\.mode, pose, teacher, frame,/,
    );
    expect(child).toMatch(/live=\{live\}/);
    const scene = read("review/teaching/G2Scene.js");
    expect(scene).toMatch(/<LivingMascot /);
    expect(scene).not.toMatch(/Animated|setTimeout|requestAnimationFrame/);
  });

  it("the home screen and other non-teaching screens do not use it (their approved mascot stays)", () => {
    // Soft Mint (FD-0133): home may show Astra's still pictures. That table holds
    // pictures and nothing else, so using it is not using the living mascot.
    const table = read("mobile/livingMascot/poseArt.js").replace(/^\s*\/\/.*$/gm, "");
    const rest = table.replace(/\w+: require\("\.\.\/assets\/mascots\/[\w/-]+\.webp"\),/g, "");
    expect(rest.replace(/\s/g, "")).toMatch(/^exportconstposeArt=\{(\w+:\{\},)+\};$/);
    const living = (code: string) =>
      /LivingMascot|livingMascot\//.test(
        code.replaceAll(/livingMascot\/poseArt(\.js)?(?=["'])/g, ""),
      );
    const users: string[] = [];
    const stills: string[] = [];
    const scan = (d: string) => {
      for (const f of readdirSync(path.join(ROOT, d))) {
        const p = `${d}/${f}`;
        if (["node_modules", ".expo", "livingMascot"].includes(f) || f.startsWith("dist")) continue;
        if (statSync(path.join(ROOT, p)).isDirectory()) scan(p);
        else if (/\.(js|jsx|ts|tsx|cjs)$/.test(f)) {
          const code = read(p);
          if (living(code)) users.push(p);
          if (/from ["'][^"']*livingMascot\/poseArt["']/.test(code)) stills.push(p);
        }
      }
    };
    for (const d of ["mobile", "review", "src"]) scan(d);
    expect(stills.sort()).toEqual(["mobile/SketchHome.js", "mobile/TeacherMascot.js"]);
    expect(users.sort()).toEqual([
      // A1.15 (22 December 2026): the phone app's teaching screens (a lesson's steps, the help
      // after an answer) through TeacherMascot, and the tests of the switch and the Skia layer.
      "mobile/LiveLesson.js",
      "mobile/LiveSession.js",
      "mobile/LivingMascot.js",
      "mobile/TeacherMascot.js",
      "mobile/tests/livingMascotSkia.test.cjs",
      "mobile/tests/livingMascotSwitch.test.cjs",
      "review/teaching/D1Child.js",
      "review/teaching/G2Scene.js",
    ]);
  });

  it("every teacher's six poses and neutral portrait are bundled for the still fallback", () => {
    for (const t of TEACHERS) {
      expect(
        existsSync(path.join(ROOT, `mobile/assets/mascots/optimised/${t}-neutral.webp`)),
        t,
      ).toBe(true);
      for (const p of POSES)
        expect(
          existsSync(path.join(ROOT, `mobile/assets/mascots/poses/${t}/${p}.webp`)),
          `${t} ${p}`,
        ).toBe(true);
    }
  });
});

// Founder review of the A1 preview on an iPhone, 21 December 2026.
describe("A1 founder review: teacher behind the desk, no seams, centred pictures", () => {
  const scene = readFileSync("review/teaching/G2Scene.js", "utf8");

  it("the teacher stands a little back, behind the desk lip (the lip is drawn after the teacher)", () => {
    expect(scene).toMatch(/export const SET_BACK = 0\.9;/);
    const teacherAt = scene.indexOf("<Teacher teacher={teacher}");
    const lipAt = scene.indexOf("box(g.lip), s.lip");
    expect(teacherAt).toBeGreaterThan(0);
    expect(lipAt).toBeGreaterThan(teacherAt);
  });

  it("on the web the scene is fitted with CSS zoom, not a scaled transform (no tile seams)", () => {
    const stage = scene.slice(scene.indexOf("function Stage("), scene.indexOf("const box = "));
    const web = stage.slice(
      stage.indexOf('Platform.OS === "web"'),
      stage.indexOf('return (\n    <View style={{ position: "absolute", width: g.w'),
    );
    expect(web).toMatch(/zoom: k/);
    expect(web).not.toMatch(/transform/);
  });

  it("blocks pictures sit in the middle of their box, the numbers under the rods included", () => {
    const P = require("../../review/teaching/g5-pictures.cjs");
    const box = { x: 10, y: 20, w: 300, h: 400 };
    const models = [
      { tens: 4, loose: 0 },
      { tens: 0, loose: 10 },
      { tens: 3, loose: 5 },
      { tens: 2, loose: 3, onesFirst: true },
    ];
    for (const m of models) {
      const L = P.blockLayout(m, box, { interactive: m.tens === 0 });
      const xs = L.cubes.flatMap((c: { x: number }) => [c.x, c.x + L.box]);
      const ys = L.cubes.flatMap((c: { y: number }) => [c.y, c.y + L.box]);
      // Tap areas (touch-counting) count as part of the picture.
      for (const c of L.cubes as { hit?: { x: number; y: number; w: number; h: number } }[])
        if (c.hit) {
          xs.push(c.hit.x, c.hit.x + c.hit.w);
          ys.push(c.hit.y, c.hit.y + c.hit.h);
        }
      if (m.tens) ys.push(Math.max(...L.rods.map((r: { labelY: number }) => r.labelY)) + 22);
      const left = Math.min(...xs) - box.x;
      const right = box.x + box.w - Math.max(...xs);
      const top = Math.min(...ys) - box.y;
      const bottom = box.y + box.h - Math.max(...ys);
      expect(Math.abs(left - right), JSON.stringify(m)).toBeLessThan(1);
      expect(Math.abs(top - bottom), JSON.stringify(m)).toBeLessThan(1);
    }
  });
});

describe("A1 founder decision: still poses only until Astra revises the mouths (A1.15: one release switch)", () => {
  const mascot = read("mobile/LivingMascot.js");
  it("the living layer is switched in one place, and the component honours it", () => {
    const { livingLayerOn } = require("../../mobile/livingMascot/switch.cjs");
    expect(livingLayerOn({ flag: undefined, dev: false })).toBe(false);
    expect(livingLayerOn({ flag: "0", dev: true })).toBe(false);
    expect(livingLayerOn({ flag: "1", dev: false })).toBe(true);
    expect(mascot).toMatch(/export const LIVING_LAYER_ON = livingLayerOn\(/);
    expect(mascot).toMatch(/const LiveLayer = LIVING_LAYER_ON \? loadLayer\(\) : null;/);
    expect(mascot).toMatch(/const live = LiveLayer && cue && still/);
    // Nothing else is removed: the layer is still wired for when it comes back.
    expect(mascot).toMatch(/\{live && <LiveLayer /);
  });
  it("the reason and the brief for Astra are recorded", () => {
    const doc = read("docs/design/living-mascot-integration.md");
    expect(doc).toMatch(/Mouth brief for Astra/);
    expect(read("docs/open-questions.md")).toMatch(/LIVING_LAYER_ON/);
  });
});

describe("A1 founder review: full screen, and the mouth while counting aloud", () => {
  const { fillScreen, MAX_GROW } = require("../../review/teaching/g2-fill.cjs");
  const G = JSON.parse(read("review/teaching/g2-scene.json"));
  type Box = { x: number; y: number; w: number; h: number };
  const views = Object.keys(G.views);
  const screens: [number, number][] = [
    [390, 690], // an iPhone inside the Claude app (the founder's screenshot)
    [390, 844],
    [430, 932],
    [360, 640],
    [844, 340],
    [820, 1180],
    [1366, 900],
  ];

  it("fills the screen (no bands) whenever the shape is near the design shape", () => {
    for (const view of views)
      for (const [sw, sh] of screens) {
        const v = G.views[view];
        const { g, k } = fillScreen(v, sw, sh);
        expect(k).toBeCloseTo(Math.min(sw / v.w, sh / v.h), 9); // text and touch sizes unchanged
        const wantW = Math.min(sw, v.w * (1 + MAX_GROW) * k);
        const wantH = Math.min(sh, v.h * (1 + MAX_GROW) * k);
        expect(Math.abs(g.w * k - wantW)).toBeLessThan(1);
        expect(Math.abs(g.h * k - wantH)).toBeLessThan(1);
      }
  });

  it("the founder's iPhone screen is filled edge to edge", () => {
    const { g, k } = fillScreen(G.views["phone-portrait"], 390, 690);
    expect(g.w * k).toBeCloseTo(390, 6);
    expect(g.h * k).toBeCloseTo(690, 6);
  });

  it("keeps the teacher, bubble and buttons their size, on the desk, inside the scene", () => {
    for (const view of views)
      for (const teacher of [null, ...Object.keys(G.teachers)])
        for (const [sw, sh] of screens) {
          const v = { ...G.views[view], ...(teacher ? (G.teachers[teacher][view] ?? {}) : {}) };
          const { g } = fillScreen(v, sw, sh);
          for (const n of ["hero", "bubble", "sound", "logo", "exit"]) {
            expect(g[n].w).toBe(v[n].w);
            expect(g[n].h).toBe(v[n].h);
          }
          // The read-aloud button moves with its bubble.
          expect(g.sound.x - g.bubble.x).toBeCloseTo(v.sound.x - v.bubble.x, 9);
          expect(g.sound.y - g.bubble.y).toBeCloseTo(v.sound.y - v.bubble.y, 9);
          // The teacher still stands at the desk (within 3 design units of where it was).
          const was = v.hero.y + v.hero.h - v.lip.y;
          const now = g.hero.y + g.hero.h - g.lip.y;
          expect(Math.abs(now - was)).toBeLessThan(3);
          // The board grows and keeps its place among the bands.
          expect(g.slate.w).toBeGreaterThanOrEqual(v.slate.w);
          expect(g.slate.h).toBeGreaterThanOrEqual(v.slate.h);
          for (const n of ["bubble", "sound", "logo", "exit", "slate"]) {
            const b: Box = g[n];
            expect(b.x).toBeGreaterThanOrEqual(Math.min(0, v[n].x) - 1e-9);
            expect(b.x + b.w).toBeLessThanOrEqual(g.w + Math.max(0, v[n].x + v[n].w - v.w) + 1e-9);
          }
        }
  });

  it("on a wide board with no answers, the buttons take a narrow column, not half the board", () => {
    for (const I of [
      { w: 700, h: 300 },
      { w: 652, h: 537 },
    ]) {
      const B = P.boardLayout(I, { kind: "other", model: { kind: "blocks", tens: 4, loose: 6 } });
      expect(B.row).toBe(true);
      expect(B.footW).toBeLessThanOrEqual(84);
      expect(B.picture.w).toBeGreaterThanOrEqual(I.w - 84 - 8);
    }
    const d1 = read("review/teaching/D1Child.js");
    expect(d1).toMatch(/column=\{row\}/); // build keys stack in the narrow column
  });

  it("the scene uses the fill (not the old fixed shape)", () => {
    const scene = read("review/teaching/G2Scene.js");
    expect(scene).toMatch(/fillScreen\(geometry\(view, teacher\), screen\.w, screen\.h\)/);
    expect(read("review/teaching/prepare.sh")).toMatch(/g2-fill\.cjs/);
  });

  it("numbers said while counting are this frame's narration (the mouth follows them)", () => {
    const d1 = read("review/teaching/D1Child.js");
    // Every spoken line in the lesson player is tagged with the current authored frame.
    const calls = d1.match(/[^.]speak\([^\n]*\)/g) ?? [];
    expect(calls.length).toBeGreaterThan(5);
    for (const c of calls) expect(c).toMatch(/, frame\)$/);
    expect(d1).toMatch(/narration: sound && can \}/);
  });

  it("a later word of the same frame wakes listeners; other frames do not matter", () => {
    const n = createNarration();
    const heard: string[] = [];
    const off = n.listen((id: string) => heard.push(id));
    n.start("f1");
    n.end("f1", 100);
    n.start("f1");
    expect(n.playing("f1")).toBe(true);
    off();
    n.start("f2");
    expect(heard).toEqual(["f1", "f1"]);
  });

  it("a resting teacher wakes for the mouth only, never replaying a gesture", () => {
    const layer = read("mobile/livingMascot/LiveLayer.web.js");
    expect(layer).toMatch(/narration\.listen\(/);
    expect(layer).toMatch(/run\(again, limit\)/); // starts at the gesture's resting end
    expect(layer).toMatch(/id !== cue\.id/); // only words of this frame
    expect(layer).toMatch(
      /SPEAKS = new Set\(\["welcoming", "explaining", "pointing", "encouraging"\]\)/,
    );
    // At the resting end the body is still: only the mouth follows the audio.
    const E = LivingTeacher.create(library, () => {}, adapters);
    for (const pose of ["welcoming", "explaining", "pointing", "encouraging"]) {
      const t = E.begin({
        id: "f",
        teacher: "lion",
        pose,
        mode: "teaching",
        authorised: true,
        narration: true,
      });
      const ms = LivingTeacher.duration[pose];
      const s = E.sample(
        t,
        ms,
        { reducedMotion: false, systemReduced: false, muted: false },
        { ticket: t, playing: true, openness: 0.7 },
      );
      expect(s.settled).toBe(true);
      for (const part of [s.breath, s.nod, s.wave, s.cheer, s.blink, s.tilt])
        expect(Math.abs(part)).toBeLessThan(1e-9);
      expect(s.mouth).toBeCloseTo(0.7, 9);
    }
  });
});
