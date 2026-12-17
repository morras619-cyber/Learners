import {mkdirSync,writeFileSync} from "node:fs";
import {interventionBank,CYCLE_VERSION} from "./ei3-teaching-cycle";
const bank=interventionBank(),items=bank.flatMap(b=>b.items);
const summary={version:CYCLE_VERSION,interventionTracks:3,bilingualLessons:bank.length,items:items.length,baselineItems:items.filter(i=>i.phase==="baseline").length,guidedItems:items.filter(i=>i.phase==="guided").length,immediateItems:items.filter(i=>i.phase==="immediate").length,day7Items:items.filter(i=>i.phase==="day7").length,day21Items:items.filter(i=>i.phase==="day21").length,independentEducatorApprovals:0,learningMeasured:false,releaseAllowed:false};
mkdirSync("artifacts/ei3-teaching-cycle",{recursive:true});
writeFileSync("artifacts/ei3-teaching-cycle/review-bank.json",JSON.stringify({summary,bank},null,2)+"\n");
console.log("TEACHING_CYCLE "+JSON.stringify(summary));
