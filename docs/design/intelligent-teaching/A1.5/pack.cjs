// Offline Zebra-only review, no external network dependencies.
const fs=require('node:fs')
const path=require('node:path')
process.chdir(__dirname)
const manifest=require('../teachers/manifest.json')
const roster={teachers:{zebra:manifest.teachers.zebra}}
const png=file=>'data:image/png;base64,'+fs.readFileSync(file).toString('base64')
const images=Object.fromEntries(Object.values(roster.teachers.zebra.poses).map(file=>[file,png('../teachers/'+file)]))
let html=fs.readFileSync('Review.html','utf8')
for(const file of ['controller.js','zebra.js'])html=html.replace('<script src="'+file+'"></script>',()=>'<script>'+fs.readFileSync(file,'utf8')+'</script>')
html=html.replace('../A1.1/stage.png',png('../A1.1/stage.png'))
 .replace("await fetch('../teachers/manifest.json').then(r=>r.json())",JSON.stringify(roster))
 .replace("function resolveAsset(path){return '../teachers/'+path}",()=> 'const images='+JSON.stringify(images)+';function resolveAsset(path){return images[path]}')
fs.writeFileSync(process.argv[2]||'Zebra-review.html',html)
