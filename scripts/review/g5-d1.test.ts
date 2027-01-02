// G5.1 (founder, 21 December 2026): the integrated D1 experience in the review player. Checks the
// authored teacher poses and their rules, that nothing in the later questions can carry a pose
// or a cue, the G3 pose pictures, the measured G2 scene, and that every D1 picture is drawn
// with the G4.1 blocks or the G4.2 number line inside its share of the chalkboard in all five
// G2 views.
import { createRequire } from "node:module";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, "../..");
const poses = require("../../docs/specs/master-teaching-library/mif3/teacher-poses.cjs");
const { lessons } = require("../../docs/specs/master-teaching-library/mif3/d1-place-value.cjs");
const { build } = require("../../review/teaching/d1-build.cjs");
const P = require("../../review/teaching/g5-pictures.cjs");
const G = require("../../review/teaching/g2-scene.json");
const VIEWS = JSON.parse(
  readFileSync(path.join(ROOT, "docs/design/intelligent-teaching/source/views.json"), "utf8"),
);
const MANIFEST = JSON.parse(
  readFileSync(path.join(ROOT, "docs/design/intelligent-teaching/teachers/manifest.json"), "utf8"),
);

// The lesson and layout modules are plain JavaScript: their values are loosely typed here.
type Loose = ReturnType<typeof JSON.parse>;
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));

describe("G5.1 teacher poses", () => {
  it("every D1 lesson follows the pose rules", () => {
    for (const l of lessons()) expect(poses.checkPoses(l), l.lessonId).toEqual([]);
  });

  it("refuses poses that break the rules", () => {
    const [A] = lessons();
    const bad = (edit: (l: Loose) => void) => {
      const l = clone(A);
      edit(l);
      return poses.checkPoses(l).join(" | ");
    };
    expect(bad((l) => (l.scenes[0].pose = "pointing"))).toMatch(/first scene welcomes/);
    expect(bad((l) => (l.scenes[3].pose = "welcoming"))).toMatch(/only the first/);
    expect(
      bad((l) => (l.scenes.find((s: Loose) => s.do.kind === "ask").pose = "pointing")),
    ).toMatch(/question shows thinking/);
    expect(
      bad((l) => (l.scenes.find((s: Loose) => s.do.kind === "finish").pose = "explaining")),
    ).toMatch(/finish celebrates/);
    expect(bad((l) => (l.scenes[3].pose = "celebrating"))).toMatch(/celebrating only/);
    expect(bad((l) => (l.scenes[3].pose = "thinking"))).toMatch(/thinking is for questions/);
    expect(
      bad((l) => (l.scenes.find((s: Loose) => s.do.kind === "makeTens").pose = "explaining")),
    ).toMatch(/points or encourages/);
    // Lesson C "last" shows only the blocks and the number: nothing to point at.
    const C = clone(lessons()[2]);
    C.scenes.find((s: Loose) => s.id === "last").pose = "pointing";
    expect(poses.checkPoses(C).join(" | ")).toMatch(/something in the picture/);
    expect(bad((l) => (l.scenes[2].pose = "waving"))).toMatch(/one of welcoming/);
    expect(bad((l) => (l.tasks[0].pose = "thinking"))).toMatch(/later questions have no pose/);
  });

  it("the review data carries scene poses and fixed response poses, and none for the later questions", () => {
    const d = build();
    expect(d.responsePoses).toEqual({
      right: "celebrating",
      help: "encouraging",
      reveal: "explaining",
    });
    for (const l of d.lessons)
      for (const loc of ["en", "af"]) {
        for (const s of l[loc].scenes) expect(poses.POSES).toContain(s.pose);
        for (const t of l[loc].tasks) expect(t).not.toHaveProperty("pose");
      }
  });

  it("the teacher's pose comes only from the authored frame, and never on your own", () => {
    const RP = build().responsePoses;
    const states = ["plain", "ask", "right", "wrong", "help", "reveal", "thanks", undefined];
    for (const st of states)
      for (const scenePose of [...poses.POSES, null, undefined]) {
        // Later questions: always the neutral portrait, whatever the state or the answer.
        expect(P.teacherPose("later", st, scenePose, RP), `later ${st}`).toBeNull();
        const want =
          st === "right"
            ? RP.right
            : st === "help"
              ? RP.help
              : st === "reveal"
                ? RP.reveal
                : (scenePose ?? null);
        expect(P.teacherPose("lesson", st, scenePose, RP), `lesson ${st} ${scenePose}`).toBe(want);
      }
    // The player uses this function and nothing else for the pose.
    const src = readFileSync(path.join(ROOT, "review/teaching/D1Child.js"), "utf8");
    const block = src.slice(src.indexOf("if (g2) {"), src.indexOf("<G2Scene"));
    expect(block).toMatch(
      /const pose = P\.teacherPose\(mode, st\.mode, scene\.pose, responsePoses\)/,
    );
    expect(block).toMatch(/P\.still\(st\.model\)/);
    // Both player paths draw the later picture still, with no motion and no counting aloud.
    expect(src.match(/mode === "later" \? P\.still\(st\.model\) : st\.model/g)?.length).toBe(2);
    expect(src.match(/motion=\{motion && mode !== "later"\}/g)?.length).toBe(2);
    expect(src.match(/sound && mode !== "later" && speak/g)?.length).toBe(2);
  });

  it("later questions show the picture with nothing lit, counted or moving", () => {
    const d = build();
    for (const l of d.lessons)
      for (const t of l.en.tasks) {
        const s = P.still(t.show);
        expect(s).not.toHaveProperty("light");
        expect(s).not.toHaveProperty("count");
        expect(s).not.toHaveProperty("anim");
        expect(s).not.toHaveProperty("sum");
        // Only a meaning question shows digits, and only the number it names.
        // (G5.1A: a ".ones" question names the ones digit.)
        if (t.form === "meaning")
          expect(t.q ?? t.say).toContain(
            t.id.endsWith(".ones") ? t.show.digits.slice(-1) : t.show.digits.slice(0, 1),
          );
        else expect(t.show).not.toHaveProperty("digits");
      }
    // still() also drops a sum ("30 + 8") if a task ever has one.
    expect(P.still({ kind: "blocks", tens: 3, loose: 8, digits: "38", sum: true })).toEqual({
      kind: "blocks",
      tens: 3,
      loose: 8,
      digits: "38",
    });
  });
});

describe("G5.1 teacher pictures", () => {
  const ids = Object.keys(MANIFEST.teachers);
  it("has six 640 px poses and a neutral model for every G3 teacher, small enough for phones", () => {
    expect(ids).toHaveLength(10);
    for (const id of ids) {
      expect(
        existsSync(path.join(ROOT, `mobile/assets/mascots/optimised/${id}-neutral.webp`)),
        id,
      ).toBe(true);
      for (const p of poses.POSES) {
        const f = path.join(ROOT, `mobile/assets/mascots/poses/${id}/${p}.webp`);
        expect(existsSync(f), `${id} ${p}`).toBe(true);
        const b = readFileSync(f);
        expect(b.subarray(0, 4).toString("latin1") + b.subarray(8, 12).toString("latin1")).toBe(
          "RIFFWEBP",
        );
        expect(statSync(f).size).toBeLessThan(150_000);
      }
    }
  });

  it("the player's picture map names exactly these teachers and poses", () => {
    const src = readFileSync(path.join(ROOT, "review/teaching/teacherAssets.js"), "utf8");
    for (const id of ids) {
      expect(src).toContain(`${id}-neutral.webp`);
      for (const p of poses.POSES) expect(src).toContain(`poses/${id}/${p}.webp`);
    }
    expect((src.match(/require\(/g) ?? []).length).toBe(ids.length * 7);
  });
});

describe("G5.1 scene geometry", () => {
  it("is measured for the five G2 views and every teacher", () => {
    expect(Object.keys(G.views).sort()).toEqual(Object.keys(VIEWS).sort());
    for (const [name, v] of Object.entries<Loose>(G.views)) {
      expect([v.w, v.h]).toEqual([VIEWS[name].width, VIEWS[name].height]);
      const inside = (b: Loose) =>
        b.x >= -8 && b.y >= -8 && b.x + b.w <= v.w + 8 && b.y + b.h <= v.h + 8;
      for (const k of ["hero", "bubble", "slate", "exit", "sound", "logo"])
        expect(inside(v[k]), `${name} ${k}`).toBe(true);
      expect(Math.min(v.exit.w, v.exit.h), `${name} close button`).toBeGreaterThanOrEqual(44);
      expect(Math.min(v.sound.w, v.sound.h), `${name} read-aloud button`).toBeGreaterThanOrEqual(
        44,
      );
    }
    expect(Object.keys(G.teachers).sort()).toEqual(Object.keys(MANIFEST.teachers).sort());
  });
});

describe("G5.1 pictures on the chalkboard", () => {
  const d = build();
  const inner = (v: Loose) => ({
    w: v.slate.w - v.frame.l - v.frame.r,
    h: v.slate.h - v.frame.t - v.frame.b,
  });
  // Every screen of every lesson, each picture it can show, and the board share it gets.
  const screens: {
    where: string;
    kind: string;
    options: Loose[];
    model: Loose;
    makeTens?: boolean;
    tapEach?: boolean;
    later?: boolean;
    states?: Loose[];
  }[] = [];
  for (const l of d.lessons) {
    for (const s of l.en.scenes) {
      const base = { kind: s.kind === "ask" ? "ask" : "other", options: s.options ?? [] };
      screens.push({
        where: `${l.lessonId} ${s.id}`,
        ...base,
        model: s.show,
        makeTens: s.kind === "makeTens",
        tapEach: s.kind === "tapEach",
      });
      if (s.help) {
        screens.push({
          where: `${l.lessonId} ${s.id} help`,
          kind: "other",
          options: [],
          model: s.help.show,
        });
        screens.push({
          where: `${l.lessonId} ${s.id} why`,
          kind: "other",
          options: [],
          model: s.help.why,
        });
      }
      // G5.1A: the fullest picture a child can build, at the cube size kept while building, and
      // the digits once both have been tapped (with the "40 + 6" line).
      if (s.kind === "build") {
        const most = P.buildStates(s.target)[0];
        const full =
          s.show.kind === "line"
            ? { ...s.show, big: Math.floor(s.show.end / 10), small: 0 }
            : { ...s.show, ...most };
        screens.push({
          where: `${l.lessonId} ${s.id} built`,
          kind: "other",
          options: [],
          model: full,
          states: P.buildStates(s.target),
        });
      }
      if (s.kind === "tapDigits")
        screens.push({
          where: `${l.lessonId} ${s.id} both`,
          kind: "other",
          options: [],
          model: { ...s.show, light: "both", sum: true },
        });
      if (s.after)
        screens.push({
          where: `${l.lessonId} ${s.id} after`,
          kind: "other",
          options: [],
          model: s.after,
        });
    }
    for (const t of l.en.tasks)
      screens.push({
        where: `${l.lessonId} ${t.id}`,
        kind: t.type ? "type" : "ask",
        options: t.options ?? [],
        model: P.still(t.show),
        later: true,
      });
  }

  for (const view of Object.keys(VIEWS))
    it(`every D1 picture and answer card fits in ${view}`, () => {
      const v = G.views[view];
      const I = inner(v);
      const problems: string[] = [];
      for (const sc of screens) {
        const B = P.boardLayout(I, { kind: sc.kind, options: sc.options, model: sc.model });
        // Back button 48 px (child minimum); the progress bar keeps clear of the frame's leaf
        // and still has room.
        if (B.top < 48) problems.push(`${sc.where}: top row ${B.top} px`);
        // G5.1A: the phase sign sits in the same row.
        const sign = P.signSize(I.w, B.top);
        if (I.w - B.top - Math.max(B.top, P.LEAF_W) - sign.w - 2 * P.SIGN_GAP < 120)
          problems.push(`${sc.where}: progress bar too short`);
        const box = B.picture;
        if (box.h < 60) problems.push(`${sc.where}: picture only ${Math.round(box.h)} px tall`);
        const m = sc.model;
        if (m.kind === "blocks") {
          const L = P.blockLayout(m, box, {
            states: sc.states ?? P.blockStates(m, sc.makeTens),
            labels: !sc.later,
            interactive: sc.tapEach,
          });
          if (!L) problems.push(`${sc.where}: blocks do not fit`);
          else {
            // Blocks a child counts alone (later questions) need to be bigger than a passing picture.
            const least = sc.later ? 14 : 10;
            if (L.cubePx < least) problems.push(`${sc.where}: cubes ${L.cubePx.toFixed(1)} px`);
            for (const c of L.cubes)
              if (c.hit && (c.hit.w < 44 || c.hit.h < 44))
                problems.push(`${sc.where}: tap area below 44 px`);
            // G5.1A: everything stays inside the picture box, the "10 20 30" under the rods
            // included (18 px text, 22 px tall), so nothing runs off the board.
            for (const c of L.cubes)
              if (c.y < box.y - 0.5 || c.y + L.box > box.y + box.h + 0.5)
                problems.push(`${sc.where}: a cube outside the picture`);
            if (!sc.later)
              for (const r of L.rods)
                if (r.labelY + 22 > box.y + box.h + 0.5)
                  problems.push(`${sc.where}: rod label below the picture`);
          }
        }
        if (m.kind === "line") {
          const r = P.lineScene(m, box, { fontPx: P.lineFont(box.w) });
          for (const p of r.problems) problems.push(`${sc.where}: ${p}`);
        }
        if (sc.kind === "type") {
          if (B.pad.w > B.footW || B.pad.h > B.footH || B.footH > I.h - B.top)
            problems.push(`${sc.where}: number pad does not fit`);
          if (B.pad.keyW < 48 || B.pad.keyH < 48)
            problems.push(`${sc.where}: pad keys below 48 px`);
        }
        if (sc.kind === "ask") {
          const a = P.answerSize(sc.options, B.room);
          if (a.tooSmall) problems.push(`${sc.where}: no room for the number-line answers`);
          if (Math.min(a.w, a.h) < 48)
            problems.push(`${sc.where}: answer cards ${Math.round(a.w)}x${Math.round(a.h)}`);
          const states = sc.options
            .filter((o: Loose) => o.kind === "blocks")
            .map((o: Loose) => ({ tens: o.tens, loose: o.loose }));
          for (const o of sc.options) {
            const cardBox = { x: 0, y: 0, w: a.w, h: a.h };
            if (o.kind === "blocks" && !P.blockLayout(o, cardBox, { states, labels: false }))
              problems.push(`${sc.where}: answer blocks do not fit`);
            if (o.kind === "line")
              for (const p of P.lineScene(o, cardBox, { fontPx: a.fontPx }).problems)
                problems.push(`${sc.where} answer: ${p}`);
          }
        }
      }
      expect(problems).toEqual([]);
    });

  it("a demonstration's counted jump travels and the rest wait", () => {
    const m = { kind: "line", end: 50, big: 4, small: 6 };
    expect(P.lineProgress(m, { mode: "tens", total: 4 }, 2, 0.5)).toEqual([
      1, 0.5, 0, 0, 0, 0, 0, 0, 0, 0,
    ]);
    expect(P.lineProgress(m, { mode: "on", total: 6 }, 1, 0.25)).toEqual([
      1, 1, 1, 1, 0.25, 0, 0, 0, 0, 0,
    ]);
    expect(P.lineProgress(m, null, 0)).toEqual(Array(10).fill(1));
  });

  it("making tens keeps one cube size and each block's identity", () => {
    const m = { kind: "blocks", tens: 0, loose: 23 };
    const states = P.blockStates(m, true);
    expect(states).toEqual([
      { tens: 0, loose: 23 },
      { tens: 1, loose: 13 },
      { tens: 2, loose: 3 },
    ]);
    const box = { x: 0, y: 0, w: 296, h: 220 };
    const Ls = states.map((c: Loose) => P.blockLayout({ kind: "blocks", ...c }, box, { states }));
    expect(new Set(Ls.map((L: Loose) => L.scale)).size).toBe(1);
    // Block 5 is loose before, then the sixth cube of the first rod.
    expect(Ls[0].cubes[5].loose).toBe(5);
    expect(Ls[1].cubes[5]).toMatchObject({ rod: 0, row: 5 });
    // Every count keeps 23 blocks.
    for (const L of Ls) expect(L.cubes).toHaveLength(23);
  });

  it("screen-reader words describe the jumps but never where they land", () => {
    expect(P.lineWords({ end: 50, big: 4, small: 6 }, "en")).toBe(
      "Number line from 0 to 50. 4 jumps of 10. 6 jumps of 1.",
    );
    expect(P.lineWords({ end: 30, big: 1, small: 1 }, "af")).toBe(
      "Getallelyn van 0 tot 30. 1 sprong van 10. 1 sprong van 1.",
    );
    expect(P.lineWords({ end: 50, big: 4, small: 6 }, "en")).not.toMatch(/46/);
  });
});
