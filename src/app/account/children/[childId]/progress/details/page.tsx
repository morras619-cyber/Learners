import type { Metadata } from "next";
import { Suspense } from "react";
import { Page } from "@/components/ui";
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
    <Page title={overviewWords(language).detail} lang={htmlLang(language)}>
      <ProgressDetails {...view} />
    </Page>
  );
}

export default function ProgressDetailsPage(props: Props) {
  return (
    <Suspense
      fallback={
        <Page title="Wraggies">
          <p>
            Loading... <span lang="af-ZA">Laai tans...</span>
          </p>
        </Page>
      }
    >
      <Details {...props} />
    </Suspense>
  );
}
