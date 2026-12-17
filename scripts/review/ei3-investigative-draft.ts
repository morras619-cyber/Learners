/** EI3.3.3A offline candidate. No production import or curriculum approval. */
import {createHash} from "node:crypto";
import raw from "../../docs/specs/ei3-investigative-draft/cases.json";
type Language="en"|"af";
type Variant="symbolic"|"context"|"visual"|"constructed"|"reason";
type Case=typeof raw.cases[number];
const variants:Variant[]=["symbolic","context","visual","constructed","reason"];
const langs:Language[]=["en","af"];
const words={
 en:{relation:"Choose the sign that makes the comparison true.",typeRelation:"Type the sign (<, = or >) that makes the comparison true.",calculate:"Work out the answer.",typeCalculate:"Type your answer as a fraction or whole number.",reason:"Which explanation is mathematically correct?",bars:"The two bars have equal total length. Shading shows the amounts.",first:"First amount",second:"Second amount",choose:"Choose the answer.",same:"the same"},
 af:{relation:"Kies die teken wat die vergelyking waar maak.",typeRelation:"Tik die teken (<, = of >) wat die vergelyking waar maak.",calculate:"Bereken die antwoord.",typeCalculate:"Tik jou antwoord as 'n breuk of heelgetal.",reason:"Watter verduideliking is wiskundig korrek?",bars:"Die twee stroke is ewe lank. Die ingekleurde dele wys die hoeveelhede.",first:"Eerste hoeveelheid",second:"Tweede hoeveelheid",choose:"Kies die antwoord.",same:"dieselfde"}
};
const fraction=(s:string)=>{const [n,d]=s.split("/").map(Number);return {n,d};};
const rotate=<T>(xs:T[],n:number)=>[...xs.slice(n%xs.length),...xs.slice(0,n%xs.length)];
const digest=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
function context(c:Case,l:Language){
 if(c.op==="rel")return l==="en"?`Two equal-sized chocolate bars: the first has ${c.a} left and the second has ${c.b} left. Compare the first amount with the second amount.`:`Twee ewe groot sjokoladestafies: van die eerste is ${c.a} oor en van die tweede is ${c.b} oor. Vergelyk die eerste hoeveelheid met die tweede hoeveelheid.`;
 if(c.op==="+")return l==="en"?`A jug contains ${c.a} litre of water. Add ${c.b} litre. How much water is in the jug now, in litres?`:`'n Beker bevat ${c.a} liter water. Voeg ${c.b} liter by. Hoeveel liter water is nou in die beker?`;
 return l==="en"?`A jug contains ${c.a} litre of water. Pour out ${c.b} litre. How much water is left, in litres?`:`'n Beker bevat ${c.a} liter water. Gooi ${c.b} liter uit. Hoeveel liter water is oor?`;
}
function alternatives(c:Case,l:Language){
 if(c.op==="rel")return l==="en"?
 ["Compare only the denominators; the larger denominator always means a larger amount.","Compare only the numerators; the larger numerator always means a larger amount.","The fractions are equal whenever their numerators and denominators are different."]:
 ["Vergelyk net die noemers; die groter noemer beteken altyd 'n groter hoeveelheid.","Vergelyk net die tellers; die groter teller beteken altyd 'n groter hoeveelheid.","Die breuke is gelyk wanneer hulle tellers en noemers verskil."];
 return c.op==="+"?(l==="en"?
 ["Add the numerators and add the denominators.","Add the numerators and keep the first denominator, even when the parts differ in size.","Add the denominators and keep the first numerator."]:
 ["Tel die tellers bymekaar en tel die noemers bymekaar.","Tel die tellers bymekaar en behou die eerste noemer, selfs wanneer die dele verskillende groottes het.","Tel die noemers bymekaar en behou die eerste teller."]):(l==="en"?
 ["Subtract the numerators and subtract the denominators.","Subtract the numerators and keep the first denominator, even when the parts differ in size.","Subtract the denominators and keep the first numerator."]:
 ["Trek die tellers van mekaar af en trek die noemers van mekaar af.","Trek die tellers van mekaar af en behou die eerste noemer, selfs wanneer die dele verskillende groottes het.","Trek die noemers van mekaar af en behou die eerste teller."]);
}
export function draftBank(){
 return raw.cases.flatMap((c,i)=>langs.flatMap(language=>variants.map(variant=>{
  const t=words[language],rel=c.op==="rel";
  const expr=rel?`${c.a} □ ${c.b}`:`${c.a} ${c.op==="-"?"−":"+"} ${c.b} = ?`;
  const reason=variant==="reason",constructed=variant==="constructed";
  const prompt=variant==="context"?context(c,language)+" "+(rel?t.relation:t.choose):
   variant==="visual"?t.bars+" "+(rel?t.relation:t.calculate)+"\n"+expr:
   reason?t.reason+"\n"+expr:constructed?(rel?t.typeRelation:t.typeCalculate)+"\n"+expr:(rel?t.relation:t.calculate+" "+t.choose)+"\n"+expr;
  const correct=reason?c.reason[language]:c.answer;
  const labels=reason?[correct,...alternatives(c,language)]:rel?["<","=",">"]:[c.answer,...c.distractors];
  // Keep order of the answer choices identical within a case across symbolic/context/visual.
  // Rotate correct positions across cases. No stochastic selection.
  const ordered=reason?rotate(labels,(i+1)%4):rel?rotate(labels,i%3):rotate(labels,i%4);
  const choices=constructed?[]:ordered.map((label,j)=>({key:"option-"+(j+1),label}));
  const answer=constructed?correct:choices.find(o=>o.label===correct)!.key;
  const visual=variant==="visual"?{kind:"equal-length-fraction-bars",bars:[{label:t.first,...fraction(c.a)},{label:t.second,...fraction(c.b)}]}:null;
  const item={id:`${c.id}-${variant}-${language}`,caseId:c.id,skill:c.skill,reasoningFamily:c.family,form:"investigative-"+variant,
    variant,language,format:constructed?"constructed":"choice",representation:variant==="visual"?"mixed":variant==="context"?"verbal":"symbolic",
    prompt,choices,visual,answer,answerValue:correct,reviewStatus:"unapproved-draft",sensitiveTo:[] as string[],matchedPatterns:{}};
  return {...item,fingerprint:digest(item)};
 })));
}
/** Safe projection for an offline demonstration only. No answers, reasons marked correct, pattern
 * mappings, evidence metadata or review provenance. No live route consumes these items. */
export function publicDraftItem(q:ReturnType<typeof draftBank>[number]){
 return {id:q.id,prompt:q.prompt,choices:q.choices.map(c=>({...c})),visual:q.visual?{...q.visual,bars:q.visual.bars.map(b=>({...b}))}:null,format:q.format,language:q.language};
}
export const draftCases=raw.cases;
export const draftMetadata={version:raw.version,releaseAllowed:false,approvedItems:0,approvedPairs:0};
