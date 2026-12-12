/**
 * A guard for future changes: every server action, data route and private page must check
 * who is signed in, on the server. Server actions can be called directly by anyone who knows
 * their ID, so a missing check would be a real hole even if no button links to it.
 *
 * The few exceptions are listed with the reason.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const APP = path.join(__dirname);
const CHECKS =
  /\b(requireParent|requireAdmin|requireAdminRole|requireChild|requireSignedIn|getParentSession)\(/;

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = path.join(dir, name);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}
const rel = (p: string) => path.relative(APP, p).split(path.sep).join("/");

/** Exported functions in a "use server" file, with their bodies (up to the next export). */
function serverActions(source: string) {
  const parts = source.split(/^export async function /m).slice(1);
  return parts.map((p) => ({ name: p.slice(0, p.indexOf("(")), body: p }));
}

const ACTION_EXCEPTIONS: Record<string, string> = {
  logoutAction: "only ends the caller's own session",
  pinLoginAction: "children log in here; childLogin checks the family-device cookie and PIN",
  switchChildAction: "only ends the caller's own child session",
  linkPhoneAction:
    "Stage 41: a child's phone links itself before anyone is signed in; redeemLinkCode checks the one-time code (rate-limited) and the parent's children",
};

const PAGE_EXCEPTIONS: Record<string, string> = {
  "kids/page.tsx": "'Who is learning?' screen: shows children only for a set-up family device",
  "kids/[childId]/page.tsx": "PIN screen: childForDevice checks the family-device cookie",
};

/** Public pages with no data at all: they must not even open the database. */
const PUBLIC_PAGES: Record<string, string> = {
  "kids/link/page.tsx": "Stage 41: the 'I have a code' form; only fills in the box",
  "kids/app.webmanifest/route.ts": "Stage 41: the public 'Learners Kids' app description",
};

const all = files(APP);

describe("every server action checks who is signed in", () => {
  const actionFiles = all.filter(
    (f) => /\.tsx?$/.test(f) && readFileSync(f, "utf8").startsWith('"use server"'),
  );
  it("finds the server actions", () => expect(actionFiles.length).toBeGreaterThanOrEqual(5));
  for (const f of actionFiles) {
    for (const a of serverActions(readFileSync(f, "utf8"))) {
      it(`${rel(f)}: ${a.name}`, () => {
        if (ACTION_EXCEPTIONS[a.name]) return;
        expect(a.body, `${a.name} must call requireParent/requireAdmin/requireChild`).toMatch(
          CHECKS,
        );
      });
    }
  }
});

describe("every private page and data route checks who is signed in", () => {
  const privatePages = all.filter((f) =>
    /^(account|admin|kids|consent)\/.*(page\.tsx|route\.ts)$/.test(rel(f)),
  );
  it("finds the private pages", () => expect(privatePages.length).toBeGreaterThanOrEqual(10));
  for (const f of privatePages) {
    it(rel(f), () => {
      const src = readFileSync(f, "utf8");
      if (PUBLIC_PAGES[rel(f)]) {
        expect(src).not.toMatch(/getDb\(|@\/db\//);
        return;
      }
      if (PAGE_EXCEPTIONS[rel(f)]) {
        expect(src).toMatch(/getDeviceToken\(/);
        return;
      }
      expect(src).toMatch(CHECKS);
    });
  }
});

/**
 * The native app's routes (Phase 4, founder 12 December 2026). Every child data route must find
 * the signed-in child with mobileLearner (bearer session, refused in production). The four
 * device and sign-in routes are handled by mobile-device-api.ts, which has its own tests.
 */
const MOBILE_DEVICE_ROUTES: Record<string, RegExp> = {
  "api/mobile/v1/device/link/route.ts": /\blinkMobileDevice\b/,
  "api/mobile/v1/device/children/route.ts": /\bmobileDeviceChildren\b/,
  "api/mobile/v1/session/login/route.ts": /\bmobileChildLogin\b/,
  "api/mobile/v1/session/logout/route.ts": /\bmobileChildLogout\b/,
};

describe("every phone route checks who is signed in", () => {
  const mobileRoutes = all.filter((f) => /^api\/mobile\/.*route\.ts$/.test(rel(f)));
  it("finds the phone routes", () => expect(mobileRoutes.length).toBeGreaterThanOrEqual(7));
  for (const f of mobileRoutes) {
    it(rel(f), () => {
      const src = readFileSync(f, "utf8");
      const device = MOBILE_DEVICE_ROUTES[rel(f)];
      if (device) {
        expect(src).toMatch(device);
        return;
      }
      // Each exported handler must check the child before doing anything else.
      for (const handler of src.split(/^export async function /m).slice(1))
        expect(handler, "phone data routes must call mobileLearner").toMatch(
          /const auth = await mobileLearner\(request\);\s+if \(!auth\.ok\) return auth\.response;/,
        );
    });
  }
});
