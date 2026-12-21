// A1.9 Fox. Coordinates in 400-square G3 artwork space.
const names=['welcoming','explaining','pointing','thinking','encouraging','celebrating']
function makeRig(canvas,imgs){
 const ctx=canvas.getContext('2d')
 const layer=document.createElement('canvas')
 layer.width=canvas.width;layer.height=canvas.height
 const c=layer.getContext('2d'),scale=canvas.width/440
 c.scale(scale,scale);c.translate(20,12)
 function clip(d,fn){
  c.save();c.clip(new Path2D(d));fn();c.restore()
 }
 function at(x,y,angle,fn){
  c.save();c.translate(x,y);c.rotate(angle);c.translate(-x,-y);fn();c.restore()
 }
 function src(k,x=0,y=0){c.drawImage(imgs[k],x,y,400,400)}
 const head='M0 -7H400V217L261 248Q197 281 112 248L0 219Z'
 const ear='M29 -6H149L158 69Q104 88 81 157H30Z'
 const paw='M280 240Q280 224 306 227L313 206L326 199L364 199L377 235L372 259L334 285L288 280Z'
 function eyes(i,lid){
  if(i!==2&&i!==3)clip('M91 91H279V196L220 195L208 181H187L171 196H99Z',()=>src(i))
  if(lid>0){
   for(const x of [150,242]){
    c.save();c.beginPath();c.ellipse(x,161,37,35,0,0,7);c.clip()
    c.beginPath();c.rect(x-40,125,80,73*lid);c.clip();src(5);c.restore()
   }
  }
 }
 function smile(v){
  clip('M143 197L201 177L254 198L238 243Q207 266 163 237Z',()=>src(4))
  const d=227+24*v
  clip(`M161 207Q201 238 239 205Q218 ${d+1} 199 ${d}Q179 ${d+1} 161 207Z`,()=>{
   c.fillStyle='#400b08';c.fillRect(155,200,90,55)
   const g=c.createRadialGradient(199,d,0,199,d,24)
   g.addColorStop(0,'#ff9d95');g.addColorStop(1,'#b73239')
   c.fillStyle=g;c.beginPath();c.ellipse(199,d+3,22,4+19*v,0,0,7);c.fill()
  })
 }
 function draw(i,s){
  c.clearRect(-20,-12,440,430)
  if(s.static){src(i);return}
  const {t,breath,nod,cheer,blink:lid,mouth,tilt,wave}=s
  clip('M0 257L117 245Q187 264 258 246L400 238V401H0Z',()=>src(i))
  if(i===0)c.clearRect(276,231,114,40)
  if(i===5){c.clearRect(50,234,62,47);c.clearRect(268,236,62,45)}
  const think=i===3
  const flick=i===0?-.065*Math.sin(Math.PI*Math.min(1,Math.max(0,(t-.45)/.38)))**2:0
  c.save()
  c.translate(0,think?0:breath+3.6*nod-2*cheer)
  at(think?130:196,think?216:253,think?tilt*2:tilt+.028*nod-.024*cheer,()=>{
   clip(head,()=>src(think?3:2))
   if(flick){
    clip(ear,()=>c.clearRect(26,-7,124,66))
    at(107,104,flick,()=>clip(ear,()=>src(2)))
   }
   eyes(i,lid)
   if(i<3)smile((i===0?.47:.08)+(i===0?.53:.92)*mouth)
   if(i===4||i===5)clip('M143 198L194 176L255 198L242 240Q195 279 156 235Z',()=>src(i))
  })
  c.restore()
  if(i===0){
   at(315,281,wave*.85,()=>clip(paw,()=>src(0)))
   clip('M286 268Q306 287 340 280L337 307H277Z',()=>src(0))
  }
  if(i===1)clip('M289 276L325 231H400V307H299Z',()=>src(1))
  if(think)clip('M80 282L115 216Q145 194 136 223L124 240Q160 248 137 276L124 300Z',()=>src(3))
  if(i===4)clip('M277 267L293 217H343V314H280Z',()=>src(4))
  if(i===5){
   for(const [x,dir] of [[85,-1],[296,1]]){
    c.save();c.translate(0,-2*cheer)
    at(x,303,dir*.055*cheer,()=>clip(`M${x-31} 246h62v66h-62Z`,()=>src(5)))
    c.restore()
   }
  }
 }
 return state=>{
  ctx.clearRect(0,0,canvas.width,canvas.height)
  if(!state||state.ticket.teacher!=='fox')return
  draw(names.indexOf(state.ticket.pose),state)
  ctx.drawImage(layer,0,0)
 }
}
