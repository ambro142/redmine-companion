# Redmine Companion

**English** | [Русский](README.ru.md)

A desktop companion for Redmine: it lives in the tray, shows your issues, watches for changes and lets you work on an issue without opening the browser. Windows 10/11 (plus a separate build for Windows 7/8/8.1), Linux and macOS. The interface is available in Russian and English.

It is designed to work in closed networks too: the app talks only to your own Redmine, and updates can come either from GitHub or from your own Redmine server.

## Features

**Overview and issues**
- Overview tab: counters, deadlines that are burning (overdue and due in 3 days), recent activity.
- My issues: assigned to me, created by me, watched by me. Search across all issues, filters by project, tracker and status, quick views (all, burning, overdue, due this week), sorting by update date, priority, due date, number.
- Board: kanban by status, change the status by dragging a card.
- Issue panel: change status, priority, assignee and due date, "assign to me", comments with quick templates, undo of the last change.
- New issue: project, trackers taken from the chosen project, assignees from the project members and groups.

**Work and time**
- Time tracking: a timer on the card or manual input (`1` is an hour, `0:30` is half an hour). The activity is optional: if it is not chosen, Redmine uses its default one.
- Permissions by role: what your role is not allowed to do is locked in the interface. The last word always belongs to the Redmine server.

**Notifications**
- New issues, **comments**, status, assignee, priority and due date changes. Notification areas: assigned to me, created by me, watched by me, all.
- Global rules and per-project rules, Do Not Disturb, quiet hours. The change history is cleaned up automatically (entries not seen for 90 days are removed).
- Event journal with CSV export.

**Connection**
- Several profiles (Redmine servers), each with its own settings and history.
- Delta sync: after the first load only changes are requested. Issue limit: 50, 100, 200, 500 or 1000.
- Self-signed certificates (only if enabled explicitly), proxy, readable error messages.
- The API key is stored encrypted by the OS (Electron `safeStorage`).

**Look**: dark, light or system theme, Russian and English, autostart, start minimized to the tray.

## Installation

Download a file from the [Releases](https://github.com/ambro142/redmine-companion/releases/latest) page:

| System | File |
|---|---|
| Windows 10 / 11 | `redmine-companion-<version>-win.exe` (installer) or `redmine-companion-<version>-win.zip` (no installation) |
| Windows 7 / 8 / 8.1 | `redmine-companion-legacy-<version>-win.exe` (built on Electron 22) |
| Linux | `.AppImage` or `.deb` |
| macOS | `.dmg` |

First start: **Settings → Profile**, enter the Redmine address and your API key (**My account → API access key**; the REST API must be enabled in the Redmine administration).

## Updating from the app

**Settings → Synchronization → Updates → Check for updates.**

The app picks its channel by itself (regular build or `legacy` for Windows 7), compares versions, shows the release notes and, on "Install update", downloads the installer, verifies its sha512 checksum and silently reinstalls itself into the same folder. Automatic installation and the daily check are separate switches.

The update source is selected in the same section:

- **GitHub (default)**: the latest published release of this repository. Needs access to `github.com`. Installing from the app works in the installed Windows version; on Linux and macOS the "Release page" button opens the download in the browser.
- **Redmine server (no internet)**: files are served by your own Redmine from `<Redmine address>/updates/companion/<channel>/`, where the channel is `stable` or `legacy`.

### Update server on your own Redmine

Put the files into the **`public`** folder of the Redmine installation, not into the Files module: attachments need a login and have changing links, while `public` is served as plain static files.

```
<Redmine folder>/public/updates/companion/stable/
    redmine-companion-3.2.1-win.exe
    latest.yml
<Redmine folder>/public/updates/companion/legacy/
    redmine-companion-legacy-3.2.1-win.exe
    latest.yml           (the legacy build writes legacy.yml: copy it under the name latest.yml)
```

They become available at `https://<Redmine address>/updates/companion/stable/latest.yml`. Open that link in a browser to check. Notes:

- Behind nginx, Apache or Passenger the `public` folder is served automatically. With the built-in Puma server (for example the official Redmine Docker image) enable it with the environment variable `RAILS_SERVE_STATIC_FILES=true` or put nginx in front.
- In Docker, mount the folder so it survives container updates: `-v /opt/redmine-docker/updates:/usr/src/redmine/public/updates:ro`.
- Files in `public` are available without logging in to anyone who can reach the server.
- Older servers that keep the files in `/messenger/updates/companion/<channel>/` keep working: this path is checked if the new one answers 404.

## Building from source

Node.js 24 is required (the version used in CI).

```bash
npm install
npm start             # run
npm test              # tests
```

```bash
npm run dist:win          # Windows 10/11 (Electron 45): installer and zip
npm run dist:win:legacy   # Windows 7/8/8.1 (Electron 22.3.27): installer and zip
npm run dist:win:all      # both Windows builds
npm run portable          # Windows portable
npm run dist:linux        # AppImage and deb
npm run dist:mac          # dmg and zip
```

Output goes to `release/`. File names: `redmine-companion-<version>-win.exe` and `redmine-companion-legacy-<version>-win.exe`.

### Building without internet

electron-builder downloads Electron and the installer tools from GitHub. In a closed network there are two ways:

1. A ready Electron folder. Unpack `electron-v<version>-win32-x64.zip` from the Electron releases and point to it in the build config (`electron-builder.legacy.yml` for the legacy build):
   ```yaml
   electronVersion: 22.3.27
   electronDist: D:/path/to/unpacked/electron
   ```
   Electron is then neither downloaded nor verified. For the regular build use the same Electron version as in `package.json`.
2. The electron-builder cache. Build the project once on a machine with internet and copy `%LOCALAPPDATA%\electron-builder\Cache` to the offline machine (Windows). It holds the NSIS tools.

## Releasing a version

1. Raise `version` in `package.json` and `package-lock.json`.
2. With GitHub Actions: `git tag v3.2.1 && git push --tags`. The workflow `.github/workflows/release.yml` first creates a **draft** release, then builds Windows (regular and legacy), Linux and macOS in parallel and uploads the files to that draft. A failure on one system does not cancel the others: re-run the failed job with **Re-run failed jobs**. Check the files, edit the description (it is shown in the app) and press **Publish release**. Until the release is published the apps do not see it.
   If the run had to be repeated from scratch, delete the draft release and the tag (`git push --delete origin v3.2.1`, `git tag -d v3.2.1`) and create the tag again on the commit with the fix: the workflow is taken from the commit the tag points to.
3. Or manually: run `npm run dist:win:all`, create a release with the tag `v<version>` and attach from `release/`:
   - `redmine-companion-<version>-win.exe` and `latest.yml`;
   - `redmine-companion-legacy-<version>-win.exe` and `legacy.yml`;
   - optionally the `.zip` files.

   `latest.yml` and `legacy.yml` contain the version and the checksum: without them the update button only shows a link to the release page. If electron-builder named the legacy manifest differently, rename it to `legacy.yml`.
4. For updates through your own Redmine put the installer and `latest.yml` into the `stable` and `legacy` folders as described above.

## Project structure

```
src/main        main process: window, tray, IPC, permissions, notifications, updates
src/storage     settings (profiles, key encryption)
src/renderer    interface
src/locales     translations
tests           unit and integration tests (npm test)
```

## Support the project (buy me a coffee)

The app is free and has no ads. If it saves you time you can buy the author a coffee. Send only on the network shown, otherwise the payment is lost.

| Coin and network | Address |
|---|---|
| TON, and also USDT on the **TON** network | `UQCmAWTtmdtAfLcHr30ERyEvRn7cH9jau9tv1w__d7rQzajd` |
| USDT on the **TRON (TRC20)** network | `TFpwqM1g5cQ9a4CsduqnguTNxwTbAVabds` |

The addresses can also be copied in the app: **Settings → Synchronization → Support the project**.

## License

MIT
