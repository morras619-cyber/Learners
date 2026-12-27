const L=require('./lib.cjs');(async()=>{
for(const n of ['Mia','Thabo','Naledi','Zodwa','Elna']){const{b,p,errs}=await L.boot(390,664,`${__dirname}/../walk3/${n}.json`);const r=await p.goto(L.B+'/kids/home');await p.waitForTimeout(1500);console.log(n,r.status(),p.url());await L.shot(p,'home-'+n,true);console.log(errs.slice(0,5));await b.close()}
const{b,p,errs}=await L.boot(390,664,`${__dirname}/../walk3/parent.json`);await p.goto(L.B+'/account');await p.waitForTimeout(1500);console.log(p.url());await L.shot(p,'parent-home',true);
const links=await p.locator('main a').evaluateAll(a=>[...new Set(a.map(e=>e.getAttribute('href')))]);console.log(links);
const c=links.find(l=>/progress/.test(l))||links.find(l=>/children\//.test(l));if(c){await p.goto(L.B+c);await L.shot(p,'parent-2',true)}
console.log(errs);await b.close()})()
