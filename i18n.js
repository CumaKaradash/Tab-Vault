// Tab Vault — TR / EN / IT / DE
// Tüm arayüz metinleri, kategori adları ve tarih/sayı yerelleri burada.

const TV_LANGS = ["tr", "en", "it", "de"];
const TV_LANG_LABELS = { tr: "TR", en: "EN", it: "IT", de: "DE" };
const TV_LOCALES = { tr: "tr-TR", en: "en-US", it: "it-IT", de: "de-DE" };

const TV_CATEGORIES = [
  {
    key: "catDev", glyph: "✞",
    match: /(github|gitlab|bitbucket|stackoverflow|stackexchange|npmjs|vercel|netlify|railway|heroku|docker|kubernetes|localhost|127\.0\.0\.1|dev\.to|hashnode|codepen|jsfiddle|replit|openai|anthropic|claude\.ai|chatgpt|cursor\.com|huggingface|pypi|docs\.python|developer\.mozilla|learn\.microsoft|aws\.amazon|console\.cloud|cloudflare)/i
  },
  {
    key: "catSocial", glyph: "✦",
    match: /(twitter|x\.com|instagram|facebook|threads\.net|linkedin|tiktok|discord|telegram|whatsapp|pinterest|tumblr|snapchat|bluesky|mastodon)/i
  },
  {
    key: "catMedia", glyph: "☾",
    match: /(youtube|youtu\.be|netflix|twitch|spotify|soundcloud|vimeo|disneyplus|primevideo|hulu|dailymotion|deezer|music\.apple|bilibili|crunchyroll)/i
  },
  {
    key: "catWork", glyph: "❦",
    match: /(docs\.google|sheets\.google|slides\.google|drive\.google|notion\.so|slack\.com|trello\.com|atlassian|jira|asana|clickup|figma\.com|miro\.com|airtable|monday\.com|calendar\.google|mail\.google|outlook|linear\.app|todoist)/i
  },
  {
    key: "catShop", glyph: "†",
    match: /(amazon\.|trendyol|hepsiburada|n11\.com|etsy\.com|aliexpress|ebay\.|alibaba|walmart|target\.com|ikea\.|zara\.|hm\.com|booking\.com|airbnb)/i
  },
  {
    key: "catRead", glyph: "✧",
    match: /(medium\.com|substack\.com|wikipedia|wikimedia|nytimes|bbc\.|theguardian|reuters|bloomberg|hurriyet|milliyet|cumhuriyet|sozcu|diken\.com|news\.ycombinator|goodreads|archive\.org|arxiv|scholar\.google|nature\.com|science\.org)/i
  },
  {
    key: "catFin", glyph: "◈",
    match: /(binance|coinbase|tradingview|investing\.com|yahoo\.com\/finance|bank|garanti|akbank|isbank|ziraat|yapikredi|qnb|paypal|stripe|revolut|wise\.com)/i
  }
];

const TV_I18N = {
  tr: {
    docTitle: "Tab Vault — Sessiz Sekme Kasası",
    docTitleVault: "Tab Vault — Karanlık Sunak",
    kicker: "SESSİZ SEKME KASASI",
    openDashTitle: "Karanlık Sunak'ı aç (tam sayfa)",
    language: "Dil",
    ticker: [
      ["SEKME", "ÖLÜMDÜR"], ["RAM", "KUTSALDIR"], ["UYKUYA YATIR", "☾"], ["KAOSU", "GRUPLA"],
      ["CTRL+K", "ÇAĞIR"], ["KASADA", "HİÇBİR ŞEY KAYBOLMAZ"], ["MEMENTO", "MORI"]
    ],
    catDev: "KOD", catSocial: "SOSYAL", catMedia: "MEDYA", catWork: "ÇALIŞMA",
    catShop: "PAZAR", catRead: "OKUMA", catFin: "FİNANS",

    ramSaved: "KURTARILAN RAM · TAHMİNİ",
    sessionPrefix: "bu oturum",
    soulsFrozen: "ruh donduruldu",
    statOpen: "AÇIK", statAsleep: "UYKUDA", statVault: "KASADA",
    statOpenShort: "AÇIK", statAsleepShort: "UYKUDA", statVaultShort: "KASADA",
    statArchived: "ARŞİV",
    statOpenLong: "AÇIK SEKME", statAsleepLong: "UYKUDA", statVaultLong: "KASADA",

    searchPlaceholder: "Sekme veya kasa ara…",
    searchAria: "Hızlı arama",
    freezeSmart: "☾ Akıllı Dondur",
    groupShort: "✞ Grupla",
    groupLong: "✞ Otomatik Grupla",
    refreshBtn: "↻ Yenile",
    refreshTitle: "Yenile",
    resetChronicle: "† Kroniği Sil",
    autoFreeze: "Oto dondur",
    autoGroup: "Oto grupla",
    idleTitle: "Boşta kalma süresi",
    minShort: "dk", hourShort: "sa",

    searchResultsTitle: "ARAMA SONUÇLARI",
    openTabsTitle: "AÇIK SEKMELER",
    openTabsHeading: "Açık Sekmeler",
    vaultTitle: "KASA",
    vaultHeading: "Kasa",
    vaultSub: "— uyuyan ruhlar",
    footQuote: "“Her sekme bir mezar taşıdır; kasa onların mahzenidir.”",
    tabsWord: "sekme", asleepWord: "uykuda", recordsWord: "kayıt", recordsSuffix: "KAYIT", resultsWord: "sonuç",

    freezeTabTitle: "Bu sekmeyi dondur (RAM boşalt)",
    archiveTabTitle: "Kasaya kaldır (kapat ve sakla)",
    closeTabTitle: "Sekmeyi kapat",
    restoreTitle: "Kasadan geri getir",
    deleteVaultTitle: "Kasadan sil",
    tagAsleep: "☾ UYUYOR", tagAudible: "♪ SES", tagPinned: "✠ SABİT", tagActive: "◉ ETKİN",
    emptyTabs: "Açık sekme yok. Sessizlik hüküm sürüyor.",
    emptyVault: "Kasa boş. Uyuyan ruh yok.",
    emptySearch: "Hiçbir mezar taşında bulunamadı.",
    emptyFilter: "Bu filtrede sekme yok. Sessizlik hüküm sürüyor.",

    frozeOne: "☾ Donduruldu · ~{mb} MB",
    frozeMany: "☾ {n} sekme donduruldu · ~{mb} MB",
    noTabsToFreeze: "Dondurulacak uygun sekme yok",
    freezeFailed: "Dondurulamadı: {reason}",
    reasons: {
      active: "Etkin sekme dondurulamaz", pinned: "Sabit sekme korunuyor", audible: "Ses çalan sekme korunuyor",
      whitelist: "Beyaz listede", protected: "Tarayıcı koruyor", already: "Zaten uyuyor",
      missing: "Sekme bulunamadı", special: "Bu sayfa dondurulamaz", fresh: "Henüz yeni",
      "discard-failed": "Tarayıcı reddetti"
    },
    archiveDone: "▣ Kasaya kaldırıldı",
    restoreDone: "↺ Kasadan çıkarıldı",
    refreshDone: "↻ Yenilendi",
    groupedMany: "✞ {n} sekme gruplandı",
    noTabsToGroup: "Gruplanacak sekme yok",
    autoFreezeOn: "☾ Oto dondurma açık", autoFreezeOff: "Oto dondurma kapalı",
    autoGroupOn: "✞ Oto gruplama açık", autoGroupOff: "Oto gruplama kapalı",
    durationSet: "☾ Süre: {v}",
    protectPinnedOn: "✠ Sabit sekmeler korunuyor", protectPinnedOff: "Sabit sekmeler serbest",
    protectAudibleOn: "♪ Sesli sekmeler korunuyor", protectAudibleOff: "Sesli sekmeler serbest",
    resetDone: "† Kronik silindi",
    confirmReset: "Kronik ve tüm RAM istatistikleri sıfırlansın mı?",
    whitelistRemoved: "† {w} listeden çıkarıldı",
    whitelistInvalid: "Geçerli bir alan adı yaz (ör. banka.com)",
    whitelistAdded: "✠ {w} dokunulmaz ilan edildi",
    whitelistLabel: "DOKUNMA · BEYAZ LİSTE",
    whitelistPlaceholder: "ör. banka.com",
    addBtn: "+ Ekle",
    chipEmpty: "Henüz dokunulmaz site yok.",

    filterAll: "Tümü", filterAwake: "Uyanık", filterAsleep: "Uykuda", filterAudible: "Sesli",
    filterAria: "Sekme filtresi",
    system: "SİSTEM", removeChip: "Kaldır", inVault: "kasada",
    searchTypeTab: "SEKME", searchTypeVault: "KASA", searchTypeCommand: "KOMUT",

    paletteHeadingRituals: "RİTÜELLER", paletteHeadingTabs: "AÇIK SEKMELER", paletteHeadingVault: "KASA",
    palettePlaceholder: "Sekme, kasa kaydı veya komut ara…",
    paletteAria: "Hızlı arama",
    pfNav: "gez", pfPick: "seç", pfCall: "çağır", pfEscape: "kaçış için",
    cmdFreezeTitle: "☾ Akıllı Dondur", cmdFreezeSub: "Uygun tüm sekmeleri uyut, RAM boşalt",
    cmdGroupTitle: "✞ Otomatik Grupla", cmdGroupSub: "Sekmeleri kategori gruplarına ayır",
    cmdReloadTitle: "↻ Yenile", cmdReloadSub: "Sekme listesini ve istatistikleri tazele",

    nowLabel: "ŞU AN",
    posterSubA: "Her açık sekme, kapanmamış bir yaradır.",
    posterSubB: "Onları uyut. Hatırla. Geri çağır.",
    ramFootSession: "BU OTURUM", ramFootFrozen: "DONDURULAN", ramFootView: "GÖRÜNÜM",
    stripQuote: "“Kaos bir düzendir; henüz gruplanmamış.”",
    eyebrowLegion: "I. LEJYON", eyebrowVault: "II. MAHZEN", eyebrowChronicle: "III. KRONİK", eyebrowRitual: "IV. RİTÜEL",
    headingRamRecovery: "RAM Kurtarma", headingSettings: "Ayarlar",
    historyLast: "Son", historyEvents: "olay", historyTotal: "toplam",
    historyEmpty: "Kronik henüz boş.",
    autoFreezeLong: "Otomatik dondurma",
    autoGroupLong: "Otomatik gruplama",
    protectPinned: "Sabit sekmeleri koru",
    protectAudible: "Ses çalan sekmeleri koru",
    footerRest: "— sekmeler burada uyur, isimleri burada anılır."
  },

  en: {
    docTitle: "Tab Vault — Silent Tab Vault",
    docTitleVault: "Tab Vault — Dark Altar",
    kicker: "THE SILENT TAB VAULT",
    openDashTitle: "Open the Dark Altar (full page)",
    language: "Language",
    ticker: [
      ["TABS ARE", "MORTAL"], ["RAM IS", "SACRED"], ["PUT THEM TO SLEEP", "☾"], ["GROUP THE", "CHAOS"],
      ["CALL WITH", "CTRL+K"], ["IN THE VAULT", "NOTHING IS LOST"], ["MEMENTO", "MORI"]
    ],
    catDev: "CODE", catSocial: "SOCIAL", catMedia: "MEDIA", catWork: "WORK",
    catShop: "MARKET", catRead: "READING", catFin: "FINANCE",

    ramSaved: "RECLAIMED RAM · EST.",
    sessionPrefix: "this session",
    soulsFrozen: "souls frozen",
    statOpen: "OPEN", statAsleep: "ASLEEP", statVault: "IN VAULT",
    statOpenShort: "OPEN", statAsleepShort: "ASLEEP", statVaultShort: "IN VAULT",
    statArchived: "ARCHIVE",
    statOpenLong: "OPEN TABS", statAsleepLong: "ASLEEP", statVaultLong: "IN VAULT",

    searchPlaceholder: "Search tabs or vault…",
    searchAria: "Quick search",
    freezeSmart: "☾ Smart Freeze",
    groupShort: "✞ Group",
    groupLong: "✞ Auto Group",
    refreshBtn: "↻ Refresh",
    refreshTitle: "Refresh",
    resetChronicle: "† Erase Chronicle",
    autoFreeze: "Auto freeze",
    autoGroup: "Auto group",
    idleTitle: "Idle timeout",
    minShort: "min", hourShort: "h",

    searchResultsTitle: "SEARCH RESULTS",
    openTabsTitle: "OPEN TABS",
    openTabsHeading: "Open Tabs",
    vaultTitle: "VAULT",
    vaultHeading: "Vault",
    vaultSub: "— sleeping souls",
    footQuote: "“Every tab is a tombstone; the vault is their crypt.”",
    tabsWord: "tabs", asleepWord: "asleep", recordsWord: "records", recordsSuffix: "RECORDS", resultsWord: "results",

    freezeTabTitle: "Freeze this tab (free RAM)",
    archiveTabTitle: "Send to vault (close & keep)",
    closeTabTitle: "Close tab",
    restoreTitle: "Restore from vault",
    deleteVaultTitle: "Delete from vault",
    tagAsleep: "☾ ASLEEP", tagAudible: "♪ AUDIO", tagPinned: "✠ PINNED", tagActive: "◉ ACTIVE",
    emptyTabs: "No open tabs. Silence reigns.",
    emptyVault: "The vault is empty. No sleeping souls.",
    emptySearch: "Nothing found on any gravestone.",
    emptyFilter: "No tabs under this filter. Silence reigns.",

    frozeOne: "☾ Frozen · ~{mb} MB",
    frozeMany: "☾ {n} tabs frozen · ~{mb} MB",
    noTabsToFreeze: "No eligible tabs to freeze",
    freezeFailed: "Couldn't freeze: {reason}",
    reasons: {
      active: "Active tab can't be frozen", pinned: "Pinned tab protected", audible: "Audible tab protected",
      whitelist: "On the whitelist", protected: "Protected by browser", already: "Already asleep",
      missing: "Tab not found", special: "This page can't be frozen", fresh: "Too fresh",
      "discard-failed": "Rejected by browser"
    },
    archiveDone: "▣ Sent to vault",
    restoreDone: "↺ Restored from vault",
    refreshDone: "↻ Refreshed",
    groupedMany: "✞ {n} tabs grouped",
    noTabsToGroup: "No tabs to group",
    autoFreezeOn: "☾ Auto freeze on", autoFreezeOff: "Auto freeze off",
    autoGroupOn: "✞ Auto group on", autoGroupOff: "Auto group off",
    durationSet: "☾ Timeout: {v}",
    protectPinnedOn: "✠ Pinned tabs protected", protectPinnedOff: "Pinned tabs unprotected",
    protectAudibleOn: "♪ Audible tabs protected", protectAudibleOff: "Audible tabs unprotected",
    resetDone: "† Chronicle erased",
    confirmReset: "Erase the chronicle and all RAM stats?",
    whitelistRemoved: "† {w} removed from list",
    whitelistInvalid: "Enter a valid domain (e.g. bank.com)",
    whitelistAdded: "✠ {w} declared untouchable",
    whitelistLabel: "UNTOUCHABLE · WHITELIST",
    whitelistPlaceholder: "e.g. bank.com",
    addBtn: "+ Add",
    chipEmpty: "No untouchable sites yet.",

    filterAll: "All", filterAwake: "Awake", filterAsleep: "Asleep", filterAudible: "Audible",
    filterAria: "Tab filter",
    system: "SYSTEM", removeChip: "Remove", inVault: "in vault",
    searchTypeTab: "TAB", searchTypeVault: "VAULT", searchTypeCommand: "CMD",

    paletteHeadingRituals: "RITUALS", paletteHeadingTabs: "OPEN TABS", paletteHeadingVault: "VAULT",
    palettePlaceholder: "Search tabs, vault or commands…",
    paletteAria: "Quick search",
    pfNav: "navigate", pfPick: "select", pfCall: "invoke", pfEscape: "to escape",
    cmdFreezeTitle: "☾ Smart Freeze", cmdFreezeSub: "Put all eligible tabs to sleep, free RAM",
    cmdGroupTitle: "✞ Auto Group", cmdGroupSub: "Sort tabs into category groups",
    cmdReloadTitle: "↻ Refresh", cmdReloadSub: "Refresh tab list and stats",

    nowLabel: "NOW",
    posterSubA: "Every open tab is an unclosed wound.",
    posterSubB: "Put them to sleep. Remember. Call them back.",
    ramFootSession: "THIS SESSION", ramFootFrozen: "FROZEN", ramFootView: "DEVICE",
    stripQuote: "“Chaos is an order not yet grouped.”",
    eyebrowLegion: "I. LEGION", eyebrowVault: "II. SANCTUM", eyebrowChronicle: "III. CHRONICLE", eyebrowRitual: "IV. RITUAL",
    headingRamRecovery: "RAM Recovery", headingSettings: "Settings",
    historyLast: "Last", historyEvents: "events", historyTotal: "total",
    historyEmpty: "The chronicle is empty.",
    autoFreezeLong: "Automatic freeze",
    autoGroupLong: "Automatic grouping",
    protectPinned: "Protect pinned tabs",
    protectAudible: "Protect audible tabs",
    footerRest: "— tabs sleep here, their names are remembered here."
  },

  it: {
    docTitle: "Tab Vault — Cassa Silenziosa delle Schede",
    docTitleVault: "Tab Vault — Altare Oscuro",
    kicker: "LA CASSA SILENZIOSA DELLE SCHEDE",
    openDashTitle: "Apri l'Altare Oscuro (pagina intera)",
    language: "Lingua",
    ticker: [
      ["LE SCHEDE", "SONO MORTALI"], ["LA RAM È", "SACRA"], ["METTILE A DORMIRE", "☾"], ["RAGGRUPPA IL", "CAOS"],
      ["CHIAMA CON", "CTRL+K"], ["NELLA CASSA", "NULLA SI PERDE"], ["MEMENTO", "MORI"]
    ],
    catDev: "CODICE", catSocial: "SOCIAL", catMedia: "MEDIA", catWork: "LAVORO",
    catShop: "MERCATO", catRead: "LETTURA", catFin: "FINANZA",

    ramSaved: "RAM RECUPERATA · STIMA",
    sessionPrefix: "questa sessione",
    soulsFrozen: "anime congelate",
    statOpen: "APERTE", statAsleep: "DORMIENTI", statVault: "IN CASSA",
    statOpenShort: "APERTE", statAsleepShort: "DORMIENTI", statVaultShort: "IN CASSA",
    statArchived: "ARCHIVIO",
    statOpenLong: "SCHEDE APERTE", statAsleepLong: "DORMIENTI", statVaultLong: "IN CASSA",

    searchPlaceholder: "Cerca schede o cassa…",
    searchAria: "Ricerca rapida",
    freezeSmart: "☾ Congela Smart",
    groupShort: "✞ Raggruppa",
    groupLong: "✞ Raggruppa automaticamente",
    refreshBtn: "↻ Aggiorna",
    refreshTitle: "Aggiorna",
    resetChronicle: "† Cancella cronaca",
    autoFreeze: "Auto ibernazione",
    autoGroup: "Auto raggruppa",
    idleTitle: "Tempo di inattività",
    minShort: "min", hourShort: "h",

    searchResultsTitle: "RISULTATI DI RICERCA",
    openTabsTitle: "SCHEDE APERTE",
    openTabsHeading: "Schede aperte",
    vaultTitle: "CASSA",
    vaultHeading: "Cassa",
    vaultSub: "— anime dormienti",
    footQuote: "“Ogni scheda è una lapide; la cassa è la loro cripta.”",
    tabsWord: "schede", asleepWord: "dormienti", recordsWord: "voci", recordsSuffix: "VOCI", resultsWord: "risultati",

    freezeTabTitle: "Congela questa scheda (libera RAM)",
    archiveTabTitle: "Metti in cassa (chiudi e conserva)",
    closeTabTitle: "Chiudi scheda",
    restoreTitle: "Ripristina dalla cassa",
    deleteVaultTitle: "Elimina dalla cassa",
    tagAsleep: "☾ DORMIENTE", tagAudible: "♪ AUDIO", tagPinned: "✠ FISSATA", tagActive: "◉ ATTIVA",
    emptyTabs: "Nessuna scheda aperta. Regna il silenzio.",
    emptyVault: "La cassa è vuota. Nessuna anima dormiente.",
    emptySearch: "Nulla trovato su nessuna lapide.",
    emptyFilter: "Nessuna scheda con questo filtro. Regna il silenzio.",

    frozeOne: "☾ Congelata · ~{mb} MB",
    frozeMany: "☾ {n} schede congelate · ~{mb} MB",
    noTabsToFreeze: "Nessuna scheda idonea da congelare",
    freezeFailed: "Impossibile congelare: {reason}",
    reasons: {
      active: "La scheda attiva non può essere congelata", pinned: "Scheda fissata protetta", audible: "Scheda con audio protetta",
      whitelist: "Nella whitelist", protected: "Protetta dal browser", already: "Già dormiente",
      missing: "Scheda non trovata", special: "Questa pagina non può essere congelata", fresh: "Troppo recente",
      "discard-failed": "Rifiutata dal browser"
    },
    archiveDone: "▣ Messa in cassa",
    restoreDone: "↺ Ripristinata dalla cassa",
    refreshDone: "↻ Aggiornato",
    groupedMany: "✞ {n} schede raggruppate",
    noTabsToGroup: "Nessuna scheda da raggruppare",
    autoFreezeOn: "☾ Ibernazione automatica attiva", autoFreezeOff: "Ibernazione automatica spenta",
    autoGroupOn: "✞ Raggruppamento automatico attivo", autoGroupOff: "Raggruppamento automatico spento",
    durationSet: "☾ Tempo: {v}",
    protectPinnedOn: "✠ Schede fissate protette", protectPinnedOff: "Schede fissate libere",
    protectAudibleOn: "♪ Schede con audio protette", protectAudibleOff: "Schede con audio libere",
    resetDone: "† Cronaca cancellata",
    confirmReset: "Cancellare la cronaca e tutte le statistiche RAM?",
    whitelistRemoved: "† {w} rimosso dalla lista",
    whitelistInvalid: "Inserisci un dominio valido (es. bank.com)",
    whitelistAdded: "✠ {w} dichiarato intoccabile",
    whitelistLabel: "INTANGIBILE · WHITELIST",
    whitelistPlaceholder: "es. bank.com",
    addBtn: "+ Aggiungi",
    chipEmpty: "Nessun sito intoccabile.",

    filterAll: "Tutte", filterAwake: "Attive", filterAsleep: "Dormienti", filterAudible: "Con audio",
    filterAria: "Filtro schede",
    system: "SISTEMA", removeChip: "Rimuovi", inVault: "in cassa",
    searchTypeTab: "SCHEDA", searchTypeVault: "CASSA", searchTypeCommand: "COMANDO",

    paletteHeadingRituals: "RITUALI", paletteHeadingTabs: "SCHEDE APERTE", paletteHeadingVault: "CASSA",
    palettePlaceholder: "Cerca schede, cassa o comandi…",
    paletteAria: "Ricerca rapida",
    pfNav: "naviga", pfPick: "scegli", pfCall: "apri", pfEscape: "per uscire",
    cmdFreezeTitle: "☾ Congela Smart", cmdFreezeSub: "Metti a dormire tutte le schede idonee, libera RAM",
    cmdGroupTitle: "✞ Raggruppa automaticamente", cmdGroupSub: "Ordina le schede in gruppi per categoria",
    cmdReloadTitle: "↻ Aggiorna", cmdReloadSub: "Aggiorna elenco schede e statistiche",

    nowLabel: "ORA",
    posterSubA: "Ogni scheda aperta è una ferita non chiusa.",
    posterSubB: "Mettile a dormire. Ricorda. Richiamale.",
    ramFootSession: "QUESTA SESSIONE", ramFootFrozen: "CONGELATE", ramFootView: "DISPOSITIVO",
    stripQuote: "“Il caos è un ordine non ancora raggruppato.”",
    eyebrowLegion: "I. LEGIONE", eyebrowVault: "II. CRIPTA", eyebrowChronicle: "III. CRONACA", eyebrowRitual: "IV. RITUALE",
    headingRamRecovery: "Recupero RAM", headingSettings: "Impostazioni",
    historyLast: "Ultimi", historyEvents: "eventi", historyTotal: "totale",
    historyEmpty: "La cronaca è ancora vuota.",
    autoFreezeLong: "Ibernazione automatica",
    autoGroupLong: "Raggruppamento automatico",
    protectPinned: "Proteggi schede fissate",
    protectAudible: "Proteggi schede con audio",
    footerRest: "— le schede dormono qui, i loro nomi sono ricordati qui."
  },

  de: {
    docTitle: "Tab Vault — Stille Tab-Kammer",
    docTitleVault: "Tab Vault — Dunkler Altar",
    kicker: "DIE STILLE TAB-KAMMER",
    openDashTitle: "Den Dunklen Altar öffnen (ganze Seite)",
    language: "Sprache",
    ticker: [
      ["TABS SIND", "STERBLICH"], ["RAM IST", "HEILIG"], ["IN DEN SCHLAF SCHICKEN", "☾"], ["DAS CHAOS", "GRUPPIEREN"],
      ["MIT CTRL+K", "RUFEN"], ["IM TRESOR", "GEHT NICHTS VERLOREN"], ["MEMENTO", "MORI"]
    ],
    catDev: "CODE", catSocial: "SOZIAL", catMedia: "MEDIEN", catWork: "ARBEIT",
    catShop: "MARKT", catRead: "LESEN", catFin: "FINANZEN",

    ramSaved: "ZURÜCKGEWONNENER RAM · GESCHÄTZT",
    sessionPrefix: "diese Sitzung",
    soulsFrozen: "Seelen eingefroren",
    statOpen: "OFFEN", statAsleep: "SCHLAFEND", statVault: "IM TRESOR",
    statOpenShort: "OFFEN", statAsleepShort: "SCHLAFEND", statVaultShort: "IM TRESOR",
    statArchived: "ARCHIV",
    statOpenLong: "OFFENE TABS", statAsleepLong: "SCHLAFEND", statVaultLong: "IM TRESOR",

    searchPlaceholder: "Tabs oder Tresor durchsuchen…",
    searchAria: "Schnellsuche",
    freezeSmart: "☾ Smart Freeze",
    groupShort: "✞ Gruppieren",
    groupLong: "✞ Automatisch gruppieren",
    refreshBtn: "↻ Aktualisieren",
    refreshTitle: "Aktualisieren",
    resetChronicle: "† Chronik löschen",
    autoFreeze: "Auto-Freeze",
    autoGroup: "Auto-Gruppierung",
    idleTitle: "Leerlaufzeit",
    minShort: "Min", hourShort: "Std",

    searchResultsTitle: "SUCHERGEBNISSE",
    openTabsTitle: "OFFENE TABS",
    openTabsHeading: "Offene Tabs",
    vaultTitle: "TRESOR",
    vaultHeading: "Tresor",
    vaultSub: "— schlafende Seelen",
    footQuote: "„Jeder Tab ist ein Grabstein; der Tresor ist ihre Gruft.“",
    tabsWord: "Tabs", asleepWord: "schlafend", recordsWord: "Einträge", recordsSuffix: "EINTRÄGE", resultsWord: "Treffer",

    freezeTabTitle: "Diesen Tab einfrieren (RAM freigeben)",
    archiveTabTitle: "In den Tresor (schließen & behalten)",
    closeTabTitle: "Tab schließen",
    restoreTitle: "Aus dem Tresor holen",
    deleteVaultTitle: "Aus dem Tresor löschen",
    tagAsleep: "☾ SCHLÄFT", tagAudible: "♪ TON", tagPinned: "✠ ANGEPINNT", tagActive: "◉ AKTIV",
    emptyTabs: "Keine offenen Tabs. Es herrscht Stille.",
    emptyVault: "Der Tresor ist leer. Keine schlafenden Seelen.",
    emptySearch: "Auf keinem Grabstein gefunden.",
    emptyFilter: "Keine Tabs unter diesem Filter. Es herrscht Stille.",

    frozeOne: "☾ Eingefroren · ~{mb} MB",
    frozeMany: "☾ {n} Tabs eingefroren · ~{mb} MB",
    noTabsToFreeze: "Keine passenden Tabs zum Einfrieren",
    freezeFailed: "Einfrieren fehlgeschlagen: {reason}",
    reasons: {
      active: "Aktiver Tab kann nicht eingefroren werden", pinned: "Angepinnter Tab geschützt", audible: "Tönender Tab geschützt",
      whitelist: "Auf der Whitelist", protected: "Vom Browser geschützt", already: "Schläft bereits",
      missing: "Tab nicht gefunden", special: "Diese Seite kann nicht eingefroren werden", fresh: "Noch zu frisch",
      "discard-failed": "Vom Browser abgelehnt"
    },
    archiveDone: "▣ In den Tresor gelegt",
    restoreDone: "↺ Aus dem Tresor geholt",
    refreshDone: "↻ Aktualisiert",
    groupedMany: "✞ {n} Tabs gruppiert",
    noTabsToGroup: "Keine Tabs zum Gruppieren",
    autoFreezeOn: "☾ Auto-Freeze an", autoFreezeOff: "Auto-Freeze aus",
    autoGroupOn: "✞ Auto-Gruppierung an", autoGroupOff: "Auto-Gruppierung aus",
    durationSet: "☾ Zeit: {v}",
    protectPinnedOn: "✠ Angepinnte Tabs geschützt", protectPinnedOff: "Angepinnte Tabs frei",
    protectAudibleOn: "♪ Tönende Tabs geschützt", protectAudibleOff: "Tönende Tabs frei",
    resetDone: "† Chronik gelöscht",
    confirmReset: "Chronik und alle RAM-Statistiken löschen?",
    whitelistRemoved: "† {w} von der Liste entfernt",
    whitelistInvalid: "Gültige Domain eingeben (z. B. bank.com)",
    whitelistAdded: "✠ {w} für unantastbar erklärt",
    whitelistLabel: "UNANTASTBAR · WHITELIST",
    whitelistPlaceholder: "z. B. bank.com",
    addBtn: "+ Hinzufügen",
    chipEmpty: "Noch keine unantastbaren Seiten.",

    filterAll: "Alle", filterAwake: "Wach", filterAsleep: "Schlafend", filterAudible: "Mit Ton",
    filterAria: "Tab-Filter",
    system: "SYSTEM", removeChip: "Entfernen", inVault: "im Tresor",
    searchTypeTab: "TAB", searchTypeVault: "TRESOR", searchTypeCommand: "BEFEHL",

    paletteHeadingRituals: "RITUALE", paletteHeadingTabs: "OFFENE TABS", paletteHeadingVault: "TRESOR",
    palettePlaceholder: "Tabs, Tresor oder Befehle suchen…",
    paletteAria: "Schnellsuche",
    pfNav: "navigieren", pfPick: "auswählen", pfCall: "aufrufen", pfEscape: "zum Verlassen",
    cmdFreezeTitle: "☾ Smart Freeze", cmdFreezeSub: "Alle geeigneten Tabs schlafen legen, RAM freigeben",
    cmdGroupTitle: "✞ Automatisch gruppieren", cmdGroupSub: "Tabs in Kategoriegruppen sortieren",
    cmdReloadTitle: "↻ Aktualisieren", cmdReloadSub: "Tab-Liste und Statistiken aktualisieren",

    nowLabel: "JETZT",
    posterSubA: "Jeder offene Tab ist eine ungeschlossene Wunde.",
    posterSubB: "Schick sie in den Schlaf. Erinnere dich. Ruf sie zurück.",
    ramFootSession: "DIESE SITZUNG", ramFootFrozen: "EINGEFROREN", ramFootView: "GERÄT",
    stripQuote: "„Chaos ist eine Ordnung, die noch nicht gruppiert ist.“",
    eyebrowLegion: "I. LEGION", eyebrowVault: "II. GRUFT", eyebrowChronicle: "III. CHRONIK", eyebrowRitual: "IV. RITUAL",
    headingRamRecovery: "RAM-Rettung", headingSettings: "Einstellungen",
    historyLast: "Letzte", historyEvents: "Ereignisse", historyTotal: "gesamt",
    historyEmpty: "Die Chronik ist noch leer.",
    autoFreezeLong: "Automatisches Einfrieren",
    autoGroupLong: "Automatische Gruppierung",
    protectPinned: "Angepinnte Tabs schützen",
    protectAudible: "Tönende Tabs schützen",
    footerRest: "— Tabs schlafen hier, ihre Namen werden hier bewahrt."
  }
};

function tvResolveLang(saved) {
  if (TV_LANGS.includes(saved)) return saved;
  let l = "";
  try { l = chrome.i18n.getUILanguage(); } catch (e) {}
  if (!l) l = (typeof navigator !== "undefined" && navigator.language) || "";
  l = String(l).toLowerCase();
  for (const c of TV_LANGS) if (l.startsWith(c)) return c;
  return "tr";
}
function tvT(lang) { return TV_I18N[lang] || TV_I18N.tr; }
function tvLocale(lang) { return TV_LOCALES[lang] || "en-US"; }
function tvFormat(str, vars) {
  return String(str).replace(/\{(\w+)\}/g, (_, k) => (vars && vars[k] !== undefined ? vars[k] : ""));
}
function tvCatTitle(cat, t) { return cat.glyph + " " + (t[cat.key] || cat.key); }
