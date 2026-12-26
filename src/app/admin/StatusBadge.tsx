import type { ContentStatus } from "@/generated/prisma/client";
import { STATUS_LABELS } from "@/curriculum/status";

const COLOURS: Record<ContentStatus, string> = {
  draft: "bg-zinc-200 text-zinc-900",
  in_review: "bg-amber-200 text-amber-950",
  approved: "bg-green-200 text-green-950",
  retired: "bg-red-100 text-red-900 line-through",
};

export function StatusBadge({ status }: { status: ContentStatus }) {
  return (
    <span className={`inline-block rounded px-2 py-0.5 text-xs font-semibold ${COLOURS[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}
