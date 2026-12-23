/**
 * Temporary test environment (docs/test-environment.md): a small password gate between the
 * public tunnel and the app.
 *
 * - Website pages ask for a browser password (username "tester", password: the founder's
 *   private TEST_ENVIRONMENT_PASSWORD). Without it nobody can see the site, sign up or sign in.
 * - The phone API (/api/mobile/v1/) passes straight through: every call there already needs a
 *   device token, which only a signed-in parent can create with a link code.
 *
 * Usage: TEST_ENVIRONMENT_PASSWORD=... node gate.mjs <listen port> <app port>
 */
import { timingSafeEqual } from "node:crypto";
import http from "node:http";

export const PHONE_API = "/api/mobile/v1/";
export const USERNAME = "tester";

export function allowed(url, authorization, password) {
  if ((url ?? "").startsWith(PHONE_API)) return true;
  const m = /^Basic ([A-Za-z0-9+/=]+)$/.exec(authorization ?? "");
  if (!m) return false;
  const given = Buffer.from(m[1], "base64");
  const want = Buffer.from(`${USERNAME}:${password}`);
  return given.length === want.length && timingSafeEqual(given, want);
}

export function startGate({ listenPort, appPort, password }) {
  const server = http.createServer((req, res) => {
    if (!allowed(req.url, req.headers.authorization, password)) {
      res.writeHead(401, {
        "WWW-Authenticate": 'Basic realm="Wraggies temporary test environment", charset="UTF-8"',
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
      });
      res.end("Wraggies temporary test environment: password required.\n");
      return;
    }
    const headers = { ...req.headers };
    // The app never sees the gate password; the phone's own Bearer token passes unchanged.
    if (/^Basic /i.test(headers.authorization ?? "")) delete headers.authorization;
    const upstream = http.request(
      { host: "127.0.0.1", port: appPort, method: req.method, path: req.url, headers },
      (up) => {
        res.writeHead(up.statusCode ?? 502, up.headers);
        up.pipe(res);
      },
    );
    upstream.on("error", () => {
      if (!res.headersSent) res.writeHead(502, { "Content-Type": "text/plain" });
      res.end("The app is still starting. Try again in a minute.\n");
    });
    req.pipe(upstream);
  });
  return new Promise((resolve) => server.listen(listenPort, "127.0.0.1", () => resolve(server)));
}

if (process.argv[1]?.endsWith("gate.mjs")) {
  const password = process.env.TEST_ENVIRONMENT_PASSWORD ?? "";
  if (password.length < 12) {
    console.error("TEST_ENVIRONMENT_PASSWORD must have 12+ characters.");
    process.exit(1);
  }
  const [listenPort, appPort] = process.argv.slice(2).map(Number);
  await startGate({ listenPort, appPort, password });
  console.log(`Gate listening on ${listenPort}, app on ${appPort}.`);
}
