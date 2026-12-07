"use client";

import { AnimalArt } from "@/components/kids/animals/AnimalArt";
import Link from "next/link";
import { useActionState, useState } from "react";
import { Alert, Button, Field } from "@/components/ui";
import { AVATARS } from "@/lib/avatars";
import { LANGUAGES, LANGUAGE_NAMES } from "@/i18n/languages";
import { ART_FORMS, ART_FORM_NAMES, ART_FORMS_GRADE } from "@/curriculum/art-forms";
import type { FormState } from "./actions";

type Props = {
  action: (prev: FormState, form: FormData) => Promise<FormState>;
  mode: "new" | "edit";
  initial?: {
    nickname: string;
    gradeNumber: number | string;
    avatarKey: string;
    language: string;
    homeLanguage: string;
    artForms: string[];
  };
};

function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-sm font-semibold text-red-800">{message}</p> : null;
}

export function ChildForm({ action, mode, initial }: Props) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const e = state?.errors ?? {};
  const shown = state?.values ?? initial;
  return (
    <ChildFormFields
      key={JSON.stringify(state ?? null)}
      {...{ formAction, pending, mode, e, shown }}
    />
  );
}

function ChildFormFields({
  formAction,
  pending,
  mode,
  e,
  shown,
}: {
  formAction: (form: FormData) => void;
  pending: boolean;
  mode: Props["mode"];
  e: Record<string, string>;
  shown: Props["initial"];
}) {
  // The art-form choice is only shown for Grade 7 (Creative Arts is part of Life Skills before).
  const [grade, setGrade] = useState(String(shown?.gradeNumber ?? ""));
  return (
    // noValidate: our own, clearer messages are shown instead of the browser's.
    // key: React clears a form after each submit; remounting refills what was typed.
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      {Object.keys(e).length > 0 && (
        <Alert kind="error">Please fix the highlighted parts below.</Alert>
      )}

      <div className="flex flex-col gap-1">
        <Field
          label="Nickname"
          id="nickname"
          defaultValue={shown?.nickname}
          maxLength={30}
          autoComplete="off"
          hint="A first name or nickname only - no surname. Your child will see this."
          required
        />
        <FieldError message={e.nickname} />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="gradeNumber" className="text-base font-semibold">
          Grade
        </label>
        <select
          id="gradeNumber"
          name="gradeNumber"
          defaultValue={shown?.gradeNumber ?? ""}
          onChange={(ev) => setGrade(ev.target.value)}
          className="min-h-12 rounded-lg border-2 border-zinc-400 bg-white px-3 text-base"
          required
        >
          <option value="" disabled>
            Choose a grade
          </option>
          {[1, 2, 3, 4, 5, 6, 7].map((g) => (
            <option key={g} value={g}>
              Grade {g}
            </option>
          ))}
        </select>
        <FieldError message={e.gradeNumber} />
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-base font-semibold">Learning language</legend>
        <p className="text-sm text-zinc-600">
          Questions, the tutor and your child&apos;s screens use this language. You can change it
          later.
        </p>
        <div className="grid grid-cols-2 gap-2">
          {LANGUAGES.map((l) => (
            <label
              key={l}
              className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-zinc-300 text-base font-semibold has-checked:border-blue-700 has-checked:bg-blue-50"
            >
              <input
                type="radio"
                name="language"
                value={l}
                defaultChecked={(shown?.language ?? "en") === l}
                className="size-5"
              />
              {LANGUAGE_NAMES[l]}
            </label>
          ))}
        </div>
        <FieldError message={e.language} />
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-base font-semibold">Language subjects</legend>
        <p className="text-sm text-zinc-600">
          At school your child takes one Home Language and one First Additional Language. Your child
          only sees these two language subjects.
        </p>
        <div className="flex flex-col gap-2">
          {LANGUAGES.map((l) => (
            <label
              key={l}
              className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border-2 border-zinc-300 px-3 py-2 text-base has-checked:border-blue-700 has-checked:bg-blue-50"
            >
              <input
                type="radio"
                name="homeLanguage"
                value={l}
                defaultChecked={(shown?.homeLanguage ?? shown?.language ?? "en") === l}
                className="size-5 shrink-0"
              />
              <span>
                <span className="font-semibold">{LANGUAGE_NAMES[l]} Home Language</span>
                <br />
                {LANGUAGE_NAMES[l === "en" ? "af" : "en"]} First Additional Language
              </span>
            </label>
          ))}
        </div>
        <FieldError message={e.homeLanguage} />
      </fieldset>

      {grade === String(ART_FORMS_GRADE) && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-base font-semibold">Creative Arts (choose two)</legend>
          <p className="text-sm text-zinc-600">
            In Grade 7 your child takes two of the four art forms. Your child only sees these two.
          </p>
          <div className="grid grid-cols-2 gap-2">
            {ART_FORMS.map((a) => (
              <label
                key={a}
                className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border-2 border-zinc-300 px-3 text-base font-semibold has-checked:border-blue-700 has-checked:bg-blue-50"
              >
                <input
                  type="checkbox"
                  name="artForms"
                  value={a}
                  defaultChecked={shown?.artForms?.includes(a)}
                  className="size-5 shrink-0"
                />
                {ART_FORM_NAMES[a]}
              </label>
            ))}
          </div>
          <FieldError message={e.artForms} />
        </fieldset>
      )}

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-base font-semibold">Picture</legend>
        <p className="text-sm text-zinc-600">Your child taps this picture to log in.</p>
        <div className="grid grid-cols-4 gap-2">
          {AVATARS.map((a) => (
            <label
              key={a.key}
              className="flex min-h-16 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-zinc-300 has-checked:border-blue-700 has-checked:bg-blue-50"
            >
              <input
                type="radio"
                name="avatarKey"
                value={a.key}
                defaultChecked={shown?.avatarKey === a.key}
                className="sr-only"
                aria-label={a.label}
              />
              <AnimalArt animal={a.key} px={44} />
              <span className="text-xs">{a.label}</span>
            </label>
          ))}
        </div>
        <FieldError message={e.avatarKey} />
      </fieldset>

      {mode === "new" && (
        <>
          <PinFields errors={e} />
          <label className="flex items-start gap-3 text-base">
            <input type="checkbox" name="consent" className="mt-1 size-6 shrink-0" />
            <span>
              I am this child&apos;s parent or legal guardian, and I agree to Learners storing their
              nickname, grade, picture and practice results as described in the{" "}
              <Link href="/privacy" className="text-blue-700 underline" target="_blank">
                Privacy Notice
              </Link>
              .
            </span>
          </label>
          <FieldError message={e.consent} />
        </>
      )}

      <Button type="submit" disabled={pending}>
        {mode === "new" ? "Add child" : "Save changes"}
      </Button>
    </form>
  );
}

export function PinFields({ errors }: { errors: Record<string, string> }) {
  return (
    <>
      <div className="flex flex-col gap-1">
        <Field
          label="PIN (4 numbers)"
          id="pin"
          type="password"
          inputMode="numeric"
          pattern="[0-9]{4}"
          maxLength={4}
          autoComplete="new-password"
          hint="Your child types this to log in. Choose something they can remember."
          required
        />
        <FieldError message={errors.pin} />
      </div>
      <div className="flex flex-col gap-1">
        <Field
          label="Type the PIN again"
          id="pinConfirm"
          type="password"
          inputMode="numeric"
          pattern="[0-9]{4}"
          maxLength={4}
          autoComplete="new-password"
          required
        />
        <FieldError message={errors.pinConfirm} />
      </div>
    </>
  );
}

export function ResetPinForm({
  action,
}: {
  action: (prev: FormState, form: FormData) => Promise<FormState>;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      {state?.done && (
        <Alert kind="info">
          New PIN saved. The profile is unlocked and your child has been logged out.
        </Alert>
      )}
      <PinFields errors={state?.errors ?? {}} />
      <Button type="submit" disabled={pending}>
        Save new PIN
      </Button>
    </form>
  );
}
