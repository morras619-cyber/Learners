// A1.11 Penguin. Coordinates in 400-square G3 artwork space.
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
 const head='M0 -5H399V212H300L274 241Q240 245 210 263L166 266Q127 247 87 240L67 215H0Z'
 const flipper='M310 245Q322 204 351 159Q373 144 372 187L358 265Q340 275 310 251Z'
 function eyes(i,v){
  if(i!==3)clip('M96 76H279V188H96Z',()=>src(i))
  if(v>0){
   for(const x of [143,244]){
    c.save();c.beginPath();c.ellipse(x,155,37,37,0,0,7);c.clip()
    c.beginPath();c.rect(x-38,117,76,77*v);c.clip();src(5);c.restore()
   }
  }
 }
 function bill(v){
  // Slide the lower half of the original bill under the stationary upper half.
  clip('M149 189L177 183L200 164L236 188L229 235H153Z',()=>src(4))
  clip('M155 194Q194 279 230 194Z',()=>src(0,0,-16*(1-v)))
  clip('M154 194Q191 134 231 194Q199 212 154 194Z',()=>src(0))
 }
 function draw(i,s){
  c.clearRect(-20,-12,440,430)
  if(s.static){src(i);return}
  const {t,breath,nod,cheer,blink:lid,mouth,tilt,wave}=s
  clip('M0 221L86 230Q186 272 278 228L400 221V401H0Z',()=>src(i))
  if(i===0)c.clearRect(300,211,91,37)
  if(i===5){c.clearRect(39,216,74,27);c.clearRect(275,214,70,27)}
  const think=i===3
  const lean=i===4?.043*Math.sin(Math.PI*Math.min(1,t/1.94))**2:0
  c.save()
  c.translate(0,think?0:breath+3.2*nod-2*cheer)
  at(think?142:187,think?214:246,think?tilt*1.9:tilt+.02*nod+lean-.02*cheer,()=>{
   clip(head,()=>src(4))
   if(think)clip('M100 76H277V193H100Z',()=>src(3))
   eyes(i,lid)
   if(i<3){c.save();if(i===1)c.translate(6,1);bill((i===0?.54:.1)+(i===0?.46:.9)*mouth);c.restore()}
   else clip('M149 187L191 158L237 187L230 230Q193 251 156 228Z',()=>src(i))
  })
  c.restore()
  if(i===0){
   at(334,255,wave*.82,()=>clip(flipper,()=>src(0)))
   clip('M300 238Q322 267 359 263L355 289H296Z',()=>src(0))
  }
  if(think)clip('M68 266Q98 223 143 205Q159 202 148 226L103 294Z',()=>src(3))
  if(i===5){
   at(89,242,-.09*cheer,()=>clip('M50 180Q79 178 117 230Q99 253 70 249Z',()=>src(5)))
   at(294,242,.09*cheer,()=>clip('M267 231Q304 185 327 180Q344 182 314 252Q282 250 267 231Z',()=>src(5)))
  }
 }
 return state=>{
  ctx.clearRect(0,0,canvas.width,canvas.height)
  if(!state||state.ticket.teacher!=='penguin')return
  draw(names.indexOf(state.ticket.pose),state)
  ctx.drawImage(layer,0,0)
 }
}
