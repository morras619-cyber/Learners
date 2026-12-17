/** Isolated deterministic HTML renderer for visual draft review; no live app use. */
import {draftBank,publicDraftItem} from "./ei3-investigative-draft";
const bank=draftBank();
const esc=(x:string)=>x.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
const width=360,height=48;
export function renderVisualReview(itemId:string,fingerprint:string){
 const q=bank.find(x=>x.id===itemId);
 if(!q||q.fingerprint!==fingerprint||!q.visual)throw Error("Unknown, drifted or nonvisual item");
 const p=publicDraftItem(q),af=q.language==="af";
 const title=af?"Visuele breuke — konsepweergawe":"Visual fractions — draft review";
 const bars=p.visual!.bars.map((b,i)=>{
  if(!Number.isInteger(b.n)||!Number.isInteger(b.d)||b.n<1||b.n>=b.d||b.d>12||width%b.d!==0)throw Error("Invalid bar geometry");
  const step=width/b.d,pattern="shade-"+i;
  const description=af?b.label+": "+b.n+" van "+b.d+" gelyke dele is ingekleur.":b.label+": "+b.n+" of "+b.d+" equal parts are shaded.";
  // Both wholes have exactly the same extent. No gaps, rounding or varying bar lengths.
  const parts=Array.from({length:b.d},(_,j)=>'<rect data-part="'+j+'" data-shaded="'+(j<b.n)+'" x="'+j*step+'" y="0" width="'+step+'" height="'+height+'" fill="'+(j<b.n?"url(#"+pattern+")":"#fff")+'"/>').join("");
  const lines=Array.from({length:b.d-1},(_,j)=>'<line x1="'+(j+1)*step+'" x2="'+(j+1)*step+'" y1="0" y2="'+height+'" stroke="#182925" stroke-width="1.5"/>').join("");
  return '<figure><figcaption>'+esc(b.label)+' — '+b.n+'/'+b.d+'</figcaption><svg data-bar="'+i+'" role="img" aria-label="'+esc(description)+'" viewBox="0 0 360 48" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="'+pattern+'" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#105B56"/><path d="M-2 2 L2 -2 M0 8 L8 0 M6 10 L10 6" stroke="#D4ECE7" stroke-width="1.2"/></pattern></defs>'+parts+lines+'<rect x="1" y="1" width="358" height="46" rx="0" fill="none" stroke="#182925" stroke-width="2"/></svg></figure>';
 }).join("");
 return '<!doctype html><html lang="'+q.language+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><style>*{box-sizing:border-box}body{margin:0;background:#FFF7E6;color:#182925;font:18px/1.5 system-ui,sans-serif}main{max-width:640px;margin:auto;padding:16px}h1{font-size:1.3rem;line-height:1.25}p{white-space:pre-line;overflow-wrap:anywhere}figure{margin:18px 0}figcaption{font-weight:600;margin-bottom:6px}svg{display:block;width:100%;height:auto;max-width:100%}fieldset{border:1px solid #63756e;border-radius:8px;padding:8px;min-width:0}legend{padding:0 6px}label{display:flex;align-items:center;gap:12px;min-height:48px;padding:8px;margin:4px 0;border:1px solid #63756e;border-radius:6px;overflow-wrap:anywhere;background:white}input{width:20px;height:20px;flex-shrink:0}input:focus-visible{outline:3px solid #105B56;outline-offset:3px}footer{font-size:.85rem;margin-top:16px}</style></head><body><main><h1>'+esc(title)+'</h1><p>'+esc(p.prompt)+'</p>'+bars+'<fieldset><legend>'+ (af?"Kies jou antwoord":"Choose your answer")+'</legend>'+p.choices.map(o=>'<label><input type="radio" name="answer" value="'+esc(o.key)+'">'+esc(o.label)+'</label>').join("")+'</fieldset><footer>'+ (af?"Slegs vir hersiening. Nog nie goedgekeur nie.":"Review only. Not yet approved.")+'</footer></main></body></html>';
}
