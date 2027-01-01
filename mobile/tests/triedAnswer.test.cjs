// After a wrong choice only that choice is greyed out on the next try. The server names it by its
// place in the list, so with "1, 10, 2" the place "1" (the 10) must never grey out the number 1.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { React, loadScreen, render } = require("./fixtures/renderNative.cjs");
const { default: LivePractice } = loadScreen("LivePractice.js");
const { buddies } = loadScreen("mascotAssets.js");

const nameOf = (b) => b.props.accessibilityLabel;
const view = (code, more) => ({
  ...{ version: 1, sessionId: "p1", topic: { title: "Sums", subject: { code } } },
  ...{ activity: "round", total: 5, index: 2, completed: false, correctCount: 0, xpEarned: 0 },
  ...{ current: { type: "multiple_choice", prompt: "2 − 1 = □", choices: ["1", "10", "2"] } },
  ...more,
});

test("the tried choice is greyed out by its place, not by its number", async () => {
  // With and without the maths desk: two kinds of button.
  for (const code of ["MATH", "NST"]) {
    const app = await render(
      React.createElement(LivePractice, {
        api: {
          practice: async () =>
            view(code, { help: { step: "again", ruledOut: ["1"], hint: null, given: null } }),
        },
        ...{ token: "child", sessionId: "p1", lang: 0, buddy: buddies.lion },
        ...{ onClose() {}, onExpired() {} },
      }),
    );
    const greyed = ["1", "10", "2"].map(
      (name) => !!app.buttons().find((b) => nameOf(b) === name).props.disabled,
    );
    assert.deepEqual(greyed, [false, true, false], code);
    await app.close();
  }
});
