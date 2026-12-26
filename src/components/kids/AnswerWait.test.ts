/** What a child sees on a slow or broken connection (LE9.26), used in e2e/devices.spec.ts. */
import { describe, expect, it } from "vitest";
import { answerWaitFor } from "@/i18n/answer-wait";
import { connectionLost } from "./AnswerWait";

describe("a lost connection", () => {
  it("is told apart from the server's own errors and from going to another page", () => {
    expect(connectionLost(new TypeError("Failed to fetch"))).toBe(true);
    expect(connectionLost(Object.assign(new Error("server"), { digest: "123" }))).toBe(false);
    const go = Object.assign(new Error("NEXT_REDIRECT"), { digest: "NEXT_REDIRECT;push;/kids" });
    expect(connectionLost(go)).toBe(false);
  });

  it("is said calmly, in the child's language, without blame or a claim about the answer", () => {
    const [en, af] = [answerWaitFor("en"), answerWaitFor("af")];
    expect(answerWaitFor("xx")).toEqual(en);
    for (const k of ["wait", "lost"] as const) expect(af[k]).not.toBe(en[k]);
    for (const text of [...Object.values(en), ...Object.values(af)])
      expect(text).not.toMatch(/error|fail|wrong|lost|fout|misluk|verkeerd|verloor/i);
  });
});
