// A1.4 Lion. G3 artwork coordinates at 400 square.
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
 const head='M0 -5H400V217L290 267Q282 230 247 250Q198 294 148 248Q95 222 84 270L0 227Z'
 const paw='M285 211Q289 182 314 201Q318 157 345 167L357 170L372 177L389 193L388 224L356 249L355 265Q320 286 291 261L296 233Z'
 function blink(i,v){
  if(!v)return
  const centers=[[[154,158],[248,153]],[[155,161],[248,153]],[[161,161],[255,155]],[[161,161],[248,153]],[[159,160],[251,155]]]
  centers[i].forEach(([x,y],k)=>{
   c.save();c.beginPath();c.ellipse(x,y,32,31,0,0,7);c.clip()
   c.beginPath();c.rect(x-33,y-32,66,v*65);c.clip()
   src(5,x-(k?249:160),y-(k?153:160));c.restore()
  })
 }
 function speech(i,v){
  const [x,y]=[[201,218],[203,219],[205,220]][i]
  c.save();c.translate(x,y)
  // Keep the muzzle fixed above the moving lower jaw.
  clip("M-41 -15Q-31 4 2 -3Q30 3 40 -15L34 20Q2 57 -30 20Z",()=>{
   const fur=c.createRadialGradient(0,18,1,0,15,41);fur.addColorStop(0,"#ffe7c5");fur.addColorStop(1,"#f6c991");c.fillStyle=fur;c.fillRect(-45,-20,90,65)
   const d=4+29*v
   clip(`M-43 -20H44Q24 ${d} 0 ${d}Q-25 ${d} -43 -20Z`,()=>{
    c.fillStyle="#481008";c.fillRect(-45,-22,90,60)
    clip(`M-28 ${d-12*v}Q0 ${d-19*v} 28 ${d-12*v}V37H-28Z`,()=>src(i,-x,-y+d-32))
   })
  })
  c.restore()
 }
 function draw(i,s){
  c.clearRect(-20,-12,440,430)
  if(s.static){src(i);return}
  const {breath,nod,cheer,blink:lid,mouth,tilt,wave}=s
  if(i===3){
   at(185,391,tilt,()=>{src(i);blink(i,lid)})
   return
  }
  clip('M0 274L98 227L279 216L400 219V401H0Z',()=>src(i))
  if(i===0)c.clearRect(290,210,115,45)
  const base=i===0?4:i
  c.save();c.translate(0,breath+4*nod-6*cheer)
  at(196,263,tilt+.026*nod-.019*cheer,()=>{
   clip(head,()=>src(base))
   if(i===0)clip('M108 109H285V203Q217 304 124 225Z',()=>src(0))
   if(i<5)blink(i,lid)
   if(i<3)speech(i,.22+.78*mouth)
  })
  c.restore()
  if(i===0){at(323,259,wave,()=>clip(paw,()=>src(0)));clip("M290 254Q321 271 355 256L356 278Q321 300 287 276Z",()=>src(0))}
  if(i===1)clip('M296 265L353 213H400V314H316Z',()=>src(i))
  if(i===4)clip('M297 253L329 197L379 233V328H301Z',()=>src(i))
  if(i===5)clip('M25 227H82L104 269L97 312H22ZM295 267L317 230H389V307H299Z',()=>src(i))
 }
 return state=>{
  ctx.clearRect(0,0,canvas.width,canvas.height)
  if(!state||state.ticket.teacher!=='lion')return
  draw(names.indexOf(state.ticket.pose),state)
  ctx.drawImage(layer,0,0)
 }
}
