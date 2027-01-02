/** For tests only: every button a child sees is big enough to tap (CLAUDE.md: at least 48). */
const assert = require("node:assert/strict");
const { flatten } = require("./renderNative.cjs");

const styleOf = (b) =>
  flatten(typeof b.props.style === "function" ? b.props.style({ pressed: false }) : b.props.style);

/** Every button is at least 48 high, and 48 wide where a width is set. */
function bigEnough(app, except = {}) {
  for (const b of app.buttons()) {
    const style = styleOf(b);
    // The bottom row's buttons fill the row.
    if (style.height === "100%")
      style.height = styleOf(app.all().find((n) => n.children?.includes(b))).height;
    const name = app.nameOf(b);
    const least = except[name] ?? { width: 48, height: 48 };
    const size = (a, m) => [a, m].filter((x) => typeof x === "number");
    const high = size(style.height, style.minHeight);
    assert.ok(high.length && Math.max(...high) >= least.height, `${name}: ${high} high`);
    const wide = size(style.width, style.minWidth);
    if (wide.length) assert.ok(Math.max(...wide) >= least.width, `${name}: ${wide} wide`);
  }
}
// Two buttons in PINNED home files (wraggies-dashboard-baseline.json) are a little under 48. They
// are named here, at their real size, so nothing else can be small and they cannot get smaller.
const PINNED = {
  Home: { width: 44, height: 48 },
  Tuis: { width: 44, height: 48 },
  "Sign out": { width: 48, height: 44 },
  "Meld af": { width: 48, height: 44 },
};
module.exports = { bigEnough, PINNED };
