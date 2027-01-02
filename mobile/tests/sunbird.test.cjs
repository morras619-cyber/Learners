const { test } = require("node:test");
const assert = require("node:assert/strict");
const { path, exposure, delay } = require("../sunbirdMotion.cjs");

test("the sunbird leaves the screen before crossing back and settles at the same perch", () => {
  const start = path.find(([ms]) => ms === 0);
  assert.deepEqual(path.at(-1).slice(1), start.slice(1));
  for (let i = 1; i < path.length; i++) {
    const [ms, x, , scale] = path[i];
    assert.ok(ms > path[i - 1][0]);
    assert.ok(scale > 0 && scale <= 1);
    if (x > path[i - 1][1]) {
      assert.ok(path[i - 1][1] < 0 && x > 1536);
    }
  }
  assert.ok(path.some(([, x]) => x < 0));
  assert.ok(path.some(([, x]) => x > 1536));
  for (let i = 0; i < 100; i++) {
    const wait = delay();
    assert.ok(wait >= 30000 && wait <= 60000);
  }
});

test("one drawing at a time, with alternating strokes on departure and approach", () => {
  const poses = ["sing", "look", "spring", "up", "down", "land"];
  const tracks = poses.map(exposure);
  function visible(ms) {
    return poses.filter((_, i) => tracks[i].findLast(([t]) => t <= ms)[1]);
  }
  for (let ms = -2000; ms <= path.at(-1)[0]; ms += 5) {
    assert.equal(visible(ms).length, 1);
  }
  for (const ms of [235, 3000]) {
    assert.deepEqual(visible(ms), ["up"]);
    assert.deepEqual(visible(ms + 65), ["down"]);
  }
  assert.deepEqual(visible(4300), ["land"]);
  assert.deepEqual(visible(0), ["sing"]);
  assert.deepEqual(visible(path.at(-1)[0]), ["sing"]);
});
