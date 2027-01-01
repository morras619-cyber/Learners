/**
 * Notifications on the phone (Stage 47): what is due now, and sending it. Run every 15 minutes
 * by `npm run notify` (the host's ordinary scheduler starts it).
 *
 * Parents (each kind can be switched off; nothing between 20:00 and 07:00):
 * - "Answers to check" soon after a practice test with written answers is finished.
 * - At the parent's chosen time (default 17:30): calendar reminders (the days the parent chose),
 *   "Ready for Friday?" two days before a test, and "Help tonight" on study days.
 * Children's phones (only when the parent switched it on for that phone): at most one
 * reminder a day (src/i18n/reminder.ts), at the phone's time (14:00-18:30, never after 19:00),
 * only on a study day. Never a score, never "you missed", never a streak.
 *
 * Lock screens show no nickname and nothing the family typed (no event titles): subject names,
 * kinds of event and days only. Each notification is recorded before it is sent, so none is
 * sent twice. Messages are encrypted for the phone by the web-push library.
 */
import type { Db } from "@/db/client";
import { Prisma } from "@/generated/prisma/client";
import { helpTopic } from "@/exams/help-tonight";
import { upcomingReady } from "@/exams/ready";
import { dayName } from "@/exams/readiness";
import { reminderWords } from "@/i18n/reminder";
import { addDays, familyCalendar, timeInSA, todayInSA, weekdayOf } from "@/lib/calendar";
import { hasCurrentConsent } from "@/lib/consent";
import { DEFAULT_SETTINGS } from "@/lib/push";
import { activeDayKind, isHoliday, type DayKindOf } from "@/lib/day-kind";
import { availabilityFor, planFor } from "@/lib/study";
import { isOptional } from "@/lib/study-plan";

export const QUIET = { from: "20:00", until: "07:00" } as const;
/** Children's phones: never after this time. */
export const CHILD_LATEST = "19:00";
/** "Answers to check" only for tests finished in the last this-many days. */
const ANSWERS_DAYS = 2;
/** Records of what was sent are kept this long (so nothing is sent twice), then deleted. */
export const KEEP_SENT_DAYS = 30;
/** "Ready for Friday?" this many days before the test. */
export const READY_DAYS_BEFORE = 2;

export type Payload = { title: string; body: string; url: string };
export type Target = { id: string; endpoint: string; p256dh: string; auth: string };
/** Sends one message; "gone" means the phone no longer accepts them (forget its address). */
export type Sender = (to: Target, payload: Payload) => Promise<"ok" | "gone" | "error">;

export const isQuiet = (time: string) => time >= QUIET.from || time < QUIET.until;

const KIND_WORDS: Record<string, string> = {
  test: "A test",
  exam: "An exam",
  project: "A project",
  homework: "Homework",
  sport: "Sport",
  school_event: "A school event",
  other: "Something on the calendar",
};

type Due = {
  owner: { userId: string } | { familyDeviceId: string };
  kind: "test_reminder" | "ready_card" | "help_tonight" | "answers_to_check" | "child_adventure";
  ref: string;
  payload: Payload;
};

/** `dayKindOf`: holidays are not switched on yet (src/lib/day-kind.ts); tests pass them. */
type NotifyOpts = {
  allowDraftContent: boolean;
  /** The intelligent homepage has no "today's adventure": the child's reminder says so truly. */
  intelligentHome?: boolean;
  now?: Date;
  dayKindOf?: DayKindOf;
};

/** What each parent should get now. */
async function dueForParents(db: Db, now: Date, opts: NotifyOpts): Promise<Due[]> {
  const time = timeInSA(now);
  if (isQuiet(time)) return [];
  const today = todayInSA(now);
  const parents = await db.user.findMany({
    where: { pushSubscriptions: { some: {} } },
    select: { id: true, notificationPrefs: true },
  });
  const out: Due[] = [];
  for (const p of parents) {
    if (!(await hasCurrentConsent(db, p.id))) continue;
    const s = p.notificationPrefs ?? DEFAULT_SETTINGS;
    const owner = { userId: p.id };

    if (s.answersToCheck) {
      const tests = await db.practiceTest.findMany({
        where: {
          learnerProfile: { guardianLinks: { some: { userId: p.id } } },
          waitingCount: { gt: 0 },
          completedAt: { gte: new Date(now.getTime() - ANSWERS_DAYS * 86_400_000) },
        },
        select: { id: true, learnerProfileId: true },
      });
      for (const t of tests) {
        out.push({
          owner,
          kind: "answers_to_check",
          ref: t.id,
          payload: {
            title: "Answers to check",
            body: "A practice test has written answers waiting for you to mark.",
            url: `/account/children/${t.learnerProfileId}/tests/${t.id}`,
          },
        });
      }
    }

    if (time < s.helpTonightTime) continue;

    if (s.testReminders) {
      const cal = await familyCalendar(db, p.id, { days: 8, now });
      for (const r of cal.reminders) {
        const subject = r.subject?.name ? ` (${r.subject.name})` : "";
        out.push({
          owner,
          kind: "test_reminder",
          ref: `${r.id}:${r.day}`,
          payload: {
            title: "Coming up",
            body: `${KIND_WORDS[r.kind] ?? KIND_WORDS.other} ${r.day === today ? "today" : dayName(r.day, today) === "tomorrow" ? "tomorrow" : `on ${dayName(r.day, today)}`}${subject}.`,
            url: "/account/calendar",
          },
        });
      }
    }

    const needReady = s.readyCard || s.helpTonight;
    const { cards } = needReady ? await upcomingReady(db, p.id, { ...opts, now }) : { cards: [] };
    if (s.readyCard) {
      for (const c of cards.filter((x) => x.day === addDays(today, READY_DAYS_BEFORE))) {
        const n = c.topics.length;
        // Nothing to count, or not the whole test (a book, or only partly known what is in it):
        // only that there is a plan. The page behind it says what is not known.
        const counts = n > 0 && c.allCounted;
        const count = counts ? ` ${c.ready} of ${n} ${n === 1 ? "topic" : "topics"} ready.` : "";
        // "Ready" that rests partly on a parent's own marking says so here too (FD-0124).
        const marked =
          counts && c.topics.some((x) => x.markedByParent)
            ? " A parent marked some of the answers."
            : "";
        out.push({
          owner,
          kind: "ready_card",
          ref: c.eventId,
          payload: {
            title: `Ready for ${dayName(c.day, today)}?`,
            body: `${c.subjectName} ${c.kind} on ${dayName(c.day, today)}${counts ? ":" : "."}${count}${marked} See the plan.`,
            url: `/account/calendar/event/${c.eventId}/ready`,
          },
        });
      }
    }
    if (s.helpTonight) {
      // A study day for any child: a session for a test is planned today.
      const studying = await studyToday(db, p.id, today, opts, now);
      // Only where the page has something to ask: not for a book, or before the topics are known.
      const card = cards.find((c) => studying.has(c.eventId) && helpTopic(c, null) !== null);
      if (card) {
        out.push({
          owner,
          kind: "help_tonight",
          ref: today,
          payload: {
            title: "Help tonight",
            body: "Two questions to ask at supper, with the answers, are ready in the app.",
            url: `/account/calendar/event/${card.eventId}/ready`,
          },
        });
      }
    }
  }
  return out;
}

/** The tests with a study session planned today, for the parent's children. */
async function studyToday(db: Db, parentId: string, today: string, opts: NotifyOpts, now: Date) {
  const children = await db.learnerProfile.findMany({
    where: { guardianLinks: { some: { userId: parentId } } },
  });
  const out = new Set<string>();
  for (const c of children) {
    const data = await planFor(db, c, { ...opts, forParent: true, now });
    for (const d of data.plan) {
      if (d.day === today && !isOptional(d)) out.add(d.test.eventId);
    }
  }
  return out;
}

/** What children's phones should get now. */
async function dueForChildPhones(db: Db, now: Date, opts: NotifyOpts): Promise<Due[]> {
  const time = timeInSA(now);
  if (isQuiet(time) || time >= CHILD_LATEST) return [];
  const today = todayInSA(now);
  const devices = await db.familyDevice.findMany({
    where: { notifyOn: true, revokedAt: null, pushSubscriptions: { some: {} } },
    select: {
      id: true,
      userId: true,
      onlyChosen: true,
      notifyTime: true,
      children: { select: { learnerProfileId: true } },
    },
  });
  const out: Due[] = [];
  for (const d of devices) {
    if (time < d.notifyTime || !(await hasCurrentConsent(db, d.userId))) continue;
    const children = await db.learnerProfile.findMany({
      where: {
        guardianLinks: { some: { userId: d.userId } },
        ...(d.onlyChosen && { id: { in: d.children.map((c) => c.learnerProfileId) } }),
      },
    });
    let study = false;
    for (const c of children) {
      const availability = await availabilityFor(db, c.id);
      const skipped = await db.studyDay.count({
        where: { learnerProfileId: c.id, day: new Date(`${today}T00:00:00Z`), change: "skip" },
      });
      const plan = await planFor(db, c, { ...opts, forParent: false, now });
      const planned = plan.plan.some((x) => x.day === today && !isOptional(x));
      // Never a reminder in a school holiday, unless a study day is planned (LE5.18).
      const holiday = isHoliday((opts.dayKindOf ?? activeDayKind)(today));
      if (
        planned ||
        (!holiday && availability.weekdays.includes(weekdayOf(today)) && skipped === 0)
      ) {
        study = true;
        break;
      }
    }
    if (!study) continue;
    const af = children.length > 0 && children.every((c) => c.language === "af");
    out.push({
      owner: { familyDeviceId: d.id },
      kind: "child_adventure",
      ref: today,
      payload: {
        title: "Wraggies Kids",
        body: reminderWords(af ? "af" : "en", opts.intelligentHome ?? false),
        url: "/kids",
      },
    });
  }
  return out;
}

/**
 * Work out what is due, record it (so it is never sent twice) and send it to every phone of its
 * owner. Addresses that no longer work are forgotten. Returns what happened, for the log.
 */
export async function runNotifications(db: Db, send: Sender, opts: NotifyOpts) {
  const now = opts.now ?? new Date();
  await db.notificationSent.deleteMany({
    where: { sentAt: { lt: new Date(now.getTime() - KEEP_SENT_DAYS * 86_400_000) } },
  });
  const due = [
    ...(await dueForParents(db, now, opts)),
    ...(await dueForChildPhones(db, now, opts)),
  ];
  let sent = 0;
  let gone = 0;
  for (const d of due) {
    try {
      await db.notificationSent.create({
        data: { ...d.owner, kind: d.kind, ref: d.ref, sentAt: now },
      });
    } catch (e) {
      // Already sent (another run got there first): skip.
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") continue;
      throw e;
    }
    const targets = await db.pushSubscription.findMany({
      where: d.owner,
      select: { id: true, endpoint: true, p256dh: true, auth: true },
    });
    for (const t of targets) {
      const r = await send(t, d.payload);
      if (r === "ok") {
        sent++;
        await db.pushSubscription.update({ where: { id: t.id }, data: { lastSentAt: now } });
      } else if (r === "gone") {
        gone++;
        await db.pushSubscription.deleteMany({ where: { id: t.id } });
      }
    }
  }
  return { due: due.length, sent, gone };
}
