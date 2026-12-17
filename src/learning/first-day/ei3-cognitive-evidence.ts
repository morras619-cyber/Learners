/**
 * EI3.3.2 cognitive evidence architecture. Isolated, pure, session-scoped.
 * No diagnosis, teaching selection, persistence, mastery or release.
 * No simulator traits/truth, demographics, response time or inferred mental states.
 */
export const EVIDENCE_VERSION = "ei3.3.2";
export const SKILLS = ["FR6-ADDSUB","FR6-EQUIV","FR6-COMPARE"] as const;
export type Skill = typeof SKILLS[number];
export const ACADEMIC_DIMENSIONS = ["conceptual","procedural","transfer"] as const;
export type AcademicDimension = typeof ACADEMIC_DIMENSIONS[number];
export type Outcome = "correct"|"incorrect"|"not-sure"|"invalid"|"unanswered";
export type Assistance = "none"|"hint"|"worked-example"|"answer-shown"|"unknown";
export type Format = "choice"|"constructed";
export type Representation = "symbolic"|"visual"|"verbal"|"mixed";
export type Review = {
  /** Exact item fingerprint and language; never a title or form-only approval. */
  fingerprint: string;
  language: "en"|"af";
  skill: Skill;
  form: string;
  /** A reviewer must establish this evidence opportunity; a bank category is insufficient. */
  dimensions: readonly AcademicDimension[];
  reviewRef: string;
  /** Variants with the same underlying reasoning structure share this key. */
  reasoningFamily: string;
  format: Format;
  representation: Representation;
};
export type Observation = {
  id: string;
  fingerprint: string;
  language: "en"|"af";
  skill: Skill;
  form: string;
  outcome: Outcome;
  assistance: Assistance;
  attempt: number;
  format: Format;
  representation: Representation;
  /** Only codes actually expressible by this item; not an inference from a form label. */
  sensitiveTo: readonly string[];
  matchedPattern?: string;
};
export type ContrastReview = {
  id: string;
  skill: Skill;
  language: "en"|"af";
  left: string;
  right: string;
  axis: "format"|"representation"|"wording";
  /** Human-reviewed comparable mathematical demand; not inferred from category. */
  reviewRef: string;
};
export type EvidenceScope = {
  purpose: "isolated-preview";
  grade: 6;
  language: "en"|"af";
  eligibleSkills: readonly Skill[];
};
const present=(s:unknown):s is string=>typeof s==="string"&&s.trim().length>0;
const unique=<T>(xs:readonly T[])=>new Set(xs).size===xs.length;
const validForm=(x:Review|Observation)=>present(x.form)&&present(x.fingerprint)&&
 SKILLS.includes(x.skill)&&["en","af"].includes(x.language)&&["choice","constructed"].includes(x.format)&&
 ["symbolic","visual","verbal","mixed"].includes(x.representation);
const itemKey=(x:Pick<Review,"skill"|"language"|"fingerprint">)=>JSON.stringify([x.skill,x.language,x.fingerprint]);
const attempted=(x:Observation)=>x.outcome==="correct"||x.outcome==="incorrect";
function validate(scope:EvidenceScope,rows:readonly Observation[],reviews:readonly Review[],contrasts:readonly ContrastReview[]){
 if(scope.purpose!=="isolated-preview"||scope.grade!==6||!["en","af"].includes(scope.language)||
  !scope.eligibleSkills.length||!unique(scope.eligibleSkills)||scope.eligibleSkills.some(s=>!SKILLS.includes(s)))throw Error("Invalid isolated scope");
 const inside=(x:Review|Observation)=>validForm(x)&&x.language===scope.language&&scope.eligibleSkills.includes(x.skill);
 if(!unique(rows.map(r=>r.id)))throw Error("Duplicate observation id");
 for(const r of rows){
  if(!inside(r)||!present(r.id)||!Number.isSafeInteger(r.attempt)||r.attempt<1||
   !["correct","incorrect","not-sure","invalid","unanswered"].includes(r.outcome)||
   !["none","hint","worked-example","answer-shown","unknown"].includes(r.assistance)||
   !unique(r.sensitiveTo)||r.sensitiveTo.some(x=>!present(x))||
   (r.matchedPattern!==undefined&&(r.outcome!=="incorrect"||!r.sensitiveTo.includes(r.matchedPattern))))throw Error("Invalid observation");
 }
 if(!unique(reviews.map(itemKey)))throw Error("Duplicate item review");
 for(const r of reviews){
  if(!inside(r)||!present(r.reviewRef)||!present(r.reasoningFamily)||!unique(r.dimensions)||
   r.dimensions.some(d=>!ACADEMIC_DIMENSIONS.includes(d)))throw Error("Invalid item review");
 }
 if(!unique(contrasts.map(r=>r.id)))throw Error("Duplicate contrast id");
 const usedPairs=new Set<string>();
 for(const c of contrasts){
  const l=reviews.find(r=>r.skill===c.skill&&r.language===c.language&&r.fingerprint===c.left);
  const r=reviews.find(r=>r.skill===c.skill&&r.language===c.language&&r.fingerprint===c.right);
  const key=JSON.stringify([c.skill,c.language,...[c.left,c.right].sort()]);
  if(!present(c.id)||!present(c.reviewRef)||!l||!r||c.left===c.right||usedPairs.has(key)||
   !["format","representation","wording"].includes(c.axis)||
   l.reasoningFamily!==r.reasoningFamily||
   JSON.stringify([...l.dimensions].sort())!==JSON.stringify([...r.dimensions].sort())||
   (c.axis==="format"?(l.format===r.format||l.representation!==r.representation):
    c.axis==="representation"?(l.representation===r.representation||l.format!==r.format):
    (l.representation!==r.representation||l.format!==r.format)))throw Error("Invalid contrast review");
  usedPairs.add(key);
 }
}
/** A reviewRef is a reference, not authentication. Caller must provide independently verified reviews.
 * Production trust, identity, and provenance enforcement are explicitly deferred. */
export function buildCognitiveEvidence(scope:EvidenceScope,observations:readonly Observation[],reviews:readonly Review[]=[],contrastReviews:readonly ContrastReview[]=[]){
 validate(scope,observations,reviews,contrastReviews);
 const reviewMap=new Map(reviews.map(r=>[itemKey(r),r]));
 const seen=new Set<string>();
 const ledger=observations.map(o=>{
  const key=itemKey(o),repeat=seen.has(key);seen.add(key);
  const review=reviewMap.get(key);
  if(review&&(review.form!==o.form||review.format!==o.format||review.representation!==o.representation))throw Error("Observation does not match reviewed item");
  const independent=!repeat&&o.attempt===1&&o.assistance==="none"&&attempted(o);
  // Independent means no observed assistance, not proof of a child's internal independence.
  const excluded=repeat?"repeat-item":o.attempt!==1?"later-attempt":o.assistance!=="none"?"assisted-or-unknown":
    !attempted(o)?o.outcome:!review?"unreviewed-item":null;
  return {id:o.id,skill:o.skill,form:o.form,fingerprint:o.fingerprint,language:o.language,
   outcome:o.outcome,format:o.format,representation:o.representation,assistance:o.assistance,attempt:o.attempt,repeat,
   independent,reviewed:!!review,eligible:independent&&!!review,excluded,
   reviewRef:review?.reviewRef??null,reasoningFamily:review?.reasoningFamily??null,
   dimensions:review?[...review.dimensions]:[],sensitiveTo:[...o.sensitiveTo],matchedPattern:o.matchedPattern??null};
 });
 type Row=typeof ledger[number];
 const ids=(rs:readonly Row[])=>rs.map(r=>r.id);
 const summarize=(rs:readonly Row[])=>{
  const right=rs.filter(r=>r.outcome==="correct"),wrong=rs.filter(r=>r.outcome==="incorrect");
  const rightFamilies=new Set(right.map(r=>r.reasoningFamily)),wrongFamilies=new Set(wrong.map(r=>r.reasoningFamily));
  // Descriptive statuses only. No probability, no mastery, no diagnosis.
  const status=rs.length===0?"not-observed":right.length&&wrong.length?"mixed-observations":
   right.length?"success-observed":"difficulty-observed";
  return {status,successIds:ids(right),difficultyIds:ids(wrong),
   successFamilies:rightFamilies.size,difficultyFamilies:wrongFamilies.size,
   constructedSuccessIds:ids(right.filter(r=>r.format==="constructed")),
   choiceSuccessIds:ids(right.filter(r=>r.format==="choice"))};
 };
 const findings=scope.eligibleSkills.map(skill=>{
  const rows=ledger.filter(r=>r.skill===skill),eligible=rows.filter(r=>r.eligible);
  const academic=Object.fromEntries(ACADEMIC_DIMENSIONS.map(d=>[d,summarize(eligible.filter(r=>r.dimensions.includes(d)))]));
  const contrasts=contrastReviews.filter(c=>c.skill===skill&&c.language===scope.language).map(c=>{
   const l=eligible.find(r=>r.fingerprint===c.left),r=eligible.find(r=>r.fingerprint===c.right);
   return {id:c.id,axis:c.axis,reviewRef:c.reviewRef,leftId:l?.id??null,rightId:r?.id??null,
    status:!l||!r?"incomplete":l.outcome===r.outcome?"same-observed-outcome":"different-observed-outcome"};
  });
  const patterns=[...new Set(eligible.flatMap(r=>r.sensitiveTo))].sort().map(code=>{
   const supporting=eligible.filter(r=>r.matchedPattern===code);
   const contradicting=eligible.filter(r=>r.outcome==="correct"&&r.sensitiveTo.includes(code));
   const alternative=eligible.filter(r=>r.outcome==="incorrect"&&r.sensitiveTo.includes(code)&&r.matchedPattern!==code);
   return {code,supportingIds:ids(supporting),contradictingIds:ids(contradicting),alternativeIds:ids(alternative),
    supportingFamilies:new Set(supporting.map(r=>r.reasoningFamily)).size};
  });
  return {skill,academic,
   accessibility:{contrasts,status:contrasts.some(c=>c.status==="different-observed-outcome")?"contrast-observed":"no-contrast-established",
    causeEstablished:false as const},
   reliability:{observations:rows.length,reviewedIndependent:eligible.length,
    independentUnreviewed:rows.filter(r=>r.independent&&!r.reviewed).length,
    repeatedIds:ids(rows.filter(r=>r.repeat)),assistedOrUnknownIds:ids(rows.filter(r=>r.assistance!=="none")),
    laterAttemptIds:ids(rows.filter(r=>r.attempt!==1)),notSureIds:ids(rows.filter(r=>r.outcome==="not-sure")),
    invalidIds:ids(rows.filter(r=>r.outcome==="invalid")),unansweredIds:ids(rows.filter(r=>r.outcome==="unanswered")),
    observedCorrectIds:ids(rows.filter(r=>r.outcome==="correct")),observedIncorrectIds:ids(rows.filter(r=>r.outcome==="incorrect")),
    guessOrSlipEstablished:false as const},
   patterns,unreviewedIds:ids(rows.filter(r=>!r.reviewed))};
 });
 return {version:EVIDENCE_VERSION,scope:{...scope,eligibleSkills:[...scope.eligibleSkills]},ledger,findings,
  teachingDecision:null,misconceptionConfirmed:false as const,masteryConfirmed:false as const,
  transferConfirmed:false as const,retentionConfirmed:false as const,releaseAllowed:false as const};
}
