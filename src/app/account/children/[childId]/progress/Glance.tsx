/**
 * One child at a glance, on the family's page and the child's own page: what was done this week and
 * where things stand, side by side, then one thing that went well and one that needed help. The
 * same data and the same pictures as "How it is going" (parent-story.ts).
 */
import { NamedLines, WorkChart, WorkKey } from "@/components/parent/ParentCharts";
import type { ParentProgress } from "@/dashboard/parent-progress";
import { besideRequest, currentStory, totalOf } from "@/dashboard/parent-story";
import { storyWords } from "@/i18n/parent/story";
import { shortDate } from "./calm-words";
import { GroupPicture } from "./ProgressParts";

export function Glance({
  p,
  today,
  level = 3,
  full = true,
}: {
  p: ParentProgress;
  /** "YYYY-MM-DD" in South Africa. */
  today: string;
  level?: 3 | 4;
  /** False on a card between other children: only the pictures with their counts. */
  full?: boolean;
}) {
  const t = storyWords(p.language);
  const items = p.subjects.flatMap((s) => s.items);
  const { work, any, last, h } = currentStory(p, today);
  if (!last && items.length === 0) return null;
  const H = level === 3 ? "h3" : "h4";
  return (
    <div className="flex flex-col gap-3" data-testid="glance">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(8.5rem,100%),1fr))] gap-x-4 gap-y-3">
        <div className="min-w-0" data-testid="glance-week">
          <H className="text-sm font-bold">{t.thisWeek}</H>
          {any ? (
            <>
              {full && <p className="pb-1 text-sm">{t.questions(totalOf(work).questions)}</p>}
              <WorkChart work={work} language={p.language} small />
              <div className="pt-1.5">
                <WorkKey work={work} language={p.language} />
              </div>
            </>
          ) : (
            <p className="text-sm text-[#4a5f5d]">
              {t.noneWeek}
              {last && (
                <span className="block">
                  {t.last(shortDate(new Date(`${last}T12:00:00Z`), p.language))}
                </span>
              )}
            </p>
          )}
        </div>
        {/* Between other children: when nothing is known yet the sentence above says it. */}
        {items.length > 0 && (full || items.some((x) => x.group !== "unknown")) && (
          <div className="min-w-0">
            <H className="pb-1.5 text-sm font-bold">{t.soFar}</H>
            <GroupPicture items={items} language={p.language} signs />
          </div>
        )}
      </div>
      {full && <NamedLines h={besideRequest(h, p)} language={p.language} soFar={!any} />}
    </div>
  );
}
