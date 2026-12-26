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

test("each forward portrait preserves master dimensions and fits its blink overlay", () => {
  const root = path.resolve(__dirname, "..", "assets");
  const masters = require("../assets/mascots/inventory.json")["front-facing"];
  const portraits = Object.keys(masters).filter((name) => name.endsWith("-neutral"));
  assert.equal(portraits.length, 10);
  // Transparent WebPs store canvas dimensions minus one in the VP8X header.
  function canvas(name) {
    const data = fs.readFileSync(path.join(root, name));
    assert.equal(data.toString("ascii", 12, 16), "VP8X", name);
    return [data.readUIntLE(24, 3) + 1, data.readUIntLE(27, 3) + 1];
  }
  for (const name of portraits) {
    const master = fs.readFileSync(path.join(root, "mascots/front-facing", masters[name].source));
    const [width, height] = canvas("mascots/optimised/" + name + ".webp");
    assert.equal(width, master.readUInt32BE(16), name);
    assert.equal(height, master.readUInt32BE(20), name);
    const [w, h] = canvas("workshop/" + name.replace("-neutral", "-blink.webp"));
    // Both layers are centred with contain. Allow subpixel rounding at each edge.
    const edgeOffset = Math.abs((height * w) / width - h) / 2;
    assert.ok(edgeOffset < 1, name);
  }
});
