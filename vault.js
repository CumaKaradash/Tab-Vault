const $ = (id) => document.getElementById(id);

let lang = "tr";
const t = (key, vars) => tvFormat(tvT(lang)[key] || key, vars);
const loc = () => tvLocale(lang);
const fmt = (n) => Number(n || 0).toLocaleString(loc());

let settings = { autoFreeze: true, freezeMinutes: 15, autoGroup: false, whitelist: [], protectPinned: true, protectAudible: true, language: "tr" };
let stats = { savedMB: 0, sessionSavedMB: 0, frozenTotal: 0, archivedTotal: 0, restoredTotal: 0, history: [] };
let vault = [];
let tabs = [];
let filter = "all";
let paletteItems = [];
let paletteIndex = 0;
let lastStaticLang = "";

const bg = (msg) => chrome.runtime.sendMessage(msg).catch(() => null);
const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return ""; } };

function toast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove("show"), 2200);
}

function fmtMinutes(v) {
  const n = Number(v) || 15;
  if (n >= 120) return (n / 60) + " " + t("hourShort");
  return n + " " + t("minShort");
}

function commands() {
  return [
    { type: "cmd", id: "freeze", title: t("cmdFreezeTitle"), sub: t("cmdFreezeSub") },
    { type: "cmd", id: "group", title: t("cmdGroupTitle"), sub: t("cmdGroupSub") },
    { type: "cmd", id: "reload", title: t("cmdReloadTitle"), sub: t("cmdReloadSub") }
  ];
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
  document.title = t("docTitleVault");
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
    img.src = url; img.alt = ""; img.referrerPolicy = "no-referrer";
    img.addEventListener("load", () => { box.textContent = ""; box.appendChild(img); });
    img.addEventListener("error", () => {});
    if (url.startsWith("data:") || url.startsWith("chrome-extension:")) { box.textContent = ""; box.appendChild(img); }
  }
  return box;
}
function actBtn(cls, glyph, title, onClick) {
  const b = document.createElement("button");
  b.className = "act " + cls; b.textContent = glyph; b.title = title; b.type = "button";
  b.addEventListener("click", (e) => { e.stopPropagation(); onClick(e); });
  return b;
}

/* ── render stats + settings + history ── */
function renderStats() {
  const asleep = tabs.filter((x) => x.discarded).length;
  $("saved-mb").textContent = fmt(stats.savedMB);
  $("session-mb").textContent = fmt(stats.sessionSavedMB);
  $("frozen-count").textContent = fmt(stats.frozenTotal);
  $("open-count").textContent = fmt(tabs.length);
  $("asleep-count").textContent = fmt(asleep);
  $("vault-count").textContent = fmt(vault.length);
  $("archived-total").textContent = fmt(stats.archivedTotal);
  $("vault-meta").textContent = vault.length + " " + t("recordsSuffix");
  const pct = Math.min(100, Math.max(stats.savedMB > 0 ? 4 : 0, Math.round((Number(stats.savedMB) || 0) / 2048 * 100)));
  $("ram-gauge-fill").style.width = pct + "%";
  $("mem-hint").textContent = navigator.deviceMemory ? navigator.deviceMemory + " GB" : "—";
}

function renderSettings() {
  $("opt-autofreeze").checked = !!settings.autoFreeze;
  $("opt-autogroup").checked = !!settings.autoGroup;
  $("opt-protect-pinned").checked = settings.protectPinned !== false;
  $("opt-protect-audible").checked = settings.protectAudible !== false;
  const mins = String(settings.freezeMinutes || 15);
  const sel = $("opt-minutes");
  if (![...sel.options].some((o) => o.value === mins)) renderMinutesOptions();
  else sel.value = mins;
  const list = $("whitelist-list");
  list.textContent = "";
  const wl = settings.whitelist || [];
  if (!wl.length) {
    const e = document.createElement("span"); e.className = "chip-empty"; e.textContent = t("chipEmpty");
    list.appendChild(e);
  } else {
    for (const w of wl) {
      const chip = document.createElement("span");
      chip.className = "chip";
      chip.appendChild(document.createTextNode(w));
      const x = document.createElement("button");
      x.type = "button"; x.textContent = "×"; x.title = t("removeChip");
      x.addEventListener("click", async () => {
        const next = (settings.whitelist || []).filter((y) => y !== w);
        await saveSettings({ whitelist: next });
        toast(t("whitelistRemoved", { w }));
        await load();
      });
      chip.appendChild(x);
      list.appendChild(chip);
    }
  }
}

function renderHistory() {
  const chart = $("history-chart");
  chart.textContent = "";
  const hist = (stats.history || []).slice(-24);
  $("history-count").textContent = fmt((stats.history || []).length);
  $("history-total").textContent = fmt((stats.history || []).reduce((a, h) => a + (Number(h.mb) || 0), 0));
  if (!hist.length) {
    const e = document.createElement("div"); e.className = "history-empty"; e.textContent = t("historyEmpty");
    chart.appendChild(e);
    return;
  }
  const max = Math.max(...hist.map((h) => Number(h.mb) || 0), 1);
  hist.forEach((h, i) => {
    const bar = document.createElement("div");
    bar.className = "hbar" + (i % 7 === 6 ? " gold" : "");
    bar.style.height = Math.max(5, Math.round((Number(h.mb) || 0) / max * 100)) + "%";
    const time = new Date(h.t).toLocaleTimeString(loc(), { hour: "2-digit", minute: "2-digit" });
    bar.title = time + " · " + (h.n || 1) + " " + t("tabsWord") + " · ~" + h.mb + " MB";
    chart.appendChild(bar);
  });
}

/* ── rows ── */
function tabRow(tab) {
  const row = document.createElement("div");
  row.className = "row" + (tab.discarded ? " asleep" : "");
  row.appendChild(favEl(tab.favIconUrl, hostOf(tab.url)));
  const body = document.createElement("div");
  body.className = "row-body";
  const title = document.createElement("div");
  title.className = "row-title"; title.textContent = tab.title || hostOf(tab.url) || tab.url; title.title = tab.title || tab.url;
  const sub = document.createElement("div");
  sub.className = "row-sub";
  sub.textContent = hostOf(tab.url) || tab.url;
  if (tab.discarded) { const s = document.createElement("span"); s.className = "tag"; s.textContent = t("tagAsleep"); sub.appendChild(s); }
  if (tab.audible) { const s = document.createElement("span"); s.className = "tag gold"; s.textContent = t("tagAudible"); sub.appendChild(s); }
  if (tab.pinned) { const s = document.createElement("span"); s.className = "tag gold"; s.textContent = t("tagPinned"); sub.appendChild(s); }
  if (tab.active) { const s = document.createElement("span"); s.className = "tag gold"; s.textContent = t("tagActive"); sub.appendChild(s); }
  body.append(title, sub);
  row.appendChild(body);
  const acts = document.createElement("div");
  acts.className = "row-actions";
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
  let filtered = tabs;
  if (filter === "awake") filtered = tabs.filter((x) => !x.discarded);
  else if (filter === "asleep") filtered = tabs.filter((x) => x.discarded);
  else if (filter === "audible") filtered = tabs.filter((x) => x.audible);
  if (!filtered.length) {
    const e = document.createElement("div"); e.className = "empty";
    const g = document.createElement("span"); g.className = "glyph"; g.textContent = "☾";
    e.append(g, t("emptyFilter"));
    list.appendChild(e);
    return;
  }
  for (const [label, items] of clusterTabs(filtered)) {
    const h = document.createElement("div");
    h.className = "cluster-head";
    h.textContent = label;
    const c = document.createElement("span"); c.className = "cluster-count"; c.textContent = "· " + items.length;
    h.appendChild(c);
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
    row.className = "row is-vault";
    row.appendChild(favEl(v.favIconUrl, v.domain || "?"));
    const body = document.createElement("div");
    body.className = "row-body";
    const title = document.createElement("div");
    title.className = "row-title"; title.textContent = v.title || v.url; title.title = v.title || v.url;
    const sub = document.createElement("div");
    sub.className = "row-sub";
    const d = new Date(v.archivedAt || Date.now());
    sub.textContent = (v.domain || hostOf(v.url)) + " · " + d.toLocaleDateString(loc(), { day: "2-digit", month: "short" }) + " " + d.toLocaleTimeString(loc(), { hour: "2-digit", minute: "2-digit" });
    if (v.estimateMB) { const s = document.createElement("span"); s.className = "tag"; s.textContent = "~" + v.estimateMB + " MB"; sub.appendChild(s); }
    body.append(title, sub);
    row.appendChild(body);
    const acts = document.createElement("div");
    acts.className = "row-actions";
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
      await load();
    });
    list.appendChild(row);
  }
}

/* ── settings ── */
async function saveSettings(patch) {
  const r = await bg({ cmd: "updateSettings", settings: patch });
  if (r && r.ok) settings = r.settings;
}

/* ── command palette (Ctrl+K) ── */
function openPalette(prefill = "") {
  const p = $("palette");
  p.hidden = false;
  const inp = $("palette-input");
  inp.value = prefill;
  renderPalette();
  requestAnimationFrame(() => { inp.focus(); inp.select(); });
}
function closePalette() { $("palette").hidden = true; }

function buildPaletteItems() {
  const low = (s) => String(s || "").toLocaleLowerCase(loc());
  const q = low($("palette-input").value.trim());
  const items = [];
  for (const c of commands()) {
    if (!q || low(c.title + " " + c.sub).includes(q)) items.push(c);
  }
  const matchTab = (tab) => !q || low((tab.title || "") + " " + (tab.url || "")).includes(q);
  const matchVault = (v) => !q || low((v.title || "") + " " + (v.url || "")).includes(q);
  const tabHits = tabs.filter(matchTab);
  const vaultHits = vault.filter(matchVault);
  if (!q) {
    tabs.slice(0, 8).forEach((tab) => items.push({ type: "tab", t: tab }));
    vault.slice(0, 4).forEach((v) => items.push({ type: "vault", v }));
  } else {
    tabHits.forEach((tab) => items.push({ type: "tab", t: tab }));
    vaultHits.forEach((v) => items.push({ type: "vault", v }));
  }
  return items;
}

function renderPalette() {
  const list = $("palette-results");
  list.textContent = "";
  paletteItems = buildPaletteItems();
  paletteIndex = Math.min(paletteIndex, Math.max(0, paletteItems.length - 1));
  if (!paletteItems.length) {
    const e = document.createElement("div"); e.className = "empty"; e.style.margin = "8px";
    const g = document.createElement("span"); g.className = "glyph"; g.textContent = "✦";
    e.append(g, t("emptySearch"));
    list.appendChild(e);
    return;
  }
  let lastKind = "";
  paletteItems.forEach((item, idx) => {
    const kind = item.type;
    if (kind !== lastKind) {
      const h = document.createElement("div");
      h.className = "pr-head";
      h.textContent = kind === "cmd" ? t("paletteHeadingRituals") : kind === "tab" ? t("paletteHeadingTabs") : t("paletteHeadingVault");
      list.appendChild(h);
      lastKind = kind;
    }
    const row = document.createElement("div");
    row.className = "pr" + (idx === paletteIndex ? " sel" : "");
    let title, sub, favUrl, favFallback, kindLabel, kindCls;
    if (kind === "cmd") {
      title = item.title; sub = item.sub; kindLabel = t("searchTypeCommand"); kindCls = "cmd";
      const sig = document.createElement("span"); sig.className = "fav"; sig.textContent = "✠"; row.appendChild(sig);
    } else if (kind === "tab") {
      title = item.t.title || item.t.url; sub = (item.t.discarded ? t("tagAsleep") + " · " : "") + (hostOf(item.t.url) || item.t.url);
      favUrl = item.t.favIconUrl; favFallback = hostOf(item.t.url); kindLabel = t("searchTypeTab"); kindCls = "";
      row.appendChild(favEl(favUrl, favFallback));
    } else {
      title = item.v.title || item.v.url; sub = (item.v.domain || hostOf(item.v.url)) + " · " + t("inVault");
      favUrl = item.v.favIconUrl; favFallback = item.v.domain || hostOf(item.v.url); kindLabel = t("searchTypeVault"); kindCls = "vault";
      row.appendChild(favEl(favUrl, favFallback));
    }
    const body = document.createElement("div");
    body.className = "pr-body";
    const ti = document.createElement("div"); ti.className = "pr-title"; ti.textContent = title;
    const su = document.createElement("div"); su.className = "pr-sub"; su.textContent = sub;
    body.append(ti, su);
    row.appendChild(body);
    const k = document.createElement("span"); k.className = "pr-kind " + kindCls; k.textContent = kindLabel;
    row.appendChild(k);
    row.addEventListener("mouseenter", () => { paletteIndex = idx; highlightPalette(); });
    row.addEventListener("click", () => activatePalette(idx));
    list.appendChild(row);
  });
}

function highlightPalette() {
  [...$("palette-results").querySelectorAll(".pr")].forEach((r, i) => {
    r.classList.toggle("sel", i === paletteIndex);
    if (i === paletteIndex) r.scrollIntoView({ block: "nearest" });
  });
}

async function activatePalette(idx) {
  const item = paletteItems[idx];
  if (!item) return;
  if (item.type === "tab") {
    closePalette();
    await chrome.tabs.update(item.t.id, { active: true }).catch(() => {});
    await chrome.windows.update(item.t.windowId, { focused: true }).catch(() => {});
  } else if (item.type === "vault") {
    closePalette();
    await bg({ cmd: "restoreVault", id: item.v.id });
    toast(t("restoreDone"));
    await load();
  } else if (item.type === "cmd") {
    closePalette();
    if (item.id === "freeze") await doFreeze();
    else if (item.id === "group") await doGroup();
    else if (item.id === "reload") { await load(); toast(t("refreshDone")); }
  }
}

async function doFreeze() {
  const b = $("freeze-all"); b.disabled = true;
  const r = await bg({ cmd: "runFreeze" });
  b.disabled = false;
  if (r && r.ok) toast(r.frozen ? t("frozeMany", { n: r.frozen, mb: r.mb }) : t("noTabsToFreeze"));
  await load();
}
async function doGroup() {
  const b = $("group-all"); b.disabled = true;
  const r = await bg({ cmd: "runGroup" });
  b.disabled = false;
  if (r && r.ok) toast(r.grouped ? t("groupedMany", { n: r.grouped }) : t("noTabsToGroup"));
  await load();
}

/* ── load ── */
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
  renderHistory();
  renderTabs();
  renderVault();
  if (!$("palette").hidden) renderPalette();
}

/* ── events ── */
$("lang-select").addEventListener("change", async (e) => {
  await saveSettings({ language: e.target.value });
  await load();
});
$("open-search").addEventListener("click", () => openPalette());
$("palette-backdrop").addEventListener("click", closePalette);
$("palette-input").addEventListener("input", () => { paletteIndex = 0; renderPalette(); });
$("palette-input").addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown") { e.preventDefault(); if (paletteItems.length) { paletteIndex = (paletteIndex + 1) % paletteItems.length; highlightPalette(); } }
  else if (e.key === "ArrowUp") { e.preventDefault(); if (paletteItems.length) { paletteIndex = (paletteIndex - 1 + paletteItems.length) % paletteItems.length; highlightPalette(); } }
  else if (e.key === "Enter") { e.preventDefault(); activatePalette(paletteIndex); }
  else if (e.key === "Escape") { e.preventDefault(); closePalette(); }
});
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if ($("palette").hidden) openPalette(); else closePalette();
  } else if (e.key === "Escape" && !$("palette").hidden) {
    closePalette();
  }
});
chrome.runtime.onMessage.addListener((msg) => {
  if (msg && msg.type === "focus-search") openPalette();
});

$("freeze-all").addEventListener("click", doFreeze);
$("group-all").addEventListener("click", doGroup);
$("refresh").addEventListener("click", async () => { await load(); toast(t("refreshDone")); });
$("reset-stats").addEventListener("click", async () => {
  if (!confirm(t("confirmReset"))) return;
  await bg({ cmd: "resetStats" });
  toast(t("resetDone"));
  await load();
});
$("tab-filters").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-filter]");
  if (!b) return;
  filter = b.dataset.filter;
  [...$("tab-filters").querySelectorAll("button")].forEach((x) => x.classList.toggle("on", x === b));
  renderTabs();
});
$("opt-autofreeze").addEventListener("change", async (e) => { await saveSettings({ autoFreeze: e.target.checked }); toast(e.target.checked ? t("autoFreezeOn") : t("autoFreezeOff")); await load(); });
$("opt-autogroup").addEventListener("change", async (e) => { await saveSettings({ autoGroup: e.target.checked }); toast(e.target.checked ? t("autoGroupOn") : t("autoGroupOff")); await load(); });
$("opt-protect-pinned").addEventListener("change", async (e) => { await saveSettings({ protectPinned: e.target.checked }); toast(e.target.checked ? t("protectPinnedOn") : t("protectPinnedOff")); });
$("opt-protect-audible").addEventListener("change", async (e) => { await saveSettings({ protectAudible: e.target.checked }); toast(e.target.checked ? t("protectAudibleOn") : t("protectAudibleOff")); });
$("opt-minutes").addEventListener("change", async (e) => { await saveSettings({ freezeMinutes: Number(e.target.value) || 15 }); toast(t("durationSet", { v: fmtMinutes(e.target.value) })); await load(); });

async function addWhitelist() {
  const inp = $("whitelist-input");
  let raw = inp.value.trim().toLowerCase();
  if (!raw) return;
  raw = raw.replace(/^https?:\/\//, "").split("/")[0].replace(/^www\./, "");
  if (!raw || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(raw)) { toast(t("whitelistInvalid")); return; }
  const wl = [...(settings.whitelist || [])];
  if (!wl.includes(raw)) wl.push(raw);
  await saveSettings({ whitelist: wl });
  inp.value = "";
  toast(t("whitelistAdded", { w: raw }));
  await load();
}
$("whitelist-add").addEventListener("click", addWhitelist);
$("whitelist-input").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); addWhitelist(); } });

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && (changes.stats || changes.vault || changes.settings)) load();
});

function tickClock() {
  const d = new Date();
  $("clock").textContent = d.toLocaleTimeString(loc(), { hour12: false });
}
tickClock();
setInterval(tickClock, 1000);

load().then(() => {
  if (new URLSearchParams(location.search).has("search")) setTimeout(() => openPalette(), 120);
});
