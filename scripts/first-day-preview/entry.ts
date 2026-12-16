/** Offline synthetic preview. No account, persistence, network or child-facing release. */
import { createFirstDayTeachingCore } from "@/learning/first-day/teaching-core";
import { buildFirstDayParentReport } from "@/learning/first-day/parent-report";
import { FD_SKILLS, type Scope } from "@/learning/first-day/diagnostic";
import { drawPicture } from "@/learning/idea-pictures";
import type { IdeaContent } from "@/learning/idea-content";
declare const FD_VALIDATED_CONTENT: IdeaContent;
type Lang = "en" | "af";
const root = document.getElementById("root")!;
let language: Lang = "af";
let parentLanguage: Lang = "af";
let seed = 17;
let session: ReturnType<typeof createFirstDayTeachingCore> | null = null;
const t = (en:string,af:string) => language === "af" ? af : en;
function element(tag:string, text?:string, cls?:string) {
  const e=document.createElement(tag);
  if(text!==undefined)e.textContent=text;
  if(cls)e.className=cls;
  return e;
}
function button(label:string, onClick:()=>void, cls="primary") {
  const e=element("button",label,cls) as HTMLButtonElement;
  e.type="button";e.addEventListener("click",onClick);return e;
}
function section(title:string, body?:string) {
  const e=element("section",undefined,"panel");e.append(element("h2",title));
  if(body)e.append(element("p",body));root.append(e);return e;
}
function heading(label:string,title:string,body?:string) {
  root.replaceChildren();
  const mark=element("div",t("WRAGGIES · GRADE 6","WRAGGIES · GRAAD 6"),"eyebrow");
  root.append(mark,element("div",label,"phase"),element("h1",title));
  if(body)root.append(element("p",body,"intro"));
  window.scrollTo(0,0);
}
function startScreen() {
  session=null;
  heading(t("First-day preview","Eerstedag-voorskou"),t("Hello, Thabo!","Hallo, Thabo!"),
    t("Let's discover what you know about fractions, and learn together.","Kom ons ontdek wat jy van breuke weet, en leer saam."));
  const buddy=element("img",undefined,"buddy") as HTMLImageElement;
  buddy.src=(document.getElementById("buddy-data") as HTMLImageElement).src;
  buddy.alt=t("Wraggies lion learning companion","Wraggies-leeumaatjie");root.append(buddy);
  const p=section(t("Choose your language","Kies jou taal"));
  p.append(button("Afrikaans",()=>{language="af";parentLanguage="af";startScreen()},language==="af"?"primary":"secondary"),
    button("English",()=>{language="en";parentLanguage="en";startScreen()},language==="en"?"primary":"secondary"));
  const path=section(t("Today's adventure","Vandag se avontuur"));
  [t("1. Explore fractions","1. Verken breuke"),t("2. Learn with your buddy","2. Leer saam met jou maatjie"),
    t("3. Try new questions on your own","3. Probeer nuwe vrae self"),
    t("4. View the sample parent report","4. Sien die voorbeeld-ouerverslag")].forEach(x=>path.append(element("p",x)));
  root.append(button(t("Begin my adventure","Begin my avontuur"),()=>{
    const scope:Scope={purpose:"isolated-preview",grade:6,language,eligibleSkills:FD_SKILLS,seed};
    session=createFirstDayTeachingCore(scope,FD_VALIDATED_CONTENT);render();
  }));
  root.append(element("p",t("Synthetic learner only. No login, account, saved progress or mastery.","Slegs 'n voorbeeldleerder. Geen aanmelding, rekening, gestoorde vordering of bemeestering nie."),"note"));
}
function renderReport() {
  const r=buildFirstDayParentReport(session!.report(),parentLanguage);
  const p=(en:string,af:string)=>parentLanguage==="af"?af:en;
  heading(p("Parent preview","Ouervoorskou"),r.title,r.scopeNote);
  const controls=element("div",undefined,"langs");
  controls.append(button("Afrikaans",()=>{parentLanguage="af";renderReport()},parentLanguage==="af"?"primary":"secondary"),
    button("English",()=>{parentLanguage="en";renderReport()},parentLanguage==="en"?"primary":"secondary"));root.append(controls);
  section(p("Session summary","Sessie-opsomming"),r.summary);
  const f=section(p("What we observed","Wat ons waargeneem het"));
  for(const row of r.findings){
    const item=element("div",undefined,"finding");item.append(element("h3",row.title),element("p",row.observation));
    if(row.possiblePattern)item.append(element("p",row.possiblePattern,"possible"));
    item.append(element("small",p("Correct","Korrek")+": "+row.counts.right+"/"+row.counts.answered+" · "+p("Incorrect","Verkeerd")+": "+row.counts.wrong+" · "+p("Not sure","Onseker")+": "+row.counts.notSure));
    f.append(item);
  }
  const helped=section(p("How Wraggies helped","Hoe Wraggies gehelp het"));
  if(!r.teaching.completedLessons.length)helped.append(element("p",p("No complete lesson recorded.","Geen voltooide les aangeteken nie.")));
  for(const e of r.teaching.explanations)helped.append(element("p",e.title,"approach"));
  for(const round of r.teaching.rounds){
    if(!round.lessonCompleted&&!round.guided.answered&&!round.independent.answered)continue;
    const row=element("div",undefined,"finding");row.append(element("h3",p("Round ","Rondte ")+round.method));
    row.append(element("p",p("Guided practice","Begeleide oefening")+": "+round.guided.right+"/"+round.guided.answered));
    row.append(element("p",p("Independent questions","Onafhanklike vrae")+": "+round.independent.right+"/"+round.independent.answered));
    helped.append(row);
  }
  const plan=section(p("Recommended next activities","Aanbevole volgende aktiwiteite"));
  for(const x of r.plan){
    const row=element("div",undefined,"finding");
    const skill=r.findings.find(f=>f.skill===x.skill);
    row.append(element("h3",x.title),...(skill?[element("p",skill.title,"possible")]:[]),element("p",x.reason));
    plan.append(row);
  }
  root.append(element("p",r.caution,"note"),element("p",p("Preview report only. Nothing has been sent, saved or scheduled.","Slegs 'n voorskouverslag. Niks is gestuur, gestoor of geskeduleer nie."),"note"),
    button(p("Try another session","Probeer nog 'n sessie"),()=>{seed++;startScreen()}));
}
function render() {
  if(!session)return startScreen();
  const step=session.next();
  if(step.type==="ready-for-support"){session.beginSupport();return render()}
  if(step.type==="complete"){
    heading(t("Session finished","Sessie afgehandel"),t("Well done for trying!","Mooi so dat jy probeer het!"),
      t("Every answer helps us choose how to support you.","Elke antwoord help ons kies hoe om jou te ondersteun."));
    root.append(button(t("View sample parent report","Sien voorbeeld-ouerverslag"),renderReport),
      button(t("Start again","Begin weer"),()=>{seed++;startScreen()},"secondary"));return;
  }
  if(step.type==="lesson"){
    heading(t("Learn with your buddy","Leer saam met jou maatjie"),step.title,
      t("Explanation","Verduideliking")+" "+step.method+" · "+(step.index+1)+"/"+step.total);
    const p=section(step.text);const image=element("div",undefined,"picture");
    // Existing vetted SVG renderer, fed exclusively from the validated repository content.
    image.innerHTML=drawPicture(step.picture,language);p.append(image);
    root.append(button(t("Continue","Gaan voort"),()=>{if(session!.advanceLesson(step.index))render()}));
  }else{
    const q=step.question;
    const titles={diagnostic:t("Let's explore","Kom ons verken"),guided:t("Practise together","Oefen saam"),
      check:t("Try it on your own","Probeer dit self")};
    const phase=step.phase==="guided"||step.phase==="check"?step.phase:"diagnostic";
    heading(t("Fractions","Breuke"),titles[phase],phase==="check"?t("Try without help. We'll look at your results afterwards.","Probeer sonder hulp. Ons kyk agterna na jou resultate."):undefined);
    const count=session.report().diagnostic.answered;
    if(phase==="diagnostic")root.append(element("p",t("Questions answered: ","Vrae beantwoord: ")+count+" / 8","note"));
    const p=section(q.prompt);
    if(q.visual){
      if(q.visual.kind==="fractionStrips"){
        const pic=element("div",undefined,"picture");pic.innerHTML=drawPicture({kind:"strips",rows:q.visual.strips},language);p.append(pic);
      }else{
        p.append(element("p",t("This question's picture is not supported in the preview.","Hierdie vraag se prent word nie in die voorskou ondersteun nie.")));
        root.append(button(t("Finish session","Voltooi sessie"),()=>{session!.stop();render()}));return;
      }
    }
    let locked=false;
    const error=element("p","","error");error.setAttribute("role","status");
    const submit=(raw:string|null)=>{
      if(locked)return;
      const result=session!.submit(q.id,raw);
      if(!result.accepted){error.textContent=t("Check your answer format and try again.","Kontroleer jou antwoordformaat en probeer weer.");return}
      locked=true;
      if("feedback" in result&&result.feedback){
        root.querySelectorAll("button,input").forEach(e=>(e as HTMLButtonElement).disabled=true);
        const fb=section(result.feedback.correct?t("Well done!","Mooi so!"):t("Let's work it out","Kom ons werk dit uit"),result.feedback.workedStep);
        fb.append(button(t("Continue","Gaan voort"),render));window.scrollTo(0,document.body.scrollHeight);
      }else render();
    };
    if("choices" in q&&q.choices){
      for(const choice of q.choices)p.append(button(choice.label,()=>submit(choice.key),"choice"));
    }else{
      const input=element("input") as HTMLInputElement;input.type="text";
      input.inputMode=q.type==="numeric"?"numeric":"text";
      input.placeholder=q.type==="fraction"?"e.g. 2/3":t("Your answer","Jou antwoord");
      input.setAttribute("aria-label",t("Your answer","Jou antwoord"));
      input.autocomplete="off";p.append(input,button(t("Submit answer","Dien antwoord in"),()=>submit(input.value)));
      input.addEventListener("keydown",e=>{if(e.key==="Enter")submit(input.value)});
    }
    p.append(error,button(t("I'm not sure yet","Ek is nog nie seker nie"),()=>submit(null),"secondary"));
    if("hint" in step&&step.hint){
      const hint=element("p",step.hint,"hint");hint.hidden=true;
      p.append(button(t("Show a hint","Wys 'n wenk"),()=>{hint.hidden=!hint.hidden},"secondary"),hint);
    }
    if(phase==="diagnostic"&&session.report().diagnostic.next.action==="offer-support"){
      root.append(button(t("Let's learn together now","Kom ons leer nou saam"),()=>{session!.beginSupport();render()}));
    }
  }
  root.append(button(t("End session and see report","Beëindig sessie en sien verslag"),()=>{session!.stop();render()},"secondary"));
}
try{startScreen()}catch{root.textContent="Preview could not start. / Die voorskou kon nie begin nie."}
