const test = require("node:test");
const assert = require("node:assert");
const { check, decide, _reset, register } = require("../src/main/perm");

// Поддельный клиент Redmine: отвечает по таблице и считает запросы
function fakeHttp(routes, key = "K1") {
  const calls = [];
  return {
    calls,
    defaults: { baseURL: "https://r.example", headers: { "X-Redmine-API-Key": key } },
    async get(url) {
      calls.push(url);
      const hit = routes[url];
      if (hit instanceof Error) throw hit;
      if (hit === undefined) { const e = new Error("404"); e.response = { status: 404 }; throw e; }
      return { data: hit };
    }
  };
}

const status = s => Object.assign(new Error("http " + s), { response: { status: s } });
const role = (id, perms) => ({ ["/roles/" + id + ".json"]: { role: { id, permissions: perms } } });
const me = (extra) => ({ "/users/current.json": { user: Object.assign({ id: 5 }, extra) } });
const member = (pid, ...roleIds) => ({ project: { id: pid }, roles: roleIds.map(id => ({ id })) });

test.beforeEach(() => _reset());

test("администратор: всё разрешено", async () => {
  const http = fakeHttp(me({ admin: true }));
  const r = await check(http, 10);
  assert.deepStrictEqual([r.edit, r.note, r.create, r.source], [true, true, true, "admin"]);
});

test("полная роль: изменение, комментарии и создание разрешены", async () => {
  const http = fakeHttp({
    ...me({ memberships: [member(10, 3)] }),
    ...role(3, ["view_issues", "edit_issues", "add_issue_notes", "add_issues"])
  });
  const r = await check(http, 10);
  assert.deepStrictEqual([r.edit, r.note, r.create, r.source], [true, true, true, "roles"]);
});

test("роль «только комментарии»: изменение и создание запрещены, комментарии разрешены", async () => {
  const http = fakeHttp({
    ...me({ memberships: [member(10, 4)] }),
    ...role(4, ["view_issues", "add_issue_notes"])
  });
  const r = await check(http, 10);
  assert.deepStrictEqual([r.edit, r.note, r.create], [false, true, false]);
});

test("роль «только чтение»: запрещено всё", async () => {
  const http = fakeHttp({ ...me({ memberships: [member(10, 5)] }), ...role(5, ["view_issues"]) });
  const r = await check(http, 10);
  assert.deepStrictEqual([r.edit, r.note, r.create], [false, false, false]);
});

test("несколько ролей в проекте: права объединяются", async () => {
  const http = fakeHttp({
    ...me({ memberships: [member(10, 4, 6)] }),
    ...role(4, ["add_issue_notes"]), ...role(6, ["edit_issues"])
  });
  const r = await check(http, 10);
  assert.deepStrictEqual([r.edit, r.note, r.create], [true, true, false]);
});

test("права считаются отдельно по каждому проекту", async () => {
  const http = fakeHttp({
    ...me({ memberships: [member(10, 3), member(11, 5)] }),
    ...role(3, ["edit_issues", "add_issue_notes", "add_issues"]), ...role(5, ["view_issues"])
  });
  assert.strictEqual((await check(http, 10)).edit, true);
  assert.strictEqual((await check(http, 11)).edit, false);
});

test("«редактировать свои задачи» отдаётся отдельным признаком", async () => {
  const http = fakeHttp({ ...me({ memberships: [member(10, 7)] }), ...role(7, ["edit_own_issues", "add_issue_notes"]) });
  const r = await check(http, 10);
  assert.deepStrictEqual([r.edit, r.editOwn, r.note], [false, true, true]);
});

test("не участник проекта: ничего не известно, блокировать нельзя", async () => {
  const http = fakeHttp(me({ memberships: [member(99, 3)] }));
  const r = await check(http, 10);
  assert.deepStrictEqual([r.edit, r.note, r.create, r.source], [null, null, null, "nonmember"]);
});

test("роль прочитать не удалось: «не знаю», а не «запрещено»", async () => {
  const http = fakeHttp({ ...me({ memberships: [member(10, 3)] }), "/roles/3.json": status(403) });
  const r = await check(http, 10);
  assert.deepStrictEqual([r.edit, r.note, r.create, r.source], [null, null, null, "unavailable"]);
});

test("нестандартный ответ роли тоже не приводит к блокировке", async () => {
  const http = fakeHttp({ ...me({ memberships: [member(10, 3)] }), "/roles/3.json": { role: { id: 3 } } });
  assert.strictEqual((await check(http, 10)).edit, null);
});

test("неверный ключ (401) пробрасывается наверх", async () => {
  const http = fakeHttp({ "/users/current.json": status(401) });
  await assert.rejects(() => check(http, 10), e => e.response.status === 401);
});

test("кэш: пользователь и роли запрашиваются один раз", async () => {
  const http = fakeHttp({ ...me({ memberships: [member(10, 3), member(11, 3)] }), ...role(3, ["edit_issues"]) });
  await check(http, 10); await check(http, 11); await check(http, 10);
  assert.strictEqual(http.calls.filter(u => u === "/users/current.json").length, 1);
  assert.strictEqual(http.calls.filter(u => u === "/roles/3.json").length, 1);
});

test("кэш не смешивает разных пользователей (разные API-ключи)", async () => {
  const a = fakeHttp({ ...me({ memberships: [member(10, 3)] }), ...role(3, ["edit_issues"]) }, "KEY-A");
  const b = fakeHttp({ ...me({ memberships: [member(10, 5)] }), ...role(5, []) }, "KEY-B");
  assert.strictEqual((await check(a, 10)).edit, true);
  assert.strictEqual((await check(b, 10)).edit, false);
});

test("decide: пустой набор ролей запрещает всё", () => {
  assert.deepStrictEqual(decide([new Set()]), { edit: false, editOwn: false, note: false, create: false });
});

test("register подключает канал perm:check", async () => {
  let name = null, fn = null;
  register({ client: () => fakeHttp({ ...me({ admin: true }) }), h: (n, f) => { name = n; fn = f; } });
  assert.strictEqual(name, "perm:check");
  assert.strictEqual((await fn({ projectId: 1 })).edit, true);
});
