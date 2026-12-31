const { contextBridge, ipcRenderer } = require("electron");
const call = (c, a, b) => ipcRenderer.invoke(c, a, b).then(r => {
  if (r && r.ok) return r.data;
  throw new Error("RC:" + ((r && r.error) || "UNKNOWN"));
});
contextBridge.exposeInMainWorld("api", {
  appInfo: () => call("app:info"),
  checkServerUpdate: () => call("updates:check"),
  installServerUpdate: () => call("updates:install"),
  openUpdateRelease: () => call("updates:openRelease"),
  connGet: () => call("conn:get"),
  connSet: o => call("conn:set", o),
  profiles: () => call("profiles:list"),
  profileSwitch: id => call("profiles:switch", id),
  profileAdd: n => call("profiles:add", n),
  profileRename: (id, n) => call("profiles:rename", id, n),
  profileRemove: id => call("profiles:remove", id),
  uiGet: () => call("ui:get"),
  uiSet: o => call("ui:set", o),
  onNotificationOpen: cb => { ipcRenderer.on("notification:open", (_e, id) => cb(id)); },
  me: () => call("me"),
  dash: () => call("dash"),
  dashSince: s => call("dash:since", s),
  issue: id => call("issue", id),
  createIssue: f => call("issue:create", f),
  updateIssue: (id, f) => call("issue:update", id, f),
  comment: (id, t) => call("comment", id, t),
  projects: () => call("projects:list"),
  projectTrackers: pid => call("project:trackers", pid),
  timeActivities: pid => call("time:activities", pid),
  logTime: p => call("time:log", p),
  members: pid => call("members", pid),
  permCheck: (projectId, issueId) => call("perm:check", { projectId, issueId }),
  notifyCheck: (issues, meId, seed, sets) => call("notify:check", { issues, meId, seed: !!seed, sets }),
  notifyShow: o => call("notify:show", o),
  open: url => call("open", url),
  trayStatus: t => call("tray:status", t),
  autostart: v => call("autostart", v)
});