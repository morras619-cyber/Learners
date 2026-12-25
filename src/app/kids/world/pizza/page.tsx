import type { Metadata } from "next";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { BackButton, HelperBubble, TopBar } from "@/components/kids/ui";
import { withoutDecor } from "@/games/pizza/decor";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { rewardsHidden } from "@/lib/calm-rewards";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { KidsPage } from "../../KidsPage";
import { PizzaFrame } from "./PizzaFrame";

export const metadata: Metadata = { title: "Pizza Shop - Wraggies" };

// The prepared game (scripts/prepare-pizza-preview.py). Read only when this page is opened, so
// no other page carries its weight.
async function gameHtml() {
  try {
    const file = path.join(process.cwd(), "mobile", "pizzaShopPreviewPayload.json");
    const { html } = JSON.parse(await readFile(file, "utf8")) as { html: unknown };
    return typeof html === "string" && html.length > 1000 ? html : null;
  } catch {
    return null;
  }
}

async function Pizza({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const { learner } = await requireChild();
  if (!getConfig().pizzaShop) notFound();
  const topic = z.uuid().safeParse((await searchParams).topic);
  const af = toLanguage(learner.language) === "af";
  const html = await gameHtml();
  return (
    <div lang={htmlLang(learner.language)} className="contents">
      <PrototypeBanner language={toLanguage(learner.language)} />
      <TopBar back={<BackButton href="/kids/home" label={af ? "Terug" : "Back"} />}>
        <h1 className="flex-1 text-left text-3xl leading-tight font-black text-[#1b2540]">
          {af ? "Pizzawinkel" : "Pizza Shop"}
        </h1>
      </TopBar>
      {html ? (
        <PizzaFrame
          html={rewardsHidden() ? withoutDecor(html) : html}
          topicId={topic.success ? topic.data : null}
          title={af ? "Pizzawinkel-speletjie" : "Pizza Shop game"}
        />
      ) : (
        <HelperBubble>
          {af ? "Die speletjie is nog nie hier gereed nie." : "The game is not ready here yet."}
        </HelperBubble>
      )}
    </div>
  );
}

export default function PizzaPage(props: { searchParams: Promise<{ topic?: string }> }) {
  return (
    <KidsPage>
      <Suspense fallback={<p className="text-xl">Loading...</p>}>
        <Pizza {...props} />
      </Suspense>
    </KidsPage>
  );
}
