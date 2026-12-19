const $ = (id) => document.getElementById(id);

let lang = "tr";
const t = (key, vars) => tvFormat(tvT(lang)[key] || key, vars);
const loc = () => tvLocale(lang);
const fmt = (n) => Number(n || 0).toLocaleString(loc());

let settings = { autoFreeze: true, freezeMinutes: 15, autoGroup: false, whitelist: [], protectPinned: true, protectAudible: true, language: "tr" };
let stats = { savedMB: 0, sessionSavedMB: 0, frozenTotal: 0, archivedTotal: 0, restoredTotal: 0 };
let vault = [];
let tabs = [];
let query = "";
let searchIndex = -1;
let searchRows = [];
let lastStaticLang = "";

const bg = (msg) => chrome.runtime.sendMessage(msg).catch(() => null);
const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return ""; } };
function toast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove("show"), 1900);
}

function fmtMinutes(v) {
  const n = Number(v) || 15;
  if (n >= 120) return (n / 60) + " " + t("hourShort");
  return n + " " + t("minShort");
}

function renderTicker() {
  const track = $("ticker-track");
  track.textContent = "";
  const items = tvT(lang).ticker || [];
  for (let rep = 0; rep < 2; rep++) {
    for (const [a, b] of items) {
      const span = document.createElement("span");
      span.appendChild(document.createTextNode(a + " "));
      const bold = document.createElement("b");
      bold.textContent = b;
      span.appendChild(bold);
      track.appendChild(span);
    }
  }
}

function renderMinutesOptions() {
  const sel = $("opt-minutes");
  const mins = String(settings.freezeMinutes || 15);
  sel.textContent = "";
  const values = [5, 15, 30, 60, 180];
  if (!values.map(String).includes(mins)) values.push(Number(mins));
  for (const v of values) {
    const o = document.createElement("option");
    o.value = String(v);
    o.textContent = fmtMinutes(v);
    sel.appendChild(o);
  }
  sel.value = mins;
  sel.title = t("idleTitle");
}

function applyStatic() {
  document.documentElement.lang = lang;
  document.title = t("docTitle");
  if (lastStaticLang === lang) return;
  lastStaticLang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });
  document.querySelectorAll("[data-i18n-title]").forEach((el) => { el.title = t(el.dataset.i18nTitle); });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
  $("lang-select").value = lang;
  renderTicker();
  renderMinutesOptions();
}

function favEl(url, fallback) {
  const box = document.createElement("span");
  box.className = "fav";
  const letter = (fallback || "?").replace(/^www\./, "").charAt(0).toUpperCase();
  box.textContent = letter;
  if (url) {
    const img = document.createElement("img");
    img.src = url;
    img.alt = "";
    img.referrerPolicy = "no-referrer";
    img.addEventListener("load", () => { box.textContent = ""; box.appendChild(img); });
    img.addEventListener("error", () => {});
    if (url.startsWith("data:") || url.startsWith("chrome-extension:")) { box.textContent = ""; box.appendChild(img); }
  }
  return box;
}

function actBtn(cls, glyph, title, onClick, disabled = false) {
  const b = document.createElement("button");
  b.className = "act " + cls;
  b.textContent = glyph;
  b.title = title;
  b.disabled = disabled;
  b.addEventListener("click", (e) => { e.stopPropagation(); onClick(e); });
  return b;
}

function renderStats() {
  const asleep = tabs.filter((x) => x.discarded).length;
  $("saved-mb").textContent = fmt(stats.savedMB);
  $("session-mb").textContent = fmt(stats.sessionSavedMB);
  $("frozen-count").textContent = fmt(stats.frozenTotal);
  $("open-count").textContent = fmt(tabs.length);
  $("asleep-count").textContent = fmt(asleep);
  $("vault-count").textContent = fmt(vault.length);
  $("tabs-meta").textContent = tabs.length + " " + t("tabsWord") + " · " + asleep + " " + t("asleepWord");
  $("vault-meta").textContent = vault.length + " " + t("recordsWord");
}

function renderSettings() {
  $("opt-autofreeze").checked = !!settings.autoFreeze;
  $("opt-autogroup").checked = !!settings.autoGroup;
  if (![...$("opt-minutes").options].some((o) => o.value === String(settings.freezeMinutes || 15))) {
    renderMinutesOptions();
  } else {
    $("opt-minutes").value = String(settings.freezeMinutes || 15);
  }
}

function tabRow(tab) {
  const row = document.createElement("div");
  row.className = "tab-row" + (tab.discarded ? " asleep" : "");
  row.appendChild(favEl(tab.favIconUrl, hostOf(tab.url) || "?"));
  const body = document.createElement("div");
  body.className = "tab-body";
  const title = document.createElement("div");
  title.className = "tab-title";
  title.textContent = tab.title || hostOf(tab.url) || tab.url;
  title.title = tab.title || tab.url;
  const sub = document.createElement("div");
  sub.className = "tab-sub";
  sub.textContent = hostOf(tab.url) || tab.url;
  if (tab.discarded) { const s = document.createElement("span"); s.className = "sleep-tag"; s.textContent = t("tagAsleep"); sub.appendChild(s); }
  else if (tab.audible) { const s = document.createElement("span"); s.className = "sleep-tag"; s.textContent = t("tagAudible"); sub.appendChild(s); }
  if (tab.pinned) { const s = document.createElement("span"); s.className = "sleep-tag"; s.textContent = t("tagPinned"); sub.appendChild(s); }
  body.append(title, sub);
  row.appendChild(body);

  const acts = document.createElement("div");
  acts.className = "tab-actions";
  if (!tab.discarded) {
    acts.appendChild(actBtn("freeze", "☾", t("freezeTabTitle"), async () => {
      const r = await bg({ cmd: "freezeTab", tabId: tab.id });
      if (r && r.ok) toast(t("frozeOne", { mb: r.mb }));
      else {
        const reasons = tvT(lang).reasons || {};
        toast(t("freezeFailed", { reason: reasons[r && r.reason] || (r && r.reason) || "?" }));
      }
      await load();
    }));
  }
  acts.appendChild(actBtn("", "▣", t("archiveTabTitle"), async () => {
    const r = await bg({ cmd: "archiveTab", tabId: tab.id });
    if (r && r.ok) toast(t("archiveDone"));
    await load();
  }));
  acts.appendChild(actBtn("kill", "†", t("closeTabTitle"), async () => {
    await chrome.tabs.remove(tab.id).catch(() => {});
    await load();
  }));
  row.appendChild(acts);

  row.addEventListener("click", async () => {
    await chrome.tabs.update(tab.id, { active: true }).catch(() => {});
    await chrome.windows.update(tab.windowId, { focused: true }).catch(() => {});
    window.close();
  });
  return row;
}

function clusterTabs(list) {
  const T = tvT(lang);
  const map = new Map();
  for (const tab of list) {
    const url = tab.url || tab.pendingUrl || "";
    const cat = TV_CATEGORIES.find((c) => c.match.test(url));
    const host = hostOf(url);
    const key = cat ? cat.key : ("host:" + host);
    if (!map.has(key)) {
      map.set(key, {
        label: cat ? tvCatTitle(cat, T) : (host || T.system),
        rank: cat ? TV_CATEGORIES.indexOf(cat) : 99,
        items: []
      });
    }
    map.get(key).items.push(tab);
  }
  return [...map.values()]
    .sort((a, b) => a.rank - b.rank || b.items.length - a.items.length || a.label.localeCompare(b.label, loc()))
    .map((v) => [v.label, v.items]);
}

function renderTabs() {
  const list = $("tab-list");
  list.textContent = "";
  if (!tabs.length) {
    const e = document.createElement("div"); e.className = "empty";
    const g = document.createElement("span"); g.className = "glyph"; g.textContent = "☾";
    e.append(g, t("emptyTabs"));
    list.appendChild(e);
    return;
  }
  for (const [label, items] of clusterTabs(tabs)) {
    const h = document.createElement("div");
    h.className = "group-label";
    h.textContent = label + " · " + items.length;
    list.appendChild(h);
    for (const tab of items) list.appendChild(tabRow(tab));
  }
}

function renderVault() {
  const list = $("vault-list");
  list.textContent = "";
  if (!vault.length) {
    const e = document.createElement("div"); e.className = "empty";
    const g = document.createElement("span"); g.className = "glyph"; g.textContent = "✞";
    e.append(g, t("emptyVault"));
    list.appendChild(e);
    return;
  }
  for (const v of vault) {
    const row = document.createElement("div");
    row.className = "tab-row is-vault";
    row.appendChild(favEl(v.favIconUrl, v.domain || "?"));
    const body = document.createElement("div");
    body.className = "tab-body";
    const title = document.createElement("div");
    title.className = "tab-title"; title.textContent = v.title || v.url; title.title = v.title || v.url;
    const sub = document.createElement("div");
    sub.className = "tab-sub";
    const date = new Date(v.archivedAt || Date.now()).toLocaleDateString(loc(), { day: "2-digit", month: "short" });
    sub.textContent = (v.domain || hostOf(v.url)) + " · " + date;
    body.append(title, sub);
    row.appendChild(body);
    const acts = document.createElement("div");
    acts.className = "tab-actions";
    acts.appendChild(actBtn("restore", "↺", t("restoreTitle"), async () => {
      await bg({ cmd: "restoreVault", id: v.id });
      toast(t("restoreDone"));
      await load();
    }));
    acts.appendChild(actBtn("kill", "✕", t("deleteVaultTitle"), async () => {
      await bg({ cmd: "deleteVault", id: v.id });
      await load();
    }));
    row.appendChild(acts);
    row.addEventListener("click", async () => {
      await bg({ cmd: "restoreVault", id: v.id });
      window.close();
    });
    list.appendChild(row);
  }
}

function searchResults() {
  const q = query.trim().toLocaleLowerCase(loc());
  if (!q) return [];
  const out = [];
  for (const tab of tabs) if (((tab.title || "") + " " + (tab.url || "")).toLocaleLowerCase(loc()).includes(q)) out.push({ type: "tab", t: tab });
  for (const v of vault) if (((v.title || "") + " " + (v.url || "")).toLocaleLowerCase(loc()).includes(q)) out.push({ type: "vault", v });
  return out;
}

function renderSearch() {
  const panel = $("search-panel");
  const typing = query.trim().length > 0;
  panel.hidden = !typing;
  $("tabs-panel").hidden = typing;
  $("vault-panel").hidden = typing;
  if (!typing) return;
  const results = searchResults();
  const list = $("search-list");
  list.textContent = "";
  searchRows = [];
  searchIndex = -1;
  $("search-meta").textContent = results.length + " " + t("resultsWord");
  if (!results.length) {
    const e = document.createElement("div"); e.className = "empty";
    const g = document.createElement("span"); g.className = "glyph"; g.textContent = "✦";
    e.append(g, t("emptySearch"));
    list.appendChild(e);
    return;
  }
  results.forEach((r, idx) => {
    const item = r.type === "tab" ? r.t : r.v;
    const row = document.createElement("div");
    row.className = "tab-row" + (r.type === "vault" ? " is-vault" : (r.t.discarded ? " asleep" : ""));
    row.appendChild(favEl(item.favIconUrl, r.type === "vault" ? item.domain : hostOf(item.url)));
    const body = document.createElement("div");
    body.className = "tab-body";
    const title = document.createElement("div");
    title.className = "tab-title"; title.textContent = item.title || item.url;
    const sub = document.createElement("div");
    sub.className = "tab-sub";
    sub.textContent = t(r.type === "vault" ? "searchTypeVault" : "searchTypeTab") + " · " + (hostOf(item.url) || item.url);
    body.append(title, sub);
    row.appendChild(body);
    if (r.type === "tab") {
      const acts = document.createElement("div");
      acts.className = "tab-actions";
      acts.appendChild(actBtn("kill", "†", t("closeTabTitle"), async () => { await chrome.tabs.remove(item.id).catch(() => {}); await load(); }));
      row.appendChild(acts);
    }
    row.addEventListener("click", () => activateResult(idx));
    list.appendChild(row);
    searchRows.push(row);
  });
}

async function activateResult(idx) {
  const r = searchResults()[idx];
  if (!r) return;
  if (r.type === "tab") {
    await chrome.tabs.update(r.t.id, { active: true }).catch(() => {});
    await chrome.windows.update(r.t.windowId, { focused: true }).catch(() => {});
  } else {
    await bg({ cmd: "restoreVault", id: r.v.id });
  }
  window.close();
}
function moveSelection(delta) {
  if (!searchRows.length) return;
  searchIndex = (searchIndex + delta + searchRows.length) % searchRows.length;
  searchRows.forEach((r, i) => r.classList.toggle("sel", i === searchIndex));
  searchRows[searchIndex].scrollIntoView({ block: "nearest" });
}
function activateSelection() {
  if (searchIndex >= 0) return activateResult(searchIndex);
  if (searchRows.length) return activateResult(0);
}

async function load() {
  const [stateRes, tabList] = await Promise.all([
    bg({ cmd: "getState" }),
    chrome.tabs.query({}).catch(() => [])
  ]);
  if (stateRes && stateRes.ok) {
    settings = stateRes.settings;
    stats = stateRes.stats;
    vault = stateRes.vault || [];
  }
  lang = tvResolveLang(settings.language);
  tabs = (tabList || []).filter((x) => x.id !== undefined);
  applyStatic();
  renderStats();
  renderSettings();
  renderTabs();
  renderVault();
  renderSearch();
}

/* ── events ── */
$("lang-select").addEventListener("change", async (e) => {
  await bg({ cmd: "updateSettings", settings: { language: e.target.value } });
  await load();
});
$("open-dash").addEventListener("click", async () => { await bg({ cmd: "openVault" }); window.close(); });
$("refresh").addEventListener("click", async () => { await load(); toast(t("refreshDone")); });
$("freeze-all").addEventListener("click", async (e) => {
  const b = e.currentTarget; b.disabled = true;
  const r = await bg({ cmd: "runFreeze" });
  b.disabled = false;
  if (r && r.ok) toast(r.frozen ? t("frozeMany", { n: r.frozen, mb: r.mb }) : t("noTabsToFreeze"));
  await load();
});
$("group-all").addEventListener("click", async (e) => {
  const b = e.currentTarget; b.disabled = true;
  const r = await bg({ cmd: "runGroup" });
  b.disabled = false;
  if (r && r.ok) toast(r.grouped ? t("groupedMany", { n: r.grouped }) : t("noTabsToGroup"));
  await load();
});
$("opt-autofreeze").addEventListener("change", async (e) => {
  await bg({ cmd: "updateSettings", settings: { autoFreeze: e.target.checked } });
  toast(e.target.checked ? t("autoFreezeOn") : t("autoFreezeOff"));
  await load();
});
$("opt-autogroup").addEventListener("change", async (e) => {
  await bg({ cmd: "updateSettings", settings: { autoGroup: e.target.checked } });
  toast(e.target.checked ? t("autoGroupOn") : t("autoGroupOff"));
  await load();
});
$("opt-minutes").addEventListener("change", async (e) => {
  await bg({ cmd: "updateSettings", settings: { freezeMinutes: Number(e.target.value) || 15 } });
  toast(t("durationSet", { v: fmtMinutes(e.target.value) }));
  await load();
});

const searchEl = $("search");
searchEl.addEventListener("input", () => { query = searchEl.value; searchIndex = -1; renderSearch(); });
searchEl.addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown") { e.preventDefault(); moveSelection(1); }
  else if (e.key === "ArrowUp") { e.preventDefault(); moveSelection(-1); }
  else if (e.key === "Enter") { e.preventDefault(); activateSelection(); }
  else if (e.key === "Escape") { searchEl.value = ""; query = ""; renderSearch(); searchEl.blur(); }
});
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    $("search").focus();
    $("search").select();
  }
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "local") return;
  if (changes.stats || changes.vault || changes.settings) load();
});

load();
