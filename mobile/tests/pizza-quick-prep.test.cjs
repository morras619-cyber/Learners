const { test } = require("node:test");
const assert = require("node:assert/strict");
const { completePizzaBase } = require("../../scripts/pizza-preview/quick-prep.js");
test("one base action completes both phases including partial legacy saves", () => {
  for (const phase of ["sauce","cheese"]) for (let mask=0;mask<15;mask++) {
    const state={phase,coats:[0,1,2,3].filter(i=>mask&(1<<i)),stock:{sauce:3,cheese:4},food:[null,null,null,null]};
    const stock=JSON.stringify(state.stock), food=JSON.stringify(state.food);
    let steps=0;
    completePizzaBase(state,{},(s,_c,a,v)=>{
      assert.equal(a,s.phase);assert.ok(!s.coats.includes(v));
      s.coats.push(v);steps++;
      if(s.coats.length===4){s.phase=a==="sauce"?"cheese":"top";s.coats=[];}
    });
    assert.equal(state.phase,"top");assert.deepEqual(state.coats,[]);
    assert.equal(JSON.stringify(state.stock),stock);assert.equal(JSON.stringify(state.food),food);
    assert.ok(steps<=8);
  }
});
test("combined preparation never advances an unrelated phase", () => {
  for(const phase of ["roll","top","oven","pack"]){
    const s={phase,coats:[]};
    completePizzaBase(s,{},()=>assert.fail("unexpected engine call"));
    assert.equal(s.phase,phase);
  }
});
