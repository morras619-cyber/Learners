const card=surface(704,672)
const gallery=surface(1600,1528),g=gallery.getContext('2d')
let actors=[]
const timing=[1850,2040,1550,2250,1600,330]
function start(i){
 actors=ids.map(id=>{
 const e=createMotion(()=>{}),ticket=e.begin({teacher:id,id:'review',pose:names[i],mode:'teaching',authorised:true,narration:true})
 return {ticket,e,draw:adapters[id](card,art[id])}
 })
}
function inspect(){
 for(const [i,t] of timing.entries()){
  start(i)
  for(const [k,{ticket,e,draw}] of actors.entries()){
   const s=e.sample(ticket,t,{muted:false,reducedMotion:false,systemReduced:false})
   draw({...s,jaw:i===4?.9:.6})
   g.fillStyle='#0b5554';g.fillRect(160*k,i*152,160,152)
   g.drawImage(card,160*k,i*152,160,152)
   if(i===0||i===2||i===4){
    g.fillRect(160*k,912+i*90,160,180)
    g.drawImage(card,252,278,200,180,160*k,912+i*90,160,144)
   }
  }
 }
 return gallery.toDataURL()
}
// Review-only synthetic voice word boundaries. No audio or interaction data.
const words=[[220,'Welcome'],[720,'back'],[1050,'friend']]
const plan=[words,[[200,'Tap'],[550,'the'],[860,'tens'],[1260,'then'],[1570,'count']],[[200,'Look'],[610,'over'],[1010,'here']],[],[[220,'Good'],[590,'work'],[970,'keep'],[1300,'going']],[]]
function scene(i){
 start(i)
 for(const a of actors){a.voice=createNarration();a.voice.start('review');a.index=0}
}
const film=surface(1600,722),fc=film.getContext('2d')
function play(i,ms){
 if(ms===0)scene(i)
 fc.fillStyle='#094e4d';fc.fillRect(0,0,1600,722)
 fc.textAlign='center';fc.font='bold 34px sans-serif';fc.fillStyle='#ffe5aa'
 fc.fillText(names[i][0].toUpperCase()+names[i].slice(1),800,51)
 actors.forEach((a,k)=>{
  const {ticket,e,draw,voice}=a
  const line=plan[i],end=[1600,1990,1500,0,1810,0][i]
  while(a.index<line.length&&ms>=line[a.index][0]){
   const [start,text]=line[a.index++];voice.word('review',start,text)
  }
  if(ms>=end)voice.end('review',end)
  const audio=voice.audio('review',ms,ticket)
  audio.ending=ms>=end
  const prefs={systemReduced:false,reducedMotion:false,muted:false}
  const s=e.sample(ticket,ms,prefs,audio)
  if(s&&i!==5)s.blink=e.sample(ticket,ms+[10,470,180,620,80,350,700,120,550,300][k],prefs).blink
  draw(s)
  const x=k%5*320,y=70+Math.floor(k/5)*322
  fc.drawImage(card,x,y,320,305)
 })
 return film.toDataURL('image/jpeg',.962)
}
