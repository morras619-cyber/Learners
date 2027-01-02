"use server";

import { redirect } from "next/navigation";
import { getDb } from "@/db/client";
import {
  CalendarInputError,
  EVENT_KINDS,
  EventNotFoundError,
  createEvent,
  deleteEvent,
  eventInputFromForm,
  setDoneByParent,
  topicParts,
  updateEvent,
  type TopicPart,
} from "@/lib/calendar";
import { getConfig } from "@/lib/config";
import { ChildNotFoundError } from "@/lib/learners";
import { parentLanguage } from "@/lib/parent-language";
import { requireParent } from "@/lib/session";
import type { EventFormValues } from "./EventForm";

export type EventFormState =
  { errors?: Record<string, string>; error?: string; values?: EventFormValues } | undefined;

/** What was typed, sent back so the form shows it again next to the error. */
function typed(form: FormData): EventFormValues {
  const input = eventInputFromForm(form);
  const text = (k: string) => String(form.get(k) ?? "").slice(0, 100);
  return {
    kind: (EVENT_KINDS as readonly string[]).includes(text("kind")) ? input.kind : "test",
    title: text("title"),
    date: text("date"),
    startTime: text("startTime"),
    endTime: text("endTime"),
    repeatsWeeklyUntil: text("repeatsWeeklyUntil"),
    subjectCode: text("subjectCode"),
    topicIds: (input.topicIds ?? []).slice(0, 60),
    scope: text("scope"),
    parts: form
      .getAll("parts")
      .slice(0, 400)
      .map((x) => {
        const [topicId, id] = String(x).split(":");
        return { topicId, id };
      }),
    works: (input.works ?? []).slice(0, 5).map((w) => ({
      kind: w.kind,
      title: w.title.slice(0, 80),
      range: w.range,
      from: String(w.from ?? "").slice(0, 5),
      to: String(w.to ?? "").slice(0, 5),
    })),
    reminderDaysBefore: text("reminderDaysBefore"),
    alsoFor: form.getAll("alsoFor").map(String).slice(0, 10),
  };
}

function failure(e: unknown, form: FormData): EventFormState {
  if (e instanceof CalendarInputError) return { errors: e.errors, values: typed(form) };
  if (e instanceof ChildNotFoundError || e instanceof EventNotFoundError) {
    return { error: "That event or child was not found." };
  }
  throw e;
}

/** Every action checks the signed-in parent; the calendar module only touches their children. */
export async function createEventAction(
  childId: string,
  _prev: EventFormState,
  form: FormData,
): Promise<EventFormState> {
  const parent = await requireParent();
  try {
    await createEvent(getDb(), parent.userId, childId, eventInputFromForm(form), {
      allowDraftContent: getConfig().allowDraftContent,
      alsoFor: form.getAll("alsoFor").map(String),
    });
  } catch (e) {
    return failure(e, form);
  }
  redirect("/account/calendar?notice=added");
}

export async function updateEventAction(
  eventId: string,
  _prev: EventFormState,
  form: FormData,
): Promise<EventFormState> {
  const parent = await requireParent();
  try {
    await updateEvent(getDb(), parent.userId, eventId, eventInputFromForm(form), {
      allowDraftContent: getConfig().allowDraftContent,
      keepCover: form.get("cover") !== "shown",
    });
  } catch (e) {
    return failure(e, form);
  }
  redirect("/account/calendar?notice=saved");
}

/** The parts of one topic, when the parent opens them (EventForm). Only for their own child. */
export async function topicPartsAction(
  childId: string,
  topicId: string,
): Promise<TopicPart[] | null> {
  const parent = await requireParent();
  const { intelligentHome, allowDraftContent } = getConfig();
  if (!intelligentHome) return null;
  const language = await parentLanguage();
  return topicParts(
    getDb(),
    parent.userId,
    String(childId),
    String(topicId),
    allowDraftContent,
    language,
  ).catch((e) => {
    if (e instanceof ChildNotFoundError) return null;
    throw e;
  });
}

export async function deleteEventAction(eventId: string) {
  const parent = await requireParent();
  await deleteEvent(getDb(), parent.userId, eventId).catch((e) => {
    if (!(e instanceof EventNotFoundError)) throw e;
  });
  redirect("/account/calendar?notice=deleted");
}

export async function setDoneAction(eventId: string, done: boolean) {
  const parent = await requireParent();
  await setDoneByParent(getDb(), parent.userId, eventId, done).catch((e) => {
    if (!(e instanceof EventNotFoundError)) throw e;
  });
  redirect("/account/calendar");
}
