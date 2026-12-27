const L=require('./lib.cjs'),{vis,info,answer,lesson}=require('./drive.cjs');
// node round.cjs Nick topicPath tag script(e.g. R,W1H,W2,R..) w h
(async()=>{const[,,n,topic,tag,plan,w=390,h=664]=process.argv;const{b,c,p,errs}=await L.boot(+w,+h,n+'.json');const N=`${n}-${tag}`;
await p.goto(L.B+'/kids/topics/'+topic);await p.getByRole('button',{name:/Start practice|Begin oefen/}).click();await p.waitForURL(/practice/);
const seq=plan.split(',');
for(let q=0;q<14;q++){await p.waitForTimeout(700);if(!await vis(p,'[data-testid=prompt]').count())break;p.__w=0;const nm=`${N}-q${String(q+1).padStart(2,'0')}`;p.__n=nm;const step=seq[q]||seq[seq.length-1];
 await p.waitForTimeout(600);if(await p.locator('[role=dialog]').isVisible().catch(()=>0)){console.log('AUTO LESSON');p.__alt=0;await lesson(p,nm+'-auto')}const i=await info(p);await L.shot(p,nm+'-ask');console.log(`== q${q+1} ${step} ${i.v?.tap?.format||i.v?.type} ${i.v?.templateKey||i.v?.facts?.kind||''} :: ${i.prompt.slice(0,110)} => ${i.v?.answer}`);
 if(step=='V'){const hb=vis(p,'main button').filter({hasText:/^\s*(Hint|Wenk|Show me how|Wys my hoe)/}).first();if(await hb.count()){await hb.click();await p.waitForTimeout(900);if(await p.locator('[role=dialog]').isVisible().catch(()=>0)){p.__alt=1;await lesson(p,nm+'-pre')}}await answer(p,true)}
 else if(step=='R'){await answer(p,true);await L.shot(p,nm+'-right')}
 else{ if(step.includes('P')){const hb=vis(p,'main button').filter({hasText:/^\s*(Hint|Wenk|Show me how|Wys my hoe)/}).first();if(await hb.count()){console.log('  pre-help:',await hb.innerText());await hb.click();await p.waitForTimeout(900);await L.shot(p,nm+'-prehelp');if(await p.locator('[role=dialog]').isVisible().catch(()=>0)){p.__alt=0;await lesson(p,nm+'-pre');await L.shot(p,nm+'-backafter')}}}
  await answer(p,false);await L.shot(p,nm+'-wrong1',false);await L.shot(p,nm+'-wrong1-full',true);console.log('  again:',(await vis(p,'[data-testid=help-again]').first().innerText().catch(()=>'none')).replace(/\s+/g,' '));
  if(step.includes('H')){const hb=vis(p,'main button').filter({hasText:/Show me how|Wys my hoe/}).first();if(await hb.count()){await hb.click();await p.waitForTimeout(900);p.__alt=0;await lesson(p,nm);await L.shot(p,nm+'-return');}else console.log('  NO show me how')}
  const ex0=await vis(p,'[data-testid=try-new]').count();if(ex0&&step[1]!='2'&&step[1]!='3'){await vis(p,'[data-testid=try-new]').first().click();await p.waitForTimeout(700);await L.shot(p,nm+'-twin');if(step[1]=='G')await vis(p,'[data-testid=show-answer]').first().click();else await answer(p,step[1]=='1')}
  else if(await vis(p,'[data-result]').count()&&!await vis(p,'[data-testid=choices] button:not(:disabled),[data-testid=number-pad]').count()){console.log('  explained at once')}else if(step[1]=='1'){await answer(p,true);await L.shot(p,nm+'-gotit')}
  else if(step[1]=='2'||step[1]=='3'){if(!ex0)await answer(p,false);await L.shot(p,nm+'-wrong2',true);
   for(let k=0;k<6;k++){const r=vis(p,'[data-testid=try-new],[data-testid=next-step-shown]').first();if(!await r.count())break;console.log('  explain:',(await vis(p,'main').first().innerText()).replace(/\s+/g,' ').slice(0,400));await r.click();await p.waitForTimeout(500);await L.shot(p,nm+'-explain'+k)}
   if(await vis(p,'[data-testid=show-answer]').count()){await L.shot(p,nm+'-twin');await answer(p,step[1]=='2');await L.shot(p,nm+'-twinres')}}
  else if(step[1]=='G'){await vis(p,'[data-testid=show-answer]').first().click();await p.waitForTimeout(700);await L.shot(p,nm+'-gaveup')}
 }
 const res=await vis(p,'[data-result]').first().innerText().catch(()=>'NO RESULT');console.log('  result:',res.replace(/\s+/g,' '));
 const nx=vis(p,'main button').filter({hasText:/^(Next|Volgende|See|Sien|Kyk|My)/}).first();if(!await nx.count()){console.log('  no next',await vis(p,'main button').allInnerTexts());break}await nx.click();await p.waitForTimeout(500)}
await p.waitForTimeout(1500);await L.shot(p,N+'-end',true);console.log((await p.locator('main').first().innerText()).replace(/\s+/g,' ').slice(0,700));console.log(errs);await b.close()})().catch(e=>{console.error(String(e).slice(0,500));process.exit(1)})
