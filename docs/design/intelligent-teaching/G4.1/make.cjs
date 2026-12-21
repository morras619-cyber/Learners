const fs=require('fs'), B=require('./base.js'), assert=require('node:assert/strict')
const manifest={status:'founder-approved visual reference',depth:B.d,assets:{}}
for(const [name,w,h,color] of [['cube',1,1,'aqua'],['rod',1,10,'gold'],['flat',10,10,'gold']]){
 const cells=B.grid(w,h,name)
 assert.equal(cells.length,{cube:1,rod:10,flat:100}[name])
 const states={}
 for(const state of ['neutral','highlighted','selected']){
  const file=name+'-'+state+'.svg'
  const svg=B.svg(cells,{prefix:name+state,color,state})
  assert.equal(svg.match(/data-unit=/g).length,w*h)
  fs.writeFileSync(file,svg)
  states[state]=file
 }
 manifest.assets[name]={width:w,height:h,depth:1,color,states,cells}
}
for(const rods of [false,true]){
 const start=B.frame(rods,0)
 for(let i=0;i<=240;i++){
  const t=1-Math.abs(120-i)/120,c=B.frame(rods,t)
  assert.deepEqual(c.map(x=>x.id),start.map(x=>x.id))
  for(const [k,a] of c.entries()){
   for(const b of c.slice(k+1)) assert(Math.max(Math.abs(a.column-b.column),Math.abs(a.row-b.row))>=1-1e-10)
  }
  if(i===120)assert.deepEqual(c.map(({color,...v})=>v),manifest.assets[rods?'flat':'rod'].cells)
 }
}
fs.writeFileSync('manifest.json',JSON.stringify(manifest,null,2))
console.log('9 SVGs, 111 cells, 482 frames verified')
