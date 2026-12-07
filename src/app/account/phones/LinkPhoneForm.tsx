"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Alert, Button } from "@/components/ui";
import { createLinkCodeAction, type LinkCodeState } from "./actions";

type Child = { id: string; nickname: string };

const time = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-ZA", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Johannesburg",
  });

export function LinkPhoneForm({ kids }: { kids: Child[] }) {
  const [state, action, pending] = useActionState<LinkCodeState, FormData>(
    createLinkCodeAction,
    undefined,
  );

  if (state?.code) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-base">
          On your child&apos;s phone, open the Learners Kids page and either:
        </p>
        <ol className="flex list-decimal flex-col gap-1 pl-6 text-base">
          <li>point the phone&apos;s camera at this QR code and open the link, or</li>
          <li>tap &quot;I have a code&quot; and type the code below.</li>
        </ol>
        <div
          className="mx-auto w-64 max-w-full rounded-lg border border-zinc-300 bg-white p-2"
          role="img"
          aria-label="QR code that links your child's phone"
          // Our own SVG, made by the qrcode library on our server from our own link.
          dangerouslySetInnerHTML={{ __html: state.qrSvg }}
        />
        <p className="text-center">
          <span className="block text-sm text-zinc-600">Code</span>
          <strong data-testid="link-code" className="font-mono text-4xl tracking-wider">
            {state.code}
          </strong>
        </p>
        <Alert kind="info">
          The code works once, until {time(state.expiresAt)}. Only show it to your child. Their
          phone will show only the children you ticked.
        </Alert>
        <Link
          href="/account"
          className="flex min-h-12 items-center justify-center rounded-lg border-2 border-zinc-400 px-4 text-lg font-semibold"
        >
          Done
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-4">
      {state?.error && <Alert kind="error">{state.error}</Alert>}
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-base font-semibold">Who will use this phone?</legend>
        <p className="text-sm text-zinc-600">
          Tick one child for their own phone, or several for a shared tablet.
        </p>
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
        {pending ? "Making the code..." : "Show the code"}
      </Button>
    </form>
  );
}
