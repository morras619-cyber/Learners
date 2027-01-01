/**
 * A parent's rights over their child's data (POPIA): download everything we hold about the
 * child, and delete the child's profile.
 *
 * Both only work for the parent's OWN children (ChildNotFoundError otherwise) and are written
 * to the audit log.
 *
 * Deleting really removes the child: profile, practice sessions, answers, progress, XP and
 * log-in sessions are deleted from the database (not just hidden). Two things remain, both
 * without anything that identifies the child:
 *   - the parent's consent record for that child, marked withdrawn and no longer linked to
 *     the child (proof that consent was given; how long to keep it is a lawyer question);
 *   - audit log entries, which only ever hold random IDs, never names.
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import { audit } from "./audit";
import { openKey } from "./family-device";
import { ChildNotFoundError, getChild } from "./learners";
import { clearRateLimit } from "./rate-limit";
import { planReasons } from "@/learning/checkup-reasons";

export const EXPORT_FORMAT_VERSION = 1;

/** The stored rows are working notes: said in the file itself, so nobody reads them as a verdict. */
const ABOUT_PROGRESS =
  "The list 'progress' holds the working notes Wraggies stores for each part of a topic. They are " +
  "not a conclusion about what your child can do. They count answers given without a hint or an " +
  "example, but also answers given straight after an explanation, on easier numbers, or on a " +
  "question seen before. So 'level' can look better than what your child can do alone, and " +
  "'needsPractice: false' does not mean that a difficulty is over or that the work is remembered. " +
  "'difficultyLevel' only says how hard the next questions start (1 to 3).";

export async function exportChildData(db: Db, parentId: string, childId: string, now = new Date()) {
  const child = await getChild(db, parentId, childId);
  const id = child.id;
  const [
    profile,
    consents,
    sessions,
    mastery,
    xp,
    stickers,
    logins,
    events,
    inClass,
    calendar,
    study,
    studyDays,
    tests,
    missions,
    phones,
    journeys,
    games,
  ] = await Promise.all([
    db.learnerProfile.findUniqueOrThrow({
      where: { id },
      select: {
        nickname: true,
        gradeNumber: true,
        avatarKey: true,
        outfitHat: true,
        outfitBackground: true,
        language: true,
        homeLanguage: true,
        artForms: true,
        missionsOn: true,
        saysEnjoys: true,
        saysHard: true,
        welcomedAt: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
    db.consentRecord.findMany({
      where: { learnerProfileId: id },
      select: { type: true, documentVersion: true, givenAt: true, withdrawnAt: true },
      orderBy: { givenAt: "asc" },
    }),
    db.practiceSession.findMany({
      where: { learnerProfileId: id },
      orderBy: { startedAt: "asc" },
      select: {
        kind: true,
        activity: true,
        skill: { select: { code: true, name: true } },
        startedAt: true,
        completedAt: true,
        questionCount: true,
        correctCount: true,
        plan: true,
        topic: { select: { code: true, title: true } },
        attempts: {
          orderBy: { questionIndex: "asc" },
          select: {
            questionIndex: true,
            shown: true,
            answerGiven: true,
            isCorrect: true,
            notSure: true,
            laterRecheck: true,
            hintShown: true,
            exampleShown: true,
            category: true,
            misconceptionCode: true,
            skill: { select: { code: true } },
            timeTakenMs: true,
            answeredAt: true,
            // Which part of the topic it was on: without it the counts in "progress" cannot be
            // followed back to the answers (#117).
            objective: { select: { code: true } },
            // I3-0b: the teaching journey this answer belongs to (one owner per answer), if any.
            skillJourney: { select: { basis: true, mixUp: true, episode: true } },
            // Stage 49a: the tries after help that followed a wrong first answer.
            helpTries: {
              orderBy: { answeredAt: "asc" },
              select: {
                step: true,
                help: true,
                shown: true,
                answerGiven: true,
                isCorrect: true,
                gaveUp: true,
                misconceptionCode: true,
                answeredAt: true,
              },
            },
          },
        },
      },
    }),
    db.mastery.findMany({
      where: { learnerProfileId: id },
      select: {
        objective: { select: { code: true, text: true } },
        attemptsCount: true,
        correctCount: true,
        sessionsCount: true,
        level: true,
        needsPractice: true,
        difficultyLevel: true,
        lastPractisedAt: true,
      },
    }),
    db.xpLedger.findMany({
      where: { learnerProfileId: id },
      orderBy: { createdAt: "asc" },
      select: { amount: true, reason: true, gameSlot: true, createdAt: true },
    }),
    // Stage 49b: "Never gave up" stickers (a reward, kept apart from the learning record).
    db.sticker.findMany({
      where: { learnerProfileId: id },
      orderBy: { earnedAt: "asc" },
      select: { reason: true, earnedAt: true, skill: { select: { code: true } } },
    }),
    db.learnerSession.findMany({
      where: { learnerProfileId: id },
      orderBy: { createdAt: "asc" },
      select: { createdAt: true, expiresAt: true, revokedAt: true },
    }),
    db.auditLog.findMany({
      where: { targetType: "learner", targetId: id },
      orderBy: { createdAt: "asc" },
      select: { action: true, createdAt: true },
    }),
    db.classTopic.findMany({
      where: { learnerProfileId: id },
      select: {
        subject: { select: { code: true, name: true } },
        topic: { select: { code: true, title: true } },
        updatedAt: true,
      },
    }),
    db.calendarEvent.findMany({
      where: { learnerProfileId: id },
      orderBy: [{ date: "asc" }, { createdAt: "asc" }],
      select: {
        kind: true,
        title: true,
        date: true,
        startTime: true,
        endTime: true,
        repeatsWeeklyUntil: true,
        subject: { select: { code: true } },
        // #176: how sure the parent is of what is in it, the ticked parts, and its books.
        scope: true,
        topics: {
          select: {
            topic: { select: { code: true, title: true } },
            parts: { select: { objective: { select: { code: true, concept: true } } } },
          },
        },
        works: {
          orderBy: { sortOrder: "asc" },
          select: { kind: true, title: true, range: true, from: true, to: true },
        },
        reminderDaysBefore: true,
        doneAt: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
    db.studyAvailability.findUnique({
      where: { learnerProfileId: id },
      select: { weekdays: true, minutes: true, busyDaysOff: true, updatedAt: true },
    }),
    db.studyDay.findMany({
      where: { learnerProfileId: id },
      orderBy: { day: "asc" },
      select: { day: true, change: true, createdAt: true },
    }),
    db.practiceTest.findMany({
      where: { learnerProfileId: id },
      orderBy: { startedAt: "asc" },
      select: {
        subject: { select: { code: true } },
        calendarEvent: { select: { title: true } },
        blueprintId: true,
        plan: true,
        minutes: true,
        questionCount: true,
        correctCount: true,
        marksTotal: true,
        marksAwarded: true,
        waitingCount: true,
        startedAt: true,
        completedAt: true,
        answers: {
          orderBy: { questionIndex: "asc" },
          select: {
            questionIndex: true,
            questionId: true,
            topic: { select: { code: true } },
            shown: true,
            answerGiven: true,
            isCorrect: true,
            misconceptionCode: true,
            timeTakenMs: true,
            answeredAt: true,
            // Stage 46: marks, who gave them, and the parent's ticks.
            marks: true,
            marksAwarded: true,
            markedBy: true,
            pointsTicked: true,
            checkedAt: true,
          },
        },
      },
    }),
    db.dailyMission.findMany({
      where: { learnerProfileId: id },
      orderBy: { day: "asc" },
      select: { day: true, steps: true, createdAt: true, completedAt: true },
    }),
    db.familyDeviceChild.findMany({
      where: { learnerProfileId: id },
      select: { familyDevice: { select: { createdAt: true, lastUsedAt: true, revokedAt: true } } },
    }),
    // Full-app integration I2: the teaching engine's record and conclusions, with evidence.
    db.skillJourney.findMany({
      where: { learnerProfileId: id },
      orderBy: [{ createdAt: "asc" }, { episode: "asc" }],
      select: {
        skill: { select: { code: true } },
        packKey: true,
        rulesVersion: true,
        poolVersion: true,
        // Decision 268: why the journey started; the mix-up (null for a skill gap); the focus key
        // naming the journey's kind; what was observed at the start; the v4.4 step-back skill.
        basis: true,
        mixUp: true,
        focus: true,
        observed: true,
        stepBackSkill: true,
        episode: true, // the episodes of one skill and focus share skill and focus
        startMethod: true,
        worked: true,
        startedOn: true,
        events: true,
        phase: true,
        nextDueOn: true,
        finishedAt: true,
        closedReason: true,
        createdAt: true,
        updatedAt: true,
        decisions: {
          orderBy: { seq: "asc" },
          select: {
            seq: true,
            kind: true,
            day: true,
            decidedOn: true,
            evidence: true,
            independentOnly: true,
            note: true,
            rulesVersion: true,
            laterCheck: true,
            lateCheck: true,
            practiceSessions: true,
            daysSincePractice: true,
            mixUpShown: true,
            createdAt: true,
          },
        },
      },
    }),
    // Pizza Shop games (founder, 18 December 2026): the cards shown, how each was answered, the
    // decoration chosen. Playing is never mastery evidence.
    db.gameSession.findMany({
      where: { learnerProfileId: id },
      orderBy: { startedAt: "asc" },
      select: {
        game: true,
        grade: true,
        term: true,
        orders: true,
        progress: true,
        skin: true,
        startedAt: true,
        finishedAt: true,
      },
    }),
  ]);
  await audit(db, {
    action: "learner.data_exported",
    actorType: "parent",
    actorUserId: parentId,
    targetType: "learner",
    targetId: id,
  });
  // Which part of the topic each test answer was on, as for practice (#117).
  const tested = await db.question.findMany({
    where: { id: { in: [...new Set(tests.flatMap((t) => t.answers.map((a) => a.questionId)))] } },
    select: { id: true, objective: { select: { code: true } } },
  });
  const testedOn = new Map(tested.map((q) => [q.id, q.objective.code]));
  // The ticked parts a practice test kept (#176): the calendar event may be gone by then.
  const onlyParts = (plan: unknown) => (plan as { parts?: string[] } | null)?.parts ?? [];
  const kept = await db.objective.findMany({
    where: { id: { in: [...new Set(tests.flatMap((t) => onlyParts(t.plan)))] } },
    select: { id: true, code: true },
  });

  return {
    about:
      "Everything Wraggies stores about this child. The PIN is only stored in a scrambled form " +
      "that cannot be turned back into the PIN, so it is not included.",
    formatVersion: EXPORT_FORMAT_VERSION,
    exportedAt: now.toISOString(),
    profile,
    consents,
    // A lesson's plan only says which explanation was read, or that it was the example to look at
    // together after a check-up; other plans repeat the questions,
    // which are already in "attempts", so they are left out.
    practiceSessions: sessions.map(({ plan, ...x }) => ({
      ...x,
      ...(x.kind === "lesson" &&
        ((plan as { together?: boolean } | null)?.together
          ? { lookedAtTogether: true }
          : { explanation: (plan as { explanation?: number } | null)?.explanation ?? 1 })),
      // Decision 271: the reasons the child chose in a check-up ("How did you choose your
      // answer?"), by question number. Codes from a fixed list; never free text.
      ...(x.kind === "checkup" && { reasonsChosen: planReasons(plan).reasons }),
    })),
    aboutProgress: ABOUT_PROGRESS,
    progress: mastery,
    xp,
    /** Rewards only (cosmetic): never part of the learning record. */
    stickers: stickers.map(({ skill, ...x }) => ({ ...x, skillCode: skill.code })),
    logIns: logins,
    // Stage 41: phones linked with a code that show this child.
    linkedPhones: phones.map((p) => p.familyDevice),
    events,
    inClassNow: inClass,
    calendarEvents: calendar.map(({ date, repeatsWeeklyUntil, subject, topics, ...e }) => ({
      ...e,
      date: date.toISOString().slice(0, 10),
      repeatsWeeklyUntil: repeatsWeeklyUntil?.toISOString().slice(0, 10) ?? null,
      subject: subject?.code ?? null,
      topics: topics.map((t) => ({ ...t.topic, parts: t.parts.map((p) => p.objective) })),
    })),
    studyTimes: study,
    studyPlanChanges: studyDays.map((d) => ({ ...d, day: d.day.toISOString().slice(0, 10) })),
    practiceTests: tests.map(({ subject, calendarEvent, answers, plan, ...t }) => ({
      ...t,
      subject: subject.code,
      onlyTheseParts: kept.filter((o) => onlyParts(plan).includes(o.id)).map((o) => o.code),
      forTest: calendarEvent?.title ?? null,
      answers: answers.map(({ topic, questionId, ...a }) => ({
        ...a,
        topic: topic.code,
        objective: testedOn.get(questionId) ?? null,
      })),
    })),
    dailyMissions: missions.map((m) => ({ ...m, day: m.day.toISOString().slice(0, 10) })),
    gameSessions: games,
    /** The teaching engine's journey per skill: what happened (events, in order) and each
     * conclusion with the answers it rests on (evidence = positions in the journey's answers). */
    teachingJourneys: journeys.map(({ skill, startedOn, nextDueOn, decisions, ...j }) => ({
      ...j,
      skillCode: skill.code,
      startedOn: startedOn.toISOString().slice(0, 10),
      nextDueOn: nextDueOn?.toISOString().slice(0, 10) ?? null,
      decisions: decisions.map((d) => ({
        ...d,
        decidedOn: d.decidedOn.toISOString().slice(0, 10),
      })),
    })),
  };
}

/** The child's nickname typed again, so nobody deletes a child by mistake. */
export const DeleteConfirmationSchema = z.string().trim().min(1).max(30);

export class ConfirmationMismatchError extends Error {
  constructor() {
    super("The name typed does not match.");
  }
}

export async function deleteChild(db: Db, parentId: string, childId: string, typedName: string) {
  const child = await getChild(db, parentId, childId);
  const typed = DeleteConfirmationSchema.safeParse(typedName);
  if (!typed.success || typed.data.toLowerCase() !== child.nickname.toLowerCase()) {
    throw new ConfirmationMismatchError();
  }
  await db.$transaction(async (tx) => {
    // Consent for this child ends now; the record stays as proof, unlinked from the child.
    await tx.consentRecord.updateMany({
      where: { learnerProfileId: child.id, withdrawnAt: null },
      data: { withdrawnAt: new Date() },
    });
    // Removes the profile and, through the database's cascade rules, all practice sessions,
    // answers, progress, XP, guardian links, log-in sessions, calendar events, study-plan settings
    // and the teaching engine's journeys and conclusions.
    const { count } = await tx.learnerProfile.deleteMany({
      where: { id: child.id, guardianLinks: { some: { userId: parentId } } },
    });
    if (count !== 1) throw new ChildNotFoundError();
    await clearRateLimit(tx, openKey(child.id));
    await audit(tx, {
      action: "learner.deleted",
      actorType: "parent",
      actorUserId: parentId,
      targetType: "learner",
      targetId: child.id,
    });
  });
}
