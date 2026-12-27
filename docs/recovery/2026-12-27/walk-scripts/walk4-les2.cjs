const L=require('./lib.cjs');const{execFileSync}=require('child_process');
(async()=>{const[,,n,key,w=390,h=664]=process.argv;const id=L.sql(`select l.id from app.learner_profiles l join app.learner_sessions s on s."learnerProfileId"=l.id where l.nickname='${n}' order by s."createdAt" desc limit 1`);
const out=execFileSync('npx',['tsx','e2e/seed-question-rounds.ts',id,'quick','id:'+key],{cwd:'/home/user/wt-p4',encoding:'utf8'});const r=JSON.parse(out.trim().split('\n').pop())[0];
const{b,p,errs}=await L.boot(+w,+h,n+'.json');await p.goto(L.B+'/kids/practice/'+r.sessionId);const nm=`${n}-${key}-${w}`;
await p.getByRole('button',{name:/^(Hint|Wenk)/}).click();await L.shot(p,nm+'-hint');await p.getByTestId('word-lesson').first().click();const d=p.getByTestId('subject-tutor');await d.waitFor();
for(let way=1;way<3;way++){for(let s=0;s<9&&!(await d.getByTestId('own-question').count());s++){await L.shot(p,`${nm}-w${way}-${s}a`);
 await d.locator('[data-act]:enabled').first().click();if(await d.getByTestId('run').count())await d.getByTestId('run').click();else if(await d.getByTestId('tutor-says').getAttribute('data-state')!=='say')await d.getByTestId('act-show-me').click();
 await p.waitForTimeout(900);await L.shot(p,`${nm}-w${way}-${s}b`);await d.locator('button').filter({hasText:/^(Next|Volgende)/}).click()}
 await L.shot(p,`${nm}-w${way}-end`);if(way==1){const a=d.getByRole('button',{name:/another way|ander manier/});if(!await a.count())break;await a.click()}}
console.log(errs);await b.close()})().catch(e=>{console.error(String(e).slice(0,500));process.exit(1)})
