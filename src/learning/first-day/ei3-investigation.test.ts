import {describe,it,expect} from "vitest";
import {createInvestigationDiagnostic,investigationPriority,decideAction,FD_SKILLS} from "./ei3-investigation";
type Obs=Parameters<typeof decideAction>[1][number];
const obs=(form:string,correct:boolean,extra:Partial<Obs>={}):Obs=>({id:form,skill:"FR6-ADDSUB",form,fingerprint:form,correct,notSure:false,misconception:null,typed:true,couldShow:[],category:"procedural",picture:false,...extra});
const f={skill:"FR6-ADDSUB" as const,possibleMixUp:null};
describe("EI3.3 controlled investigation",()=>{
 it("prioritises a new one-axis representation contrast",()=>{
  const rows=[obs("a",false)];
  expect(investigationPriority(rows,obs("b",false,{picture:true}))).toBeGreaterThan(investigationPriority(rows,obs("c",false,{typed:false,picture:true,category:"application"})));
  expect(investigationPriority(rows,obs("a",false))).toBeLessThan(0);
 });
 it("prefers a probe distinguishing competing coded predictions",()=>{
  const a="ADDS_TOPS_AND_BOTTOMS" as const,b="EQUIV_ADDS_SAME_NUMBER" as const;
  const rows=[obs("a",false,{misconception:a}),obs("b",false,{misconception:b})];
  expect(investigationPriority(rows,obs("c",false,{couldShow:[a]}))).toBeGreaterThan(investigationPriority(rows,obs("d",false,{couldShow:[a,b]})));
 });
 it("does not teach from a single wrong response or from uncertainty",()=>{
  expect(decideAction(f,[obs("a",false)]).action).toBe("investigate");
  expect(decideAction(f,[obs("a",false,{notSure:true})]).action).toBe("reassure");
 });
 it("recognises repeated visual contrast without labelling a cause",()=>{
  const r=decideAction(f,[obs("a",true,{picture:true}),obs("b",true,{picture:true}),obs("c",false),obs("d",false)]);
  expect(r.action).toBe("contrast-formats");expect(r.contrasts).toContain("visual-right-nonvisual-difficulty");expect(r.unresolved).toBe(true);
 });
 it("requires repeated evidence rather than a single visual contrast",()=>expect(decideAction(f,[obs("a",true,{picture:true}),obs("b",false)]).action).toBe("investigate"));
 for(const budget of [8,12] as const)it("keeps the budget, unique items and non-mastery guarantees: "+budget,()=>{
  const e=createInvestigationDiagnostic({purpose:"isolated-preview",grade:6,language:"af",eligibleSkills:FD_SKILLS,seed:19,budget,selectionRule:"informative",evidenceRule:"strict",stoppingRule:"extended"});
  const seen=new Set<string>();let n=0;
  for(let i=0;i<budget+1;i++){const q=e.nextForServer();if(!q)break;
   expect(seen.has(q.fingerprint)).toBe(false);seen.add(q.fingerprint);
   const visible=e.next()!;expect(visible.id).toBe(q.id);expect(visible).not.toHaveProperty("answer");expect(visible).not.toHaveProperty("wrong");
   expect(e.submit(q.id,null).accepted).toBe(true);n++;
  }
  expect(n).toBeLessThanOrEqual(3);expect(e.next()).toBeNull();
  const r=e.report();expect(r.releaseAllowed).toBe(false);expect(r.masteryConfirmed).toBe(false);expect(r.retentionConfirmed).toBe(false);
  expect(r.actions.every(a=>a.action!=="teach")).toBe(true);
 });
});