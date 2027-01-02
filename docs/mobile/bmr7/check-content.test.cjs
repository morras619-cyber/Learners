const { test } = require("node:test");
const assert = require("node:assert/strict");
const { compare } = require("./check-content.cjs");
const A = "a".repeat(40),
  B = "b".repeat(40),
  C = "c".repeat(40);
const lock = "data/questions/marking-lock.json";
const old = "data/questions/afrfal/grade7.json";
const same = "data/questions/enghl/grade6.json";
const ledger = {
  version: 1,
  backendOnlyPolicy: [lock],
  exceptions: [
    { path: old, backendBlob: A, mobileBlob: B, reason: "Reviewed historical difference" },
  ],
};
const backend = () =>
  new Map([
    [lock, A],
    [old, A],
    [same, C],
  ]);
const mobile = () =>
  new Map([
    [old, B],
    [same, C],
  ]);

test("identical files and exact historical pairs pass without claiming equality", () => {
  assert.deepEqual(compare(backend(), mobile(), ledger), {
    identical: 1,
    contained: [old],
    errors: [],
  });
});
test("new backend wording and changed mobile snapshots fail", () => {
  const a = backend(),
    b = mobile();
  a.set(old, C);
  b.set(same, B);
  assert.equal(compare(a, b, ledger).errors.length, 2);
});
test("new or deleted banks fail rather than silently copying", () => {
  const a = backend(),
    b = mobile();
  a.set("data/questions/new.json", A);
  b.delete(same);
  assert.equal(compare(a, b, ledger).errors.length, 2);
});
test("resolved exceptions require removal, preventing stale allowance", () => {
  const a = backend(),
    b = mobile();
  b.set(old, A);
  assert.equal(compare(a, b, ledger).errors.length, 1);
  assert.equal(compare(a, b, { ...ledger, exceptions: [] }).errors.length, 0);
});
test("marking lock ownership is mandatory", () => {
  const a = backend(),
    b = mobile();
  a.delete(lock);
  assert.equal(compare(a, b, ledger).errors.length, 1);
  a.set(lock, A);
  b.set(lock, B);
  assert.equal(compare(a, b, ledger).errors.length, 1);
});
test("malformed or duplicate exceptions fail closed", () => {
  assert.throws(() =>
    compare(backend(), mobile(), {
      ...ledger,
      exceptions: [...ledger.exceptions, ...ledger.exceptions],
    }),
  );
  assert.throws(() => compare(backend(), mobile(), { ...ledger, backendOnlyPolicy: [] }));
});
