/** What a child sees on a slow or broken connection (LE9.26), used in e2e/devices.spec.ts. */
import { unstable_isUnrecognizedActionError } from "next/navigation";
import { UnrecognizedActionError } from "next/dist/client/components/unrecognized-action-error";
import { describe, expect, it } from "vitest";
import { answerWaitFor } from "@/i18n/answer-wait";
import { connectionLost } from "./AnswerWait";

describe("a lost connection", () => {
  it("is only a failed connection, never an old page or a mistake in our own code", () => {
    for (const m of [
      "Failed to fetch",
      "Load failed",
      "network error",
      "Connection closed.",
      "Error in input stream", // Firefox, a reply cut off halfway
      "Could not connect to the server.", // Safari
      "A server with the specified hostname could not be found.", // Safari
    ])
      expect(connectionLost(new TypeError(m)), m).toBe(true);
    // After a new version goes live, an old page's action is not known any more: trying again
    // would never work, so the error page (which can load the new version) must come.
    const old = new UnrecognizedActionError('Server Action "x" was not found on the server.');
    expect(unstable_isUnrecognizedActionError(old)).toBe(true);
    expect(connectionLost(old)).toBe(false);
    expect(connectionLost(new TypeError("Cannot read properties of null (reading 'step')"))).toBe(
      false,
    );
    expect(connectionLost(new Error("An unexpected response was received from the server."))).toBe(
      false,
    );
    expect(connectionLost("Failed to fetch")).toBe(false);
  });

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
