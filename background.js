// Sessiz Sekme Kasası — servis çalışanı
// Sekme dondurma (discard), RAM tasarrufu kaydı, otomatik gruplama, kasa arşivi ve Ctrl+K komutu.

const DEFAULT_SETTINGS = {
  autoFreeze: true,
  freezeMinutes: 15,
  protectPinned: true,
  protectAudible: true,
  whitelist: [],
  autoGroup: false,
  language: "tr"
};

// Grup adları seçili arayüz diline göre yazılır (TR / EN / IT / DE).
const CAT_TITLES = {
  tr: { dev: "✞ KOD", social: "✦ SOSYAL", media: "☾ MEDYA", work: "❦ ÇALIŞMA", shopping: "† PAZAR", reading: "✧ OKUMA", finance: "◈ FİNANS" },
  en: { dev: "✞ CODE", social: "✦ SOCIAL", media: "☾ MEDIA", work: "❦ WORK", shopping: "† MARKET", reading: "✧ READING", finance: "◈ FINANCE" },
  it: { dev: "✞ CODICE", social: "✦ SOCIAL", media: "☾ MEDIA", work: "❦ LAVORO", shopping: "† MERCATO", reading: "✧ LETTURA", finance: "◈ FINANZA" },
  de: { dev: "✞ CODE", social: "✦ SOZIAL", media: "☾ MEDIEN", work: "❦ ARBEIT", shopping: "† MARKT", reading: "✧ LESEN", finance: "◈ FINANZEN" }
};
function resolveLang(saved) {
  if (Object.prototype.hasOwnProperty.call(CAT_TITLES, saved)) return saved;
  let l = "";
  try { l = chrome.i18n.getUILanguage(); } catch (e) {}
  l = String(l || "").toLowerCase();
  for (const c of Object.keys(CAT_TITLES)) if (l.startsWith(c)) return c;
  return "tr";
}

const DEFAULT_STATS = {
  savedMB: 0,
  sessionSavedMB: 0,
  frozenTotal: 0,
  archivedTotal: 0,
  restoredTotal: 0,
  history: []
};

const CATEGORIES = [
  {
    key: "dev", color: "purple", glyph: "✞",
    match: /(github|gitlab|bitbucket|stackoverflow|stackexchange|npmjs|reddit\.com\/r\/|vercel|netlify|railway|heroku|docker|kubernetes|localhost|127\.0\.0\.1|dev\.to|hashnode|codepen|jsfiddle|replit|openai|anthropic|claude\.ai|chatgpt|cursor\.com|huggingface|pypi|docs\.python|developer\.mozilla|learn\.microsoft|aws\.amazon|console\.cloud|cloudflare)/i
  },
  {
    key: "social", color: "pink", glyph: "✦",
    match: /(twitter|x\.com|instagram|facebook|threads\.net|linkedin|tiktok|discord|telegram|whatsapp|pinterest|tumblr|snapchat|bluesky|mastodon)/i
  },
  {
    key: "media", color: "red", glyph: "☾",
    match: /(youtube|youtu\.be|netflix|twitch|spotify|soundcloud|vimeo|disneyplus|primevideo|hulu|dailymotion|deezer|apple\.com\/music|music\.apple|bilibili|crunchyroll)/i
  },
  {
    key: "work", color: "blue", glyph: "❦",
    match: /(docs\.google|sheets\.google|slides\.google|drive\.google|notion\.so|slack\.com|trello\.com|atlassian|jira|asana|clickup|figma\.com|miro\.com|airtable|monday\.com|calendar\.google|mail\.google|outlook|linear\.app|todoist)/i
  },
  {
    key: "shopping", color: "yellow", glyph: "†",
    match: /(amazon\.|trendyol|hepsiburada|n11\.com|etsy\.com|aliexpress|ebay\.|alibaba|walmart|target\.com|ikea\.|zara\.|hm\.com|booking\.com|airbnb)/i
  },
  {
    key: "reading", color: "cyan", glyph: "✧",
    match: /(medium\.com|substack\.com|wikipedia|wikimedia|nytimes|bbc\.|theguardian|reuters|bloomberg|hurriyet|milliyet|cumhuriyet|sozcu|diken\.com|news\.ycombinator|goodreads|archive\.org|arxiv|scholar\.google|nature\.com|science\.org)/i
  },
  {
    key: "finance", color: "green", glyph: "◈",
    match: /(binance|coinbase|tradingview|investing\.com|yahoo\.com\/finance|finance\.yahoo|bank|garanti|akbank|isbank|ziraat|yapikredi|qnb|paypal|stripe|revolut|wise\.com)/i
  }
];

// Tüm dillerdeki grup adları bizim sayılır; dil değişince aynı grup yeniden adlandırılır.
const TITLE_TO_KEY = new Map();
for (const lang of Object.keys(CAT_TITLES)) {
  for (const [key, title] of Object.entries(CAT_TITLES[lang])) TITLE_TO_KEY.set(title, key);
}
const OUR_TITLES = new Set(TITLE_TO_KEY.keys());
const SPECIAL = /^(chrome|chrome-extension|edge|about|devtools|view-source|chrome-search|chrome-untrusted):/i;
const STORE = /^https:\/\/(chromewebstore\.google\.com|chrome\.google\.com\/webstore)/i;
const HEAVY_MEDIA = /(youtube|youtu\.be|netflix|twitch|spotify|disneyplus|primevideo|hulu|vimeo|dailymotion|crunchyroll|music\.apple)/i;
const HEAVY_APP = /(docs\.google|sheets\.google|slides\.google|figma\.com|notion\.so|miro\.com|airtable|canva\.com|autodesk|photopea|excalidraw)/i;

async function getSettings() {
  const { settings } = await chrome.storage.local.get({ settings: {} });
  return { ...DEFAULT_SETTINGS, ...(settings || {}) };
}
async function getStats() {
  const { stats } = await chrome.storage.local.get({ stats: {} });
  return { ...DEFAULT_STATS, ...(stats || {}) };
}
async function getVault() {
  const { vault } = await chrome.storage.local.get({ vault: [] });
  return Array.isArray(vault) ? vault : [];
}

function hostOf(url) {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch (e) { return ""; }
}
function isGroupable(tab) {
  const url = tab.url || tab.pendingUrl || "";
  return !!url && !SPECIAL.test(url) && !STORE.test(url) && !tab.pinned;
}
function categorize(url) {
  if (!url) return null;
  for (const c of CATEGORIES) if (c.match.test(url)) return c;
  return null;
}
function estimateRam(tab) {
  const url = tab.url || "";
  const host = hostOf(url);
  let mb = 78;
  if (HEAVY_MEDIA.test(url)) mb = 190;
  else if (HEAVY_APP.test(url)) mb = 150;
  else if (/mail\.google|outlook|slack\.com|discord\.com|teams\.microsoft/.test(url)) mb = 120;
  else if (/twitter\.com|x\.com|instagram\.com|facebook\.com|linkedin\.com|reddit\.com|pinterest/.test(url)) mb = 110;
  else if (/shop|amazon|trendyol|hepsiburada|etsy/.test(host)) mb = 95;
  // deterministik küçük fark: aynı site hep aynı tahmini verir
  let h = 0;
  for (let i = 0; i < host.length; i++) h = (h * 31 + host.charCodeAt(i)) >>> 0;
  return Math.round(mb + (h % 23));
}

async function saveStats(stats) {
  const history = (stats.history || []).slice(-80);
  await chrome.storage.local.set({ stats: { ...stats, history } });
}

async function recordSaved(mb, count = 1) {
  const stats = await getStats();
  stats.savedMB = Math.round((Number(stats.savedMB) || 0) + mb);
  stats.sessionSavedMB = Math.round((Number(stats.sessionSavedMB) || 0) + mb);
  stats.frozenTotal = (Number(stats.frozenTotal) || 0) + count;
  stats.lastFrozenAt = Date.now();
  stats.history = [...(stats.history || []), { t: Date.now(), mb: Math.round(mb), n: count }].slice(-80);
  await saveStats(stats);
  return stats;
}

/* ---------- akıllı dondurma ---------- */
function isWhitelisted(url, whitelist) {
  const host = hostOf(url);
  if (!host) return false;
  return (whitelist || []).some((w) => {
    const x = String(w || "").trim().toLowerCase().replace(/^www\./, "");
    return x && (host === x || host.endsWith("." + x));
  });
}

async function freezeTab(tabId, { ignoreIdle = false, collapsedIds = null } = {}) {
  const tab = await chrome.tabs.get(tabId).catch(() => null);
  if (!tab) return { ok: false, reason: "missing" };
  const s = await getSettings();
  const url = tab.url || tab.pendingUrl || "";
  if (!url || SPECIAL.test(url) || STORE.test(url)) return { ok: false, reason: "special" };
  if (tab.discarded) return { ok: false, reason: "already" };
  if (tab.active) return { ok: false, reason: "active" };
  if (s.protectPinned && tab.pinned) return { ok: false, reason: "pinned" };
  if (s.protectAudible && tab.audible) return { ok: false, reason: "audible" };
  if (tab.autoDiscardable === false) return { ok: false, reason: "protected" };
  if (isWhitelisted(url, s.whitelist)) return { ok: false, reason: "whitelist" };

  if (!ignoreIdle) {
    const threshold = Math.max(1, Number(s.freezeMinutes) || 15) * 60 * 1000;
    const last = Number(tab.lastAccessed) || 0;
    const idle = Date.now() - last;
    const collapsedBoost = collapsedIds && tab.groupId !== -1 && collapsedIds.has(tab.groupId);
    if (idle < threshold && !(collapsedBoost && idle >= 60 * 1000)) return { ok: false, reason: "fresh" };
  }

  try { await chrome.tabs.discard(tabId); } catch (e) { return { ok: false, reason: "discard-failed" }; }
  const after = await chrome.tabs.get(tabId).catch(() => null);
  if (after && !after.discarded) return { ok: false, reason: "discard-failed" };
  const mb = estimateRam(tab);
  await recordSaved(mb, 1);
  return { ok: true, mb };
}

async function runAutoFreeze({ manual = false } = {}) {
  const s = await getSettings();
  const groups = await chrome.tabGroups.query({}).catch(() => []);
  const collapsedIds = new Set(groups.filter((g) => g.collapsed).map((g) => g.id));
  const tabs = await chrome.tabs.query({});
  let frozen = 0, mb = 0;
  for (const tab of tabs) {
    if (!tab.id) continue;
    const r = await freezeTab(tab.id, { ignoreIdle: manual, collapsedIds });
    if (r.ok) { frozen++; mb += r.mb; }
  }
  if (frozen) updateBadge();
  return { ok: true, frozen, mb };
}

async function checkSleeping() {
  const s = await getSettings();
  if (s.autoFreeze) await runAutoFreeze({ manual: false });
}

/* ---------- otomatik gruplama ---------- */
async function groupTabs({ force = false } = {}) {
  const s = await getSettings();
  const lang = resolveLang(s.language);
  const tabs = await chrome.tabs.query({});
  const groups = await chrome.tabGroups.query({}).catch(() => []);
  const byKey = new Map();
  for (const g of groups) {
    const key = TITLE_TO_KEY.get(g.title);
    if (key && !byKey.has(key)) byKey.set(key, g.id);
  }
  const groupById = new Map(groups.map((g) => [g.id, g]));

  const buckets = new Map();
  for (const tab of tabs) {
    if (!tab.id || !isGroupable(tab)) continue;
    if (tab.groupId !== -1) {
      const g = groupById.get(tab.groupId);
      if (g && !OUR_TITLES.has(g.title)) continue;   // kullanıcının kendi grubuna dokunma
    }
    const cat = categorize(tab.url || "");
    if (!cat) continue;
    if (!buckets.has(cat.key)) buckets.set(cat.key, { cat, ids: [] });
    buckets.get(cat.key).ids.push(tab.id);
  }

  let grouped = 0, created = 0;
  for (const { cat, ids } of buckets.values()) {
    let targetIds = ids;
    let existing = byKey.get(cat.key);
    const title = CAT_TITLES[lang][cat.key] || cat.key;
    // tek sekme varsa ve zaten bizim grubumuz yoksa yeni grup açma
    if (!existing && targetIds.length < 2) continue;
    if (existing !== undefined) {
      targetIds = ids.filter((id) => {
        const t = tabs.find((x) => x.id === id);
        return t && t.groupId !== existing;
      });
      if (!targetIds.length) {
        // sekme taşınmasa bile grup adını seçili dile getir
        const cur = groupById.get(existing);
        if (!cur || cur.title !== title || cur.color !== cat.color) {
          await chrome.tabGroups.update(existing, { title, color: cat.color }).catch(() => {});
        }
        continue;
      }
    }
    try {
      let gid;
      if (existing !== undefined) {
        gid = await chrome.tabs.group({ tabIds: targetIds, groupId: existing });
      } else if (force) {
        gid = await chrome.tabs.group({ tabIds: targetIds });
      } else {
        // otomatik modda yalnızca gruplanmamış sekmeleri al
        const free = targetIds.filter((id) => {
          const t = tabs.find((x) => x.id === id);
          return t && t.groupId === -1;
        });
        if (free.length < 2) continue;
        gid = await chrome.tabs.group({ tabIds: free });
        targetIds = free;
      }
      const patch = { title, color: cat.color };
      if (existing === undefined) patch.collapsed = false;
      await chrome.tabGroups.update(gid, patch);
      byKey.set(cat.key, gid);
      grouped += targetIds.length;
      if (existing === undefined) created++;
    } catch (e) {}
  }
  return { ok: true, grouped, created };
}

/* ---------- kasa (arşiv) ---------- */
async function archiveTab(tabId) {
  const tab = await chrome.tabs.get(tabId).catch(() => null);
  if (!tab) return { ok: false };
  const vault = await getVault();
  const url = tab.url || tab.pendingUrl || "";
  if (!url) return { ok: false };
  const entry = {
    id: "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    url,
    title: tab.title || hostOf(url) || url,
    favIconUrl: tab.favIconUrl || "",
    domain: hostOf(url),
    archivedAt: Date.now(),
    estimateMB: tab.discarded ? 0 : estimateRam(tab)
  };
  vault.unshift(entry);
  await chrome.storage.local.set({ vault: vault.slice(0, 600) });
  const stats = await getStats();
  stats.archivedTotal = (Number(stats.archivedTotal) || 0) + 1;
  stats.savedMB = Math.round((Number(stats.savedMB) || 0) + (entry.estimateMB || 0));
  stats.sessionSavedMB = Math.round((Number(stats.sessionSavedMB) || 0) + (entry.estimateMB || 0));
  stats.lastFrozenAt = Date.now();
  stats.history = [...(stats.history || []), { t: Date.now(), mb: Math.round(entry.estimateMB || 0), n: 1 }].slice(-80);
  await saveStats(stats);
  await chrome.tabs.remove(tabId).catch(() => {});
  updateBadge();
  return { ok: true, entry };
}

async function restoreVault(id, { active = true } = {}) {
  const vault = await getVault();
  const item = vault.find((v) => v.id === id);
  if (!item) return { ok: false };
  await chrome.tabs.create({ url: item.url, active });
  await chrome.storage.local.set({ vault: vault.filter((v) => v.id !== id) });
  const stats = await getStats();
  stats.restoredTotal = (Number(stats.restoredTotal) || 0) + 1;
  await saveStats(stats);
  updateBadge();
  return { ok: true };
}

async function deleteVault(id) {
  const vault = await getVault();
  await chrome.storage.local.set({ vault: vault.filter((v) => v.id !== id) });
  return { ok: true };
}

/* ---------- rozet ---------- */
let badgeTimer = null;
function updateBadge() {
  clearTimeout(badgeTimer);
  badgeTimer = setTimeout(async () => {
    try {
      const tabs = await chrome.tabs.query({});
      const count = tabs.length;
      await chrome.action.setBadgeBackgroundColor({ color: "#7b1220" });
      try { await chrome.action.setBadgeTextColor({ color: "#efe7d7" }); } catch (e) {}
      await chrome.action.setBadgeText({ text: count ? String(count) : "" });
    } catch (e) {}
  }, 250);
}

/* ---------- başlatma ---------- */
async function ensureAlarm() {
  try {
    await chrome.alarms.create("tab-vault-sweep", { periodInMinutes: 1 });
  } catch (e) {}
}
async function init() {
  const { settings } = await chrome.storage.local.get({ settings: null });
  if (!settings) await chrome.storage.local.set({ settings: { ...DEFAULT_SETTINGS } });
  const { stats } = await chrome.storage.local.get({ stats: null });
  if (!stats) await chrome.storage.local.set({ stats: { ...DEFAULT_STATS } });
  const { vault } = await chrome.storage.local.get({ vault: null });
  if (!vault) await chrome.storage.local.set({ vault: [] });
  await ensureAlarm();
  updateBadge();
}

chrome.runtime.onInstalled.addListener(() => { init(); });
chrome.runtime.onStartup.addListener(async () => {
  await init();
  const stats = await getStats();
  stats.sessionSavedMB = 0;
  await saveStats(stats);
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== "tab-vault-sweep") return;
  await checkSleeping();
  const s = await getSettings();
  if (s.autoGroup) await groupTabs({ force: false });
});

/* ---------- otomatik gruplama tetikleyicileri ---------- */
let groupTimer = null;
function scheduleAutoGroup() {
  clearTimeout(groupTimer);
  groupTimer = setTimeout(async () => {
    const s = await getSettings();
    if (s.autoGroup) await groupTabs({ force: false });
  }, 1800);
}

chrome.tabs.onCreated.addListener(() => { updateBadge(); scheduleAutoGroup(); });
chrome.tabs.onRemoved.addListener(() => { updateBadge(); scheduleAutoGroup(); });
chrome.tabs.onUpdated.addListener((tabId, info) => {
  if (info.status === "complete" || info.url || info.title) {
    updateBadge();
    if (info.status === "complete") scheduleAutoGroup();
  }
});
chrome.tabs.onDetached.addListener(() => updateBadge());
chrome.tabs.onAttached.addListener(() => updateBadge());

/* ---------- Ctrl+K komutu ---------- */
chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "quick-search") return;
  const url = chrome.runtime.getURL("vault.html?search=1");
  try {
    const wins = await chrome.windows.getAll({ populate: true, windowTypes: ["normal"] });
    const target = wins.find((w) => w.focused) || wins[0];
    const existing = wins.flatMap((w) => w.tabs || []).find((t) => (t.url || "").startsWith(chrome.runtime.getURL("vault.html")));
    if (existing) {
      await chrome.tabs.update(existing.id, { active: true });
      await chrome.windows.update(existing.windowId, { focused: true });
      chrome.tabs.sendMessage(existing.id, { type: "focus-search" }).catch(() => {});
    } else {
      await chrome.tabs.create({ url, windowId: target ? target.id : undefined });
    }
  } catch (e) {
    chrome.tabs.create({ url }).catch(() => {});
  }
});

/* ---------- mesajlar ---------- */
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || !msg.cmd) return;
  (async () => {
    switch (msg.cmd) {
      case "getState": {
        const [settings, stats, vault] = await Promise.all([getSettings(), getStats(), getVault()]);
        return { ok: true, settings, stats, vault };
      }
      case "updateSettings": {
        const cur = await getSettings();
        const next = { ...cur, ...(msg.settings || {}) };
        if (next.whitelist && !Array.isArray(next.whitelist)) next.whitelist = cur.whitelist;
        await chrome.storage.local.set({ settings: next });
        if (next.autoGroup) await groupTabs({ force: false });
        return { ok: true, settings: next };
      }
      case "runFreeze":
        return await runAutoFreeze({ manual: true });
      case "checkSleeping":
        return await checkSleeping();
      case "freezeTab":
        return await freezeTab(msg.tabId, { ignoreIdle: true });
      case "runGroup":
        return await groupTabs({ force: true });
      case "archiveTab":
        return await archiveTab(msg.tabId);
      case "archiveTabs": {
        let n = 0;
        for (const id of msg.tabIds || []) {
          const r = await archiveTab(id);
          if (r.ok) n++;
        }
        return { ok: true, archived: n };
      }
      case "restoreVault":
        return await restoreVault(msg.id, { active: msg.active !== false });
      case "deleteVault":
        return await deleteVault(msg.id);
      case "resetStats": {
        const stats = await getStats();
        stats.savedMB = 0; stats.sessionSavedMB = 0; stats.frozenTotal = 0;
        stats.archivedTotal = 0; stats.restoredTotal = 0; stats.history = [];
        await saveStats(stats);
        return { ok: true, stats };
      }
      case "openVault":
        await chrome.tabs.create({ url: chrome.runtime.getURL("vault.html") });
        return { ok: true };
      default:
        return { ok: false, err: "unknown-cmd" };
    }
  })().then(sendResponse, (e) => sendResponse({ ok: false, err: String((e && e.message) || e) }));
  return true;
});
