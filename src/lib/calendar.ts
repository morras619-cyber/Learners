/**
 * The family calendar (Stage 31b): tests, exams, projects, homework, sport, school events.
 *
 * - Parents add, change and delete events. Every parent function takes the signed-in parent's
 *   ID and only touches events of that parent's own children; anything else is "not found".
 * - Children only see their own events and can only tick "done" on their own homework and
 *   projects. They never type anything.
 * - The title is free text, typed by a parent: at most 60 characters, no email address or phone
 *   number. So is the name of a prescribed book, story, play or poem (at most 80, #176).
 * - What a test covers (#176): the parent says how sure that is, may tick only some parts of a
 *   topic, and may name up to five prescribed works in a language test. Checked on every write.
 *   Not answered stays "not answered": it is never read as confirmed.
 * - Dates are South African calendar days ("YYYY-MM-DD"). Sport, school events and "other"
 *   can repeat weekly for up to a year.
 * - Events are deleted 3 months after their date (or their last repeat); the retention period
 *   is for a lawyer to confirm (docs/specs/stage-31-calendar-and-exam-preparation.md).
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import {
  learnerOptions,
  namesForParent,
  subjectsForGrade,
  topicFilter,
  topicsForSubject,
} from "@/curriculum/browse";
import { visibleStatuses } from "@/curriculum/status";
import { getChild, ChildNotFoundError } from "./learners";

export const EVENT_KINDS = [
  "test",
  "exam",
  "project",
  "homework",
  "sport",
  "school_event",
  "other",
] as const;
export type EventKind = (typeof EVENT_KINDS)[number];

/** School work: has a subject. */
export const SCHOOL_KINDS: readonly EventKind[] = ["test", "exam", "project", "homework"];
/** Has topics from the curriculum (and needs a subject). */
export const TOPIC_KINDS: readonly EventKind[] = ["test", "exam"];
/** Can be ticked "done". */
export const DONE_KINDS: readonly EventKind[] = ["project", "homework"];
/** Can repeat weekly. */
export const REPEAT_KINDS: readonly EventKind[] = ["sport", "school_event", "other"];
export const REMINDER_DAYS = [1, 2, 7] as const;

/** How sure the parent is of what the test covers. */
export const SCOPES = ["confirmed", "partly", "unknown"] as const;
export type Scope = (typeof SCOPES)[number];
/** Prescribed works: only in a test or exam of a language. */
export const WORK_KINDS = ["novel", "short_story", "drama", "folktale", "poem", "other"] as const;
export type WorkKind = (typeof WORK_KINDS)[number];
export const WORK_RANGES = ["all", "chapters", "pages"] as const;
export type WorkRange = (typeof WORK_RANGES)[number];
export const WORKS_MAX = 5;
export const WORK_TITLE_MAX = 80;
export const isLanguageSubject = (code: string) => /^(ENG|AFR)(HL|FAL)$/.test(code);
export type Work = {
  kind: WorkKind;
  title: string;
  range: WorkRange;
  from: number | null;
  to: number | null;
};

export const KIND_NAMES: Record<EventKind, string> = {
  test: "Test",
  exam: "Exam",
  project: "Project or assignment",
  homework: "Homework",
  sport: "Sport",
  school_event: "School event",
  other: "Other",
};

/** Events are removed this many days after their (last) date. */
export const KEEP_DAYS_AFTER = 92;
/** How far back and ahead a new date may be. */
const MAX_DAYS_BACK = 31;
const MAX_DAYS_AHEAD = 731;

// ─── Days ───

const SA_DAY = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Africa/Johannesburg",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
/** "HH:MM" in South Africa (no summer time). */
export const timeInSA = (now: Date) =>
  new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Africa/Johannesburg",
  }).format(now);

/** Today's date in South Africa, "YYYY-MM-DD". */
export const todayInSA = (now = new Date()) => SA_DAY.format(now);
export const dayToDate = (day: string) => new Date(`${day}T00:00:00.000Z`);
export const dateToDay = (d: Date) => d.toISOString().slice(0, 10);
/** The moment a South African day starts (midnight SAST, UTC+2, no daylight saving). Use this,
 * not dayToDate, when comparing a day with a moment such as answeredAt. */
export const saDayStart = (day: string) => new Date(`${day}T00:00:00+02:00`);
export const addDays = (day: string, n: number) =>
  dateToDay(new Date(dayToDate(day).getTime() + n * 86_400_000));
export const daysBetween = (from: string, to: string) =>
  Math.round((dayToDate(to).getTime() - dayToDate(from).getTime()) / 86_400_000);
/** 1 = Monday ... 7 = Sunday. */
export const weekdayOf = (day: string) => ((dayToDate(day).getUTCDay() + 6) % 7) + 1;
/** The Monday of the day's week. */
export const mondayOf = (day: string) => addDays(day, 1 - weekdayOf(day));

const Day = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, { error: "Please choose a date." })
  .refine((d) => !Number.isNaN(dayToDate(d).getTime()) && dateToDay(dayToDate(d)) === d, {
    error: "Please choose a date.",
  });
const Time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, { error: "Please choose a time." });
const blankToUndefined = (v: unknown) => (v === "" || v === null ? undefined : v);

/** Nine or more digits in a row, with or without spaces, dots, dashes or brackets between them. */
const phoneNumber = (t: string) =>
  /\d[\d ]{6,}\d/.test(t) ||
  (t.match(/\d[\d ().\-/]*\d/g) ?? []).some((x) => x.replace(/\D/g, "").length >= 9);

/** One line and no contact details: the only free text is typed by a parent. */
const plainLine = (s: z.ZodString) =>
  s
    .refine((t) => !/[\r\n\t]/.test(t), { error: "Please keep it to one line." })
    .refine((t) => !t.includes("@") && !phoneNumber(t), {
      error: "Please leave out email addresses and phone numbers.",
    });
export const TitleSchema = plainLine(
  z
    .string()
    .trim()
    .min(1, { error: "Please give it a short name, for example 'Project A' or 'Rugby'." })
    .max(60, { error: "Please keep it to 60 letters or fewer." }),
);

const WHERE = "Please fill in the first and the last chapter or page.";
const Place = z.preprocess(
  (v) => (blankToUndefined(v) === undefined ? null : Number(v)),
  z.number({ error: WHERE }).int({ error: WHERE }).min(1, { error: WHERE }).max(2000).nullable(),
);
const WorkSchema = z
  .object({
    kind: z.enum(WORK_KINDS),
    title: plainLine(
      z
        .string()
        .trim()
        .min(1, { error: "Please fill in the name of the book, story, play or poem." })
        .max(WORK_TITLE_MAX, { error: "Please keep it to 80 letters or fewer." }),
    ),
    range: z.enum(WORK_RANGES),
    from: Place.default(null),
    to: Place.default(null),
  })
  .superRefine((w, ctx) => {
    const issue = (message: string) => ctx.addIssue({ code: "custom", message });
    if (w.range === "all") return;
    if (w.from === null || w.to === null) issue(WHERE);
    else if (w.to < w.from) issue("The last chapter or page must not be before the first.");
  })
  // The whole work has no first and last page, whatever was typed before.
  .transform((w) => (w.range === "all" ? { ...w, from: null, to: null } : w));

export const EventInputSchema = z
  .object({
    kind: z.enum(EVENT_KINDS, { error: "Please choose what kind of event it is." }),
    title: TitleSchema,
    date: Day,
    startTime: z.preprocess(blankToUndefined, Time.optional()),
    endTime: z.preprocess(blankToUndefined, Time.optional()),
    repeatsWeeklyUntil: z.preprocess(blankToUndefined, Day.optional()),
    subjectCode: z.preprocess(blankToUndefined, z.string().max(20).optional()),
    topicIds: z.array(z.uuid()).max(60).default([]),
    scope: z.preprocess(blankToUndefined, z.enum(SCOPES).optional()),
    /** Only these parts of the ticked topics. A topic without parts here is the whole topic. */
    partIds: z.array(z.uuid()).max(400).default([]),
    works: z
      .array(WorkSchema)
      .max(WORKS_MAX, { error: "At most five books, stories, plays or poems for one test." })
      .default([]),
    reminderDaysBefore: z.preprocess(
      (v) => (blankToUndefined(v) === undefined ? undefined : Number(v)),
      z.union([z.literal(1), z.literal(2), z.literal(7)]).optional(),
    ),
  })
  .superRefine((v, ctx) => {
    const issue = (path: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message });
    if (v.endTime && !v.startTime) issue("endTime", "Please add a start time too.");
    if (v.endTime && v.startTime && v.endTime <= v.startTime) {
      issue("endTime", "The end time must be after the start time.");
    }
    if (v.repeatsWeeklyUntil) {
      if (!REPEAT_KINDS.includes(v.kind)) {
        issue("repeatsWeeklyUntil", "Only sport, school events and 'other' can repeat.");
      } else if (v.repeatsWeeklyUntil <= v.date) {
        issue("repeatsWeeklyUntil", "The last week must be after the first date.");
      } else if (daysBetween(v.date, v.repeatsWeeklyUntil) > 366) {
        issue("repeatsWeeklyUntil", "Repeats can last at most a year.");
      }
    }
    if (v.subjectCode && !SCHOOL_KINDS.includes(v.kind)) {
      issue("subjectCode", "Only tests, exams, projects and homework have a subject.");
    }
    if (TOPIC_KINDS.includes(v.kind) && !v.subjectCode) {
      issue("subjectCode", "Please choose the subject.");
    }
    if (v.topicIds.length > 0 && !TOPIC_KINDS.includes(v.kind)) {
      issue("topicIds", "Only tests and exams have topics.");
    }
    if (v.scope && !TOPIC_KINDS.includes(v.kind)) {
      issue("scope", "Only tests and exams have topics.");
    }
    if (v.works.length > 0 && !(TOPIC_KINDS.includes(v.kind) && isLanguage(v.subjectCode))) {
      issue("works", "Only a test or exam in a language has a book, story, play or poem.");
    }
    if (v.scope === "unknown" && v.topicIds.length + v.works.length > 0) {
      issue("scope", "If you know some of it, please choose 'Only partly'.");
    }
    if (
      (v.scope === "confirmed" || v.scope === "partly") &&
      !(v.topicIds.length || v.works.length)
    ) {
      issue("scope", "Please tick at least one topic, or choose 'Not yet'.");
    }
  });
const isLanguage = (code?: string) => !!code && isLanguageSubject(code);
export type EventInput = z.input<typeof EventInputSchema>;
type ValidInput = z.output<typeof EventInputSchema>;

export class CalendarInputError extends Error {
  constructor(readonly errors: Record<string, string>) {
    super("The event is not valid.");
    this.name = "CalendarInputError";
  }
}
export class EventNotFoundError extends Error {
  constructor() {
    super("Event not found.");
    this.name = "EventNotFoundError";
  }
}

function parseInput(input: EventInput, today: string, isNew: boolean): ValidInput {
  const parsed = EventInputSchema.safeParse(input);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0] ?? "form")] ??= i.message;
    throw new CalendarInputError(errors);
  }
  const v = parsed.data;
  // A new event may be a little in the past (adding something forgotten), not years away.
  if (isNew && daysBetween(today, v.date) < -MAX_DAYS_BACK) {
    throw new CalendarInputError({ date: "That date is too long ago." });
  }
  if (daysBetween(today, v.date) > MAX_DAYS_AHEAD) {
    throw new CalendarInputError({ date: "Please choose a date in the next two years." });
  }
  return v;
}

type Child = Awaited<ReturnType<typeof getChild>>;

type Checked = { subjectId: string | null; topicIds: string[]; parts: Part[] };
type Part = { topicId: string; objectiveId: string };

/** The subject's ID and checked topics and parts for this child, or a CalendarInputError. */
async function subjectAndTopics(
  db: Db,
  child: Child,
  v: ValidInput,
  allowDraftContent: boolean,
): Promise<Checked> {
  if (!v.subjectCode) return { subjectId: null, topicIds: [], parts: [] };
  const opts = { ...learnerOptions(child, allowDraftContent), language: undefined };
  const { subjects } = await subjectsForGrade(db, opts);
  const subject = subjects.find((s) => s.code === v.subjectCode);
  if (!subject) {
    throw new CalendarInputError({ subjectCode: `${child.nickname} does not take that subject.` });
  }
  const topicIds = [...new Set(v.topicIds)];
  if (topicIds.length > 0) {
    const found = await db.topic.count({
      where: { id: { in: topicIds }, subjectId: subject.id, ...topicFilter(opts) },
    });
    if (found !== topicIds.length) {
      throw new CalendarInputError({ topicIds: "Please choose topics from the list." });
    }
  }
  const partIds = [...new Set(v.partIds)];
  // Only parts of the topics ticked in this same form, as this child's lists show them.
  const parts = partIds.length
    ? await db.objective.findMany({
        where: {
          id: { in: partIds },
          topicId: { in: topicIds },
          status: { in: visibleStatuses(allowDraftContent) },
        },
        select: { id: true, topicId: true },
      })
    : [];
  if (parts.length !== partIds.length) {
    throw new CalendarInputError({ topicIds: "Please choose topics from the list." });
  }
  return {
    subjectId: subject.id,
    topicIds,
    parts: parts.map((o) => ({ topicId: o.topicId, objectiveId: o.id })),
  };
}

type Reader = Parameters<Parameters<Db["$transaction"]>[0]>[0];

/**
 * The topics, parts and works of an event, in place of what was there. Call it inside a transaction
 * that holds the event's row, so two saves at once can never add up.
 */
async function writeCover(tx: Reader, eventId: string, c: Checked, v: ValidInput) {
  await tx.calendarEventTopic.deleteMany({ where: { eventId } }); // its parts go with it
  await tx.calendarEventWork.deleteMany({ where: { eventId } });
  await tx.calendarEventTopic.createMany({
    data: c.topicIds.map((topicId) => ({ eventId, topicId })),
  });
  await tx.calendarEventPart.createMany({ data: c.parts.map((p) => ({ eventId, ...p })) });
  await tx.calendarEventWork.createMany({
    data: v.works.map((w, sortOrder) => ({ eventId, sortOrder, ...w })),
  });
}

const eventData = (v: ValidInput, subjectId: string | null) => ({
  kind: v.kind,
  title: v.title,
  date: dayToDate(v.date),
  startTime: v.startTime ?? null,
  endTime: v.endTime ?? null,
  repeatsWeeklyUntil: v.repeatsWeeklyUntil ? dayToDate(v.repeatsWeeklyUntil) : null,
  subjectId,
  reminderDaysBefore: v.reminderDaysBefore ?? null,
  scope: v.scope ?? null,
});

// ─── For a parent (always scoped to the parent's own children) ───

/** Where an event belongs to one of this parent's children. */
const ownEvent = (parentId: string, eventId: string) => ({
  id: eventId,
  learnerProfile: { guardianLinks: { some: { userId: parentId } } },
});

/**
 * Add an event for a child. `alsoFor`: more of the parent's children who get the same event
 * (sport, school events and "other" only: school work differs per child). Returns the new IDs.
 */
export async function createEvent(
  db: Db,
  parentId: string,
  childId: string,
  input: EventInput,
  opts: { allowDraftContent: boolean; alsoFor?: string[]; now?: Date },
) {
  const v = parseInput(input, todayInSA(opts.now), true);
  const others = [...new Set(opts.alsoFor ?? [])].filter((id) => id !== childId);
  if (others.length > 0 && SCHOOL_KINDS.includes(v.kind)) {
    throw new CalendarInputError({
      alsoFor: "Tests, exams, projects and homework are added for one child at a time.",
    });
  }
  const children = [await getChild(db, parentId, childId)];
  for (const id of others) children.push(await getChild(db, parentId, id));
  const ids: string[] = [];
  for (const child of children) {
    const id = await db.$transaction(async (tx) => {
      const cover = await subjectAndTopics(tx as Db, child, v, opts.allowDraftContent);
      const event = await tx.calendarEvent.create({
        data: { learnerProfileId: child.id, ...eventData(v, cover.subjectId) },
        select: { id: true },
      });
      await writeCover(tx, event.id, cover, v);
      return event.id;
    });
    ids.push(id);
  }
  return ids;
}

/**
 * What a form without those fields must not wipe (the switch is off, or an older page): for the
 * same subject, the works, the parts of topics that are still ticked, and how sure the parent is.
 */
async function coverToKeep(
  db: Db,
  parentId: string,
  eventId: string,
  input: EventInput,
): Promise<Partial<EventInput>> {
  const e = await getEvent(db, parentId, eventId);
  if (!TOPIC_KINDS.includes(input.kind) || input.subjectCode !== e.subject?.code) return {};
  const topicIds = input.topicIds ?? [];
  const parts = e.topics.filter((t) => topicIds.includes(t.id)).flatMap((t) => t.parts);
  const nothing = topicIds.length + e.works.length === 0;
  // "Not known yet" ends when topics are ticked; "known" cannot stand without any.
  const stands = e.scope === "unknown" ? nothing : !nothing;
  return { partIds: parts, works: e.works, ...(e.scope && stands && { scope: e.scope }) };
}

/** Change an event (it stays with the same child). */
export async function updateEvent(
  db: Db,
  parentId: string,
  eventId: string,
  input: EventInput,
  /** `keepCover`: the form did not show how sure the parent is, the parts and the works. */
  opts: { allowDraftContent: boolean; now?: Date; keepCover?: boolean },
) {
  if (!z.uuid().safeParse(eventId).success) throw new EventNotFoundError();
  const existing = await db.calendarEvent.findFirst({
    where: ownEvent(parentId, eventId),
    select: { learnerProfileId: true, kind: true, doneAt: true },
  });
  if (!existing) throw new EventNotFoundError();
  const kept = opts.keepCover ? await coverToKeep(db, parentId, eventId, input) : {};
  const v = parseInput({ ...input, ...kept }, todayInSA(opts.now), false);
  const child = await getChild(db, parentId, existing.learnerProfileId);
  await db.$transaction(async (tx) => {
    // One save at a time for this event: what it covers is taken away and written again below.
    const row = await tx.$queryRaw<unknown[]>`
      SELECT 1 FROM "app"."calendar_events" WHERE "id" = ${eventId}::uuid FOR UPDATE`;
    if (row.length === 0) throw new EventNotFoundError();
    const cover = await subjectAndTopics(tx as Db, child, v, opts.allowDraftContent);
    await tx.calendarEvent.update({
      where: { id: eventId },
      data: {
        ...eventData(v, cover.subjectId),
        // "Done" only makes sense for projects and homework.
        doneAt: DONE_KINDS.includes(v.kind) ? existing.doneAt : null,
      },
    });
    await writeCover(tx, eventId, cover, v);
  });
}

export async function deleteEvent(db: Db, parentId: string, eventId: string) {
  if (!z.uuid().safeParse(eventId).success) throw new EventNotFoundError();
  const { count } = await db.calendarEvent.deleteMany({ where: ownEvent(parentId, eventId) });
  if (count !== 1) throw new EventNotFoundError();
}

/** One event, for the edit form. */
export async function getEvent(db: Db, parentId: string, eventId: string) {
  if (!z.uuid().safeParse(eventId).success) throw new EventNotFoundError();
  const e = await db.calendarEvent.findFirst({
    where: ownEvent(parentId, eventId),
    select: eventSelect,
  });
  if (!e) throw new EventNotFoundError();
  return toEvent(e);
}

/** Tick or untick "done" on a project or homework. */
export async function setDoneByParent(db: Db, parentId: string, eventId: string, done: boolean) {
  if (!z.uuid().safeParse(eventId).success) throw new EventNotFoundError();
  const { count } = await db.calendarEvent.updateMany({
    where: { ...ownEvent(parentId, eventId), kind: { in: [...DONE_KINDS] } },
    data: { doneAt: done ? new Date() : null },
  });
  if (count !== 1) throw new EventNotFoundError();
}

/**
 * The family's calendar: each child's events from `from` for `days` days, plus today's
 * reminders. Also removes the family's events that are past keeping.
 */
export async function familyCalendar(
  db: Db,
  parentId: string,
  opts: { days?: number; now?: Date; childId?: string; language?: "en" | "af" } = {},
) {
  const today = todayInSA(opts.now);
  const children = await db.learnerProfile.findMany({
    where: {
      guardianLinks: { some: { userId: parentId } },
      ...(opts.childId ? { id: opts.childId } : {}),
    },
    select: { id: true, nickname: true, avatarKey: true, gradeNumber: true },
    orderBy: { createdAt: "asc" },
  });
  if (opts.childId && children.length === 0) throw new ChildNotFoundError();
  await purgeOldEvents(
    db,
    children.map((c) => c.id),
    today,
  );
  const to = addDays(today, (opts.days ?? 28) - 1);
  // Only subject names are shown on these lines (topics are counted), in the parent's language.
  const names = await namesForParent(db, [], { language: opts.language, allowDraftContent: false });
  const items = [];
  for (const child of children) {
    for (const o of await occurrencesFor(db, child.id, today, to)) {
      const subject = o.subject && {
        ...o.subject,
        name: names.subjects.get(o.subject.code) ?? o.subject.name,
      };
      items.push({ ...o, subject, child });
    }
  }
  items.sort(byDayAndTime);
  return {
    today,
    children,
    items,
    reminders: items.filter((i) => isReminderDue(i, today)),
  };
}

// ─── For a child (only their own events) ───

/** The child's events from `from` to `to` (inclusive days). */
export async function childCalendar(db: Db, learnerId: string, from: string, to: string) {
  return occurrencesFor(db, learnerId, from, to);
}

/** How many weeks ahead a child can page. */
export const WEEKS_AHEAD = 8;

/** The Monday a child's calendar shows: the asked week (last week to 8 weeks on), else this one. */
export function weekToShow(week: string | undefined, today: string) {
  const thisMonday = mondayOf(today);
  const asked = week && /^\d{4}-\d{2}-\d{2}$/.test(week) ? mondayOf(week) : thisMonday;
  return asked < addDays(thisMonday, -7) || asked > addDays(thisMonday, WEEKS_AHEAD * 7)
    ? thisMonday
    : asked;
}

/** The child ticks or unticks their own project or homework. */
export async function setDoneByChild(db: Db, learnerId: string, eventId: string, done: boolean) {
  if (!z.uuid().safeParse(eventId).success) return false;
  const { count } = await db.calendarEvent.updateMany({
    where: { id: eventId, learnerProfileId: learnerId, kind: { in: [...DONE_KINDS] } },
    data: { doneAt: done ? new Date() : null },
  });
  return count === 1;
}

// ─── Shared ───

const eventSelect = {
  id: true,
  learnerProfileId: true,
  kind: true,
  title: true,
  date: true,
  startTime: true,
  endTime: true,
  repeatsWeeklyUntil: true,
  reminderDaysBefore: true,
  doneAt: true,
  scope: true,
  subject: { select: { code: true, name: true } },
  topics: {
    select: {
      topic: { select: { id: true, title: true, term: { select: { number: true } } } },
      parts: { select: { objectiveId: true } },
    },
  },
  works: {
    orderBy: { sortOrder: "asc" },
    select: { kind: true, title: true, range: true, from: true, to: true },
  },
} as const;

type Row = {
  id: string;
  learnerProfileId: string;
  kind: string;
  title: string;
  date: Date;
  startTime: string | null;
  endTime: string | null;
  repeatsWeeklyUntil: Date | null;
  reminderDaysBefore: number | null;
  doneAt: Date | null;
  scope: Scope | null;
  subject: { code: string; name: string } | null;
  topics: {
    topic: { id: string; title: string; term: { number: number } };
    parts: { objectiveId: string }[];
  }[];
  works: Work[];
};

const toEvent = (e: Row) => ({
  id: e.id,
  childId: e.learnerProfileId,
  kind: e.kind as EventKind,
  title: e.title,
  date: dateToDay(e.date),
  startTime: e.startTime,
  endTime: e.endTime,
  repeatsWeeklyUntil: e.repeatsWeeklyUntil ? dateToDay(e.repeatsWeeklyUntil) : null,
  reminderDaysBefore: e.reminderDaysBefore,
  done: e.doneAt !== null,
  subject: e.subject,
  scope: e.scope,
  works: e.works,
  topics: e.topics
    .map((t) => ({
      id: t.topic.id,
      title: t.topic.title,
      term: t.topic.term.number,
      /** Only these parts of the topic; none: the whole topic. */
      parts: t.parts.map((p) => p.objectiveId),
    }))
    .sort((a, b) => a.term - b.term || a.title.localeCompare(b.title)),
});
export type CalendarEventView = ReturnType<typeof toEvent>;
export type Occurrence = CalendarEventView & { day: string };

/** Every day an event happens on between `from` and `to` (weekly repeats included). */
export function occurrenceDays(
  e: { date: string; repeatsWeeklyUntil: string | null },
  from: string,
  to: string,
) {
  const last = e.repeatsWeeklyUntil ?? e.date;
  const days: string[] = [];
  if (last < from || e.date > to) return days;
  let day = e.date;
  if (day < from) day = addDays(day, Math.ceil(daysBetween(day, from) / 7) * 7);
  for (; day <= last && day <= to; day = addDays(day, e.repeatsWeeklyUntil ? 7 : 1)) {
    days.push(day);
    if (!e.repeatsWeeklyUntil) break;
  }
  return days;
}

async function occurrencesFor(db: Db, learnerId: string, from: string, to: string) {
  const rows = await db.calendarEvent.findMany({
    where: {
      learnerProfileId: learnerId,
      date: { lte: dayToDate(to) },
      OR: [{ date: { gte: dayToDate(from) } }, { repeatsWeeklyUntil: { gte: dayToDate(from) } }],
    },
    select: eventSelect,
  });
  const out: Occurrence[] = [];
  for (const r of rows) {
    const e = toEvent(r);
    for (const day of occurrenceDays(e, from, to)) out.push({ ...e, day });
  }
  return out.sort(byDayAndTime);
}

const byDayAndTime = (a: Occurrence, b: Occurrence) =>
  a.day.localeCompare(b.day) ||
  (a.startTime ?? "00:00").localeCompare(b.startTime ?? "00:00") ||
  a.title.localeCompare(b.title);

/** A reminder shows from N days before the day until the day itself, unless it is done. */
export const isReminderDue = (o: Occurrence, today: string) =>
  o.reminderDaysBefore !== null &&
  !o.done &&
  o.day >= today &&
  daysBetween(today, o.day) <= o.reminderDaysBefore;

/** Delete events (and study-plan day changes and daily missions) whose (last) day is more than KEEP_DAYS_AFTER days ago. */
export async function purgeOldEvents(db: Db, learnerIds: string[], today: string) {
  if (learnerIds.length === 0) return 0;
  const before = dayToDate(addDays(today, -KEEP_DAYS_AFTER));
  const { count } = await db.calendarEvent.deleteMany({
    where: {
      learnerProfileId: { in: learnerIds },
      OR: [
        { repeatsWeeklyUntil: null, date: { lt: before } },
        { repeatsWeeklyUntil: { lt: before } },
      ],
    },
  });
  // Study-plan changes (skipped, extra and done days) go after the same time (Stage 31c).
  await db.studyDay.deleteMany({
    where: { learnerProfileId: { in: learnerIds }, day: { lt: before } },
  });
  // Daily missions too (Stage 32).
  await db.dailyMission.deleteMany({
    where: { learnerProfileId: { in: learnerIds }, day: { lt: before } },
  });
  return count;
}

/** The child's subjects with their topics (English names), for the parent's form. */
export async function eventFormChoices(
  db: Db,
  parentId: string,
  childId: string,
  allowDraftContent: boolean,
  /** The parent's language, not the child's. */
  language: "en" | "af" = "en",
) {
  const child = await getChild(db, parentId, childId);
  const opts = { ...learnerOptions(child, allowDraftContent), language };
  const { subjects } = await subjectsForGrade(db, opts);
  const out = [];
  let showsDraft = false;
  for (const s of subjects) {
    const data = await topicsForSubject(db, s.code, opts);
    if (!data) continue;
    showsDraft ||= data.showsDraft;
    out.push({
      code: s.code,
      name: s.name,
      terms: data.terms.map((t) => ({
        number: t.number,
        topics: t.topics.map(({ id, title }) => ({ id, title })),
      })),
    });
  }
  const others = (
    await db.learnerProfile.findMany({
      where: { guardianLinks: { some: { userId: parentId } }, id: { not: child.id } },
      select: { id: true, nickname: true },
      orderBy: { createdAt: "asc" },
    })
  ).map((c) => ({ id: c.id, nickname: c.nickname }));
  return { child, subjects: out, others, showsDraft };
}

/** `under`: the heading of the plan it stands under, where the line does not name it itself. */
export type TopicPart = { id: string; name: string; under: string | null };

/**
 * The parts of one topic, for the parent's form: the lines of the school plan, word for word. Asked
 * only when the parent opens them, so the form stays light. Null: not a topic of this child.
 */
export async function topicParts(
  db: Db,
  parentId: string,
  childId: string,
  topicId: string,
  allowDraftContent: boolean,
  language: "en" | "af" = "en",
): Promise<TopicPart[] | null> {
  const child = await getChild(db, parentId, childId);
  if (!z.uuid().safeParse(topicId).success) return null;
  const statuses = visibleStatuses(allowDraftContent);
  const topic = await db.topic.findFirst({
    where: { id: topicId, ...topicFilter(learnerOptions(child, allowDraftContent)) },
    select: {
      objectives: {
        where: { status: { in: statuses } },
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          concept: true,
          text: true,
          names: {
            where: { language, status: { in: statuses } },
            select: { concept: true, text: true },
          },
        },
      },
    },
  });
  if (!topic) return null;
  return topic.objectives.map((o) => {
    const { concept, text } = o.names[0] ?? o;
    return { id: o.id, name: text, under: concept && !text.includes(concept) ? concept : null };
  });
}

/** "Tuesday 2 March" in English or Afrikaans. */
export function formatDay(
  day: string,
  locale: "en" | "af" = "en",
  weekday: "long" | "short" = "long",
) {
  return dayToDate(day).toLocaleDateString(locale === "af" ? "af-ZA" : "en-ZA", {
    timeZone: "UTC",
    weekday,
    day: "numeric",
    month: "long",
  });
}

/**
 * A stored @db.Date (e.g. a teaching journey's next check) as the child and the parent both see
 * it: "Tuesday, 29 December". One function for both, so they never disagree (review B2).
 */
export const formatStoredDay = (d: Date, locale: "en" | "af" = "en") =>
  formatDay(dateToDay(d), locale);

/** Read the event form's fields (the same names on every form). */
export function eventInputFromForm(form: FormData): EventInput {
  const text = (k: string) => String(form.get(k) ?? "");
  const repeats = form.get("repeats") === "on";
  return {
    kind: text("kind") as EventKind,
    title: text("title"),
    date: text("date"),
    startTime: text("startTime"),
    endTime: text("endTime"),
    repeatsWeeklyUntil: repeats ? text("repeatsWeeklyUntil") : "",
    subjectCode: text("subjectCode"),
    topicIds: form.getAll("topicIds").map(String),
    scope: text("scope") as Scope | "",
    partIds: form.getAll("parts").map((x) => String(x).split(":")[1] ?? ""),
    works: worksFromForm(form),
    reminderDaysBefore: text("reminderDaysBefore"),
  };
}

/** Every row of the form has the same five fields, in order. A row left empty is no work. */
function worksFromForm(form: FormData): NonNullable<EventInput["works"]> {
  const all = (k: string) => form.getAll(k).map(String);
  const [kinds, titles, ranges, from, to] = [
    "workKind",
    "workTitle",
    "workRange",
    "workFrom",
    "workTo",
  ].map(all);
  return titles.flatMap((title, i) =>
    title.trim() || from[i] || to[i]
      ? [
          {
            kind: kinds[i] as WorkKind,
            title,
            range: ranges[i] as WorkRange,
            from: from[i],
            to: to[i],
          },
        ]
      : [],
  );
}
