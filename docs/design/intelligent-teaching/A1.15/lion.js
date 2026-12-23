// A1.4 Lion. G3 artwork coordinates at 400 square.
// Review only. Measurements in the original 640px explaining pose.
// Each column has a fixed upper lip and a lower lip that follows a common jaw.
function lionDetail(imgs){
 const tile=document.createElement('canvas')
 tile.width=144;tile.height=86
 const g=tile.getContext('2d',{willReadFrequently:true})
 g.drawImage(imgs[1],230,318,144,86,0,0,144,86)
 const original=g.getImageData(0,0,144,86).data
 const result=g.createImageData(144,86)
 const curve=[[244,326,326],[251,337,341],[263,345,360],[278,351,378],[292,353,389],[308,354,396],[324,352,399],[336,348,397],[343,345,394],[352,348,386],[362,349,371],[372,347,348]]
 const columns=[]
 for(let x=0;x<144;x++){
  const px=x+230
  const j=curve.findIndex(p=>p[0]>px)
  if(j<=0)continue
  const a=curve[j-1],b=curve[j]
  const at=k=>a[k]+(b[k]-a[k])*(px-a[0])/(b[0]-a[0])-318
  columns.push([x,at(1),at(2)])
 }
 function jaw(c,amount){
  if(!amount)return
  for(const [x,top,bottom] of columns){
   const travel=amount*(bottom-top)
   const lip=bottom-travel
   for(let y=0;y<86;y++){
    const dst=(144*y+x)*4
    if(y<=top){result.data[dst+3]=0;continue}
    const tail=Math.min(8,(85-bottom)*.7)
    const row=y<lip?top+(y-top)/(1-amount):y+travel*Math.min(1,(85-y)/(85-lip-tail))
    const idx=(144*Math.floor(row)+x)*4, f=row%1
    for(let k=0;k<3;k++)result.data[dst+k]=original[idx+k]*(1-f)+original[(Math.floor(row)<85?idx+576:idx)+k]*f
    result.data[dst+3]=255*Math.min(1,(y-top)/2,(85-y)/3,(x-14)/8,(142-x)/7)
   }
  }
  g.putImageData(result,0,0)
  c.drawImage(tile,230/1.6,318/1.6,90,86/1.6)
 }
 function blink(c,v){
  if(!v)return
  for(const [x,y] of [[155,161],[248,153]]){
   c.save()
   c.translate(x,y)
   const u=Math.min(1,v*1.1),r=39*(1-u)
   const cx=x===155?258:404,cy=x===155?254:246
   c.translate(x===155?1:-1,-1)
   c.beginPath();c.ellipse(0,0,30,30,0,0,Math.PI*2);c.clip()
   for(const dir of [-1,1]){
    c.save()
    c.beginPath();c.moveTo(-34,dir*34);c.lineTo(34,dir*34)
    c.lineTo(34,21+dir*r)
    c.quadraticCurveTo(0,-24+dir*r,-34,21+dir*r);c.closePath();c.clip()
    c.drawImage(imgs[5],cx-29,cy-30,58,12,-31,-31,62,62)
    if(dir===-1)c.drawImage(imgs[5],cx-44,cy-19,88,43,-30,-12-r,60,27)
    c.restore()
   }
   c.restore()
  }
 }
 return {jaw,blink}
}
