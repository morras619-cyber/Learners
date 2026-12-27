/**
 * LE8 (#67 gap 15): what the dashboard "How it is going" and its details page both read. Only with
 * the INTELLIGENT_HOME switch, and only this parent's own child: else "not found".
 */
import "server-only";
import { notFound } from "next/navigation";
import { parentProgress } from "@/dashboard/parent-progress";
import { readFilter } from "@/dashboard/progress-filter";
import { getDb } from "@/db/client";
import { todayInSA } from "@/lib/calendar";
import { shownReportTerm } from "@/lib/school-days";
import { getConfig } from "@/lib/config";
import { ChildNotFoundError, listChildren } from "@/lib/learners";
import { parentLanguage } from "@/lib/parent-language";
import { requireParent } from "@/lib/session";

type Search = Record<string, string | string[] | undefined>;

export async function progressPage(params: Promise<{ childId: string }>, search: Promise<Search>) {
  const parent = await requireParent();
  const { intelligentHome, allowDraftContent, teachingEngine } = getConfig();
  if (!intelligentHome) notFound();
  const db = getDb();
  const { childId } = await params;
  const q = await search;
  /** `?lang=af` shows the page in Afrikaans, as on "What Wraggies knows" (OQ346); else the kept choice. */
  const language = await parentLanguage(q.lang);
  const p = await parentProgress(db, parent.userId, childId, {
    language,
    allowDraftContent,
    teachingEngine,
  }).catch((e) => {
    if (e instanceof ChildNotFoundError) notFound();
    throw e;
  });
  const today = todayInSA();
  const term = shownReportTerm(today);
  return {
    parentId: parent.userId,
    language,
    allowDraftContent,
    view: {
      p,
      filter: readFilter(q, p, term),
      today,
      term,
      family: (await listChildren(db, parent.userId)).map(({ id, nickname, avatarKey }) => ({
        id,
        nickname,
        avatarKey,
      })),
    },
  };
}
