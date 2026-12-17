import {describe,it,expect} from "vitest";
import {qualifiesNamedEvidence,qualifiesBroadTeaching,decideAction,createConfirmationDiagnostic,FD_SKILLS} from "./ei3-confirmation";
import {createInvestigationDiagnostic} from "./ei3-investigation";
type Obs=Parameters<typeof decideAction>[1][number];
const obs=(form:string,extra:Partial<Obs>={}):Obs=>({id:form,skill:"FR6-ADDSUB",form,fingerprint:form,correct:false,notSure:false,misconception:null,typed:true,couldShow:[],category:"procedural",picture:false,...extra});
describe("EI3.3.1 confirmation-first",()=>{
 it("requires three distinct forms with a typed hit or four tap forms",()=>{
  expect(qualifiesNamedEvidence({distinctForms:2,supporting:2,typedHits:2,contradicting:0})).toBe(false);
  expect(qualifiesNamedEvidence({distinctForms:3,supporting:3,typedHits:1,contradicting:0})).toBe(true);
  expect(qualifiesNamedEvidence({distinctForms:3,supporting:3,typedHits:0,contradicting:0})).toBe(false);
  expect(qualifiesNamedEvidence({distinctForms:4,supporting:4,typedHits:0,contradicting:0})).toBe(true);
  expect(qualifiesNamedEvidence({distinctForms:4,supporting:4,typedHits:3,contradicting:1})).toBe(false);
 });
 it("does not teach a broad lesson after three distinct errors",()=>{
  expect(qualifiesBroadTeaching([obs("a"),obs("b",{category:"application"}),obs("c",{category:"conceptual"})])).toBe(false);
 });
 it("requires a conceptual/check form and independent typed evidence",()=>{
  const a=[obs("a"),obs("b",{category:"application"}),obs("c"),obs("d",{category:"conceptual"})];
  expect(qualifiesBroadTeaching(a)).toBe(true);
  expect(qualifiesBroadTeaching(a.map(r=>({...r,typed:false})))).toBe(false);
  expect(qualifiesBroadTeaching(a.map(r=>({...r,category:"procedural"})))).toBe(false);
  expect(qualifiesBroadTeaching([...a,obs("e",{correct:true})])).toBe(false);
 });
 const scope={purpose:"isolated-preview",grade:6,language:"en",eligibleSkills:FD_SKILLS,seed:19,budget:8,evidenceRule:"strict",selectionRule:"informative",stoppingRule:"extended"} as const;
 it("keeps the eight-question path identical",()=>{
  const a=createInvestigationDiagnostic(scope),b=createConfirmationDiagnostic(scope);
  for(let i=0;i<8;i++){const x=a.nextForServer(),y=b.nextForServer();expect(x).toEqual(y);if(!x||!y)break;expect(a.submit(x.id,null)).toEqual(b.submit(y.id,null));}
  expect(a.report()).toEqual(b.report());
 });
 it("stops on uncertainty and does not issue mastery or release claims",()=>{
  const e=createConfirmationDiagnostic({...scope,budget:12});
  for(let i=0;i<3;i++){const q=e.nextForServer()!;expect(e.submit(q.id,null).accepted).toBe(true);}
  expect(e.next()).toBeNull();expect(e.report().releaseAllowed).toBe(false);expect(e.report().masteryConfirmed).toBe(false);
 });
});