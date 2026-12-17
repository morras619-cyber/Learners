import {mkdirSync,writeFileSync} from "node:fs";
import {deskReview,pairInventory,readStoredOfflineRegistry} from "./ei3-evidence-registry";
import {draftBank} from "./ei3-investigative-draft";
const items=draftBank(),rows=deskReview(),pairs=pairInventory(),registry=readStoredOfflineRegistry();
const summary={items:rows.length,english:rows.filter(r=>r.language==="en").length,afrikaans:rows.filter(r=>r.language==="af").length,
 blockedItems:rows.filter(r=>r.technicalBlock).length,proposedPairs:pairs.length,blockedPairs:pairs.filter(r=>r.technicalBlock).length,
 trustedReviewers:registry.trustedReviewers,approvedItems:registry.approvedItems,approvedPairs:registry.approvedPairs,releaseAllowed:registry.releaseAllowed,teachingAllowed:registry.teachingAllowed};
const out="artifacts/ei3-evidence-registry";
mkdirSync(out,{recursive:true});
writeFileSync(out+"/review-packet.json",JSON.stringify({summary,items:rows.map(r=>({...r,item:items.find(q=>q.id===r.id)})),pairs},null,2)+"\n");
const cell=(x:unknown)=>'"'+String(x??"").replaceAll('"','""')+'"';
const header=["id","fingerprint","language","skill","prompt","choices","visual","answer","objective","alternative strategies","limitations","case note","language note","proposed dimensions","technical blocker","educator status","educator decision","actual approved dimensions","review reference","scope evidence reference","educator notes"];
writeFileSync(out+"/educator-review.csv",[header,...rows.map(r=>{
 const q=items.find(x=>x.id===r.id)!;
 return [r.id,r.fingerprint,r.language,r.skill,q.prompt,q.choices.map(c=>c.key+": "+c.label).join(" | "),JSON.stringify(q.visual),q.answerValue,r.objective,r.alternativeStrategies,r.limitations,r.caseNote,r.languageNote,r.proposedDimensions.join(", "),r.technicalBlock,r.educatorStatus,"","","","",""];
})].map(r=>r.map(cell).join(",")).join("\r\n")+"\r\n");
writeFileSync(out+"/summary.json",JSON.stringify(summary,null,2)+"\n");
console.log("EVIDENCE_REGISTRY "+JSON.stringify(summary));
