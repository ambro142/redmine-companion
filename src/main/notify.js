// Логика уведомлений: что изменилось в задачах с прошлой проверки и о чём стоит сообщить.
// Модуль не зависит от Electron: хранилище истории, настройки и загрузка комментариев передаются снаружи,
// поэтому всё это проверяется тестами.

const MAX_AGE_DAYS = 90;      // записи об задачах, которых не видели дольше, удаляются из истории
const MAX_ENTRIES = 5000;     // и не больше стольких записей
const MAX_JOURNAL_FETCH = 40; // за одну проверку комментарии запрашиваются не более чем у стольких задач
const CONCURRENCY = 4;

const TEXT = {
  ru: { status: "Статус → ", priority: "Приоритет → ", assigned: "Исполнитель → ", unassigned: "не назначен",
        due: "Срок → ", noDue: "не указан", fresh: "Новая задача", comment: "Комментарий", comments: n => "Комментариев: " + n },
  en: { status: "Status → ", priority: "Priority → ", assigned: "Assignee → ", unassigned: "unassigned",
        due: "Due → ", noDue: "not set", fresh: "New issue", comment: "Comment", comments: n => "Comments: " + n }
};

const toMin = v => { const p = String(v || "0:0").split(":"); return (+p[0]) * 60 + (+p[1]); };

function quietNow(cfg, now) {
  if (!cfg.quiet) return false;
  const d = new Date(now), n = d.getHours() * 60 + d.getMinutes(), f = toMin(cfg.quietFrom), t = toMin(cfg.quietTo);
  return f <= t ? (n >= f && n < t) : (n >= f || n < t);
}

// Входит ли задача в выбранную область уведомлений.
// Для «Наблюдаемых» список задач не содержит наблюдателей, поэтому ориентируемся на id задач,
// которые приложение получило запросом watcher_id=me (sets.watched).
function inScope(scope, i, meId, sets) {
  if (scope === "all") return true;
  if (scope === "assigned") return !!(i.assigned_to && i.assigned_to.id === meId);
  if (scope === "authored") return !!(i.author && i.author.id === meId);
  if (scope === "watched")
    return !!(sets && sets.watched && sets.watched.has(String(i.id))) || (i.watchers || []).some(w => w.id === meId);
  return true;
}

function mayNotify(cfg, kind, i, meId, sets, now) {
  if (cfg.dnd || quietNow(cfg, now)) return false;
  const r = (cfg.rules || {})[i.project && i.project.id] || { on: true, inherit: true, events: {} };
  if (!r.on) return false;
  const ev = cfg.events || {};
  if (!(r.inherit ? ev[kind] : (r.events || {})[kind])) return false;
  return inScope(cfg.scope, i, meId, sets);
}

function snapshot(i, now) {
  return { s: i.status && i.status.id, p: i.priority && i.priority.id, a: i.assigned_to && i.assigned_to.id,
           d: i.due_date || null, u: i.updated_on || null, t: now };
}

// Удаляем старые записи, чтобы файл истории не рос бесконечно
function pruneHistory(h, now, maxAgeDays = MAX_AGE_DAYS, maxEntries = MAX_ENTRIES) {
  const limit = now - maxAgeDays * 864e5;
  for (const id of Object.keys(h)) if ((h[id].t || now) < limit) delete h[id];
  const ids = Object.keys(h);
  if (ids.length > maxEntries) {
    ids.sort((a, b) => (h[a].t || 0) - (h[b].t || 0));
    ids.slice(0, ids.length - maxEntries).forEach(id => delete h[id]);
  }
  return h;
}

const oneLine = (s, n) => { const t = String(s).replace(/\s+/g, " ").trim(); return t.length > n ? t.slice(0, n - 1) + "…" : t; };

// Новые комментарии: записи журнала с текстом, появившиеся после прошлой проверки, не от меня
function commentEvent(journals, sinceIso, meId, i, T) {
  const since = Date.parse(sinceIso);
  const fresh = (journals || []).filter(j => j && j.notes && String(j.notes).trim() &&
    !(j.user && j.user.id === meId) && Date.parse(j.created_on) > since);
  if (!fresh.length) return null;
  const last = fresh[fresh.length - 1];
  const head = fresh.length > 1 ? T.comments(fresh.length) : T.comment;
  return { kind: "comment", i, text: head + (last.user ? " — " + last.user.name : "") + ": " + oneLine(last.notes, 140) };
}

async function mapLimit(items, limit, fn) {
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) await fn(items[next++]);
  }));
}

// o: { history:{read,write}, cfg, sets, seed, now, closedIds:Set, fetchJournals(id) }
async function compare(list, meId, o) {
  const now = o.now || Date.now(), T = TEXT[o.cfg.lang] || TEXT.ru;
  const h = o.history.read(), out = [], seeded = Object.keys(h).length > 0, check = [];
  const may = (kind, i) => mayNotify(o.cfg, kind, i, meId, o.sets, now);

  list.forEach(i => {
    const prev = h[i.id], cur = snapshot(i, now);
    if (prev) {
      if (prev.s !== cur.s) out.push({ kind: "status", i, text: T.status + (i.status ? i.status.name : "") });
      if (prev.p !== cur.p) out.push({ kind: "priority", i, text: T.priority + (i.priority ? i.priority.name : "") });
      if (prev.a !== cur.a) out.push({ kind: "assigned", i, text: T.assigned + (i.assigned_to ? i.assigned_to.name : T.unassigned) });
      if (prev.d !== cur.d) out.push({ kind: "due", i, text: T.due + (cur.d || T.noDue) });
      // Список задач не содержит журнал, поэтому комментарии запрашиваем только у тех задач,
      // которые изменились (updated_on другой) и о комментариях по которым вообще можно уведомлять.
      if (prev.u && cur.u && prev.u !== cur.u && o.fetchJournals && may("comment", i)) check.push({ i, since: prev.u });
    } else if (seeded && !o.seed && !(o.closedIds && o.closedIds.has(cur.s)))
      out.push({ kind: "new", i, text: T.fresh });
    h[i.id] = cur;
  });

  await mapLimit(check.slice(0, MAX_JOURNAL_FETCH), CONCURRENCY, async c => {
    try {
      const ev = commentEvent(await o.fetchJournals(c.i.id), c.since, meId, c.i, T);
      if (ev) out.push(ev);
    } catch (e) { /* комментарии не критичны: при следующем изменении задачи проверим снова */ }
  });

  pruneHistory(h, now);
  o.history.write(h);
  return out.filter(e => may(e.kind, e.i));
}

module.exports = { compare, mayNotify, inScope, quietNow, snapshot, pruneHistory, commentEvent, MAX_AGE_DAYS, MAX_ENTRIES, MAX_JOURNAL_FETCH };
