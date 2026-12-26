"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Alert, Button } from "@/components/ui";
import type { Language } from "@/i18n/languages";
import { linkPhoneWords } from "@/i18n/parent/link-phone";
import { createLinkCodeAction, type LinkCodeState } from "./actions";

type Child = { id: string; nickname: string };

const time = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-ZA", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Johannesburg",
  });

export function LinkPhoneForm({ kids, language = "en" }: { kids: Child[]; language?: Language }) {
  const t = linkPhoneWords(language);
  const [state, action, pending] = useActionState<LinkCodeState, FormData>(
    createLinkCodeAction,
    undefined,
  );

  if (state?.code) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-base">{t.open}</p>
        <ol className="flex list-decimal flex-col gap-1 pl-6 text-base">
          <li>{t.camera}</li>
          <li>{t.type}</li>
        </ol>
        <div
          className="mx-auto w-64 max-w-full rounded-lg border border-zinc-300 bg-white p-2"
          role="img"
          aria-label={t.qr}
          // Our own SVG, made by the qrcode library on our server from our own link.
          dangerouslySetInnerHTML={{ __html: state.qrSvg }}
        />
        <p className="text-center">
          <span className="block text-sm text-zinc-600">{t.code}</span>
          <strong data-testid="link-code" className="font-mono text-4xl tracking-wider">
            {state.code}
          </strong>
        </p>
        <Alert kind="info">{t.until(time(state.expiresAt))}</Alert>
        <Link
          href="/account"
          className="flex min-h-12 items-center justify-center rounded-lg border-2 border-zinc-400 px-4 text-lg font-semibold"
        >
          {t.done}
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-4">
      {state?.error && <Alert kind="error">{t.errors[state.error] ?? state.error}</Alert>}
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-base font-semibold">{t.who}</legend>
        <p className="text-sm text-zinc-600">{t.whoHint}</p>
        {kids.map((k) => (
          <label
            key={k.id}
            className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border-2 border-zinc-300 px-3 py-2 text-lg has-checked:border-blue-700 has-checked:bg-blue-50"
          >
            <input
              type="checkbox"
              name="childId"
              value={k.id}
              defaultChecked={kids.length === 1}
              className="size-5"
            />
            {k.nickname}
          </label>
        ))}
      </fieldset>
      <Button type="submit" disabled={pending}>
        {pending ? t.making : t.show}
      </Button>
    </form>
  );
}
