import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Buddy } from "@/components/kids/Buddy";
import { getDb } from "@/db/client";
import { avatarFor } from "@/lib/avatars";
import { requireChild } from "@/lib/child-session";
import { BACKGROUNDS, backgroundFor, HATS } from "@/lib/outfits";
import { totalXp } from "@/practice/session";
import { KidsPage } from "../KidsPage";
import { chooseOutfitAction } from "./actions";

export const metadata: Metadata = { title: "Dress up - Learners" };

const tile =
  "relative flex min-h-20 w-full flex-col items-center justify-center rounded-2xl border-4 text-base font-bold";

async function DressUp() {
  const { learner } = await requireChild();
  const xp = await totalXp(getDb(), learner.id);
  const hat = learner.outfitHat ?? "none";
  const background = backgroundFor(learner.outfitBackground).key;

  return (
    <>
      <Buddy
        avatarKey={learner.avatarKey}
        hat={learner.outfitHat}
        background={background}
        size="lg"
      />
      <h1 className="text-3xl font-bold">
        Dress up your {avatarFor(learner.avatarKey).label.toLowerCase()}
      </h1>
      <p className="text-xl">
        <span aria-label={`${xp} XP`}>⭐ {xp} XP</span> · Earn XP by practising to unlock more!
      </p>

      <h2 className="self-start text-2xl font-bold">Hats</h2>
      <ul className="grid w-full grid-cols-3 gap-3">
        {[{ key: "none", label: "No hat", emoji: "🚫", xp: 0 }, ...HATS].map((h) => {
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
                  aria-label={locked ? `${h.label}, locked until ${h.xp} XP` : h.label}
                  className={`${tile} ${chosen ? "border-green-600 bg-green-50" : "border-zinc-300"} ${
                    locked ? "opacity-60" : ""
                  }`}
                >
                  <span className="text-4xl" aria-hidden>
                    {locked ? "🔒" : h.emoji}
                  </span>
                  <span>{locked ? `${h.xp} XP` : h.label}</span>
                </button>
              </form>
            </li>
          );
        })}
      </ul>

      <h2 className="self-start text-2xl font-bold">Backgrounds</h2>
      <ul className="grid w-full grid-cols-3 gap-3">
        {BACKGROUNDS.map((b) => {
          const locked = b.xp > xp;
          const chosen = b.key === background;
          return (
            <li key={b.key}>
              <form action={chooseOutfitAction}>
                <input type="hidden" name="hat" value={hat} />
                <input type="hidden" name="background" value={b.key} />
                <button
                  type="submit"
                  disabled={locked || chosen}
                  aria-pressed={chosen}
                  aria-label={locked ? `${b.label}, locked until ${b.xp} XP` : b.label}
                  className={`${tile} ${chosen ? "border-green-600" : "border-zinc-300"} ${
                    locked ? "opacity-60" : ""
                  }`}
                >
                  <span className={`h-10 w-10 rounded-full ${b.className}`} aria-hidden />
                  <span>{locked ? `🔒 ${b.xp} XP` : b.label}</span>
                </button>
              </form>
            </li>
          );
        })}
      </ul>

      <Link
        href="/kids/home"
        className="flex min-h-14 w-full items-center justify-center rounded-2xl border-4 border-zinc-300 text-xl font-bold"
      >
        Back
      </Link>
    </>
  );
}

export default function DressUpPage() {
  return (
    <KidsPage>
      <Suspense fallback={<p className="text-xl">Loading...</p>}>
        <DressUp />
      </Suspense>
    </KidsPage>
  );
}
