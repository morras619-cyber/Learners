// A1.14 profiles. Coordinates on 640px WebPs relative to jaw (220,260)
// and eye (160,180). Lip knots are [x,hinge,lower edge].
// Eyes are [centre x,y, radius x,y, closed donor centre x,y, donor half width].
const profiles={
 rhino:[.97,[[49,114,114],[63,119,135],[77,122,148],[97,122,155],[113,120,154],[129,118,146],[142,116,129],[150,113,113]],[[63,69,59,54,69,67,46],[241,54,55,49,242,55,42]]],
 elephant:[.86,[[47,69,69],[58,84,97],[73,96,121],[90,106,139],[106,114,147],[122,119,149],[137,123,143],[148,125,125]],[[94,59,53,50,104,60,41],[245,53,48,46,245,58,38]]],
 zebra:[1,[[73,110,110],[86,116,122],[99,120,136],[115,121,145],[128,121,146],[139,119,137],[150,112,112]],[[89,85,53,51,95,85,41],[241,80,47,47,236,81,36]]],
 panda:[1,[[78,93,93],[91,100,115],[102,105,127],[120,107,134],[135,106,130],[146,102,116],[158,94,94]],[[85,241,60,59,82,244,47],[260,235,59,57,252,242,44]]],
 owl:[.76,[[60,28,28],[71,33,48],[82,37,63],[94,40,71],[104,45,70],[111,48,61],[118,37,37]],[[62,214,62,61,62,209,53],[246,219,63,62,242,214,53]]],
 giraffe:[.95,[[71,51,51],[82,58,66],[96,63,82],[111,66,90],[122,67,90],[132,66,80],[143,61,61]],[[95,215,45,44,96,216,37],[236,215,44,43,231,217,36]]],
 fox:[1,[[49,79,79],[67,91,104],[83,98,122],[103,100,131],[118,99,127],[132,96,111],[146,90,90]],[[83,411,53,53,76,414,44],[234,405,50,51,233,409,41]]],
 rabbit:[1,[[78,116,116],[94,120,133],[106,121,146],[112,131,151],[126,132,154],[139,131,149],[144,119,144],[156,115,115]],[[101,438,53,51,95,440,40],[245,433,49,49,238,437,39]]],
 penguin:[.8,[[47,64,64],[65,68,77],[84,69,92],[100,69,100],[111,68,99],[123,65,89],[139,56,56]],[[75,404,53,51,70,402,46],[233,397,50,52,232,402,43]]],
 lion:[1,[],[[90,76,48,48,98,74,38],[235,65,48,48,244,66,38]]]
}
// Eye coordinates in review strip rows 164px high.
function makeFace(id,imgs,pose){
 const [strength,original,eyes]=profiles[id]
 const [welcome,point,closed,centres]=landmarks[id]
 const curve=pose===0?welcome:pose===2?point:original
 const row=id==="lion"?0:Math.floor(Object.keys(profiles).indexOf(id)/3)*164
 const tile=surface(200,200),g=tile.getContext('2d',{willReadFrequently:true})
 g.drawImage(imgs[pose],220,260,200,200,0,0,200,200)
 const src=g.getImageData(0,0,200,200).data,out=g.createImageData(200,200)
 const cols=[]
 for(let j=1;j<curve.length;j++){
  const a=curve[j-1],b=curve[j]
  for(let x=a[0];x<b[0];x++){
   const interp=k=>a[k]+(b[k]-a[k])*(x-a[0])/(b[0]-a[0])
   cols.push([x,interp(1),interp(2)])
  }
 }
 function jaw(c,amount){
  if(!amount)return
  for(const [x,top,low] of cols){
   const beak=id==="owl"||id==="penguin",stop=low+(beak?22:14),shift=(low-top)*strength*amount,edge=low-shift
   for(let y=Math.ceil(top);y<stop;y++){
    const sy=y<edge?top+(y-top)/(1-amount*strength):y+shift*Math.min(1,(stop-y)/(stop-edge-(beak?13:6)))
    const dest=4*(y*200+x),i=4*(Math.floor(sy)*200+x),f=sy%1
    for(let k=0;k<3;k++)out.data[dest+k]=src[i+k]*(1-f)+src[i+800+k]*f
    out.data[dest+3]=255*Math.min(1,(y-top)/2,(stop-y)/4,(x-curve[0][0])/6,(curve.at(-1)[0]-x)/6)
   }
  }
  g.putImageData(out,0,0)
  c.drawImage(tile,220,260)
 }
 function blink(c,v){
  if(v<=0)return
  for(const [k,[x,y,w,h,a,b,l]] of eyes.entries()){
   const pair=centres[pose===0||pose===4?0:1]
   const ex=pose===1?160+x:140+pair[k*2]*1.8
   const ey=pose===1?180+y-row:120+pair[k*2+1]*1.8
   const cx=160+a,cy=180+b-row,r=1.32*(1-Math.min(1,1.1*v))
   c.save();c.translate(ex,ey);c.scale(w,h)
   c.beginPath();c.ellipse(0,0,1,1,0,0,2*Math.PI);c.clip()
   for(const d of [-1,1]){
    c.save();c.beginPath();c.moveTo(-1.1,d*1.1);c.lineTo(1.1,d*1.1)
    c.lineTo(1.1,.63+d*r*(d<0?.87:1));c.quadraticCurveTo(0,-.79+d*r*(d<0?.87:1),-1.1,.63+d*r*(d<0?.87:1));c.closePath();c.clip()
    // The painted lid follows the upper edge. Fill its far edge by
    // sampling neighbouring fur inside the glasses, away from the lash.
    if(d===1&&(id==="fox"||id==="penguin")){c.beginPath();c.moveTo(-1,.52);c.quadraticCurveTo(0,1.36,1,.52);c.lineTo(1,-1);c.lineTo(-1,-1);c.closePath();c.clip()}
    const drift=d<0?r*.87:0
    c.drawImage(imgs[5],cx-l*.38,cy+l*.29,l*.76,l*.22,-1,-1,2,2)
    c.save()
    c.translate(0,-drift)
    c.beginPath();c.ellipse(0,0,.995,.995,0,0,Math.PI*2);c.clip()
    if(d<0)c.drawImage(imgs[5],cx-l*1.06,cy-l*1.04,l*2.12,l*2.08,-1,-1,2,2)
    else c.drawImage(imgs[5],cx-l*.58,cy+l*.25,l*1.16,l*.35,-1,-.1,2,1.1)
    c.restore()
    c.restore()
   }
   c.restore()
  }
 }
 // Open a closed smile from the seam. Use only painted inner-mouth pixels
 // from welcoming. The lower lip carries its own chin texture back to rest.
 if(pose===4){
  g.drawImage(imgs[0],220,260,200,200,0,0,200,200)
  const donor=g.getImageData(0,0,200,200).data
  const at=(path,u,n)=>{
   const x=path[0][0]+u*(path.at(-1)[0]-path[0][0])
   let j=1
   while(j<path.length-1&&x>path[j][0])j++
   const a=path[j-1],b=path[j]
   return a[n]+(x-a[0])/(b[0]-a[0])*(b[n]-a[n])
  }
  const left=closed[0][0],width=closed.at(-1)[0]-left
  const lip=[]
  for(let x=left;x<left+width;x++){
   const u=(x-left)/width,v=.12+.76*u
   const top=at(closed,u,1)
   const sx=Math.round(welcome[0][0]+v*(welcome.at(-1)[0]-welcome[0][0]))
   lip.push([x,top,sx,at(welcome,v,1)+2,at(welcome,v,2)-1,Math.sin(Math.PI*u)**1.25])
  }
  return {blink,jaw(c,amount){
   if(!amount)return
   for(const [x,top,sx,start,end,weight] of lip){
    const gap=amount*weight*Math.min(30,(end-start)*.63)
    for(let y=Math.floor(top);y<top+39;y++){
     const dy=y-top
     const a=dy>=0&&dy<gap
     const sample=a?start+(end-start)*dy/gap:y-gap*Math.max(0,(39-dy)/(39-gap))
     const p=4*(Math.floor(sample)*200+(a?sx:x)),f=sample%1,q=4*(y*200+x)
     const data=a?donor:src
     for(let k=0;k<3;k++)out.data[q+k]=data[p+k]*(1-f)+data[p+800+k]*f
     out.data[q+3]=255*Math.min(1,gap/2,Math.max(0,dy+1),(39-dy)/7)
    }
   }
   g.putImageData(out,0,0);c.drawImage(tile,220,260)
  }}
 }
 return {blink,jaw}
}
