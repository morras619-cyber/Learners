const fs=require('node:fs')
const names=['welcoming','explaining','pointing','thinking','encouraging','celebrating']
const ids='rhino elephant zebra panda owl giraffe fox rabbit penguin lion'.split(' ')
const teachers=Object.fromEntries(ids.map(id=>[id,{poses:Object.fromEntries(names.map(p=>[p,'mobile/assets/mascots/poses/'+id+'/'+p+'.webp']))}]))
const library={version:'A1.15',poses:names,teachers}
fs.writeFileSync('library.json',JSON.stringify(library,null,2)+'\n')
fs.writeFileSync('adapters.js','const library='+JSON.stringify(library)+'\nconst names=library.poses\n'+['landmarks','face','lion','skeleton','runtime'].map(n=>fs.readFileSync(n+'.js','utf8')).join('\n'))
