import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Alert, Button, Field, Page } from "@/components/ui";
import { getDb } from "@/db/client";
import { FOUNDER_PHRASE, holdList, planFounderApproval } from "@/curriculum/approval";
import { requireAdmin } from "@/lib/session";
import { founderApprovalAction } from "./actions";

export const metadata: Metadata = { title: "Admin: founder approval - Wraggies" };

async function FounderApproval({ searchParams }: PageProps<"/admin/founder-approval">) {
  await requireAdmin();
  const { done, error } = await searchParams;
  const plan = await planFounderApproval(getDb());
  const { fixCandidates } = holdList();
  const total = (k: "approved" | "toApprove" | "held") => plan.counts.reduce((a, r) => a + r[k], 0);

  return (
    <>
      {typeof done === "string" && (
        <Alert kind="info">Done: {done} items approved as founder. Held items stay draft.</Alert>
      )}
      {error === "confirm" && (
        <Alert kind="error">Nothing changed: type the sentence exactly as shown.</Alert>
      )}
      <p>
        Founder decision, 22 December 2026: the existing content is approved for release-candidate
        integration, except the held items below. This records a <strong>founder</strong> approval.
        It is not a teacher review, and nothing calls it one.
      </p>

      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-bold">What will change</h2>
        <p>
          Approved already: {total("approved")}. To approve now: {total("toApprove")}. Held:{" "}
          {total("held")}.
        </p>
        <details className="rounded border border-zinc-300 p-2">
          <summary className="min-h-12 cursor-pointer py-3 font-semibold">
            By grade and subject
          </summary>
          <table className="w-full text-left text-sm">
            <thead>
              <tr>
                <th>Grade</th>
                <th>Subject</th>
                <th>Approved</th>
                <th>To approve</th>
                <th>Held</th>
              </tr>
            </thead>
            <tbody>
              {plan.counts.map((r) => (
                <tr key={`${r.grade}-${r.subject}`} className="border-t">
                  <td>{r.grade ?? "-"}</td>
                  <td>{r.subject}</td>
                  <td>{r.approved}</td>
                  <td>{r.toApprove}</td>
                  <td>{r.held}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-bold">Held back (stays draft)</h2>
        <ul className="flex flex-col gap-2 text-sm">
          {plan.held.map(({ hold, items }) => (
            <li key={`${hold.kind}-${hold.key}`} className="border-t pt-2">
              <strong>{hold.key}</strong> ({items} item{items === 1 ? "" : "s"}): {hold.reason}
              <br />
              <span className="text-zinc-600">Source: {hold.source}</span>
            </li>
          ))}
        </ul>
        {plan.unmatched.length > 0 && (
          <Alert kind="error">
            {plan.unmatched.length} hold(s) match nothing in this database:{" "}
            {plan.unmatched.map((h) => h.key).join(", ")}.
          </Alert>
        )}
        <details className="rounded border border-zinc-300 p-2 text-sm">
          <summary className="min-h-12 cursor-pointer py-3 font-semibold">
            Fix candidates (approved, small corrections to make)
          </summary>
          <ul className="flex flex-col gap-2">
            {fixCandidates.map((f) => (
              <li key={f.key} className="border-t pt-2">
                <strong>{f.key}</strong>: {f.fix}
              </li>
            ))}
          </ul>
        </details>
      </section>

      <form action={founderApprovalAction} className="flex flex-col gap-3">
        <Field
          label={`Type: ${FOUNDER_PHRASE}`}
          id="confirm"
          autoComplete="off"
          required
          hint="Approves every item not held, and writes each change to the audit log."
        />
        <Button type="submit">Approve as founder</Button>
      </form>
    </>
  );
}

export default function FounderApprovalPage(props: PageProps<"/admin/founder-approval">) {
  return (
    <Page title="Founder approval">
      <Link href="/admin" className="text-blue-700 underline">
        Back to all topics
      </Link>
      <Suspense fallback={<p>Loading...</p>}>
        <FounderApproval {...props} />
      </Suspense>
    </Page>
  );
}
