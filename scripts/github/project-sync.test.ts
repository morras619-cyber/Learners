import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  compareBoard,
  desiredFields,
  needsSync,
  normalise,
  planUpdates,
  QUERIES,
} from "./project-sync.mjs";

const opts = (...names: string[]) => names.map((name, i) => ({ id: `o${i}-${name}`, name }));
const FIELDS = [
  {
    id: "fS",
    name: "Status",
    options: opts(
      "Backlog",
      "Ready",
      "In Progress",
      "In Review",
      "Founder Approval",
      "Integrated",
      "Blocked",
    ),
  },
  { id: "fO", name: "Owner", options: opts("Founder", "Claude", "Astra", "ChatGPT") },
  {
    id: "fW",
    name: "Workstream",
    options: opts("Educational Intelligence", "Repository and Governance"),
  },
  { id: "fP", name: "Priority", options: opts("P1 — Critical", "P2 — Urgent") },
];

describe("project sync: labels decide the board fields", () => {
  it("maps one label of each family to its board option", () => {
    const { wanted, problems } = desiredFields([
      "status: In Review",
      "owner: Claude",
      "workstream: Educational Intelligence",
      "priority: P1 — Critical",
      "bug",
    ]);
    expect(problems).toEqual([]);
    const { updates, problems: p2 } = planUpdates(wanted, FIELDS);
    expect(p2).toEqual([]);
    expect(updates).toEqual([
      { fieldId: "fS", field: "Status", optionId: "o3-In Review" },
      { fieldId: "fO", field: "Owner", optionId: "o1-Claude" },
      { fieldId: "fW", field: "Workstream", optionId: "o0-Educational Intelligence" },
      { fieldId: "fP", field: "Priority", optionId: "o0-P1 — Critical" },
    ]);
  });

  it("treats a plain hyphen and an em dash in priority names as the same", () => {
    expect(normalise("P1 - Critical")).toBe(normalise("P1 — Critical"));
    const { updates } = planUpdates(desiredFields(["priority: P2 - Urgent"]).wanted, FIELDS);
    expect(updates.find((u) => u.field === "Priority")?.optionId).toBe("o1-P2 — Urgent");
  });

  it("clears Owner, Workstream and Priority when their label is removed, but keeps Status", () => {
    const { wanted } = desiredFields(["owner: Astra"]);
    expect(wanted.has("Status")).toBe(false);
    expect(wanted.get("Workstream")).toBeNull();
    expect(wanted.get("Priority")).toBeNull();
  });

  it("still clears the fields when the last board label is removed from an issue on the board", () => {
    expect(needsSync(["bug"], true)).toBe(true);
    expect(needsSync([], true)).toBe(true);
    const { wanted } = desiredFields(["bug"]);
    expect([...wanted.entries()]).toEqual([
      ["Owner", null],
      ["Workstream", null],
      ["Priority", null],
    ]);
  });

  it("leaves alone an issue that has no board labels and is not on the board", () => {
    expect(needsSync(["bug"], false)).toBe(false);
    expect(needsSync(["owner: Claude"], false)).toBe(true);
  });

  it("refuses to guess when an issue has two labels of one family", () => {
    const { wanted, problems } = desiredFields(["status: Ready", "status: Blocked"]);
    expect(wanted.has("Status")).toBe(false);
    expect(problems).toEqual(["Status: 2 labels; left unchanged"]);
  });

  it("reports a label value the board has no option for instead of setting something else", () => {
    const { updates, problems } = planUpdates(desiredFields(["owner: Somebody"]).wanted, FIELDS);
    expect(updates.find((u) => u.field === "Owner")).toBeUndefined();
    expect(problems).toContain('Owner: no option "Somebody" on the board');
  });

  it("every repository label of the four families matches a real board option", () => {
    // The board options as the founder configured them, 22 December 2026.
    const board = [
      {
        id: "s",
        name: "Status",
        options: opts(
          "Backlog",
          "Ready",
          "In Progress",
          "In Review",
          "Founder Approval",
          "Integrated",
          "Blocked",
        ),
      },
      { id: "o", name: "Owner", options: opts("Founder", "Claude", "Astra", "ChatGPT") },
      {
        id: "w",
        name: "Workstream",
        options: opts(
          "Educational Intelligence",
          "Curriculum and Content",
          "Design and Graphics",
          "Application Development",
          "Infrastructure and Security",
          "Business and Commercial",
          "Repository and Governance",
        ),
      },
      {
        id: "p",
        name: "Priority",
        options: opts(
          "P1 — Critical",
          "P2 — Urgent",
          "P3 — High",
          "P4 — Medium",
          "P5 — Low",
          "P6 — Future",
          "P7 — Deferred",
        ),
      },
    ];
    for (const f of board) {
      for (const o of f.options) {
        const prefix = `${f.name.toLowerCase()}: `;
        const { updates, problems } = planUpdates(desiredFields([prefix + o.name]).wanted, board);
        expect(problems, prefix + o.name).toEqual([]);
        expect(updates.find((u) => u.field === f.name)?.optionId).toBe(o.id);
      }
    }
  });
});

describe("reading the board back", () => {
  const labels = ["status: Founder Approval", "owner: Founder", "priority: P1 — Critical"];
  const shown = { Status: "Founder Approval", Owner: "Founder", Priority: "P1 - Critical" };
  const board = (...cards: [number, Record<string, string | null>, boolean?][]) =>
    new Map(cards.map(([n, s, archived = false]) => [n, { archived, shown: s }]));
  const issue = (number: number, names = labels, open = true) => ({ number, open, labels: names });

  it("finds nothing when the cards show what the labels say, and lists what waits", () => {
    const r = compareBoard([issue(7)], board([7, shown]));
    expect(r).toEqual({ differences: [], waiting: [7] });
  });

  it("reports a missing card, a wrong value and a value that should be empty", () => {
    const wrong = { ...shown, Owner: "Claude", Workstream: "Educational Intelligence" };
    const r = compareBoard([issue(7), issue(8), issue(9, ["bug"])], board([7, wrong]));
    expect(r.differences).toEqual([
      '#7: Owner shows "Claude", label says "Founder"',
      '#7: Workstream shows "Educational Intelligence", label says ""',
      "#8: not on the board",
    ]);
  });

  it("counts as waiting only what the board shows, not what a label says", () => {
    const r = compareBoard([issue(7)], board([7, { ...shown, Status: "Ready" }]));
    expect(r.waiting).toEqual([]);
    expect(r.differences).toHaveLength(1);
  });

  it("checks closed issues too, but they never wait for the founder", () => {
    const closed = issue(
      7,
      ["status: Integrated", "owner: Founder", "priority: P1 — Critical"],
      false,
    );
    const r = compareBoard([closed], board([7, shown]));
    expect(r.waiting).toEqual([]);
    expect(r.differences).toEqual(['#7: Status shows "Founder Approval", label says "Integrated"']);
  });

  it("reports a card that kept its Status after the label was removed", () => {
    const r = compareBoard([issue(7, labels.slice(1))], board([7, shown]));
    expect(r.differences).toEqual([
      '#7: Status shows "Founder Approval", but there is no single status label',
    ]);
  });

  it("accepts an archived card for a closed issue only", () => {
    const cards = board([7, shown, true], [8, shown, true]);
    const r = compareBoard([issue(7, labels, false), issue(8)], cards);
    expect(r.differences).toEqual(["#8: its card is archived; restore it by hand"]);
    expect(r.waiting).toEqual([]);
  });

  it("never asks for the name or text of a card, because these logs are public", () => {
    for (const [name, query] of Object.entries(QUERIES))
      expect(query, name).not.toMatch(/title|body|text|draft|pullrequest|login/i);
  });
});

describe("project sync workflow: least privilege and no untrusted triggers", () => {
  const yml = readFileSync(".github/workflows/project-sync.yml", "utf8");

  it("runs only on issue label changes and a manual run, never on pull requests", () => {
    expect(yml).toMatch(/issues:\s*\n\s*types: \[labeled, unlabeled\]/);
    expect(yml).toContain("workflow_dispatch:");
    const triggers = yml.slice(yml.indexOf("\non:"), yml.indexOf("\npermissions:"));
    expect(triggers).not.toMatch(/pull_request|issue_comment|schedule|push/);
    // A pull request's label change never reaches the job.
    expect(yml).toContain("github.event.issue.pull_request == null");
  });

  it("gives the built-in token no permissions and keeps the project token in a protected environment", () => {
    expect(yml).toMatch(/^permissions: \{\}/m);
    expect(yml).toContain("environment: project-sync");
    expect(yml).toContain("persist-credentials: false");
    expect(yml).toContain("PROJECT_SYNC_TOKEN: ${{ secrets.PROJECT_SYNC_TOKEN }}");
    // Only the secret's own expression may mention the secret, and nothing echoes it.
    expect(yml.match(/secrets\./g)).toHaveLength(1);
    expect(yml).not.toMatch(/echo .*PROJECT_SYNC_TOKEN/);
  });

  it("skips label changes outside the four families, and never reads issue text into the shell", () => {
    expect(yml).toContain("startsWith(github.event.label.name, 'status: ')");
    expect(yml).not.toMatch(/github\.event\.issue\.(title|body)/);
    expect(yml).not.toMatch(/github\.event\.label\.name \}\}/);
  });

  it("a run with nothing to do cannot cancel a sync that is still busy", () => {
    expect(yml).not.toMatch(/^concurrency:/m);
    expect(yml.indexOf("concurrency:")).toBeGreaterThan(yml.indexOf("    if: >-"));
    expect(yml).toContain("cancel-in-progress: ${{ !inputs.dry_run }}");
  });

  it("pins every action to a full commit", () => {
    for (const m of yml.matchAll(/uses: (\S+)/g)) expect(m[1], m[1]).toMatch(/@[0-9a-f]{40}$/);
  });
});
