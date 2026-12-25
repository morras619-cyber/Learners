const test = require("node:test");
const assert = require("node:assert/strict");
const { ids, labels, af, mascotId, missionKey } = require("../previewProfile.cjs");
// The sample missions load only with preview tools on, as in the preview app (A-SAF-2).
process.env.EXPO_PUBLIC_PREVIEW_TOOLS = "1";
const { daily, dayKey, missions } = require("../daily.cjs");
test("ten unique bilingual companions and safe fallback", () => {
  assert.equal(new Set(ids).size, 10);
  assert.equal(labels.length, 10);
  assert.equal(af.length, 10);
  for (const id of ids) assert.equal(mascotId(id), id);
  assert.equal(mascotId(null), "rhino");
  assert.equal(mascotId("unknown"), "rhino");
});
test("mission identity separates profiles and dates", () => {
  assert.notEqual(missionKey("a", "2026-12-12"), missionKey("b", "2026-12-12"));
  assert.notEqual(missionKey("a", "2026-12-12"), missionKey("a", "2026-12-13"));
  assert.throws(() => missionKey("", "2026-12-12"));
});
test("four day rotation and valid answer keys", () => {
  const days = Array.from({ length: 5 }, (_, i) => new Date(2026, 11, 12 + i));
  assert.equal(new Set(days.slice(0, 4).map((d) => daily(d)[0])).size, 4);
  assert.equal(daily(days[0]), daily(days[4]));
  assert.equal(dayKey(days[0]), "2026-12-12");
  for (const m of missions) assert.ok(m[5] >= 0 && m[5] < m[4].length);
});
