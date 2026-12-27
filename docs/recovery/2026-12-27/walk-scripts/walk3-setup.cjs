const L=require('./lib.cjs');(async()=>{const{b,c,p,errs}=await L.boot();
const email=`walk-${Date.now()}@example.com`;await p.goto(L.B+'/signup');await L.shot(p,'P00-signup',true);
await p.getByLabel('Email').fill(email);await p.getByLabel('Password',{exact:true}).fill('a-good-long-password');await p.getByRole('checkbox',{name:/terms/i}).check();await p.getByRole('checkbox',{name:/privacy notice/i}).check();await p.getByRole('button',{name:/create account/i}).click();await p.getByText(/check your email/i).waitFor();
let link;for(let i=0;i<30&&!link;i++){const r=await(await p.request.get('http://localhost:8025/api/v1/search?query='+encodeURIComponent(`to:"${email}"`))).json();if(r.messages?.length)link=(await(await p.request.get('http://localhost:8025/api/v1/message/'+r.messages[0].ID)).json()).Text.match(/http\S+/)[0];else await p.waitForTimeout(300)}
await p.goto(link);await p.waitForURL(/account$/);await L.shot(p,'P01-home-empty',true);
for(const[n,g,l,a]of[['Thabo','2','en','Lion'],['Elna','5','af','Panda'],['Naledi','7','en','Owl'],['Mia','6','en','Fox'],['Zodwa','6','en','Zebra']]){await p.goto(L.B+'/account/children/new');if(n=='Thabo')await L.shot(p,'P02-addchild',true);
await p.getByLabel('Nickname',{exact:true}).fill(n);await p.getByLabel('Grade',{exact:true}).selectOption(g);await p.locator(`input[name=language][value=${l}]`).check({force:true});await p.waitForTimeout(200);
const rad=p.locator('input[name=homeLanguage]');console.log(n,await rad.count());if(await rad.count())await p.locator(`input[name=homeLanguage][value=${l}]`).check({force:true}).catch(()=>{});
if(g=='7'){const cb=p.locator('input[name=artForms]');for(let i=0;i<2;i++)await cb.nth(i).check({force:true})}
await p.locator('label',{hasText:a}).first().click({force:true});
await p.getByLabel('PIN (4 numbers)').fill('1234');await p.getByLabel('Type the PIN again').fill('1234');await p.getByRole('checkbox',{name:/parent or legal guardian/i}).check();await p.getByRole('button',{name:'Add child'}).click();await p.waitForURL(/child_added/)}
await L.shot(p,'P03-home-new',true);await p.screenshot({path:'p/P03-home-new-fold.png'});await c.storageState({path:__dirname+'/parent.json'});
await p.getByRole('button',{name:/Set up this device/}).click();await p.waitForURL(/kids$/);await L.shot(p,'K00-who');await c.storageState({path:__dirname+'/device.json'});require('fs').writeFileSync(__dirname+'/email.txt',email);console.log(email,errs);await b.close()})().catch(e=>{console.error(e);process.exit(1)})
