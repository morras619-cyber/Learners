class MobileApiError extends Error {
  constructor(code, status = 0, details = {}) {
    super(code);
    this.name = "MobileApiError";
    this.status = status;
    if (Number.isInteger(details.triesLeft)) this.triesLeft = details.triesLeft;
    if (Number.isInteger(details.waitMinutes)) this.waitMinutes = details.waitMinutes;
    if (typeof details.until === "string") this.until = details.until;
    if (typeof details.line === "string") this.line = details.line;
    if (typeof details.on === "string") this.on = details.on;
  }
}
const knownErrors = new Set([
  "invalid_request",
  "bad_code",
  "wrong_pin",
  "locked",
  "busy",
  "device_busy",
  "not_found",
  "unauthorized",
  "rate_limited",
  "forbidden",
  "not_available",
  "already_answered",
  "help_open",
  "not_a_number",
  "bad_choice",
  "cannot_mark",
  "done_today",
  "not_unlocked",
  "not_next",
  "in_journey",
  "not_a_fraction",
  "wait",
  "lesson_first",
  "no_lesson",
  "not_asked",
  "already_given",
  "empty",
  "too_long",
  "not_allowed",
  "long_number",
  "not_finished",
]);
/**
 * What this build can do, told with every call of a child's screen: it goes on after an answer that
 * was only kept, and shows the answers at the end. An app that does not say so never gets a round
 * that needs it (src/lib/mobile-api.ts).
 */
const CAN = { "X-Wraggies-Can": "kept" };
/** One checked call to the website's own mobile address. `token`: a child's, or { parent } (#83). */
function createCaller(base, fetcher = fetch, can = {}) {
  if (typeof base !== "string" || !/^https:\/\/[a-z0-9.-]+(?::\d+)?\/?$/i.test(base))
    throw new MobileApiError("backend_not_configured");
  const root = base.replace(/\/$/, "") + "/api/mobile/v1";
  return async function call(path, token, body, method = body === undefined ? "GET" : "POST") {
    const controller = new AbortController();
    let timer;
    const request = async () => {
      const response = await fetcher(root + path, {
        method,
        redirect: "error",
        credentials: "omit",
        signal: controller.signal,
        headers: {
          Accept: "application/json",
          ...can,
          ...(token
            ? { Authorization: token.parent ? "Parent " + token.parent : "Bearer " + token }
            : {}),
          ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      });
      if (response.redirected || (response.url && response.url !== root + path))
        throw new MobileApiError("unexpected_redirect", response.status);
      const ok = response.ok;
      let data;
      try {
        data = await response.json();
      } catch {
        throw new MobileApiError("invalid_response", response.status);
      }
      if (!ok)
        throw new MobileApiError(
          knownErrors.has(data?.error) ? data.error : "request_failed",
          response.status,
          data || {},
        );
      if (!data || typeof data !== "object" || Array.isArray(data))
        throw new MobileApiError("invalid_response", response.status);
      return data;
    };
    try {
      return await Promise.race([
        request(),
        new Promise((_, reject) => {
          timer = setTimeout(() => {
            reject(new MobileApiError("timeout"));
            controller.abort();
          }, 15000);
        }),
      ]);
    } catch (e) {
      if (e instanceof MobileApiError) throw e;
      throw new MobileApiError("network_error");
    } finally {
      clearTimeout(timer);
    }
  };
}
function createMobileApi(base, fetcher = fetch) {
  const call = createCaller(base, fetcher, CAN);
  return {
    // "Read to me" (#109): the full address of one of our own recordings, by its clip id only.
    audio: (path) =>
      /^\/audio\/(en|af)\/\1-[0-9a-f]{16}\.mp3$/.test(path) ? base.replace(/\/$/, "") + path : null,
    link: (code) => call("/device/link", undefined, { code }),
    children: (token) => call("/device/children", token),
    login: (token, childId, pin) => call("/session/login", token, { childId, pin }),
    profile: (token) => call("/profile", token),
    logout: (token) => call("/session/logout", token, undefined, "POST"),
    subjects: (token) => call("/subjects", token),
    subject: (token, code) => call("/subjects/" + encodeURIComponent(code), token),
    topic: (token, id) => call("/topics/" + encodeURIComponent(id), token),
    startPractice: (token, topicId, after) =>
      call("/practice", token, { topicId, ...(after && { after }) }),
    // From today's study: a test of which only some parts of the topic are asked (#176).
    startForTest: (token, topicId, forTest) => call("/practice", token, { topicId, forTest }),
    // "Show me first": the server opens the lesson of the first question (startWithTutor).
    startWithLesson: (token, topicId) => call("/practice", token, { topicId, lesson: true }),
    // After a practice test: a few new questions on what was not right there.
    startFresh: (token, topicId) => call("/practice", token, { topicId, fresh: true }),
    // The end of a round: a short one that opens with the lesson about what went wrong most.
    lookAgain: (token, topicId, sessionId) =>
      call("/practice", token, { topicId, lookAgain: sessionId }),
    openPractice: (token) => call("/practice/open", token),
    practice: (token, id) => call("/practice/" + encodeURIComponent(id), token),
    answerPractice: (token, id, body) =>
      call("/practice/" + encodeURIComponent(id) + "/answer", token, body),
    helpPractice: (token, id, body) =>
      call("/practice/" + encodeURIComponent(id) + "/help", token, body),
    examplePractice: (token, id) =>
      call("/practice/" + encodeURIComponent(id) + "/example", token, {}),
    boardPractice: (token, id, body) =>
      call("/practice/" + encodeURIComponent(id) + "/board", token, body),
    next: (token) => call("/next", token),
    // The home page as on the website (LE2.14): only where the intelligent home is on.
    home: (token) => call("/home", token),
    // A tapped invitation: the server asks the planner again, as the website does (#67 gap 11).
    openInvitation: (token, topicId, subjectCode) =>
      call("/home", token, { topicId, ...(subjectCode && { subjectCode }) }),
    // Pizza Shop: one door for the game's checked messages; the reply keeps its status.
    pizza: async (token, body) => {
      try {
        return { status: 200, body: await call("/pizza", token, body) };
      } catch (e) {
        return { status: e.status || 0, body: { error: e.message } };
      }
    },
    // My Calendar, the study plan, the Exam Centre and practice tests (#67 Q6-b).
    calendar: (token, week) =>
      call("/calendar" + (week ? "?week=" + encodeURIComponent(week) : ""), token),
    calendarDone: (token, eventId, done) => call("/calendar/done", token, { eventId, done }),
    studyDone: (token) => call("/study/done", token, {}),
    exams: (token) => call("/exams", token),
    examSubject: (token, code) => call("/exams/" + encodeURIComponent(code), token),
    // One practice exam (LE4.02): its start page. It opens through startChosenTest.
    examStart: (token, code, term) =>
      call("/exams/" + encodeURIComponent(code) + "/" + encodeURIComponent(term), token),
    startChosenTest: (token, body) => call("/exams", token, body),
    startTest: (token, eventId, kind = "full") => call("/tests", token, { eventId, kind }),
    // My Progress and the Homework Helper (LE2.14, LE6.27).
    progress: (token) => call("/progress", token),
    homework: (token) => call("/homework", token),
    askHomework: (token, body) => call("/homework", token, body),
    test: (token, id) => call("/tests/" + encodeURIComponent(id), token),
    answerTest: (token, id, body) =>
      call("/tests/" + encodeURIComponent(id) + "/answer", token, body),
    testResult: (token, id) => call("/tests/" + encodeURIComponent(id) + "/result", token),
    welcome: (token) => call("/welcome", token),
    welcomePicks: (token, picks) => call("/welcome", token, picks),
    welcomeFirst: (token) => call("/welcome/first", token),
    welcomeGame: (token) => call("/welcome/game", token),
    welcomeDone: (token) => call("/welcome/done", token, {}),
    startQuick: (token, subjectCode) => call("/practice/quick", token, { subjectCode }),
    startMemory: (token, subjectCode) => call("/practice/memory", token, { subjectCode }),
    startMastery: (token, topicId) => call("/practice/mastery", token, { topicId }),
    startPuzzles: (token, topicId) => call("/practice/puzzles", token, { topicId }),
    topicSteps: (token, id) => call("/topics/" + encodeURIComponent(id) + "/steps", token),
    startCheckup: (token, topicId) => call("/checkups", token, { topicId }),
    startLearningStep: (token, topicId, skillId, kind) =>
      call("/topics/" + encodeURIComponent(topicId) + "/steps", token, { skillId, kind }),
    checkup: (token, id) => call("/checkups/" + encodeURIComponent(id), token),
    answerCheckup: (token, id, body) =>
      call("/checkups/" + encodeURIComponent(id) + "/answer", token, body),
    helpCheckup: (token, id, body) =>
      call("/checkups/" + encodeURIComponent(id) + "/help", token, body),
    // Decision 271: the reason the child tapped for a check-up answer, or Skip (code null).
    reasonCheckup: (token, id, index, code) =>
      call("/checkups/" + encodeURIComponent(id) + "/reason", token, { index, code }),
    lesson: (token, skillId, way = 1) =>
      call("/lessons/" + encodeURIComponent(skillId) + "?way=" + encodeURIComponent(way), token),
    completeLesson: (token, skillId, explanation) =>
      call("/lessons/" + encodeURIComponent(skillId) + "/complete", token, { explanation }),
    startJourney: (token, skillId) => call("/journeys", token, { skillId }),
    extraJourney: (token, skillId) => call("/journeys/extra", token, { skillId }),
    journey: (token, id) => call("/journeys/" + encodeURIComponent(id), token),
    answerJourney: (token, id, body) =>
      call("/journeys/" + encodeURIComponent(id) + "/answer", token, body),
    helpJourney: (token, id, body) =>
      call("/journeys/" + encodeURIComponent(id) + "/help", token, body),
    completeJourneyLesson: (token, id, explanation) =>
      call("/journeys/" + encodeURIComponent(id) + "/lesson-done", token, { explanation }),
    stopJourney: (token, id) => call("/journeys/" + encodeURIComponent(id) + "/stop", token, {}),
    journeyScene: (token, id, body) =>
      call("/journeys/" + encodeURIComponent(id) + "/scene", token, body),
  };
}
module.exports = { createCaller, createMobileApi, MobileApiError };
