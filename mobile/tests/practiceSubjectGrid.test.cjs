const {test}=require("node:test");
const assert=require("node:assert/strict");
const {subjectTiles,gridGeometry,centres}=require("../practiceSubjectGrid.cjs");
const item=code=>({code,names:[code,code]});
test("assigned subjects remain intact including Afrikaans HL and English FAL",()=>{
  const codes=["AFRHL","ENGFAL","MATH","NST","SSG","SSH","LS"];
  const tiles=subjectTiles(codes.map(item),0);
  assert.equal(tiles.length,6);
  assert.equal(tiles[0].label,"Afrikaans\nHuistaal");
  assert.equal(tiles[1].label,"English\nFirst Additional Language");
  assert.deepEqual(tiles.flatMap(t=>t.children?t.children.map(c=>c.item.code):[t.item.code]),codes);
  assert.deepEqual(tiles.find(t=>t.id==="group-social").children.map(c=>c.art),["geography","history"]);
});
test("Grade 7 group preserves only chosen arts and includes EMS and technology",()=>{
  const codes=["ENGHL","AFRFAL","MATH","NS","SSG","SSH","LO","TECH","EMS","CADANCE","CAVISUAL"];
  const tiles=subjectTiles(codes.map(item),1);
  assert.deepEqual(tiles.find(t=>t.id==="group-creative").children.map(c=>c.item.code),["CADANCE","CAVISUAL"]);
  assert.equal(tiles.find(t=>t.id==="EMS").art,"ems");
  assert.equal(tiles.find(t=>t.id==="TECH").art,"technology");
  assert.equal(tiles.flatMap(t=>t.children||[t]).length,codes.length);
});
test("grid fits phone and tablet widths and tile plaques stay in bounds",()=>{
  for(const w of [280,320,350,375,390,430,768]) for(const scale of [1,1.3,2]){
    const g=gridGeometry(w,scale);
    assert.ok(g.size*g.columns+g.gap*(g.columns-1)+g.padding*2<=w);
  }
  for(const centre of Object.values(centres))assert.ok(centre-.095>0&&centre+.095<1);
});
test("language captions keep the level separate and avoid a lone final word", () => {
  const { captionParts } = require("../practiceSubjectGrid.cjs");
  for (const lang of [0, 1]) {
    const [af, en] = subjectTiles([item("AFRFAL"), item("ENGFAL")], lang);
    assert.deepEqual(captionParts(af.label), {
      title: "Afrikaans",
      detail: "Eerste Addisionele\u00a0Taal",
    });
    assert.equal(captionParts(en.label).detail, "First Additional\u00a0Language");
  }
});
test("compact icons retain a wide caption and accessible touch target", () => {
  for (const width of [280, 320, 350, 375, 390, 430, 768]) {
    const { size, iconWidth } = gridGeometry(width, 1);
    assert.ok(iconWidth <= 112 && iconWidth < size * 0.7);
    assert.ok(size >= 154);
    assert.equal(gridGeometry(width, 1.5).columns, 1);
  }
});
test("Life Skills has the official Afrikaans subject name", () => {
  assert.equal(subjectTiles([item("LS")], 1)[0].label, "Lewensvaardigheid");
});
