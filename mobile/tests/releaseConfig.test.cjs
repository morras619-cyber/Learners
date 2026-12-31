// Release preparation (founder, 23 December 2026): the app icon and splash use approved artwork
// only, the build profiles hold no secrets or account IDs, production never has the
// preview tools, and the large unused source pictures stay out of the app.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const dir = path.join(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(dir, p));
const json = (p) => JSON.parse(read(p).toString("utf8"));
const sha = (buf) => crypto.createHash("sha256").update(buf).digest("hex");
const expo = json("app.json").expo;

test("the app icon is the approved Teaching Board artwork, byte for byte (#31)", () => {
  // The files Astra delivered on astra/31-teaching-board-icon (docs/design/app-icon/SHA256SUMS
  // there); the founder approved the concept on 22 December 2026.
  const approved = {
    "icon.png": "071dd32dea9a80e628d9032ad6f7e89a99f99ac610e6be687b0b9bd258ace4f9",
    "android-foreground.png": "76a109e5518b793ce3e820b8d332eb4b0568ed6dbe45377c6695333a65653edb",
    "board.png": "16d02627b51ac02557cd13a7daecfcf4d033f59c36ab5313d3762f303c88684f",
  };
  for (const [name, hash] of Object.entries(approved)) {
    const png = read(`assets/app/${name}`);
    assert.equal(sha(png), hash, name);
    // Both stores ask for 1024 by 1024; Apple refuses an icon with a see-through part.
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1024, 1024], name);
    assert.equal(png[25], name === "android-foreground.png" ? 6 : 2, `${name} colour type`);
  }
  assert.equal(expo.icon, "./assets/app/icon.png");
  assert.deepEqual(expo.android.adaptiveIcon, {
    foregroundImage: "./assets/app/android-foreground.png",
    backgroundImage: "./assets/app/board.png",
    // Shown while the board picture loads: the app's own teal.
    backgroundColor: "#105B56",
  });
});

test("the splash screen shows the approved Wraggies logo on the app's cream", () => {
  const splash = expo.plugins.find((p) => Array.isArray(p) && p[0] === "expo-splash-screen");
  assert.ok(splash, "expo-splash-screen plugin");
  assert.equal(splash[1].image, "./assets/brand/Wraggies-Hero-Logo.png");
  assert.equal(splash[1].backgroundColor, "#FFF7E6");
  assert.equal(splash[1].resizeMode, "contain");
  assert.ok(fs.existsSync(path.join(dir, splash[1].image)));
  // An Expo package pinned in package.json and the lock file (npm ci must keep working).
  const lock = json("package-lock.json");
  assert.equal(
    json("package.json").dependencies["expo-splash-screen"],
    lock.packages[""].dependencies["expo-splash-screen"],
  );
  assert.ok(lock.packages["node_modules/expo-splash-screen"].version.startsWith("58."));
});

test("version fields are set for both stores", () => {
  assert.match(expo.version, /^\d+\.\d+\.\d+$/);
  assert.ok(Number.isInteger(expo.android.versionCode) && expo.android.versionCode >= 1);
  assert.match(expo.ios.buildNumber, /^\d+$/);
});

test("build profiles: development, preview and production; no secrets or account IDs", () => {
  const eas = json("eas.json");
  assert.deepEqual(Object.keys(eas.build).sort(), ["development", "preview", "production"]);
  const text = read("eas.json").toString("utf8");
  assert.doesNotMatch(
    text,
    /appleId|ascAppId|appleTeamId|serviceAccountKeyPath|token|password|secret|projectId|owner/i,
  );
  // The founder's preview tools never reach a store build or the preview build.
  assert.equal(eas.build.production.env.EXPO_PUBLIC_PREVIEW_TOOLS, "0");
  assert.equal(eas.build.preview.env.EXPO_PUBLIC_PREVIEW_TOOLS, "0");
  assert.equal(eas.build.production.distribution, "store");
  // The Pizza Shop needs react-native-webview and the real game payload, which only the private
  // test-environment workflow installs. Until both are packaged and tested, no EAS build (and
  // above all no store build) turns it on (docs/release/production-readiness.md).
  for (const profile of ["development", "preview", "production"])
    assert.equal(eas.build[profile].env.EXPO_PUBLIC_PIZZA_SHOP, undefined, profile);
});

test("the large unused source pictures stay out of the app bundle", () => {
  // Expo bundles only pictures the code requires; a bundle pattern would pull in everything.
  assert.equal(expo.assetBundlePatterns, undefined);
  const code = fs
    .readdirSync(dir)
    .filter((f) => /\.(js|cjs)$/.test(f))
    .map((f) => read(f).toString("utf8"))
    .join("\n");
  for (const unused of ["mascots/front-facing", "mascots/full-body", "mascots/poses"])
    assert.ok(!code.includes(unused), unused);
});
