import { describe, expect, it } from "vitest";
import { createFirstDayTeaching } from "./teaching";
import { FD_SKILLS, type Scope } from "./diagnostic";

const scope: Scope = { purpose: "isolated-preview", grade: 6, language: "en", eligibleSkills: FD_SKILLS, seed: 17 };
const make = (overrides: Partial<Scope> = {}) => createFirstDayTeaching({ ...scope, ...overrides });
type Session = ReturnType<typeof make>;
function needHelp(s: Session) {
  const q = s.nextForServer()!;
  expect(s.submit(q.id,null).accepted).toBe(true);
  expect(s.beginSupport()).toBe(true);
}
function readLesson(s: Session) {
  let count = 0;
  for (;;) {
    const screen = s.next();
    if (screen.type !== "lesson") break;
    expect(screen.text.length).toBeGreaterThan(0);
    expect(screen.picture.kind).toBeTruthy();
    expect(s.advanceLesson(screen.index+1)).toBe(false);
    expect(s.advanceLesson(screen.index)).toBe(true);
    count++;
  }
  expect(count).toBeGreaterThanOrEqual(3);
}
function answerRound(s: Session, checksRight: boolean, seen = new Set<string>()) {
  for (let i=0;i<4;i++) {
    const pub = s.next();
    expect(pub.type).toBe("question");
    if (pub.type !== "question") throw new Error("Expected a question");
    const q = s.nextForServer()!;
    expect(seen.has(q.fingerprint)).toBe(false);seen.add(q.fingerprint);
    expect(pub.question).not.toHaveProperty("answer");
    expect(pub.question).not.toHaveProperty("content");
    expect(pub.question).not.toHaveProperty("wrong");
    expect(pub.question).not.toHaveProperty("workedStep");
    if (i<2) expect(pub.hint).toBeTruthy();
    else expect(pub).not.toHaveProperty("hint");
    const result=s.submit(q.id,i<2||checksRight?q.content.answer:null);
    expect(result.accepted).toBe(true);
    if (i<2) expect(result).toHaveProperty("feedback");
    else expect(result).not.toHaveProperty("feedback");
    expect(s.submit(q.id,q.content.answer).accepted).toBe(false);
  }
}
describe("FD2 same-session teaching",()=>{
  it("delivers immediate bilingual teaching, guided practice and independent checks",()=>{
    for(const language of ["en","af"] as const) for(const skill of FD_SKILLS) {
      const s=make({language,eligibleSkills:[skill]});
      const first=s.nextForServer()!; s.submit(first.id,null); s.beginSupport();
      const seen=new Set([first.fingerprint]);
      expect(s.next().type).toBe("lesson");
      expect(s.report().skill).toBe(skill);
      readLesson(s);answerRound(s,true,seen);
      const r=s.report();
      expect(r.outcome).toBe("early-independent-success");
      expect(r.rounds[0].guided.right).toBe(2);
      expect(r.rounds[0].independent.right).toBe(2);
      expect(r.completedLessons).toEqual(["A"]);
      expect(r.masteryConfirmed).toBe(false);
      expect(r.retentionConfirmed).toBe(false);
      expect(r.releaseAllowed).toBe(false);
      expect(s.next().type).toBe("complete");
    }
  });
  it("does not force a remedial lesson after an all-correct diagnostic",()=>{
    const s=make();
    for(let i=0;i<8;i++){const q=s.nextForServer();if(!q)break;s.submit(q.id,q.content.answer);}
    expect(s.beginSupport()).toBe(true);
    expect(s.report().outcome).toBe("no-support-indicated");
    expect(s.report().completedLessons).toEqual([]);
  });
  it("does not treat an early exit after one correct answer as a completed assessment",()=>{
    const s=make(); const q=s.nextForServer()!;
    s.submit(q.id,q.content.answer); s.beginSupport();
    expect(s.report().outcome).toBe("incomplete");
    expect(s.report().completedLessons).toEqual([]);
  });
  it("switches to B after a missed independent question and verifies afresh",()=>{
    const s=make({eligibleSkills:["FR6-EQUIV"]});
    const first=s.nextForServer()!;s.submit(first.id,null);s.beginSupport();
    const seen=new Set([first.fingerprint]);readLesson(s);
    for(let i=0;i<4;i++){
      const q=s.nextForServer()!;expect(seen.has(q.fingerprint)).toBe(false);seen.add(q.fingerprint);
      s.submit(q.id,i===2?null:q.content.answer);
    }
    expect(s.report().phase).toBe("lesson");
    const l=s.next();expect(l.type==="lesson"&&l.method).toBe("B");
    readLesson(s);answerRound(s,true,seen);
    expect(s.report().completedLessons).toEqual(["A","B"]);
    expect(s.report().rounds[0].independent.right).toBe(1);
    expect(s.report().rounds[1].independent.right).toBe(2);
    expect(s.report().outcome).toBe("early-independent-success");
    expect(s.report().masteryConfirmed).toBe(false);
  });
  it("stops for uncertainty rather than forcing a second round",()=>{
    const s=make();needHelp(s);readLesson(s);answerRound(s,false);
    expect(s.report().outcome).toBe("needs-more-support");
    expect(s.report().completedLessons).toEqual(["A"]);
  });
  it("cannot skip lesson acknowledgement or submit an unknown question",()=>{
    const s=make();needHelp(s);
    expect(s.nextForServer()).toBeNull();
    expect(s.submit("fd2-1","1").accepted).toBe(false);
    expect(s.advanceLesson(99)).toBe(false);
    expect(s.beginSupport()).toBe(false);
    s.stop();
    expect(s.report().outcome).toBe("incomplete");
    expect(s.next().type).toBe("complete");
  });
  it("bounds both rounds and does not reuse questions across lesson methods",()=>{
    for(const skill of FD_SKILLS)for(let seed=0;seed<12;seed++){
      const s=make({eligibleSkills:[skill],seed});const first=s.nextForServer()!;
      s.submit(first.id,null);s.beginSupport();const seen=new Set([first.fingerprint]);
      for(let round=0;round<2;round++){
        readLesson(s);
        for(let i=0;i<4;i++){
          const q=s.nextForServer()!;
          expect(seen.has(q.fingerprint)).toBe(false);seen.add(q.fingerprint);
          s.submit(q.id,i===2?null:q.content.answer);
        }
      }
      const r=s.report();
      expect(r.completedLessons).toEqual(["A","B"]);
      expect(r.outcome).toBe("needs-more-support");
      expect(r.rounds.reduce((n,x)=>n+x.guided.answered+x.independent.answered,0)).toBe(8);
      expect(r.next).toBe("continue-targeted-support");
    }
  });
});
