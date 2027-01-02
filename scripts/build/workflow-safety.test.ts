import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * WUI2 guard (founder, 17 December 2026): the isolated branches must never reach the hosted
 * database or any secret through GitHub Actions. A workflow that uses a secret may run on push or
 * pull request only for branches it names explicitly, and never for the isolated branches. The
 * always-on CI workflow must use no secrets and only its own throwaway database.
 */
const ISOLATED = ["wraggies-unified-candidate", "learners-cra5a-academic-calendar"];
const DIR = ".github/workflows";

function workflows() {
  return readdirSync(DIR)
    .filter((f) => f.endsWith(".yml") || f.endsWith(".yaml"))
    .map((f) => ({ file: f, text: readFileSync(`${DIR}/${f}`, "utf8") }));
}

/** The lines of the top-level `on:` block, comments removed. */
function onBlock(text: string): string[] {
  const lines = text.split("\n").map((l) => l.replace(/\s+#.*$/, "").replace(/^\s*#.*$/, ""));
  const start = lines.findIndex((l) => /^(on|"on"|'on'):/.test(l));
  if (start < 0) return [];
  const out = [lines[start]];
  for (const l of lines.slice(start + 1)) {
    if (/^\S/.test(l)) break;
    out.push(l);
  }
  return out;
}

/** Each trigger with the text of its settings, e.g. push -> "branches: [integration]". */
function triggers(text: string): Map<string, string> {
  const block = onBlock(text);
  const map = new Map<string, string>();
  const inline = block[0].replace(/^[^:]+:\s*/, "").trim();
  if (inline) {
    for (const t of inline.replace(/[[\]]/g, "").split(",")) map.set(t.trim(), "");
    return map;
  }
  let current = "";
  for (const l of block.slice(1)) {
    const m = /^ {2}([a-z_]+):\s*(.*)$/.exec(l);
    if (m) {
      current = m[1];
      map.set(current, m[2]);
    } else if (current && l.trim()) {
      map.set(current, `${map.get(current)}\n${l}`);
    }
  }
  return map;
}

/** The branch names a trigger lists (inline `[a, b]` or one `- a` per line). */
function branchesOf(settings: string): string[] {
  const lines = settings.split("\n");
  const i = lines.findIndex((l) => /^\s*branches:/.test(l));
  if (i < 0) return [];
  const inline = lines[i].replace(/^\s*branches:\s*/, "").trim();
  const items = inline
    ? inline.replace(/[[\]]/g, "").split(",")
    : lines
        .slice(i + 1)
        .filter((l, k, all) => all.slice(0, k + 1).every((x) => /^\s*-\s/.test(x)))
        .map((l) => l.replace(/^\s*-\s*/, ""));
  return items.map((b) => b.trim().replace(/^["']|["']$/g, "")).filter(Boolean);
}

describe("GitHub workflows cannot reach secrets or the hosted database from isolated branches", () => {
  it("parses at least the known workflows", () => {
    const names = workflows().map((w) => w.file);
    expect(names).toContain("ci.yml");
    for (const w of workflows()) expect(triggers(w.text).size).toBeGreaterThan(0);
  });

  it("no workflow uses pull_request_target", () => {
    for (const w of workflows()) expect(triggers(w.text).has("pull_request_target")).toBe(false);
  });

  it("a workflow that uses secrets runs on push or pull request only for named branches, never an isolated one", () => {
    for (const w of workflows()) {
      if (!/secrets\./.test(w.text)) continue;
      // Founder-approved WUI2 exception (18 December 2026): the temporary test environment alone may
      // read exactly one secret, TEST_ENVIRONMENT_PASSWORD, which opens only throwaway environments.
      if (w.file === "test-environment.yml") {
        // Founder approval (18 December 2026): also the Expo token, so Expo Go opens it signed in.
        expect([...new Set(w.text.match(/secrets\.[A-Za-z_]+/g))].sort()).toEqual([
          "secrets.Expo",
          "secrets.TEST_ENVIRONMENT_PASSWORD",
        ]);
        continue;
      }
      for (const [name, settings] of triggers(w.text)) {
        if (name !== "push" && name !== "pull_request") continue;
        const branches = branchesOf(settings);
        expect(branches.length, `${w.file}: ${name} must name its branches`).toBeGreaterThan(0);
        for (const b of branches) {
          expect(b, `${w.file}: ${name} must not use wildcards`).not.toMatch(/[*?!]/);
          expect(ISOLATED, `${w.file}: ${name}`).not.toContain(b);
        }
      }
    }
  });

  it("the always-on CI workflow uses no secrets and only a local database", () => {
    const ci = readFileSync(`${DIR}/ci.yml`, "utf8");
    expect(ci).not.toMatch(/secrets\./);
    const urls = ci.match(/postgres(ql)?:\/\/[^\s"']+/g) ?? [];
    expect(urls.length).toBeGreaterThan(0);
    for (const u of urls) expect(new URL(u).hostname).toBe("localhost");
  });

  // WUI3R (founder, 17 December 2026): the candidate's own mobile check verifies only.
  it.each(["candidate-mobile-verification.yml", "candidate-mtl-library.yml"])(
    "%s uses no secrets, no deployment and no hosted database",
    (file) => {
      const w = readFileSync(`${DIR}/${file}`, "utf8");
      expect(w).not.toMatch(/secrets\./);
      expect(w).not.toMatch(/EXPO_TOKEN|VERCEL|vercel|eas (build|submit|update)|prisma migrate/);
      expect(w).toMatch(/^permissions:\n {2}contents: read$/m);
      expect(w).toMatch(/persist-credentials: false/);
      const urls = w.match(/postgres(ql)?:\/\/[^\s"']+/g) ?? [];
      for (const u of urls) expect(new URL(u).hostname).toBe("localhost");
    },
  );
});

describe("the required check for integration and main cannot be met by a light or skipped run", () => {
  const ci = readFileSync(`${DIR}/ci.yml`, "utf8");
  const req = readFileSync(`${DIR}/ci-required.yml`, "utf8");

  it("Required full CI runs only for pull requests into integration and main", () => {
    const t = triggers(req);
    expect([...t.keys()]).toEqual(["pull_request"]);
    expect(branchesOf(t.get("pull_request") ?? "").sort()).toEqual(["integration", "main"]);
  });

  it("it always runs the CI workflow at the full level", () => {
    expect(req).toMatch(/uses: \.\/\.github\/workflows\/ci\.yml\s+with:\s+force_full: true/);
  });

  it("the required job can never be skipped and fails unless the full CI succeeded at level full", () => {
    const job = req.slice(req.indexOf("  required-full-ci:"));
    expect(job).toMatch(/if: always\(\)/);
    expect(job).toMatch(/test "\$RESULT" = success/);
    expect(job).toMatch(/test "\$LEVEL" = full/);
  });

  it("CI never runs its own (skippable) pull-request run for integration or main", () => {
    const pr = triggers(ci).get("pull_request") ?? "";
    expect(pr).toMatch(/branches-ignore: \[integration, main\]/);
  });

  it("CI chooses light only for a push to a work branch, never when forced", () => {
    expect(ci).toMatch(/\[ "\$FORCE_FULL" != true \] && \[ "\$EVENT" = push \]/);
    expect(ci).toMatch(
      /"\$REF" != refs\/heads\/integration \] && \[ "\$REF" != refs\/heads\/main \]/,
    );
  });

  it("at full level ci-result requires every job to have succeeded", () => {
    expect(ci).toMatch(
      /level === "full" \? \["scope", "static", "unit", "db", "e2e"\] : \["scope", "static"\]/,
    );
  });
});
