import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Page } from "@/components/ui";
import { getDb } from "@/db/client";
import { adminOverview } from "@/curriculum/browse";
import { STATUS_LABELS } from "@/curriculum/status";
import type { ContentStatus } from "@/generated/prisma/client";
import { requireAdmin } from "@/lib/session";
import { StatusBadge } from "./StatusBadge";

export const metadata: Metadata = { title: "Admin: curriculum - Learners" };

const STATUSES = Object.keys(STATUS_LABELS) as ContentStatus[];

async function Overview() {
  await requireAdmin();
  const { versions, topics, counts } = await adminOverview(getDb());

  return (
    <>
      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-bold">Review progress</h2>
        <table className="w-full text-left text-sm">
          <thead>
            <tr>
              <th className="py-1"></th>
              {STATUSES.map((s) => (
                <th key={s} className="py-1">
                  {STATUS_LABELS[s]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(["topics", "objectives", "questions"] as const).map((k) => (
              <tr key={k} className="border-t">
                <th className="py-1 capitalize">{k}</th>
                {STATUSES.map((s) => (
                  <td key={s} className="py-1">
                    {counts[k][s] ?? 0}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-sm text-zinc-600">
          Learners see approved content only. Draft and in-review content is also shown (with the
          prototype banner) while ALLOW_DRAFT_CONTENT is on.
        </p>
        <Link href="/admin/founder-approval" className="min-h-12 py-3 text-blue-700 underline">
          Founder approval (approve everything not held, in one step)
        </Link>
      </section>

      {versions.map((v) => {
        const vTopics = topics.filter((t) => t.curriculumVersionId === v.id);
        const grades = [...new Set(vTopics.map((t) => t.grade.number))];
        return (
          <section key={v.id} className="flex flex-col gap-3">
            <h2 className="text-xl font-bold">
              {v.name} {v.isActive ? "(active)" : "(not active)"}
            </h2>
            {grades.map((g) => (
              <div key={g} className="flex flex-col gap-2">
                <h3 className="text-lg font-semibold">Grade {g}</h3>
                <ul className="flex flex-col gap-1">
                  {vTopics
                    .filter((t) => t.grade.number === g)
                    .map((t) => {
                      const approved = t.objectives.filter((o) => o.status === "approved").length;
                      return (
                        <li key={t.id}>
                          <Link
                            href={`/admin/topics/${t.id}`}
                            className="flex min-h-12 flex-col gap-1 rounded border border-zinc-300 p-2 hover:bg-zinc-50"
                          >
                            <span className="text-sm">
                              <span className="text-zinc-600">
                                {t.code} · Term {t.term.number} · {t.subject.name}
                                {t.kind !== "topic" && ` · ${t.kind}`}
                              </span>
                            </span>
                            <span className="font-semibold">{t.title}</span>
                            <span className="flex items-center gap-2 text-sm">
                              <StatusBadge status={t.status} />
                              {t.objectives.length > 0 &&
                                `${approved} of ${t.objectives.length} objectives approved`}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                </ul>
              </div>
            ))}

            <details className="rounded border border-zinc-300 p-2">
              <summary className="min-h-12 cursor-pointer py-3 font-semibold">
                Questions flagged for the founder/teacher ({v.flags.length},{" "}
                {v.flags.filter((f) => !f.decision).length} undecided)
              </summary>
              <ul className="flex flex-col gap-2 text-sm">
                {v.flags.map((f) => (
                  <li key={f.id} className="border-t pt-2">
                    <strong>{f.area}:</strong> {f.issue}
                    <br />
                    <span className="text-zinc-600">Where to look: {f.whereToLook}</span>
                    <br />
                    {f.decision ? (
                      <span>Decision: {f.decision}</span>
                    ) : (
                      <span className="font-semibold text-amber-800">Not decided yet</span>
                    )}
                  </li>
                ))}
              </ul>
            </details>
          </section>
        );
      })}
    </>
  );
}

export default function AdminPage() {
  return (
    <Page title="Admin: curriculum">
      <Suspense fallback={<p>Loading...</p>}>
        <Overview />
      </Suspense>
    </Page>
  );
}
