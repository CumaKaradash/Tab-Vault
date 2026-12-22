# Silent Tab Vault — Tab Vault

A Chrome tab manager dressed as a gothic, dark, chaotic work of art.
It puts idle tabs to sleep, tracks RAM savings, groups tabs automatically, and searches everything instantly with `Ctrl+K`.

<img src="docs/screenshot.png" alt="Tab Vault dashboard with open tabs grouped by site" width="560">

## Features

- **Smart tab freezing:** Puts idle tabs to sleep with `chrome.tabs.discard`; frees RAM while keeping the tab in the tab strip. Never touches active, pinned, audible, protected, or whitelisted tabs. Tabs inside collapsed groups are put to sleep faster.
- **RAM savings tracking (estimated):** Estimates the MB saved for every frozen or vaulted tab based on its weight; shows total, per-session, and a chart of the last 24 events. Values are estimates because Chrome does not expose real per-tab RAM to extensions on standard desktop builds.
- **Automatic grouping:** Sorts tabs into domain-based categories (✞ CODE, ✦ SOCIAL, ☾ MEDIA, ❦ WORK, † MARKET, ✧ READING, ◈ FINANCE) and creates named, colored groups via `chrome.tabGroups`. Leaves your own custom groups untouched.
- **Vault:** Archives a tab's title, URL, favicon, and domain before closing it; restore it whenever you want.
- **Ctrl+K quick search:** Searches open tabs, vault entries, and commands; navigate with `↑ ↓` and `Enter`. Opens the command palette with `Ctrl+K` in both the popup and the Dark Altar page. Because Chrome reserves `Ctrl+K` for the address bar, no default global shortcut is declared in the manifest; you can assign any shortcut to the `Tab Vault` → `quick-search` command at `chrome://extensions/shortcuts` (on the Altar page itself, `Ctrl+K` always works).
- **Dark Altar (vault.html):** Full-page dashboard with poster typography, a collage of stats, RAM chronicle chart, filters, settings, and the command palette.
- **Language selector (TR / EN / IT / DE):** Switch instantly from the language picker in the popup and Altar header; the entire UI, notifications, date/number formats, command palette, and automatic group names follow the selected language. The preference is stored in `storage.local`, and existing category groups are renamed when the language changes.

## Installation

1. Open `chrome://extensions` and enable **Developer mode** in the top right.
2. Click **Load unpacked** and select the `tab-vault` folder.
3. Click the **Tab Vault** icon in the toolbar or open the `vault.html` Altar.

## Permissions

- `tabs`: tab list, title/URL/favicon, closing and discarding tabs.
- `tabGroups`: automatic category groups.
- `storage`: settings, vault, and statistics (local).
- `alarms`: minute-by-minute smart freeze sweep.

## Files

| File | Purpose |
|---|---|
| `manifest.json` | MV3 definition, permissions, `Ctrl+K` command |
| `background.js` | Freezing, grouping, vault, stats, alarms, messaging |
| `popup.html/css/js` | 388×600 quick panel |
| `vault.html/css/js` | Full-page Dark Altar + command palette |
| `theme.css` | Shared gothic theme, fonts, buttons, grain |
| `i18n.js` | TR / EN / IT / DE dictionaries, category matchers, locale helpers |
| `fonts/` | UnifrakturMaguntia, Cormorant Garamond, JetBrains Mono (OFL) |
| `icons/` | Gothic vault-arch icons |

## Design

Pinterest-moodboard energy: black film-grain ground, oxblood and amber accents, blackletter headings, tilted collage cards, wax seals, marquee strips, hairline frames, and occult runes. All visuals are generated with CSS/SVG; no external requests.

## License

[MIT](LICENSE)
