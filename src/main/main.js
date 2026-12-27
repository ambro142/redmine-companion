const { app, BrowserWindow, ipcMain, shell, nativeTheme } = require("electron");
const path = require("path");
const fs = require("fs");
const os = require("os");
const crypto = require("crypto");
const { spawn } = require("child_process");
const axios = require("axios");
const Store = require("electron-store");
const ss = require("../storage/SettingsService");
const Notify = require("../services/NotificationService");
const Tray = require("./tray/TrayManager");
const trayInstance = require("./tray/trayInstance");
const Logger = require("../utils/Logger");
const RedmineMetadata = require("./redmineMetadata");

const LEGACY = app.getName().toLowerCase().includes("legacy");
const WIN7 = process.platform === "win32" && /^6\.1/.test(os.release());
if (WIN7) { app.disableHardwareAcceleration(); app.commandLine.appendSwitch("disable-gpu"); }
app.setAppUserModelId(LEGACY ? "com.redmine.companion.legacy" : "com.redmine.companion");

let osLang = "en";
try { if (/^ru/i.test(app.getLocale() || "")) osLang = "ru"; } catch (e) {}

const ui = new Store({ name: "rc21", defaults: {
  lang: osLang, theme: "dark", interval: 60, autoSync: true, maxIssues: 500, updateAutoInstall: false, updateLastCheck: 0, updateSource: "github", updateAutoCheck: true,
  autostart: false, minimized: true,
  dnd: false, quiet: false, quietFrom: "22:00", quietTo: "08:00", scope: "assigned",
  events: { new: true, comment: true, status: true, assigned: true, priority: true, due: true },
  rules: {}
}});
let win = null, tray = null;

function conn() {
  return { serverUrl: ss.get("serverUrl") || "", apiKey: ss.get("apiKey") || "" };
}
function client() {
  const c = conn();
  if (!c.serverUrl || !c.apiKey) throw new Error("RC:NOT_CONFIGURED");
  const cfg = { baseURL: c.serverUrl.replace(/\/+$/, ""), timeout: 20000,
    headers: { "X-Redmine-API-Key": c.apiKey, "Content-Type": "application/json" } };
  return axios.create(cfg);
}
async function all(http, p, key, params) {
  const cap = Math.max(100, +ui.get("maxIssues") || 500);
  let out = [], offset = 0, total = Infinity;
  while (offset < total && out.length < cap) {
    const r = await http.get(p, { params: Object.assign({ limit: 100, offset }, params) });
    const page = r.data[key] || [];
    out = out.concat(page);
    total = Number(r.data.total_count);
    if (!Number.isFinite(total) || !page.length) break;
    offset += page.length;
  }
  return out.slice(0, cap);
}
async function dash(since) {
  const http = client();
  const ex = since ? { updated_on: ">=" + since } : {};
  const q = f => all(http, "/issues.json", "issues", Object.assign({ status_id: "*", sort: "updated_on:desc" }, f, ex));
  const [assigned, authored, watched, st, pr] = await Promise.all([
    q({ assigned_to_id: "me" }), q({ author_id: "me" }), q({ watcher_id: "me" }),
    http.get("/issue_statuses.json").then(r => r.data.issue_statuses || []),
    http.get("/enumerations/issue_priorities.json").then(r => r.data.issue_priorities || []).catch(() => [])
  ]);
  const map = new Map();
  assigned.concat(authored, watched).forEach(i => map.set(i.id, i));
  return { assigned, authored, watched, all: [...map.values()], statuses: st, priorities: pr };
}
function histFile() { return path.join(app.getPath("userData"), "rc21-history.json"); }
function histRead() { try { return JSON.parse(fs.readFileSync(histFile(), "utf8")); } catch (e) { return {}; } }
function histWrite(h) { try { fs.writeFileSync(histFile(), JSON.stringify(h)); } catch (e) {} }
function toMin(v) { const p = String(v || "0:0").split(":"); return (+p[0]) * 60 + (+p[1]); }
function quietNow() {
  if (!ui.get("quiet")) return false;
  const d = new Date(), n = d.getHours() * 60 + d.getMinutes(), f = toMin(ui.get("quietFrom")), t = toMin(ui.get("quietTo"));
  return f <= t ? (n >= f && n < t) : (n >= f || n < t);
}
function ruleFor(pid) { const r = ui.get("rules") || {}; return r[pid] || { on: true, inherit: true, events: {} }; }
function mayNotify(kind, i, meId) {
  if (ui.get("dnd") || quietNow()) return false;
  const r = ruleFor(i.project && i.project.id);
  if (!r.on) return false;
  const ev = ui.get("events") || {};
  if (!(r.inherit ? ev[kind] : (r.events || {})[kind])) return false;
  const s = ui.get("scope");
  if (s === "all") return true;
  if (s === "assigned") return i.assigned_to && i.assigned_to.id === meId;
  if (s === "authored") return i.author && i.author.id === meId;
  if (s === "watched") return (i.watchers || []).some(w => w.id === meId);
  return true;
}
function compare(list, meId) {
  const h = histRead(), out = [], seeded = Object.keys(h).length > 0;
  list.forEach(i => {
    const prev = h[i.id];
    const cur = { s: i.status && i.status.id, p: i.priority && i.priority.id,
      a: i.assigned_to && i.assigned_to.id, d: i.due_date || null };
    if (prev) {
      if (prev.s !== cur.s) out.push({ kind: "status", i, text: "Статус → " + (i.status ? i.status.name : "") });
      if (prev.p !== cur.p) out.push({ kind: "priority", i, text: "Приоритет → " + (i.priority ? i.priority.name : "") });
      if (prev.a !== cur.a) out.push({ kind: "assigned", i, text: "Исполнитель → " + (i.assigned_to ? i.assigned_to.name : "не назначен") });
      if (prev.d !== cur.d) out.push({ kind: "due", i, text: "Срок → " + (cur.d || "не указан") });
    } else if (seeded) out.push({ kind: "new", i, text: "Новая задача" });
    h[i.id] = cur;
  });
  histWrite(h);
  return out.filter(e => mayNotify(e.kind, e.i, meId));
}
function h(channel, fn) {
  try { ipcMain.removeHandler(channel); } catch (e) {}
  ipcMain.handle(channel, async (_, a, b) => {
    try { return { ok: true, data: await fn(a, b) }; }
    catch (e) {
      const r = e.response;
      const detail = r && r.data && Array.isArray(r.data.errors) ? r.data.errors.join("; ") : "";
      const code = r ? (r.status === 401 ? "AUTH" : r.status === 403 ? "FORBIDDEN" : r.status === 404 ? "NOT_FOUND" : r.status === 422 ? "VALIDATION" : "HTTP " + r.status)
        : (e.code === "ECONNABORTED" ? "TIMEOUT" : String(e.message || "NETWORK").replace(/^RC:/, ""));
      const message = detail ? code + "|" + detail : code;
      Logger.error(channel, message);
      return { ok: false, error: message };
    }
  });
}

h("app:info", () => ({ name: app.getName(), version: app.getVersion(), legacy: LEGACY || WIN7, osLang }));

const { compareVersions, parseUpdateYml, githubInfo, trustedUrl, RELEASES_URL } = require("./updates");

function updateChannel() { return (LEGACY || WIN7) ? "legacy" : "stable"; }
// Источник обновлений: GitHub Releases (по умолчанию) или сервер Redmine с плагином Messenger (для сети без интернета)
function updateSource() { return ui.get("updateSource") === "server" ? "server" : "github"; }
function updateBaseUrl() {
  const c = conn();
  if (!c.serverUrl) throw new Error("RC:NOT_CONFIGURED");
  return c.serverUrl.replace(/\/+$/, "") + "/messenger/updates/companion/" + updateChannel() + "/";
}
async function getServerUpdateInfo() {
  const current = app.getVersion(), channel = updateChannel(), base = updateBaseUrl();
  const c = conn();
  const response = await axios.get(base + "latest.yml", { timeout: 20000, responseType: "text",
    headers: c.apiKey ? { "X-Redmine-API-Key": c.apiKey } : {} });
  const release = parseUpdateYml(response.data);
  if (!release.version || !release.file) throw new Error("Некорректный latest.yml на сервере обновлений.");
  const fileName = path.basename(release.file);
  if (fileName !== release.file || !/\.exe$/i.test(fileName)) throw new Error("Некорректное имя установщика в latest.yml.");
  const available = compareVersions(release.version, current) > 0;
  return { configured: true, source: "server", current, channel, version: release.version, notes: "", installer: fileName,
    installerExists: true, available, downloadUrl: new URL(encodeURIComponent(fileName), base).toString(),
    sha512: release.sha512, releaseUrl: "",
    message: available ? "Доступно обновление." : "Установлена актуальная версия." };
}
async function getUpdateInfo() {
  const info = updateSource() === "github"
    ? await githubInfo(axios, { current: app.getVersion(), channel: updateChannel() })
    : await getServerUpdateInfo();
  info.canInstall = process.platform === "win32" && app.isPackaged;
  return info;
}
h("updates:check", () => getUpdateInfo());
// Страница релиза открывается по фиксированному адресу, а не по строке из окна приложения
h("updates:openRelease", () => { shell.openExternal(RELEASES_URL); return true; });
h("updates:install", async () => {
  if (process.platform !== "win32" || !app.isPackaged) throw new Error("Установка обновлений доступна только в установленной Windows-версии.");
  const info = await getUpdateInfo();
  if (!info.available) throw new Error("Нет доступного обновления.");
  if (!info.installerExists) throw new Error("Установщик не найден в релизе. Откройте страницу релиза и скачайте его вручную.");
  if (info.source === "github") {
    if (!trustedUrl(info.downloadUrl)) throw new Error("Недопустимый адрес установщика.");
    if (!info.sha512) throw new Error("В файле обновления нет контрольной суммы, установка отменена.");
  }
  const c = conn();
  const headers = info.source === "server" && c.apiKey ? { "X-Redmine-API-Key": c.apiKey } : {};
  const tempDir = path.join(app.getPath("temp"), "RedmineCompanionUpdate");
  fs.mkdirSync(tempDir, { recursive: true });
  const staged = path.join(tempDir, info.installer);
  const download = await axios.get(info.downloadUrl, { timeout: 300000, responseType: "arraybuffer",
    maxContentLength: 600 * 1024 * 1024, headers });
  const bytes = Buffer.from(download.data);
  if (!bytes.length) throw new Error("Скачанный установщик пустой.");
  if (info.sha512) {
    const actualHash = crypto.createHash("sha512").update(bytes).digest("base64");
    if (actualHash !== info.sha512) throw new Error("Контрольная сумма установщика не совпадает с манифестом обновления.");
  }
  fs.writeFileSync(staged, bytes);
  const exePath = process.execPath;
  const installDir = path.dirname(exePath);
  // PowerShell -EncodedCommand передаёт кириллические пути в UTF-16LE, не через OEM-кодировку cmd.exe.
  const ps = "$installer = " + JSON.stringify(staged) + "; $installDir = " + JSON.stringify(installDir) + "; " +
    "Start-Sleep -Seconds 2; Start-Process -FilePath $installer -ArgumentList @('/S', ('/D=' + $installDir)) -Wait; " +
    "Start-Process -FilePath " + JSON.stringify(exePath);
  const encoded = Buffer.from(ps, "utf16le").toString("base64");
  const child = spawn("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-EncodedCommand", encoded],
    { detached: true, stdio: "ignore", windowsHide: true });
  child.unref();
  setTimeout(() => app.exit(0), 300);
  return { started: true };
});

h("conn:get", () => conn());
h("conn:set", o => { ss.setMany(o || {}); return conn(); });
h("profiles:list", () => ({ list: ss.listProfiles(), active: ss.getActiveProfileId() }));
h("profiles:switch", id => { ss.switchProfile(id); histWrite({}); return ss.getAll(); });
h("profiles:add", name => { ss.addProfile(name); return { list: ss.listProfiles(), active: ss.getActiveProfileId() }; });
h("profiles:rename", (id, name) => { ss.renameProfile(id, name); return ss.listProfiles(); });
h("profiles:remove", id => { ss.removeProfile(id); histWrite({}); return { list: ss.listProfiles(), active: ss.getActiveProfileId() }; });
h("ui:get", () => ui.store);
h("ui:set", o => {
  ui.set(o || {});
  const map = { scope: "notificationScope", lang: "language", interval: "pollInterval", quiet: "quietEnabled" };
  const mirror = {};
  ["dnd", "quiet", "quietFrom", "quietTo", "scope", "lang", "theme", "interval", "maxIssues"].forEach(k => {
    if (o && k in o) mirror[map[k] || k] = o[k];
  });
  ss.setMany(mirror);
  if (o && o.theme) nativeTheme.themeSource = o.theme === "system" ? "system" : o.theme;
  if (tray) tray.rebuild();
  return ui.store;
});
h("me", async () => (await client().get("/users/current.json")).data.user);
h("dash", () => dash(null));
h("dash:since", s => dash(String(s)));
h("issue", async id => (await client().get("/issues/" + id + ".json", { params: { include: "journals,watchers,allowed_statuses" } })).data.issue);
h("issue:create", async f => (await client().post("/issues.json", { issue: f })).data.issue);
h("issue:update", (id, f) => client().put("/issues/" + id + ".json", { issue: f || {} }).then(() => true));
h("comment", (id, t) => client().put("/issues/" + id + ".json", { issue: { notes: t } }).then(() => true));
h("projects:list", async () => RedmineMetadata.getProjects(client()));
h("project:trackers", async pid => RedmineMetadata.getProjectTrackers(client(), pid));
h("time:activities", async pid => RedmineMetadata.getTimeActivities(client(), pid));
h("time:log", async p => {
  const hours = Number(p && p.hours);
  const activityId = Number(p && p.activityId);
  const issueId = Number(p && p.issueId);
  if (!Number.isInteger(issueId) || issueId <= 0) throw new Error("RC:VALIDATION");
  if (!Number.isFinite(hours) || hours <= 0 || hours > 24) throw new Error("RC:VALIDATION");
  if (!Number.isInteger(activityId) || activityId <= 0) throw new Error("RC:VALIDATION");
  const spentOn = String(p.spentOn || new Date().toISOString().slice(0, 10));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(spentOn)) throw new Error("RC:VALIDATION");
  const entry = { issue_id: issueId, hours: Math.round(hours * 100) / 100,
    activity_id: activityId, spent_on: spentOn };
  if (p.comments) entry.comments = String(p.comments).slice(0, 255);
  const response = await client().post("/time_entries.json", { time_entry: entry });
  return response.data.time_entry || true;
});
h("members", async pid => RedmineMetadata.getProjectMembers(client(), pid));
h("notify:check", p => compare((p && p.issues) || [], p && p.meId).map(e => ({
  id: e.i.id, kind: e.kind, text: e.text, subject: e.i.subject, project: e.i.project ? e.i.project.name : "" })));
h("notify:show", o => { Notify.show(o.title, o.body, o.id); return true; });
h("open", url => {
  // Открываем только веб-ссылки: file:// и другие схемы из интерфейса запускать нельзя
  if (!/^https?:\/\//i.test(String(url))) throw new Error("RC:INVALID");
  shell.openExternal(String(url));
  return true;
});
h("tray:status", t => { if (tray) tray.setStatus(String(t || "")); return true; });
h("autostart", v => { if (process.platform !== "linux") app.setLoginItemSettings({ openAtLogin: !!v }); return true; });

require("./perm").register({ client: client, h: h });
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on("second-instance", () => { if (win) { win.show(); win.focus(); } });
  app.whenReady().then(() => {
    Logger.info("RC " + app.getVersion() + " started" + (LEGACY ? " (legacy)" : "") + (WIN7 ? " (win7)" : ""));
    nativeTheme.themeSource = ui.get("theme") === "system" ? "system" : ui.get("theme");
    win = new BrowserWindow({ width: 1240, height: 820, minWidth: 900, minHeight: 600,
      show: !ui.get("minimized"), backgroundColor: "#0D0F14", title: app.getName(),
      icon: path.join(__dirname, "../assets/icon.png"),
      webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true, nodeIntegration: false, sandbox: true } });
    win.loadFile(path.join(__dirname, "../renderer/index.html"));
    win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/i.test(url)) shell.openExternal(url); return { action: "deny" }; });
    win.webContents.on("will-navigate", (e, url) => { if (!url.startsWith("file://")) e.preventDefault(); });
    tray = new Tray(win); tray.create(); trayInstance.set(tray);
    win.on("close", e => { if (!win.isQuiting) { e.preventDefault(); win.hide(); } });
  }).catch(ex => Logger.error("startup", ex && ex.message));
}
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });