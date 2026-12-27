// Права текущего пользователя в проекте.
//
// Раньше права определялись «пробными» запросами (PUT с пустой задачей, POST с пустой темой),
// а успешный ответ /roles.json принимался за признак администратора. Это неверно:
//   - /roles.json открыт любому авторизованному пользователю, то есть «админом» считался каждый;
//   - пустой PUT проходит и у роли «только комментарии»;
//   - любой 403 запоминался навсегда.
//
// Теперь права читаются из самой роли: у пользователя берутся его членства в проектах
// (users/current.json?include=memberships), у каждой роли - список прав (roles/{id}.json).
// Если что-то не удалось узнать, возвращается null («не знаю»), и интерфейс ничего не блокирует:
// последнее слово всегда за сервером.

const ME_TTL = 60 * 1000;
const ROLE_TTL = 10 * 60 * 1000;

const meCache = new Map();    // scope -> { at, me }
const roleCache = new Map();  // baseURL|roleId -> { at, perms:Set }

function scopeOf(http) {
  const d = (http && http.defaults) || {};
  const key = (d.headers && d.headers["X-Redmine-API-Key"]) || "";
  return (d.baseURL || "") + "|" + key;
}

async function getMe(http) {
  const scope = scopeOf(http);
  const hit = meCache.get(scope);
  if (hit && Date.now() - hit.at < ME_TTL) return hit.me;
  const r = await http.get("/users/current.json", { params: { include: "memberships" } });
  const me = r.data.user || {};
  meCache.set(scope, { at: Date.now(), me });
  return me;
}

// Набор прав роли или null, если роль прочитать не удалось (например, нет доступа)
async function getRole(http, id) {
  const base = (http.defaults && http.defaults.baseURL) || "";
  const k = base + "|" + id;
  const hit = roleCache.get(k);
  if (hit && Date.now() - hit.at < ROLE_TTL) return hit.perms;
  try {
    const r = await http.get("/roles/" + id + ".json");
    const list = r.data && r.data.role && r.data.role.permissions;
    if (!Array.isArray(list)) return null;
    const perms = new Set(list.map(String));
    roleCache.set(k, { at: Date.now(), perms });
    return perms;
  } catch (e) {
    const s = e.response && e.response.status;
    if (s === 401) throw e;
    return null;
  }
}

// Чистая функция: из набора прав ролей получаем возможности пользователя
function decide(permSets) {
  const has = k => permSets.some(s => s.has(k));
  return {
    edit: has("edit_issues"),
    editOwn: has("edit_own_issues"),
    note: has("add_issue_notes"),
    create: has("add_issues")
  };
}

async function check(http, projectId) {
  const pid = Number(projectId);
  const unknown = source => ({ edit: null, note: null, create: null, editOwn: false, source, at: Date.now() });

  const me = await getMe(http);

  if (me.admin === true)
    return { edit: true, note: true, create: true, editOwn: true, source: "admin", at: Date.now() };

  const memberships = (me.memberships || []).filter(m => m.project && Number(m.project.id) === pid);

  // Не участник проекта: права дают встроенные роли «Не участник» / «Аноним». Через API их не узнать -
  // ничего не блокируем, а отказ сервера обработает интерфейс.
  if (!memberships.length) return unknown("nonmember");

  const roleIds = [...new Set(memberships.flatMap(m => (m.roles || []).map(r => r.id)))];
  const sets = [];

  for (const id of roleIds) {
    const perms = await getRole(http, id);
    if (!perms) return unknown("unavailable");
    sets.push(perms);
  }

  if (!sets.length) return unknown("unavailable");

  return Object.assign(decide(sets), { source: "roles", at: Date.now() });
}

function register(deps) {
  const client = deps.client, h = deps.h;

  h("perm:check", async p => check(client(), p && p.projectId));
}

function _reset() { meCache.clear(); roleCache.clear(); }

module.exports = { register, check, decide, _reset };
