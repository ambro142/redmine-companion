// Загружает настоящий src/main/main.js с подставными electron, electron-store и axios
// и вызывает зарегистрированные IPC-обработчики так же, как это делает окно приложения.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const Module = require("module");

const SRC = path.join(__dirname, "..", "src");

class FakeStore {
  constructor(o = {}) {
    this.name = o.name;
    this.data = Object.assign({}, o.defaults || {}, (FakeStore.seeds || {})[o.name] || {});
  }
  get(k) { return this.data[k]; }
  set(k, v) { this.data[k] = v; }
  delete(k) { delete this.data[k]; }
}

function load({ ui = {}, settings = { serverUrl: "https://redmine.example", apiKey: "KEY" }, version = "3.2.1", routes = () => undefined } = {}) {
  FakeStore.seeds = { rc21: ui, settings };
  const userData = fs.mkdtempSync(path.join(os.tmpdir(), "rc-test-"));
  const handlers = {}, calls = [], opened = [];
  const respond = (method, url, opts, body) => {
    calls.push({ method, url, params: opts && opts.params, body, headers: opts && opts.headers });
    const r = routes(method, url, opts && opts.params, body);
    if (r instanceof Error) throw r;
    if (r === undefined) throw Object.assign(new Error("404 " + url), { response: { status: 404 } });
    return { data: r };
  };
  const http = { get: async (u, o) => respond("get", u, o), post: async (u, b, o) => respond("post", u, o, b), put: async (u, b, o) => respond("put", u, o, b) };
  const electron = {
    app: { getName: () => "Redmine Companion", getLocale: () => "ru-RU", getVersion: () => version, getPath: () => userData,
      setAppUserModelId() {}, disableHardwareAcceleration() {}, commandLine: { appendSwitch() {} }, requestSingleInstanceLock: () => true,
      on() {}, whenReady: () => new Promise(() => {}), quit() {}, exit() {}, isPackaged: false, setLoginItemSettings() {} },
    ipcMain: { handle: (ch, fn) => { handlers[ch] = fn; }, removeHandler() {} },
    BrowserWindow: class {}, Tray: class {}, Menu: { buildFromTemplate: t => t }, nativeImage: { createFromPath: p => ({ p }) },
    Notification: class { static isSupported() { return false; } }, nativeTheme: {}, safeStorage: null,
    shell: { openExternal: u => opened.push(u) }
  };
  const axios = { create: () => http, get: async (u, o) => respond("get", u, o) };
  const mocks = { electron, "electron-store": FakeStore, axios };
  const original = Module._load;
  Module._load = function (request, parent, isMain) { return request in mocks ? mocks[request] : original.call(this, request, parent, isMain); };
  for (const k of Object.keys(require.cache)) if (k.startsWith(SRC)) delete require.cache[k];
  const log = console.log, err = console.error; console.log = console.error = () => {};
  try { require(path.join(SRC, "main", "main.js")); } finally { Module._load = original; console.log = log; console.error = err; }
  const invoke = async (channel, a, b) => handlers[channel](null, a, b);
  return { invoke, calls, opened, userData, handlers, historyFile: path.join(userData, "rc21-history.json") };
}

const issue = (id, extra = {}) => Object.assign({ id, subject: "Задача " + id, project: { id: 10, name: "Сайт" },
  status: { id: 1, name: "Новая" }, priority: { id: 4, name: "Нормальный" }, assigned_to: { id: 5, name: "Я" },
  author: { id: 7, name: "Анна" }, updated_on: "2026-12-27T09:00:00Z" }, extra);

const DICT = {
  "/issue_statuses.json": { issue_statuses: [{ id: 1, name: "Новая" }, { id: 5, name: "Закрыта", is_closed: true }] },
  "/enumerations/issue_priorities.json": { issue_priorities: [{ id: 4, name: "Нормальный" }] }
};

test("app:info отдаёт версию, обработчики регистрируются", async () => {
  const app = load({ version: "3.2.1" });
  assert.strictEqual((await app.invoke("app:info")).data.version, "3.2.1");
  for (const ch of ["dash", "dash:since", "notify:check", "time:log", "updates:check", "updates:install", "members", "perm:check"])
    assert.ok(app.handlers[ch] || Object.keys(app.handlers).some(k => k.startsWith(ch.split(":")[0])), "нет обработчика " + ch);
});

test("time:log без деятельности отправляет запись без activity_id", async () => {
  const app = load({ routes: (m, u) => (u === "/time_entries.json" ? { time_entry: { id: 1 } } : undefined) });
  const ok = await app.invoke("time:log", { issueId: 12, hours: 1.5, activityId: null, comments: "работа", spentOn: "2026-12-27" });
  assert.strictEqual(ok.ok, true);
  const post = app.calls.find(c => c.method === "post");
  assert.deepStrictEqual(post.body, { time_entry: { issue_id: 12, hours: 1.5, spent_on: "2026-12-27", comments: "работа" } });
  await app.invoke("time:log", { issueId: 12, hours: 1, activityId: 9, spentOn: "2026-12-27" });
  assert.strictEqual(app.calls.filter(c => c.method === "post")[1].body.time_entry.activity_id, 9);
});

test("time:log: ошибка проверки возвращается как {ok:false}", async () => {
  const app = load();
  const r = await app.invoke("time:log", { issueId: 12, hours: 99 });
  assert.deepStrictEqual([r.ok, r.error], [false, "VALIDATION"]);
  assert.strictEqual(app.calls.length, 0, "в Redmine ничего не отправлено");
});

test("ошибки Redmine превращаются в короткие коды", async () => {
  for (const [status, code] of [[401, "AUTH"], [403, "FORBIDDEN"], [404, "NOT_FOUND"]]) {
    const app = load({ routes: () => Object.assign(new Error("x"), { response: { status } }) });
    assert.strictEqual((await app.invoke("time:log", { issueId: 1, hours: 1 })).error, code);
  }
  const app = load({ routes: () => Object.assign(new Error("x"), { response: { status: 422, data: { errors: ["Деятельность не может быть пустым"] } } }) });
  assert.strictEqual((await app.invoke("time:log", { issueId: 1, hours: 1 })).error, "VALIDATION|Деятельность не может быть пустым");
});

test("dash: лимит 50 запрашивает по 50, справочники в дельте не перезапрашиваются", async () => {
  const rows = Array.from({ length: 200 }, (_, i) => issue(i + 1));
  const app = load({ ui: { maxIssues: 50 }, routes: (m, u, p) => (DICT[u] || (u === "/issues.json" ? { issues: rows.slice(p.offset, p.offset + p.limit), total_count: 200 } : undefined)) });
  const full = await app.invoke("dash");
  assert.strictEqual(full.ok, true);
  assert.strictEqual(full.data.assigned.length, 50);
  assert.ok(app.calls.filter(c => c.url === "/issues.json").every(c => c.params.limit === 50));
  assert.strictEqual(app.calls.filter(c => c.url === "/issue_statuses.json").length, 1);
  const before = app.calls.length;
  const delta = await app.invoke("dash:since", "2026-12-27T08:00:00Z");
  assert.strictEqual(delta.ok, true);
  const added = app.calls.slice(before);
  assert.ok(added.every(c => c.url === "/issues.json"), "справочники взяты из кэша");
  assert.ok(added.every(c => c.params.updated_on === ">=2026-12-27T08:00:00Z"));
  assert.strictEqual(delta.data.statuses.length, 2, "в ответе справочники всё равно есть");
});

test("dash: полная загрузка обновляет справочники", async () => {
  const app = load({ routes: (m, u, p) => DICT[u] || (u === "/issues.json" ? { issues: [], total_count: 0 } : undefined) });
  await app.invoke("dash"); await app.invoke("dash");
  assert.strictEqual(app.calls.filter(c => c.url === "/issue_statuses.json").length, 2);
});

test("notify:check целиком: первая проверка запоминает, комментарий и «Наблюдаемые» работают", async () => {
  const journals = { 1: { issue: { journals: [{ id: 1, user: { id: 7, name: "Анна" }, notes: "Посмотрите макет", created_on: "2026-12-27T10:30:00Z" }] } } };
  const app = load({ ui: { scope: "watched" }, routes: (m, u) => DICT[u] || journals[(u.match(/^\/issues\/(\d+)\.json$/) || [])[1]] });
  const watchedIssue = issue(1, { assigned_to: { id: 99, name: "Другой" }, author: { id: 98, name: "Третий" } });
  const sets = { assigned: [], authored: [], watched: [1] };
  assert.deepStrictEqual((await app.invoke("notify:check", { issues: [watchedIssue], meId: 5, sets })).data, []);
  assert.ok(fs.existsSync(app.historyFile));
  const r = await app.invoke("notify:check", { issues: [Object.assign({}, watchedIssue, { updated_on: "2026-12-27T10:30:00Z" })], meId: 5, sets });
  assert.deepStrictEqual(r.data, [{ id: 1, kind: "comment", text: "Комментарий — Анна: Посмотрите макет", subject: "Задача 1", project: "Сайт" }]);
  const stored = JSON.parse(fs.readFileSync(app.historyFile, "utf8"));
  assert.strictEqual(stored[1].u, "2026-12-27T10:30:00Z");
  assert.ok(stored[1].t > 0);
});

test("notify:check: без списка наблюдаемых уведомления «Наблюдаемые» не приходят", async () => {
  const app = load({ ui: { scope: "watched" } });
  const i = issue(1, { assigned_to: { id: 99, name: "Другой" } });
  await app.invoke("notify:check", { issues: [i], meId: 5, sets: { watched: [] } });
  const r = await app.invoke("notify:check", { issues: [Object.assign({}, i, { status: { id: 2, name: "В работе" } })], meId: 5, sets: { watched: [] } });
  assert.deepStrictEqual(r.data, []);
});

test("notify:check: старая закрытая задача после загрузки справочника не даёт «Новая задача»", async () => {
  const app = load({ routes: (m, u, p) => DICT[u] || (u === "/issues.json" ? { issues: [], total_count: 0 } : undefined) });
  await app.invoke("dash");                                       // справочник: статус 5 закрыт
  await app.invoke("notify:check", { issues: [issue(1)], meId: 5, sets: {} });
  const closed = issue(2, { status: { id: 5, name: "Закрыта" } });
  assert.deepStrictEqual((await app.invoke("notify:check", { issues: [issue(1), closed], meId: 5, sets: {} })).data, []);
  const fresh = (await app.invoke("notify:check", { issues: [issue(1), closed, issue(3)], meId: 5, sets: {} })).data;
  assert.deepStrictEqual(fresh.map(e => e.id), [3]);
});

test("updates:check (сервер Redmine): сначала public/updates, затем прежний путь плагина", async () => {
  const yml = "version: 9.9.9\npath: redmine-companion-9.9.9-win.exe\nsha512: HASH\n";
  const onlyOld = load({ ui: { updateSource: "server" }, routes: (m, u) => (u.endsWith("/messenger/updates/companion/stable/latest.yml") ? yml : undefined) });
  const r = await onlyOld.invoke("updates:check");
  assert.strictEqual(r.ok, true);
  assert.deepStrictEqual(onlyOld.calls.map(c => c.url), [
    "https://redmine.example/updates/companion/stable/latest.yml",
    "https://redmine.example/messenger/updates/companion/stable/latest.yml"]);
  assert.strictEqual(r.data.downloadUrl, "https://redmine.example/messenger/updates/companion/stable/redmine-companion-9.9.9-win.exe");

  const newPath = load({ ui: { updateSource: "server" }, routes: (m, u) => (u === "https://redmine.example/updates/companion/stable/latest.yml" ? yml : undefined) });
  const r2 = await newPath.invoke("updates:check");
  assert.strictEqual(newPath.calls.length, 1, "второй путь не нужен");
  assert.deepStrictEqual([r2.data.available, r2.data.version, r2.data.source, r2.data.sha512],
    [true, "9.9.9", "server", "HASH"]);
  assert.strictEqual(r2.data.downloadUrl, "https://redmine.example/updates/companion/stable/redmine-companion-9.9.9-win.exe");
});

test("updates:check (сервер): отказ доступа не маскируется запасным путём", async () => {
  const app = load({ ui: { updateSource: "server" }, routes: () => Object.assign(new Error("x"), { response: { status: 403 } }) });
  const r = await app.invoke("updates:check");
  assert.deepStrictEqual([r.ok, r.error], [false, "FORBIDDEN"]);
  assert.strictEqual(app.calls.length, 1);
});

test("updates:check (сервер): файла нет ни по одному пути", async () => {
  const app = load({ ui: { updateSource: "server" } });
  assert.deepStrictEqual([(await app.invoke("updates:check")).ok, app.calls.length], [false, 2]);
});

test("updates:check (GitHub): обращается к API релизов, а не к серверу Redmine", async () => {
  const app = load({ routes: (m, u) => (u.startsWith("https://api.github.com/") ? { tag_name: "v3.2.1", html_url: "https://github.com/ambro142/redmine-companion/releases/tag/v3.2.1", assets: [] } : undefined) });
  const r = await app.invoke("updates:check");
  assert.strictEqual(r.ok, true);
  assert.ok(app.calls[0].url.startsWith("https://api.github.com/repos/ambro142/redmine-companion/releases/latest"));
  assert.strictEqual(r.data.source, "github");
  assert.strictEqual(r.data.canInstall, false, "в неупакованном приложении установка отключена");
});

test("updates:openRelease открывает только фиксированный адрес релизов", async () => {
  const app = load();
  await app.invoke("updates:openRelease", "https://evil.example");
  assert.deepStrictEqual(app.opened, ["https://github.com/ambro142/redmine-companion/releases/latest"]);
});
