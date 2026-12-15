const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const read = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");
test("premium dashboard keeps selected mascot, shared responsive grid and navigation", () => {
  const home = read("AdventureHome.js");
  assert.match(home, /<Mascot\s+source=\{buddy\}/);
  assert.match(home, /<WoodenSign hanging/);
  assert.match(home, /<GradePlaque>/);
  assert.match(home, /<GoldButton onPress=\{\(\) => open\("practice"\)\}/);
  assert.match(home, /centres\.map/);
  assert.match(home, /onPress=\{\(\) => open\(c\[0\]\)\}/);
  assert.match(home, /responsive\.tileWidth/);
  assert.match(home, /premium\.tileCaption/);
  assert.match(home, /<WoodenSign light>/);
  assert.match(home, /Daily missions are not connected yet/);
  assert.match(home, /School calendar not connected yet/);
  assert.match(home, /AsyncStorage\.setItem\(key, "done"\)/);
});
test("premium surfaces preserve brand palette and press accessibility", () => {
  const ui = read("PremiumUI.js");
  assert.match(ui, /backgroundColor: WRAGGIES\.gold/);
  assert.match(ui, /backgroundColor: WRAGGIES\.teal/);
  assert.match(ui, /accessibilityRole="button"/);
  assert.match(ui, /accessibilityState=\{\{ disabled \}\}/);
  assert.match(ui, /pressed && premium\.pressed/);
  assert.match(ui, /require\("\.\/assets\/adventure\/wood\.webp"\)/);
  const live = read("LiveLearner.js");
  assert.match(live, /onPress=\{onLogout\}/);
  assert.match(live, /<BrandWordmark \/>/);
});

test("dashboard uses artwork backgrounds with real controls and no baked text", () => {
  const ui = read("PremiumUI.js"), home = read("AdventureHome.js");
  assert.match(ui, /require\("\.\/premiumGraphics\.cjs"\)/);
  assert.match(ui, /<GraphicBackdrop source=\{graphics\.hanging\}/);
  assert.match(ui, /<GraphicBackdrop source=\{graphics\.mission\}/);
  assert.match(ui, /graphics\[variant === "teal" \? "teal" : "gold"\]/);
  assert.match(home, /<GraphicBackdrop source=\{graphics\.tile\}/);
  assert.match(home, /<MissionPanel style=\{s\.mission\}>/);
  assert.match(read("MobileAccess.js"), /<GoldButton onPress=\{onPress\}/);
});
test("graphic bundle is either not uploaded yet or contains five intact transparent PNGs", () => {
  const crypto = require("node:crypto");
  const art = require("../premiumGraphics.cjs");
  const expected = {
    tile: "517caccd7081532877a6bca08c1f128d5df74d6c844654dee229f76dc9b6a019",
    gold: "dd64572beaee369ad7f59286c10c0d595a471be5b3ae0e65a10363d541796422",
    hanging: "58e9a62d882c61b0397da08a24415263e1233cfab94b63ade1296b28cdfe56fe",
    mission: "329389b28da0df68ad820d78964d90f3723738f977c36d6fc3e33c7739473d7a",
    teal: "e4e7758ee9beaff850e469cf943b9e041708a7b9f6cdfaf8334f8eaf419a144c",
  };
  if (Object.keys(art).length === 0) {
    assert.notEqual(process.env.WRAGGIES_REQUIRE_GRAPHICS, "1", "Approved artwork bundle has not been uploaded");
    return; // Existing native fallback remains buildable until the artwork upload.
  }
  assert.deepEqual(Object.keys(art).sort(), Object.keys(expected).sort());
  for (const key of Object.keys(expected)) {
    const asset = art[key];
    assert.match(asset.uri, /^data:image\/png;base64,/);
    const data = Buffer.from(asset.uri.split(",")[1], "base64");
    assert.equal(crypto.createHash("sha256").update(data).digest("hex"), expected[key], key);
    assert.equal(data.readUInt32BE(16), asset.width, key);
    assert.equal(data.readUInt32BE(20), asset.height, key);
    assert.equal(data[25], 6, key);
  }
});

test("graphic backdrops cannot impose intrinsic PNG dimensions on native controls", () => {
  const ui = read("PremiumUI.js");
  assert.match(ui, /backdropHost: \{ \.\.\.StyleSheet\.absoluteFillObject, overflow: "hidden" \}/);
  assert.match(ui, /backdropImage: \{ position: "absolute", top: 0, left: 0 \}/);
  assert.match(ui, /onLayout=\{measure\} style=\{s\.backdropHost\}/);
  assert.match(ui, /event\.nativeEvent\.layout/);
  assert.match(ui, /width <= 0 \|\| height <= 0/);
  assert.match(ui, /source=\{\{ uri: source\.uri \}\}/);
  assert.match(ui, /style=\{\[s\.backdropImage, frame\]\}/);
  assert.doesNotMatch(ui, /backdropHost:[^\n]*width:|backdropImage:[^\n]*height:/);
  assert.match(ui, /const showGraphic = graphicsReady && useGraphic/);
  assert.match(read("MobileAccess.js"), /<GoldButton onPress=\{onPress\} disabled=\{disabled\} variant=\{variant\} useGraphic=\{false\}>/);
});
