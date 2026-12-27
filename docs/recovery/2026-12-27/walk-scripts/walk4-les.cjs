// open the lesson of an attached question as the child would meet it: put it first in a fresh round (synthetic walk db)
const L=require('./lib.cjs'),{vis,info,answer,lesson}=require('./drive.cjs');
(async()=>{const[,,n,key,w=390,h=664]=process.argv;const topic=L.sql(`select o."topicId" from curriculum.questions q join curriculum.objectives o on o.id=q."objectiveId" where q."authoredKey"='${key}'`);
const{b,p,errs}=await L.boot(+w,+h,n+'.json');for(let t=0;t<12;t++){const r=await p.goto(L.B+'/kids/topics/'+topic);const s=p.getByRole('button',{name:/Start practice|Begin oefen/});await s.first().waitFor({timeout:8000}).catch(()=>{});if(!await s.count()){console.log(r.status(),(await vis(p,'main').last().innerText()).slice(0,300));break}await s.first().click();await p.waitForURL(/practice/);
 for(let q=0;q<10;q++){await p.waitForTimeout(600);if(!await vis(p,'[data-testid=prompt]').count())break;const hb=vis(p,'main button').filter({hasText:/Show me how|Wys my hoe/}).first();const i=await info(p);console.log(i.prompt.slice(0,70),'| help',await hb.count());
  if(await hb.count()){const nm=`${n}-${key}`;await L.shot(p,nm+'-q',true);await hb.click();await p.waitForTimeout(900);if(await p.locator('[role=dialog]').isVisible()){await lesson(p,nm);await L.shot(p,nm+'-back',true);console.log(errs);await b.close();return}}
  await answer(p,true);const nx=vis(p,'main button').filter({hasText:/^(Next|Volgende|See|Sien|Kyk|My)/}).first();if(!await nx.count())break;await nx.click()}}
console.log(errs);await b.close()})().catch(e=>{console.error(String(e).slice(0,400));process.exit(1)})
