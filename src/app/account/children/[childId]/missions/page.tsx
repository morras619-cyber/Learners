import { ParentLoading } from "@/components/parent/ParentPage";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { InLanguage, ParentText, parentTitle } from "@/components/ParentLanguage";
import { Alert, Page } from "@/components/ui";
import { getDb } from "@/db/client";
import { missionsWords } from "@/i18n/parent/missions";
import { getConfig } from "@/lib/config";
import { ChildNotFoundError } from "@/lib/learners";
import { parentLanguage } from "@/lib/parent-language";
import { requireParent } from "@/lib/session";
import { missionsForParent } from "@/missions/mission";
import { reasonWords, STEP_NAMES } from "@/missions/reasons";
import { MissionsSwitch } from "./MissionsSwitch";

export const generateMetadata = () => parentTitle((w) => w.titles.missions);

async function Missions({
  params,
  searchParams,
}: {
  params: Promise<{ childId: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  const parent = await requireParent();
  const { childId } = await params;
  const { notice } = await searchParams;
  // Only this parent's own children; anything else is "not found".
  const p = await missionsForParent(getDb(), parent.userId, childId).catch((e) => {
    if (e instanceof ChildNotFoundError) notFound();
    throw e;
  });
  const { child } = p;
  const own = getConfig().intelligentHome;
  const language = await parentLanguage(); // always English while the homepage switch is off
  const t = missionsWords(language);
  return (
    <InLanguage language={language}>
      {(notice === "on" || notice === "off") && (
        <Alert kind="info">
          {own ? t.notice(notice === "on") : `Daily missions are ${notice}.`}
        </Alert>
      )}
      {/* No daily mission is made with the intelligent homepage: say so, and show the old ones. */}
      {own ? (
        <p className="text-base">{t.intro}</p>
      ) : (
        <p className="text-base">
          Each day {child.nickname} gets a short &quot;adventure&quot; of 1 to 4 steps, chosen from
          tests coming up and the study plan, the check-ups, revision that is due, what the class is
          doing and the next new topic. It fits the study times you set. Missing a day loses
          nothing, and every topic stays open whether or not {child.nickname} follows it.
        </p>
      )}
      <MissionsSwitch
        childId={child.id}
        nickname={child.nickname}
        on={p.missionsOn}
        from="missions"
        language={language}
      />

      {!own && (
        <section className="flex flex-col gap-2" aria-labelledby="today">
          <h2 id="today" className="text-xl font-bold">
            Today
          </h2>
          {p.today.length === 0 ? (
            <p className="text-base text-zinc-700">
              No mission today yet. It is made when {child.nickname} opens the app.
            </p>
          ) : (
            <ol className="flex flex-col gap-2">
              {p.today.map((s, i) => (
                <li key={i} className="rounded-lg border-2 border-zinc-300 p-3 text-base">
                  <span className="font-semibold">
                    {i + 1}. {STEP_NAMES[s.kind]}: {s.topic.title}
                  </span>
                  {s.done && <span className="ml-2 font-semibold text-green-800">Done</span>}
                  <br />
                  <span className="text-sm text-zinc-700">
                    {reasonWords(s.reason, s.balance)}. About {s.minutes} minutes.
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>
      )}

      <section className="flex flex-col gap-2" aria-labelledby="history">
        <h2 id="history" className="text-xl font-bold">
          {t.last14}
        </h2>
        {p.days.length === 0 ? (
          <p className="text-base text-zinc-700">{t.none}</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {p.days.map((d) => (
              <li
                key={d.day}
                className="flex justify-between gap-2 rounded-lg border-2 border-zinc-300 p-3 text-base"
              >
                <span>{t.day(d.day)}</span>
                <span>
                  {d.steps === 0
                    ? t.noMission
                    : d.finished
                      ? t.finished(d.steps)
                      : t.some(d.done, d.steps)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <Link href={`/account/children/${child.id}`} className="min-h-12 text-blue-700 underline">
        {t.back(child.nickname)}
      </Link>
    </InLanguage>
  );
}

export default function MissionsPage({
  params,
  searchParams,
}: PageProps<"/account/children/[childId]/missions">) {
  return (
    <Page title={<ParentText of={(w) => w.titles.missions} />}>
      <Suspense fallback={<ParentLoading />}>
        <Missions params={params} searchParams={searchParams as Promise<{ notice?: string }>} />
      </Suspense>
    </Page>
  );
}
