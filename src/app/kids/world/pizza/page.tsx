import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { z } from "zod";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { BackButton, HelperBubble, TopBar } from "@/components/kids/ui";
import { SketchHead, SketchPage, SketchTop } from "@/components/sketch/SketchPage";
import sk from "@/components/sketch/sketch.module.css";
import { withoutStars } from "@/games/pizza/decor";
import { pizzaGameHtml } from "@/games/pizza/payload";
import { messagesFor } from "@/i18n";
import { homeMessagesFor } from "@/i18n/home";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { rewardsHidden } from "@/lib/calm-rewards";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { gradeGroup } from "@/lib/grade-group";
import { KidsPage } from "../../KidsPage";
import { KidsWaiting } from "../../KidsWaiting";
import { PizzaFrame } from "./PizzaFrame";

export const metadata: Metadata = { title: "Pizza Shop - Wraggies" };

async function Pizza({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const { learner } = await requireChild();
  if (!getConfig().pizzaShop) notFound();
  const topic = z.uuid().safeParse((await searchParams).topic);
  const af = toLanguage(learner.language) === "af";
  const html = await pizzaGameHtml();
  const language = toLanguage(learner.language);
  const name = af ? "Pizzawinkel" : "Pizza Shop";
  const game = html && (
    <PizzaFrame
      html={rewardsHidden() ? withoutStars(html) : html}
      topicId={topic.success ? topic.data : null}
      title={af ? "Pizzawinkel-speletjie" : "Pizza Shop game"}
    />
  );
  const notReady = af
    ? "Die speletjie is nog nie hier gereed nie."
    : "The game is not ready here yet.";
  // The same frame and Back button as every other child page, with the intelligent homepage switch.
  if (getConfig().intelligentHome)
    return (
      <SketchPage grades={gradeGroup(learner.gradeNumber)} draft={language}>
        <div lang={htmlLang(learner.language)} className="contents">
          <SketchTop
            href="/kids/home"
            label={messagesFor(learner.language).kids.back}
            draft={language}
          />
          {/* The game itself starts as high on the page as it can: no buddy above it. */}
          <SketchHead title={name} avatar={game ? undefined : learner.avatarKey} />
          {game ? (
            <div className={sk.gameFrame}>{game}</div>
          ) : (
            <section className={sk.taped}>
              <p className={sk.tapedLine}>{notReady}</p>
              <p className={sk.choices}>
                <Link href="/kids/home#subjects" className={sk.go}>
                  {homeMessagesFor(learner.language).destinations.learn}
                </Link>
              </p>
            </section>
          )}
        </div>
      </SketchPage>
    );
  return (
    <div lang={htmlLang(learner.language)} className="contents">
      <PrototypeBanner language={language} />
      <TopBar back={<BackButton href="/kids/home" label={af ? "Terug" : "Back"} />}>
        <h1 className="flex-1 text-left text-3xl leading-tight font-black text-[#1b2540]">
          {name}
        </h1>
      </TopBar>
      {game || <HelperBubble>{notReady}</HelperBubble>}
    </div>
  );
}

/** The frame is chosen per request, inside the streamed part (see /kids/calendar). */
async function Framed(props: { searchParams: Promise<{ topic?: string }> }) {
  await connection();
  return getConfig().intelligentHome ? (
    <Pizza {...props} />
  ) : (
    <KidsPage>
      <Pizza {...props} />
    </KidsPage>
  );
}

export default function PizzaPage(props: { searchParams: Promise<{ topic?: string }> }) {
  return (
    <Suspense fallback={<KidsWaiting />}>
      <Framed {...props} />
    </Suspense>
  );
}
