// PS2C.5: offline routing and educational quality policy. No learner release permission.
function classify(q){
 if(q.evidence!=="DEMO_ONLY"||q.releaseAllowed!==false)throw Error("Offline candidate required");
 const grade=Number(q.objectiveCode.match(/^G([1-7])-/)?.[1]);
 if(!grade)throw Error("Missing grade");
 const o=q.operands,k=q.kind;
 const kinds={count:"ingredient-prep",share:"ingredient-prep",unit:"visual-fraction",nonunit:"visual-fraction",compare:"order-planning",likeAdd:"topping-plan",relatedAdd:"topping-plan",unrelatedAdd:"topping-plan",fractionSubtract:"order-planning",mixed:"order-planning",portion:"ingredient-prep",equivalent:"visual-fraction",multiplyFraction:"ingredient-prep",price:"checkout-practice",change:"checkout-practice",slicePrice:"checkout-practice",balance:"stock-budget",percent:o.total===undefined?"order-planning":"checkout-practice",discount:"checkout-practice",conversion:"order-planning",decimal:q.answer.kind==="grams"?"ingredient-prep":"stock-budget"};
 if(!kinds[k])throw Error("Unclassified activity "+k);
 let partition=null;
 if(kinds[k]==="topping-plan"){
   const d=typeof o.a==="object"?o.a.d:o.d,e=typeof o.b==="object"?o.b.d:o.e;
   if(!Number.isSafeInteger(d)||!Number.isSafeInteger(e)||d<2||e<2)throw Error("Invalid topping denominator");
   let a=d,b=e;while(b){const r=a%b;a=b;b=r;}
   partition=d*e/a;
 }
 // No actual game renderer has been verified against any candidate. All are contextual exercises.
 return {grade,stage:kinds[k],requiredPartition:partition,physicalToppingEligible:false,requiresRenderer:q.presentation?.kind!=="text"&&!!q.presentation,releaseAllowed:false};
}
function foundationReview(q){
 const c=classify(q);
 if(c.grade>3)throw Error("Foundation review only");
 const issues=[];
 if(q.objectiveCode==="G2-T2-09-01"&&q.kind==="unit"&&![3,5].includes(q.operands.d))issues.push("FP-01: objective text specifies thirds and fifths; halves/quarters need a distinct verified mapping");
 return {...c,reviewDisposition:issues.length?"blocked-source-scope":"candidate-template-reviewed",issues,rendererGateOpen:true,learnerTestingGateOpen:true,releaseAllowed:false};
}
module.exports={classify,foundationReview};
