const L=require('./lib.cjs');(async()=>{for(const n of ['Thabo','Elna','Naledi','Mia','Zodwa']){const{b,c,p,errs}=await L.boot(390,664,'device.json');
await p.goto(L.B+'/kids');await p.getByRole('link',{name:new RegExp(n)}).click();await p.getByRole('button',{name:'1',exact:true}).waitFor();await L.shot(p,n+'-01-pin');
for(const d of '1234')await p.getByRole('button',{name:d,exact:true}).click();await p.waitForURL(/kids\/home/);await p.waitForTimeout(1500);await L.shot(p,n+'-02-home');await L.shot(p,n+'-02-home-full',true);
await c.storageState({path:n+'.json'});
const links=await p.locator('a').evaluateAll(a=>a.map(x=>x.innerText.replace(/\s+/g,' ')+' -> '+x.getAttribute('href')));console.log(links.join('\n'));
console.log(await p.locator('button').allInnerTexts(),errs);
await b.close()}})().catch(e=>{console.error(e);process.exit(1)})
