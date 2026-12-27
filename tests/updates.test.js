const test = require("node:test");
const assert = require("node:assert");
const { compareVersions, parseUpdateYml, trustedUrl, githubInfo, manifestName } = require("../src/main/updates");

const YML = (version, file, sha = "c2hhNTEy") => [
  "version: " + version,
  "files:",
  "  - url: " + file,
  "    sha512: " + sha,
  "    size: 123456",
  "path: " + file,
  "sha512: " + sha,
  "releaseDate: '2026-12-26T10:00:00.000Z'"
].join("\n");

const GH = "https://github.com/ambro142/redmine-companion/releases/download/v3.2.0/";
const asset = name => ({ name, browser_download_url: GH + name });

// Поддельный GitHub: API релиза и файлы-манифесты
function fakeGithub({ release, files = {}, apiError = null }) {
  const calls = [];
  return {
    calls,
    async get(url, opts = {}) {
      calls.push({ url, opts });
      if (url.startsWith("https://api.github.com/")) {
        if (apiError) throw Object.assign(new Error("http " + apiError), { response: { status: apiError } });
        return { data: release };
      }
      if (url in files) return { data: files[url] };
      throw new Error("unexpected " + url);
    }
  };
}

const release = (extra = {}) => Object.assign({
  tag_name: "v3.2.0",
  html_url: "https://github.com/ambro142/redmine-companion/releases/tag/v3.2.0",
  body: "Что нового",
  assets: [
    asset("latest.yml"), asset("redmine-companion-3.2.0-win.exe"),
    asset("legacy.yml"), asset("redmine-companion-legacy-3.2.0-win.exe"),
    asset("redmine-companion-3.2.0-win.zip")
  ]
}, extra);

const files = () => ({
  [GH + "latest.yml"]: YML("3.2.0", "redmine-companion-3.2.0-win.exe", "STABLEHASH"),
  [GH + "legacy.yml"]: YML("3.2.0", "redmine-companion-legacy-3.2.0-win.exe", "LEGACYHASH")
});

test("сравнение версий", () => {
  assert.strictEqual(compareVersions("3.2.0", "3.1.3"), 1);
  assert.strictEqual(compareVersions("3.1.3", "3.1.3"), 0);
  assert.strictEqual(compareVersions("3.1.3", "3.2.0"), -1);
  assert.strictEqual(compareVersions("3.10.0", "3.9.9"), 1);        // не как строки
  assert.strictEqual(compareVersions("4.0.0", "3.99.99"), 1);
  assert.strictEqual(compareVersions("3.2.0-beta.1", "3.2.0"), 0);  // хвост предрелиза не учитывается
  assert.strictEqual(compareVersions(undefined, "0.0.1"), -1);
});

test("разбор latest.yml от electron-builder", () => {
  const r = parseUpdateYml(YML("3.2.0", "redmine-companion-3.2.0-win.exe", "abc=="));
  assert.deepStrictEqual(r, { version: "3.2.0", file: "redmine-companion-3.2.0-win.exe", sha512: "abc==" });
  assert.deepStrictEqual(parseUpdateYml(""), { version: "", file: "", sha512: "" });
});

test("trustedUrl: только https и только GitHub", () => {
  assert.ok(trustedUrl("https://github.com/a/b/releases/download/v1/x.exe"));
  assert.ok(trustedUrl("https://objects.githubusercontent.com/x"));
  assert.ok(trustedUrl("https://release-assets.githubusercontent.com/x"));
  assert.ok(!trustedUrl("http://github.com/x"));
  assert.ok(!trustedUrl("https://github.com.evil.example/x"));
  assert.ok(!trustedUrl("https://evilgithub.com/x"));
  assert.ok(!trustedUrl("file:///C:/x.exe"));
  assert.ok(!trustedUrl("not a url"));
});

test("имя манифеста зависит от канала", () => {
  assert.strictEqual(manifestName("stable"), "latest.yml");
  assert.strictEqual(manifestName("legacy"), "legacy.yml");
});

test("обычная сборка: доступно обновление, берётся latest.yml", async () => {
  const http = fakeGithub({ release: release(), files: files() });
  const info = await githubInfo(http, { current: "3.1.3", channel: "stable" });
  assert.strictEqual(info.available, true);
  assert.strictEqual(info.version, "3.2.0");
  assert.strictEqual(info.installer, "redmine-companion-3.2.0-win.exe");
  assert.strictEqual(info.installerExists, true);
  assert.strictEqual(info.downloadUrl, GH + "redmine-companion-3.2.0-win.exe");
  assert.strictEqual(info.sha512, "STABLEHASH");
  assert.strictEqual(info.source, "github");
  assert.strictEqual(info.notes, "Что нового");
  assert.match(info.releaseUrl, /releases\/tag\/v3\.2\.0$/);
  assert.ok(http.calls[0].opts.headers["User-Agent"].startsWith("RedmineCompanion/3.1.3"));
});

test("legacy-сборка (Windows 7) получает свой установщик из legacy.yml", async () => {
  const info = await githubInfo(fakeGithub({ release: release(), files: files() }), { current: "3.1.3", channel: "legacy" });
  assert.strictEqual(info.installer, "redmine-companion-legacy-3.2.0-win.exe");
  assert.strictEqual(info.sha512, "LEGACYHASH");
  assert.strictEqual(info.channel, "legacy");
});

test("версия актуальна - обновления нет", async () => {
  const info = await githubInfo(fakeGithub({ release: release(), files: files() }), { current: "3.2.0", channel: "stable" });
  assert.strictEqual(info.available, false);
  const newer = await githubInfo(fakeGithub({ release: release(), files: files() }), { current: "3.3.0", channel: "stable" });
  assert.strictEqual(newer.available, false);
});

test("в релизе нет файла манифеста: версия по тегу, автоустановки нет", async () => {
  const rel = release({ assets: [asset("redmine-companion-3.2.0-win.zip")] });
  const info = await githubInfo(fakeGithub({ release: rel }), { current: "3.1.3", channel: "stable" });
  assert.strictEqual(info.available, true);
  assert.strictEqual(info.version, "3.2.0");
  assert.strictEqual(info.installerExists, false);
  assert.match(info.message, /latest\.yml/);
});

test("в релизе есть манифест, но нет самого установщика", async () => {
  const rel = release({ assets: [asset("latest.yml")] });
  const info = await githubInfo(fakeGithub({ release: rel, files: files() }), { current: "3.1.3", channel: "stable" });
  assert.strictEqual(info.available, true);
  assert.strictEqual(info.installerExists, false);
  assert.strictEqual(info.downloadUrl, "");
});

test("адрес файла не с GitHub не принимается", async () => {
  const bad = { name: "latest.yml", browser_download_url: "https://evil.example/latest.yml" };
  const rel = release({ assets: [bad, asset("redmine-companion-3.2.0-win.exe")] });
  const http = fakeGithub({ release: rel });
  const info = await githubInfo(http, { current: "3.1.3", channel: "stable" });
  assert.strictEqual(info.installerExists, false);                       // манифест проигнорирован
  assert.ok(http.calls.every(c => !c.url.includes("evil.example")));     // и на плохой адрес никто не ходил
});

test("подмена имени установщика в манифесте (путь, не .exe) отвергается", async () => {
  for (const file of ["../evil.exe", "dir/evil.exe", "setup.msi", "setup.exe.bat"]) {
    const http = fakeGithub({ release: release(), files: { [GH + "latest.yml"]: YML("3.2.0", file) } });
    await assert.rejects(() => githubInfo(http, { current: "3.1.3", channel: "stable" }), /Некорректное имя установщика/, file);
  }
});

test("пустой или битый манифест", async () => {
  const http = fakeGithub({ release: release(), files: { [GH + "latest.yml"]: "мусор" } });
  await assert.rejects(() => githubInfo(http, { current: "3.1.3", channel: "stable" }), /Некорректный файл latest\.yml/);
});

test("релизов ещё нет (404) - это не ошибка", async () => {
  const info = await githubInfo(fakeGithub({ apiError: 404 }), { current: "3.1.3", channel: "stable" });
  assert.strictEqual(info.available, false);
  assert.match(info.message, /нет опубликованных релизов/);
});

test("лимит запросов GitHub даёт понятное сообщение", async () => {
  for (const code of [403, 429])
    await assert.rejects(() => githubInfo(fakeGithub({ apiError: code }), { current: "3.1.3", channel: "stable" }), /ограничил число запросов/);
});

test("нет сети: исходная ошибка пробрасывается", async () => {
  const http = { get: async () => { throw Object.assign(new Error("getaddrinfo ENOTFOUND api.github.com"), { code: "ENOTFOUND" }); } };
  await assert.rejects(() => githubInfo(http, { current: "3.1.3", channel: "stable" }), /ENOTFOUND/);
});

test("описание релиза обрезается", async () => {
  const info = await githubInfo(fakeGithub({ release: release({ body: "я".repeat(9000) }), files: files() }), { current: "3.1.3", channel: "stable" });
  assert.strictEqual(info.notes.length, 4000);
});
