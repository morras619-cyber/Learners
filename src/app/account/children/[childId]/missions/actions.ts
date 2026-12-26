"use server";

import { notFound, redirect } from "next/navigation";
import { getDb } from "@/db/client";
import { ChildNotFoundError } from "@/lib/learners";
import { requireParent } from "@/lib/session";
import { setMissionsOn } from "@/missions/mission";

/** Daily missions on or off for one of the parent's own children. Nothing else changes. */
export async function setMissionsOnAction(
  childId: string,
  on: boolean,
  from: "missions" | "plan" | "progress" | "settings",
) {
  const parent = await requireParent();
  await setMissionsOn(getDb(), parent.userId, childId, on === true).catch((e) => {
    if (e instanceof ChildNotFoundError) notFound();
    throw e;
  });
  redirect(
    from === "plan"
      ? `/account/calendar/plan/${childId}`
      : from === "progress"
        ? `/account/children/${childId}`
        : from === "settings"
          ? // Back to the open section, so the parent sees that it was saved.
            `/account/children/${childId}?settings=open#settings`
          : `/account/children/${childId}/missions?notice=${on === true ? "on" : "off"}`,
  );
}
