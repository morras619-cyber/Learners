// Mirrors the four label families onto the private project board "Wraggies Product Development".
// Labels are the authoritative record (founder, 22 December 2026, FD-0063 and FD-0065); the
// board's own fields follow them. Run only by .github/workflows/project-sync.yml.
//
// Safety: no dependencies; the token comes from the environment and is never printed; issue titles
// and bodies are never read or logged; only label names matching the fixed families below are
// used, and only to pick an existing option on the board.

/** @typedef {"Status" | "Owner" | "Workstream" | "Priority"} FieldName */

/** Label prefix → board field. */
export const FAMILIES = /** @type {const} */ ({
  "status: ": "Status",
  "owner: ": "Owner",
  "workstream: ": "Workstream",
  "priority: ": "Priority",
});

/** Fields left as they are when an issue has no label of that family. */
const KEEP_WHEN_UNLABELLED = new Set(["Status"]);

/** Compares option names ignoring case, spaces and the kind of dash. */
export function normalise(name) {
  return name
    .toLowerCase()
    .replace(/[\u2012-\u2015\u2212-]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * What each field should hold, from an issue's label names.
 * @param {string[]} labelNames
 * @returns {{ wanted: Map<FieldName, string | null>, problems: string[] }}
 *   wanted: value to set, or null to clear; a field missing from the map is left as it is.
 */
export function desiredFields(labelNames) {
  /** @type {Map<FieldName, string[]>} */
  const found = new Map();
  for (const name of labelNames) {
    for (const [prefix, field] of Object.entries(FAMILIES)) {
      if (name.startsWith(prefix)) {
        const list = found.get(/** @type {FieldName} */ (field)) ?? [];
        list.push(name.slice(prefix.length).trim());
        found.set(/** @type {FieldName} */ (field), list);
      }
    }
  }
  /** @type {Map<FieldName, string | null>} */
  const wanted = new Map();
  const problems = [];
  for (const field of /** @type {FieldName[]} */ (Object.values(FAMILIES))) {
    const values = found.get(field) ?? [];
    if (values.length > 1) {
      problems.push(`${field}: ${values.length} labels; left unchanged`);
    } else if (values.length === 1) {
      wanted.set(field, values[0]);
    } else if (!KEEP_WHEN_UNLABELLED.has(field)) {
      wanted.set(field, null);
    }
  }
  return { wanted, problems };
}

/**
 * Matches wanted values to the board's single-select options.
 * @param {Map<FieldName, string | null>} wanted
 * @param {{ id: string, name: string, options?: { id: string, name: string }[] }[]} fields
 * @returns {{ updates: { fieldId: string, field: string, optionId: string | null }[], problems: string[] }}
 */
export function planUpdates(wanted, fields) {
  const updates = [];
  const problems = [];
  for (const [field, value] of wanted) {
    const f = fields.find((x) => normalise(x.name) === normalise(field) && x.options);
    if (!f) {
      problems.push(`${field}: no single-select field of that name on the board`);
      continue;
    }
    if (value === null) {
      updates.push({ fieldId: f.id, field, optionId: null });
      continue;
    }
    const option = (f.options ?? []).find((o) => normalise(o.name) === normalise(value));
    if (!option) problems.push(`${field}: no option "${value}" on the board`);
    else updates.push({ fieldId: f.id, field, optionId: option.id });
  }
  return { updates, problems };
}

/**
 * An issue with no board labels is left alone unless it is already on the board: then its last
 * label was just removed, and Owner, Workstream and Priority must be cleared.
 * @param {string[]} labelNames
 * @param {boolean} onBoard
 */
export function needsSync(labelNames, onBoard) {
  return onBoard || labelNames.some((n) => Object.keys(FAMILIES).some((p) => n.startsWith(p)));
}

/**
 * Compares what the board really shows with the labels.
 * @param {{ number: number, open: boolean, labels: string[] }[]} issues
 * @param {Map<number, { archived: boolean, shown: Record<string, string | null> }>} board
 * @returns {{ differences: string[], waiting: number[] }} `waiting`: open issues whose card
 *   really shows "Founder Approval"
 */
export function compareBoard(issues, board) {
  const differences = [];
  const waiting = [];
  for (const { number, open, labels } of issues) {
    const card = board.get(number);
    if (card?.archived) {
      // The board may archive finished work by itself; an open issue must stay visible.
      if (open) differences.push(`#${number}: its card is archived; restore it by hand`);
      continue;
    }
    const status = card?.shown.Status ?? "";
    if (open && normalise(status) === "founder approval") waiting.push(number);
    if (!needsSync(labels, Boolean(card))) continue;
    if (!card) {
      differences.push(`#${number}: not on the board`);
      continue;
    }
    const { wanted } = desiredFields(labels);
    // The sync keeps a card's Status when its label goes away, so say it when that happens.
    if (status && !wanted.has("Status"))
      differences.push(`#${number}: Status shows "${status}", but there is no single status label`);
    for (const [field, value] of wanted) {
      const shown = card.shown[field] ?? "";
      if (normalise(shown) !== normalise(value ?? ""))
        differences.push(`#${number}: ${field} shows "${shown}", label says "${value ?? ""}"`);
    }
  }
  return { differences, waiting: waiting.sort((x, y) => x - y) };
}

// ---------- GitHub calls (not used by the tests) ----------

async function graphql(token, query, variables) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      authorization: `bearer ${token}`,
      "content-type": "application/json",
      "user-agent": "wraggies-project-sync",
    },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) {
    const msg = (json.errors ?? []).map((e) => e.message).join("; ") || `HTTP ${res.status}`;
    throw new Error(`GitHub API: ${msg}`);
  }
  return json.data;
}

const PROJECT_QUERY = `query($login: String!, $number: Int!) {
  user(login: $login) { projectV2(number: $number) { id
    fields(first: 50) { nodes { ... on ProjectV2SingleSelectField { id name options { id name } } } } } } }`;

const ISSUE_QUERY = `query($owner: String!, $repo: String!, $number: Int!) {
  repository(owner: $owner, name: $repo) { issue(number: $number) { id number
    labels(first: 50) { nodes { name } }
    projectItems(first: 20) { nodes { id project { id } } } } } }`;

const ISSUES_PAGE = `query($owner: String!, $repo: String!, $after: String) {
  repository(owner: $owner, name: $repo) { issues(first: 50, after: $after, states: [OPEN, CLOSED]) {
    pageInfo { hasNextPage endCursor } nodes { number state labels(first: 50) { nodes { name } } } } } }`;

// Reads the cards back. Only issues are asked for: a private draft item gives no content here,
// and nothing about it is ever printed (these logs are public).
const ONE_VALUE = "{ ... on ProjectV2ItemFieldSingleSelectValue { name } }";
const BOARD_PAGE = `query($id: ID!, $after: String, $status: String!, $owner: String!,
  $workstream: String!, $priority: String!) { node(id: $id) { ... on ProjectV2 {
  items(first: 100, after: $after) { pageInfo { hasNextPage endCursor } nodes { isArchived
    content { ... on Issue { number repository { nameWithOwner } } }
    Status: fieldValueByName(name: $status) ${ONE_VALUE}
    Owner: fieldValueByName(name: $owner) ${ONE_VALUE}
    Workstream: fieldValueByName(name: $workstream) ${ONE_VALUE}
    Priority: fieldValueByName(name: $priority) ${ONE_VALUE} } } } } }`;

/** Every question asked for a public log; a test keeps names and texts out of them. */
export const QUERIES = { ISSUE_QUERY, ISSUES_PAGE, BOARD_PAGE };

/** What the board shows for each issue of this repository (private drafts are left out). */
async function readBoard(token, ctx) {
  const board = new Map();
  // The board's own spelling of each field, matched the same loose way as when writing.
  const spelled = (name) => ctx.fields.find((f) => normalise(f.name) === normalise(name))?.name;
  const names = {
    status: spelled("Status") ?? "Status",
    owner: spelled("Owner") ?? "Owner",
    workstream: spelled("Workstream") ?? "Workstream",
    priority: spelled("Priority") ?? "Priority",
  };
  let after = null;
  do {
    const data = await graphql(token, BOARD_PAGE, { id: ctx.projectId, after, ...names });
    const items = data.node.items;
    for (const item of items.nodes) {
      const repo = item.content?.repository?.nameWithOwner?.toLowerCase();
      if (repo !== `${ctx.owner}/${ctx.repo}`.toLowerCase()) continue;
      const shown = {};
      for (const f of ["Status", "Owner", "Workstream", "Priority"])
        shown[f] = item[f]?.name ?? null;
      board.set(item.content.number, { archived: item.isArchived, shown });
    }
    after = items.pageInfo.hasNextPage ? items.pageInfo.endCursor : null;
  } while (after);
  return board;
}

async function syncIssue(token, ctx, number, dryRun) {
  const data = await graphql(token, ISSUE_QUERY, { owner: ctx.owner, repo: ctx.repo, number });
  const issue = data.repository?.issue;
  if (!issue) return { number, skipped: "not an issue" };
  const labels = issue.labels.nodes.map((l) => l.name);
  let itemId = issue.projectItems.nodes.find((n) => n.project.id === ctx.projectId)?.id;
  if (!needsSync(labels, Boolean(itemId))) return { number, skipped: "no board labels" };
  const { wanted, problems: p1 } = desiredFields(labels);
  const { updates, problems: p2 } = planUpdates(wanted, ctx.fields);
  if (dryRun) return { number, updates: updates.map((u) => u.field), problems: [...p1, ...p2] };
  if (!itemId) {
    const added = await graphql(
      token,
      `
        mutation ($p: ID!, $c: ID!) {
          addProjectV2ItemById(input: { projectId: $p, contentId: $c }) {
            item {
              id
            }
          }
        }
      `,
      { p: ctx.projectId, c: issue.id },
    );
    itemId = added.addProjectV2ItemById.item.id;
  }
  for (const u of updates) {
    if (u.optionId) {
      await graphql(
        token,
        `
          mutation ($p: ID!, $i: ID!, $f: ID!, $o: String!) {
            updateProjectV2ItemFieldValue(
              input: { projectId: $p, itemId: $i, fieldId: $f, value: { singleSelectOptionId: $o } }
            ) {
              projectV2Item {
                id
              }
            }
          }
        `,
        { p: ctx.projectId, i: itemId, f: u.fieldId, o: u.optionId },
      );
    } else {
      await graphql(
        token,
        `
          mutation ($p: ID!, $i: ID!, $f: ID!) {
            clearProjectV2ItemFieldValue(input: { projectId: $p, itemId: $i, fieldId: $f }) {
              projectV2Item {
                id
              }
            }
          }
        `,
        { p: ctx.projectId, i: itemId, f: u.fieldId },
      );
    }
  }
  return { number, updates: updates.map((u) => u.field), problems: [...p1, ...p2] };
}

async function main() {
  const token = process.env.PROJECT_SYNC_TOKEN;
  if (!token) throw new Error("PROJECT_SYNC_TOKEN is not set");
  const [owner, repo] = (process.env.GITHUB_REPOSITORY ?? "").split("/");
  const login = process.env.PROJECT_OWNER ?? owner;
  const projectNumber = Number(process.env.PROJECT_NUMBER ?? "1");
  const dryRun = process.env.DRY_RUN === "true";
  const only = process.env.ISSUE_NUMBER ? Number(process.env.ISSUE_NUMBER) : null;
  if (!owner || !repo || !Number.isInteger(projectNumber))
    throw new Error("Bad repository or project");
  if (only !== null && !Number.isInteger(only)) throw new Error("Bad issue number");

  const p = await graphql(token, PROJECT_QUERY, { login, number: projectNumber });
  const project = p.user?.projectV2;
  if (!project) throw new Error("Project not found, or the token cannot see it");
  const ctx = {
    owner,
    repo,
    projectId: project.id,
    fields: project.fields.nodes.filter((f) => f && f.options),
  };

  const readIssues = async () => {
    const all = [];
    let after = null;
    do {
      const page = await graphql(token, ISSUES_PAGE, { owner, repo, after });
      const issues = page.repository.issues;
      for (const n of issues.nodes)
        all.push({
          number: n.number,
          open: n.state === "OPEN",
          labels: n.labels.nodes.map((l) => l.name),
        });
      after = issues.pageInfo.hasNextPage ? issues.pageInfo.endCursor : null;
    } while (after);
    return all;
  };
  const numbers = only !== null ? [only] : (await readIssues()).map((i) => i.number);

  let failed = 0;
  for (const n of numbers) {
    const r = await syncIssue(token, ctx, n, dryRun);
    if (r.skipped) continue;
    const note = r.problems.length ? ` | ${r.problems.join("; ")}` : "";
    console.log(
      `#${r.number}: ${dryRun ? "would set" : "set"} ${r.updates.join(", ") || "nothing"}${note}`,
    );
    if (r.problems.length) failed++;
  }
  if (failed) {
    console.log(`${failed} issue(s) need a label fix (see above).`);
    process.exitCode = 1;
  }

  // Read the board back: a run is green only when the cards really show what the labels say.
  // A run for one issue answers for that issue; another issue may have its own run on the way.
  const check = async () => {
    const { differences, waiting } = compareBoard(await readIssues(), await readBoard(token, ctx));
    const mine = only === null ? differences : differences.filter((d) => d.startsWith(`#${only}:`));
    return { mine, waiting };
  };
  let { mine, waiting } = await check();
  if (mine.length) {
    // The board may need a moment, or a label may have changed meanwhile: look once more.
    await new Promise((resolve) => setTimeout(resolve, 5000));
    ({ mine, waiting } = await check());
  }
  for (const d of mine) console.log(`Board check, ${d}`);
  console.log(`Board check: ${mine.length} difference(s).`);
  console.log(
    `On the board under Founder Approval: ${waiting.length} (${waiting.map((n) => `#${n}`).join(", ") || "none"})`,
  );
  if (mine.length) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  main().catch((e) => {
    console.error(e instanceof Error ? e.message : "Sync failed");
    process.exitCode = 1;
  });
}
