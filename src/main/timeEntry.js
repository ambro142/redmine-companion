// Проверка и сборка записи времени для Redmine.
// Деятельность необязательна: если она не выбрана, activity_id не отправляется,
// Redmine подставит деятельность по умолчанию (или вернёт понятную ошибку).
function buildTimeEntry(p, today = new Date()) {
  const issueId = Number(p && p.issueId);
  const hours = Number(p && p.hours);
  if (!Number.isInteger(issueId) || issueId <= 0) throw new Error("RC:VALIDATION");
  if (!Number.isFinite(hours) || hours <= 0 || hours > 24) throw new Error("RC:VALIDATION");

  const spentOn = String((p && p.spentOn) || today.toISOString().slice(0, 10));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(spentOn)) throw new Error("RC:VALIDATION");

  const entry = { issue_id: issueId, hours: Math.round(hours * 100) / 100, spent_on: spentOn };

  const raw = p && p.activityId;
  const chosen = !(raw === undefined || raw === null || raw === "" || raw === 0 || raw === "0");
  if (chosen) {
    const activityId = Number(raw);
    if (!Number.isInteger(activityId) || activityId <= 0) throw new Error("RC:VALIDATION");
    entry.activity_id = activityId;
  }

  if (p && p.comments) entry.comments = String(p.comments).slice(0, 255);
  return entry;
}

module.exports = { buildTimeEntry };
