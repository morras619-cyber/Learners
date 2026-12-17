import { setMissionsOnAction } from "./actions";

/** The parent's "Daily missions on / off" switch for one child (a plain form, no script). */
export function MissionsSwitch({
  childId,
  nickname,
  on,
  from,
}: {
  childId: string;
  nickname: string;
  on: boolean;
  from: "missions" | "plan" | "progress";
}) {
  return (
    <form
      action={setMissionsOnAction.bind(null, childId, !on, from)}
      className="flex flex-col gap-1"
    >
      <p className="text-base">
        Daily missions for {nickname} are <strong>{on ? "on" : "off"}</strong>.
      </p>
      <button
        type="submit"
        className="min-h-12 w-full rounded-lg border-2 border-zinc-400 px-4 text-lg font-semibold"
      >
        {on ? "Turn daily missions off" : "Turn daily missions on"}
      </button>
      <p className="text-sm text-zinc-700">
        Off: {nickname} sees &quot;Today&apos;s session&quot; again instead. The study plan,
        calendar, practice tests, check-ups and every topic stay exactly the same.
      </p>
    </form>
  );
}
