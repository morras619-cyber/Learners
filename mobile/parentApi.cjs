/**
 * The parent area's calls to the website (#83, LE8.01). Preview build only, like the parent area
 * itself. The token is kept by whoever made the source (ParentSignIn.js), in memory only.
 */
const { createCaller } = require("./mobileApi.cjs");

const enc = encodeURIComponent;
/** Each screen's reply and its address, with the choices that go into the address itself. */
const PATHS = {
  home: () => "/home",
  calendar: () => "/calendar",
  ready: ({ eventId }) => `/events/${enc(eventId)}/ready`,
  progress: ({ childId }) => `/children/${enc(childId)}/progress`,
  week: ({ childId }) => `/children/${enc(childId)}/week`,
  month: ({ childId }) => `/children/${enc(childId)}/month`,
  lessons: ({ childId }) => `/children/${enc(childId)}/lessons`,
  tests: ({ childId }) => `/children/${enc(childId)}/tests`,
  test: ({ childId, testId }) => `/children/${enc(childId)}/tests/${enc(testId)}`,
};
/** The other choices, each a plain question in the address (src/lib/mobile-parent-api.ts). */
const ASKED = ["language", "subject", "period", "week", "month", "weeks"];

function createParentApi(base, fetcher) {
  const call = createCaller(base, fetcher);
  return {
    start: () => call("/parent/sign-in/start", undefined, {}),
    finish: ({ request, secret }, code) =>
      call("/parent/sign-in/finish", undefined, { request, secret, code }),
    end: (parent) => call("/parent/sign-in/end", { parent }, undefined, "POST"),
    /** The website's page for this request. Only ever this one page, on the connected address. */
    page: ({ request }) => {
      if (!/^[A-Za-z0-9_-]{22}$/.test(request)) throw Error("invalid_response");
      return `${base.replace(/\/$/, "")}/account/phone-sign-in?request=${request}`;
    },
    /** What ParentArea.js reads from. `onExpired`: the sign-in is over. */
    source: (parent, onExpired) => ({
      async load(name, params) {
        const asked = ASKED.filter((k) => params[k]).map((k) => `${k}=${enc(params[k])}`);
        const path = `/parent${PATHS[name](params)}${asked.length ? `?${asked.join("&")}` : ""}`;
        try {
          return await call(path, { parent });
        } catch (e) {
          if (e.message === "unauthorized") onExpired();
          throw e;
        }
      },
    }),
  };
}
module.exports = { createParentApi };
