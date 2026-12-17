/**
 * Founder principle 7 (17 December 2026): any change to the structure of learner data must
 * trigger a review of the recovery and data-preservation procedures.
 *
 * Learner data lives in the "app" database schema. This works out one fingerprint of every model
 * and enum marked @@schema("app") in prisma/schema.prisma (comments and spacing ignored), so a
 * test can notice any change and ask for the review (docs/recovery/learner-schema-review.json).
 */
import { createHash } from "node:crypto";

export type SchemaBlock = { kind: "model" | "enum"; name: string; body: string };

export function learnerBlocks(schema: string): SchemaBlock[] {
  const blocks: SchemaBlock[] = [];
  const re = /^(model|enum)\s+(\w+)\s*\{([\s\S]*?)^\}/gm;
  for (const m of schema.matchAll(re)) {
    const body = m[3]
      .split("\n")
      .map((line) => line.replace(/\/\/.*$/, "").trim())
      .filter(Boolean)
      .join("\n");
    if (/@@schema\("app"\)/.test(body))
      blocks.push({ kind: m[1] as "model" | "enum", name: m[2], body });
  }
  return blocks.sort((a, b) => a.name.localeCompare(b.name));
}

export function learnerSchemaFingerprint(schema: string): { blocks: number; digest: string } {
  const blocks = learnerBlocks(schema);
  const text = blocks.map((b) => `${b.kind} ${b.name}\n${b.body}`).join("\n\n");
  return { blocks: blocks.length, digest: createHash("sha256").update(text).digest("hex") };
}
