const { test } = require("node:test");
const assert = require("node:assert/strict");
const { mathsFirstChoices, mathsFirstKey, mathsFirstMode, mathsFirstSliceLabel, mathsFirstShare, mathsFirstContext } = require("../../scripts/pizza-preview/math-first.js");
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

test("context describes the real customer, requested topping, partition and language", () => {
  const row={id:0,parts:[[1,4]]};
  const af=mathsFirstContext(row,4,"Ben","Pepperoni","stacked",true);
  assert.equal(af.request,"Ben wil pepperoni op ’n kwart van die pizza hê.");
  assert.equal(af.count,"Die pizza het 4 ewe groot skywe.");
  assert.match(af.prompt,/Hoeveel skywe.*pepperoni/);
  const en=mathsFirstContext(row,4,"Aisha","Mushrooms","stacked",false);
  assert.equal(en.request,"Aisha wants mushrooms on a quarter of the pizza.");
  assert.equal(en.count,"The pizza has 4 equal slices.");
  assert.equal(mathsFirstMode(row,"stacked"),"portion");
});
test("addition retains a fraction answer and visual profiles avoid symbolic fractions", () => {
  const sum={id:1,parts:[[1,4],[1,2]]};
  assert.equal(mathsFirstMode(sum,"stacked"),"sum");
  assert.match(mathsFirstContext(sum,4,"Ben","Mushrooms","stacked",false).prompt,/What fraction/);
  assert.equal(mathsFirstMode(sum,"objects"),"visual");
  assert.doesNotMatch(JSON.stringify(mathsFirstContext(sum,4,"Ben","Mushrooms","objects",true)),/\d+\/\d+/);
  assert.equal(mathsFirstSliceLabel(1,true),"1 skyf");
  assert.equal(mathsFirstSliceLabel(3,true),"3 skywe");
  assert.equal(mathsFirstShare([1,2],true),"die helfte van die pizza");
  assert.equal(mathsFirstShare([1,1],false),"the whole pizza");
});

test("addition questions do not confuse operand count with slices or reveal the result in either language", () => {
  for (const [parts, n] of [
    [[[1,4],[1,2]],4],
    [[[1,4],[1,4]],4],
    [[[1,8],[1,4]],8],
    [[[1,4],[1,4],[1,2]],4]
  ]) {
    const row = {id:1,parts};
    const af = mathsFirstContext(row,n,"Aisha","Olywe","stacked",true);
    const en = mathsFirstContext(row,n,"Aisha","Olives","stacked",false);
    assert.deepEqual(af,{request:"Aisha wil olywe op die pizza hê.",count:"Die pizza het "+n+" ewe groot skywe.",prompt:"Watter breuk van die pizza moet altesaam olywe kry?"});
    assert.deepEqual(en,{request:"Aisha wants olives on the pizza.",count:"The pizza has "+n+" equal slices.",prompt:"What fraction of the pizza gets olives in total?"});
  }
});
