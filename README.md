[🇬🇧 English](README.md) | [🇷🇺 Русский](README.ru.md)

# Redmine Companion

Desktop companion for Redmine: lives in the tray, shows your issues, watches for changes and lets you work with an issue without opening the browser. Windows (10/11 and a separate build for Windows 7/8/8.1), Linux and macOS.

Built to work in closed networks without internet: the app talks only to your Redmine, and updates can come either from GitHub or from your own Redmine server.

*Desktop companion for Redmine: tray app with notifications, issue board, time tracking and in-app updates. Works in air-gapped networks too (updates can come from your own Redmine server). The interface is in Russian and English.*

## Features

**Overview and issues**
- "Overview" tab: issue counts, hot deadlines (overdue and the next 3 days), latest activity.
- "My issues": assigned to me, created by me, watched. Search across all issues, filters by project, tracker and status, quick views (all, hot, overdue, due this week), sorting by update time, priority, due date, number.
- "Board": kanban by status, change a status by dragging a card.
- Issue panel: change status, priority, assignee and due date, "take it", comments with quick templates, undo the last change.
- Creating an issue: the project and trackers come from the settings of the selected project; assignees are project members and users from project groups.

**Work and time**
- Time tracking: a timer in the issue card and manual input (`1` = an hour, `0:30` = half an hour), activities come from the project, detailed Redmine errors are shown as is.
- Role permissions: anything your role forbids is blocked in the UI (assignee, due date, priority, status, etc.). The final word always belongs to the Redmine server.

**Notifications**
- New issues, comments, status, assignee, priority and due date changes. Clicking a notification opens the issue.
- General rules plus per-project rules, "Do not disturb" mode, quiet hours, a choice of which issues to notify about.
- A log of all events with CSV export.

**Connection**
- Multiple profiles (Redmine servers), each with its own settings and history.
- Delta sync: after the first load only changes are requested.
- Self-signed certificates (by explicit setting) and proxies, clear error messages.
- The API key is stored encrypted by the OS (Electron `safeStorage`).

**Theming**: dark, light or system theme, Russian and English interface languages, autostart and starting minimized to the tray.

## Installation

Download a file from the [Releases](https://github.com/ambro142/redmine-companion/releases/latest) page:

| System | File |
|---|---|
| Windows 10 / 11 | `redmine-companion-<version>-win.exe` (installer) or `redmine-companion-<version>-win.zip` (portable) |
| Windows 7 / 8 / 8.1 | `redmine-companion-legacy-<version>-win.exe` (on Electron 22) |
| Linux | `.AppImage` or `.deb` |
| macOS | `.dmg` |

First launch: **Settings → Profile**, enter your Redmine address and API key (**My account → API access key**; the REST API must be enabled in Redmine administration).

## One-click updates

**Settings → Sync → Updates → Check for updates.**

The app picks its channel on its own (regular build or legacy for Windows 7), compares versions, shows the release notes and, on the "Install update" button, downloads the installer, verifies the sha512 checksum and silently reinstalls itself into the same folder. A confirmation is shown before installation. Automatic installation and a daily check are separate toggles.

The update source is selected in the same section:

- **GitHub (default)**: takes the latest published release of this repository. Requires access to `github.com`. In-app installation works in the installed Windows version; on Linux and macOS the "Release page" button opens the download in the browser.
- **Redmine server (no internet)**: the files live on your server with the Redmine Messenger plugin, `<Redmine address>/messenger/updates/companion/<channel>/`, where the channel is `stable` or `legacy`. Each folder contains the `.exe` installer and `latest.yml` from electron-builder.

## Building from source

Requires Node.js 18 or newer.

```bash
npm install
npm start             # run
npm test              # tests
```

```bash
npm run dist:win          # Windows 10/11 (Electron 45): installer and zip
npm run dist:win:legacy   # Windows 7/8/8.1 (Electron 22.3.27): installer and zip
npm run dist:win:all      # both Windows builds in sequence
npm run portable          # Windows portable
npm run dist:linux        # AppImage and deb
npm run dist:mac          # dmg and zip
```

The result appears in the `release/` folder. File names: `redmine-companion-<version>-win.exe` and `redmine-companion-legacy-<version>-win.exe`.

If you changed or added icons (`src/assets/icons/*.svg`), run `npm run icons`: the icons are embedded into `src/renderer/icons.css`.

## Release process

1. Bump `version` in `package.json` and `package-lock.json`.
2. Via GitHub Actions: `git tag v3.2.0 && git push --tags`. The `.github/workflows/release.yml` workflow builds all platforms and both Windows builds (regular and legacy) and creates a **draft** release. Check the files and click **Publish release**. Until the release is published, the apps cannot see it.
3. Or manually: build `npm run dist:win:all`, create a release with the tag `v<version>` and attach from `release/`:
   - `redmine-companion-<version>-win.exe` and `latest.yml`;
   - `redmine-companion-legacy-<version>-win.exe` and `legacy.yml`;
   - optionally the `.zip` files.

   The `latest.yml` and `legacy.yml` files contain the version and the checksum: without them the update button shows only a link to the release page. If electron-builder named the legacy manifest differently, rename it to `legacy.yml`.
4. For updates via your own Redmine server, put the installer and `latest.yml` into the `stable` and `legacy` channel folders.

## Project structure

```
src/main        main process: window, tray, IPC, permission checks, updates
src/api         Redmine REST API client
src/storage     settings (profiles, key encryption) and change history
src/renderer    UI
src/locales     translations
scripts         helper scripts (icon building)
tests           unit tests (npm test)
```

## Support the project (buy me a coffee)

The app is free and ad-free. If it saves you time, you can treat the author to a coffee. Send only in the specified network, otherwise the payment will be lost.

| Coin and network | Address |
|---|---|
| TON, as well as USDT on the **TON** network | `UQCmAWTtmdtAfLcHr30ERyEvRn7cH9jau9tv1w__d7rQzajd` |
| USDT on the **TRON (TRC20)** network | `TFpwqM1g5cQ9a4CsduqnguTNxwTbAVabds` |

The addresses can also be copied in the app itself: **Settings → Sync → Support the project**.

## License

MIT
