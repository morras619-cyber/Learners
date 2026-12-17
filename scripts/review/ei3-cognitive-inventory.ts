import {mkdirSync,writeFileSync} from "node:fs";
import diagnostics from "../../data/diagnostics/grade6_fractions.json";
import {SKILLS} from "@/learning/first-day/ei3-cognitive-evidence";
import {RETIRED_FORMS} from "@/diagnosis/retired-forms";
import {isGeneratorKey} from "@/diagnosis/generators";
const rows=diagnostics.items.filter(i=>SKILLS.some(s=>s===i.skill)).map(i=>({
 skill:i.skill,form:i.generator,declaredBankCategory:i.category,
 generatorAvailable:isGeneratorKey(i.generator),retired:i.generator in RETIRED_FORMS,
 reviewStatus:"unreviewed",reviewedDimensions:[],reviewedMatchedPairs:[],
 languagesRequiringReview:["en","af"],
 reviewQuestions:["What reasoning is required?","Can a memorised rule or elimination solve it?","What reading and notation demands occur?","Which actual wrong answers distinguish competing patterns?","Can a controlled counterpart be reviewed?"]
}));
const keys=rows.map(r=>JSON.stringify([r.skill,r.form]));
if(new Set(keys).size!==keys.length)throw Error("Duplicate scoped form");
const summary={forms:rows.length,skills:SKILLS,languageFormReviewUnits:rows.length*2,reviewed:0,releaseAllowed:false,rows};
mkdirSync("artifacts/ei3-cognitive-evidence",{recursive:true});
writeFileSync("artifacts/ei3-cognitive-evidence/review-inventory.json",JSON.stringify(summary,null,2)+"\n");
console.log("COGNITIVE_INVENTORY "+JSON.stringify(summary));
