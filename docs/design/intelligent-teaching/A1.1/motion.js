// A1.1 review rig. All local points use a 400-square pose, Y down.
const names=['welcoming','explaining','pointing','thinking','encouraging','celebrating']
const total=14.4
const sat=x=>Math.min(1,Math.max(0,x))
const smooth=x=>(x=sat(x),x*x*(3-2*x))
const ramp=(t,a,b)=>smooth((t-a)/(b-a))
const bump=(t,a,b,c)=>ramp(t,a,b)*(1-ramp(t,b,c))
const sine=(t,period)=>Math.sin(t*2*Math.PI/period)
const changes=[0,2.3,4.65,6.6,9.35,11.6,13.25]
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
 const face='M0 -5H400V190H324Q321 225 277 253Q225 284 191 283Q149 284 86 239Q63 218 65 190H0Z'
 const torso='M0 243L50 235L51 212L123 192H310L317 222H400V400H0Z'
 function eyes(i,lid){
  for(const [x,y] of [[145,154],[245,144]]){
   c.save();c.translate(x,y);c.rotate(-.095)
   c.beginPath();c.ellipse(0,0,35,32,0,0,7);c.clip()
   c.rotate(.095);c.translate(-x,-y)
   if(i===1||i===2||i===3)src(i)
   if(lid>0){
    c.save();c.beginPath();c.rect(x-42,y-42,84,10+70*lid);c.clip()
    src(5);c.restore()
   }
   c.restore()
  }
 }
 function mouth(v){
  if(v<.012)return
  const y=242+v*29
  const d=new Path2D(`M136 211 C156 254 252 255 265 199 C250 ${222+v*11} 238 ${y-2} 203 ${y} C169 ${y+1} 153 ${234+v*4} 136 211`)
  c.save();c.clip(d)
  const g=c.createLinearGradient(0,224,0,y)
  g.addColorStop(0,'#2d0707');g.addColorStop(.62,'#57110e');g.addColorStop(1,'#991f20')
  c.fillStyle=g;c.fillRect(130,190,145,94)
  const tongue=c.createRadialGradient(202,y,0,202,y,34)
  tongue.addColorStop(0,'#ff9994');tongue.addColorStop(1,'#af3538')
  c.fillStyle=tongue;c.beginPath();c.ellipse(198,y+4,33,22*v,-.04,0,7);c.fill()
  c.restore()
 }
 function draw(i,t){
  c.clearRect(-20,-12,440,430)
  const breath=1.7*sine(t,3.85), nod=bump(t,.12,.41,.77)+bump(t,5,5.29,5.77)+bump(t,9.54,9.86,10.23)+.65*bump(t,10.29,10.56,10.95)
  const joy=bump(t,11.55,11.93,12.32)+.52*bump(t,12.3,12.57,12.95)
  const think=bump(t,6.5,7.38,9.42)
  const dy=1.6+breath+3.4*nod
  const lid=i===5?1:Math.max(...[1.85,4.48,6.55,8.85,10.95,13.32].map(b=>bump(t,b-.087,b,b+.13)))
  const beats=[[.24,.38,.63],[.61,.8,1.15],[2.52,2.66,2.91],[2.88,3.03,3.21],[3.19,3.43,3.84],[4.85,4.97,5.18],[5.12,5.34,5.68],[5.68,5.85,6.14],[9.78,9.92,10.2],[10.22,10.5,10.87]]
  const speak=Math.max(...beats.map(a=>bump(t,...a)))
  const smile=i===0?.32:0
  if(i===3||i===5){
   // Keep original cheek contact and sleeve silhouettes through the held gesture.
   const roll=i===3?-.018*think:.016*joy
   at(193,382,roll,()=>{
    src(i)
    if(i===3 && lid>0)eyes(i,lid)
   })
   return
  }
  // The original torso and desk edge stay fixed.
  clip(torso,()=>src(i))
  // Back the moving jaw with a continuous neck, above the hood.
  clip('M101 220Q199 262 292 218L265 263L181 303L118 263Z',()=>src(4))
  if(i===0) c.clearRect(0,185,84,70)
  c.save()
  c.translate(0,dy)
  at(196,268,-.044*think+.019*nod+.009*sine(t,4.6),()=>{
   clip(face,()=>src(4))
   eyes(i,lid)
    mouth(smile+(1-smile)*speak*.9)
  })
  c.restore()
  if(i===0){
   // Cover the original raised hand with the clean opposite side of a resting pose.
   clip('M0 175H69L79 230L97 245L91 266L0 253Z',()=>{c.clearRect(0,190,110,100);src(1)})
   c.save();c.translate(0,dy)
   clip('M0 129H105V252Q62 229 65 181H0Z',()=>src(4));c.restore()
   const wave=.195*sine(t-.1,.78)*bump(t,.01,.28,1.95)
   at(61,272,wave,()=>clip('M0 160H76L81 214Q91 196 104 205Q111 211 105 222L92 246L96 270Q61 298 19 265Z',()=>src(0)))
  }
  if(i===4)clip('M325 210H360V251H317Z',()=>src(4))
 }
 return function render(t){
  ctx.clearRect(0,0,canvas.width,canvas.height)
  let n=changes.findLastIndex(x=>t>=x)
  let index=k=>k===6?4:k
  const mix=ramp(t,changes[n],changes[n]+.098)
  if(n&&mix<1){draw(index(n-1),t);ctx.globalAlpha=1-mix;ctx.drawImage(layer,0,0);ctx.globalCompositeOperation="lighter"}
  draw(index(n),t)
  ctx.globalAlpha=n?mix:1;ctx.drawImage(layer,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over"
 }
}
