const test = require("node:test");
const assert = require("node:assert");
const { buildTimeEntry } = require("../src/main/timeEntry");

const TODAY = new Date("2026-12-27T10:00:00Z");

test("деятельность не выбрана: activity_id не отправляется", () => {
  for (const activityId of [undefined, null, "", 0, "0"]) {
    const e = buildTimeEntry({ issueId: 7, hours: 1.5, activityId }, TODAY);
    assert.deepStrictEqual(e, { issue_id: 7, hours: 1.5, spent_on: "2026-12-27" }, String(activityId));
    assert.ok(!("activity_id" in e));
  }
});

test("деятельность выбрана: передаётся числом", () => {
  assert.strictEqual(buildTimeEntry({ issueId: 7, hours: 1, activityId: "9" }, TODAY).activity_id, 9);
  assert.strictEqual(buildTimeEntry({ issueId: 7, hours: 1, activityId: 12 }, TODAY).activity_id, 12);
});

test("некорректная деятельность отклоняется", () => {
  for (const activityId of [-3, 1.5, "abc"])
    assert.throws(() => buildTimeEntry({ issueId: 7, hours: 1, activityId }, TODAY), /RC:VALIDATION/, String(activityId));
});

test("проверка задачи, часов и даты", () => {
  assert.throws(() => buildTimeEntry({ issueId: 0, hours: 1 }, TODAY), /VALIDATION/);
  assert.throws(() => buildTimeEntry({ issueId: "x", hours: 1 }, TODAY), /VALIDATION/);
  for (const hours of [0, -1, 25, "abc", undefined]) assert.throws(() => buildTimeEntry({ issueId: 7, hours }, TODAY), /VALIDATION/, String(hours));
  assert.throws(() => buildTimeEntry({ issueId: 7, hours: 1, spentOn: "вчера" }, TODAY), /VALIDATION/);
  assert.throws(() => buildTimeEntry(null, TODAY), /VALIDATION/);
});

test("часы округляются до сотых, комментарий обрезается, дата берётся из запроса", () => {
  const e = buildTimeEntry({ issueId: 7, hours: 1.2345, comments: "я".repeat(400), spentOn: "2026-12-01" }, TODAY);
  assert.strictEqual(e.hours, 1.23);
  assert.strictEqual(e.comments.length, 255);
  assert.strictEqual(e.spent_on, "2026-12-01");
});
