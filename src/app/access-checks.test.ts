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

/** A file's code without its comments: a check that is only commented about does not count. */
const code = (p: string) =>
  readFileSync(p, "utf8").replace(/\/\*[^]*?\*\/|(^|[^:"'`])\/\/.*$/gm, "$1");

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
  "kids/app.webmanifest/route.ts": "Stage 41: the public 'Wraggies Kids' app description",
};

/** Pages that share one loader: the loader itself must check who is signed in, before all else. */
const SHARED_LOADERS: Record<string, { file: string; starts: RegExp }> = {
  "progressPage(": {
    file: "account/children/[childId]/progress/progress-data.ts",
    starts:
      /export async function progressPage\([^{]*\{ childId: string \}[^{]*\{\s*const parent = await requireParent\(\);/,
  },
};

const all = files(APP);

describe("every server action checks who is signed in", () => {
  const actionFiles = all.filter(
    (f) => /\.tsx?$/.test(f) && readFileSync(f, "utf8").startsWith('"use server"'),
  );
  it("finds the server actions", () => expect(actionFiles.length).toBeGreaterThanOrEqual(5));
  for (const f of actionFiles) {
    for (const a of serverActions(code(f))) {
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
      const src = code(f);
      if (PUBLIC_PAGES[rel(f)]) {
        expect(src).not.toMatch(/getDb\(|@\/db\//);
        return;
      }
      if (PAGE_EXCEPTIONS[rel(f)]) {
        expect(src).toMatch(/getDeviceToken\(/);
        return;
      }
      const shared = Object.keys(SHARED_LOADERS).find((call) => src.includes(`await ${call}`));
      if (shared) {
        const { file, starts } = SHARED_LOADERS[shared];
        // The page must use that very loader, not another function of the same name.
        const name = shared.slice(0, -1);
        const from = src.match(
          new RegExp(`import \\{[^}]*\\b${name}\\b[^}]*\\} from "([^"]+)";`),
        )?.[1];
        expect(from, `${name} must be imported`).toBeDefined();
        const loader = path.join(APP, file);
        expect(`${path.resolve(path.dirname(f), from!)}.ts`).toBe(loader);
        expect(src).not.toMatch(new RegExp(`(function|const|let) ${name}\\b`));
        expect(code(loader)).toMatch(starts);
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
/**
 * The parent area on the phone (LE8.01): a separate, stricter rule. Every handler starts with
 * mobileParent, which takes only the website's own parent sign-in, and never a child's.
 */
const PARENT_ROUTE = /^api\/mobile\/v1\/parent\/(?!sign-in\/)/;
/**
 * The parent's own sign-in on the phone (#83): exactly these three, before anybody is signed in, so
 * each starts with the off switch and calls one function of parent-phone.ts, which has its own
 * tests. None of them may read a child's or a family's data.
 */
const PARENT_SIGN_IN: Record<string, RegExp> = {
  "api/mobile/v1/parent/sign-in/start/route.ts": /\bstartParentPhone\(/,
  "api/mobile/v1/parent/sign-in/finish/route.ts": /\bfinishParentPhone\(/,
  "api/mobile/v1/parent/sign-in/end/route.ts": /\bendParentPhone\(/,
};

describe("every phone route checks who is signed in", () => {
  const mobileRoutes = all.filter((f) => /^api\/mobile\/.*route\.ts$/.test(rel(f)));
  it("finds the phone routes", () => expect(mobileRoutes.length).toBeGreaterThanOrEqual(7));
  for (const f of mobileRoutes) {
    it(rel(f), () => {
      const src = code(f);
      const device = MOBILE_DEVICE_ROUTES[rel(f)];
      if (device) {
        expect(src).toMatch(device);
        return;
      }
      // Each exported handler must check the child before doing anything else.
      const handlers = [
        ...src.split(/^export async function /m).slice(1),
        ...reExportedHandlers(src).map(({ name, body }) => {
          expect(body, `${rel(f)}: ${name} must be found in its library file`).not.toBeNull();
          return body ?? "";
        }),
      ];
      expect(handlers.length, "a phone route must export a handler").toBeGreaterThan(0);
      const signIn = PARENT_SIGN_IN[rel(f)];
      if (signIn) {
        expect(handlers).toHaveLength(1);
        const body = handlers[0].split(/^\}$/m)[0];
        expect(body).toMatch(/^[^{]*\{\s*if \(!parentAreaOn\(\)\) return off\(\);/);
        expect(body).toMatch(signIn);
        expect(body.match(/getDb\(\)/g)).toHaveLength(1);
        return;
      }
      if (PARENT_ROUTE.test(rel(f))) {
        for (const handler of handlers) {
          expect(handler, "phone parent routes must call mobileParent").toMatch(
            /^[^{]*\{\s*const auth = await mobileParent\(request\);\s+if \(!auth\.ok\) return auth\.response;/,
          );
          expect(handler).not.toMatch(/mobileLearner|journeyLearner|requireChild|getChildToken/);
        }
        expect(src, "to read only").not.toMatch(/\b(POST|PUT|PATCH|DELETE)\b/);
        return;
      }
      for (const handler of handlers) {
        expect(handler, "a child's route never opens the parent area").not.toMatch(
          /mobileParent\(/,
        );
        expect(handler, "phone data routes must call mobileLearner (or journeyLearner)").toMatch(
          /^[^{]*\{\s*const auth = await (mobileLearner|journeyLearner)\(request\);\s+if \(!auth\.ok\) return auth\.response;/,
        );
      }
    });
  }
  it("finds the phone's parent routes", () =>
    expect(mobileRoutes.filter((f) => PARENT_ROUTE.test(rel(f)))).toHaveLength(9));
});

/**
 * A route file that only hands its work to a library function (`import { fn } from "@/lib/x";
 * export const GET = fn;`): each such function's body, read from the library file, so the check
 * above sees the real handler rather than nothing.
 */
function reExportedHandlers(src: string) {
  const from = new Map<string, string>();
  for (const m of src.matchAll(/import \{([^}]+)\} from "@\/([^"]+)";/g))
    for (const name of m[1].split(",").map((n) => n.trim())) if (name) from.set(name, m[2]);
  const exports = /^export const (?:GET|POST|PUT|PATCH|DELETE) = (\w+)(\(.*\))?;/gm;
  return [...src.matchAll(exports)].map((m) => {
    const [name, factory] = [m[1], !!m[2]];
    const mod = from.get(name);
    if (!mod) return { name, body: null };
    const lib = readFileSync(path.join(APP, "..", `${mod}.ts`), "utf8");
    if (!factory) {
      const body = lib.split(/^export async function /m).find((b) => b.startsWith(`${name}(`));
      return { name, body: body ?? null };
    }
    // `export const POST = mobileStart("topic")`: the handler is the function it returns.
    const maker = lib.split(/^export function /m).find((b) => b.startsWith(`${name}(`));
    const inner = maker?.split(/return async \(request: Request[^)]*\) => /)[1];
    return { name, body: inner ? `handler() ${inner}` : null };
  });
}
