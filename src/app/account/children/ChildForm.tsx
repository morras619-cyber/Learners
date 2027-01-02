"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Alert, Button, Field } from "@/components/ui";
import { LANGUAGES, LANGUAGE_NAMES, type Language } from "@/i18n/languages";
import { parentWords } from "@/i18n/parent";
import { childFormWords } from "@/i18n/parent/child-form";
import { pinWords } from "@/i18n/pin-words";
import { ART_FORMS, ART_FORM_NAMES, ART_FORMS_GRADE } from "@/curriculum/art-forms";
import type { FormState } from "./actions";
import { BuddyPicker } from "./BuddyPicker";

type Props = {
  action: (prev: FormState, form: FormData) => Promise<FormState>;
  mode: "new" | "edit";
  language?: Language;
  initial?: {
    nickname: string;
    gradeNumber: number | string;
    avatarKey: string;
    language: string;
    homeLanguage: string;
    artForms: string[];
  };
};

/** The server says what is wrong in English; shown in the parent's language where we have it. */
function FieldError({
  id,
  message,
  language,
}: {
  id?: string;
  message?: string;
  language: Language;
}) {
  if (!message) return null;
  const text = childFormWords(language).errors[message] ?? message;
  return (
    <p id={id} className="text-sm font-semibold text-red-800">
      {text}
    </p>
  );
}

export function ChildForm({ action, mode, initial, language = "en" }: Props) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const e = state?.errors ?? {};
  const shown = state?.values ?? initial;
  return (
    <ChildFormFields
      key={JSON.stringify(state ?? null)}
      {...{ formAction, pending, mode, e, shown, language }}
    />
  );
}

function ChildFormFields({
  formAction,
  pending,
  mode,
  e,
  shown,
  language,
}: {
  formAction: (form: FormData) => void;
  pending: boolean;
  mode: Props["mode"];
  e: Record<string, string>;
  shown: Props["initial"];
  language: Language;
}) {
  const t = childFormWords(language);
  const englishOnly = parentWords(language).englishOnly;
  // The art-form choice is only shown for Grade 7 (Creative Arts is part of Life Skills before).
  const [grade, setGrade] = useState(String(shown?.gradeNumber ?? ""));
  return (
    // noValidate: our own, clearer messages are shown instead of the browser's.
    // key: React clears a form after each submit; remounting refills what was typed.
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      {Object.keys(e).length > 0 && <Alert kind="error">{t.fix}</Alert>}

      <div className="flex flex-col gap-1">
        <Field
          label={t.nickname}
          id="nickname"
          defaultValue={shown?.nickname}
          maxLength={30}
          autoComplete="off"
          hint={t.nicknameHint}
          required
        />
        <FieldError message={e.nickname} language={language} />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="gradeNumber" className="text-base font-semibold">
          {t.grade}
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
            {t.chooseGrade}
          </option>
          {[1, 2, 3, 4, 5, 6, 7].map((g) => (
            <option key={g} value={g}>
              {t.gradeN(g)}
            </option>
          ))}
        </select>
        <FieldError message={e.gradeNumber} language={language} />
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-base font-semibold">{t.learningLanguage}</legend>
        <p className="text-sm text-zinc-600">{t.learningLanguageHint}</p>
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
        <FieldError message={e.language} language={language} />
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-base font-semibold">{t.subjects}</legend>
        <p className="text-sm text-zinc-600">{t.subjectsHint}</p>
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
                // #104: nothing is chosen for the parent of a new child.
                defaultChecked={shown?.homeLanguage === l}
                required
                aria-describedby={e.homeLanguage ? "homeLanguage-error" : undefined}
                className="size-5 shrink-0"
              />
              <span>
                <span className="font-semibold">{t.home[l]}</span>
                <br />
                {t.additional[l === "en" ? "af" : "en"]}
              </span>
            </label>
          ))}
        </div>
        <FieldError id="homeLanguage-error" message={e.homeLanguage} language={language} />
      </fieldset>

      {grade === String(ART_FORMS_GRADE) && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-base font-semibold">{t.arts}</legend>
          <p className="text-sm text-zinc-600">{t.artsHint}</p>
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
                {language === "af" ? parentWords(language).child.artNames[a] : ART_FORM_NAMES[a]}
              </label>
            ))}
          </div>
          <FieldError message={e.artForms} language={language} />
        </fieldset>
      )}

      <BuddyPicker initial={shown?.avatarKey} error={e.avatarKey} language={language} />

      {mode === "new" && (
        <>
          <PinFields errors={e} language={language} />
          {/* The consent sentence stays English until a lawyer has checked an Afrikaans one. */}
          {englishOnly && <p className="text-sm text-zinc-700">{englishOnly}</p>}
          <label className="flex items-start gap-3 text-base">
            <input type="checkbox" name="consent" className="mt-1 size-6 shrink-0" />
            <span lang={englishOnly ? "en-ZA" : undefined}>
              I am this child&apos;s parent or legal guardian, and I agree to Wraggies storing their
              nickname, grade, picture and practice results as described in the{" "}
              <Link href="/privacy" className="text-blue-700 underline" target="_blank">
                Privacy Notice
              </Link>
              .
            </span>
          </label>
          <FieldError message={e.consent} language={language} />
        </>
      )}

      <Button type="submit" disabled={pending}>
        {mode === "new" ? t.add : t.save}
      </Button>
    </form>
  );
}

export function PinFields({
  errors,
  language = "en",
}: {
  errors: Record<string, string>;
  language?: Language;
}) {
  const t = childFormWords(language);
  return (
    <>
      <div className="flex flex-col gap-1">
        <Field
          label={t.pin}
          id="pin"
          type="password"
          inputMode="numeric"
          pattern="[0-9]{4}"
          maxLength={4}
          autoComplete="new-password"
          hint={t.pinHint}
          required
        />
        <FieldError message={errors.pin} language={language} />
      </div>
      <div className="flex flex-col gap-1">
        <Field
          label={t.pinAgain}
          id="pinConfirm"
          type="password"
          inputMode="numeric"
          pattern="[0-9]{4}"
          maxLength={4}
          autoComplete="new-password"
          required
        />
        <FieldError message={errors.pinConfirm} language={language} />
      </div>
    </>
  );
}

/** After too many wrong PINs: how long it is still closed, and the button that opens it now. */
export function OpenProfileForm({
  action,
  nickname,
  minutes,
  language = "en",
}: {
  action: () => Promise<FormState>;
  nickname: string;
  /** Null when the profile is open. */
  minutes: number | null;
  language?: Language;
}) {
  const w = pinWords(language);
  const [state, formAction, pending] = useActionState(action, undefined);
  if (!minutes) return state?.done ? <Alert kind="info">{w.parent.opened(nickname)}</Alert> : null;
  return (
    <form action={formAction} className="flex flex-col gap-3">
      <Alert kind="error">{w.parent.closed(nickname, w.time(minutes))}</Alert>
      {state?.tooOften ? (
        <Alert kind="info">{w.parent.tooOften}</Alert>
      ) : (
        <Button type="submit" disabled={pending}>
          {w.parent.open}
        </Button>
      )}
    </form>
  );
}

export function ResetPinForm({
  action,
  language = "en",
}: {
  action: (prev: FormState, form: FormData) => Promise<FormState>;
  language?: Language;
}) {
  const t = childFormWords(language);
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      {state?.done && <Alert kind="info">{t.pinSaved}</Alert>}
      <PinFields errors={state?.errors ?? {}} language={language} />
      <Button type="submit" disabled={pending}>
        {t.savePin}
      </Button>
    </form>
  );
}
