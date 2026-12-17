/**
 * Notifications on the phone (Stage 47): which phones may get them, and the parent's choices.
 *
 * - A phone gives us a delivery address and two keys when the person allows notifications
 *   (standard web push). We store those, linked to the parent's account, or to a linked child
 *   phone (never to a child). Nothing else about the phone is stored.
 * - Children's phones get notifications only when the parent switched them on for that phone.
 * - Every change is scoped to the signed-in parent (or, on a child's phone, to that phone), and
 *   switching on or off is written to the audit log.
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import { audit } from "./audit";

const Key = (min: number, max: number) =>
  z
    .string()
    .regex(/^[A-Za-z0-9_-]+$/)
    .min(min)
    .max(max);

/** What the phone's browser gives us (PushSubscription.toJSON()). */
export const SubscriptionInput = z.object({
  endpoint: z.url({ protocol: /^https$/ }).max(1000),
  keys: z.object({ p256dh: Key(80, 100), auth: Key(16, 32) }),
});

const Time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

export const SettingsInput = z.object({
  testReminders: z.boolean(),
  readyCard: z.boolean(),
  helpTonight: z.boolean(),
  answersToCheck: z.boolean(),
  helpTonightTime: Time.refine((t) => t >= "07:00" && t <= "19:30", {
    error: "Choose a time between 07:00 and 19:30.",
  }),
});
export type NotificationChoices = z.infer<typeof SettingsInput>;

export const DEFAULT_SETTINGS: NotificationChoices = {
  testReminders: true,
  readyCard: true,
  helpTonight: true,
  answersToCheck: true,
  helpTonightTime: "17:30",
};

export const DeviceNotifyInput = z.object({
  on: z.boolean(),
  time: Time.refine((t) => t >= "14:00" && t <= "18:30", {
    error: "Choose a time between 14:00 and 18:30.",
  }),
});

// ─── Parent ───

export async function notificationSettings(db: Db, parentId: string) {
  const row = await db.notificationSettings.findUnique({ where: { userId: parentId } });
  const phones = await db.pushSubscription.count({ where: { userId: parentId } });
  return { ...(row ?? DEFAULT_SETTINGS), phones };
}

export async function saveNotificationSettings(
  db: Db,
  parentId: string,
  input: z.input<typeof SettingsInput>,
) {
  const v = SettingsInput.parse(input);
  await db.notificationSettings.upsert({
    where: { userId: parentId },
    create: { userId: parentId, ...v },
    update: v,
  });
}

/** This phone may now get the parent's notifications. A known address moves to this owner. */
export async function addParentPhone(db: Db, parentId: string, input: unknown) {
  const v = SubscriptionInput.safeParse(input);
  if (!v.success) return false;
  await db.pushSubscription.upsert({
    where: { endpoint: v.data.endpoint },
    create: { endpoint: v.data.endpoint, ...v.data.keys, userId: parentId },
    update: { ...v.data.keys, userId: parentId, familyDeviceId: null },
  });
  await audit(db, {
    action: "notifications.on",
    actorType: "parent",
    actorUserId: parentId,
    targetType: "user",
    targetId: parentId,
  });
  return true;
}

/** Stop notifications to one of the parent's phones (by its address), or to all of them. */
export async function removeParentPhones(db: Db, parentId: string, endpoint?: string) {
  const { count } = await db.pushSubscription.deleteMany({
    where: { userId: parentId, ...(endpoint !== undefined && { endpoint }) },
  });
  if (count > 0) {
    await audit(db, {
      action: "notifications.off",
      actorType: "parent",
      actorUserId: parentId,
      targetType: "user",
      targetId: parentId,
    });
  }
  return count;
}

/** The parent switches "Time for today's adventure!" on or off for one of their child phones. */
export async function setDeviceNotify(
  db: Db,
  parentId: string,
  deviceId: string,
  input: z.input<typeof DeviceNotifyInput>,
) {
  if (!z.uuid().safeParse(deviceId).success) return false;
  const v = DeviceNotifyInput.parse(input);
  const { count } = await db.familyDevice.updateMany({
    where: { id: deviceId, userId: parentId, revokedAt: null },
    data: { notifyOn: v.on, notifyTime: v.time },
  });
  if (count === 0) return false;
  // Switched off: the phone's delivery address is no longer needed.
  if (!v.on) await db.pushSubscription.deleteMany({ where: { familyDeviceId: deviceId } });
  await audit(db, {
    action: v.on ? "notifications.on" : "notifications.off",
    actorType: "parent",
    actorUserId: parentId,
    targetType: "family_device",
    targetId: deviceId,
  });
  return true;
}

// ─── A child's phone ───

/** On a child's phone the parent switched on: may this phone ask for notifications? */
export async function deviceMayNotify(db: Db, deviceId: string) {
  const d = await db.familyDevice.findUnique({
    where: { id: deviceId },
    select: { notifyOn: true, revokedAt: true, _count: { select: { pushSubscriptions: true } } },
  });
  if (!d || d.revokedAt || !d.notifyOn) return null;
  return { subscribed: d._count.pushSubscriptions > 0 };
}

/** The child's phone allowed notifications (only when its parent switched them on). */
export async function addDevicePhone(db: Db, deviceId: string, input: unknown) {
  const v = SubscriptionInput.safeParse(input);
  if (!v.success || !(await deviceMayNotify(db, deviceId))) return false;
  await db.pushSubscription.upsert({
    where: { endpoint: v.data.endpoint },
    create: { endpoint: v.data.endpoint, ...v.data.keys, familyDeviceId: deviceId },
    update: { ...v.data.keys, familyDeviceId: deviceId, userId: null },
  });
  return true;
}
