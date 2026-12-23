import { readFileSync } from "node:fs";
import type { AddressInfo } from "node:net";
import http from "node:http";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { allowed, startGate } from "./gate.mjs";
import { refuseUnlessTemporary } from "./prepare";

const PASSWORD = "a-long-private-test-password";
const basic = (u: string, p: string) => `Basic ${Buffer.from(`${u}:${p}`).toString("base64")}`;

describe("test environment setup refuses anything but a local throwaway database", () => {
  const ok = {
    TEST_ENVIRONMENT: "temporary",
    DATABASE_URL: "postgresql://learners:x@localhost:5432/learners_test",
    TEST_ENVIRONMENT_PASSWORD: PASSWORD,
  };
  it("runs for a database on this machine", () => {
    expect(refuseUnlessTemporary(ok)).toBe(PASSWORD);
  });
  it("refuses a hosted database, a Vercel build, a missing switch or a short password", () => {
    const neon = "postgresql://u:p@ep-example.eu-central-1.aws.neon.tech/neondb";
    expect(() => refuseUnlessTemporary({ ...ok, DATABASE_URL: neon })).toThrow(/not on this/);
    expect(() => refuseUnlessTemporary({ ...ok, VERCEL: "1" })).toThrow(/Vercel/);
    expect(() => refuseUnlessTemporary({ ...ok, TEST_ENVIRONMENT: undefined })).toThrow();
    expect(() => refuseUnlessTemporary({ ...ok, TEST_ENVIRONMENT_PASSWORD: "short" })).toThrow();
  });
});

describe("password gate", () => {
  it("lets the phone API through and asks for the password everywhere else", () => {
    expect(allowed("/api/mobile/v1/children", undefined, PASSWORD)).toBe(true);
    expect(allowed("/", undefined, PASSWORD)).toBe(false);
    expect(allowed("/signup", basic("tester", "wrong-password-xx"), PASSWORD)).toBe(false);
    expect(allowed("/api/auth/sign-in", undefined, PASSWORD)).toBe(false);
    expect(allowed("/api/mobile/v2/x", undefined, PASSWORD)).toBe(false);
    expect(allowed("/", basic("tester", PASSWORD), PASSWORD)).toBe(true);
  });

  let app: http.Server;
  let gate: http.Server;
  let seen: http.IncomingHttpHeaders | undefined;
  const port = (s: http.Server) => (s.address() as AddressInfo).port;
  beforeAll(async () => {
    app = http.createServer((req, res) => {
      seen = req.headers;
      res.end("app:" + req.url);
    });
    await new Promise<void>((r) => app.listen(0, "127.0.0.1", () => r()));
    gate = await startGate({ listenPort: 0, appPort: port(app), password: PASSWORD });
  });
  afterAll(() => {
    gate.close();
    app.close();
  });
  const get = (path: string, auth?: string) =>
    fetch(`http://127.0.0.1:${port(gate)}${path}`, {
      headers: auth ? { authorization: auth } : {},
    });

  it("forwards allowed requests and never passes the gate password to the app", async () => {
    const page = await get("/", basic("tester", PASSWORD));
    expect(await page.text()).toBe("app:/");
    expect(seen?.authorization).toBeUndefined();
    const phone = await get("/api/mobile/v1/children", "Bearer device-token");
    expect(await phone.text()).toBe("app:/api/mobile/v1/children");
    expect(seen?.authorization).toBe("Bearer device-token");
  });
  it("refuses pages without the password", async () => {
    const res = await get("/");
    expect(res.status).toBe(401);
    expect(res.headers.get("www-authenticate")).toMatch(/^Basic/);
  });
});

describe("test environment workflow", () => {
  const wf = readFileSync(".github/workflows/test-environment.yml", "utf8");
  it("never reaches the hosted database or Vercel and keeps one run at a time", () => {
    expect(wf).not.toMatch(/neon|vercel|DATABASE_URL_UNPOOLED|secrets\.DATABASE/i);
    expect(wf).toMatch(/cancel-in-progress: true/);
    expect(wf).toMatch(/DATABASE_URL: postgresql:\/\/learners:[^@]+@localhost:5432\//);
    expect(wf).toMatch(/TEST_ENVIRONMENT: temporary/);
  });
  it("shared-preview mode (#15): off by default, no server or database in the run, address typed on the phone", () => {
    expect(wf).toContain("SHARED_PREVIEW: ${{ inputs.backend == 'shared-preview' && '1' || '0' }}");
    expect(wf).toMatch(/options: \["this-run", "shared-preview"\]\n\s+default: "this-run"/);
    // Preview tools (the Preview connection screen) only in shared-preview mode.
    expect(wf).toContain(
      "EXPO_PUBLIC_PREVIEW_TOOLS: ${{ inputs.backend == 'shared-preview' && '1' || '0' }}",
    );
    // No server address is built in; the throwaway database, build and app steps are skipped.
    expect(wf).toContain(
      '[ "$SHARED_PREVIEW" = "1" ] || export EXPO_PUBLIC_LEARNERS_API_URL="$SERVER_URL"',
    );
    for (const step of [
      "Throwaway database in this runner",
      "Start the app behind the password gate",
      "Self-check through the public address",
    ])
      expect(wf).toMatch(new RegExp(`name: ${step}[^\\n]*\\n\\s+if: env\\.SHARED_PREVIEW != '1'`));
    expect(wf).toContain("learners.preview.connection.v1");
    // The keep-open step runs in both modes and must not need the throwaway server's address.
    expect(wf).toContain('echo "Server: ${SERVER_URL:-the shared preview, typed on the phone}"');
    // Its summary ends the step: the throwaway-server summary (with its address) must not follow.
    expect(wf).toMatch(
      /into chat or GitHub\."\n\s+\} >> "\$GITHUB_STEP_SUMMARY"\n(\s+#.*\n)?\s+exit 0\n/,
    );
  });
  it("is the release candidate by default: founder approval applied, drafts off unless chosen", () => {
    // Founder decision, 22 December 2026: as a paying family would see it.
    expect(wf).toContain(
      "ALLOW_DRAFT_CONTENT: ${{ inputs.content == 'drafts' && 'true' || 'false' }}",
    );
    expect(wf).toMatch(/default: "release-candidate"/);
    expect(wf).toMatch(/prepare\.ts --approve/);
    expect(wf.indexOf("prepare.ts --approve")).toBeLessThan(wf.indexOf("prepare.ts --learners"));
    // One application (founder directive, 22 December 2026): features use production's defaults,
    // so the workflow sets no feature switches (none can be quietly turned off here either).
    for (const name of ["TEACHING_ENGINE", "PIZZA_SHOP", "EARLY_HELP"])
      expect(wf).not.toMatch(new RegExp(`^\\s*${name}:`, "m"));
    // Engines v4.4 and v4.5 (FD-0069): v4.3 unless chosen for synthetic testing; a phone request
    // (no inputs) never switches them on.
    expect(wf).toContain(
      "RETEACH_V44: ${{ (inputs.engine == 'v4.4' || inputs.engine == 'v4.5') && 'true' || 'false' }}",
    );
    expect(wf).toContain("TEACHING_V45: ${{ inputs.engine == 'v4.5' && 'true' || 'false' }}");
    expect(wf).toMatch(/engine:[\s\S]*?default: "v4.3"/);
    expect(wf).toMatch(/APP_ENV: preview/);
    expect(wf).toMatch(/MAIL_TRANSPORT: memory/);
  });
});
