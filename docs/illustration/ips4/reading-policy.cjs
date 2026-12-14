// IPS4.3a: executable policy contract, not a wired runtime endpoint.
// Only a server adapter may supply trusted context, current identity and persistence.
// Do not import into the mobile client. Runtime registration remains disabled.
const { createHash } = require("node:crypto");
const sha = (v) => createHash("sha256").update(v).digest("hex");
const POLICY = "illustrated-reading-v1";
const validHash = (v) => typeof v === "string" && /^[a-f0-9]{64}$/.test(v);

function makeRegistry(manifest, equivalentPassages) {
  const byPassage = new Map(), byQuestion = new Map(), assets = new Map();
  function member(p, family) {
    if (byPassage.has(p.id) || !validHash(p.textSha256) || !validHash(p.exactContentSha256) ||
        !validHash(p.questionSetSha256) || !Array.isArray(p.questionIds) || !p.questionIds.length) {
      throw Error("Invalid or duplicate passage");
    }
    const row = Object.freeze({ ...p, family });
    byPassage.set(p.id, row);
    for (const q of p.questionIds) {
      if (byQuestion.has(q)) throw Error("Duplicate question identity");
      byQuestion.set(q, row);
    }
  }
  for (const e of manifest.entries) {
    if (!e.registered || !e.binaryVerified || !e.visualApproved || e.displayClass !== "supported-reading-only" ||
        !validHash(e.sha256)) throw Error("Invalid asset registration");
    const family = equivalentPassages[e.passageId]?.family || e.passageId;
    member({ id:e.passageId, textSha256:e.textSha256, exactContentSha256:e.exactContentSha256,
      questionSetSha256:e.questionSetSha256, questionIds:e.questionIds }, family);
    assets.set(e.passageId, Object.freeze({ sha256:e.sha256, runtimeApproved:e.runtimeApproved===true }));
  }
  for (const [id, group] of Object.entries(equivalentPassages)) {
    if (!byPassage.has(id)) throw Error("Orphan equivalence group");
    for (const alias of group.aliases) member(alias, group.family);
  }
  return { byPassage, byQuestion, assets };
}

function matches(row, context) {
  return row && context.passageId === row.id && row.questionIds.includes(context.questionId) &&
    context.textSha256 === row.textSha256 && context.exactContentSha256 === row.exactContentSha256 &&
    context.questionSetSha256 === row.questionSetSha256;
}

// Context must come from the authenticated server-owned current question, never a request body.
// persist must commit an idempotent, child-scoped exposure BEFORE resolving successfully.
// No real persistence implementation is provided by this contract.
async function authorizeDisplay(registry, context, persist) {
  const deny = (reason) => ({ allowed:false, reason });
  if (!context || context.featureEnabled !== true || context.policy !== POLICY ||
      context.mode !== "supported-reading" || context.ownedSession !== true ||
      context.currentQuestion !== true || context.noHints !== false ||
      context.helpActive !== false || !context.learnerId || !context.sessionId) return deny("context");
  const row = registry.byQuestion.get(context.questionId);
  const asset = registry.assets.get(context.passageId);
  if (!matches(row, context) || !asset?.runtimeApproved || asset.sha256 !== context.assetSha256) return deny("identity");
  if (typeof persist !== "function") return deny("persistence");
  const exposure = { learnerId:context.learnerId, family:row.family, policy:POLICY,
    passageId:row.id, assetSha256:asset.sha256, questionSetSha256:row.questionSetSha256 };
  try {
    const receipt = await persist(exposure);
    if (!receipt || receipt.committed !== true || receipt.learnerId !== exposure.learnerId ||
        receipt.family !== exposure.family || receipt.policy !== POLICY ||
        receipt.passageId !== exposure.passageId || receipt.assetSha256 !== exposure.assetSha256 ||
        receipt.questionSetSha256 !== exposure.questionSetSha256) return deny("persistence");
    return { allowed:true, exposure };
  } catch { return deny("persistence"); }
}

// "eligible" is not proof of independence; all pre-existing evidence rules still apply.
// For reading answers, unknown identity or unavailable history cannot be counted as independent.
// Earlier attempts are evaluated at their own answer-time using persisted immutable provenance.
function classifyReadingEvidence(registry, context, exposureHistory) {
  if (!context || context.serverResolved !== true || !context.learnerId ||
      !Number.isFinite(context.answeredAt) || !["supported-reading","independent-reading"].includes(context.mode))
    return { eligible:false, reason:"unknown" };
  const row = registry.byQuestion.get(context.questionId);
  if (!matches(row,context)) return { eligible:false, reason:"unknown-passage" };
  if (context.mode === "supported-reading") return { eligible:false, reason:"illustrated-context" };
  if (!exposureHistory || exposureHistory.complete !== true || exposureHistory.learnerId !== context.learnerId ||
      !Array.isArray(exposureHistory.rows)) return { eligible:false, reason:"unknown-history" };
  for (const x of exposureHistory.rows) {
    if (x.learnerId !== context.learnerId || !Number.isFinite(x.firstExposedAt) || typeof x.family !== "string")
      return { eligible:false, reason:"invalid-history" };
    // Stable family identifiers survive asset/version changes; no expiration.
    if (x.family === row.family && x.firstExposedAt <= context.answeredAt)
      return { eligible:false, reason:"illustration-exposure" };
  }
  return { eligible:true, reason:"no-known-illustration-exposure" };
}

module.exports = { POLICY, sha, makeRegistry, authorizeDisplay, classifyReadingEvidence };
