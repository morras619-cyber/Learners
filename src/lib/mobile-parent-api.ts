/**
 * The doors to the phone's parent area (LE8.01): GET only, under /api/mobile/v1/parent/.
 *
 * NOBODY CAN USE THEM YET, on purpose: switched off until the founder says so, after an independent
 * security review (#83, open question 430).
 *   - every route answers 404 unless MOBILE_PARENT_AREA is on (off by default, and production
 *     refuses to start with it), and INTELLIGENT_HOME too, like the website's own pages;
 *   - the parent comes from the website's own sign-in: its cookie, or the short-lived token that
 *     sign-in gave this phone (src/lib/parent-phone.ts, sent as "Parent ..."), with current consent;
 *   - any other token (a child's session, a linked phone's) is refused before anything is read, and
 *     a request that carries one is never judged by a cookie instead.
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
import { mobileBody } from "@/lib/mobile-device-api";
import { parentLanguage } from "@/lib/parent-language";
import {
  endParentPhone,
  findParentPhone,
  finishParentPhone,
  FinishSchema,
  PARENT_PHONE,
  startParentPhone,
} from "@/lib/parent-phone";
import { getParentSession } from "@/lib/session";

const refuse = (error: string, status: number) => ({
  ok: false as const,
  response: mobileJson({ error }, status),
});

/** Undefined: no such header. Null: one that is not a parent's. */
function parentToken(request: Request) {
  const header = request.headers.get("authorization");
  if (header === null) return undefined;
  return /^Parent ([A-Za-z0-9_-]{43})$/.exec(header)?.[1] ?? null;
}

/** The signed-in parent, what they may see, and what they asked for; or the refusal. */
export async function mobileParent(request: Request) {
  // A child's or a linked phone's token never opens the parent area, whatever else is sent. Read
  // before the switches: a GET that answers without looking at the request is answered once, by the
  // build, for everybody (Next.js prerenders it), and stays "not available" when switched on.
  const token = parentToken(request);
  const { mobileParentArea, intelligentHome, allowDraftContent, teachingEngine } = getConfig();
  if (!mobileParentArea || !intelligentHome) return refuse("not_available", 404);
  const parent =
    token === undefined
      ? await getParentSession()
      : token && (await findParentPhone(getDb(), getConfig(), token));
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

/** Are the two switches of the parent area on? The website's page of the sign-in asks this too. */
export const parentAreaOn = () => {
  const { mobileParentArea, intelligentHome } = getConfig();
  return mobileParentArea && intelligentHome;
};
const off = () => mobileJson({ error: "not_available" }, 404);

/** POST parent/sign-in/start: the request number, the app's secret and the page to open. */
export async function mobileParentStart() {
  if (!parentAreaOn()) return off();
  const made = await startParentPhone(getDb());
  if (!made) return mobileJson({ error: "busy" }, 429);
  return mobileJson({ ...made, path: `/account/phone-sign-in?request=${made.request}` }, 201);
}

/** POST parent/sign-in/finish {request, secret, code} */
export async function mobileParentFinish(request: Request) {
  if (!parentAreaOn()) return off();
  const input = FinishSchema.safeParse(await mobileBody(request));
  if (!input.success) return mobileJson({ error: "invalid_request" }, 400);
  const r = await finishParentPhone(getDb(), getConfig(), input.data);
  if (r.ok) return mobileJson({ parentToken: r.token, seconds: PARENT_PHONE.signedInMinutes * 60 });
  return r.reason === "code"
    ? mobileJson({ error: "bad_code" }, 400)
    : mobileJson({ error: "not_found" }, 404);
}

/** POST parent/sign-in/end: signs this phone's parent area out. */
export async function mobileParentEnd(request: Request) {
  if (!parentAreaOn()) return off();
  const token = parentToken(request);
  if (!token) return mobileJson({ error: "unauthorized" }, 401);
  await endParentPhone(getDb(), token);
  return mobileJson({ ok: true });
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
