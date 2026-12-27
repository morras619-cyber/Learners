const L=require('./lib.cjs'),{vis,lesson}=require('./drive.cjs');const mode=process.argv[2];
(async()=>{let b,p,errs,c;
if(mode=='new'){({b,p,errs,c}=await L.boot(390,664,'parent.json'));await p.goto(L.B+'/account/children/new');await p.getByLabel('Nickname',{exact:true}).fill('Zodwa');await p.getByLabel('Grade',{exact:true}).selectOption('6');await p.locator('label',{hasText:'Zebra'}).first().click({force:true});await p.getByLabel('PIN (4 numbers)').fill('1234');await p.getByLabel('Type the PIN again').fill('1234');await p.getByRole('checkbox',{name:/parent or legal guardian/i}).check();await p.getByRole('button',{name:'Add child'}).click();await p.waitForURL(/child_added/);await p.goto(L.B+'/account');await p.waitForTimeout(1500);await b.close();
({b,p,errs,c}=await L.boot(390,664,'device.json'));await p.goto(L.B+'/kids');console.log(await vis(p,'a').allInnerTexts());await p.getByRole('link',{name:/Zodwa/}).click();await p.getByRole('button',{name:'1',exact:true}).waitFor();for(const d of '1234')await p.getByRole('button',{name:d,exact:true}).click();await p.waitForURL(/kids\/home/);await c.storageState({path:'Naledi.json'});await b.close();}
({b,p,errs,c}=await L.boot(390,664,'Naledi.json'));
const T='/kids/topics/0cc36912-e8e0-49d5-bfdb-a0a9a7d80663';
await p.goto(L.B+T);await p.waitForTimeout(700);
const tag=process.argv[3]||'Z';let n=0;
await p.goto(L.B+'/kids/home');await p.waitForTimeout(1200);await vis(p,'main button').filter({hasText:'→'}).first().tap();await p.waitForTimeout(2500);
for(let i=0;i<70;i++){await p.waitForTimeout(600);const nm=tag+'-'+String(i).padStart(2,'0');const u=new URL(p.url()).pathname;
 if(await p.locator('[role=dialog]').isVisible().catch(()=>0)){await lesson(p,nm);continue}
 const txt=(await vis(p,'main').first().innerText()).replace(/\s+/g,' ');await L.shot(p,nm);console.log('  ',u.slice(5,14),txt.slice(45,460));
 const id=u.split('/').pop();const mm=txt.match(/(?:Question|Step|Vraag) (\d+)/);
 const rs=vis(p,'main button').filter({hasText:mode=='right'?/I pictured it|worked it out|I drew/:/I looked at the top|I looked at the bottom|I guessed/});if(await rs.count()){await rs.first().click();await p.waitForTimeout(700);await L.shot(p,nm+'r',true);const nn=vis(p,'main button').filter({hasText:/^\s*Next/}).first();if(await nn.count())await nn.click();continue}
 const next=vis(p,'main button,main a').filter({hasText:/^\s*(Volgende|Maak dit|Gaan|Kom|Next|See my|Let.s|Start|Continue|Got it|I.m ready|Carry on|Try|OK|Now|My turn)/}).first();
 if(await next.count()&&await next.isEnabled()){await next.click();continue}
 let q=null;if(mm&&/checkup|journey/.test(u)){const plan=JSON.parse(L.sql(`select plan from app.practice_sessions where id='${id}'`)||'{}');const N=s=>s.replace(/[\s"“”]/g,'');q=(plan.items||[])[+mm[1]-1]?.q;}
 const wantWrong=mode=='right'?false:(q&&Object.keys(q.wrong||{}).length>0&&(+mm[1])%4!=0);
 let a=q?(wantWrong?Object.keys(q.wrong)[0]:String(q.answer)):null;if(q)console.log('     ',q.type,'ans',q.answer,'giving',a);
 const ch=vis(p,'[data-testid=choices] button:not(:disabled)');
 if(await ch.count()){let k=0;if(q&&q.choices){const lab=(q.choices.find(x=>x.key==a)||{}).label;const all=(await ch.evaluateAll(e=>e.map(x=>x.textContent.replace(/\s/g,''))));k=all.findIndex(x=>x==String(lab).replace(/\s/g,''));if(k<0)k=0}await ch.nth(k).click();continue}
 const key=async d=>vis(p,'[data-testid=number-pad] button').filter({hasText:new RegExp('^'+d+'$')}).first().click();
 if(q&&await vis(p,'main button').filter({hasText:/^1$/}).count()){const m=a.match(/^(?:(\d+) )?(\d+)\/(\d+)$/);const dn=vis(p,'main button').filter({has:p.locator('svg')});
  const bx=vis(p,'main button[aria-pressed]');const wh=m?m[1]:(q.type=='fraction'?a:null);if(q.type=='fraction'){if(wh){const add=vis(p,'main button').filter({hasText:/whole number|heelgetal/});if(await add.count())await add.tap();await p.waitForTimeout(200);for(const d of wh)await key(d)}
 if(m){const o=wh?1:0;await bx.nth(o).tap();for(const d of m[2])await key(d);await bx.nth(o+1).tap();for(const d of m[3])await key(d)}}else for(const d of a.replace(/\D/g,''))await key(d);
 await L.shot(p,nm+'f');
  const ck=vis(p,'main button:not(:disabled)').filter({hasText:/Check answer|Kontroleer/}).first();if(await ck.count()){await ck.click();continue}else await vis(p,'main button').filter({hasText:/not sure/i}).click();continue}
 await L.shot(p,nm+'-END',true);console.log('   END?',await vis(p,'main button:not(:disabled),main a').allInnerTexts());break}
await L.shot(p,tag+'-last',true);console.log(p.url(),errs);
const ns=vis(p,'main a,main button').filter({hasText:/My next steps/}).first();if(await ns.count()){await ns.click();await p.waitForTimeout(2000);await L.shot(p,tag+'-next',true);console.log((await vis(p,'main').first().innerText()).replace(/\s+/g,' '))}
await p.goto(L.B+'/kids/home');await p.waitForTimeout(1200);await L.shot(p,tag+'-home',true);console.log((await vis(p,'main').first().innerText()).replace(/\s+/g,' ').slice(0,350));
await b.close()})().catch(e=>{console.error(String(e).slice(0,400));process.exit(1)})
