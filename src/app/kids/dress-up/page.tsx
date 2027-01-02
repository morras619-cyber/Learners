import "@/practice/fair-draw";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Buddy } from "@/components/kids/Buddy";
import { getLearnerDb } from "@/db/learner-db";
import { rewardsHidden } from "@/lib/calm-rewards";
import { requireChild } from "@/lib/child-session";
import { BACKGROUNDS, backgroundFor, HATS } from "@/lib/outfits";
import { totalXp } from "@/practice/session";
import { KidsPage } from "../KidsPage";
import { BackButton, SOFT_SHADOW, TopBar } from "@/components/kids/ui";
import { Check, Close, Lock, StarIcon } from "@/components/kids/icons";
import { chooseOutfitAction } from "./actions";
import { htmlLang } from "@/i18n/languages";
import { messagesFor } from "@/i18n";

export const metadata: Metadata = { title: "Dress up - Wraggies" };

const tile = `relative flex min-h-24 w-full flex-col items-center justify-center gap-1 rounded-[22px] bg-white text-base font-bold text-[#1b2540] transition active:scale-95 ${SOFT_SHADOW}`;
const chosenRing = "ring-brand-teal ring-[3px]";
const plainRing = "ring-1 ring-black/5";

/** A small green tick in the corner of the chosen item. */
function ChosenTick() {
  return (
    <span className="bg-brand-teal absolute -top-1.5 -right-1.5 flex h-7 w-7 items-center justify-center rounded-full text-white ring-2 ring-white">
      <Check className="h-4 w-4" />
    </span>
  );
}

async function DressUp({ searchParams }: { searchParams: Promise<{ changed?: string }> }) {
  // LE7.17: the new experience has no dress-up. Nothing stored is changed (question 320).
  if (rewardsHidden()) redirect("/kids/home");
  const { changed } = await searchParams;
  const { learner } = await requireChild();
  const m = messagesFor(learner.language);
  const t = m.kids;
  const name = (key: string) => m.names[key] ?? key;
  const xp = await totalXp(getLearnerDb(), learner.id);
  const hat = learner.outfitHat ?? "none";
  const background = backgroundFor(learner.outfitBackground).key;

  return (
    <div lang={htmlLang(learner.language)} className="contents">
      <TopBar back={<BackButton href="/kids/home" label={t.back} />}>
        <h1 className="flex-1 text-left text-3xl leading-tight font-black text-[#1b2540]">
          {t.dressUpYour(name(learner.avatarKey))}
        </h1>
      </TopBar>
      <div
        className={`flex w-full flex-col items-center gap-3 rounded-[32px] bg-white p-5 ring-1 ring-black/5 ${SOFT_SHADOW}`}
      >
        <Buddy
          avatarKey={learner.avatarKey}
          hat={learner.outfitHat}
          background={background}
          mood={changed ? "cheering" : "idle"}
          size="lg"
        />
        <span className="flex items-center gap-1 rounded-full bg-[#fff1d6] px-4 py-1 text-xl font-extrabold text-[#8a4b00]">
          <StarIcon className="h-7 w-7" />
          <span aria-label={`${xp} XP`}>{xp} XP</span>
        </span>
        <p className="text-lg font-semibold text-zinc-600">{t.earnXp}</p>
      </div>

      <h2 className="self-start text-xl font-extrabold text-[#1b2540]">{t.hats}</h2>
      <ul className="grid w-full grid-cols-3 gap-3">
        {[{ key: "none", emoji: "🚫", xp: 0 }, ...HATS].map((h) => {
          const label = h.key === "none" ? t.noHat : name(h.key);
          const locked = h.xp > xp;
          const chosen = h.key === hat;
          return (
            <li key={h.key}>
              <form action={chooseOutfitAction}>
                <input type="hidden" name="hat" value={h.key} />
                <input type="hidden" name="background" value={background} />
                <button
                  type="submit"
                  disabled={locked || chosen}
                  aria-pressed={chosen}
                  aria-label={locked ? t.lockedUntil(label, h.xp) : label}
                  className={`${tile} ${chosen ? chosenRing : plainRing} ${
                    locked ? "bg-[#f4f1ea] text-zinc-500 shadow-none" : ""
                  }`}
                >
                  {chosen && <ChosenTick />}
                  <span className="text-4xl" aria-hidden>
                    {locked ? (
                      <Lock className="h-8 w-8 text-zinc-400" />
                    ) : h.key === "none" ? (
                      <Close className="h-9 w-9 text-zinc-400" />
                    ) : (
                      h.emoji
                    )}
                  </span>
                  <span>{locked ? `${h.xp} XP` : label}</span>
                </button>
              </form>
            </li>
          );
        })}
      </ul>

      <h2 className="self-start text-xl font-extrabold text-[#1b2540]">{t.backgrounds}</h2>
      <ul className="grid w-full grid-cols-3 gap-3">
        {BACKGROUNDS.map((b) => {
          const locked = b.xp > xp;
          const chosen = b.key === background;
          const label = name(b.key);
          return (
            <li key={b.key}>
              <form action={chooseOutfitAction}>
                <input type="hidden" name="hat" value={hat} />
                <input type="hidden" name="background" value={b.key} />
                <button
                  type="submit"
                  disabled={locked || chosen}
                  aria-pressed={chosen}
                  aria-label={locked ? t.lockedUntil(label, b.xp) : label}
                  className={`${tile} ${chosen ? chosenRing : plainRing} ${
                    locked ? "bg-[#f4f1ea] text-zinc-500 shadow-none" : ""
                  }`}
                >
                  {chosen && <ChosenTick />}
                  <span
                    className={`h-11 w-11 rounded-full ring-2 ring-white ${b.className} ${locked ? "opacity-50" : ""}`}
                    aria-hidden
                  />
                  <span className="flex items-center gap-1">
                    {locked && <Lock className="h-4 w-4" />}
                    {locked ? `${b.xp} XP` : label}
                  </span>
                </button>
              </form>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function DressUpPage({ searchParams }: PageProps<"/kids/dress-up">) {
  return (
    <KidsPage>
      <Suspense fallback={<p className="text-xl">Loading...</p>}>
        <DressUp searchParams={searchParams} />
      </Suspense>
    </KidsPage>
  );
}
