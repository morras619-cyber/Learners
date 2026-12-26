/**
 * CRA5E.2: print the recordHash for a registry record (default: the legacy 2026 record), for the
 * operator to pass to proposed-backfill.sql as `legacy_hash`. Reads only the repository; touches
 * no database.
 *
 *   npx tsx scripts/curriculum/version-record-hash.ts [record-id]
 */
import { CURRICULUM_VERSION_REGISTRY } from "../../src/curriculum/version-registry-data";
import { versionRecordHash } from "../../src/curriculum/version-record-hash";

const id = process.argv[2] ?? "legacy-2026-atp-db";
const record = CURRICULUM_VERSION_REGISTRY.find((r) => r.id === id);
if (!record) {
  console.error(`No registry record with id "${id}".`);
  process.exit(1);
}
console.log(`registry record:   ${record.id}`);
console.log(`registry records:  ${CURRICULUM_VERSION_REGISTRY.length}`);
console.log(`legacy_hash:       ${versionRecordHash(record)}`);
