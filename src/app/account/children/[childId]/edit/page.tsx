import { ParentLoading } from "@/components/parent/ParentPage";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { InLanguage, ParentText, parentTitle } from "@/components/ParentLanguage";
import { Alert, Page } from "@/components/ui";
import { getDb } from "@/db/client";
import { childFormWords } from "@/i18n/parent/child-form";
import { pinWords } from "@/i18n/pin-words";
import { locksThisWeek, minutesLeft } from "@/lib/family-device";
import { ChildNotFoundError, getChild } from "@/lib/learners";
import { parentLanguage } from "@/lib/parent-language";
import { requireParent } from "@/lib/session";
import { openProfileAction, resetPinAction, updateChildAction } from "../../actions";
import { ChildForm, OpenProfileForm, ResetPinForm } from "../../ChildForm";

export const generateMetadata = () => parentTitle((w) => w.titles.childProfile);

async function EditChild({ params }: { params: Promise<{ childId: string }> }) {
  const parent = await requireParent();
  const { childId } = await params;
  // Only this parent's own children can be opened; anything else is "not found".
  const child = await getChild(getDb(), parent.userId, childId).catch((e) => {
    if (e instanceof ChildNotFoundError) notFound();
    throw e;
  });
  const language = await parentLanguage();
  const t = childFormWords(language);
  const locks = await locksThisWeek(getDb(), parent.userId, child.id);
  return (
    <InLanguage language={language}>
      <ChildForm
        action={updateChildAction.bind(null, child.id)}
        mode="edit"
        initial={child}
        language={language}
      />
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">{t.changePin}</h2>
        <OpenProfileForm
          action={openProfileAction.bind(null, child.id)}
          nickname={child.nickname}
          minutes={minutesLeft(child.pinLockedUntil)}
          language={language}
        />
        {locks > 1 && (
          <Alert kind="info">{pinWords(language).parent.often(child.nickname, locks)}</Alert>
        )}
        <ResetPinForm action={resetPinAction.bind(null, child.id)} language={language} />
      </section>
    </InLanguage>
  );
}

async function BackLink({ params }: { params: Promise<{ childId: string }> }) {
  const { childId } = await params;
  const language = await parentLanguage();
  return (
    <Link href={`/account/children/${childId}`} className="min-h-12 text-blue-700 underline">
      <InLanguage language={language}>{childFormWords(language).back}</InLanguage>
    </Link>
  );
}

export default function ChildPage({ params }: PageProps<"/account/children/[childId]/edit">) {
  return (
    <Page title={<ParentText of={(w) => w.titles.childProfile} />}>
      <Suspense fallback={<ParentLoading />}>
        <EditChild params={params} />
      </Suspense>
      <Suspense>
        <BackLink params={params} />
      </Suspense>
    </Page>
  );
}
