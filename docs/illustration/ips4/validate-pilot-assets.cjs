// IPS4.2: offline registration integrity only; never used in app rendering.
const fs = require("node:fs");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const hash = (b) => crypto.createHash("sha256").update(b).digest("hex");
const m = require("./pilot-upload-manifest.json");
assert.equal(m.entries.length, 10);
assert.equal(new Set(m.entries.map((e) => e.passageId)).size, 10);
assert.equal(new Set(m.entries.map((e) => e.filename)).size, 10);
assert.equal(hash(fs.readFileSync(m.archive.path)), m.archive.sha256);
const bank = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
let count = 0,
  registered = 0,
  held = 0,
  total = 0;
for (const e of m.entries) {
  assert.equal(e.runtimeApproved, false);
  assert.equal(e.displayClass, "supported-reading-only");
  assert.equal(e.binaryVerified, true);
  const approval = JSON.parse(fs.readFileSync(e.approvalRecord, "utf8"));
  assert.equal(approval.passageId, e.passageId);
  assert.equal(approval.version, e.version);
  assert.equal(approval.founderVisualApproval.status, "approved");
  assert.equal(approval.delivery.sha256, e.originalApprovedDelivery.sha256);
  const [p, key, lang] = JSON.parse(e.passageId),
    b = bank(p),
    passage = b.passages[key][lang];
  assert.equal(passage.title, e.title);
  assert.equal(hash(passage.text), e.textSha256);
  assert.equal(hash(JSON.stringify([passage.title, passage.text])), e.exactContentSha256);
  const s = p.replace(".json", "-written.json"),
    w = fs.existsSync(s) ? bank(s) : null;
  const qs = [
    ...(b.questions || []).filter((q) => q.passage === key).map((q) => ({ file: p, q })),
    ...(w?.questions || [])
      .filter((q) => q.passage === key && !Object.hasOwn(w?.passages || {}, key))
      .map((q) => ({ file: s, q })),
  ];
  assert.equal(qs.length, e.linkedQuestionCount);
  assert.deepEqual(
    qs.map((x) => x.q.id),
    e.questionIds,
  );
  assert.equal(hash(JSON.stringify(qs)), e.questionSetSha256);
  const buf = fs.readFileSync(e.assetPath);
  assert.equal(buf.length, e.bytes);
  assert.ok(buf.length <= 153600);
  assert.equal(hash(buf), e.sha256);
  assert.equal(buf.toString("ascii", 0, 4), "RIFF");
  assert.equal(buf.toString("ascii", 8, 12), "WEBP");
  assert.equal(buf.readUInt32LE(4) + 8, buf.length);
  let width = 0,
    height = 0,
    frames = 0;
  for (let i = 12; i + 8 <= buf.length;) {
    const tag = buf.toString("ascii", i, i + 4),
      len = buf.readUInt32LE(i + 4),
      start = i + 8;
    assert.ok(start + len <= buf.length);
    assert.ok(!["ANIM", "ANMF", "ALPH"].includes(tag));
    if (tag === "VP8X") {
      assert.ok(len >= 10);
      assert.equal(buf[start] & 0x12, 0);
      width = buf.readUIntLE(start + 4, 3) + 1;
      height = buf.readUIntLE(start + 7, 3) + 1;
    }
    if (tag === "VP8 ") {
      assert.ok(len >= 10);
      assert.equal(buf.readUIntLE(start + 3, 3), 0x2a019d);
      width = buf.readUInt16LE(start + 6) & 0x3fff;
      height = buf.readUInt16LE(start + 8) & 0x3fff;
      frames++;
    }
    if (tag === "VP8L") {
      assert.ok(len >= 5);
      assert.equal(buf[start], 0x2f);
      const bits = buf.readUInt32LE(start + 1);
      assert.equal((bits >>> 28) & 1, 0);
      width = (bits & 0x3fff) + 1;
      height = ((bits >>> 14) & 0x3fff) + 1;
      frames++;
    }
    i = start + len + (len % 2);
  }
  assert.equal(frames, 1);
  assert.equal(width, 1440);
  assert.equal(height, 720);
  assert.equal(e.width, width);
  assert.equal(e.height, height);
  if (e.registered) {
    assert.equal(e.visualApproved, true);
    assert.ok(e.assetPath.includes("/registered/"));
    registered++;
  } else {
    assert.equal(e.visualApproved, false);
    assert.ok(e.assetPath.includes("/quarantine/"));
    assert.ok(e.holdReason);
    held++;
  }
  total += buf.length;
  count += qs.length;
}
assert.equal(registered, m.registeredCount);
assert.equal(held, m.heldCount);
assert.equal(total, m.totalDeliveredBytes);
assert.equal(count, m.linkedQuestionCount);
assert.equal(m.runtimeApprovedCount, 0);
console.log(
  "IPS4.2: " +
    registered +
    " offline registered, " +
    held +
    " held, " +
    count +
    " linked questions; zero runtime approvals.",
);
