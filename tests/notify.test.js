const test = require("node:test");
const assert = require("node:assert");
const N = require("../src/main/notify");

const DAY = 864e5;
const NOW = Date.parse("2026-12-27T12:00:00Z");
const ME = 5;

const base = (extra = {}) => Object.assign({ dnd: false, quiet: false, quietFrom: "22:00", quietTo: "08:00", scope: "all",
  events: { new: true, comment: true, status: true, assigned: true, priority: true, due: true }, rules: {}, lang: "ru" }, extra);

const issue = (id, extra = {}) => Object.assign({ id, subject: "Задача " + id, project: { id: 10, name: "Сайт" },
  status: { id: 1, name: "Новая" }, priority: { id: 4, name: "Нормальный" }, assigned_to: { id: ME, name: "Я" },
  author: { id: 7, name: "Анна" }, due_date: null, updated_on: "2026-12-27T09:00:00Z" }, extra);

// Хранилище истории в памяти + запросы журнала, которые можно отследить
function env(cfg, journals = {}) {
  const mem = { h: {} };
  const o = {
    history: { read: () => JSON.parse(JSON.stringify(mem.h)), write: h => { mem.h = JSON.parse(JSON.stringify(h)); } },
    cfg: base(cfg), now: NOW, sets: undefined, closedIds: new Set([5, 6]), seed: false, fetched: [],
    fetchJournals: async id => { o.fetched.push(id); const j = journals[id]; if (j instanceof Error) throw j; return j || []; }
  };
  return { o, mem };
}

const run = (list, e, opts = {}) => N.compare(list, ME, Object.assign({}, e.o, opts));
const kinds = evs => evs.map(x => x.kind).sort();
const journal = (id, userId, notes, at) => ({ id, user: { id: userId, name: "Пользователь " + userId }, notes, created_on: at });

test("первая проверка только запоминает задачи, уведомлений нет", async () => {
  const e = env();
  assert.deepStrictEqual(await run([issue(1), issue(2)], e), []);
  assert.deepStrictEqual(Object.keys(e.mem.h).sort(), ["1", "2"]);
});

test("новая задача сообщается, но не в режиме seed и не закрытая", async () => {
  const e = env();
  await run([issue(1)], e);
  const evs = await run([issue(1), issue(2)], e);
  assert.deepStrictEqual(kinds(evs), ["new"]);
  const e2 = env(); await run([issue(1)], e2);
  assert.deepStrictEqual(await run([issue(1), issue(3)], e2, { seed: true }), []);                 // лимит/срок изменились
  const e3 = env(); await run([issue(1)], e3);
  assert.deepStrictEqual(await run([issue(1), issue(4, { status: { id: 5, name: "Закрыта" } })], e3), []); // старая закрытая
});

test("статус, приоритет, исполнитель, срок: события и тексты на двух языках", async () => {
  const changed = () => issue(1, { status: { id: 2, name: "В работе" }, priority: { id: 5, name: "Высокий" },
    assigned_to: { id: 8, name: "Олег" }, due_date: "2026-12-31", updated_on: "2026-12-27T10:00:00Z" });
  for (const [lang, expect] of [["ru", ["Статус → В работе", "Приоритет → Высокий", "Исполнитель → Олег", "Срок → 2026-12-31"]],
                                ["en", ["Status → В работе", "Priority → Высокий", "Assignee → Олег", "Due → 2026-12-31"]]]) {
    const e = env({ lang, scope: "all" });
    await run([issue(1)], e);
    const evs = await run([changed()], e, { fetchJournals: null });
    assert.deepStrictEqual(evs.map(x => x.text).sort(), expect.slice().sort(), lang);
  }
  const e = env(); await run([issue(1, { due_date: "2026-12-31" })], e);
  assert.strictEqual((await run([issue(1, { due_date: null, assigned_to: null })], e, { fetchJournals: null }))
    .map(x => x.text).sort().join("|"), "Исполнитель → не назначен|Срок → не указан");
});

test("комментарии: чужой новый комментарий даёт событие", async () => {
  const e = env({}, { 1: [journal(1, 7, "старый", "2026-12-26T10:00:00Z"), journal(2, 7, "Проверьте, пожалуйста", "2026-12-27T10:30:00Z")] });
  await run([issue(1)], e);
  const evs = await run([issue(1, { updated_on: "2026-12-27T10:30:00Z" })], e);
  assert.deepStrictEqual(evs.map(x => x.kind), ["comment"]);
  assert.strictEqual(evs[0].text, "Комментарий — Пользователь 7: Проверьте, пожалуйста");
  assert.deepStrictEqual(e.o.fetched, [1]);
});

test("комментарии: свои, пустые и уже виденные не считаются", async () => {
  const e = env({}, { 1: [journal(1, ME, "мой комментарий", "2026-12-27T10:30:00Z"), journal(2, 7, "   ", "2026-12-27T10:31:00Z"),
                          journal(3, 7, "давнишний", "2026-12-27T08:00:00Z")] });
  await run([issue(1)], e);
  assert.deepStrictEqual(await run([issue(1, { updated_on: "2026-12-27T10:31:00Z" })], e), []);
});

test("несколько новых комментариев сворачиваются в одно событие, в тексте обрезается длинное", async () => {
  const long = "слово ".repeat(60);
  const e = env({}, { 1: [journal(1, 7, "первый", "2026-12-27T10:00:00Z"), journal(2, 8, long, "2026-12-27T10:05:00Z")] });
  await run([issue(1)], e);
  const [ev] = await run([issue(1, { updated_on: "2026-12-27T10:05:00Z" })], e);
  assert.match(ev.text, /^Комментариев: 2 — Пользователь 8: слово слово/);
  assert.ok(ev.text.length < 190 && ev.text.endsWith("…"));
});

test("комментарий вместе со сменой статуса: оба события", async () => {
  const e = env({}, { 1: [journal(1, 7, "Готово", "2026-12-27T10:00:00Z")] });
  await run([issue(1)], e);
  const evs = await run([issue(1, { status: { id: 3, name: "Решена" }, updated_on: "2026-12-27T10:00:00Z" })], e);
  assert.deepStrictEqual(kinds(evs), ["comment", "status"]);
});

test("журнал запрашивается только у изменившихся задач и только если уведомление возможно", async () => {
  const j = { 1: [journal(1, 7, "x", "2026-12-27T10:00:00Z")], 2: [journal(2, 7, "y", "2026-12-27T10:00:00Z")] };
  let e = env({}, j);
  await run([issue(1), issue(2)], e);
  await run([issue(1, { updated_on: "2026-12-27T10:00:00Z" }), issue(2)], e);
  assert.deepStrictEqual(e.o.fetched, [1], "задача 2 не менялась");
  for (const cfg of [{ events: { comment: false } }, { dnd: true }, { scope: "authored" }, { rules: { 10: { on: false } } }]) {
    e = env(cfg, j);
    await run([issue(1)], e);
    assert.deepStrictEqual(await run([issue(1, { updated_on: "2026-12-27T10:00:00Z" })], e), []);
    assert.deepStrictEqual(e.o.fetched, [], "лишний запрос журнала при " + JSON.stringify(cfg));
  }
});

test("ошибка загрузки журнала не ломает остальные уведомления", async () => {
  const e = env({}, { 1: new Error("network"), 2: [journal(1, 7, "ок", "2026-12-27T10:00:00Z")] });
  await run([issue(1), issue(2)], e);
  const evs = await run([issue(1, { status: { id: 2, name: "В работе" }, updated_on: "2026-12-27T10:00:00Z" }),
                         issue(2, { updated_on: "2026-12-27T10:00:00Z" })], e);
  assert.deepStrictEqual(kinds(evs), ["comment", "status"]);
});

test("за одну проверку журнал запрашивается не более чем у MAX_JOURNAL_FETCH задач", async () => {
  const many = Array.from({ length: N.MAX_JOURNAL_FETCH + 15 }, (_, i) => issue(i + 1));
  const e = env();
  await run(many, e);
  await run(many.map(i => Object.assign({}, i, { updated_on: "2026-12-27T11:00:00Z" })), e);
  assert.strictEqual(e.o.fetched.length, N.MAX_JOURNAL_FETCH);
});

test("«Наблюдаемые»: берём id из запроса watcher_id=me, а не из списка наблюдателей", async () => {
  const mine = issue(1, { assigned_to: { id: 99, name: "Другой" }, author: { id: 98, name: "Третий" } });
  const e = env({ scope: "watched" });
  await run([mine], e);
  const changed = Object.assign({}, mine, { status: { id: 2, name: "В работе" }, updated_on: "2026-12-27T10:00:00Z" });
  assert.deepStrictEqual(await run([changed], e, { sets: { watched: new Set(["1"]) }, fetchJournals: null }).then(kinds), ["status"]);
  const e2 = env({ scope: "watched" }); await run([mine], e2);
  assert.deepStrictEqual(await run([changed], e2, { sets: { watched: new Set(["2"]) }, fetchJournals: null }), []);
  const e3 = env({ scope: "watched" }); await run([mine], e3);
  assert.deepStrictEqual(await run([Object.assign({}, changed, { watchers: [{ id: ME }] })], e3, { fetchJournals: null }).then(kinds), ["status"]);
});

test("области «мне назначено» и «я автор»", async () => {
  const other = issue(1, { assigned_to: { id: 9, name: "Кто-то" }, status: { id: 2, name: "В работе" }, updated_on: "2026-12-27T10:00:00Z" });
  for (const [scope, i, expected] of [["assigned", other, 0], ["assigned", Object.assign({}, other, { assigned_to: { id: ME } }), 1],
                                      ["authored", other, 0], ["authored", Object.assign({}, other, { author: { id: ME } }), 1]]) {
    const e = env({ scope }); await run([issue(1, { assigned_to: i.assigned_to, author: i.author })], e);
    assert.strictEqual((await run([i], e, { fetchJournals: null })).filter(x => x.kind === "status").length, expected, scope);
  }
});

test("правила проектов: отключённый проект и собственный набор событий", async () => {
  const change = { status: { id: 2, name: "В работе" }, priority: { id: 5, name: "Высокий" }, updated_on: "2026-12-27T10:00:00Z" };
  let e = env({ rules: { 10: { on: false } } }); await run([issue(1)], e);
  assert.deepStrictEqual(await run([issue(1, change)], e, { fetchJournals: null }), []);
  e = env({ rules: { 10: { on: true, inherit: false, events: { priority: true } } } }); await run([issue(1)], e);
  assert.deepStrictEqual(await run([issue(1, change)], e, { fetchJournals: null }).then(kinds), ["priority"]);
});

test("«Не беспокоить» и тихие часы глушат уведомления, но история обновляется", async () => {
  const change = { status: { id: 2, name: "В работе" }, updated_on: "2026-12-27T10:00:00Z" };
  for (const cfg of [{ dnd: true }, { quiet: true, quietFrom: "00:00", quietTo: "23:59" }]) {
    const e = env(cfg); await run([issue(1)], e);
    assert.deepStrictEqual(await run([issue(1, change)], e, { fetchJournals: null }), []);
    assert.strictEqual(e.mem.h[1].s, 2, "история должна обновиться, чтобы позже не всплыло старое");
    const later = env({}); later.mem.h = e.mem.h;
    assert.deepStrictEqual(await run([issue(1, change)], later, { fetchJournals: null }), []);
  }
});

test("quietNow: интервал через полночь", () => {
  const cfg = { quiet: true, quietFrom: "22:00", quietTo: "08:00" };
  const at = (h, m = 0) => new Date(2026, 11, 27, h, m).getTime();
  assert.ok(N.quietNow(cfg, at(23)) && N.quietNow(cfg, at(3)) && !N.quietNow(cfg, at(12)));
  assert.ok(!N.quietNow({ quiet: false, quietFrom: "00:00", quietTo: "23:59" }, at(12)));
});

test("история хранит updated_on и время последнего просмотра", async () => {
  const e = env(); await run([issue(1)], e);
  assert.deepStrictEqual(e.mem.h[1], { s: 1, p: 4, a: ME, d: null, u: "2026-12-27T09:00:00Z", t: NOW });
});

test("история: старые записи удаляются, свежие и без метки времени остаются", () => {
  const h = { 1: { s: 1, t: NOW - 100 * DAY }, 2: { s: 1, t: NOW - 10 * DAY }, 3: { s: 1 } };
  N.pruneHistory(h, NOW);
  assert.deepStrictEqual(Object.keys(h).sort(), ["2", "3"]);
});

test("история: не больше MAX_ENTRIES, удаляются самые давние", () => {
  const h = {};
  for (let i = 0; i < 12; i++) h[i] = { t: NOW - i * 1000 };
  N.pruneHistory(h, NOW, 90, 5);
  assert.deepStrictEqual(Object.keys(h).map(Number).sort((a, b) => a - b), [0, 1, 2, 3, 4]);
});

test("compare удаляет устаревшие записи при каждой проверке", async () => {
  const e = env();
  e.mem.h = { 99: { s: 1, p: 4, a: ME, d: null, u: null, t: NOW - 200 * DAY }, 1: { s: 1, p: 4, a: ME, d: null, u: null, t: NOW } };
  await run([issue(1)], e);
  assert.deepStrictEqual(Object.keys(e.mem.h), ["1"]);
});
