import type { Metadata } from "next";
import { Suspense } from "react";
import { ParentPage, ParentWaiting } from "@/components/parent/ParentPage";
import { htmlLang } from "@/i18n/languages";
import { parentLanguage } from "@/lib/parent-language";
import { overviewWords } from "../overview-words";
import { progressPage } from "../progress-data";
import { ProgressDetails } from "../ProgressDetails";

type Props = PageProps<"/account/children/[childId]/progress/details">;

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const language = await parentLanguage((await searchParams).lang);
  return { title: `${overviewWords(language).detail} - Wraggies` };
}

async function Details({ params, searchParams }: Props) {
  const { language, view } = await progressPage(params, searchParams);
  return (
    <ParentPage lang={htmlLang(language)}>
      <ProgressDetails {...view} />
    </ParentPage>
  );
}

export default function ProgressDetailsPage(props: Props) {
  return (
    <Suspense fallback={<ParentWaiting />}>
      <Details {...props} />
    </Suspense>
  );
}
