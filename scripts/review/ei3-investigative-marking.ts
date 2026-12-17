/** EI3.3.3C isolated marking prototype; not consumed by any live route or registry. */
import {draftBank,draftCases} from "./ei3-investigative-draft";
type Outcome="correct"|"incorrect"|"invalid"|"not-sure"|"unanswered";
export type Response={kind:"answer";raw:string}|{kind:"not-sure"}|{kind:"unanswered"};
export type Mark={outcome:Outcome;reason:"invalid-fraction"|"invalid-symbol"|"invalid-choice"|null;matchedPattern:null;releaseAllowed:false};
const make=(outcome:Outcome,reason:Mark["reason"]=null):Mark=>({outcome,reason,matchedPattern:null,releaseAllowed:false});
const bank=draftBank();
/** Strict unsigned Grade 6 response grammar. No decimal/percent conversion, expression
 * evaluation, coercion, negative values or denominator zero. Bounded before BigInt parsing.
 * Mixed form permits a zero whole part and a proper fractional part only.
 * A slash may have horizontal spaces; line breaks/control characters are invalid. */
export function parseDraftFraction(raw:string):{n:bigint;d:bigint}|null{
 if(typeof raw!=="string"||raw.length>64||/[\r\n\t\u0000-\u001f\u007f]/.test(raw))return null;
 const t=raw.trim().replace(/[\u00a0\u202f]/g," ");
 let m=/^([0-9]{1,9})$/.exec(t);
 if(m)return {n:BigInt(m[1]),d:1n};
 m=/^([0-9]{1,9}) *\/ *([0-9]{1,9})$/.exec(t);
 if(m){const d=BigInt(m[2]);return d===0n?null:{n:BigInt(m[1]),d};}
 m=/^([0-9]{1,9}) +([0-9]{1,9}) *\/ *([0-9]{1,9})$/.exec(t);
 if(m){const w=BigInt(m[1]),n=BigInt(m[2]),d=BigInt(m[3]);return d===0n||n>=d?null:{n:w*d+n,d};}
 return null;
}
/** Mark only the exact frozen item, never a client-supplied answer key.
 * Choice keys are opaque. No inferred mental cause. Empty input is invalid, while explicit
 * not-sure and unanswered are separate events. No learning/mastery state is changed. */
export function markInvestigativeDraft(itemId:string,fingerprint:string,response:Response):Mark{
 const q=bank.find(x=>x.id===itemId);
 if(!q||q.fingerprint!==fingerprint)throw Error("Unknown or drifted draft item");
 if(response.kind==="not-sure")return make("not-sure");
 if(response.kind==="unanswered")return make("unanswered");
 if(response.kind!=="answer"||typeof response.raw!=="string")throw Error("Invalid response envelope");
 const raw=response.raw;
 if(q.format==="choice"){
  if(!q.choices.some(c=>c.key===raw))return make("invalid","invalid-choice");
  return make(raw===q.answer?"correct":"incorrect");
 }
 const c=draftCases.find(x=>x.id===q.caseId)!;
 if(c.op==="rel"){
  if(raw.length>64||/[\r\n\t\u0000-\u001f\u007f]/.test(raw)||!["<","=",">"].includes(raw.trim()))return make("invalid","invalid-symbol");
  return make(raw.trim()===q.answerValue?"correct":"incorrect");
 }
 const value=parseDraftFraction(raw),expected=parseDraftFraction(q.answerValue);
 if(!expected)throw Error("Invalid frozen answer key");
 if(!value)return make("invalid","invalid-fraction");
 return make(value.n*expected.d===expected.n*value.d?"correct":"incorrect");
}
