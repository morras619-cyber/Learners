import {describe,it,expect} from "vitest";
import {createRefinedDiagnostic,qualifiesBroadTeaching,decideAction,FD_SKILLS} from "./ei3-refinement";
import {createInvestigationDiagnostic} from "./ei3-investigation";
type Obs=Parameters<typeof decideAction>[1][number];
const obs=(form:string,extra:Partial<Obs>={}):Obs=>({id:form,skill:"FR6-ADDSUB",form,fingerprint:form,correct:false,notSure:false,misconception:null,typed:true,couldShow:[],category:"procedural",picture:false,...extra});
describe("EI3.3.1 refinement",()=>{
 it("does not prescribe an unnamed lesson on a single format/category of difficulty",()=>expect(qualifiesBroadTeaching([obs("a"),obs("b"),obs("c")])).toBe(false));
 it("requires cross-category corroboration with at least two typed forms or a fourth wrong form",()=>{
  expect(qualifiesBroadTeaching([obs("a"),obs("b"),obs("c",{category:"conceptual",typed:false})])).toBe(true);
  expect(qualifiesBroadTeaching([obs("a"),obs("b",{typed:false}),obs("c",{category:"conceptual",typed:false})])).toBe(false);
  expect(qualifiesBroadTeaching([obs("a"),obs("b",{typed:false}),obs("c",{category:"conceptual",typed:false}),obs("d",{typed:false})])).toBe(true);
 });
 it("does not count uncertainty or repeated forms as corroboration",()=>{
  expect(qualifiesBroadTeaching([obs("a"),obs("b"),obs("c",{category:"conceptual",notSure:true})])).toBe(false);
  expect(qualifiesBroadTeaching([obs("a"),obs("a"),obs("c",{category:"conceptual"})])).toBe(false);
 });
 it("does not disregard correct responses",()=>expect(qualifiesBroadTeaching([obs("a"),obs("b"),obs("c",{category:"conceptual"}),obs("d",{correct:true})])).toBe(false));
 const scope={purpose:"isolated-preview",grade:6,language:"en",eligibleSkills:FD_SKILLS,seed:19,budget:8,evidenceRule:"strict",selectionRule:"informative",stoppingRule:"extended"} as const;
 it("delegates eight-question version unchanged",()=>{
  const a=createInvestigationDiagnostic(scope),b=createRefinedDiagnostic(scope);
  for(let i=0;i<8;i++){const x=a.nextForServer(),y=b.nextForServer();expect(x).toEqual(y);if(!x||!y)break;expect(a.submit(x.id,null)).toEqual(b.submit(y.id,null));}
  expect(a.report()).toEqual(b.report());
 });
 for(const refinement of ["evidence","balanced"] as const)it("preserves uncertainty stop and preview restrictions: "+refinement,()=>{
  const e=createRefinedDiagnostic({...scope,budget:12,refinement});
  for(let i=0;i<3;i++){const q=e.nextForServer()!;expect(e.submit(q.id,null).accepted).toBe(true);}
  expect(e.next()).toBeNull();expect(e.report().releaseAllowed).toBe(false);expect(e.report().masteryConfirmed).toBe(false);
  expect(e.report().actions.every(a=>a.action!=="teach")).toBe(true);
 });
});