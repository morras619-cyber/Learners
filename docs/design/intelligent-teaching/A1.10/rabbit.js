// A1.10 Rabbit. Coordinates in 400-square G3 artwork space.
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
 const head='M0 -7H400V245L268 266Q196 297 115 264L0 245Z'
 const paw='M288 248Q289 228 308 244L317 216L353 209L375 236V266L339 292Q303 296 291 272Z'
 function ears(t){
  for(const [x,side,delay,path] of [
   [149,-1,.29,'M0 -7H186V71L158 107L130 129L0 109Z'],
   [253,1,.43,'M213 -7H390V112L269 127L240 104L218 69Z']]){
   const u=Math.min(1,Math.max(0,(t-delay)/.66))
   if(u===0||u===1)continue
   const angle=side*.074*Math.sin(Math.PI*u)**2*Math.sin(1.55*Math.PI*u)
   clip(path,()=>c.clearRect(side<0?0:236,-8,164,93))
   at(x,103,angle,()=>clip(path,()=>src(2)))
  }
 }
 function eyes(i,lid){
  for(const [x,y] of [[157,181],[248,178]]){
   c.save();c.beginPath();c.ellipse(x,y,33,33,0,0,7);c.clip()
   if(i!==2&&i!==3)src(i)
   if(lid>0){
    c.beginPath();c.rect(x-36,y-35,72,70*lid);c.clip();src(5)
   }
   c.restore()
  }
 }
 function speech(v){
  // Keep the paired incisors still as the lower lip opens.
  clip('M158 222H246L232 260Q202 283 171 257Z',()=>src(4))
  const d=248+18*v
  clip(`M164 222H240Q224 ${d} 203 ${d}Q182 ${d} 164 222Z`,()=>{
   src(2)
   const g=c.createRadialGradient(203,d,0,203,d,18);g.addColorStop(0,"#ff9690");g.addColorStop(1,"#ad3033")
   c.fillStyle=g;c.beginPath();c.ellipse(203,d+1,17,2+14*v,0,0,7);c.fill()
  })
 }
 function draw(i,s){
  c.clearRect(-20,-12,440,430)
  if(s.static){src(i);return}
  const {t,breath,nod,cheer,blink:lid,mouth,tilt,wave}=s
  clip('M0 250L117 259Q193 283 275 260L400 250V400H0Z',()=>src(i))
  if(i===0)c.clearRect(283,242,97,36)
  if(i===5){c.clearRect(61,250,55,47);c.clearRect(277,250,55,47)}
  if(i===3){c.clearRect(195,241,80,25);clip("M195 250H270L235 269L203 281Z",()=>src(2,0,-4))}
  const think=i===3
  c.save()
  c.translate(0,think?0:breath+3.1*nod-1.7*cheer)
  at(think?144:200,think?238:268,think?tilt*1.7:tilt+.022*nod-.014*cheer,()=>{
   clip(head,()=>src(think?3:2))
   if(i===0)ears(t)
   eyes(i,lid)
   if(i<3)speech((i===0?.52:.09)+(i===0?.48:.91)*mouth)
   if(i===4||i===5)clip('M154 221L198 197L248 222L230 260Q201 284 166 255Z',()=>src(i))
  })
  c.restore()
  if(i===0){
   at(315,285,wave*.82,()=>clip(paw,()=>src(0)))
   clip('M285 269Q312 297 339 284L331 310H281Z',()=>src(0))
  }
  if(i===1)clip('M296 282L322 251H371V311H298Z',()=>src(1))
  if(think)clip('M90 280L127 238Q157 223 144 253L137 259Q157 264 144 292L122 310H96Z',()=>src(3))
  if(i===4)clip('M286 276L307 235H343V322H284Z',()=>src(4))
  if(i===5){
   for(const [x,dir] of [[91,-1],[302,1]]){
    c.save();c.translate(0,-3*cheer)
    at(x,312,dir*.065*cheer,()=>clip(`M${x-25} 266h50v61h-50Z`,()=>src(5)))
    c.restore()
   }
  }
 }
 return state=>{
  ctx.clearRect(0,0,canvas.width,canvas.height)
  if(!state||state.ticket.teacher!=='rabbit')return
  draw(names.indexOf(state.ticket.pose),state)
  ctx.drawImage(layer,0,0)
 }
}
