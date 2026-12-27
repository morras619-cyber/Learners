const L=require('./lib.cjs');(async()=>{const{b,p,errs}=await L.boot(390,844,'../walk3/parent.json');
const id=(await (async()=>{await p.goto(L.B+'/account');return p.locator('a[href^="/account/children/"]').first().getAttribute('href')})()).split('/').pop();
for(const u of ['/account','/account/children/'+id,'/account/children/'+id+'/checkup','/account/children/'+id+'/learning']){const r=await p.goto(L.B+u);await p.waitForTimeout(1500);console.log(u.slice(0,30),r.status(),(await p.locator('h1').allInnerTexts()).join('|'),(await p.locator('main').last().innerText()).length)}
console.log(errs);await b.close()})()
