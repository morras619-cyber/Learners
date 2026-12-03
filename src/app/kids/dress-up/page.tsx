import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Buddy } from "@/components/kids/Buddy";
import { getDb } from "@/db/client";
import { requireChild } from "@/lib/child-session";
import { BACKGROUNDS, backgroundFor, HATS } from "@/lib/outfits";
import { totalXp } from "@/practice/session";
import { KidsPage } from "../KidsPage";
import { chooseOutfitAction } from "./actions";
import { htmlLang } from "@/i18n/languages";
import { messagesFor } from "@/i18n";

export const metadata: Metadata = { title: "Dress up - Learners" };

const tile =
  "relative flex min-h-20 w-full flex-col items-center justify-center rounded-2xl border-4 text-base font-bold";

async function DressUp() {
  const { learner } = await requireChild();
  const m = messagesFor(learner.language);
  const t = m.kids;
  const name = (key: string) => m.names[key] ?? key;
  const xp = await totalXp(getDb(), learner.id);
  const hat = learner.outfitHat ?? "none";
  const background = backgroundFor(learner.outfitBackground).key;

  return (
    <div lang={htmlLang(learner.language)} className="contents">
      <Buddy
        avatarKey={learner.avatarKey}
        hat={learner.outfitHat}
        background={background}
        size="lg"
      />
      <h1 className="text-3xl font-bold">{t.dressUpYour(name(learner.avatarKey))}</h1>
      <p className="text-xl">
        <span aria-label={`${xp} XP`}>⭐ {xp} XP</span> · {t.earnXp}
      </p>

      <h2 className="self-start text-2xl font-bold">{t.hats}</h2>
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
                  className={`${tile} ${chosen ? "border-green-600 bg-green-50" : "border-zinc-300"} ${
                    locked ? "opacity-60" : ""
                  }`}
                >
                  <span className="text-4xl" aria-hidden>
                    {locked ? "🔒" : h.emoji}
                  </span>
                  <span>{locked ? `${h.xp} XP` : label}</span>
                </button>
              </form>
            </li>
          );
        })}
      </ul>

      <h2 className="self-start text-2xl font-bold">{t.backgrounds}</h2>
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
                  className={`${tile} ${chosen ? "border-green-600" : "border-zinc-300"} ${
                    locked ? "opacity-60" : ""
                  }`}
                >
                  <span className={`h-10 w-10 rounded-full ${b.className}`} aria-hidden />
                  <span>{locked ? `🔒 ${b.xp} XP` : label}</span>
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
        {t.back}
      </Link>
    </div>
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
