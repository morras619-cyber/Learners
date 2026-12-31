"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/db/client";
import { LANGUAGES } from "@/i18n/languages";
import { CHOOSE_HOME_LANGUAGE } from "@/i18n/parent/child-form";
import { getAuth } from "@/lib/auth";
import { ConfirmationMismatchError, deleteChild } from "@/lib/child-data";
import { setDeviceCookie } from "@/lib/child-session";
import {
  clearDeviceTries,
  createFamilyDevice,
  openProfile,
  revokeDevice,
} from "@/lib/family-device";
import {
  ChildDetailsSchema,
  ChildNotFoundError,
  createChild,
  NewPinSchema,
  resetChildPin,
  updateChild,
} from "@/lib/learners";
import {
  answerGradeYear,
  GradeYearAnswerSchema,
  GradeYearClosedError,
  gradeYearLater,
} from "@/lib/grade-year";
import { requireParent } from "@/lib/session";

export type FormState =
  | {
      errors?: Record<string, string>;
      done?: boolean;
      /** The parent opened this profile too often today (openProfileAction). */
      tooOften?: boolean;
      /** What was typed (never the PIN), so a mistake does not wipe the form. */
      values?: {
        nickname: string;
        gradeNumber: string;
        avatarKey: string;
        language: string;
        homeLanguage: string;
        artForms: string[];
      };
    }
  | undefined;

const typedDetails = (f: FormData) => ({
  nickname: field(f, "nickname"),
  gradeNumber: field(f, "gradeNumber"),
  avatarKey: field(f, "avatarKey"),
  language: field(f, "language"),
  homeLanguage: field(f, "homeLanguage"),
  artForms: f.getAll("artForms").map(String),
});

function firstErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}

const field = (f: FormData, name: string) => String(f.get(name) ?? "");
/** A field that may be left out of the form (then the saved or default value is kept). */
const optionalField = (f: FormData, name: string) => {
  const v = f.get(name);
  return v === null ? undefined : String(v);
};

/** A choice the parent did not make stays "not made" (undefined), so nothing is filled in for them. */
const toHomeLanguage = (v: string) => LANGUAGES.find((l) => l === v);

const NewChildForm = ChildDetailsSchema.and(NewPinSchema).and(
  z.object({
    // #104: the parent says it; never taken from the learning language or the page's language.
    homeLanguage: z.enum(LANGUAGES, { error: CHOOSE_HOME_LANGUAGE }),
    consent: z.literal("on", {
      error: "Please tick the box to agree to us storing your child's learning data.",
    }),
  }),
);

export async function addChildAction(_prev: FormState, form: FormData): Promise<FormState> {
  const parent = await requireParent();
  const parsed = NewChildForm.safeParse({
    nickname: field(form, "nickname"),
    gradeNumber: field(form, "gradeNumber"),
    avatarKey: field(form, "avatarKey"),
    language: field(form, "language"),
    // Left out or not a language: refused above, with one message.
    homeLanguage: toHomeLanguage(field(form, "homeLanguage")),
    artForms: form.getAll("artForms").map(String),
    pin: field(form, "pin"),
    pinConfirm: field(form, "pinConfirm"),
    consent: form.get("consent"),
  });
  if (!parsed.success) return { errors: firstErrors(parsed.error), values: typedDetails(form) };
  const { nickname, gradeNumber, avatarKey, language, homeLanguage, artForms, pin } = parsed.data;
  await createChild(getDb(), parent.userId, {
    nickname,
    gradeNumber,
    avatarKey,
    language,
    homeLanguage,
    artForms,
    pin,
    consent: true,
  });
  redirect("/account?notice=child_added");
}

export async function updateChildAction(
  childId: string,
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const parent = await requireParent();
  const parsed = ChildDetailsSchema.safeParse({
    nickname: field(form, "nickname"),
    gradeNumber: field(form, "gradeNumber"),
    avatarKey: field(form, "avatarKey"),
    language: field(form, "language"),
    homeLanguage: optionalField(form, "homeLanguage"),
    artForms: form.getAll("artForms").map(String),
  });
  if (!parsed.success) return { errors: firstErrors(parsed.error), values: typedDetails(form) };
  // Scoped to this parent's own children; another family's child is "not found".
  await updateChild(getDb(), parent.userId, childId, parsed.data);
  redirect("/account?notice=child_updated");
}

export async function resetPinAction(
  childId: string,
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const parent = await requireParent();
  const parsed = NewPinSchema.safeParse({
    pin: field(form, "pin"),
    pinConfirm: field(form, "pinConfirm"),
  });
  if (!parsed.success) return { errors: firstErrors(parsed.error) };
  await resetChildPin(getDb(), parent.userId, childId, parsed.data.pin);
  await clearDeviceTries(getDb(), parent.userId);
  return { done: true };
}

/** "Open it now" after wrong PINs: the child's PIN stays the same. At most a few times a day. */
export async function openProfileAction(childId: string): Promise<FormState> {
  const parent = await requireParent();
  if (!(await openProfile(getDb(), parent.userId, childId))) return { tooOften: true };
  revalidatePath(`/account/children/${childId}/edit`);
  return { done: true };
}

/**
 * Turn this browser into a family device: children can then log in here with their PIN.
 * The parent is logged out, so a child cannot reach the parent's account on this device.
 */
export async function setUpDeviceAction() {
  const parent = await requireParent();
  const { token } = await createFamilyDevice(getDb(), parent.userId);
  await setDeviceCookie(token);
  await getAuth().api.signOut({ headers: await headers() });
  redirect("/kids");
}

export async function removeDeviceAction(form: FormData) {
  const parent = await requireParent();
  await revokeDevice(getDb(), parent.userId, field(form, "deviceId"));
  redirect("/account?notice=device_removed");
}

/** `typed` is sent back so the box keeps what the parent typed after a mismatch. */
export type DeleteState = { message?: string; typed?: string } | undefined;

export async function deleteChildAction(
  childId: string,
  _prev: DeleteState,
  form: FormData,
): Promise<DeleteState> {
  const parent = await requireParent();
  try {
    // Scoped to this parent's own children; checks the typed name matches.
    await deleteChild(getDb(), parent.userId, childId, field(form, "confirmName"));
  } catch (e) {
    if (e instanceof ConfirmationMismatchError) {
      return {
        message: "The name does not match. Nothing was deleted.",
        typed: field(form, "confirmName").slice(0, 30),
      };
    }
    if (e instanceof ChildNotFoundError) redirect("/account");
    throw e;
  }
  redirect("/account?notice=child_deleted");
}

/**
 * The January grade question (A-CAL-2): the parent's answer for one of their own children.
 * Another family's child is "not found"; a retried or stale answer changes nothing.
 */
export async function answerGradeYearAction(childId: string, form: FormData) {
  const parent = await requireParent();
  const parsed = GradeYearAnswerSchema.safeParse({
    choice: field(form, "choice"),
    year: field(form, "year"),
    from: field(form, "from"),
    grade: optionalField(form, "grade"),
  });
  if (!parsed.success) redirect("/account?notice=grade_year_invalid");
  const done = await answerGradeYear(getDb(), parent.userId, childId, parsed.data).catch((e) => {
    if (e instanceof GradeYearClosedError) return "closed" as const;
    // Another family's child, or one that no longer exists: back to the account, as on delete.
    if (e instanceof ChildNotFoundError) return "missing" as const;
    throw e;
  });
  if (done === "missing") redirect("/account");
  redirect(
    done === "closed"
      ? "/account?notice=grade_year_closed"
      : done.status === "unchanged"
        ? "/account?notice=grade_year_unchanged"
        : parsed.data.choice === "finished"
          ? "/account?notice=grade_year_finished"
          : "/account?notice=grade_year_saved",
  );
}

/** "Ask me later" on the January grade question. */
export async function gradeYearLaterAction(childId: string) {
  const parent = await requireParent();
  await gradeYearLater(getDb(), parent.userId, childId).catch((e) => {
    if (!(e instanceof GradeYearClosedError) && !(e instanceof ChildNotFoundError)) throw e;
  });
  redirect("/account?notice=grade_year_later");
}
