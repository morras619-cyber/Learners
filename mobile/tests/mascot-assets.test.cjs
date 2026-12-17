const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
test("all ten selected companions resolve to three distinct existing optimised poses", () => {
  const root = path.resolve(__dirname, "..");
  const source = fs
    .readFileSync(path.join(root, "mascotAssets.js"), "utf8")
    .replace(/export /g, "");
  const { buddies, mascotExpression } = vm.runInNewContext(
    source + "\n({ buddies, mascotExpression });",
    {
      require: (name) => {
        assert.ok(fs.statSync(path.join(root, name)).size > 0);
        return name;
      },
    },
  );
  const ids = [
    "lion",
    "rhino",
    "elephant",
    "fox",
    "giraffe",
    "owl",
    "panda",
    "penguin",
    "rabbit",
    "zebra",
  ];
  assert.deepEqual(Object.keys(buddies).sort(), ids.sort());
  for (const id of ids) {
    const full = buddies[id];
    assert.equal(mascotExpression(full), full);
    assert.equal(
      mascotExpression(full, "neutral"),
      "./assets/mascots/optimised/" + id + "-neutral.webp",
    );
    assert.equal(
      mascotExpression(full, "excited"),
      "./assets/mascots/optimised/" + id + "-excited.webp",
    );
    assert.equal(mascotExpression(full, "unknown"), full);
  }
  assert.equal(mascotExpression(999, "excited"), 999);
});
