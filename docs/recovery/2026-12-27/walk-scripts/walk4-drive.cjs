const L=require('./lib.cjs');
const vis=(p,s)=>p.locator(s).filter({visible:true});
async function info(p){const id=p.url().split('/').pop().split('?')[0];const prompt=await vis(p,'[data-testid=prompt]').first().evaluate(e=>{const c=e.cloneNode(true);return (c.querySelector('.sr-only')?[...c.querySelectorAll('*')]&&c.textContent:c.textContent)});
 let v=L.qinfo(id,prompt);const ch=await vis(p,'[data-testid=choices] button').allInnerTexts();
 if(v.length>1&&ch.length)v=v.filter(x=>x.choices?x.choices.some(c=>ch.join('|').replace(/\s/g,'').includes(String(c).replace(/\s/g,''))):x.tap?x.tap.options.every(o=>true):true);
 const np=await vis(p,'[data-testid=number-pad]').count();v=v.filter(x=>x.tap||((x.type=='numeric')==!!np));{const e=v.filter(x=>x.choices&&ch.length==x.choices.length&&x.choices.every(c=>ch.some(h=>h.replace(/\(.*\)/,'').replace(/\s/g,'')==String(c).replace(/\s/g,''))));if(e.length)v=e;}return{prompt,v:v[0],n:v.length}}
async function answer(p,right){const{prompt,v}=await info(p);const d=vis(p,'[role=dialog]');
 if(!v){console.log('  !! no variant for',prompt);await vis(p,'[data-testid=choices] button:not(:disabled)').first().click().catch(()=>{});return}
 if(v.tap){const f=v.tap.format,a=v.mark.answer;const click=async(k,box='choices')=>{const o=(v.tap.options.find(o=>o.key==k)||(v.tap.targets||[]).find(o=>o.key==k));const bs=vis(p,`[data-testid=${box}] button`);const t=await bs.evaluateAll((b,x)=>b.findIndex(e=>!e.disabled&&e.textContent.replace(/^\d+: /,'').includes(x)),o.text);if(t<0)console.log('  !! option',o.text);else await bs.nth(t).click()};
  const wk=()=>v.mark.keys.find(k=>k!=a);
  if(['choose_one','best_explanation','word_bank','true_false'].includes(f)){if(right)await click(a);else{const bs=vis(p,'[data-testid=choices] button:not(:disabled)');const n=await bs.count();const at=v.tap.options.find(o=>o.key==a).text;for(let i=0;i<n;i++)if((await bs.nth(i).textContent())!=at){await bs.nth(i).click();break}}}
  else{if(f=='choose_all'){if(right)for(const k of a)await click(k);else await click(v.mark.keys.find(k=>!a.includes(k))||a[0])}
  else if(f=='order'){const o=right?a:[...a].reverse();for(const k of o)await click(k)}
  else if(f=='match'){const ls=Object.keys(a),rs=ls.map(k=>a[k]);if(!right)rs.push(rs.shift());for(let i=0;i<ls.length;i++){await click(ls[i],'match');await click(rs[i],'match')}}
  else if(f=='spell'){const w=(Array.isArray(a)?a[0]:v.answer)||v.answer;for(const c of right?w:'aaa')await vis(p,'[data-testid=letters] button').filter({hasText:new RegExp('^'+c+'$','i')}).first().click()}
  else if(f=='build_word'){const w=v.answer;console.log('  build',JSON.stringify(v.mark).slice(0,200));if(right){const seq=Array.isArray(a)?a:[...w].map(c=>v.tap.options.find(o=>o.text==c).key);const bs=vis(p,'[data-testid=tiles] button');for(const k of seq){const i=v.tap.options.findIndex(o=>o.key==k);await bs.nth(i).click()}}else await vis(p,'[data-testid=tiles] button').first().click()}
  await L.shot(p,p.__n+'-filled');
  await vis(p,'main button').filter({hasText:/Check answer|Kontroleer/}).first().click()}
 }else if(v.type=='numeric'){let a=String(v.answer);if(!right)a=String((parseInt(a)||0)+(p.__w=(p.__w||0)+1));for(const c of a){const k=vis(p,'[data-testid=number-pad] button').filter({hasText:new RegExp('^'+c+'$')});if(await k.count())await k.first().click();else await vis(p,'#answer').type(c)}
  await vis(p,'main button').filter({hasText:/Check answer|Kontroleer/}).first().click()}
 else{const bs=vis(p,'[data-testid=choices] button');const m=await bs.evaluateAll((b,x)=>b.map(e=>({d:e.disabled,t:e.textContent.replace(/\s/g,'')})),0);const A=String(v.answer).replace(/\s/g,'');let i=right?m.findIndex(x=>x.t==A):m.findIndex(x=>!x.d&&x.t!=A);if(i<0){console.log('  !! mc',A,m);i=0}await bs.nth(i).click()}
 await p.waitForTimeout(900)}
async function lesson(p,name,wrongFirst=true){p.__yn=0;const d=p.locator('[role=dialog]');let out=[];
 for(let k=0;k<30;k++){await p.waitForTimeout(500);if(!await d.isVisible().catch(()=>0))break;
  const says=(await vis(p,'[data-testid=tutor-says],[data-testid=word-says]').first().innerText().catch(()=>'?')).replace(/\s+/g,' ');const part=await vis(p,'[data-testid=tutor-part]').first().innerText().catch(()=>'');
  await L.shot(p,`${name}-L${String(k).padStart(2,'0')}`);console.log(`   [${part}] ${says}`);out.push(says);
  const acts=d.locator('[data-act]:not(:disabled)').filter({visible:true});const n=await acts.count();
  const yn=d.getByRole('button',{name:/^(Yes|Ja)$/});if(await yn.count()&&!p.__yn){p.__yn=1;await yn.first().click();console.log('   tap Yes');continue}
  const next=d.getByRole('button',{name:/^(Next|Volgende)/});
  if(n){const lab=await acts.evaluateAll(a=>a.map(e=>(e.getAttribute('aria-label')||e.innerText).slice(0,40)+' '+(e.getBoundingClientRect().width|0)+'x'+(e.getBoundingClientRect().height|0)));console.log('   acts',n,lab.slice(0,6).join(' | '));
    try{await acts.first().click({timeout:3000})}catch(e){console.log('   !! cannot tap act',e.message.split('\n')[0]);await d.getByTestId('act-show-me').click()}
    continue}
  if(await next.count()&&await next.first().isEnabled()){await next.first().click();continue}
  const more=d.getByRole('button',{name:/another way|ander manier/i});
  if(await more.count()&&!p.__alt){p.__alt=1;console.log('   -> another way');await more.click();continue}
  const done=d.getByRole('button',{name:/ready|reg!|gereed|Done|Klaar/i});console.log('   end buttons',await d.locator('button').allInnerTexts());if(await done.count()){await done.last().click();break}
  if(await d.getByTestId('act-show-me').isVisible().catch(()=>0)){await p.waitForTimeout(1500);continue}
  console.log('   stuck?');const any=d.locator('button:not(:disabled)');console.log(await any.allInnerTexts());await any.last().click()}
 return out}
module.exports={vis,info,answer,lesson};
