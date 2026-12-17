import {mkdirSync,writeFileSync} from "node:fs";
import {chromium} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import {draftBank} from "./ei3-investigative-draft";
import {renderVisualReview} from "./ei3-investigative-visual-review";
const out="artifacts/ei3-marking-visual";
mkdirSync(out,{recursive:true});
const items=draftBank().filter(r=>r.variant==="visual");
async function main(){
 const browser=await chromium.launch({headless:true});
 const results:{id:string;width:number;issues:string[];violations:string[]}[]=[];
 try{
 for(const item of items){
  const html=renderVisualReview(item.id,item.fingerprint);
  writeFileSync(out+"/"+item.id+".html",html);
  for(const width of [320,768]){
   const context=await browser.newContext({viewport:{width,height:900},deviceScaleFactor:1,locale:item.language==="af"?"af-ZA":"en-ZA"});
   try{
    const page=await context.newPage();
    await page.setContent(html);
    const issues:string[]=[];
    const bars=page.getByRole("img");
    if(await bars.count()!==2)issues.push("accessible image count");
    for(let i=0;i<2;i++){
     const bar=item.visual!.bars[i];
     const desc=item.language==="af"?bar.label+": "+bar.n+" van "+bar.d+" gelyke dele is ingekleur.":bar.label+": "+bar.n+" of "+bar.d+" equal parts are shaded.";
     if(await page.getByRole("img",{name:desc,exact:true}).count()!==1)issues.push("accessible description");
    }
    const geometry=await page.locator("svg[data-bar]").evaluateAll(nodes=>nodes.map(n=>{
     const r=n.getBoundingClientRect();
     const parts=[...n.querySelectorAll("rect[data-part]")].map(p=>({x:Number(p.getAttribute("x")),width:Number(p.getAttribute("width")),shade:p.getAttribute("data-shaded")==="true"}));
     return {width:r.width,height:r.height,parts};
    }));
    if(geometry.length!==2||Math.abs(geometry[0].width-geometry[1].width)>.01||Math.abs(geometry[0].height-geometry[1].height)>.01)issues.push("unequal rendered wholes");
    geometry.forEach((g,i)=>{
     const b=item.visual!.bars[i];
     if(g.parts.length!==b.d||g.parts.filter(p=>p.shade).length!==b.n||g.parts.some((p,j)=>p.x!==j*360/b.d||p.width!==360/b.d))issues.push("partition mismatch");
     if(g.width<=0||g.height<=0)issues.push("zero rendered extent");
    });
    if(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth))issues.push("horizontal overflow");
    if(await page.locator("html").getAttribute("lang")!==item.language)issues.push("wrong language");
    const radio=page.getByRole("radio");
    if(await radio.count()!==item.choices.length)issues.push("radio count");
    if(await page.locator("input:checked").count())issues.push("preselected answer");
    await page.keyboard.press("Tab");
    if(!await radio.first().evaluate(n=>n===document.activeElement))issues.push("keyboard focus");
    await page.keyboard.press("Space");
    if(!await radio.first().isChecked())issues.push("keyboard selection");
    // Check after clearing the selection by reloading the static review HTML.
    await page.setContent(html);
    const axe=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
    const violations=axe.violations.map(v=>v.id);
    if(["A01-visual-en","A03-visual-af","E01-visual-af","C03-visual-en"].includes(item.id))await page.screenshot({path:out+"/"+item.id+"-"+width+".png",fullPage:true});
    results.push({id:item.id,width,issues,violations});
   }finally{await context.close();}
  }
 }
 }finally{await browser.close();}
 const summary={items:items.length,browserChecks:results.length,widths:[320,768],geometryOrInteractionFailures:results.filter(r=>r.issues.length).length,
  automatedAccessibilityFailures:results.filter(r=>r.violations.length).length,releaseAllowed:false,approvedItems:0,actualMobileVerified:false,independentEducatorReview:false};
 writeFileSync(out+"/browser-results.json",JSON.stringify({summary,results},null,2)+"\n");
 console.log("MARKING_VISUAL_REVIEW "+JSON.stringify(summary));
 if(summary.geometryOrInteractionFailures||summary.automatedAccessibilityFailures)throw Error("Browser review failed; no approvals changed");
}
main().catch(e=>{console.error(e);process.exitCode=1;});
