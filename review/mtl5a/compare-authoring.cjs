// Test-only. Never stage this module or the private source in Expo.
const { build, sources } = require("./project.cjs");
const assert = require("node:assert/strict");
for (const source of Object.values(sources)) {
  const data = build(source);
  for (const lang of ["en", "af"]) {
    const frames = [...data[lang].coach, ...data[lang].direct];
    source.frames.forEach((authored, i) => {
      const projected = frames.filter((f) => f.frameRef === "view" + i);
      assert.ok(projected.length);
      for (const f of projected) {
        assert.deepEqual(f.math ?? [], authored.math);
        if (f.elicitation !== "prediction") assert.equal(f.look, authored.look[lang]);
        assert.deepEqual(
          f.prompt,
          authored.prompt.map(({ id, text }) => ({ id, text: text[lang] })),
        );
        assert.deepEqual(
          f.attention ?? [],
          authored.attention.map(({ role, targets, why }) => ({ role, targets, why: why[lang] })),
        );
        assert.equal(f.action.label, authored.action.label[lang]);
        assert.equal(f.action.kind, authored.action.kind);
        if (f.action.kind === "choose")
          assert.deepEqual(
            f.action.choices.map((o) => o.label),
            authored.action.choices.map((o) => o.label[lang]),
          );
        for (const model of [...authored.objects, ...(authored.comparisonObjects || [])]) {
          const o = [...f.objects, ...(f.comparisonObjects || [])].find((x) => x.id === model.id);
          assert.equal(o.parts, model.parts);
          if (model.slots) {
            assert.deepEqual(o.slots, model.slots);
            continue;
          }
          assert.deepEqual(
            o.slots.flatMap((p, i) => (p ? [i] : [])),
            model.occupied,
          );
        }
      }
    });
    console.log(source.struggleId, lang, source.frames.length, "authored frames checked");
  }
}
