// Review renderer. Coordinates are in unit edges, origin at the top-left front corner.
const BaseTen = (() => {
 const d=7/26, palette={
  gold:['#fff6b8','#ffdf66','#ffc039','#ffac19','#ed8308','#ae4b04','#743100'],
  aqua:['#ddfff9','#8dfff1','#43e5da','#22d0c8','#0baba8','#007375','#00484d']
 }
 function grid(cols,rows,id){
  return Array.from({length:cols*rows},(_,i)=>({id:id+'-'+i,column:Math.floor(i/rows),row:i%rows}))
 }
 function defs(prefix,color){
  const p=palette[color]
  function fill(key,values,xy='x1="0" y1="0" x2=".27" y2="1"'){
   return '<linearGradient id="'+prefix+key+'" '+xy+'>'+values.map((v,i)=>'<stop offset="'+i/(values.length-1)+'" stop-color="'+p[v]+'"/>').join('')+'</linearGradient>'
  }
  return fill('face',[1,2,2,3,4])+fill('rim',[0,1,3,5],'x2=".32" y2="1"')+
   fill('side',[3,4,5,6],'x2=".1" y2="1"')+fill('top',[0,1,2],'x2=".2" y2="1"')+
   '<radialGradient id="'+prefix+'light" cx=".21" cy=".09" r=".86"><stop stop-color="#fff" stop-opacity=".36"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'
 }
 // Single cube projected into 104 x 104 face coordinates. Draw backs before faces.
 function cube(id,p){
  const f=k=>'url(#'+p+k+')'
  return `<g id="${id}" transform="scale(${1/104})">
   <path fill="${f('side')}" d="M2 8 Q2 4 7 -1L29 -24Q33 -28 42 -28H120Q132 -28 132 -16V64Q132 73 126 79L106 99Q101 104 93 104H14Q2 104 2 92Z"/>
   <path fill="${f('top')}" d="M4 4L29 -23Q34 -28 43 -28H119Q127 -28 130 -23L101 7Z"/>
   <path d="M7 2L31 -22Q34 -25 42 -25H118" fill="none" stroke="#fff" stroke-opacity=".74" stroke-width="2.6"/>
   <path d="M103 7L129 -19V65Q129 71 124 76L103 97Z" fill="${f('side')}"/>
   <path d="M106 3L128 -19" stroke="#fff" stroke-opacity=".5" stroke-width="2.5"/>
   <rect width="104" height="104" rx="15" fill="${f('side')}"/>
   <rect x="1.8" y="1" width="100.4" height="100.4" rx="14" fill="${f('rim')}"/>
   <rect x="5" y="5" width="94" height="92" rx="11" fill="${f('face')}"/>
   <rect x="5" y="5" width="94" height="92" rx="11" fill="${f('light')}"/>
   <path d="M4 30V15Q4 4 16 4H77" fill="none" stroke="#fff" stroke-opacity=".79" stroke-width="3.1" stroke-linecap="round"/>
   <path d="M14 98H88Q99 98 100 87" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="2.5"/>
  </g>`
 }
 function svg(cells,{prefix='bt',color='gold',state='neutral',padding=.42}={}){
  if(!/^[a-zA-Z][\w-]*$/.test(prefix))throw Error('Invalid SVG prefix')
  const w=Math.max(...cells.map(c=>c.column))+1+d,h=Math.max(...cells.map(c=>c.row))+1+d
  const positions=new Set(cells.map(c=>c.column+','+c.row))
  const parts=[...cells].sort((a,b)=>b.row-a.row||a.column-b.column).map(c=>{
    const p=prefix+(c.color||color)
    return `<g data-unit="${encodeURIComponent(c.id)}" transform="translate(${c.column} ${c.row})"><use href="#${p}cube"/></g>`
  }).join('')
  const ring=state==='neutral'?'':`<rect x="-.16" y="${-d-.16}" width="${w+.32}" height="${h+.32}" rx=".29" fill="none" stroke="#fffada" stroke-width=".087" ${state==='selected'?'stroke-dasharray=".22 .12"':''}/>`
  if(positions.size!==cells.length||new Set(cells.map(c=>c.id)).size!==cells.length)throw Error('Duplicate ID or cell')
  const colors=new Set(cells.map(c=>c.color||color))
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-padding} ${-d-padding} ${w+2*padding} ${h+2*padding}" width="${(w+2*padding)*104}" height="${(h+2*padding)*104}" style="overflow:visible"><defs>${[...colors].map(c=>defs(prefix+c,c)+cube(prefix+c+'cube',prefix+c)).join('')}<filter id="${prefix}shadow" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx=".045" dy=".12" stdDeviation=".087" flood-color="#001b19" flood-opacity=".57"/></filter></defs><g filter="url(#${prefix}shadow)">${parts}</g>${ring}</svg>`
 }
 function frame(rods,t){
  const gap=(1-t)*.58
  return grid(rods?10:1,10,rods?'flat':'rod').map(c=>({...c,
   column:c.column*(rods?1+gap:1),row:c.row*(rods?1:1+gap),
   color:rods||t===1?'gold':'aqua'}))
 }
 return {d,grid,svg,frame}
})()
if(typeof module!=='undefined')module.exports=BaseTen
