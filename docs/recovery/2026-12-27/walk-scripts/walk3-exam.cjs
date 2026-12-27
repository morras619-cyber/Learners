const L=require('./lib.cjs'),{vis}=require('./drive.cjs');(async()=>{const[,,n,subj]=process.argv;const{b,p,errs}=await L.boot(390,664,n+'.json');
const T=async(k=500)=>(await vis(p,'main').first().innerText().catch(()=>'')).replace(/\s+/g,' ').slice(0,k);const B=async()=>(await vis(p,'main a,main button').allInnerTexts()).map(x=>x.replace(/\s+/g,' ').slice(0,40));
await p.goto(L.B+'/kids/exams');await p.waitForTimeout(700);await vis(p,'main a').filter({hasText:new RegExp(subj)}).first().tap();await p.waitForTimeout(1500);await L.shot(p,n+'-ex-1',true);console.log(await T(),await B());
await vis(p,'main button').filter({hasText:/Start a practice test|oefentoets/}).first().tap();await p.waitForTimeout(2500);for(let i=0;i<60;i++){const u=p.url();const t0=await T(3000);
 if(await vis(p,'[data-testid=choices] button').count()||await vis(p,'[data-testid=number-pad]').count()||await vis(p,'main input').count()){
  await L.shot(p,`${n}-ex-q${String(i).padStart(2,'0')}`,true);console.log('Q',await T(320));
  if(await vis(p,'[data-testid=choices] button').count())await vis(p,'[data-testid=choices] button').nth(i%2).tap();
  else if(await vis(p,'[data-testid=number-pad]').count())await vis(p,'[data-testid=number-pad] button').filter({hasText:/^4$/}).first().tap();else await vis(p,'main input').first().fill('4');await p.waitForTimeout(400)}
 else{await L.shot(p,`${n}-ex-s${String(i).padStart(2,'0')}`,true);console.log('S',u.slice(21),await T(700),await B())}
 const nx=vis(p,'main button:not(:disabled),main a').filter({hasText:/^\s*(Next|Volgende|Hand|Finish|Hand in|Finish|Done|Start|Begin|Yes|See|Full|Practice test|Write|Skryf|Begin|→|Ready|Klaar|Handig|Ja|Sien|Practise test)/i}).first();
 if(!await nx.count())break;console.log('   TAP',(await nx.innerText()).replace(/\s+/g,' '));await nx.tap();await p.waitForTimeout(1500);if(p.url()==u&&await T(3000)==t0)break}
await L.shot(p,n+'-ex-end',true);console.log(p.url(),await T(1500),await B(),errs);await b.close()})().catch(e=>{console.error(String(e).slice(0,500));process.exit(1)})
