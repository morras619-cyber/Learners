/**
 * The doors to the phone's parent area (LE8.01): GET only, under /api/mobile/v1/parent/.
 *
 * NOBODY CAN USE THEM FROM THE PHONE YET, on purpose. How a parent signs in on the phone waits for
 * the founder and a security review (D2, open question 430). Until then:
 *   - every route answers 404 unless MOBILE_PARENT_AREA is on (off by default, and production
 *     refuses to start with it), and INTELLIGENT_HOME too, like the website's own pages;
 *   - only the website's own parent sign-in counts (getParentSession, src/lib/session.ts), with
 *     current consent. Nothing here signs anybody in, and the phone app sends no cookies;
 *   - a request that carries a token (a child's session or a linked phone's) is refused as such,
 *     before anything is read.
 */
import "server-only";
import { getDb } from "@/db/client";
import { getConfig } from "@/lib/config";
import { hasCurrentConsent } from "@/lib/consent";
import { mobileJson } from "@/lib/mobile-api";
import {
  parentCalendar,
  parentChildProgress,
  parentHome,
  parentLessons,
  parentMonthPage,
  parentReady,
  parentTestReport,
  parentTests,
  parentWeekPage,
  type MobileParentOpts,
} from "@/lib/mobile-parent";
import { parentLanguage } from "@/lib/parent-language";
import { getParentSession } from "@/lib/session";

const refuse = (error: string, status: number) => ({
  ok: false as const,
  response: mobileJson({ error }, status),
});

/** The signed-in parent, what they may see, and what they asked for; or the refusal. */
export async function mobileParent(request: Request) {
  const { mobileParentArea, intelligentHome, allowDraftContent, teachingEngine } = getConfig();
  if (!mobileParentArea || !intelligentHome) return refuse("not_available", 404);
  // A child's or a linked phone's token never opens the parent area, whatever else is sent.
  if (request.headers.has("authorization")) return refuse("unauthorized", 401);
  const parent = await getParentSession();
  if (!parent) return refuse("unauthorized", 401);
  if (!(await hasCurrentConsent(getDb(), parent.userId))) return refuse("consent_needed", 403);
  const asked = Object.fromEntries(new URL(request.url).searchParams) as Record<
    string,
    string | undefined
  >;
  const opts: MobileParentOpts = {
    language: await parentLanguage(asked.language),
    allowDraftContent,
    teachingEngine,
  };
  return { ok: true as const, parentId: parent.userId, asked, opts };
}

const found = (body: object | null) =>
  body ? mobileJson(body) : mobileJson({ error: "not_found" }, 404);

type Child = { params: Promise<{ childId: string }> };
type Test = { params: Promise<{ childId: string; testId: string }> };
type Event = { params: Promise<{ eventId: string }> };

/** GET parent/home */
export async function mobileParentHome(request: Request) {
  const auth = await mobileParent(request);
  if (!auth.ok) return auth.response;
  return mobileJson(await parentHome(getDb(), auth.parentId, auth.opts));
}

/** GET parent/calendar?weeks=4|12 */
export async function mobileParentCalendar(request: Request) {
  const auth = await mobileParent(request);
  if (!auth.ok) return auth.response;
  const { weeks } = auth.asked;
  return mobileJson(await parentCalendar(getDb(), auth.parentId, { ...auth.opts, weeks }));
}

/** GET parent/events/{eventId}/ready */
export async function mobileParentReady(request: Request, ctx: Event) {
  const auth = await mobileParent(request);
  if (!auth.ok) return auth.response;
  const { eventId } = await ctx.params;
  return found(await parentReady(getDb(), auth.parentId, eventId, auth.opts));
}

/** GET parent/children/{childId}/progress?subject=&period= */
export async function mobileParentProgress(request: Request, ctx: Child) {
  const auth = await mobileParent(request);
  if (!auth.ok) return auth.response;
  const { childId } = await ctx.params;
  const { subject, period } = auth.asked;
  const o = { ...auth.opts, subject, period };
  return found(await parentChildProgress(getDb(), auth.parentId, childId, o));
}

/** GET parent/children/{childId}/week?week=YYYY-MM-DD */
export async function mobileParentWeek(request: Request, ctx: Child) {
  const auth = await mobileParent(request);
  if (!auth.ok) return auth.response;
  const { childId } = await ctx.params;
  const o = { ...auth.opts, week: auth.asked.week };
  return found(await parentWeekPage(getDb(), auth.parentId, childId, o));
}

/** GET parent/children/{childId}/month?month=YYYY-MM */
export async function mobileParentMonth(request: Request, ctx: Child) {
  const auth = await mobileParent(request);
  if (!auth.ok) return auth.response;
  const { childId } = await ctx.params;
  const o = { ...auth.opts, month: auth.asked.month };
  return found(await parentMonthPage(getDb(), auth.parentId, childId, o));
}

/** GET parent/children/{childId}/lessons */
export async function mobileParentLessons(request: Request, ctx: Child) {
  const auth = await mobileParent(request);
  if (!auth.ok) return auth.response;
  const { childId } = await ctx.params;
  return found(await parentLessons(getDb(), auth.parentId, childId, auth.opts));
}

/** GET parent/children/{childId}/tests */
export async function mobileParentTests(request: Request, ctx: Child) {
  const auth = await mobileParent(request);
  if (!auth.ok) return auth.response;
  const { childId } = await ctx.params;
  return found(await parentTests(getDb(), auth.parentId, childId, auth.opts));
}

/** GET parent/children/{childId}/tests/{testId} */
export async function mobileParentTest(request: Request, ctx: Test) {
  const auth = await mobileParent(request);
  if (!auth.ok) return auth.response;
  const { childId, testId } = await ctx.params;
  return found(await parentTestReport(getDb(), auth.parentId, childId, testId, auth.opts));
}
