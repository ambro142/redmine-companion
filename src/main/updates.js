// Проверка обновлений из GitHub Releases.
//
// Схема та же, что у electron-builder: к каждому релизу прикладываются установщик
// и файл-манифест с версией и контрольной суммой sha512:
//   latest.yml  - обычная сборка (Windows 10/11)
//   legacy.yml  - сборка для Windows 7/8/8.1 (канал legacy)
// Приложение читает манифест, сравнивает версию, скачивает установщик и сверяет sha512.

const path = require("path");

const REPO = "ambro142/redmine-companion";
const RELEASES_URL = "https://github.com/" + REPO + "/releases/latest";

const manifestName = channel => (channel === "legacy" ? "legacy.yml" : "latest.yml");

function compareVersions(a, b) {
  const pa = String(a || "0").split(/[.+-]/).slice(0, 3).map(x => parseInt(x, 10) || 0);
  const pb = String(b || "0").split(/[.+-]/).slice(0, 3).map(x => parseInt(x, 10) || 0);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] || 0) > (pb[i] || 0)) return 1;
    if ((pa[i] || 0) < (pb[i] || 0)) return -1;
  }
  return 0;
}

// Разбор latest.yml / legacy.yml (простой YAML, который пишет electron-builder)
function parseUpdateYml(text) {
  const lines = String(text || "").split(/\r?\n/);
  const pick = key => {
    const line = lines.find(x => new RegExp("^" + key + "\\s*:").test(x));
    return line ? line.slice(line.indexOf(":") + 1).trim().replace(/^['"]|['"]$/g, "") : "";
  };
  let fileUrl = "";
  const filesIndex = lines.findIndex(x => /^files\s*:\s*$/.test(x));
  if (filesIndex >= 0) {
    for (let i = filesIndex + 1; i < lines.length; i++) {
      if (/^[^\s#][^:]*:/.test(lines[i])) break;
      const m = lines[i].match(/^\s+-?\s*url\s*:\s*(.+?)\s*$/);
      if (m) { fileUrl = m[1].replace(/^['"]|['"]$/g, ""); break; }
    }
  }
  return { version: pick("version"), file: pick("path") || fileUrl, sha512: pick("sha512") };
}

// Скачивать разрешаем только с GitHub: адреса приходят из ответа API, но проверяем их сами.
function trustedUrl(url) {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && /(^|\.)(github\.com|githubusercontent\.com)$/i.test(u.hostname);
  } catch (e) {
    return false;
  }
}

async function githubInfo(http, o) {
  const current = o.current, channel = o.channel || "stable", repo = o.repo || REPO;
  const name = manifestName(channel);

  let rel;
  try {
    const r = await http.get("https://api.github.com/repos/" + repo + "/releases/latest", {
      timeout: 20000,
      headers: { Accept: "application/vnd.github+json", "User-Agent": "RedmineCompanion/" + current }
    });
    rel = r.data || {};
  } catch (e) {
    const s = e.response && e.response.status;
    if (s === 404)
      return { configured: true, source: "github", current, channel, version: "", notes: "", installer: "", installerExists: false,
        downloadUrl: "", sha512: "", releaseUrl: RELEASES_URL, available: false, message: "В репозитории ещё нет опубликованных релизов." };
    if (s === 403 || s === 429)
      throw new Error("GitHub временно ограничил число запросов. Повторите проверку позже.");
    throw e;
  }

  const assets = Array.isArray(rel.assets) ? rel.assets : [];
  const byName = n => assets.find(a => a && a.name === n);
  const tagVersion = String(rel.tag_name || "").replace(/^v/i, "");
  const info = {
    configured: true, source: "github", current, channel,
    notes: String(rel.body || "").slice(0, 4000),
    releaseUrl: trustedUrl(rel.html_url) ? rel.html_url : RELEASES_URL,
    installer: "", installerExists: false, downloadUrl: "", sha512: ""
  };

  const manifest = byName(name);
  if (!manifest || !trustedUrl(manifest.browser_download_url)) {
    const available = !!tagVersion && compareVersions(tagVersion, current) > 0;
    return Object.assign(info, {
      version: tagVersion, available,
      message: available
        ? "Доступно обновление, но в релизе нет файла " + name + " для автоматической установки."
        : "Установлена актуальная версия."
    });
  }

  const yml = (await http.get(manifest.browser_download_url, { timeout: 20000, responseType: "text" })).data;
  const m = parseUpdateYml(yml);
  if (!m.version || !m.file) throw new Error("Некорректный файл " + name + " в релизе.");
  const fileName = path.basename(m.file);
  if (fileName !== m.file || !/\.exe$/i.test(fileName)) throw new Error("Некорректное имя установщика в " + name + ".");

  const installer = byName(fileName);
  const available = compareVersions(m.version, current) > 0;
  return Object.assign(info, {
    version: m.version, installer: fileName, sha512: m.sha512, available,
    installerExists: !!installer && trustedUrl(installer.browser_download_url),
    downloadUrl: installer ? installer.browser_download_url : "",
    message: available ? "Доступно обновление." : "Установлена актуальная версия."
  });
}

// Запуск установщика напрямую, без PowerShell и скрытого режима.
// Приложение завершается только после события spawn: это подтверждает,
// что Windows действительно создала процесс установщика.
function launchVisibleInstaller(spawnProcess, installerPath, installDir, exitApp) {
  return new Promise((resolve, reject) => {
    let child;
    try {
      child = spawnProcess(installerPath, [`/D=${installDir}`], {
        detached: true,
        stdio: "ignore",
        windowsHide: false
      });
    } catch (error) {
      reject(new Error("Не удалось запустить установщик: " + (error.message || error)));
      return;
    }
    child.once("error", error => {
      reject(new Error("Не удалось запустить установщик: " + (error.message || error)));
    });
    child.once("spawn", () => {
      child.unref();
      exitApp(0);
      resolve({ started: true });
    });
  });
}

module.exports = { REPO, RELEASES_URL, manifestName, compareVersions, parseUpdateYml, trustedUrl, githubInfo, launchVisibleInstaller };
