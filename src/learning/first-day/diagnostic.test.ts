import { describe, expect, it } from "vitest";
import { createFirstDayDiagnostic, FD_SKILLS, MAX_QUESTIONS, type Scope } from "./diagnostic";
const scope: Scope = {purpose:"isolated-preview",grade:6,language:"en",eligibleSkills:FD_SKILLS,seed:7};
const session = (overrides: Partial<Scope> = {}) => createFirstDayDiagnostic({...scope,...overrides});
describe("FD1 first-day fractions diagnostic",()=>{
  it("rejects non-pilot scope, unknown skills and missing eligibility",()=>{
    expect(()=>session({purpose:"live" as never})).toThrow();
    expect(()=>session({grade:5 as never})).toThrow();
    expect(()=>session({eligibleSkills:[]})).toThrow();
    expect(()=>session({eligibleSkills:["FR6-PERCENT" as never]})).toThrow();
  });
  it("uses actual pack answers, both languages, and never leaks the answer or predictions",()=>{
    for(const language of ["en","af"] as const) {
      const s=session({language}); const seen=new Set<string>();
      for(let i=0;i<MAX_QUESTIONS;i++){
        const q=s.nextForServer(); if(!q)break;
        expect(seen.has(q.fingerprint)).toBe(false); seen.add(q.fingerprint);
        const pub=s.next()!;
        expect(pub.id).toBe(q.id);
        expect(pub).not.toHaveProperty("answer"); expect(pub).not.toHaveProperty("content");
        expect(pub).not.toHaveProperty("fingerprint"); expect(pub).not.toHaveProperty("workedStep");
        expect(pub).not.toHaveProperty("hint"); expect(pub).not.toHaveProperty("wrong");
        expect(s.submit(q.id,q.content.answer).accepted).toBe(true);
      }
      const r=s.report();
      expect(r.assessedSkills).toBe(3);
      expect(r.findings.every(f=>f.status==="early-success")).toBe(true);
      expect(r.next.action).toBe("continue-observing");
      expect(r.masteryConfirmed).toBe(false);
    }
  });
  it("probes equivalence immediately after an uncertain addition answer",()=>{
    const s=session(); const q=s.nextForServer()!;
    expect(q.skill).toBe("FR6-ADDSUB");
    expect(s.submit(q.id,null).accepted).toBe(true);
    expect(s.nextForServer()!.skill).toBe("FR6-EQUIV");
    const control = session(); const first = control.nextForServer()!;
    control.submit(first.id,first.content.answer);
    expect(control.nextForServer()!.skill).toBe("FR6-COMPARE");
    expect(s.report().next.action).toBe("offer-support");
    expect(s.report().findings[0].possibleMixUp).toBeNull();
  });
  it("never tests an unauthorised prerequisite",()=>{
    const s=session({eligibleSkills:["FR6-ADDSUB"]});const q=s.nextForServer()!;
    s.submit(q.id,null);
    expect(s.nextForServer()!.skill).toBe("FR6-ADDSUB");
    expect(s.report().findings).toHaveLength(1);
  });
  it("invalid or duplicate answer cannot create evidence",()=>{
    const s=session(); const q=s.nextForServer()!;
    expect(s.submit("fake",q.content.answer).accepted).toBe(false);
    expect(s.submit(q.id,"not valid").accepted).toBe(false);
    expect(s.report().answered).toBe(0);
    expect(s.submit(q.id,q.content.answer).accepted).toBe(true);
    expect(s.submit(q.id,q.content.answer).accepted).toBe(false);
    expect(s.report().answered).toBe(1);
  });
  it("single slip offers support without a specific misconception or mastery claim",()=>{
    const s=session(); const q=s.nextForServer()!;
    s.submit(q.id,null);
    const r=s.report();
    expect(r.findings[0].status).toBe("check-further");
    expect(r.findings[0].possibleMixUp).toBeNull();
    expect(r.persistentMisconceptionConfirmed).toBe(false);
  });
  it("three uncertainty responses stop probing and distinguish uncertainty from errors",()=>{
    const s=session();
    for(let i=0;i<3;i++){const q=s.nextForServer()!;s.submit(q.id,null);}
    expect(s.next()).toBeNull();
    expect(s.report().findings.reduce((n,f)=>n+f.notSure,0)).toBe(3);
    expect(s.report().findings.reduce((n,f)=>n+f.wrong,0)).toBe(0);
    expect(s.report().next.action).toBe("offer-support");
  });
  it("repeated matched errors in different forms support a provisional finding only",()=>{
    let detected=0;
    for(let seed=1;seed<=20;seed++){
      const s=session({seed,eligibleSkills:["FR6-EQUIV"]});
      for(let i=0;i<MAX_QUESTIONS;i++){
        const q=s.nextForServer();if(!q)break;
        const wrong=Object.entries(q.content.wrong).find(([,v])=>v==="EQUIV_ADDS_SAME_NUMBER");
        s.submit(q.id,wrong?.[0]??q.content.answer);
      }
      const r=s.report();
      if(r.findings[0].possibleMixUp==="EQUIV_ADDS_SAME_NUMBER"){
        detected++;expect(r.findings[0].forms).toBeGreaterThanOrEqual(2);
        expect(r.next.action).toBe("offer-support");
      }
      expect(r.masteryConfirmed).toBe(false); expect(r.persistentMisconceptionConfirmed).toBe(false);
    }
    expect(detected).toBeGreaterThan(0);
  });
  it("keeps a bounded, reproducible assessment and allows early exit",()=>{
    for(let seed=0;seed<30;seed++){
      const a=session({seed}),b=session({seed});
      for(let i=0;i<MAX_QUESTIONS;i++){
        const q=a.nextForServer(),r=b.nextForServer();expect(q).toEqual(r);if(!q||!r)break;
        const raw=Object.keys(q.content.wrong)[0]??q.content.answer;
        expect(a.submit(q.id,raw).accepted).toBe(b.submit(r.id,raw).accepted);
      }
      expect(a.report().answered).toBeLessThanOrEqual(MAX_QUESTIONS);
      expect(a.report()).toEqual(b.report());
    }
    const s=session();const q=s.nextForServer()!;s.stop();
    expect(s.submit(q.id,q.content.answer).accepted).toBe(false);
    expect(s.next()).toBeNull();expect(s.report().answered).toBe(0);
  });
});
