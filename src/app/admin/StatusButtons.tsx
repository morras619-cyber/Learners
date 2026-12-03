import type { ContentStatus } from "@/generated/prisma/client";
import { ALLOWED_TRANSITIONS } from "@/curriculum/status";
import { changeStatusAction } from "./actions";

const ACTION_LABELS: Record<ContentStatus, string> = {
  draft: "Back to draft",
  in_review: "Send for review",
  approved: "Approve",
  retired: "Retire",
};

export function StatusButtons({
  type,
  id,
  status,
  label,
}: {
  type: "topic" | "objective" | "question";
  id: string;
  status: ContentStatus;
  label: string;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {ALLOWED_TRANSITIONS[status].map((to) => (
        <form key={to} action={changeStatusAction}>
          <input type="hidden" name="type" value={type} />
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="to" value={to} />
          <button
            type="submit"
            aria-label={`${ACTION_LABELS[to]}: ${label}`}
            className={`min-h-12 rounded-lg border-2 px-3 text-sm font-semibold ${
              to === "approved"
                ? "border-green-700 bg-green-700 text-white"
                : "border-zinc-400 hover:bg-zinc-100"
            }`}
          >
            {ACTION_LABELS[to]}
          </button>
        </form>
      ))}
    </div>
  );
}
