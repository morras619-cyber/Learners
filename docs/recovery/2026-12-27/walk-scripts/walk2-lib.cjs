const {chromium}=require('/home/user/wt-p4/node_modules/playwright');
const {execFileSync}=require('child_process');const fs=require('fs');
const W=__dirname,B='http://localhost:3140';
const U=process.env.DATABASE_URL.replace(/\?.*/,'');
const sql=q=>execFileSync('psql',[U,'-Atc',q],{maxBuffer:5e7}).toString().trim();
exports.sql=sql;exports.B=B;
exports.boot=async(w=390,h=664,state)=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell'});const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1.5,hasTouch:true,storageState:state,extraHTTPHeaders:{'x-forwarded-for':`198.51.${Math.random()*250|0}.${1+Math.random()*250|0}`}});const p=await c.newPage();p.setDefaultTimeout(12000);const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>m.type()=='error'&&errs.push('CON '+m.text().slice(0,200)));p.on('response',r=>r.status()>=500&&errs.push(r.status()+r.url()));return{b,c,p,errs}};
exports.measure=p=>p.evaluate(()=>{
 const d=document.querySelector('[role=dialog]');const root=d||document.querySelector('main')||document.body;
 const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>1&&r.height>1&&s.visibility!='hidden'&&e.checkVisibility()};
 const text=root.innerText;let words=0;const tw=document.createTreeWalker(root,4);let n;while(n=tw.nextNode()){const e=n.parentElement;if(!e||!vis(e)||e.closest('.sr-only'))continue;words+=(n.textContent.match(/[\p{L}\d]+/gu)||[]).length}
 const H=innerHeight,W=innerWidth;const small=[],off=[];
 for(const e of root.querySelectorAll('a,button,summary,input,select')){if(!vis(e)||e.closest('.sr-only')||e.classList.contains('sr-only'))continue;const r=e.getBoundingClientRect();const nm=(e.innerText||e.getAttribute('aria-label')||e.id||'').replace(/\s+/g,' ').slice(0,30);if(r.height<47.5||r.width<47.5)small.push(nm+` ${r.width|0}x${r.height|0}`);}
 const over=[];for(const e of root.querySelectorAll('*')){if(!vis(e)||e.closest('.sr-only'))continue;const r=e.getBoundingClientRect();if(r.right>W+1&&!e.closest('svg'))over.push(e.tagName+(e.innerText||'').slice(0,20));if(e.scrollWidth>e.clientWidth+2&&e.clientWidth>0&&getComputedStyle(e).overflowX!='visible'&&e.innerText)over.push('CLIP '+e.innerText.slice(0,25))}
 const ph=d?d.scrollHeight:document.documentElement.scrollHeight;
 const ch=[...root.querySelectorAll('[data-testid=choices] button,[data-testid=tiles] button,[data-testid=match] button,[data-testid=letters] button')];const last=ch.length?Math.round(Math.max(...ch.map(e=>e.getBoundingClientRect().bottom+(d?0:scrollY)))):null;
 return{words,h:ph,screens:+(ph/H).toFixed(2),lastChoice:last,small:[...new Set(small)].slice(0,8),over:[...new Set(over)].slice(0,4),focus:document.activeElement?.tagName+':'+(document.activeElement?.innerText||document.activeElement?.id||'').slice(0,25)}});
let log=[];
exports.shot=async(p,name,full)=>{await p.waitForTimeout(700);const m=await exports.measure(p);await p.screenshot({path:`${W}/p/${name}.png`,fullPage:!!full});console.log(name,JSON.stringify(m));return m};
exports.qinfo=(sid,prompt,choices)=>{const plan=JSON.parse(sql(`select plan from app.practice_sessions where id='${sid}'`));const all=[];const walk=o=>{if(!o||typeof o!='object')return;if(typeof o.prompt=='string'&&('answer'in o||'key'in o||o.tap||o.authored||o.correctAnswer))all.push(o);Object.values(o).forEach(walk)};walk(plan);
 const n=s=>s.replace(/\s+/g,' ').trim();return all.filter(v=>n(v.prompt)==n(prompt))};
