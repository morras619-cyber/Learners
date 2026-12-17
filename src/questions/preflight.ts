/**
 * Question-bank preflight (founder request, 12 December 2026).
 *
 * Compares EVERY tap and written question file (and every "superseded" entry) with the
 * questions stored in a database, using exactly the importer's rules, and lists ALL problems
 * instead of stopping at the first refused file. It never writes: everything runs inside one
 * READ ONLY transaction, so the database itself refuses any change.
 *
 * Used in two places:
 *  - scripts/db/preflight-questions.ts: a person (or the GitHub job) checks a hosted database
 *    with a read-only login before anything is deployed;
 *  - scripts/db/seed.ts: the build checks every question file before it writes the first one,
 *    so a refused import changes no question at all (see docs/deployment-safety.md for what
 *    this does and does not guarantee).
 */
import type { Db } from "@/db/client";
import { questionFiles } from "@/db/seed";
import { sameJson } from "@/practice/import-templates";
import { markingPlan, readQuestionFile, storedContent, type StoredContent } from "./import";
import { readWrittenFile, storedWritten, writtenFiles, type StoredWritten } from "./import-written";

export type PreflightProblem = {
  id: string;
  file: string;
  kind: string;
  status?: string;
  changed?: string[];
  answers?: { attempts: number; helpTries: number; testAnswers: number };
  advice: string;
};

export type PreflightReport = {
  checked: number;
  created: number;
  wordingUpdates: number;
  /** One line per superseded entry: the old question's state and its replacement's. */
  superseded: string[];
  problems: PreflightProblem[];
};

type Want = {
  file: string;
  objective: string;
  kind: "tap" | "written";
  content: unknown;
  format?: string;
  marks?: number;
};

/** What one question file asks of the database, as the importer checks it per file. */
type FileNeeds = {
  file: string;
  version: string;
  subject: string;
  grade: number;
  /** Every objective code the importer resolves for this file (classroom-only ones included). */
  codes: string[];
  ids: string[];
};

/** Objectives a topic map in the repository will create (for the standalone check). */
export type PendingObjective = { version: string; code: string; subject: string; grade: number };

function chunks<T>(xs: T[], n: number) {
  const out: T[][] = [];
  for (let i = 0; i < xs.length; i += n) out.push(xs.slice(i, i + n));
  return out;
}

/** Everything the files say, read with the importer's own readers. */
function readFiles(tapFiles: string[], written: string[]) {
  const want = new Map<string, Want>();
  const needs: FileNeeds[] = [];
  const duplicates: { id: string; file: string; first: string }[] = [];
  const superseded: { id: string; by: string; file: string; subject: string; grade: number }[] = [];
  const add = (id: string, w: Want) => {
    const first = want.get(id);
    if (first) duplicates.push({ id, file: w.file, first: first.file });
    else want.set(id, w);
  };
  for (const path of tapFiles) {
    const f = readQuestionFile(path);
    for (const q of f.questions)
      add(q.id, { file: path, objective: q.objective, kind: "tap", content: storedContent(q, f) });
    for (const s of f.superseded)
      superseded.push({ id: s.id, by: s.by, file: path, subject: f.subject, grade: f.grade });
    needs.push({
      file: path,
      version: f.curriculumVersion,
      subject: f.subject,
      grade: f.grade,
      codes: [
        ...new Set([
          ...f.questions.map((q) => q.objective),
          ...f.classroomOnly.map((c) => c.objective),
        ]),
      ],
      ids: f.questions.map((q) => q.id),
    });
  }
  for (const path of written) {
    const parsed = readWrittenFile(path);
    const f = parsed.file;
    for (const q of f.questions)
      add(q.id, {
        file: path,
        objective: q.objective,
        kind: "written",
        content: storedWritten(q, parsed),
        format: q.format,
        marks: q.marks,
      });
    needs.push({
      file: path,
      version: f.curriculumVersion,
      subject: f.subject,
      grade: f.grade,
      codes: [...new Set(f.questions.map((q) => q.objective))],
      ids: f.questions.map((q) => q.id),
    });
  }
  return { want, needs, duplicates, superseded };
}

export async function preflightQuestions(
  db: Db,
  files: {
    tap?: string[];
    written?: string[];
    /**
     * Standalone check only: objectives the repository's topic maps will create before the
     * questions are imported. Without it (inside the seed, after the topic maps), every
     * objective must already exist.
     */
    pendingObjectives?: PendingObjective[];
  } = {},
): Promise<PreflightReport> {
  const { want, needs, duplicates, superseded } = readFiles(
    files.tap ?? questionFiles(),
    files.written ?? writtenFiles(),
  );
  const pending = new Map(
    (files.pendingObjectives ?? []).map((o) => [`${o.version}|${o.code}`, o]),
  );
  /** Versions the topic maps will create before the questions are imported. */
  const pendingVersions = new Set((files.pendingObjectives ?? []).map((o) => o.version));
  const problems: PreflightProblem[] = [];
  const supersededLines: { key: string; text: string }[] = [];
  let checked = 0;
  let created = 0;
  let wordingUpdates = 0;

  for (const d of duplicates)
    problems.push({
      id: d.id,
      file: d.file,
      kind: `the same id is also in ${d.first}`,
      advice: "Every question id must be unique across all files.",
    });
  const questionIds = new Set(want.keys());
  for (const s of superseded)
    if (questionIds.has(s.id))
      problems.push({
        id: s.id,
        file: s.file,
        kind: "listed as superseded but still a question",
        advice: `Remove it from the questions (it is replaced by ${s.by}).`,
      });

  await db.$transaction(
    async (tx) => {
      await tx.$executeRawUnsafe("SET TRANSACTION READ ONLY");

      // Curriculum versions and objectives, resolved per file exactly as the importer does:
      // the file's version must be loaded; each code must exist in that version and belong to
      // the file's subject and grade (classroom-only objectives included).
      const versionNames = [...new Set(needs.map((n) => n.version))];
      const versions = await tx.curriculumVersion.findMany({
        where: { name: { in: versionNames } },
        select: { id: true, name: true },
      });
      const versionId = new Map(versions.map((v) => [v.name, v.id]));
      const allCodes = [...new Set(needs.flatMap((n) => n.codes))];
      const objectiveRows: {
        id: string;
        code: string;
        curriculumVersionId: string;
        topic: { grade: { number: number }; subject: { code: string } };
      }[] = [];
      for (const part of chunks(allCodes, 5000)) {
        objectiveRows.push(
          ...(await tx.objective.findMany({
            where: { code: { in: part }, curriculumVersionId: { in: versions.map((v) => v.id) } },
            select: {
              id: true,
              code: true,
              curriculumVersionId: true,
              topic: {
                select: {
                  grade: { select: { number: true } },
                  subject: { select: { code: true } },
                },
              },
            },
          })),
        );
      }
      const objective = new Map(
        objectiveRows.map((o) => [`${o.curriculumVersionId}|${o.code}`, o]),
      );
      /** question id -> the objective id the importer would use, when it resolves. */
      const resolved = new Map<string, string | null>();
      for (const n of needs) {
        const vId = versionId.get(n.version);
        // A file whose version is not loaded is refused by the importer, even when it holds
        // no questions, unless the topic maps create that version (and its objectives) first.
        const versionWillExist =
          pendingVersions.has(n.version) && n.codes.every((c) => pending.has(`${n.version}|${c}`));
        if (!vId && !versionWillExist) {
          problems.push({
            id: n.version,
            file: n.file,
            kind: "curriculum version not loaded",
            advice: "Import its topic maps first.",
          });
          for (const id of n.ids) resolved.set(id, null);
          continue;
        }
        const byCode = new Map<string, string | null>();
        for (const code of n.codes) {
          const o = vId ? objective.get(`${vId}|${code}`) : undefined;
          const p = pending.get(`${n.version}|${code}`);
          const subject = o?.topic.subject.code ?? p?.subject;
          const grade = o?.topic.grade.number ?? p?.grade;
          if (subject === undefined) {
            problems.push({
              id: code,
              file: n.file,
              kind: "unknown objective",
              advice: "No topic map defines it: fix the objective code.",
            });
            byCode.set(code, null);
          } else if (subject !== n.subject || grade !== n.grade) {
            problems.push({
              id: code,
              file: n.file,
              kind: `not a ${n.subject} Grade ${n.grade} objective`,
              advice: "Fix the objective code or move the question to the right file.",
            });
            byCode.set(code, null);
          } else {
            // A pending objective does not exist yet: nothing stored can point at it.
            byCode.set(code, o?.id ?? `pending:${code}`);
          }
        }
        // With a duplicate id, only the file that `want` kept decides its objective.
        for (const id of n.ids)
          if (want.get(id)?.file === n.file)
            resolved.set(id, byCode.get(want.get(id)?.objective ?? "") ?? null);
      }

      const keys = [...want.keys(), ...superseded.map((s) => s.id)];
      type Row = {
        id: string;
        authoredKey: string | null;
        objectiveId: string;
        status: string;
        type: string;
        content: unknown;
        objective: { topic: { grade: { number: number }; subject: { code: string } } };
      };
      const rows: Row[] = [];
      for (const part of chunks(keys, 5000)) {
        rows.push(
          ...((await tx.question.findMany({
            where: { authoredKey: { in: part } },
            select: {
              id: true,
              authoredKey: true,
              objectiveId: true,
              status: true,
              type: true,
              content: true,
              objective: {
                select: {
                  topic: {
                    select: {
                      grade: { select: { number: true } },
                      subject: { select: { code: true } },
                    },
                  },
                },
              },
            },
          })) as Row[]),
        );
      }
      const stored = new Map(rows.map((r) => [r.authoredKey!, r]));

      for (const [id, w] of want) {
        checked++;
        const objectiveId = resolved.get(id);
        if (!objectiveId) continue; // its file or objective is already reported above
        const r = stored.get(id);
        if (!r) {
          created++;
          continue;
        }
        if (r.objectiveId === objectiveId && sameJson(r.content, w.content)) continue;
        if (r.objectiveId !== objectiveId) {
          problems.push({
            id,
            file: w.file,
            kind: "objective changed",
            status: r.status,
            changed: ["objective"],
            advice: "New id + superseded entry, or keep the stored objective.",
          });
          continue;
        }
        if (w.kind === "tap") {
          const a = markingPlan(r.content as StoredContent) as Record<string, unknown>;
          const b = markingPlan(w.content as StoredContent) as Record<string, unknown>;
          const changed = Object.keys(a).filter((k) => !sameJson(a[k], b[k]));
          if (changed.length === 0 && r.status === "draft") {
            wordingUpdates++;
            continue;
          }
          problems.push({
            id,
            file: w.file,
            kind: changed.length ? "marking changed" : "wording changed on a reviewed question",
            status: r.status,
            changed: changed.length ? changed : ["wording"],
            advice:
              r.status === "draft"
                ? "New id + superseded entry (approved mechanism)."
                : "Reviewed: an admin decides (retire and replace); the import must not.",
          });
        } else {
          const was = r.content as StoredWritten;
          const changed = [
            r.type !== w.format && "format",
            was.marks !== w.marks && "marks",
          ].filter(Boolean) as string[];
          if (changed.length === 0 && r.status === "draft") {
            wordingUpdates++;
            continue;
          }
          problems.push({
            id,
            file: w.file,
            kind: changed.length
              ? "written marking changed"
              : "wording changed on a reviewed question",
            status: r.status,
            changed: changed.length ? changed : ["wording"],
            advice:
              r.status === "draft" ? "New id + superseded entry." : "Reviewed: an admin decides.",
          });
        }
      }

      // Superseded entries: would the import be allowed to retire them?
      for (const s of superseded) {
        const r = stored.get(s.id);
        const by = stored.get(s.by);
        supersededLines.push({
          key: s.id,
          text: `${s.id}: ${r ? r.status : "not stored"}; replacement ${s.by}: ${by ? by.status : "not stored yet"}`,
        });
        if (!r || r.status === "retired") continue;
        const topic = r.objective.topic;
        if (topic.subject.code !== s.subject || topic.grade.number !== s.grade) {
          problems.push({
            id: s.id,
            file: s.file,
            kind: "superseded: other subject or grade",
            status: r.status,
            advice: "Fix the superseded entry.",
          });
        } else if (r.status !== "draft") {
          problems.push({
            id: s.id,
            file: s.file,
            kind: "superseded: reviewed question",
            status: r.status,
            advice: "An admin must retire it.",
          });
        }
      }

      // Learner history on every question with a problem (three answer tables, one query each).
      // Only the question column is read: a read-only login needs no access to anything else.
      // Also every replaced (superseded) question: how much past evidence a correction touches.
      const ids = [...problems.map((p) => p.id), ...superseded.map((s) => s.id)]
        .map((k) => stored.get(k)?.id)
        .filter(Boolean) as string[];
      if (ids.length) {
        const count = async (table: string) => {
          const res = await tx.$queryRawUnsafe<{ question_id: string; n: bigint }[]>(
            `SELECT "questionId"::text AS question_id, count(*) AS n FROM app.${table} WHERE "questionId" = ANY($1::uuid[]) GROUP BY "questionId"`,
            ids,
          );
          return new Map(res.map((x) => [x.question_id, Number(x.n)]));
        };
        const att = await count("attempts");
        const help = await count("help_tries");
        const test = await count("practice_test_answers");
        const answersOf = (qid: string) => ({
          attempts: att.get(qid) ?? 0,
          helpTries: help.get(qid) ?? 0,
          testAnswers: test.get(qid) ?? 0,
        });
        for (const p of problems) {
          const qid = stored.get(p.id)?.id;
          if (qid) p.answers = answersOf(qid);
        }
        for (const line of supersededLines) {
          const qid = stored.get(line.key)?.id;
          if (!qid) continue;
          const a = answersOf(qid);
          line.text += `; answers on the old question: ${a.attempts} practice, ${a.helpTries} help, ${a.testAnswers} test`;
        }
      }
    },
    { timeout: 120_000, maxWait: 10_000 },
  );

  const supersededState = supersededLines.map((l) => l.text);
  return { checked, created, wordingUpdates, superseded: supersededState, problems };
}

/** One readable line per problem, for build logs. */
/**
 * A report line with answer counts replaced by "has answers: yes/no" (for logs that more people
 * can read). Covers both places that print counts: superseded lines and problem lines.
 */
export function coarseLine(line: string): string {
  const yesNo = (...n: string[]) => (n.some((x) => Number(x) > 0) ? "yes" : "no");
  return line
    .replace(
      /answers on the old question: (\d+) practice, (\d+) help, (\d+) test/g,
      (_m, a, b, c) => `has answers: ${yesNo(a, b, c)}`,
    )
    .replace(/answers (\d+)\/(\d+)\/(\d+)/g, (_m, a, b, c) => `has answers: ${yesNo(a, b, c)}`);
}

export function describeProblems(problems: PreflightProblem[]): string[] {
  return problems.map(
    (p) =>
      `${p.id} (${p.file || "topic maps"}): ${p.kind}` +
      (p.changed ? ` [${p.changed.join(", ")}]` : "") +
      (p.status ? `, stored status ${p.status}` : "") +
      (p.answers
        ? `, answers ${p.answers.attempts}/${p.answers.helpTries}/${p.answers.testAnswers}`
        : "") +
      `. ${p.advice}`,
  );
}

/**
 * When the database's migrations were applied. A database that was wiped and rebuilt shows
 * every migration applied within the same minute, recently: a quick way to tell whether a
 * reset happened without reading any learner data.
 */
export async function migrationHistory(db: Db) {
  const [m] = await db.$queryRawUnsafe<{ n: bigint; first: Date | null; last: Date | null }[]>(
    `SELECT count(*) AS n, min(finished_at) AS first, max(finished_at) AS last
       FROM public._prisma_migrations WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL`,
  );
  return { applied: Number(m.n), first: m.first, last: m.last };
}

export type LoginIdentity = {
  user: string;
  database: string;
  serverVersion: string;
  /** Reasons this login could change the database; empty for a genuinely read-only login. */
  canWrite: string[];
};

/**
 * Who this login is and whether it could change anything. Checked from the database's own
 * privilege tables, so it does not depend on how the login was described or created.
 */
export async function loginIdentity(db: Db): Promise<LoginIdentity> {
  const [me] = await db.$queryRawUnsafe<
    {
      user: string;
      database: string;
      version: string;
      super: boolean;
      createrole: boolean;
      createdb: boolean;
      bypassrls: boolean;
      neon_superuser: boolean;
      default_read_only: string | null;
    }[]
  >(`SELECT current_user AS "user", current_database() AS "database",
            current_setting('server_version') AS version,
            r.rolsuper AS super, r.rolcreaterole AS createrole, r.rolcreatedb AS createdb,
            r.rolbypassrls AS bypassrls,
            (EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'neon_superuser')
              AND pg_has_role(current_user, 'neon_superuser', 'MEMBER')) AS neon_superuser,
            current_setting('default_transaction_read_only', true) AS default_read_only
       FROM pg_roles r WHERE r.rolname = current_user`);
  // Every user schema, not only ours: a write right anywhere means the login is not read-only.
  const userSchemas = `nspname NOT LIKE 'pg\\_%' AND nspname <> 'information_schema'`;
  const writable = await db.$queryRawUnsafe<{ name: string }[]>(
    `SELECT n.nspname || '.' || c.relname AS name
       FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE c.relkind IN ('r', 'p', 'v', 'm', 'f') AND ${userSchemas}
        AND (has_table_privilege(c.oid, 'INSERT, UPDATE, DELETE, TRUNCATE, TRIGGER, REFERENCES')
             -- MAINTAIN (PostgreSQL 17+) allows VACUUM, ANALYZE, REINDEX, CLUSTER and LOCK.
             OR CASE WHEN current_setting('server_version_num')::int >= 170000
                     THEN has_table_privilege(c.oid, 'MAINTAIN') ELSE false END
             OR has_any_column_privilege(c.oid, 'INSERT, UPDATE, REFERENCES'))
      ORDER BY 1`,
  );
  const sequences = await db.$queryRawUnsafe<{ n: bigint }[]>(
    `SELECT count(*) AS n FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE c.relkind = 'S' AND ${userSchemas}
        AND CASE WHEN c.relkind = 'S' THEN has_sequence_privilege(c.oid, 'UPDATE, USAGE') END`,
  );
  const schemas = await db.$queryRawUnsafe<{ name: string }[]>(
    `SELECT nspname AS name FROM pg_namespace
      WHERE ${userSchemas} AND has_schema_privilege(oid, 'CREATE') ORDER BY 1`,
  );
  // Roles this login belongs to: with SET ROLE it could act as any of them, so a read-only
  // login must belong to none (its own grants are checked above).
  const memberOf = await db.$queryRawUnsafe<{ name: string }[]>(
    `SELECT r.rolname AS name FROM pg_auth_members m JOIN pg_roles r ON r.oid = m.roleid
      WHERE m.member = (SELECT oid FROM pg_roles WHERE rolname = current_user) ORDER BY 1`,
  );
  const [db0] = await db.$queryRawUnsafe<{ create: boolean }[]>(
    `SELECT has_database_privilege(current_database(), 'CREATE') AS "create"`,
  );
  // An owner can drop, alter or re-grant whatever it owns, even with its own grants revoked.
  const [owns] = await db.$queryRawUnsafe<{ n: bigint }[]>(
    `SELECT (SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
              WHERE ${userSchemas} AND pg_get_userbyid(c.relowner) = current_user)
          + (SELECT count(*) FROM pg_namespace WHERE ${userSchemas}
              AND pg_get_userbyid(nspowner) = current_user)
          + (SELECT count(*) FROM pg_database WHERE datname = current_database()
              AND pg_get_userbyid(datdba) = current_user) AS n`,
  );
  const canWrite: string[] = [];
  if (me.super) canWrite.push("is a superuser");
  if (me.neon_superuser) canWrite.push("is a member of neon_superuser");
  if (me.createrole) canWrite.push("can create roles");
  if (me.createdb) canWrite.push("can create databases");
  if (me.bypassrls) canWrite.push("bypasses row security");
  if (memberOf.length)
    canWrite.push(`belongs to other roles (${memberOf.map((m) => m.name).join(", ")})`);
  if (writable.length)
    canWrite.push(
      `can change ${writable.length} table(s), e.g. ${writable
        .slice(0, 3)
        .map((w) => w.name)
        .join(", ")}`,
    );
  if (Number(sequences[0].n)) canWrite.push(`can use or change ${sequences[0].n} sequence(s)`);
  if (schemas.length)
    canWrite.push(`can create objects in ${schemas.map((s) => s.name).join(", ")}`);
  if (db0.create) canWrite.push("can create schemas in the database");
  if (Number(owns.n)) canWrite.push(`owns ${owns.n} database object(s)`);
  if (me.default_read_only !== "on") canWrite.push("is not read-only by default");
  return {
    user: me.user,
    database: me.database,
    serverVersion: me.version,
    canWrite,
  };
}
