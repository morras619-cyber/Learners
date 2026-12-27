const L=require('./lib.cjs'),{vis,lesson}=require('./drive.cjs');(async()=>{const[,,n,id,tag]=process.argv;const{b,p,errs}=await L.boot(390,664,n+'.json');
const T=async()=>(await vis(p,'main').first().innerText().catch(()=>'')).replace(/\s+/g,' ').slice(0,1100);
await p.goto(L.B+'/kids/checkup/'+id);await p.waitForTimeout(1500);const f=vis(p,'main button').filter({hasText:/Finish|Klaar/}).first();if(await f.count()){await f.tap();await p.waitForTimeout(2500)}
await p.screenshot({path:`p/${tag}-end-fold.png`});await L.shot(p,tag+'-end',true);console.log(p.url(),await T());console.log(await vis(p,'main button,main a').allInnerTexts());
for(let i=0;i<1;i++){if(await p.locator('[role=dialog]').isVisible().catch(()=>0)){await lesson(p,tag+'-les'+i);continue}
 const nx=vis(p,'main button,main a').filter({hasText:/→|example|Show me|Next|Start|ready|Let.s|Back to/i}).first();if(!await nx.count())break;console.log('TAP',(await nx.innerText()).replace(/\s+/g,' '));const before=p.url()+await T();await nx.tap();await p.waitForTimeout(2000);await L.shot(p,`${tag}-n${i}`,true);console.log('  ',p.url().slice(21,60),await T());if(await p.locator('[role=dialog]').isVisible().catch(()=>0))continue;if(p.url()+await T()==before)break;if(/topics|home|practice/.test(p.url()))break}
console.log(errs);await b.close()})().catch(e=>{console.error(String(e).slice(0,500));process.exit(1)})
