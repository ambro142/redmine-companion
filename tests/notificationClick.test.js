const test = require("node:test");
const assert = require("node:assert");
const { mockModules, freshRequire, FakeStore } = require("./helpers");

test("клик по уведомлению показывает окно и открывает задачу", () => {
  let last = null;
  class FakeNotification {
    static isSupported() { return true; }
    constructor() { this.on = (name, cb) => { (this.handlers = this.handlers || {})[name] = cb; }; last = this; }
    show() {}
  }
  const restore = mockModules({ electron: { Notification: FakeNotification }, "electron-store": FakeStore });
  let service, trayInstance;
  try {
    trayInstance = freshRequire("main/tray/trayInstance.js");
    freshRequire("storage/SettingsService.js");
    service = freshRequire("services/NotificationService.js");
  } finally { restore(); }

  const log = [];
  trayInstance.set({ window: { isMinimized: () => true, restore: () => log.push("restore"), show: () => log.push("show"),
    focus: () => log.push("focus"), webContents: { send: (ch, id) => log.push(ch + " " + id) } } });

  assert.strictEqual(service.show("t", "b", 42), true);
  last.handlers.click();
  assert.deepStrictEqual(log, ["restore", "show", "focus", "notification:open 42"]);
});
