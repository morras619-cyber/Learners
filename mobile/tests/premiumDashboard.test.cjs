const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const read = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");
test("premium dashboard keeps selected mascot, shared responsive grid and navigation", () => {
  const home = read("AdventureHome.js");
  assert.match(home.slice(home.indexOf("function FlowingDashboard")), /<BuddyPortrait\s+buddy=\{buddy\}/);
  assert.match(read("CapeHome.js"), /<BuddyPortrait\s+buddy=\{buddy\}/);
  assert.match(read("BuddyPortrait.js"), /mascotExpression\(buddy, "neutral"\)/);
  assert.match(home, /<WoodenSign hanging/);
  assert.match(home, /<GradePlaque>/);
  // The tutor's one button (founder direction, 18 December 2026); the Practice Centre otherwise.
  assert.match(home, /<GoldButton onPress=\{mission\?\.start \?\? \(\(\) => open\("practice"\)\)\}/);
  assert.match(home, /centres\.map/);
  assert.match(home, /onPress=\{\(\) => open\(c\[0\]\)\}/);
  assert.match(home, /responsive\.tileWidth/);
  assert.match(home, /premium\.tileCaption/);
  assert.match(home, /<CalendarBoard lang=\{lang\}/);
  assert.doesNotMatch(home, /Upcoming school tests|Komende skooltoetse|<WoodenSign light>/);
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

test("dashboard keeps corrected rope anchoring and CTA proportions", () => {
  const home = read("AdventureHome.js"), ui = read("PremiumUI.js");
  const { GOLD_BUTTON_RATIO, MISSION_BUTTON_MAX_WIDTH } = require("../premiumGeometry.cjs");
  assert.equal(GOLD_BUTTON_RATIO, 760 / 205);
  assert.equal(MISSION_BUTTON_MAX_WIDTH, 220);
  assert.match(home, /landscape: \{ paddingHorizontal: 12, paddingTop: 0/);
  assert.match(home, /sign: \{ flex: 1, alignSelf: "flex-start"/);
  assert.match(home, /artResizeMode="contain"/);
  assert.match(home, /maxWidth: MISSION_BUTTON_MAX_WIDTH, aspectRatio: GOLD_BUTTON_RATIO/);
  assert.match(ui, /resizeMode=\{artResizeMode\}/);
});
test("feature tiles keep explicit dimensions and visible in-flow children", () => {
  const home = read("AdventureHome.js");
  const tile = home.slice(home.indexOf("function DashboardTile("), home.indexOf("const s = StyleSheet.create({"));
  assert.match(tile, /<GraphicBackdrop source=\{graphics\.tile\} surface=\{surface\}/);
  assert.match(tile, /<View style=\{\[premium\.tileWell/);
  assert.match(tile, /<Image source=\{art\[c\[0\]\]\}/);
  assert.match(tile, /resizeMode=\{useArtwork \? "cover" : "contain"\}/);
  assert.match(tile, /<View style=\{\[premium\.tileCaption/);
  assert.match(tile, /<Text style=\{\[s\.label/);
  assert.match(tile, /useArtwork && metrics\.frame/);
  assert.match(tile, /useArtwork && metrics\.well/);
  assert.match(tile, /useArtwork && metrics\.caption/);
  assert.doesNotMatch(tile, /positionedWell|positionedCaption|surface\.frame/);
  assert.match(home, /graphicTileWell: \{ flex: 0, flexShrink: 0/);
  assert.match(home, /art: \{ width: "100%", height: 82/);
});
test("tile dimensions fit their grid and keep content within the source artwork", () => {
  const { dashboardTileMetrics } = require("../premiumGeometry.cjs");
  const { homeLayout } = require("../responsive.cjs");
  for (const width of [320, 340, 350, 375, 390, 430, 768, 1100, 1440]) {
    for (const scale of [1, 1.2, 1.4, 2]) {
      const columns = homeLayout(width, scale).columns;
      const m = dashboardTileMetrics(width, columns, scale);
      if (scale > 1.25) { assert.equal(m, null); continue; }
      assert.ok(m, String(width));
      const { frame, well, image, caption } = m;
      assert.ok(frame.width * columns + 7 * (columns - 1) <= Math.min(1100, width) - 24);
      assert.ok(frame.height >= 116 && frame.minHeight === frame.height);
      assert.ok(frame.paddingTop >= 0.075 * frame.height);
      assert.ok((frame.paddingTop + well.height + caption.height) <= .90 * frame.height + 2);
      assert.ok(well.width < frame.width && caption.width < frame.width);
      assert.ok(caption.height >= 26);
      assert.equal(image.width, well.width);
      assert.equal(image.height, well.height);
    }
  }
});
test("mascot and mission retain head clearance and interior content padding", () => {
  const home = read("AdventureHome.js"), ui = read("PremiumUI.js");
  assert.match(home, /buddy: \{ width: "45%", height: 155, marginBottom: -46/);
  assert.ok(142 + 46 - 155 >= 16);
  assert.match(ui, /graphicMission: \{[^}]*minHeight: 190, paddingTop: 55, paddingBottom: 34, paddingHorizontal: 32, gap: 4/);
});

test("mission thumbnail overscans its original clipped window without affecting feature tiles", () => {
  const home = read("AdventureHome.js");
  assert.match(home, /missionArt: \{ width: 64, height: 64,[^}]*alignItems: "center", justifyContent: "center",[^}]*overflow: "hidden"/);
  assert.match(home, /missionArtImage: \{ width: 70, height: 70, flexShrink: 0 \}/);
  assert.match(home, /source=\{art\.practice\} style=\{s\.missionArtImage\} resizeMode="cover"/);
});

test("calendar board attaches below outer tiles and has a real calendar route", () => {
  const home = read("AdventureHome.js");
  const { calendarBoardMetrics } = require("../premiumGeometry.cjs");
  const { homeLayout } = require("../responsive.cjs");
  assert.match(home, /require\("\.\/assets\/premium\/calendar\.webp"\)/);
  assert.match(home, /source\?\.width > 1/);
  assert.match(home, /<CalendarBoard lang=\{lang\} open=\{open\}/);
  assert.match(home, /grid: \{[^}]*position: "relative", zIndex: 2/);
  assert.match(home, /hangingCalendar: \{[^}]*position: "relative", zIndex: 0/);
  assert.match(home, /onPress=\{\(\) => open\("calendar"\)\}/);
  assert.match(read("App.js"), /page === "calendar"/);
  assert.match(read("LiveLearner.js"), /page === "calendar"/);
  const data = fs.readFileSync(path.join(__dirname, "../assets/premium/calendar.webp"));
  assert.equal(data.toString("ascii", 0, 4), "RIFF");
  assert.equal(data.toString("ascii", 8, 12), "WEBP");
  assert.equal(data.toString("ascii", 12, 16), "VP8X");
  assert.ok(data[20] & 0x10, "Calendar artwork must retain transparency");
  assert.equal(data.readUIntLE(24, 3) + 1, 1100);
  assert.equal(data.readUIntLE(27, 3) + 1, 390);
  for (const width of [350, 375, 390, 430, 768, 1100, 1440]) {
    const m = calendarBoardMetrics(width, homeLayout(width).columns);
    assert.ok(m);
    const available = Math.floor(Math.min(1100, width) - 24);
    const inset = (available - m.frame.width) / 2;
    const leftRope = inset + m.frame.width * .155;
    const rightRope = inset + m.frame.width * .845;
    const tileWidth = Math.floor((available - 14) / 3);
    assert.equal(m.frame.width, Math.round(available * .90));
    assert.equal(m.frame.height, Math.round(m.frame.width * 390 / 1100));
    assert.equal(m.frame.marginTop + 10, -Math.round(m.frame.height * .10));
    assert.ok(-m.frame.marginTop - 10 < m.frame.height * .18);
    assert.ok(leftRope > tileWidth * .15 && leftRope < tileWidth * .85);
    assert.ok(rightRope > available - tileWidth * .85 && rightRope < available - tileWidth * .15);
    assert.equal(m.image.width, m.frame.width);
    assert.equal(m.image.height, m.frame.height);
    assert.ok(m.frame.paddingLeft + m.frame.paddingRight < m.frame.width);
  }
  assert.equal(calendarBoardMetrics(320, 2), null);
  assert.equal(calendarBoardMetrics(390, 3, 1.5), null);
});
