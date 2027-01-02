"use client";

import { useActionState } from "react";
import { BTN_PRIMARY } from "@/components/kids/ui";
import sk from "@/components/sketch/sketch.module.css";
import { linkPhoneAction, type LinkState } from "./actions";

/** Before a child is chosen we do not know their language: everything is in both. */
const MESSAGES = {
  badCode: [
    "That code does not work. Check it, or ask your grown-up for a new one.",
    "Dié kode werk nie. Kyk weer, of vra jou grootmens vir 'n nuwe een.",
  ],
  busy: [
    "Please wait a few minutes and try again.",
    "Wag asseblief 'n paar minute en probeer weer.",
  ],
} as const;

export function LinkForm({
  code,
  sketch = false,
}: {
  code: string;
  /** The one learner look (intelligent homepage switch); behaviour is the same. */
  sketch?: boolean;
}) {
  const [state, action, pending] = useActionState<LinkState, FormData>(linkPhoneAction, undefined);
  return (
    <form action={action} className="flex w-full flex-col gap-4">
      {state?.message && (
        <div role="alert" className="rounded-2xl bg-amber-100 p-4 text-left text-lg font-bold">
          <p>{MESSAGES[state.message][0]}</p>
          <p lang="af" className="text-zinc-700">
            {MESSAGES[state.message][1]}
          </p>
        </div>
      )}
      <label className="flex flex-col gap-2 text-left text-xl font-bold">
        <span>
          Code <span lang="af">/ Kode</span>
        </span>
        <input
          name="code"
          defaultValue={state?.typed ?? code}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={20}
          placeholder="ABCDE-FGHJK"
          className={
            sketch
              ? sk.codeInput
              : "min-h-16 rounded-2xl border-2 border-zinc-400 bg-white px-4 text-center font-mono text-3xl tracking-wider uppercase"
          }
        />
      </label>
      <button type="submit" disabled={pending} className={sketch ? sk.check : BTN_PRIMARY}>
        {pending ? "..." : "Link this phone"}
      </button>
      <p
        lang="af"
        className={sketch ? `${sk.both} text-center` : "-mt-2 text-lg font-bold text-zinc-600"}
      >
        Koppel hierdie foon
      </p>
    </form>
  );
}
