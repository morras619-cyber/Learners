class MobileApiError extends Error {
  constructor(code, status = 0, details = {}) {
    super(code);
    this.name = "MobileApiError";
    this.status = status;
    if (Number.isInteger(details.triesLeft)) this.triesLeft = details.triesLeft;
    if (typeof details.until === "string") this.until = details.until;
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
]);
function createMobileApi(base, fetcher = fetch) {
  if (typeof base !== "string" || !/^https:\/\/[a-z0-9.-]+(?::\d+)?\/?$/i.test(base))
    throw new MobileApiError("backend_not_configured");
  const root = base.replace(/\/$/, "") + "/api/mobile/v1";
  async function call(path, token, body, method = body === undefined ? "GET" : "POST") {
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
          ...(token ? { Authorization: "Bearer " + token } : {}),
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
  }
  return {
    link: (code) => call("/device/link", undefined, { code }),
    children: (token) => call("/device/children", token),
    login: (token, childId, pin) => call("/session/login", token, { childId, pin }),
    profile: (token) => call("/profile", token),
    logout: (token) => call("/session/logout", token, undefined, "POST"),
    subjects: (token) => call("/subjects", token),
    subject: (token, code) => call("/subjects/" + encodeURIComponent(code), token),
    topic: (token, id) => call("/topics/" + encodeURIComponent(id), token),
    startPractice: (token, topicId) => call("/practice", token, { topicId }),
    openPractice: (token) => call("/practice/open", token),
    practice: (token, id) => call("/practice/" + encodeURIComponent(id), token),
    answerPractice: (token, id, body) =>
      call("/practice/" + encodeURIComponent(id) + "/answer", token, body),
    helpPractice: (token, id, body) =>
      call("/practice/" + encodeURIComponent(id) + "/help", token, body),
    examplePractice: (token, id) =>
      call("/practice/" + encodeURIComponent(id) + "/example", token, {}),
  };
}
module.exports = { createMobileApi, MobileApiError };
