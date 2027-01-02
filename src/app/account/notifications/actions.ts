"use server";

import { redirect } from "next/navigation";
import { getDb } from "@/db/client";
import { getDeviceToken, requireChild } from "@/lib/child-session";
import { findDevice } from "@/lib/family-device";
import {
  addDevicePhone,
  addParentPhone,
  removeParentPhones,
  saveNotificationSettings,
  setDeviceNotify,
} from "@/lib/push";
import { requireParent } from "@/lib/session";

const on = (f: FormData, k: string) => f.get(k) === "on";
const text = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === "string" ? v.slice(0, 10) : "";
};

/** The parent's own choices (only their own row). */
export async function saveSettingsAction(form: FormData) {
  const parent = await requireParent();
  try {
    await saveNotificationSettings(getDb(), parent.userId, {
      testReminders: on(form, "testReminders"),
      readyCard: on(form, "readyCard"),
      helpTonight: on(form, "helpTonight"),
      answersToCheck: on(form, "answersToCheck"),
      helpTonightTime: text(form, "helpTonightTime"),
    });
  } catch {
    redirect("/account/notifications?notice=bad_time");
  }
  redirect("/account/notifications?notice=saved");
}

/** This phone allowed notifications: store its address for the signed-in parent. */
export async function addParentPhoneAction(subscription: unknown) {
  const parent = await requireParent();
  return addParentPhone(getDb(), parent.userId, subscription);
}

export async function removeParentPhoneAction(endpoint: string) {
  const parent = await requireParent();
  if (typeof endpoint !== "string" || endpoint.length > 1000) return;
  await removeParentPhones(getDb(), parent.userId, endpoint);
}

export async function removeAllParentPhonesAction() {
  const parent = await requireParent();
  await removeParentPhones(getDb(), parent.userId);
  redirect("/account/notifications?notice=all_off");
}

/** The parent switches the daily reminder on or off for one of their own child phones. */
export async function setDeviceNotifyAction(deviceId: string, form: FormData) {
  const parent = await requireParent();
  try {
    await setDeviceNotify(getDb(), parent.userId, deviceId, {
      on: on(form, "notifyOn"),
      time: text(form, "notifyTime"),
    });
  } catch {
    redirect("/account/notifications?notice=bad_time");
  }
  redirect("/account/notifications?notice=saved");
}

/**
 * On a child's phone: allow the reminder the parent switched on for this phone. Only with a
 * child logged in on this same phone.
 */
export async function addDevicePhoneAction(subscription: unknown) {
  const session = await requireChild();
  const device = await findDevice(getDb(), await getDeviceToken());
  if (!device || device.id !== session.deviceId) return false;
  return addDevicePhone(getDb(), device.id, subscription);
}
