/**
 * Temporary test environment (docs/test-environment.md): proves, through the PUBLIC tunnel
 * address, that a phone can link, a child can sign in with a PIN, and the Smart Teaching Board
 * gives the pens steps in English and Afrikaans, and the Home screen's one "Start learning" button
 * recommends different activities for made-up learners with different evidence (a short check-up
 * for a new learner, teaching for a likely mix-up). It uses its own practice round and its own
 * linked phone, and removes both afterwards, so the founder's demonstration rounds stay untouched.
 * Asking for the next step records nothing.
 *
 * Usage: SERVER_URL=https://... tsx scripts/test-environment/self-check.ts
 * Prints only results, never a code, token or PIN.
 */
import { createDb } from "@/db/client";
import { parseConfig } from "@/lib/config";
import { createLinkCode } from "@/lib/phone-link";
import { DEMO_CHILDREN, DEMO_PARENT_EMAIL } from "../../src/db/seed";
import { openDemoRound, refuseUnlessTemporary, TUTOR_LEARNERS } from "./prepare";

/** What the one button must recommend for each made-up learner (prepare.ts --learners). */
const EXPECT_NEXT = {
  Lerato: ["checkup", "discover"],
  Sipho: ["journey", "teach"],
  Ayanda: ["checkup", "look_back"],
  Thando: ["journey", "next_sitting"],
} as const;

const EXPECT = {
  en: ["116 ÷ 4 = 29", "29 × 7 = 203"],
  af: ["116 ÷ 4 = 29", "29 × 7 = 203"],
} as const;

type Json = Record<string, unknown>;

async function call(base: string, path: string, token?: string, body?: unknown): Promise<Json> {
  const res = await fetch(base.replace(/\/$/, "") + "/api/mobile/v1" + path, {
    method: body === undefined ? "GET" : "POST",
    redirect: "error",
    headers: {
      Accept: "application/json",
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) {
    const reason = /"error":"([a-z_]+)"/.exec(text)?.[1] ?? "";
    throw new Error(`${path.split("/").slice(0, 3).join("/")}: HTTP ${res.status} ${reason}`);
  }
  return JSON.parse(text) as Json;
}

async function main() {
  refuseUnlessTemporary(process.env);
  const base = process.env.SERVER_URL ?? "";
  if (!/^https?:\/\//.test(base)) throw new Error("SERVER_URL must be the tunnel address.");
  const cfg = parseConfig(process.env);
  const db = createDb(cfg.databaseUrl);
  const started = new Date();
  try {
    // The website itself must be closed without the gate password.
    const page = await fetch(base, { redirect: "manual" });
    if (page.status !== 401) throw new Error(`Website answered ${page.status} without password.`);
    console.log("Website: password required (401) through the public address.");

    const parent = await db.user.findUniqueOrThrow({ where: { email: DEMO_PARENT_EMAIL } });
    for (const [nickname, language] of [
      ["Thabo", "en"],
      ["Anri", "af"],
    ] as const) {
      const demo = DEMO_CHILDREN.find((c) => c.nickname === nickname)!;
      const child = await db.learnerProfile.findFirstOrThrow({
        where: { nickname: demo.nickname, guardianLinks: { some: { userId: parent.id } } },
      });
      const roundId = await openDemoRound(db, child, language);
      try {
        const code = await createLinkCode(db, parent.id, [child.id]);
        if (!code.ok) throw new Error("Could not make a link code.");
        const linked = await call(base, "/device/link", undefined, { code: code.code });
        const device = String(linked.deviceToken ?? "");
        const login = await call(base, "/session/login", device, {
          childId: child.id,
          pin: demo.pin,
        });
        const session = String(login.sessionToken ?? "");
        const view = (await call(base, `/practice/${roundId}`, session)) as {
          current?: { prompt?: string; board?: { quantities: { id: string }[] } };
        };
        const ids = view.current?.board?.quantities.map((q) => q.id) ?? [];
        if (ids.length !== 3) throw new Error(`${language}: no board on the pens question.`);
        // Reversed order on purpose: the board must not depend on the order of marking.
        const two = (await call(base, `/practice/${roundId}/board`, session, {
          index: 0,
          marks: [ids[1], ids[0]],
          next: 0,
        })) as { steps?: { text: string }[] };
        const three = (await call(base, `/practice/${roundId}/board`, session, {
          index: 0,
          marks: [ids[2], ids[1], ids[0]],
          next: 0,
        })) as { steps?: { text: string }[] };
        const got = [two.steps?.[0]?.text, three.steps?.[1]?.text];
        if (got[0] !== EXPECT[language][0] || got[1] !== EXPECT[language][1])
          throw new Error(`${language}: board steps were ${JSON.stringify(got)}.`);
        await call(base, "/session/logout", session, {});
        console.log(
          `${demo.nickname} (${language}): linked, signed in, board ${got.join(" then ")}.`,
        );
      } finally {
        // Leave nothing behind: the founder's own rounds and phones are separate.
        await db.practiceSession.delete({ where: { id: roundId } }).catch(async () => {
          await db.practiceSession.update({
            where: { id: roundId },
            data: { completedAt: new Date() },
          });
        });
      }
    }

    // The one button: different evidence, different next activity (GET next is read-only).
    for (const [nickname, [kind, why]] of Object.entries(EXPECT_NEXT)) {
      const made = TUTOR_LEARNERS.find((l) => l.nickname === nickname)!;
      const child = await db.learnerProfile.findFirstOrThrow({
        where: { nickname, guardianLinks: { some: { userId: parent.id } } },
      });
      const code = await createLinkCode(db, parent.id, [child.id]);
      if (!code.ok) throw new Error("Could not make a link code.");
      const linked = await call(base, "/device/link", undefined, { code: code.code });
      const login = await call(base, "/session/login", String(linked.deviceToken ?? ""), {
        childId: child.id,
        pin: made.pin,
      });
      const session = String(login.sessionToken ?? "");
      const next = (await call(base, "/next", session)) as {
        next?: { kind?: string; why?: string };
      };
      if (next.next?.kind !== kind || next.next?.why !== why)
        throw new Error(`${nickname}: the button gave ${JSON.stringify(next.next)}.`);
      // Only the new learner gets the welcome.
      const hello = (await call(base, "/welcome", session)) as { needed?: boolean };
      if (hello.needed !== (made.evidence === "new"))
        throw new Error(`${nickname}: the welcome is ${hello.needed ? "on" : "off"}.`);
      await call(base, "/session/logout", session, {});
      console.log(
        `${nickname}: welcome ${hello.needed ? "on" : "off"}; the button gives ${kind} (${why}).`,
      );
    }
  } finally {
    await db.familyDevice.deleteMany({ where: { createdAt: { gte: started } } });
    await db.$disconnect();
  }
}

if (process.argv[1]?.endsWith("self-check.ts")) {
  main().catch((e) => {
    console.error(`Self-check failed: ${e instanceof Error ? e.message : String(e)}`);
    process.exit(1);
  });
}
