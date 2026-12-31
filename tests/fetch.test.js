const test = require("node:test");
const assert = require("node:assert");
const { fetchAll } = require("../src/main/fetch");

function fakeRedmine(total) {
  const calls = [];
  const rows = Array.from({ length: total }, (_, i) => ({ id: i + 1 }));
  return { calls, async get(url, opts) {
    calls.push(opts.params);
    const { offset, limit } = opts.params;
    return { data: { issues: rows.slice(offset, offset + limit), total_count: total } };
  } };
}

test("лимит 50 действительно запрашивает 50 записей одной страницей", async () => {
  const http = fakeRedmine(300);
  const got = await fetchAll(http, "/issues.json", "issues", {}, 50);
  assert.strictEqual(got.length, 50);
  assert.deepStrictEqual(http.calls.map(c => c.limit), [50]);
});

test("лимиты 100, 200, 500, 1000", async () => {
  for (const cap of [100, 200, 500, 1000]) {
    const http = fakeRedmine(1500);
    assert.strictEqual((await fetchAll(http, "/issues.json", "issues", {}, cap)).length, cap, "cap " + cap);
    assert.ok(http.calls.every(c => c.limit <= 100));
  }
});

test("записей меньше лимита: берём все, пустая страница не зацикливает", async () => {
  assert.strictEqual((await fetchAll(fakeRedmine(30), "/issues.json", "issues", {}, 500)).length, 30);
  const empty = { calls: 0, async get() { this.calls++; return { data: { issues: [], total_count: 999 } }; } };
  assert.deepStrictEqual(await fetchAll(empty, "/issues.json", "issues", {}, 500), []);
  assert.strictEqual(empty.calls, 1);
});

test("нелепый лимит исправляется: минимум 25, по умолчанию 500", async () => {
  assert.strictEqual((await fetchAll(fakeRedmine(600), "/issues.json", "issues", {}, 3)).length, 25);
  assert.strictEqual((await fetchAll(fakeRedmine(600), "/issues.json", "issues", {}, undefined)).length, 500);
  assert.strictEqual((await fetchAll(fakeRedmine(600), "/issues.json", "issues", {}, "abc")).length, 500);
});

test("параметры запроса передаются как есть", async () => {
  const http = fakeRedmine(10);
  await fetchAll(http, "/issues.json", "issues", { status_id: "*", assigned_to_id: "me" }, 100);
  assert.strictEqual(http.calls[0].status_id, "*");
  assert.strictEqual(http.calls[0].assigned_to_id, "me");
});
