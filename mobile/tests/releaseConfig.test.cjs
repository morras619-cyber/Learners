// Release preparation (founder, 23 December 2026): the app icon and splash use existing approved
// artwork only, the build profiles hold no secrets or account IDs, production never has the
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

test("the app icon is the approved home-screen lion, byte for byte (no new artwork)", () => {
  assert.equal(expo.icon, "./assets/app/icon.png");
  assert.equal(sha(read("assets/app/icon.png")), sha(read("../public/icon-512.png")));
  assert.equal(expo.android.adaptiveIcon.foregroundImage, expo.icon);
  // The icon's own teal, so the adaptive mask's edges match the picture.
  assert.equal(expo.android.adaptiveIcon.backgroundColor, "#105B56");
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
