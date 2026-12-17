import {describe,it,expect} from "vitest";
import {createAblationDiagnostic,decideAction,FD_SKILLS} from "./ei3-ablation";
type Obs=Parameters<typeof decideAction>[1][number];
const obs=(form:string,correct:boolean,extra:Partial<Obs>={}):Obs=>({id:form,skill:"FR6-ADDSUB",form,fingerprint:form,correct,notSure:false,misconception:null,typed:true,couldShow:[],category:"procedural",picture:false,...extra});
const f={skill:"FR6-ADDSUB" as const,possibleMixUp:null};
describe("EI3.2 independent assistance policy",()=>{
  it("one wrong answer does not prescribe a lesson",()=>expect(decideAction(f,[obs("a",false)]).action).toBe("investigate"));
  it("uncertainty offers reassurance and not a diagnosis",()=>expect(decideAction(f,[obs("a",false,{notSure:true})]).action).toBe("reassure"));
  it("records repeated contrast between bare and story responses without diagnosing reading",()=>{
    const r=decideAction(f,[obs("a",true),obs("b",true),obs("c",false,{category:"application"}),obs("d",false,{category:"application"})]);
    expect(r.action).toBe("contrast-formats");expect(r.contrasts).toEqual(["bare-right-story-difficulty"]);expect(r.unresolved).toBe(true);
  });
  it("does not confuse a single contrast with evidence",()=>expect(decideAction(f,[obs("a",true),obs("b",false,{category:"application"})]).action).toBe("investigate"));
  it("requires varied typed-inclusive repeated difficulties for broad teaching",()=>{
    expect(decideAction(f,[obs("a",false),obs("b",false),obs("c",false)]).action).toBe("teach");
    expect(decideAction(f,[obs("a",false),obs("a",false),obs("a",false)]).action).toBe("investigate");
    expect(decideAction(f,[obs("a",false,{typed:false}),obs("b",false,{typed:false}),obs("c",false,{typed:false})]).action).toBe("investigate");
  });
  it("stops after three explicit uncertainties with no named finding",()=>{
    const s=createAblationDiagnostic({purpose:"isolated-preview",grade:6,language:"en",eligibleSkills:FD_SKILLS,seed:17,budget:12,selectionRule:"informative",evidenceRule:"strict",stoppingRule:"extended"});
    for(let i=0;i<3;i++){const q=s.nextForServer()!;expect(s.submit(q.id,null).accepted).toBe(true);}
    expect(s.next()).toBeNull();expect(s.report().findings.every(f=>!f.possibleMixUp)).toBe(true);expect(s.report().actions.every(a=>a.action!=="teach")).toBe(true);
  });
});
