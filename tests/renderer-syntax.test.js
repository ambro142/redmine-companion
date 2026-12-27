// Защита от обрезанных файлов: если скрипт интерфейса не разбирается, окна не работают совсем.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const SRC = path.join(__dirname, "..", "src");

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
}

test("все JS-файлы проекта разбираются без ошибок", () => {
  for (const file of walk(SRC).filter(f => f.endsWith(".js"))) {
    assert.doesNotThrow(() => new vm.Script(fs.readFileSync(file, "utf8"), { filename: file }), file);
  }
});

test("index.html подключает только существующие скрипты и стили", () => {
  const html = fs.readFileSync(path.join(SRC, "renderer", "index.html"), "utf8");
  const refs = [...html.matchAll(/(?:src|href)="([^"#:]+\.(?:js|css))"/g)].map(m => m[1]);
  assert.ok(refs.length >= 3);
  for (const ref of refs)
    assert.ok(fs.existsSync(path.join(SRC, "renderer", ref)), "нет файла: " + ref);
});

test("rc-ui.js заканчивается запуском приложения (файл не обрезан)", () => {
  const ui = fs.readFileSync(path.join(SRC, "renderer", "rc-ui.js"), "utf8").trimEnd();
  assert.ok(/A\.boot\(\)[\s\S]*\}\)\(\);$/.test(ui));
});

test("все A.* которые вызывает интерфейс, где-то определены", () => {
  const read = f => fs.readFileSync(path.join(SRC, "renderer", f), "utf8");
  const code = read("rc-core.js") + read("rc-ui.js");
  const defined = new Set([...code.matchAll(/\bA\.(\w+)\s*=/g)].map(m => m[1]));
  const used = new Set([...code.matchAll(/\bA\.(\w+)\s*\(/g)].map(m => m[1]));
  const missing = [...used].filter(n => !defined.has(n) && n !== "push");
  assert.deepStrictEqual(missing, []);
});

test("все id, к которым обращается интерфейс, есть в index.html", () => {
  const html = fs.readFileSync(path.join(SRC, "renderer", "index.html"), "utf8");
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
  const js = ["rc-core.js", "rc-ui.js"].map(f => fs.readFileSync(path.join(SRC, "renderer", f), "utf8")).join("\n");
  const wanted = new Set([
    ...[...js.matchAll(/\$\('([A-Za-z][\w-]*)'\)/g)].map(m => m[1]),
    ...[...js.matchAll(/\bon\('([A-Za-z][\w-]*)'/g)].map(m => m[1]),
    ...[...js.matchAll(/getElementById\('([A-Za-z][\w-]*)'\)/g)].map(m => m[1])
  ]);
  // элементы, которые создаются скриптом на лету
  for (const dynamic of ["permList", "permAll", "permTitle", "permSub", "permPvLabel", "permPv", "permDiag", "permSimBar",
    "permSimOff", "permHint", "langs", "popFull", "popSync", "dStatus", "dAsg", "dPri", "dDue", "dTake", "dDone", "dReject", "dX", "dOpen",
    "cIn", "cSend", "cList", "dTimer", "dTimeActivity", "dTimeHours", "dTimeComment", "dTimeSave", "dTimeCancel", "i-lock", "permCss"]) wanted.delete(dynamic);
  const missing = [...wanted].filter(id => !ids.has(id));
  assert.deepStrictEqual(missing, []);
});
