/** EI3.3.3B offline review registry; no route, DB, live learner or teaching selection. */
import {createHash,createPublicKey,verify} from "node:crypto";
import {z} from "zod";
import {draftBank,draftCases,draftMetadata} from "./ei3-investigative-draft";
import type {Review,ContrastReview} from "../../src/learning/first-day/ei3-cognitive-evidence";
import storedTrust from "../../docs/specs/ei3-evidence-registry/trusted-reviewers.json";
import storedApprovals from "../../docs/specs/ei3-evidence-registry/approvals.json";
const version="ei3.3.3b-registry-1";
const language=z.enum(["en","af"]);
const sha=z.string().regex(/^[a-f0-9]{64}$/);
const nonempty=z.string().trim().min(1);
const note=z.string().trim().min(20);
const reference=z.string().regex(/^(docs|data)\/(?!.*(?:\.\.|\/\/))[A-Za-z0-9_/-]+\.[A-Za-z0-9]+$/);
const dimensions=z.array(z.enum(["conceptual","procedural","transfer"])).min(1).max(3).refine(a=>new Set(a).size===a.length);
const evidence=z.object({reviewRef:reference,scopeEvidenceRef:reference,reasoning:note,alternativeStrategies:note,languageNotes:note,accessibilityNotes:note}).strict();
const trustSchema=z.object({version:z.literal(version),reviewers:z.array(z.object({
 reviewerId:nonempty,role:z.literal("independent-grade6-maths-educator"),languages:z.array(language).min(1).refine(a=>new Set(a).size===a.length),
 publicKeyPem:nonempty,authorisationRef:reference
}).strict())}).strict();
const base={registryVersion:z.literal(version),bankVersion:z.literal(draftMetadata.version),reviewerId:nonempty,language,decision:z.enum(["approve","reject"]),evidence};
const itemPayload=z.object({...base,kind:z.literal("item"),itemId:nonempty,fingerprint:sha,dimensions}).strict();
const pairPayload=z.object({...base,kind:z.literal("pair"),pairId:nonempty,left:sha,right:sha,axis:z.enum(["format","representation","wording"]),comparisonNotes:note}).strict();
const payloadSchema=z.discriminatedUnion("kind",[itemPayload,pairPayload]);
const recordSchema=z.object({payload:payloadSchema,signature:z.string().regex(/^[A-Za-z0-9+/]{86}==$/)}).strict();
const bundleSchema=z.object({version:z.literal(version),records:z.array(recordSchema)}).strict();
export type Payload=z.infer<typeof payloadSchema>;
export type SignedRecord=z.infer<typeof recordSchema>;
export type Trust=z.infer<typeof trustSchema>;
export const registryVersion=version;
const hash=(x:string)=>createHash("sha256").update(x).digest("hex");
/** Canonical sorted JSON; signatures bind every payload field including review evidence and decision. */
function canonical(v:unknown):string{
 if(v===null||typeof v==="boolean"||typeof v==="number"||typeof v==="string")return JSON.stringify(v);
 if(Array.isArray(v))return "["+v.map(canonical).join(",")+"]";
 if(typeof v==="object")return "{"+Object.entries(v as Record<string,unknown>).sort(([a],[b])=>a<b?-1:a>b?1:0).map(([k,x])=>JSON.stringify(k)+":"+canonical(x)).join(",")+"}";
 throw Error("Unsupported canonical value");
}
export function signingBytes(p:Payload){return Buffer.from("Wraggies/offline-educator-review/v1\n"+canonical(payloadSchema.parse(p)),"utf8");}
const items=draftBank();
type DraftItem=typeof items[number];
const variantNotes:Record<string,{opportunity:string;alternatives:string;limitations:string;dimensions:("conceptual"|"procedural")[];block:string|null}>={
 symbolic:{opportunity:"Calculate or compare symbolic quantities.",alternatives:"Use a rehearsed algorithm, estimation, elimination or guessing.",limitations:"Correct option alone does not reveal the reasoning used; symbol interpretation may confound comparison.",dimensions:["procedural"],block:null},
 context:{opportunity:"Apply routine fraction mathematics to a familiar situation.",alternatives:"Use a keyword or familiar routine, eliminate or guess.",limitations:"Reading and modelling demands differ from symbolic form; familiar story is not novel transfer.",dimensions:["procedural"],block:null},
 visual:{opportunity:"Relate equal-length partitioned bars to the mathematical expression.",alternatives:"Read the printed fractions or count shaded parts without explaining why.",limitations:"Bars may scaffold the answer; actual screen rendering and nonvisual alternative not verified.",dimensions:["conceptual"],block:"visual-rendering-and-accessibility-not-verified"},
 constructed:{opportunity:"Produce an answer without supplied choices.",alternatives:"Use a memorised procedure; notation and typing may interfere.",limitations:"Equivalent fraction and symbol acceptance rules are not implemented for this draft.",dimensions:["procedural"],block:"constructed-response-marker-not-implemented"},
 reason:{opportunity:"Recognise a mathematically valid explanation.",alternatives:"Calculate first, recognise a remembered explanation, eliminate universal false statements or guess.",limitations:"Choice recognition is not an independently produced explanation; length and wording cues need review.",dimensions:["conceptual"],block:null}
};
const caseNotes:Record<string,string>={
 A01:"Common units are quarters. 2/6 matches numerator-plus-denominator addition but other routes may also yield it; no causal mapping.",
 A02:"Common units are sixths. 3/9 equals an operand value, illustrating ambiguity of matching a wrong answer to reasoning.",
 A03:"Common units are sixths; 3/6 equals 1/2. Confirm acceptance of equivalent fraction forms when the constructed marker exists.",
 A04:"Common units are quarters. 3/8 could reflect multiplication rather than subtraction, but cannot establish a cause.",
 E01:"2/3 = 4/6. A multiplication rule or cross-product can produce the answer without explaining equal quantities.",
 E02:"1/4 = 3/12. Scaling by three is the same structural family as scaling by two.",
 E03:"2/3 = 6/9 > 4/9. This is inequality testing, not an independent demonstration of equivalence construction.",
 E04:"1/3 = 2/6 < 3/6. Comparison can succeed without a general understanding of equivalence.",
 C01:"Same numerator, different denominators. Inverse-denominator rule suffices; equal-size wholes matter.",
 C02:"Unit fractions are a variation of same-numerator comparison, not a separate family.",
 C03:"3/4 = 6/8 > 5/8. Common-denominator or cross-product routine suffices.",
 C04:"2/4 = 3/6. Equality is a valid comparison result; recognition of one half may suffice."
};
export function deskReview(){
 return items.map(q=>{
  const v=variantNotes[q.variant]!;
  return {id:q.id,fingerprint:q.fingerprint,skill:q.skill,language:q.language,reasoningFamily:q.reasoningFamily,variant:q.variant,
   objective:v.opportunity,alternativeStrategies:v.alternatives,limitations:v.limitations,caseNote:caseNotes[q.caseId]!,
   languageNote:q.language==="af"?"Confirm teller/noemer, comparison wording and natural Grade 6 Afrikaans with a fluent maths educator.":"Confirm grade-appropriate vocabulary, unambiguous units and comparison wording with an English maths educator.",
   proposedDimensions:[...v.dimensions],technicalBlock:v.block,educatorStatus:"pending" as const};
 });
}
export function pairInventory(){
 return draftCases.flatMap(c=>(["en","af"] as const).flatMap(l=>(["context","visual","constructed"] as const).map(right=>{
  const a=items.find(q=>q.caseId===c.id&&q.language===l&&q.variant==="symbolic")!;
  const b=items.find(q=>q.caseId===c.id&&q.language===l&&q.variant===right)!;
  const axis=right==="context"?"wording":right==="visual"?"representation":"format";
  // Context changes symbolic to verbal, so the existing evidence layer cannot accept it as wording-only.
  // All other pairs are blocked by an explicit item dependency. No override through signatures.
  const technicalBlock=right==="context"?"wording-pair-representation-mismatch":variantNotes[right]!.block;
  return {id:c.id+"-"+right+"-"+l,skill:c.skill,language:l,left:a.fingerprint,right:b.fingerprint,axis,
   technicalBlock,educatorStatus:"pending" as const};
 })));
}
const drafts=deskReview(),pairs=pairInventory();
function assertUnique<T>(xs:T[],message:string){if(new Set(xs).size!==xs.length)throw Error(message);}
const validItemMetadata=(q:DraftItem)=>({skill:q.skill as Review["skill"],form:q.form,reasoningFamily:q.reasoningFamily,format:q.format as Review["format"],representation:q.representation as Review["representation"]});
/** Explicitly injected trust is an OFFLINE test/review boundary, never request data. The stored
 * registry below uses a fixed source-controlled trust manifest. No authenticated runtime exists. */
export function evaluateOfflineRegistry(trustInput:unknown,bundleInput:unknown){
 const trust=trustSchema.parse(trustInput),bundle=bundleSchema.parse(bundleInput);
 assertUnique(trust.reviewers.map(r=>r.reviewerId),"Duplicate reviewer");
 const keys=new Map(trust.reviewers.map(r=>{
  const key=createPublicKey(r.publicKeyPem);
  if(key.asymmetricKeyType!=="ed25519")throw Error("Only Ed25519 reviewer keys accepted");
  return [r.reviewerId,key] as const;
 }));
 assertUnique([...keys.values()].map(k=>k.export({type:"spki",format:"der"}).toString("base64")),"Reviewer key reused");
 const reports: {kind:"item"|"pair";id:string;decision:"approve"|"reject";recordHash:string}[]=[];
 const reviews:Review[]=[];
 const contrastReviews:ContrastReview[]=[];
 const recordTargets=bundle.records.map(r=>r.payload.kind==="item"?"item:"+r.payload.itemId:"pair:"+r.payload.pairId);
 assertUnique(recordTargets,"Duplicate or conflicting decisions");
 for(const {payload:p,signature} of bundle.records){
  const reviewer=trust.reviewers.find(r=>r.reviewerId===p.reviewerId),key=keys.get(p.reviewerId);
  if(!reviewer||!key||!reviewer.languages.includes(p.language))throw Error("Unauthorised reviewer or language");
  if(!verify(null,signingBytes(p),key,Buffer.from(signature,"base64")))throw Error("Invalid review signature");
  const recordHash=hash(canonical({payload:p,signature}));
  if(p.kind==="item"){
   const item=items.find(q=>q.id===p.itemId),draft=drafts.find(q=>q.id===p.itemId);
   if(!item||!draft||item.fingerprint!==p.fingerprint||item.language!==p.language)throw Error("Unknown or drifted item");
   if(p.decision==="approve"){
    if(draft.technicalBlock)throw Error("Item technical blocker: "+draft.technicalBlock);
    if(p.dimensions.some(d=>!draft.proposedDimensions.some(x=>x===d)))throw Error("Unreviewable dimension in this draft");
    reviews.push({fingerprint:item.fingerprint,language:p.language,...validItemMetadata(item),dimensions:[...p.dimensions],reviewRef:p.evidence.reviewRef+"#"+recordHash});
   }
   reports.push({kind:"item",id:p.itemId,decision:p.decision,recordHash});
  }else{
   const pair=pairs.find(q=>q.id===p.pairId);
   if(!pair||pair.language!==p.language||pair.left!==p.left||pair.right!==p.right||pair.axis!==p.axis)throw Error("Unknown or drifted pair");
   if(p.decision==="approve"){
    // Currently every proposal has a technical dependency. A future version must explicitly resolve it.
    if(pair.technicalBlock)throw Error("Pair technical blocker: "+pair.technicalBlock);
   }
   reports.push({kind:"pair",id:p.pairId,decision:p.decision,recordHash});
  }
 }
 // No pair approval is currently supported; prevent silently accepting one if a blocker is removed.
 if(reports.some(r=>r.kind==="pair"&&r.decision==="approve"))throw Error("Pair approval adapter not implemented");
 return {version,bankVersion:draftMetadata.version,reviews,contrastReviews,decisions:reports,
  trustedReviewers:trust.reviewers.length,approvedItems:reviews.length,approvedPairs:0,
  releaseAllowed:false as const,teachingAllowed:false as const};
}
export function readStoredOfflineRegistry(){return evaluateOfflineRegistry(storedTrust,storedApprovals);}
