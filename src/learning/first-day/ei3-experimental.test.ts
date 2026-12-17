import {describe,it,expect} from "vitest";
import {createExperimentalDiagnostic, FD_SKILLS} from "./ei3-experimental";
import {RETIRED_FORMS} from "@/diagnosis/retired-forms";
describe("EI3 candidate safety",()=>{
  it("uses bounded distinct questions and no live conclusions in both languages",()=>{
    for(const language of ["en","af"] as const)for(const budget of [8,12] as const)for(let seed=0;seed<8;seed++){
      const s=createExperimentalDiagnostic({purpose:"isolated-preview",grade:6,language,eligibleSkills:FD_SKILLS,seed,budget});
      const seen=new Set<string>();
      for(let n=0;n<budget;n++){
        const q=s.nextForServer();if(!q)break;
        expect(q.form in RETIRED_FORMS).toBe(false);
        expect(seen.has(q.fingerprint)).toBe(false);seen.add(q.fingerprint);
        expect(s.next()).not.toHaveProperty("answer");
        expect(s.submit(q.id,Object.keys(q.content.wrong)[0]??q.content.answer).accepted).toBe(true);
      }
      const r=s.report();
      expect(r.answered).toBeLessThanOrEqual(budget);
      expect(r.masteryConfirmed).toBe(false);expect(r.persistentMisconceptionConfirmed).toBe(false);expect(r.releaseAllowed).toBe(false);
    }
  });
  it("offers help on first uncertainty, without naming a misconception or claiming a cause",()=>{
    const s=createExperimentalDiagnostic({purpose:"isolated-preview",grade:6,language:"en",eligibleSkills:FD_SKILLS,seed:17,budget:12});
    const q=s.nextForServer()!;s.submit(q.id,null);
    expect(s.report().next.action).toBe("offer-support");
    expect(s.report().findings[0].possibleMixUp).toBeNull();
    expect(s.report().findings[0].assistance).toBe("reassure-or-check");
    expect(s.report().investigationComplete).toBe(false);
  });
  it("does not investigate skills outside the selected preview scope",()=>{
    const s=createExperimentalDiagnostic({purpose:"isolated-preview",grade:6,language:"en",eligibleSkills:["FR6-ADDSUB"],seed:17,budget:8});
    for(let n=0;n<8;n++){const q=s.nextForServer();if(!q)break;expect(q.skill).toBe("FR6-ADDSUB");s.submit(q.id,q.content.answer);}
    expect(s.report().findings).toHaveLength(1);
  });
});
