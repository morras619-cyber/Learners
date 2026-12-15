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
  assert.match(ui, /require\("\.\/assets\/premium\/gold\.png"\)/);
  assert.match(ui, /<GraphicBackdrop source=\{graphics\.hanging\}/);
  assert.match(ui, /<GraphicBackdrop source=\{graphics\.mission\}/);
  assert.match(ui, /graphics\[variant === "teal" \? "teal" : "gold"\]/);
  assert.match(home, /<GraphicBackdrop source=\{graphics\.tile\}/);
  assert.match(home, /<MissionPanel style=\{s\.mission\}>/);
  assert.match(read("MobileAccess.js"), /<GoldButton onPress=\{onPress\}/);
});
test("all five bundled PNG files exactly match the uploaded artwork", () => {
  const crypto = require("node:crypto");
  const expected = {
    tile: ["517caccd7081532877a6bca08c1f128d5df74d6c844654dee229f76dc9b6a019", 760, 746],
    gold: ["dd64572beaee369ad7f59286c10c0d595a471be5b3ae0e65a10363d541796422", 760, 205],
    hanging: ["58e9a62d882c61b0397da08a24415263e1233cfab94b63ade1296b28cdfe56fe", 760, 385],
    mission: ["329389b28da0df68ad820d78964d90f3723738f977c36d6fc3e33c7739473d7a", 760, 366],
    teal: ["e4e7758ee9beaff850e469cf943b9e041708a7b9f6cdfaf8334f8eaf419a144c", 760, 204],
  };
  const ui = read("PremiumUI.js");
  for (const [key, [hash, width, height]] of Object.entries(expected)) {
    const data = fs.readFileSync(path.join(__dirname, "../assets/premium", key + ".png"));
    assert.equal(crypto.createHash("sha256").update(data).digest("hex"), hash, key);
    assert.equal(data.readUInt32BE(16), width, key);
    assert.equal(data.readUInt32BE(20), height, key);
    assert.equal(data[25], 6, key);
    assert.ok(ui.includes('require("./assets/premium/' + key + '.png")'), key);
  }
  assert.doesNotMatch(ui, /premiumGraphics\.cjs|data:image/);
});
test("decorative artwork uses measured parent dimensions and safe load fallbacks", () => {
  const ui = read("PremiumUI.js");
  const home = read("AdventureHome.js");
  assert.match(ui, /backdropHost: \{ position: "absolute", top: 0, left: 0, overflow: "hidden" \}/);
  assert.match(ui, /backdropImage: \{ position: "absolute", top: 0, left: 0 \}/);
  assert.match(ui, /event\.nativeEvent\.layout/);
  assert.match(ui, /width <= 0 \|\| height <= 0/);
  assert.match(ui, /source=\{source\} resizeMode=\{resizeMode\}/);
  assert.match(ui, /style=\{\[s\.backdropImage, surface\.frame\]\}/);
  assert.match(ui, /onLoad=\{surface\.onLoad\} onError=\{surface\.onError\}/);
  assert.equal((ui.match(/onLayout=\{surface\.onLayout\}/g) || []).length, 3);
  assert.match(home, /onPress=\{\(\) => open\(c\[0\]\)\} onLayout=\{surface\.onLayout\}/);
  assert.match(ui, /showGraphic && surface\.loaded && s\.loadedSurface/);
  assert.match(ui, /graphicsReady && surface\.loaded && s\.loadedSurface/);
  assert.match(home, /useArtwork && surface\.loaded && s\.loadedTile/);
  assert.match(ui, /graphicHanging: \{ backgroundColor: "#8D5029"/);
  assert.doesNotMatch(ui, /graphicButton: \{ backgroundColor: "transparent"|graphicMission: \{ backgroundColor: "transparent"/);
  assert.match(read("MobileAccess.js"), /<GoldButton onPress=\{onPress\} disabled=\{disabled\} variant=\{variant\} useGraphic=\{false\}>/);
});

test("dashboard artwork geometry keeps ropes at the header, CTA proportions and tile slots aligned", () => {
  const home = read("AdventureHome.js"), ui = read("PremiumUI.js");
  const { tileSlots, GOLD_BUTTON_RATIO, MISSION_BUTTON_MAX_WIDTH, TILE_RATIO } = require("../premiumGeometry.cjs");
  assert.equal(GOLD_BUTTON_RATIO, 760 / 205);
  assert.equal(MISSION_BUTTON_MAX_WIDTH, 220);
  assert.match(home, /landscape: \{ paddingHorizontal: 12, paddingTop: 0/);
  assert.match(home, /sign: \{ flex: 1, alignSelf: "flex-start"/);
  assert.match(home, /artResizeMode="contain"/);
  assert.match(home, /maxWidth: MISSION_BUTTON_MAX_WIDTH, aspectRatio: GOLD_BUTTON_RATIO/);
  assert.match(ui, /resizeMode=\{artResizeMode\}/);
  assert.match(home, /resizeMode=\{slots \? "cover" : "contain"\}/);
  assert.match(home, /const useArtwork = graphicsReady && fontScale <= 1.25/);
  for (const width of [100, 110, 120, 170, 250]) {
    const height = width / TILE_RATIO;
    const { art, caption, image } = tileSlots(width, height);
    assert.ok(art.left > 0 && art.left + art.width < width);
    assert.ok(art.top + art.height < caption.top);
    assert.ok(caption.top + caption.height < height);
    assert.equal(image.width, art.width);
    assert.equal(image.height, art.height);
  }
});
