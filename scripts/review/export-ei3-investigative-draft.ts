import {mkdirSync,writeFileSync} from "node:fs";
import {draftBank,draftMetadata,draftCases} from "./ei3-investigative-draft";
const rows=draftBank();
const pairs=draftCases.flatMap(c=>["en","af"].flatMap(language=>[
 {left:"symbolic",right:"context",axis:"wording",caveat:"Story context changes modelling demand; compare before approval."},
 {left:"symbolic",right:"visual",axis:"representation",caveat:"Added bars may scaffold the answer; verify rendering and comparability."},
 {left:"symbolic",right:"constructed",axis:"format",caveat:"Production vs recognition changes demand; check notation and response effort."}
].map(p=>({caseId:c.id,language,axis:p.axis,left:rows.find(q=>q.caseId===c.id&&q.language===language&&q.variant===p.left)!.fingerprint,right:rows.find(q=>q.caseId===c.id&&q.language===language&&q.variant===p.right)!.fingerprint,caveat:p.caveat,status:"unapproved-proposal"}))));
const summary={...draftMetadata,caseCount:draftCases.length,items:rows.length,languageCounts:{en:rows.filter(r=>r.language==="en").length,af:rows.filter(r=>r.language==="af").length},visualItems:rows.filter(r=>r.variant==="visual").length,reasonItems:rows.filter(r=>r.variant==="reason").length,proposedPairs:pairs.length,skills:[...new Set(rows.map(r=>r.skill))],reasoningFamilies:[...new Set(rows.map(r=>r.reasoningFamily))],independentEducatorReview:false};
mkdirSync("artifacts/ei3-investigative-draft",{recursive:true});
writeFileSync("artifacts/ei3-investigative-draft/items.json",JSON.stringify(rows,null,2)+"\n");
writeFileSync("artifacts/ei3-investigative-draft/pairs.json",JSON.stringify(pairs,null,2)+"\n");
writeFileSync("artifacts/ei3-investigative-draft/summary.json",JSON.stringify(summary,null,2)+"\n");
const csvCell=(x:unknown)=>'"'+String(x??"").replaceAll('"','""')+'"';
const header=["id","fingerprint","skill","language","family","variant","prompt","choices","visual","expected answer","review status","reviewer","review evidence","approved dimension(s)","reasoning alternatives","accessibility notes","decision"];
writeFileSync("artifacts/ei3-investigative-draft/educator-review.csv",[header,...rows.map(q=>[q.id,q.fingerprint,q.skill,q.language,q.reasoningFamily,q.variant,q.prompt,q.choices.map(c=>c.key+": "+c.label).join(" | "),JSON.stringify(q.visual),q.answerValue,q.reviewStatus,"","","","","",""])].map(r=>r.map(csvCell).join(",")).join("\r\n")+"\r\n");
console.log("INVESTIGATIVE_DRAFT "+JSON.stringify(summary));
