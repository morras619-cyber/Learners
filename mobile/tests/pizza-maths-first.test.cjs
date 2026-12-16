const { test } = require("node:test");
const assert = require("node:assert/strict");
const { mathsFirstChoices, mathsFirstKey } = require("../../scripts/pizza-preview/math-first.js");
test("math-first choices always have one correct answer and valid distinct slice counts", () => {
  for (let n=2;n<=12;n++) for(let target=0;target<=n;target++) for(let rotation=0;rotation<6;rotation++) {
    const choices=mathsFirstChoices(target,n,rotation);
    assert.equal(choices.length,3); assert.equal(new Set(choices).size,3);
    assert.equal(choices.filter(x=>x===target).length,1);
    assert.ok(choices.every(x=>Number.isInteger(x)&&x>=0&&x<=n));
  }
});
test("each new pizza or changed order invalidates the previous maths gate", () => {
  const s={day:1,slot:0,pie:0,order:{n:4,pizzas:[{rows:[{id:0,parts:[[1,4],[1,2]]}]},{rows:[{id:0,parts:[[1,4]]}]}]}};
  const key=mathsFirstKey(s); s.pie=1;assert.notEqual(mathsFirstKey(s),key);
  s.pie=0;s.order.pizzas[0].rows[0].parts=[[1,2]];assert.notEqual(mathsFirstKey(s),key);
  s.order.pizzas[0].rows[0].parts=[[1,4],[1,2]];s.slot=1;assert.notEqual(mathsFirstKey(s),key);
});
