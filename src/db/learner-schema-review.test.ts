import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { learnerBlocks, learnerSchemaFingerprint } from "./learner-schema-review";

const RECORD = "docs/recovery/learner-schema-review.json";
const schema = readFileSync("prisma/schema.prisma", "utf8");
const record = JSON.parse(readFileSync(RECORD, "utf8")) as {
  blocks: number;
  digest: string;
  reviewedOn: string;
  review: string;
};

describe("learner data structure changes trigger a recovery review (principle 7)", () => {
  it("matches the last reviewed learner schema", () => {
    const now = learnerSchemaFingerprint(schema);
    // If this fails: a learner table (app schema) changed. Before updating the record, review the
    // recovery and data-preservation procedures for the change (backup, restore, export/delete,
    // data inventory, rollback), write what was checked in "review", then update blocks, digest
    // and reviewedOn. Never update the numbers without the review.
    expect({ blocks: now.blocks, digest: now.digest }, `see ${RECORD}`).toEqual({
      blocks: record.blocks,
      digest: record.digest,
    });
    expect(record.review.length).toBeGreaterThan(40);
  });

  it("notices a change to a learner table but not to a comment or a curriculum table", () => {
    const base = learnerSchemaFingerprint(schema).digest;
    const learner = learnerBlocks(schema)[0];
    const changed = schema.replace(
      `${learner.kind} ${learner.name} {`,
      `${learner.kind} ${learner.name} {\n  extraField String`,
    );
    expect(learnerSchemaFingerprint(changed).digest).not.toBe(base);
    const comment = schema.replace(
      `${learner.kind} ${learner.name} {`,
      `${learner.kind} ${learner.name} { // a note`,
    );
    expect(learnerSchemaFingerprint(comment).digest).toBe(base);
    const curriculum = schema.replace(/^model Topic \{/m, "model Topic {\n  extraField String");
    expect(curriculum).not.toBe(schema);
    expect(learnerSchemaFingerprint(curriculum).digest).toBe(base);
  });
});
