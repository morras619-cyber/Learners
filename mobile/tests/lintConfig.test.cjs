// Guards the native app's lint rules (mobile/eslint.config.mjs) against being weakened: the
// correctness rules and React's hook, ref and effect rules must stay on as errors.
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const load = async () =>
  (await import(pathToFileURL(path.join(__dirname, "..", "eslint.config.mjs")).href)).default;
const level = (v) => (Array.isArray(v) ? v[0] : v);

test("React hook, ref and effect rules are errors for every app file", async () => {
  const config = await load();
  const app = config.find((c) => c.plugins && c.plugins["react-hooks"]);
  assert.ok(app, "the react-hooks plugin is configured");
  assert.deepEqual(app.files, ["**/*.{js,cjs,mjs}"]);
  for (const rule of [
    "react-hooks/rules-of-hooks",
    "react-hooks/exhaustive-deps",
    "react-hooks/refs",
    "react-hooks/set-state-in-effect",
    "react-hooks/purity",
    "react-hooks/immutability",
  ])
    assert.equal(level(app.rules[rule]), "error", rule);
});

test("unused variables are errors, with only Expo's `import React` exempt", async () => {
  const config = await load();
  const app = config.find((c) => c.plugins && c.plugins["react-hooks"]);
  const [lvl, options] = app.rules["no-unused-vars"];
  assert.equal(lvl, "error");
  assert.equal(options.varsIgnorePattern, "^React$");
});

test("ESLint's recommended rules apply and no rule is switched off", async () => {
  const config = await load();
  assert.ok(config.some((c) => c.rules && level(c.rules["no-undef"]) === "error"));
  for (const c of config)
    for (const [rule, value] of Object.entries(c.rules || {}))
      assert.notEqual(level(value), "off", `${rule} is switched off`);
});

test("only build output and installed packages are skipped", async () => {
  const config = await load();
  const ignores = config.filter((c) => Object.keys(c).length === 1 && c.ignores);
  assert.deepEqual(
    ignores.flatMap((c) => c.ignores),
    ["node_modules/**", "dist*/**", ".expo/**"],
  );
});
