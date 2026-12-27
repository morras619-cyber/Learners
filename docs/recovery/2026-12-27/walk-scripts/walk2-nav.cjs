const L=require('./lib.cjs');(async()=>{for(const [n,subs] of [['Thabo',['MATH','LS']],['Elna',['MATH','NST']],['Naledi',['MATH','NS']]]){const{b,c,p,errs}=await L.boot(390,664,n+'.json');
await p.goto(L.B+'/kids/home');await p.waitForTimeout(800);
await p.getByRole('button',{name:/Learn & Practise|Leer en oefen/}).click();await L.shot(p,n+'-03-learn');
for(const s of subs){await p.goto(L.B+'/kids/subjects/'+s);await L.shot(p,`${n}-04-${s}-subject`);
 await p.locator('details').evaluateAll(d=>d.forEach(x=>x.open=true));
 const t=await p.locator('a[href*="/kids/topics/"]').evaluateAll(a=>a.map(x=>[x.innerText.trim(),x.getAttribute('href')]));console.log(n,s,JSON.stringify(t));
 await p.goto(L.B+t[0][1]);await L.shot(p,`${n}-05-${s}-topic`,true);
 console.log(await p.locator('main button,main a').allInnerTexts())}
await p.goto(L.B+'/kids/home');await p.waitForTimeout(800);await p.locator('button',{hasText:'→'}).first().click();await p.waitForURL(u=>!/home/.test(u)).catch(()=>{});await L.shot(p,n+'-06-homestart',true);console.log(p.url(),errs);await b.close()}})().catch(e=>{console.error(e);process.exit(1)})
