import { describe, expect, it } from "vitest";
import { createFirstDayTeaching } from "./teaching";
import { buildFirstDayParentReport } from "./parent-report";
import { FD_SKILLS, type Scope } from "./diagnostic";

const scope: Scope = { purpose: "isolated-preview", grade: 6, language: "en", eligibleSkills: FD_SKILLS, seed: 17 };
const make = (extra: Partial<Scope> = {}) => createFirstDayTeaching({ ...scope, ...extra });
type Session = ReturnType<typeof make>;
function teach(s: Session, mode: "success" | "uncertain" | "switch" | "fail") {
  const q = s.nextForServer()!;
  s.submit(q.id, null);
  s.beginSupport();
  for (let i=0;i<40;i++) {
    const step = s.next();
    if (step.type === "complete") return;
    if (step.type === "lesson") { s.advanceLesson(step.index); continue; }
    if (step.type !== "question") throw new Error("Unexpected phase");
    const item = s.nextForServer()!;
    const r = s.report();
    const round = r.completedLessons.at(-1);
    const count = r.rounds.find(x=>x.method===round)?.independent.answered ?? 0;
    const wrong = step.phase === "check" && (
      mode === "uncertain" || (mode === "switch" && round === "A" && count===0)
      || (mode === "fail" && count===0)
    );
    expect(s.submit(item.id,wrong ? null : item.content.answer).accepted).toBe(true);
  }
  throw new Error("Session did not finish");
}
describe("FD3 parent report and learning plan", () => {
  it("reports immediate support and early success accurately, in both parent languages", () => {
    const s = make(); teach(s,"success");
    const report=s.report();
    const en=buildFirstDayParentReport(report,"en");
    const af=buildFirstDayParentReport(report,"af");
    expect(en.diagnosticAnswered).toBe(1);
    expect(en.findings[0].counts).toEqual({answered:1,right:0,wrong:0,notSure:1});
    expect(en.teaching.completedLessons).toEqual(["A"]);
    expect(en.teaching.explanations).toHaveLength(1);
    expect(en.teaching.explanations[0].title).toBe(report.completedApproaches[0].title.en);
    expect(af.teaching.explanations[0].title).toBe(report.completedApproaches[0].title.af);
    expect(en.teaching.totalGuided).toBe(2);
    expect(en.teaching.totalIndependent).toBe(2);
    expect(en.teaching.rounds[0].independent.right).toBe(2);
    expect(en.outcome).toBe("early-independent-success");
    expect(en.summary).toContain("not confirmed mastery");
    expect(en.plan[0].action).toBe("independent-follow-up");
    expect(en.plan[0].skill).toBe("FR6-ADDSUB");
    expect(en.plan[0].evidenceIds).toContain("fd1-1");
    expect(en.plan[0].evidenceIds).toContain("fd2-4");
    expect(af.title).toBe("Eerste leersessie");
    expect(af.summary).toContain("nie bevestigde bemeestering nie");
    expect(af.plan.map(x=>[x.action,x.skill,x.evidenceIds])).toEqual(en.plan.map(x=>[x.action,x.skill,x.evidenceIds]));
    expect(en.masteryConfirmed).toBe(false);
    expect(en.retentionConfirmed).toBe(false);
    expect(en.releaseAllowed).toBe(false);
    expect(en.delivered).toBe(false);
    expect(en.scheduled).toBe(false);
  });
  it("preserves separate results after switching to B and does not claim B caused improvement", () => {
    const s=make({eligibleSkills:["FR6-EQUIV"]});teach(s,"switch");
    const r=buildFirstDayParentReport(s.report());
    expect(r.teaching.completedLessons).toEqual(["A","B"]);
    expect(r.teaching.rounds[0].independent.right).toBe(1);
    expect(r.teaching.rounds[1].independent.right).toBe(2);
    expect(r.teaching.totalIndependent).toBe(4);
    expect(r.summary).not.toMatch(/caused|mastered|cured/i);
    expect(r.persistentMisconceptionConfirmed).toBe(false);
  });
  it("recommends further help after repeated difficulty, not mastery", () => {
    for (const mode of ["uncertain","fail"] as const) {
      const s=make({eligibleSkills:["FR6-EQUIV"]});teach(s,mode);
      const r=buildFirstDayParentReport(s.report());
      expect(r.outcome).toBe("needs-more-support");
      expect(r.plan[0].action).toBe("targeted-support");
      expect(r.plan[0].skill).toBe("FR6-EQUIV");
      expect(r.findings).toHaveLength(1);
      expect(r.masteryConfirmed).toBe(false);
    }
  });
  it("renders a named pattern only when FD1 reports repeated supporting evidence", () => {
    let found = 0;
    for(let seed=1;seed<=20;seed++){
      const s=make({seed,eligibleSkills:["FR6-EQUIV"]});
      for(let i=0;i<8;i++){
        const q=s.nextForServer();if(!q)break;
        const wrong=Object.entries(q.content.wrong).find(([,v])=>v==="EQUIV_ADDS_SAME_NUMBER");
        s.submit(q.id,wrong?.[0]??q.content.answer);
      }
      s.stop();
      const raw=s.report();
      const report=buildFirstDayParentReport(raw);
      if(raw.diagnostic.findings[0].possibleMixUp==="EQUIV_ADDS_SAME_NUMBER"){
        found++;
        expect(report.findings[0].possiblePattern).toContain("adding the same number");
        expect(report.findings[0].evidenceIds.length).toBeGreaterThanOrEqual(2);
      }
      expect(report.persistentMisconceptionConfirmed).toBe(false);
    }
    expect(found).toBeGreaterThan(0);
  });
  it("does not invent a weakness when all responses were correct", () => {
    const s=make();
    for(let i=0;i<8;i++){const q=s.nextForServer();if(!q)break;s.submit(q.id,q.content.answer);}
    s.beginSupport();
    const r=buildFirstDayParentReport(s.report());
    expect(r.outcome).toBe("no-support-indicated");
    expect(r.teaching.completedLessons).toEqual([]);
    expect(r.findings.every(f=>f.possiblePattern===null)).toBe(true);
    expect(r.plan.every(p=>p.action!=="targeted-support")).toBe(true);
    expect(r.summary).toContain("questions answered");
  });
  it("keeps unassessed skills distinct and does not claim a completed lesson on early stop", () => {
    const s=make(); const q=s.nextForServer()!;
    s.submit(q.id,null);s.beginSupport();
    const l=s.next();if(l.type==="lesson")s.advanceLesson(l.index);
    s.stop();
    const r=buildFirstDayParentReport(s.report());
    expect(r.outcome).toBe("incomplete");
    expect(r.findings.filter(f=>f.status==="not-assessed")).toHaveLength(2);
    expect(r.teaching.completedLessons).toEqual([]);
    expect(r.plan[0].action).toBe("resume-session");
    expect(r.plan.length).toBeLessThanOrEqual(3);
  });
  it("does not return reports during a live check and permits a zero-answer stopped report", () => {
    const s=make();expect(()=>buildFirstDayParentReport(s.report())).toThrow(/Finish or stop/);
    s.stop();const r=buildFirstDayParentReport(s.report());
    expect(r.diagnosticAnswered).toBe(0);
    expect(r.findings.every(f=>f.status==="not-assessed")).toBe(true);
    expect(r.outcome).toBe("incomplete");
    expect(r.plan[0].action).toBe("resume-session");
  });
  it("attributes pool exhaustion to content rather than the learner", () => {
    const s=make();s.stop();
    // Synthetic fixture for a rare, explicitly represented FD2 outcome.
    const source={...s.report(),outcome:"question-pool-unavailable" as const};
    const r=buildFirstDayParentReport(source);
    expect(r.summary).toContain("not a finding about the learner");
    expect(r.plan.map(p=>p.action)).toEqual(["review-content"]);
  });
  it("does not mutate source evidence, leak raw answers or schedule/deliver reports", () => {
    const s=make();teach(s,"success");
    const source=s.report(); const snapshot=structuredClone(source);
    const r=buildFirstDayParentReport(source);
    r.findings[0].evidenceIds.push("new-id");
    r.teaching.rounds[0].guided.evidenceIds.push("new-id");
    expect(source).toEqual(snapshot);
    const json=JSON.stringify(r);
    expect(json).not.toMatch(/"correctAnswer"|"raw"|"fingerprint"|"workedStep"|"hint"/);
    expect(r.scheduled).toBe(false);expect(r.delivered).toBe(false);
  });
});
