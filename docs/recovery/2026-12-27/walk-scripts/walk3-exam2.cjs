const L=require('./lib.cjs'),{vis}=require('./drive.cjs');(async()=>{const[,,n,subj]=process.argv;const{b,p,errs}=await L.boot(390,664,n+'.json');
const T=async(k=500)=>(await vis(p,'main').first().innerText().catch(()=>'')).replace(/\s+/g,' ').slice(0,k);const B=async()=>(await vis(p,'main a,main button').allInnerTexts()).map(x=>x.replace(/\s+/g,' ').slice(0,40));
await p.goto(L.B+'/kids/exams');await p.waitForTimeout(700);await vis(p,'main a').filter({hasText:new RegExp(subj)}).first().tap();await p.waitForTimeout(1500);await L.shot(p,n+'-ex-1',true);
for(let i=0;i<50;i++){const u=p.url();const t0=await T(3000);
 const ch=vis(p,'main [data-testid=choices] button, main [role=radio], main input[type=radio]'),np=vis(p,'[data-testid=number-pad] button'),tx=vis(p,'main input:not([type=radio]):not([type=checkbox]),main textarea');
 const q=await ch.count()||await np.count()||await tx.count();await L.shot(p,`${n}-ex-${q?'q':'s'}${String(i).padStart(2,'0')}`,true);console.log(q?'Q':'S',u.slice(21,40),await T(q?300:900),(await B()).slice(-9).join(' | '));
 if(await ch.count())await ch.nth(i%2).click({force:true});else if(await np.count()){for(const d of i%2?'4':'12')await np.filter({hasText:new RegExp('^'+d+'$')}).first().tap()}else if(await tx.count())await tx.first().fill('4');await p.waitForTimeout(500);
 const nx=vis(p,'main button:not(:disabled),main a').filter({hasText:/^\s*(Next|Volgende|Hand|Finish|Done|Start the|Begin|Yes|See|Klaar|Ja|Sien|My |Check)/i}).first();
 if(!await nx.count()){await p.waitForTimeout(900);if(await T(3000)!=t0)continue;console.log('no next',await B());break}console.log('   TAP',(await nx.innerText()).replace(/\s+/g,' '));await nx.tap();await p.waitForTimeout(1500);if(p.url()==u&&await T(3000)==t0){console.log('stuck');break}}
await L.shot(p,n+'-ex-end',true);console.log(p.url(),await T(1800),await B(),errs);await b.close()})().catch(e=>{console.error(String(e).slice(0,500));process.exit(1)})
