import type { Language } from "@/i18n/languages";
import { parentWords } from "@/i18n/parent";
import { getConfig } from "@/lib/config";
import { setMissionsOnAction } from "./actions";

/** The parent's "Daily missions on / off" switch for one child (a plain form, no script).
 * With the intelligent homepage there is no daily mission: the same setting then governs the
 * suggestions the child gets (planner/home.ts), and is named so. */
export function MissionsSwitch({
  childId,
  nickname,
  on,
  from,
  language = "en",
}: {
  childId: string;
  nickname: string;
  on: boolean;
  from: "missions" | "plan" | "progress" | "settings";
  language?: Language;
}) {
  const own = getConfig().intelligentHome ? parentWords(language).suggestions : null;
  return (
    <form
      action={setMissionsOnAction.bind(null, childId, !on, from)}
      className="flex flex-col gap-1"
    >
      {own ? (
        <p className="text-base">{own.state(nickname, on)}</p>
      ) : (
        <p className="text-base">
          Daily missions for {nickname} are <strong>{on ? "on" : "off"}</strong>.
        </p>
      )}
      <button
        type="submit"
        className="min-h-12 w-full rounded-lg border-2 border-zinc-400 px-4 text-lg font-semibold"
      >
        {own ? own.turn(on) : on ? "Turn daily missions off" : "Turn daily missions on"}
      </button>
      <p className="text-sm text-zinc-700">
        {own ? (
          own.note(nickname)
        ) : (
          <>
            Off: {nickname} sees &quot;Today&apos;s session&quot; again instead. The study plan,
            calendar, practice tests, check-ups and every topic stay exactly the same.
          </>
        )}
      </p>
    </form>
  );
}
