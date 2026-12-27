const L=require('./lib.cjs'),{vis}=require('./drive.cjs');(async()=>{const n=process.argv[2];const{b,p,errs}=await L.boot(390,664,n+'.json');
const T=async()=>(await vis(p,'main').first().innerText().catch(()=>'')).replace(/\s+/g,' ').slice(0,900);
await p.goto(L.B+'/kids/home');await p.waitForTimeout(1500);await L.shot(p,n+'-h2-home',true);console.log(await T());
const AF=n=='Elna';const D=AF?['Eksamensentrum','Huiswerkhulp','Wraggies-wêreld','My kalender','My vordering']:['Exam Centre','Homework Helper','Wraggies World','My Calendar','My Progress'];
for(const [i,d] of D.entries()){await p.goto(L.B+'/kids/home');await p.waitForTimeout(900);const t=vis(p,'main a,main button').filter({hasText:new RegExp('^\\s*'+d)}).first();const tag=['exam','homework','world','calendar','progress'][i];
 await t.scrollIntoViewIfNeeded();await t.tap();await p.waitForTimeout(1800);console.log('\n###',d,new URL(p.url()).pathname);
 await p.screenshot({path:`p/${n}-d-${tag}-fold.png`});await L.shot(p,`${n}-d-${tag}`,true);console.log(await p.locator('[role=dialog]').count()?('DIALOG '+(await vis(p,'[role=dialog]').first().innerText().catch(()=>'')).slice(0,300)):await T());console.log((await vis(p,'main a,main button,main summary').allInnerTexts()).map(x=>x.replace(/\s+/g,' ').slice(0,40)).slice(0,30))}
console.log(errs);await b.close()})().catch(e=>{console.error(String(e).slice(0,600));process.exit(1)})
