/* ==========================================================================
   TRAVEL RETAIL CONTROL TOWER — prototype interactif
   Vanilla JS, aucune dépendance externe, données simulées en mémoire.
   ========================================================================== */

(function () {
  "use strict";

  /* ======================================================================
     0. Utilitaires
     ====================================================================== */

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /** Échappement HTML minimal pour les valeurs injectées. */
  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /** Icône du sprite SVG. */
  function ic(name, cls = "icon") {
    return `<svg class="${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  }

  /** Générateur pseudo-aléatoire déterministe (mulberry32). */
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const pick = (arr, r) => arr[Math.floor(r() * arr.length)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const nf = (n) => n.toLocaleString("fr-FR");

  const MONTHS = [
    "janv.", "févr.", "mars", "avr.", "mai", "juin",
    "juil.", "août", "sept.", "oct.", "nov.", "déc."
  ];
  const MONTHS_LONG = [
    "janvier", "février", "mars", "avril", "mai", "juin",
    "juillet", "août", "septembre", "octobre", "novembre", "décembre"
  ];

  function fmtDate(d, long) {
    const m = long ? MONTHS_LONG[d.getMonth()] : MONTHS[d.getMonth()];
    return `${d.getDate()} ${m} ${d.getFullYear()}`;
  }
  function fmtTime(d) {
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  }

  /* ======================================================================
     1. Référentiel & données simulées
     ====================================================================== */

  const REGIONS = ["Europe", "Asie", "Moyen-Orient", "Amériques"];

  const AIRPORTS = [
    { code: "CDG", name: "Paris CDG", city: "Paris", country: "France", region: "Europe", retailer: "Aelia Duty Free", stores: 14, terminals: ["Terminal 2E", "Terminal 2F", "Terminal 1"] },
    { code: "LHR", name: "London Heathrow", city: "Londres", country: "Royaume-Uni", region: "Europe", retailer: "World Duty Free", stores: 18, terminals: ["Terminal 5", "Terminal 3", "Terminal 2"] },
    { code: "MUC", name: "Munich Airport", city: "Munich", country: "Allemagne", region: "Europe", retailer: "WorldShop", stores: 9, terminals: ["Terminal 2", "Terminal 1"] },
    { code: "FCO", name: "Rome Fiumicino", city: "Rome", country: "Italie", region: "Europe", retailer: "Aelia Duty Free", stores: 11, terminals: ["Terminal 3", "Terminal 1"] },
    { code: "BCN", name: "Barcelona El Prat", city: "Barcelone", country: "Espagne", region: "Europe", retailer: "Dufry", stores: 10, terminals: ["Terminal 1", "Terminal 2"] },
    { code: "NCE", name: "Nice Côte d'Azur", city: "Nice", country: "France", region: "Europe", retailer: "Aelia Duty Free", stores: 6, terminals: ["Terminal 2", "Terminal 1"] },
    { code: "IST", name: "Istanbul Airport", city: "Istanbul", country: "Turquie", region: "Europe", retailer: "ATÜ Duty Free", stores: 21, terminals: ["Airside A", "Airside B"] },
    { code: "DXB", name: "Dubai International", city: "Dubaï", country: "Émirats arabes unis", region: "Moyen-Orient", retailer: "Dubai Duty Free", stores: 24, terminals: ["Terminal 3", "Terminal 1"] },
    { code: "DOH", name: "Hamad International", city: "Doha", country: "Qatar", region: "Moyen-Orient", retailer: "Qatar Duty Free", stores: 12, terminals: ["Concourse B", "Concourse E"] },
    { code: "SIN", name: "Singapore Changi", city: "Singapour", country: "Singapour", region: "Asie", retailer: "Lotte Duty Free", stores: 16, terminals: ["Terminal 1", "Terminal 3"] },
    { code: "HKG", name: "Hong Kong International", city: "Hong Kong", country: "Hong Kong", region: "Asie", retailer: "DFS Group", stores: 13, terminals: ["Terminal 1"] },
    { code: "ICN", name: "Seoul Incheon", city: "Séoul", country: "Corée du Sud", region: "Asie", retailer: "Lotte Duty Free", stores: 15, terminals: ["Terminal 2", "Terminal 1"] },
    { code: "JFK", name: "New York JFK", city: "New York", country: "États-Unis", region: "Amériques", retailer: "Duty Free Americas", stores: 12, terminals: ["Terminal 4", "Terminal 8"] },
    { code: "MEX", name: "Mexico City", city: "Mexico", country: "Mexique", region: "Amériques", retailer: "Dufry", stores: 8, terminals: ["Terminal 1", "Terminal 2"] },
    { code: "GRU", name: "São Paulo Guarulhos", city: "São Paulo", country: "Brésil", region: "Amériques", retailer: "Dufry", stores: 7, terminals: ["Terminal 3"] }
  ];

  const RETAILERS = [
    "Aelia Duty Free", "World Duty Free", "Dubai Duty Free", "Dufry",
    "Lotte Duty Free", "DFS Group", "ATÜ Duty Free", "WorldShop",
    "Qatar Duty Free", "Duty Free Americas"
  ];

  const PRODUCTS = [
    { label: "Parfum – Dior Sauvage EDP 100 ml", cat: "Parfums" },
    { label: "Parfum – YSL Libre EDP 90 ml", cat: "Parfums" },
    { label: "Parfum – Chanel N°5 EDP 100 ml", cat: "Parfums" },
    { label: "Parfum – Creed Aventus 100 ml", cat: "Parfums" },
    { label: "Parfum – Tom Ford Oud Wood 50 ml", cat: "Parfums" },
    { label: "Soins – La Mer Crème 60 ml", cat: "Soins" },
    { label: "Soins – Estée Lauder ANR 50 ml", cat: "Soins" },
    { label: "Maquillage – Charlotte Tilbury Pillow Talk", cat: "Maquillage" },
    { label: "Maquillage – Dior Rouge 999", cat: "Maquillage" },
    { label: "Cosmétiques – Clarins Double Sérum", cat: "Cosmétiques" },
    { label: "Whisky – Johnnie Walker Blue Label", cat: "Whisky" },
    { label: "Whisky – Macallan 18 ans", cat: "Whisky" },
    { label: "Whisky – Hibiki Harmony", cat: "Whisky" }
  ];

  const CATEGORIES = ["Parfums", "Cosmétiques", "Maquillage", "Whisky", "Soins"];

  const ISSUES = [
    "Rupture produit", "Testeur absent", "Merchandising non conforme",
    "Signalétique manquante", "Prix incorrect", "Stock bas"
  ];

  const AUDITORS = [
    "Thomas Simon", "Léa Fontaine", "Marc Delaunay", "Sofia Ricci",
    "Karim Haddad", "Julia Meyer", "Nathan Cole", "Ana Ferreira"
  ];

  /* ---- Génération du corpus d'audits ---- */

  function statusFromScore(s) {
    if (s < 50) return "Critique";
    if (s < 65) return "Élevé";
    if (s < 78) return "Modéré";
    return "Faible";
  }

  const STATUS_TONE = {
    Critique: "critical",
    Élevé: "high",
    Modéré: "moderate",
    Faible: "low"
  };

  function scoreColor(s) {
    if (s < 50) return "var(--red)";
    if (s < 65) return "#e0821f";
    if (s < 78) return "var(--amber)";
    return "var(--green)";
  }

  /** Les 8 lignes de référence, ancrées en tête de liste. */
  const SEED_AUDITS = [
    { code: "CDG", terminal: "Terminal 2E", store: "Terminal 2E – Duty Free", product: 0, score: 42, anomalies: 5, day: 10, h: 8, m: 47 },
    { code: "LHR", terminal: "Terminal 5", store: "World Duty Free – T5", product: 10, score: 58, anomalies: 3, day: 10, h: 7, m: 32 },
    { code: "IST", terminal: "Airside A", store: "ATÜ Duty Free – Airside A", product: 1, score: 67, anomalies: 3, day: 9, h: 16, m: 5 },
    { code: "NCE", terminal: "Terminal 2", store: "Aelia Duty Free – T2", product: 5, score: 73, anomalies: 2, day: 9, h: 11, m: 24 },
    { code: "MUC", terminal: "Terminal 2", store: "WorldShop – T2 Marketplace", product: 2, score: 81, anomalies: 1, day: 8, h: 15, m: 40 },
    { code: "DXB", terminal: "Terminal 3", store: "Dubai Duty Free – Concourse B", product: 4, score: 35, anomalies: 7, day: 8, h: 9, m: 15 },
    { code: "FCO", terminal: "Terminal 3", store: "Charlotte Tilbury Boutique", product: 7, score: 60, anomalies: 4, day: 7, h: 13, m: 8 },
    { code: "BCN", terminal: "Terminal 1", store: "Estée Lauder Travel Retail", product: 6, score: 72, anomalies: 2, day: 7, h: 10, m: 55 }
  ];

  function buildAudits() {
    const list = [];
    let id = 1;

    SEED_AUDITS.forEach((s) => {
      const ap = AIRPORTS.find((a) => a.code === s.code);
      const r = rng(id * 977);
      list.push(makeAudit(id++, ap, new Date(2024, 5, s.day, s.h, s.m), {
        terminal: s.terminal,
        store: s.store,
        product: PRODUCTS[s.product],
        score: s.score,
        anomalies: s.anomalies,
        r
      }));
    });

    // 120 audits supplémentaires, répartis du 12 mai au 7 juin 2024.
    for (let i = 0; i < 120; i++) {
      const r = rng((i + 41) * 7919);
      const ap = AIRPORTS[Math.floor(r() * AIRPORTS.length)];
      const dayOffset = Math.floor(r() * 26); // 12 mai -> 6 juin
      const d = new Date(2024, 4, 12 + dayOffset, 7 + Math.floor(r() * 11), Math.floor(r() * 60));
      const base = 42 + Math.floor(r() * 52);
      const score = clamp(base + (ap.region === "Europe" ? 4 : ap.code === "DXB" || ap.code === "IST" ? -9 : 0), 28, 97);
      const anomalies = score < 50 ? 5 + Math.floor(r() * 4) : score < 65 ? 3 + Math.floor(r() * 2) : score < 78 ? 1 + Math.floor(r() * 2) : Math.floor(r() * 2);
      list.push(makeAudit(id++, ap, d, {
        terminal: pick(ap.terminals, r),
        store: null,
        product: pick(PRODUCTS, r),
        score,
        anomalies,
        r
      }));
    }

    list.sort((a, b) => b.date - a.date);
    return list;
  }

  function makeAudit(id, ap, date, o) {
    const r = o.r;
    const score = o.score;
    const status = statusFromScore(score);
    const issues = [];
    if (score < 78) issues.push("Rupture produit");
    if (score < 70) issues.push("Testeur absent");
    if (score < 62) issues.push("Merchandising non conforme");
    if (score < 50) issues.push("Signalétique manquante");
    if (r() > 0.7) issues.push("Prix incorrect");

    return {
      id: "AUD-" + String(1000 + id),
      date,
      region: ap.region,
      country: ap.country,
      retailer: ap.retailer,
      airport: ap,
      terminal: o.terminal,
      store: o.store || `${o.terminal} – Boutique ${String.fromCharCode(65 + Math.floor(r() * 4))}${10 + Math.floor(r() * 40)}`,
      product: o.product,
      category: o.product.cat,
      score,
      anomalies: o.anomalies,
      status,
      photos: 4 + Math.floor(r() * 6),
      auditor: pick(AUDITORS, r),
      issues: issues.slice(0, 4),
      tester: score < 70 ? "Manquant" : "Présent",
      stockout: score < 78 ? "Oui" : "Non",
      compliance: score >= 75 ? "Conforme" : score >= 58 ? "À surveiller" : "Non conforme",
      prev: clamp(score + (r() > 0.5 ? 4 + Math.floor(r() * 10) : -(2 + Math.floor(r() * 8))), 25, 98)
    };
  }

  const AUDITS = buildAudits();

  /* ---- Séries & panneaux du dashboard ---- */

  const COMPLIANCE_SERIES = [68, 72, 75, 79, 81, 80, 85, 82, 86, 88, 91, 87, 90, 92];

  const REGION_PERF = [
    { name: "Europe", value: 94, audits: 612, ok: 78, watch: 16, ko: 6 },
    { name: "Asie", value: 91, audits: 388, ok: 72, watch: 19, ko: 9 },
    { name: "Moyen-Orient", value: 88, audits: 274, ok: 66, watch: 22, ko: 12 },
    { name: "Amériques", value: 89, audits: 196, ok: 69, watch: 20, ko: 11 }
  ];

  const TOP_AIRPORTS = [
    { code: "DXB", name: "Dubai International", country: "Émirats arabes unis", level: "Critique", impact: 86 },
    { code: "IST", name: "Istanbul Airport", country: "Turquie", level: "Critique", impact: 78 },
    { code: "CDG", name: "Paris CDG", country: "France", level: "Élevé", impact: 72 },
    { code: "LHR", name: "London Heathrow", country: "Royaume-Uni", level: "Élevé", impact: 69 },
    { code: "JFK", name: "New York JFK", country: "États-Unis", level: "Modéré", impact: 56 }
  ];

  const RECURRING = [
    { issue: "Testeur absent", n: 312, pct: "28 %", trend: 9, impact: "Critique" },
    { issue: "Rupture produit", n: 276, pct: "24 %", trend: -4, impact: "Élevé" },
    { issue: "Merchandising non conforme", n: 198, pct: "18 %", trend: 6, impact: "Élevé" },
    { issue: "Prix incorrect", n: 124, pct: "11 %", trend: -2, impact: "Modéré" },
    { issue: "Signalétique manquante", n: 96, pct: "9 %", trend: 1, impact: "Modéré" }
  ];

  const ALERTS = [
    { title: "Testeur absent", loc: "Dubai International – Terminal 3", time: "Aujourd'hui, 09:15", tone: "critical", icon: "droplet", code: "DXB" },
    { title: "Rupture produit critique", loc: "Istanbul Airport – Duty Free Store", time: "Aujourd'hui, 08:47", tone: "critical", icon: "box", code: "IST" },
    { title: "Merchandising non conforme", loc: "Paris CDG – Terminal 2E", time: "Hier, 18:32", tone: "high", icon: "layout", code: "CDG" },
    { title: "Prix incorrect détecté", loc: "London Heathrow – Terminal 5", time: "Hier, 15:04", tone: "moderate", icon: "tag", code: "LHR" },
    { title: "Signalétique promotionnelle absente", loc: "Barcelona El Prat – Terminal 1", time: "Hier, 11:20", tone: "moderate", icon: "flag", code: "BCN" }
  ];

  const RECENT_AUDITS = [
    { code: "DXB", label: "Dubai International – T3", score: 62 },
    { code: "CDG", label: "Paris CDG – Terminal 2E", score: 88 },
    { code: "SIN", label: "Singapore Changi – T1", score: 96 },
    { code: "IST", label: "Istanbul Airport", score: 71 },
    { code: "MEX", label: "Mexico City", score: 85 }
  ];

  const SAVED_VIEWS = [
    "Aéroports critiques Europe",
    "Ruptures parfum",
    "Testeurs manquants",
    "Performance France"
  ];

  const PHOTO_SET = [
    { cap: "Rupture – Parfum homme", time: "09:12", flag: "Critique" },
    { cap: "Testeur absent", time: "09:13", flag: "Critique" },
    { cap: "Merchandising non conforme", time: "09:14", flag: "Élevé" },
    { cap: "Vue d'ensemble", time: "09:15", flag: null },
    { cap: "Stock bas – Creed Aventus", time: "09:17", flag: "Élevé" },
    { cap: "Signalétique promotionnelle", time: "09:18", flag: "Modéré" },
    { cap: "Étiquetage prix manquant", time: "09:19", flag: "Modéré" },
    { cap: "Implantation non conforme", time: "09:20", flag: "Élevé" }
  ];

  const IMPORTS = [
    { file: "Audits_2024_06_10.csv", type: "CSV", date: "10 juin 2024 09:15", status: "Terminé", rows: 1243, errors: 28, user: "Claire Martin" },
    { file: "Audits_2024_06_07.xlsx", type: "XLSX", date: "7 juin 2024 17:42", status: "Terminé", rows: 987, errors: 16, user: "Alexandre Dubois" },
    { file: "Photos_2024_06_07.zip", type: "ZIP", date: "7 juin 2024 17:50", status: "Terminé", rows: 214, errors: 0, user: "Alexandre Dubois" },
    { file: "Audits_2024_06_04.csv", type: "CSV", date: "4 juin 2024 08:22", status: "Partiel", rows: 552, errors: 41, user: "Claire Martin" },
    { file: "Audits_2024_06_01.xlsx", type: "XLSX", date: "1 juin 2024 19:03", status: "Échoué", rows: 0, errors: 105, user: "Marie Lefèvre" }
  ];

  const VALIDATION_ERRORS = [
    { label: "Magasin inconnu", n: 12, desc: "Le code magasin n'existe pas dans le référentiel", tone: "var(--red)" },
    { label: "Date invalide", n: 7, desc: "Format de date non reconnu (attendu : JJ/MM/AAAA)", tone: "#e0821f" },
    { label: "Produit manquant", n: 6, desc: "Référence produit absente de la ligne d'audit", tone: "var(--amber)" },
    { label: "Champ obligatoire manquant", n: 3, desc: "Colonne « auditeur » vide", tone: "var(--blue)" }
  ];

  const EXPORTS = [
    { name: "Audits – Complet – Mai 2024", type: "CSV", scope: "Monde", rows: "12 458 lignes", status: "Terminé", date: "1 juin 2024" },
    { name: "Magasins – Actifs", type: "XLSX", scope: "Europe", rows: "1 176 lignes", status: "Terminé", date: "29 mai 2024" },
    { name: "Synthèse – Performance Q2", type: "XLSX", scope: "Monde", rows: "8 231 lignes", status: "Terminé", date: "27 mai 2024" },
    { name: "Audits – Aéroports critiques", type: "CSV", scope: "Top 20 aéroports", rows: "2 134 lignes", status: "Terminé", date: "24 mai 2024" },
    { name: "Photos – Mai 2024", type: "ZIP", scope: "Monde", rows: "18 742 fichiers", status: "Terminé", date: "22 mai 2024" }
  ];

  const TEMPLATES = [
    { name: "Modèle d'import – Audits (CSV)", desc: "24 colonnes · séparateur « ; » · UTF-8", type: "CSV" },
    { name: "Modèle d'import – Audits (Excel)", desc: "Feuille « Audits » + feuille « Référentiel »", type: "XLSX" },
    { name: "Modèle d'import – Photos (ZIP)", desc: "Nommage : CODEMAGASIN_AAAAMMJJ_NN.jpg", type: "ZIP" }
  ];

  const USERS = [
    { name: "Claire Martin", mail: "claire.martin@groupe-tr.com", role: "Administrateur", scope: "Monde", last: "Aujourd'hui, 08:12" },
    { name: "Alexandre Dubois", mail: "a.dubois@groupe-tr.com", role: "Manager", scope: "Europe", last: "Aujourd'hui, 07:40" },
    { name: "Marie Lefèvre", mail: "m.lefevre@groupe-tr.com", role: "Manager", scope: "Moyen-Orient", last: "Hier, 18:55" },
    { name: "Thomas Simon", mail: "t.simon@groupe-tr.com", role: "Utilisateur", scope: "France", last: "Hier, 16:20" },
    { name: "Sofia Ricci", mail: "s.ricci@groupe-tr.com", role: "Utilisateur", scope: "Italie / Espagne", last: "9 juin 2024" }
  ];

  /* ======================================================================
     2. État applicatif
     ====================================================================== */

  const state = {
    page: "dashboard",
    collapsed: false,
    dateLabel: "12 mai – 10 juin 2024",
    dash: { region: "Monde", period: "30 derniers jours", retailer: "Toutes" },
    filters: {
      "Région": "Toutes", "Pays": "Tous", "Enseigne": "Toutes",
      "Aéroport": "Tous", "Magasin": "Tous", "Produit": "Tous",
      "Période": "30 derniers jours", "Statut": "Tous", "Testeur": "Tous",
      "Rupture produit": "Tous", "Conformité": "Toutes"
    },
    sort: { key: "date", dir: "desc" },
    pageNum: 1,
    perPage: 8,
    selected: new Set(),
    savedView: null,
    auditId: null,
    netPath: ["Europe", "France", "CDG"],
    settingsTab: "users",
    openAcc: new Set(["Stock"]),
    lightbox: { open: false, idx: 0 }
  };

  const FILTER_OPTIONS = {
    "Région": ["Toutes", ...REGIONS],
    "Pays": ["Tous", "France", "Royaume-Uni", "Allemagne", "Espagne", "Italie", "Turquie", "Émirats arabes unis", "Singapour", "États-Unis"],
    "Enseigne": ["Toutes", ...RETAILERS],
    "Aéroport": ["Tous", ...AIRPORTS.map((a) => `${a.name} (${a.code})`)],
    "Magasin": ["Tous", "Boutique principale", "Boutique satellite", "Corner marque", "Walk-through"],
    "Produit": ["Tous", ...CATEGORIES],
    "Période": ["7 derniers jours", "30 derniers jours", "90 derniers jours", "Année en cours"],
    "Statut": ["Tous", "Critique", "Élevé", "Modéré", "Faible"],
    "Testeur": ["Tous", "Présent", "Manquant"],
    "Rupture produit": ["Tous", "Oui", "Non"],
    "Conformité": ["Toutes", "Conforme", "À surveiller", "Non conforme"]
  };

  const NEUTRAL = ["Tous", "Toutes", "30 derniers jours"];
  const isSet = (v) => !NEUTRAL.includes(v);

  const NAV = [
    { id: "dashboard", label: "Tableau de bord", icon: "grid" },
    { id: "network", label: "Réseau", icon: "network" },
    { id: "audits", label: "Audits", icon: "clipboard", badge: "23" },
    { id: "media", label: "Médias", icon: "image" },
    { id: "imports", label: "Import & Exports", icon: "exchange" },
    { id: "settings", label: "Paramètres", icon: "settings" }
  ];

  /* ======================================================================
     3. Générateur d'images (SVG procédural, aucune ressource distante)
     ====================================================================== */

  const SCENE_TONES = [
    ["#1c1a17", "#4a3a26", "#c9a56a"],
    ["#16191c", "#2f3a44", "#8fb3cc"],
    ["#1b1613", "#54382c", "#d8a37a"],
    ["#141715", "#2b3d33", "#8fc0a4"],
    ["#1a171c", "#3d3049", "#b39ccb"],
    ["#1d1a14", "#5a4620", "#e0c07a"]
  ];

  /** Rendu d'une scène de boutique duty-free stylisée, déterministe. */
  function sceneSvg(seed, opts) {
    const o = opts || {};
    const r = rng(seed * 2654435761);
    const tone = SCENE_TONES[seed % SCENE_TONES.length];
    const [dark, mid, light] = tone;
    const gid = "g" + seed;
    const shelves = [96, 150, 204];
    let bottles = "";

    shelves.forEach((y, si) => {
      let x = 26;
      const gap = o.gapRow === si;
      while (x < 374) {
        const w = 12 + Math.round(r() * 12);
        const h = 26 + Math.round(r() * 26);
        const skip = gap && x > 150 && x < 250;
        if (!skip) {
          const cap = Math.max(4, Math.round(w * 0.34));
          const shade = r() > 0.55 ? light : mid;
          bottles +=
            `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="${Math.min(4, w / 3)}" fill="${shade}" opacity="${(0.55 + r() * 0.4).toFixed(2)}"/>` +
            `<rect x="${x + (w - cap) / 2}" y="${y - h - 7}" width="${cap}" height="8" rx="2" fill="${shade}" opacity="0.8"/>` +
            `<rect x="${x + 2}" y="${y - h + 4}" width="2.5" height="${h - 10}" rx="1.2" fill="#fff" opacity="0.14"/>`;
        }
        x += w + 5 + Math.round(r() * 7);
      }
      bottles += `<rect x="18" y="${y}" width="364" height="4" rx="2" fill="${light}" opacity="0.22"/>`;
      bottles += `<rect x="18" y="${y + 4}" width="364" height="12" fill="#000" opacity="0.18"/>`;
    });

    const gapMark = o.gapRow != null
      ? `<rect x="150" y="${shelves[o.gapRow] - 54}" width="100" height="54" rx="3" fill="none" stroke="#d94a4a" stroke-width="2" stroke-dasharray="6 4" opacity="0.9"/>`
      : "";

    return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(o.alt || "Photo d'audit")}">
      <defs>
        <linearGradient id="bg${gid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${mid}" stop-opacity="0.9"/>
          <stop offset="1" stop-color="${dark}"/>
        </linearGradient>
        <radialGradient id="lt${gid}" cx="0.5" cy="0.05" r="0.9">
          <stop offset="0" stop-color="${light}" stop-opacity="0.42"/>
          <stop offset="1" stop-color="${light}" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="vg${gid}" cx="0.5" cy="0.5" r="0.75">
          <stop offset="0.55" stop-color="#000" stop-opacity="0"/>
          <stop offset="1" stop-color="#000" stop-opacity="0.55"/>
        </radialGradient>
      </defs>
      <rect width="400" height="300" fill="url(#bg${gid})"/>
      <rect width="400" height="300" fill="url(#lt${gid})"/>
      <rect x="0" y="228" width="400" height="72" fill="#000" opacity="0.24"/>
      <rect x="14" y="34" width="372" height="200" rx="6" fill="#000" opacity="0.22"/>
      <rect x="150" y="16" width="100" height="14" rx="3" fill="${light}" opacity="0.3"/>
      ${bottles}
      ${gapMark}
      <rect width="400" height="300" fill="url(#vg${gid})"/>
    </svg>`;
  }

  /* ======================================================================
     4. Composants réutilisables
     ====================================================================== */

  function badge(label, tone, sm) {
    return `<span class="badge badge--${tone}${sm ? " badge--sm" : ""}"><i class="badge__dot"></i>${esc(label)}</span>`;
  }

  function statusBadge(status, sm) {
    return badge(status, STATUS_TONE[status] || "neutral", sm);
  }

  function scoreCell(score) {
    return `<span class="score">
      <span class="score__bar"><span class="score__fill" style="width:${score}%;--sc:${scoreColor(score)}"></span></span>
      <span class="score__num" style="color:${scoreColor(score)}">${score} %</span>
    </span>`;
  }

  /** Pastille de score compacte, utilisée dans les tableaux denses. */
  function scoreBadge(score) {
    const c = scoreColor(score);
    const soft = score < 50 ? "var(--red-50)" : score < 65 ? "#fdf1e4" : score < 78 ? "var(--amber-50)" : "var(--green-50)";
    return `<span class="score-badge" style="--sc:${c};--sc-soft:${soft}">${score} %</span>`;
  }

  function ring(score, size, stroke) {
    const s = size || 132;
    const w = stroke || 10;
    const rad = (s - w) / 2;
    const circ = 2 * Math.PI * rad;
    const off = circ * (1 - score / 100);
    return `<span class="ring${s < 70 ? " ring--sm" : ""}" style="width:${s}px;height:${s}px">
      <svg width="${s}" height="${s}">
        <circle class="ring__track" cx="${s / 2}" cy="${s / 2}" r="${rad}" stroke-width="${w}"/>
        <circle class="ring__prog" cx="${s / 2}" cy="${s / 2}" r="${rad}" stroke-width="${w}"
          stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"
          style="--sc:${scoreColor(score)}"/>
      </svg>
      <span class="ring__label"><b>${score}<span style="font-size:.5em"> %</span></b></span>
    </span>`;
  }

  function trend(v, invert) {
    if (v === 0) return `<span class="trend trend--flat">—</span>`;
    const up = v > 0;
    const good = invert ? !up : up;
    return `<span class="trend ${good ? "trend--up-good" : up ? "trend--up" : "trend--down"}">
      ${ic(up ? "arrow-up" : "arrow-down")}${up ? "+" : ""}${v} %</span>`;
  }

  function sparkline(data, color, w, h) {
    const width = w || 84;
    const height = h || 30;
    const min = Math.min(...data);
    const max = Math.max(...data);
    const span = max - min || 1;
    const pts = data.map((v, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - ((v - min) / span) * (height - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    const id = "sp" + Math.random().toString(36).slice(2, 8);
    return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" aria-hidden="true">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${color}" stop-opacity="0.26"/>
        <stop offset="1" stop-color="${color}" stop-opacity="0"/>
      </linearGradient></defs>
      <polygon points="0,${height} ${pts.join(" ")} ${width},${height}" fill="url(#${id})"/>
      <polyline points="${pts.join(" ")}" fill="none" stroke="${color}" stroke-width="1.8"
        stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${width}" cy="${pts[pts.length - 1].split(",")[1]}" r="2.6" fill="${color}"/>
    </svg>`;
  }

  function kpiCard(k) {
    return `<article class="kpi" style="--kpi-color:${k.color};--kpi-soft:${k.soft}">
      <div class="kpi__top">
        <span class="kpi__ico">${ic(k.icon, "icon icon--lg")}</span>
        <span class="kpi__name">${esc(k.name)}</span>
        <span class="kpi__info" data-tip="${esc(k.tip)}" data-tip-wrap>${ic("info", "icon icon--sm")}</span>
      </div>
      <div class="kpi__value">${k.value}</div>
      <div class="kpi__bottom">
        <span class="kpi__delta kpi__delta--${k.deltaTone}">${ic(k.deltaUp ? "arrow-up" : "arrow-down")}${esc(k.delta)}</span>
        <span class="kpi__note">vs préc.</span>
        <span class="kpi__spark">${sparkline(k.spark, k.color, 76, 28)}</span>
      </div>
    </article>`;
  }

  function miniKpi(label, value, color) {
    return `<div class="mini-kpi">
      <div class="mini-kpi__label"><i class="mini-kpi__dot" style="--dot:${color}"></i>${esc(label)}</div>
      <div class="mini-kpi__value">${esc(value)}</div>
    </div>`;
  }

  function dropdown(id, key, value, options, opts) {
    const o = opts || {};
    return `<div class="dropdown" data-dd-root="${esc(id)}">
      <button type="button" class="dd-trigger${o.set ? " is-set" : ""}" data-dd="${esc(id)}">
        ${o.hideKey ? "" : `<span class="dd-trigger__key">${esc(key)} :</span>`}
        <span class="dd-trigger__val">${esc(value)}</span>
        ${ic("chevron-down", "icon icon--sm")}
      </button>
      <div class="dd-menu u-hidden${o.right ? " dd-menu--right" : ""}" data-dd-menu="${esc(id)}">
        ${o.head ? `<div class="dd-head">${esc(o.head)}</div>` : ""}
        ${options.map((op) => `<button type="button" class="dd-opt${op === value ? " is-selected" : ""}"
            data-dd-pick="${esc(id)}" data-value="${esc(op)}">
            <span>${esc(op)}</span>${ic("check", "icon icon--sm dd-opt__check")}
          </button>`).join("")}
      </div>
    </div>`;
  }

  function panel(title, body, opts) {
    const o = opts || {};
    return `<section class="panel"${o.style ? ` style="${o.style}"` : ""}>
      <header class="panel__head">
        <div>
          <div class="panel__title">${title}</div>
          ${o.sub ? `<div class="panel__sub">${esc(o.sub)}</div>` : ""}
        </div>
        ${o.actions ? `<div class="panel__actions">${o.actions}</div>` : ""}
      </header>
      ${body}
    </section>`;
  }

  /* ======================================================================
     5. Graphiques SVG
     ====================================================================== */

  function lineChart(data, opts) {
    const o = opts || {};
    const W = 900, H = 260;
    const P = { t: 16, r: 16, b: 30, l: 38 };
    const iw = W - P.l - P.r;
    const ih = H - P.t - P.b;
    const min = o.min != null ? o.min : Math.min(...data) - 6;
    const max = o.max != null ? o.max : Math.max(...data) + 4;
    const span = max - min || 1;

    const px = (i) => P.l + (i / (data.length - 1)) * iw;
    const py = (v) => P.t + ih - ((v - min) / span) * ih;

    const ticks = 5;
    let grid = "";
    for (let i = 0; i < ticks; i++) {
      const v = min + (span * i) / (ticks - 1);
      const y = py(v);
      grid += `<line class="chart-grid-line" x1="${P.l}" y1="${y.toFixed(1)}" x2="${W - P.r}" y2="${y.toFixed(1)}"/>
        <text class="chart-axis-text" x="${P.l - 9}" y="${(y + 3.5).toFixed(1)}" text-anchor="end">${Math.round(v)} %</text>`;
    }

    const pts = data.map((v, i) => `${px(i).toFixed(1)},${py(v).toFixed(1)}`);
    const area = `M ${P.l},${P.t + ih} L ${pts.join(" L ")} L ${W - P.r},${P.t + ih} Z`;

    const labels = (o.labels || []).map((lb, i) => {
      const step = Math.ceil(data.length / 8);
      if (i % step !== 0 && i !== data.length - 1) return "";
      return `<text class="chart-axis-text" x="${px(i).toFixed(1)}" y="${H - 8}" text-anchor="middle">${esc(lb)}</text>`;
    }).join("");

    const hits = data.map((v, i) =>
      `<rect class="chart-hit" x="${(px(i) - iw / data.length / 2).toFixed(1)}" y="${P.t}"
        width="${(iw / data.length).toFixed(1)}" height="${ih}"
        data-cx="${px(i).toFixed(1)}" data-cy="${py(v).toFixed(1)}"
        data-label="${esc((o.labels || [])[i] || "")}" data-value="${v} %"></rect>`
    ).join("");

    const dots = data.map((v, i) =>
      `<circle class="chart-dot" cx="${px(i).toFixed(1)}" cy="${py(v).toFixed(1)}" r="${i === data.length - 1 ? 4.5 : 3}"/>`
    ).join("");

    return `<div class="chart-wrap" data-chart>
      <svg class="chart-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${esc(o.aria || "Graphique")}">
        <defs><linearGradient id="lcg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#b88a44" stop-opacity="0.22"/>
          <stop offset="1" stop-color="#b88a44" stop-opacity="0"/>
        </linearGradient></defs>
        ${grid}
        <path d="${area}" fill="url(#lcg)"/>
        <polyline class="chart-line" points="${pts.join(" ")}"/>
        ${dots}
        <line class="chart-cursor u-hidden" data-cursor y1="${P.t}" y2="${P.t + ih}"/>
        ${labels}
        ${hits}
      </svg>
      <div class="chart-tip u-hidden" data-tipbox></div>
    </div>`;
  }

  function regionBars() {
    return `<div class="panel__body">
      <div class="legend" style="margin-bottom:6px">
        <span class="legend__item"><i class="legend__swatch" style="--sw:var(--green)"></i>Conforme</span>
        <span class="legend__item"><i class="legend__swatch" style="--sw:var(--amber)"></i>À surveiller</span>
        <span class="legend__item"><i class="legend__swatch" style="--sw:var(--red)"></i>Non conforme</span>
      </div>
      ${REGION_PERF.map((r) => `<div class="rbar">
        <div class="rbar__head">
          <span class="rbar__name">${esc(r.name)}</span>
          <span class="rbar__count">${r.audits} audits</span>
          <span class="rbar__value">${r.value} %</span>
        </div>
        <div class="rbar__track">
          <span class="rbar__seg rbar__seg--ok" style="width:${r.ok}%"></span>
          <span class="rbar__seg rbar__seg--watch" style="width:${r.watch}%"></span>
          <span class="rbar__seg rbar__seg--ko" style="width:${r.ko}%"></span>
        </div>
      </div>`).join("")}
    </div>`;
  }

  /* ======================================================================
     6. ÉCRAN 1 — Tableau de bord
     ====================================================================== */

  function dashboardKpis() {
    const mult = state.dash.region === "Monde" ? 1 : 0.42;
    const cards = [
      {
        name: "Taux de conformité", value: `92<sup>%</sup>`, icon: "shield",
        color: "var(--green)", soft: "var(--green-50)",
        delta: "3,6 pts", deltaUp: true, deltaTone: "good",
        tip: "Part des critères d'audit jugés conformes sur la période sélectionnée.",
        spark: [82, 84, 83, 86, 88, 87, 90, 92]
      },
      {
        name: "Magasins avec alerte critique", value: String(Math.round(47 * mult)), icon: "alert",
        color: "var(--red)", soft: "var(--red-50)",
        delta: "8", deltaUp: true, deltaTone: "bad",
        tip: "Magasins présentant au moins une anomalie de niveau critique non résolue.",
        spark: [31, 34, 36, 33, 39, 42, 44, 47]
      },
      {
        name: "Ruptures de stock", value: `6,3<sup>%</sup>`, icon: "box",
        color: "var(--gold)", soft: "var(--gold-50)",
        delta: "1,2 pts", deltaUp: false, deltaTone: "good",
        tip: "Part des références auditées constatées en rupture en linéaire.",
        spark: [8.1, 7.9, 7.6, 7.4, 7, 6.8, 6.5, 6.3]
      },
      {
        name: "Testeurs manquants", value: String(Math.round(83 * mult)), icon: "droplet",
        color: "var(--blue)", soft: "var(--blue-50)",
        delta: "12", deltaUp: true, deltaTone: "bad",
        tip: "Testeurs absents ou vides constatés sur les points de vente audités.",
        spark: [58, 61, 65, 63, 70, 74, 79, 83]
      }
    ];
    return cards.map(kpiCard).join("");
  }

  function pageDashboard() {
    const labels = COMPLIANCE_SERIES.map((_, i) => {
      const d = new Date(2024, 4, 12 + i * 2);
      return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
    });

    return `<div class="page">
      <div class="page-head">
        <div class="page-head__text">
          <h1 class="page-title">Tableau de bord global</h1>
          <p class="page-sub">Vue consolidée de la performance du réseau Travel Retail.</p>
        </div>
        <div class="page-head__actions">
          <button class="btn btn--sm" data-action="toast" data-msg="Rapport programmé|Une synthèse hebdomadaire sera envoyée chaque lundi.">
            ${ic("bell")}S'abonner
          </button>
          <button class="btn btn--sm btn--primary" data-action="export" data-fmt="PDF">
            ${ic("download")}Exporter la vue
          </button>
        </div>
      </div>

      <div class="filterbar">
        <span class="filterbar__label">${ic("filter", "icon icon--sm")}Filtres</span>
        ${dropdown("dash-region", "Région", state.dash.region, ["Monde", ...REGIONS], { set: state.dash.region !== "Monde" })}
        ${dropdown("dash-period", "Période", state.dash.period, FILTER_OPTIONS["Période"], { set: state.dash.period !== "30 derniers jours" })}
        ${dropdown("dash-retailer", "Enseigne", state.dash.retailer, ["Toutes", ...RETAILERS], { set: state.dash.retailer !== "Toutes" })}
        <div class="filterbar__spacer"></div>
        <span class="badge badge--gold">${ic("scan", "icon icon--sm")}1 470 audits consolidés</span>
        <button class="btn btn--sm btn--ghost" data-action="reset-dash">${ic("refresh")}Réinitialiser</button>
      </div>

      <div class="grid grid--kpi">${dashboardKpis()}</div>

      <div class="grid grid--charts mt-18">
        ${panel("Évolution de la conformité", lineChart(COMPLIANCE_SERIES, {
          labels, min: 60, max: 100, aria: "Évolution du taux de conformité sur 30 jours"
        }) + `<div class="panel__foot chart-foot">
          ${[
            ["Moyenne période", "82,6 %", "var(--ink-900)"],
            ["Point bas", "68 % · 12 mai", "var(--red)"],
            ["Point haut", "92 % · 7 juin", "var(--green)"],
            ["Objectif Groupe", "90 %", "var(--gold-600)"]
          ].map(([k, v, c]) => `<span class="chart-foot__stat">
              <span class="chart-foot__label">${k}</span>
              <b style="color:${c}">${v}</b>
            </span>`).join("")}
        </div>`, {
          sub: "Taux de conformité moyen · 30 derniers jours",
          actions: `<span class="badge badge--low">${ic("trend", "icon icon--sm")}+24 pts sur la période</span>`
        })}
        ${panel("Conformité par région", regionBars(), { sub: "Répartition des critères audités" })}
      </div>

      <div class="grid grid--split mt-18">
        ${panel("Problèmes critiques récurrents", `
          <div class="panel__body panel__body--flush tbl-scroll">
            <table class="tbl tbl--dense">
              <thead><tr>
                <th>Problème</th><th class="num">Occurrences</th><th class="num">% des audits</th>
                <th class="num">Tendance</th><th>Impact</th>
              </tr></thead>
              <tbody>
                ${RECURRING.map((row) => `<tr>
                  <td class="cell-strong">${esc(row.issue)}</td>
                  <td class="num">${nf(row.n)}</td>
                  <td class="num">${esc(row.pct)}</td>
                  <td class="num">${trend(row.trend)}</td>
                  <td>${statusBadge(row.impact, true)}</td>
                </tr>`).join("")}
              </tbody>
            </table>
          </div>
          <div class="panel__foot" style="display:flex;align-items:center;gap:10px;font-size:12px;color:var(--ink-500)">
            ${ic("info", "icon icon--sm")}1 006 occurrences sur la période — 62 % concentrées sur 5 aéroports.
            <button class="btn btn--sm" style="margin-left:auto" data-action="export" data-fmt="Analyse des anomalies">${ic("download")}Exporter l'analyse</button>
          </div>`, {
          sub: "Agrégé sur 1 470 audits",
          actions: `<button class="link-btn" data-action="go" data-page="audits">Voir le détail ${ic("arrow-right", "icon icon--sm")}</button>`
        })}

        ${panel("Top aéroports – Impact", `
          <div class="panel__body panel__body--flush">
            ${TOP_AIRPORTS.map((a, i) => `<button type="button" class="list-row" data-action="airport" data-code="${a.code}">
              <span class="list-row__rank">${String(i + 1).padStart(2, "0")}</span>
              <span class="list-row__code">${a.code}</span>
              <span class="list-row__main">
                <b>${esc(a.name)}</b>
                <span>${esc(a.country)}</span>
              </span>
              ${statusBadge(a.level, true)}
              <span class="list-row__impact">
                <span class="impact-val">${a.impact}</span>
                <span class="impact-bar"><span style="width:${a.impact}%;--ib:${a.impact > 75 ? "var(--red)" : a.impact > 60 ? "#e0821f" : "var(--amber)"}"></span></span>
              </span>
              ${ic("chevron-right", "icon icon--sm list-row__chev")}
            </button>`).join("")}
          </div>`, {
          sub: "Score d'impact opérationnel",
          actions: `<span class="badge badge--neutral">15 aéroports suivis</span>`
        })}
      </div>

      <div class="grid grid--split mt-18">
        ${panel("Audits récents", `
          <div class="panel__body panel__body--flush">
            ${RECENT_AUDITS.map((a) => {
              const audit = AUDITS.find((x) => x.airport.code === a.code) || AUDITS[0];
              return `<button type="button" class="list-row" data-action="open-audit" data-id="${audit.id}">
                <span class="list-row__code">${a.code}</span>
                <span class="list-row__main">
                  <b>${esc(a.label)}</b>
                  <span>${esc(audit.auditor)} · ${fmtDate(audit.date)}</span>
                </span>
                ${scoreCell(a.score)}
                ${statusBadge(statusFromScore(a.score), true)}
                ${ic("chevron-right", "icon icon--sm list-row__chev")}
              </button>`;
            }).join("")}
          </div>`, {
          sub: "Derniers rapports intégrés",
          actions: `<button class="link-btn" data-action="go" data-page="audits">Tous les audits ${ic("arrow-right", "icon icon--sm")}</button>`
        })}

        ${panel("Alertes récentes", `
          <div class="panel__body panel__body--flush">
            ${ALERTS.map((a) => {
              const tone = a.tone === "critical" ? "var(--red)" : a.tone === "high" ? "#e0821f" : "var(--amber)";
              const soft = a.tone === "critical" ? "var(--red-50)" : a.tone === "high" ? "#fdf1e4" : "var(--amber-50)";
              return `<button type="button" class="alert-row" data-action="airport" data-code="${a.code}">
                <span class="alert-row__ico" style="--tone:${tone};--soft:${soft}">${ic(a.icon)}</span>
                <span class="alert-row__body">
                  <span class="alert-row__title"><b>${esc(a.title)}</b></span>
                  <span class="alert-row__loc">${esc(a.loc)}</span>
                </span>
                <span class="alert-row__time">${esc(a.time)}</span>
              </button>`;
            }).join("")}
          </div>`, {
          sub: "Flux temps réel",
          actions: `<span class="badge badge--critical">3 non traitées</span>`
        })}
      </div>
    </div>`;
  }

  /* ======================================================================
     7. ÉCRAN 2 — Exploration des audits
     ====================================================================== */

  function matchesFilters(a) {
    const f = state.filters;
    if (isSet(f["Région"]) && a.region !== f["Région"]) return false;
    if (isSet(f["Pays"]) && a.country !== f["Pays"]) return false;
    if (isSet(f["Enseigne"]) && a.retailer !== f["Enseigne"]) return false;
    if (isSet(f["Aéroport"]) && `${a.airport.name} (${a.airport.code})` !== f["Aéroport"]) return false;
    if (isSet(f["Produit"]) && a.category !== f["Produit"]) return false;
    if (isSet(f["Statut"]) && a.status !== f["Statut"]) return false;
    if (isSet(f["Testeur"]) && a.tester !== f["Testeur"]) return false;
    if (isSet(f["Rupture produit"]) && a.stockout !== f["Rupture produit"]) return false;
    if (isSet(f["Conformité"]) && a.compliance !== f["Conformité"]) return false;
    if (f["Période"] === "7 derniers jours" && a.date < new Date(2024, 5, 3)) return false;
    return true;
  }

  function filteredAudits() {
    const rows = AUDITS.filter(matchesFilters);
    const { key, dir } = state.sort;
    const sign = dir === "asc" ? 1 : -1;
    rows.sort((a, b) => {
      let x, y;
      if (key === "date") { x = a.date.getTime(); y = b.date.getTime(); }
      else if (key === "score") { x = a.score; y = b.score; }
      else if (key === "anomalies") { x = a.anomalies; y = b.anomalies; }
      else { x = String(a[key] ?? "").toLowerCase(); y = String(b[key] ?? "").toLowerCase(); }
      return x < y ? -sign : x > y ? sign : 0;
    });
    return rows;
  }

  function activeChips() {
    const items = [];
    Object.keys(state.filters).forEach((k) => {
      const v = state.filters[k];
      if (isSet(v)) items.push({ k, v });
    });
    return items;
  }

  function summaryStats(rows) {
    const n = rows.length;
    const avg = n ? Math.round(rows.reduce((s, a) => s + a.score, 0) / n) : 0;
    const conf = n ? Math.round((rows.filter((a) => a.compliance === "Conforme").length / n) * 100) : 0;
    const crit = rows.filter((a) => a.status === "Critique").length;
    const rup = rows.filter((a) => a.stockout === "Oui").length;
    const test = rows.filter((a) => a.tester === "Manquant").length;
    return { n, avg, conf, crit, rup, test };
  }

  function sortableTh(key, label, extra) {
    const on = state.sort.key === key;
    return `<th class="is-sortable${on ? " is-sorted" : ""}${extra ? " " + extra : ""}" data-sort="${key}">
      ${esc(label)}<span class="sort-ind">${state.sort.dir === "asc" ? "▲" : "▼"}</span></th>`;
  }

  function thumbStrip(audit) {
    const n = Math.min(2, audit.photos);
    let out = `<span class="thumbs">`;
    for (let i = 0; i < n; i++) {
      out += `<span class="thumb-mini">${sceneSvg(parseInt(audit.id.slice(4), 10) + i, {})}</span>`;
    }
    if (audit.photos > n) out += `<span class="thumb-more">+${audit.photos - n}</span>`;
    return out + `</span>`;
  }

  function pager(total) {
    const pages = Math.max(1, Math.ceil(total / state.perPage));
    const cur = clamp(state.pageNum, 1, pages);
    const from = total === 0 ? 0 : (cur - 1) * state.perPage + 1;
    const to = Math.min(total, cur * state.perPage);

    const nums = [];
    const push = (p) => nums.push(`<button class="pg${p === cur ? " is-active" : ""}" data-page-num="${p}">${p}</button>`);
    if (pages <= 7) {
      for (let p = 1; p <= pages; p++) push(p);
    } else {
      push(1);
      if (cur > 3) nums.push(`<span class="pg pg--dots">…</span>`);
      for (let p = Math.max(2, cur - 1); p <= Math.min(pages - 1, cur + 1); p++) push(p);
      if (cur < pages - 2) nums.push(`<span class="pg pg--dots">…</span>`);
      push(pages);
    }

    return `<div class="pager">
      <span class="pager__info">${from}–${to} sur ${nf(total)} audits</span>
      <span class="pager__nav">
        <button class="pg" data-page-num="${cur - 1}" ${cur === 1 ? "disabled" : ""}>${ic("chevron-left", "icon icon--sm")}</button>
        ${nums.join("")}
        <button class="pg" data-page-num="${cur + 1}" ${cur === pages ? "disabled" : ""}>${ic("chevron-right", "icon icon--sm")}</button>
      </span>
    </div>`;
  }

  function pageAudits() {
    const rows = filteredAudits();
    const s = summaryStats(rows);
    const pages = Math.max(1, Math.ceil(rows.length / state.perPage));
    state.pageNum = clamp(state.pageNum, 1, pages);
    const slice = rows.slice((state.pageNum - 1) * state.perPage, state.pageNum * state.perPage);
    const chips = activeChips();

    const filterKeys1 = ["Région", "Pays", "Enseigne", "Aéroport", "Magasin"];
    const filterKeys2 = ["Produit", "Période", "Statut", "Testeur", "Rupture produit", "Conformité"];

    const field = (k) => `<div class="field">
      <label class="field__label">${esc(k)}</label>
      ${dropdown("f-" + k, k, state.filters[k], FILTER_OPTIONS[k], { hideKey: true, set: isSet(state.filters[k]) })}
    </div>`;

    return `<div class="page">
      <div class="page-head">
        <div class="page-head__text">
          <h1 class="page-title">Exploration des audits</h1>
          <p class="page-sub">Filtrez, croisez et analysez les audits terrain.</p>
        </div>
        <div class="page-head__actions">
          ${dropdown("saved-views", "Vues enregistrées", state.savedView || "Vues enregistrées", SAVED_VIEWS, {
            hideKey: true, right: true, head: "Vues partagées", set: !!state.savedView
          })}
          <button class="btn btn--sm btn--gold" data-action="save-view">${ic("save")}Enregistrer la vue</button>
        </div>
      </div>

      <div class="filter-block">
        <div class="filter-block__head">
          <span class="filterbar__label">${ic("filter", "icon icon--sm")}Filtres avancés</span>
          <span class="badge badge--neutral">${chips.length} actif${chips.length > 1 ? "s" : ""}</span>
        </div>

        <div class="filter-grid">${filterKeys1.map(field).join("")}</div>
        <div class="filter-grid" style="margin-top:10px">${filterKeys2.map(field).join("")}</div>

        <div class="filter-block__divider"></div>

        <div class="chips">
          <span class="chips__label">Filtres actifs</span>
          ${chips.length
            ? chips.map((c) => `<span class="chip"><b>${esc(c.k)}</b> : ${esc(c.v)}
                <button class="chip__x" data-action="chip-remove" data-key="${esc(c.k)}" aria-label="Retirer">${ic("x")}</button>
              </span>`).join("")
            : `<span class="chips__empty">Aucun filtre appliqué — l'ensemble du réseau est affiché.</span>`}
          <button class="chips__reset" data-action="reset-filters">${ic("refresh", "icon icon--sm")}Réinitialiser tous les filtres</button>
        </div>
      </div>

      <div class="grid grid--mini">
        ${miniKpi("Audits trouvés", nf(s.n), "var(--ink-900)")}
        ${miniKpi("Score moyen", s.avg + " %", "var(--gold)")}
        ${miniKpi("Audits conformes", s.conf + " %", "var(--green)")}
        ${miniKpi("Audits critiques", nf(s.crit), "var(--red)")}
        ${miniKpi("Ruptures détectées", nf(s.rup), "#e0821f")}
        ${miniKpi("Testeurs manquants", nf(s.test), "var(--blue)")}
      </div>

      <section class="panel mt-18">
        <header class="panel__head">
          <div>
            <div class="panel__title">${nf(rows.length)} audits trouvés</div>
            <div class="panel__sub">${state.selected.size} sélectionné${state.selected.size > 1 ? "s" : ""}</div>
          </div>
          <div class="panel__actions">
            ${dropdown("sort-dd", "Trier par", sortLabel(), [
              "Date récent → ancien", "Date ancien → récent", "Score croissant", "Score décroissant", "Anomalies décroissant"
            ], { hideKey: false, right: true })}
            <button class="btn btn--sm" data-action="export" data-fmt="CSV">${ic("download")}Exporter CSV</button>
            <button class="btn btn--sm" data-action="export" data-fmt="Excel">${ic("download")}Exporter Excel</button>
          </div>
        </header>

        <div class="panel__body panel__body--flush tbl-scroll">
          <table class="tbl tbl--clickable">
            <thead><tr>
              <th class="col-check"><input type="checkbox" class="cbx" data-action="select-all" ${slice.length && slice.every((a) => state.selected.has(a.id)) ? "checked" : ""}></th>
              ${sortableTh("date", "Date")}
              ${sortableTh("region", "Région")}
              ${sortableTh("country", "Pays")}
              ${sortableTh("airport", "Aéroport")}
              <th>Magasin</th>
              <th>Produit concerné</th>
              ${sortableTh("score", "Score")}
              ${sortableTh("anomalies", "Anom.", "num")}
              <th>Statut</th>
              <th>Photos</th>
              <th class="col-action">Action</th>
            </tr></thead>
            <tbody>
              ${slice.length ? slice.map((a) => `<tr data-action="open-audit" data-id="${a.id}" class="${state.selected.has(a.id) ? "is-selected" : ""}">
                <td class="col-check"><input type="checkbox" class="cbx" data-action="select-row" data-id="${a.id}" ${state.selected.has(a.id) ? "checked" : ""}></td>
                <td class="cell-strong nowrap">${fmtDate(a.date)}<span class="cell-sub">${fmtTime(a.date)}</span></td>
                <td>${esc(a.region)}</td>
                <td>${esc(a.country)}</td>
                <td class="cell-strong nowrap">${esc(a.airport.name)}<span class="cell-sub">${a.airport.code}</span></td>
                <td><span class="cell-trunc" title="${esc(a.store)}">${esc(a.store)}</span><span class="cell-sub cell-trunc">${esc(a.retailer)}</span></td>
                <td><span class="cell-trunc" title="${esc(a.product.label)}">${esc(a.product.label)}</span><span class="cell-sub">${esc(a.category)}</span></td>
                <td class="nowrap">${scoreBadge(a.score)}</td>
                <td class="num">${a.anomalies}</td>
                <td>${statusBadge(a.status, true)}</td>
                <td>${thumbStrip(a)}</td>
                <td class="col-action"><button class="btn btn--sm" data-action="open-audit" data-id="${a.id}">${ic("eye")}Voir</button></td>
              </tr>`).join("")
              : `<tr><td colspan="12">
                  <div class="empty">
                    <span class="empty__ico">${ic("search", "icon icon--lg")}</span>
                    <b>Aucun audit ne correspond à ces critères</b>
                    <span>Élargissez la période ou retirez un filtre pour afficher davantage de résultats.</span>
                    <button class="btn btn--sm" style="margin-top:12px" data-action="reset-filters">${ic("refresh")}Réinitialiser les filtres</button>
                  </div></td></tr>`}
            </tbody>
          </table>
        </div>
        ${pager(rows.length)}
      </section>
    </div>`;
  }

  function sortLabel() {
    const { key, dir } = state.sort;
    if (key === "date") return dir === "desc" ? "Date récent → ancien" : "Date ancien → récent";
    if (key === "score") return dir === "asc" ? "Score croissant" : "Score décroissant";
    if (key === "anomalies") return "Anomalies décroissant";
    return "Date récent → ancien";
  }

  function applySortLabel(v) {
    if (v === "Date récent → ancien") state.sort = { key: "date", dir: "desc" };
    else if (v === "Date ancien → récent") state.sort = { key: "date", dir: "asc" };
    else if (v === "Score croissant") state.sort = { key: "score", dir: "asc" };
    else if (v === "Score décroissant") state.sort = { key: "score", dir: "desc" };
    else if (v === "Anomalies décroissant") state.sort = { key: "anomalies", dir: "desc" };
  }

  /* ======================================================================
     8. ÉCRAN 3 — Détail d'audit
     ====================================================================== */

  const AUDIT_CATEGORIES = [
    {
      key: "Stock", icon: "box", ok: 3, watch: 1, ko: 2, total: 12, done: 6, score: 50,
      criteria: [
        { name: "Produit disponible en linéaire", st: "ko", note: "Dior Sauvage 100 ml absent" },
        { name: "Quantité suffisante (≥ 6 facings)", st: "watch", note: "3 facings constatés" },
        { name: "Prix affiché et lisible", st: "ok", note: "Conforme" },
        { name: "Réassort disponible en réserve", st: "ko", note: "Aucun stock arrière" }
      ]
    },
    {
      key: "Testeurs", icon: "droplet", ok: 2, watch: 1, ko: 2, total: 5, done: 2, score: 40,
      criteria: [
        { name: "Testeur présent sur le linéaire", st: "ko", note: "Absent depuis la visite précédente" },
        { name: "Testeur rempli (> 30 %)", st: "ko", note: "Non applicable" },
        { name: "Testeur propre et étiqueté", st: "watch", note: "Étiquette décollée" },
        { name: "Touches à sentir disponibles", st: "ok", note: "Conforme" }
      ]
    },
    {
      key: "Merchandising", icon: "layout", ok: 4, watch: 3, ko: 3, total: 10, done: 4, score: 40,
      criteria: [
        { name: "Respect du planogramme marque", st: "ko", note: "Implantation modifiée" },
        { name: "PLV en place et à jour", st: "watch", note: "Campagne Q1 encore affichée" },
        { name: "Vitrine conforme au guideline", st: "ok", note: "Conforme" },
        { name: "Zone premium respectée", st: "ko", note: "Concurrent en tête de gondole" }
      ]
    },
    {
      key: "Signalétique", icon: "flag", ok: 3, watch: 1, ko: 1, total: 5, done: 3, score: 60,
      criteria: [
        { name: "Signalétique promotionnelle affichée", st: "ok", note: "Conforme" },
        { name: "Étiquetage prix complet", st: "ko", note: "2 références sans étiquette" },
        { name: "Mentions légales visibles", st: "ok", note: "Conforme" }
      ]
    }
  ];

  const CRIT_MARK = { ok: "✓", watch: "!", ko: "×" };

  function currentAudit() {
    return AUDITS.find((a) => a.id === state.auditId) || AUDITS[0];
  }

  function photosFor(audit) {
    const base = parseInt(audit.id.slice(4), 10);
    return PHOTO_SET.map((p, i) => ({ ...p, seed: base * 13 + i, idx: i }));
  }

  function pageAuditDetail() {
    const a = currentAudit();
    const photos = photosFor(a);
    const delta = a.score - a.prev;
    const ok = Math.round((a.score / 100) * 40);
    const ko = Math.round(((100 - a.score) / 100) * 40 * 0.64);
    const watch = 40 - ok - ko;
    const pc = (v) => Math.round((v / 40) * 100);

    const history = [
      { date: fmtDate(a.date), score: a.score, d: delta, cur: true },
      { date: "20 avr. 2024", score: a.prev, d: -2 },
      { date: "15 mars 2024", score: clamp(a.prev + 2, 20, 99), d: 6 },
      { date: "12 févr. 2024", score: clamp(a.prev - 4, 20, 99), d: 4 }
    ];

    return `<div class="page">
      <nav class="breadcrumb" aria-label="Fil d'ariane">
        <button data-action="go" data-page="audits">Audits</button>
        ${ic("chevron-right")}
        <button data-action="airport" data-code="${a.airport.code}">${esc(a.airport.name)}</button>
        ${ic("chevron-right")}
        <button data-action="go" data-page="audits">${esc(a.terminal)}</button>
        ${ic("chevron-right")}
        <b>${esc(a.store.split("–").pop().trim())}</b>
      </nav>

      <div class="page-head">
        <div class="page-head__text">
          <h1 class="page-title">Audit – ${esc(a.airport.name)} (${a.airport.code}) / ${esc(a.terminal)}</h1>
          <p class="page-sub">${esc(a.store)} · Référence ${a.id} · ${esc(a.retailer)}</p>
        </div>
        <div class="page-head__actions">
          <button class="btn btn--sm btn--icon" data-action="star" data-tip="Ajouter aux favoris">${ic("star")}</button>
          <button class="btn btn--sm btn--icon" data-action="toast" data-msg="Bientôt disponible|Partage, duplication et affectation d'action corrective." data-tip="Plus d'actions">${ic("more")}</button>
          <button class="btn btn--sm" data-action="export" data-fmt="Médias">${ic("download")}Télécharger les médias</button>
          <button class="btn btn--sm btn--primary" data-action="export" data-fmt="Rapport PDF">${ic("file")}Exporter le rapport</button>
        </div>
      </div>

      <div class="meta-strip">
        <div class="meta-cell">
          <div class="meta-cell__label">Date de visite</div>
          <div class="meta-cell__value">${ic("calendar", "icon icon--sm")}${fmtDate(a.date, true)} – ${fmtTime(a.date)}</div>
        </div>
        <div class="meta-cell">
          <div class="meta-cell__label">Auditeur</div>
          <div class="meta-cell__value"><span class="avatar avatar--sm">${initials(a.auditor)}</span>${esc(a.auditor)}</div>
        </div>
        <div class="meta-cell">
          <div class="meta-cell__label">Campagne</div>
          <div class="meta-cell__value">${ic("target", "icon icon--sm")}Campagne Q2 2024 – Parfums &amp; Cosmétiques</div>
        </div>
        <div class="meta-cell">
          <div class="meta-cell__label">Score global</div>
          <div class="meta-cell__value">${scoreBadge(a.score)}</div>
        </div>
        <div class="meta-cell">
          <div class="meta-cell__label">Statut</div>
          <div class="meta-cell__value">${statusBadge(a.status)}</div>
        </div>
      </div>

      <div class="grid grid--split">
        ${panel("Synthèse de l'audit", `
          <div class="score-hero">
            <div>
              ${ring(a.score, 132, 11)}
            </div>
            <div class="score-hero__side">
              <span class="score-hero__delta">${ic(delta < 0 ? "arrow-down" : "arrow-up")}${delta > 0 ? "+" : ""}${delta} pts vs dernière visite</span>
              <p class="score-hero__cap">Score global calculé sur 40 critères pondérés du référentiel Groupe.</p>
              <div class="issue-tags">
                ${a.issues.map((i) => badge(i, "critical", true)).join("")}
              </div>
            </div>
            <div class="score-hero__side">
              <div class="dist">
                <div class="dist__bar">
                  <span class="dist__seg" style="width:${pc(ok)}%;background:var(--green)"></span>
                  <span class="dist__seg" style="width:${pc(watch)}%;background:var(--amber)"></span>
                  <span class="dist__seg" style="width:${pc(ko)}%;background:var(--red)"></span>
                </div>
                <div class="dist__row"><i class="dist__swatch" style="--sw:var(--green)"></i>Conforme <span class="pct">${pc(ok)} %</span><b>${ok}</b></div>
                <div class="dist__row"><i class="dist__swatch" style="--sw:var(--amber)"></i>À surveiller <span class="pct">${pc(watch)} %</span><b>${watch}</b></div>
                <div class="dist__row"><i class="dist__swatch" style="--sw:var(--red)"></i>Non conforme <span class="pct">${pc(ko)} %</span><b>${ko}</b></div>
              </div>
            </div>
          </div>`, { sub: "Répartition des critères évalués" })}

        ${panel("Historique des visites", `
          <div class="timeline">
            ${history.map((h) => `<div class="tl-item${h.cur ? " is-current" : ""}">
              <span class="tl-item__dot" style="--dot:${scoreColor(h.score)}"><i></i></span>
              <span class="tl-item__body">
                <span class="tl-item__date">${esc(h.date)}</span>
                <span class="tl-item__score">Score ${h.score} %</span>
                <span class="tl-item__spark">${sparkline([h.score - h.d, h.score - h.d / 2, h.score], scoreColor(h.score), 90, 22)}</span>
                ${trend(h.d, true)}
              </span>
            </div>`).join("")}
          </div>`, {
          sub: "4 dernières campagnes",
          actions: `<button class="link-btn" data-action="toast" data-msg="Historique complet|12 visites archivées depuis janvier 2023.">Tout l'historique</button>`
        })}
      </div>

      <section class="panel mt-18">
        <header class="panel__head">
          <div>
            <div class="panel__title">Catégories auditées</div>
            <div class="panel__sub">Cliquez sur une catégorie pour afficher les critères détaillés</div>
          </div>
          <div class="panel__actions">
            <button class="btn btn--sm btn--ghost" data-action="expand-all">${ic("chevron-down")}Tout déplier</button>
          </div>
        </header>
        <div class="panel__body panel__body--flush">
          ${AUDIT_CATEGORIES.map((c) => {
            const open = state.openAcc.has(c.key);
            return `<div class="acc${open ? " is-open" : ""}">
              <button type="button" class="acc__head" data-action="acc" data-key="${c.key}">
                ${ic("chevron-right", "icon icon--sm acc__chev")}
                <span class="acc__ico">${ic(c.icon)}</span>
                <span class="acc__name">
                  <b>${esc(c.key)}</b>
                  <span>${c.done} / ${c.total} critères conformes</span>
                </span>
                <span class="acc__stats">
                  <span class="pill-stat pill-stat--ok">${c.ok} conformes</span>
                  <span class="pill-stat pill-stat--watch">${c.watch} à surveiller</span>
                  <span class="pill-stat pill-stat--ko">${c.ko} non conformes</span>
                </span>
                <span class="acc__score">${scoreBadge(c.score)}</span>
              </button>
              <div class="acc__panel">
                ${c.criteria.map((cr) => `<div class="crit">
                  <span class="crit__mark crit__mark--${cr.st}">${CRIT_MARK[cr.st]}</span>
                  <span class="crit__name">${esc(cr.name)}</span>
                  <span class="crit__note">${esc(cr.note)}</span>
                </div>`).join("")}
              </div>
            </div>`;
          }).join("")}

          <div class="acc${state.openAcc.has("Commentaires") ? " is-open" : ""}">
            <button type="button" class="acc__head" data-action="acc" data-key="Commentaires">
              ${ic("chevron-right", "icon icon--sm acc__chev")}
              <span class="acc__ico">${ic("inbox")}</span>
              <span class="acc__name">
                <b>Commentaires</b>
                <span>1 commentaire de l'auditeur</span>
              </span>
              <span class="acc__stats"><span class="pill-stat">1 note</span></span>
              <span class="acc__score"><span class="link-btn">Voir le commentaire</span></span>
            </button>
            <div class="acc__panel">
              <div class="comment-box">
                <div class="comment-box__head">
                  <span class="avatar avatar--sm">${initials(a.auditor)}</span>
                  <b>${esc(a.auditor)}</b>
                  <span>${fmtDate(a.date)} – ${fmtTime(a.date)}</span>
                </div>
                <p>« Le linéaire parfums homme présente une rupture visible sur la référence phare depuis au moins deux jours selon l'équipe en boutique. Aucun testeur n'était disponible sur la zone premium au moment de la visite. Le planogramme a été modifié localement pour accueillir une opération concurrente en tête de gondole. Réassort annoncé sous 72 h par le responsable de boutique. »</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="panel mt-18">
        <header class="panel__head">
          <div>
            <div class="panel__title">Photos justificatives (${photos.length})</div>
            <div class="panel__sub">Prises entre 09:12 et 09:20 · géolocalisées et horodatées</div>
          </div>
          <div class="panel__actions">
            <button class="btn btn--sm" data-action="export" data-fmt="ZIP photos">${ic("download")}Télécharger l'archive</button>
          </div>
        </header>
        <div class="gallery">
          ${photos.map((p) => `<button type="button" class="shot" data-action="lightbox" data-idx="${p.idx}">
            <span class="shot__img">
              <span class="shot__idx">${String(p.idx + 1).padStart(2, "0")}</span>
              ${p.flag ? `<span class="shot__flag">${statusBadge(p.flag, true)}</span>` : ""}
              ${sceneSvg(p.seed, { gapRow: p.idx % 3 === 0 ? 1 : null, alt: p.cap })}
              <span class="shot__zoom">${ic("zoom", "icon icon--lg")}</span>
            </span>
            <span class="shot__cap">
              <b>${esc(p.cap)}</b>
              <span>${esc(p.time)} · ${esc(a.terminal)}</span>
            </span>
          </button>`).join("")}
        </div>
      </section>
    </div>`;
  }

  function initials(name) {
    return name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
  }

  /* ======================================================================
     9. ÉCRAN 4 — Import & Exports
     ====================================================================== */

  const IMPORT_STEPS = ["Déposer les fichiers", "Validation", "Traitement", "Rapport d'import"];

  function importSteps(active) {
    return `<div class="steps">
      ${IMPORT_STEPS.map((s, i) => {
        const cls = i < active ? "is-done" : i === active ? "is-active" : "";
        return `<span class="step ${cls}">
            <span class="step__num">${i < active ? "✓" : i + 1}</span>
            <span class="step__label">${esc(s)}</span>
          </span>${i < IMPORT_STEPS.length - 1 ? `<span class="step__line${i < active ? " is-done" : ""}"></span>` : ""}`;
      }).join("")}
    </div>`;
  }

  function statusBadgeImport(st) {
    if (st === "Terminé") return badge("Terminé", "low", true);
    if (st === "Partiel") return badge("Partiel", "moderate", true);
    return badge("Échoué", "critical", true);
  }

  function pageImports() {
    return `<div class="page">
      <div class="page-head">
        <div class="page-head__text">
          <h1 class="page-title">Import &amp; Exports</h1>
          <p class="page-sub">Centralisez les données d'audit et exportez les analyses opérationnelles.</p>
        </div>
        <div class="page-head__actions">
          <button class="btn btn--sm" data-action="toast" data-msg="Connecteur|Un connecteur SFTP planifié peut alimenter la plateforme chaque nuit.">${ic("refresh")}Import planifié</button>
          <button class="btn btn--sm btn--primary" data-action="pick-file" data-fmt="CSV">${ic("upload")}Nouvel import</button>
        </div>
      </div>

      <div class="grid grid--split">
        <section class="panel">
          <header class="panel__head">
            <div>
              <div class="panel__title">Importer des audits</div>
              <div class="panel__sub">CSV, XLSX ou archive photos — 50 Mo maximum par fichier</div>
            </div>
            <div class="panel__actions"><span class="badge badge--info">${ic("shield", "icon icon--sm")}Contrôle d'intégrité</span></div>
          </header>
          <div class="panel__body">
            <div id="importSteps">${importSteps(0)}</div>

            <div class="dropzone" id="dropzone">
              <div class="dropzone__idle">
                <span class="dropzone__ico">${ic("upload")}</span>
                <div class="dropzone__title">Glissez-déposez vos fichiers ici</div>
                <div class="dropzone__sub">ou sélectionnez un fichier sur votre ordinateur</div>
                <div class="dropzone__formats">
                  <span class="fmt">CSV</span><span class="fmt">XLSX</span><span class="fmt">ZIP PHOTOS</span>
                </div>
                <div class="dropzone__actions">
                  <button class="btn btn--sm" data-action="pick-file" data-fmt="CSV">${ic("file")}Importer un CSV</button>
                  <button class="btn btn--sm" data-action="pick-file" data-fmt="XLSX">${ic("file")}Importer un XLSX</button>
                  <button class="btn btn--sm" data-action="pick-file" data-fmt="ZIP">${ic("image")}Importer un ZIP (photos)</button>
                </div>
              </div>

              <div class="upload-state" id="uploadState">
                <div class="upload-file">
                  <span class="upload-file__ico" id="upIco">CSV</span>
                  <span class="upload-file__meta">
                    <b id="upName">Audits_2024_06_10.csv</b>
                    <span id="upSize">4,2 Mo · 1 271 lignes détectées</span>
                    <span class="upload-bar"><span id="upBar"></span></span>
                  </span>
                  <span class="upload-status" id="upStatus"><i class="spinner"></i>Validation du fichier…</span>
                </div>
              </div>
            </div>

            <div class="stat-tiles">
              <div class="stat-tile">
                <div class="stat-tile__value">1 243</div>
                <div class="stat-tile__label">audits importés</div>
              </div>
              <div class="stat-tile stat-tile--warn">
                <div class="stat-tile__value">28</div>
                <div class="stat-tile__label">lignes rejetées</div>
              </div>
              <div class="stat-tile">
                <div class="stat-tile__value">214</div>
                <div class="stat-tile__label">photos associées</div>
              </div>
            </div>
          </div>
        </section>

        ${panel("Erreurs de validation", `
          <div class="panel__body panel__body--flush">
            ${VALIDATION_ERRORS.map((e) => `<div class="err-row">
              <span class="err-row__bar" style="--tone:${e.tone}"></span>
              <span class="err-row__body"><b>${esc(e.label)}</b><span>${esc(e.desc)}</span></span>
              <span class="err-row__count">${e.n}</span>
            </div>`).join("")}
          </div>
          <div class="panel__foot" style="display:flex;align-items:center;gap:12px">
            <span style="font-size:12.5px;color:var(--ink-600)">Total lignes rejetées</span>
            <b style="margin-left:auto;font-size:15px;color:var(--red-600)">28</b>
            <button class="btn btn--sm" data-action="export" data-fmt="Rapport d'erreurs">${ic("download")}Rapport</button>
          </div>`, { sub: "Import du 10 juin 2024" })}
      </div>

      ${panel("Imports récents", `
        <div class="panel__body panel__body--flush tbl-scroll">
          <table class="tbl tbl--dense">
            <thead><tr>
              <th>Fichier</th><th>Type</th><th>Date</th><th>Statut</th>
              <th class="num">Lignes importées</th><th class="num">Erreurs</th><th>Utilisateur</th><th class="col-action"></th>
            </tr></thead>
            <tbody>
              ${IMPORTS.map((r) => `<tr>
                <td class="cell-strong">${esc(r.file)}</td>
                <td><span class="badge badge--neutral badge--sm">${esc(r.type)}</span></td>
                <td>${esc(r.date)}</td>
                <td>${statusBadgeImport(r.status)}</td>
                <td class="num">${nf(r.rows)}</td>
                <td class="num" style="color:${r.errors > 40 ? "var(--red-600)" : "var(--ink-700)"}">${r.errors}</td>
                <td>${esc(r.user)}</td>
                <td class="col-action"><button class="btn btn--sm btn--ghost" data-action="toast" data-msg="Journal d'import|Détail ligne à ligne de ${esc(r.file)}.">${ic("eye")}</button></td>
              </tr>`).join("")}
            </tbody>
          </table>
        </div>`, { sub: "5 derniers dépôts", actions: `<button class="link-btn" data-action="toast" data-msg="Journal complet|142 imports archivés sur 12 mois.">Tout l'historique</button>` })}

      <div class="grid grid--split mt-18">
        ${panel("Historique des exports", `
          <div class="panel__body panel__body--flush tbl-scroll">
            <table class="tbl tbl--dense">
              <thead><tr><th>Export</th><th>Format</th><th>Périmètre</th><th class="num">Volume</th><th>Statut</th><th class="col-action"></th></tr></thead>
              <tbody>
                ${EXPORTS.map((e) => `<tr>
                  <td class="cell-strong"><span class="cell-trunc" title="${esc(e.name)}">${esc(e.name)}</span><span class="cell-sub">${esc(e.date)}</span></td>
                  <td><span class="badge badge--neutral badge--sm">${esc(e.type)}</span></td>
                  <td>${esc(e.scope)}</td>
                  <td class="num">${esc(e.rows)}</td>
                  <td>${badge(e.status, "low", true)}</td>
                  <td class="col-action">
                    <button class="btn btn--sm" data-action="download" data-name="${esc(e.name)}">${ic("download")}</button>
                  </td>
                </tr>`).join("")}
              </tbody>
            </table>
          </div>`, { sub: "Fichiers générés sur 30 jours" })}

        ${panel("Modèles d'import", `
          <div class="panel__body panel__body--flush">
            ${TEMPLATES.map((t) => `<div class="tmpl-row">
              <span class="tmpl-row__ico">${esc(t.type)}</span>
              <span class="tmpl-row__body"><b>${esc(t.name)}</b><span>${esc(t.desc)}</span></span>
              <button class="btn btn--sm" data-action="download" data-name="${esc(t.name)}">${ic("download")}Télécharger</button>
            </div>`).join("")}
          </div>
          <div class="panel__foot" style="font-size:12px;color:var(--ink-500)">
            ${ic("info", "icon icon--sm")} Les modèles reprennent le référentiel magasins en vigueur au 10 juin 2024.
          </div>`, { sub: "Structures de fichiers attendues" })}
      </div>
    </div>`;
  }

  /* ======================================================================
     10. Écran Réseau
     ====================================================================== */

  function pageNetwork() {
    const regionSel = state.netPath[0];
    const countrySel = state.netPath[1];
    const airportSel = state.netPath[2];
    const ap = AIRPORTS.find((a) => a.code === airportSel) || AIRPORTS[0];

    const tree = REGIONS.map((rg) => {
      const countries = [...new Set(AIRPORTS.filter((a) => a.region === rg).map((a) => a.country))];
      const openR = rg === regionSel;
      return `<div>
        <button class="tree-node${openR ? " is-expanded is-active" : ""}" data-action="net-region" data-v="${esc(rg)}">
          ${ic("chevron-right", "icon icon--sm tree-node__chev")}${ic("globe", "icon icon--sm")}
          <span>${esc(rg)}</span><span class="tree-node__count">${AIRPORTS.filter((a) => a.region === rg).length}</span>
        </button>
        ${openR ? `<div class="tree-children">
          ${countries.map((c) => {
            const openC = c === countrySel;
            const aps = AIRPORTS.filter((a) => a.country === c);
            return `<div>
              <button class="tree-node${openC ? " is-expanded is-active" : ""}" data-action="net-country" data-v="${esc(c)}">
                ${ic("chevron-right", "icon icon--sm tree-node__chev")}${ic("flag", "icon icon--sm")}
                <span>${esc(c)}</span><span class="tree-node__count">${aps.length}</span>
              </button>
              ${openC ? `<div class="tree-children">
                ${aps.map((x) => `<button class="tree-node${x.code === airportSel ? " is-active" : ""}" data-action="net-airport" data-v="${x.code}">
                    ${ic("plane", "icon icon--sm")}<span>${esc(x.name)}</span>
                    <span class="tree-node__count">${x.stores}</span>
                  </button>`).join("")}
              </div>` : ""}
            </div>`;
          }).join("")}
        </div>` : ""}
      </div>`;
    }).join("");

    const stores = ap.terminals.flatMap((t, ti) =>
      [0, 1].map((k) => {
        const r = rng(ap.code.charCodeAt(0) * 31 + ti * 7 + k);
        const score = 48 + Math.floor(r() * 48);
        const audit = AUDITS.find((x) => x.airport.code === ap.code) || AUDITS[0];
        return {
          name: `${t} – Boutique ${String.fromCharCode(65 + ti)}${12 + k * 7}`,
          retailer: ap.retailer,
          score,
          alerts: score < 60 ? 3 + Math.floor(r() * 3) : score < 78 ? 1 + Math.floor(r() * 2) : 0,
          last: `${audit.date.getDate()} ${MONTHS[audit.date.getMonth()]}`,
          id: audit.id
        };
      })
    );

    return `<div class="page">
      <div class="page-head">
        <div class="page-head__text">
          <h1 class="page-title">Réseau</h1>
          <p class="page-sub">Explorez la hiérarchie Région → Pays → Aéroport → Magasin.</p>
        </div>
        <div class="page-head__actions">
          <span class="badge badge--neutral">${AIRPORTS.length} aéroports · ${AIRPORTS.reduce((s, a) => s + a.stores, 0)} magasins</span>
          <button class="btn btn--sm" data-action="export" data-fmt="Référentiel">${ic("download")}Exporter le référentiel</button>
        </div>
      </div>

      <div class="net-layout">
        <section class="panel">
          <header class="panel__head"><div class="panel__title">Hiérarchie</div></header>
          <div class="panel__body panel__body--flush tree scroll-thin" style="max-height:640px;overflow:auto">${tree}</div>
        </section>

        <div>
          <section class="panel" style="margin-bottom:18px">
            <header class="panel__head">
              <div>
                <div class="panel__title">${esc(ap.name)} (${ap.code})</div>
                <div class="panel__sub">${esc(ap.city)}, ${esc(ap.country)} · ${esc(ap.retailer)}</div>
              </div>
              <div class="panel__actions">
                <button class="btn btn--sm" data-action="airport" data-code="${ap.code}">${ic("clipboard")}Voir les audits</button>
              </div>
            </header>
            <div class="panel__body">
              <div class="grid grid--mini" style="grid-template-columns:repeat(4,minmax(0,1fr))">
                ${miniKpi("Magasins", String(ap.stores), "var(--ink-900)")}
                ${miniKpi("Audits (30 j)", String(AUDITS.filter((x) => x.airport.code === ap.code).length), "var(--gold)")}
                ${miniKpi("Score moyen", avgScore(ap.code) + " %", "var(--green)")}
                ${miniKpi("Alertes ouvertes", String(stores.reduce((s, x) => s + x.alerts, 0)), "var(--red)")}
              </div>
            </div>
          </section>

          <div class="net-cards">
            ${stores.map((s) => `<button type="button" class="net-card" data-action="open-audit" data-id="${s.id}">
              <div class="net-card__top">
                <span class="net-card__ico">${ic("store")}</span>
                <span class="net-card__name"><b>${esc(s.name)}</b><span>${esc(s.retailer)}</span></span>
                ${s.alerts ? badge(s.alerts + " alerte" + (s.alerts > 1 ? "s" : ""), "critical", true) : badge("OK", "low", true)}
              </div>
              <div class="net-card__stats">
                <span class="net-stat"><b>${s.score} %</b><span>Score</span></span>
                <span class="net-stat"><b>${esc(s.last)}</b><span>Dernier audit</span></span>
                <span class="net-stat"><b>${s.alerts}</b><span>Alertes</span></span>
              </div>
            </button>`).join("")}
          </div>
        </div>
      </div>
    </div>`;
  }

  function avgScore(code) {
    const rows = AUDITS.filter((x) => x.airport.code === code);
    if (!rows.length) return 0;
    return Math.round(rows.reduce((s, a) => s + a.score, 0) / rows.length);
  }

  /* ======================================================================
     11. Écran Médias
     ====================================================================== */

  function pageMedia() {
    const shots = AUDITS.slice(0, 16).flatMap((a, i) => {
      const p = PHOTO_SET[i % PHOTO_SET.length];
      return [{
        cap: p.cap, time: fmtTime(a.date), flag: a.status,
        seed: parseInt(a.id.slice(4), 10) * 17 + i,
        loc: `${a.airport.name} · ${a.terminal}`, id: a.id
      }];
    });

    return `<div class="page">
      <div class="page-head">
        <div class="page-head__text">
          <h1 class="page-title">Médias</h1>
          <p class="page-sub">Preuves photographiques collectées sur l'ensemble du réseau.</p>
        </div>
        <div class="page-head__actions">
          <button class="btn btn--sm" data-action="export" data-fmt="ZIP photos">${ic("download")}Exporter la sélection</button>
        </div>
      </div>

      <div class="filterbar">
        <span class="filterbar__label">${ic("filter", "icon icon--sm")}Filtres</span>
        ${dropdown("media-type", "Type", "Toutes anomalies", ["Toutes anomalies", ...ISSUES], {})}
        ${dropdown("media-region", "Région", "Monde", ["Monde", ...REGIONS], {})}
        ${dropdown("media-period", "Période", "30 derniers jours", FILTER_OPTIONS["Période"], {})}
        <div class="filterbar__spacer"></div>
        <span class="badge badge--gold">${nf(18742)} médias archivés</span>
      </div>

      <section class="panel">
        <header class="panel__head">
          <div>
            <div class="panel__title">Galerie récente (${shots.length})</div>
            <div class="panel__sub">Cliquez sur une photo pour l'agrandir</div>
          </div>
        </header>
        <div class="gallery">
          ${shots.map((s, i) => `<button type="button" class="shot" data-action="lightbox-media" data-idx="${i}">
            <span class="shot__img">
              <span class="shot__idx">${String(i + 1).padStart(2, "0")}</span>
              <span class="shot__flag">${statusBadge(s.flag, true)}</span>
              ${sceneSvg(s.seed, { gapRow: i % 4 === 0 ? 0 : null, alt: s.cap })}
              <span class="shot__zoom">${ic("zoom", "icon icon--lg")}</span>
            </span>
            <span class="shot__cap"><b>${esc(s.cap)}</b><span>${esc(s.time)} · ${esc(s.loc)}</span></span>
          </button>`).join("")}
        </div>
      </section>
    </div>`;
    }

  /* ======================================================================
     12. Écran Paramètres
     ====================================================================== */

  const ROLE_TONE = { "Administrateur": "gold", "Manager": "info", "Utilisateur": "neutral" };

  function pageSettings() {
    const tabs = [
      { id: "users", label: "Utilisateurs & rôles" },
      { id: "referential", label: "Référentiel" },
      { id: "notifications", label: "Notifications" },
      { id: "security", label: "Sécurité" }
    ];

    let body = "";
    if (state.settingsTab === "users") {
      body = `<div class="grid grid--split">
        ${panel("Gestion des utilisateurs", `
          <div class="panel__body panel__body--flush tbl-scroll">
            <table class="tbl tbl--dense">
              <thead><tr><th>Utilisateur</th><th>Rôle</th><th>Périmètre</th><th>Dernière connexion</th><th class="col-action"></th></tr></thead>
              <tbody>
                ${USERS.map((u) => `<tr>
                  <td><span style="display:flex;align-items:center;gap:9px">
                    <span class="avatar avatar--sm">${initials(u.name)}</span>
                    <span><span class="cell-strong">${esc(u.name)}</span><span class="cell-sub">${esc(u.mail)}</span></span>
                  </span></td>
                  <td>${badge(u.role, ROLE_TONE[u.role], true)}</td>
                  <td>${esc(u.scope)}</td>
                  <td>${esc(u.last)}</td>
                  <td class="col-action"><button class="btn btn--sm btn--ghost" data-action="toast" data-msg="Édition|Modification du rôle de ${esc(u.name)}.">${ic("more")}</button></td>
                </tr>`).join("")}
              </tbody>
            </table>
          </div>`, {
          sub: "5 comptes actifs",
          actions: `<button class="btn btn--sm btn--primary" data-action="toast" data-msg="Invitation envoyée|Un e-mail d'activation a été transmis.">${ic("users")}Inviter</button>`
        })}
        ${panel("Rôles disponibles", `
          <div class="panel__body panel__body--flush">
            ${[
              { r: "Administrateur", d: "Accès complet, gestion des utilisateurs, imports et référentiel." },
              { r: "Manager", d: "Lecture et export sur son périmètre, création de vues partagées." },
              { r: "Utilisateur", d: "Consultation des audits et médias de son périmètre." }
            ].map((x) => `<div class="set-row">
              <span class="net-card__ico">${ic("shield")}</span>
              <span class="set-row__body"><b>${esc(x.r)}</b><span>${esc(x.d)}</span></span>
              ${badge(x.r === "Administrateur" ? "1 compte" : x.r === "Manager" ? "2 comptes" : "2 comptes", "neutral", true)}
            </div>`).join("")}
          </div>`, { sub: "Modèle d'habilitation" })}
      </div>`;
    } else if (state.settingsTab === "referential") {
      body = panel("Référentiel", `
        <div class="panel__body panel__body--flush">
          ${[
            ["Régions", "4 régions actives"],
            ["Pays", "18 pays couverts"],
            ["Enseignes", "10 enseignes partenaires"],
            ["Aéroports", AIRPORTS.length + " aéroports référencés"],
            ["Magasins", AIRPORTS.reduce((s, a) => s + a.stores, 0) + " points de vente"],
            ["Grille de critères", "40 critères pondérés – version 2024.2"]
          ].map(([k, v]) => `<div class="set-row">
            <span class="net-card__ico">${ic("network")}</span>
            <span class="set-row__body"><b>${esc(k)}</b><span>${esc(v)}</span></span>
            <button class="btn btn--sm" data-action="toast" data-msg="Référentiel|Consultation de « ${esc(k)} ».">${ic("eye")}Consulter</button>
          </div>`).join("")}
        </div>`, { sub: "Données maîtres de la plateforme" });
    } else if (state.settingsTab === "notifications") {
      body = panel("Notifications", `
        <div class="panel__body panel__body--flush">
          ${[
            ["Alertes critiques", "Notification immédiate dès qu'un magasin passe en statut critique.", true],
            ["Synthèse hebdomadaire", "Rapport consolidé envoyé chaque lundi à 08:00.", true],
            ["Rapport d'import", "E-mail à la fin de chaque traitement de fichier.", true],
            ["Nouvelles vues partagées", "Notification lorsqu'une vue est partagée avec vous.", false]
          ].map(([k, v, on], i) => `<div class="set-row">
            <span class="net-card__ico">${ic("bell")}</span>
            <span class="set-row__body"><b>${esc(k)}</b><span>${esc(v)}</span></span>
            <button class="toggle${on ? " is-on" : ""}" data-action="toggle" data-i="${i}" aria-label="Activer"></button>
          </div>`).join("")}
        </div>`, { sub: "Préférences de Claire Martin" });
    } else {
      body = panel("Sécurité", `
        <div class="panel__body panel__body--flush">
          ${[
            ["Authentification à deux facteurs", "Requise pour les comptes administrateurs.", true],
            ["Journalisation des accès", "Traçabilité des consultations et exports (12 mois).", true],
            ["Chiffrement des médias", "Photos stockées chiffrées au repos.", true],
            ["Expiration des sessions", "Déconnexion automatique après 30 minutes d'inactivité.", true]
          ].map(([k, v, on], i) => `<div class="set-row">
            <span class="net-card__ico">${ic("shield")}</span>
            <span class="set-row__body"><b>${esc(k)}</b><span>${esc(v)}</span></span>
            <button class="toggle${on ? " is-on" : ""}" data-action="toggle" data-i="${i}" aria-label="Activer"></button>
          </div>`).join("")}
        </div>
        <div class="panel__foot" style="font-size:12px;color:var(--ink-500)">
          ${ic("info", "icon icon--sm")} Maquette de démonstration — les paramètres ne sont pas persistés.
        </div>`, { sub: "Principes de sécurité by design" });
    }

    return `<div class="page">
      <div class="page-head">
        <div class="page-head__text">
          <h1 class="page-title">Paramètres</h1>
          <p class="page-sub">Administration de la plateforme, des accès et du référentiel.</p>
        </div>
      </div>
      <div class="tabs">
        ${tabs.map((t) => `<button class="tab${state.settingsTab === t.id ? " is-active" : ""}" data-action="set-tab" data-tab="${t.id}">${esc(t.label)}</button>`).join("")}
      </div>
      ${body}
    </div>`;
  }

  /* ======================================================================
     13. Rendu & routage
     ====================================================================== */

  const PAGES = {
    dashboard: pageDashboard,
    network: pageNetwork,
    audits: pageAudits,
    "audit-detail": pageAuditDetail,
    media: pageMedia,
    imports: pageImports,
    settings: pageSettings
  };

  function renderNav() {
    const navEl = $("#nav");
    const activeId = state.page === "audit-detail" ? "audits" : state.page;
    navEl.innerHTML =
      `<div class="nav-label">Pilotage</div>` +
      NAV.slice(0, 3).map((n) => navItem(n, activeId)).join("") +
      `<div class="nav-label">Données</div>` +
      NAV.slice(3).map((n) => navItem(n, activeId)).join("");
  }

  function navItem(n, activeId) {
    return `<button type="button" class="nav-item${n.id === activeId ? " is-active" : ""}" data-action="go" data-page="${n.id}">
      ${ic(n.icon, "icon icon--lg")}
      <span class="nav-item__label">${esc(n.label)}</span>
      ${n.badge ? `<span class="nav-item__badge">${esc(n.badge)}</span>` : ""}
    </button>`;
  }

  function render() {
    renderNav();
    const canvas = $("#canvas");
    canvas.innerHTML = (PAGES[state.page] || pageDashboard)();
    window.scrollTo(0, 0);
    bindCharts();
    bindDropzone();
  }

  function go(page) {
    state.page = page;
    if (page === "audits") state.pageNum = clamp(state.pageNum, 1, 999);
    render();
  }

  /* ======================================================================
     14. Interactions transverses
     ====================================================================== */

  /* ---- Toasts ---- */
  function toast(title, sub, tone) {
    const el = document.createElement("div");
    el.className = "toast";
    const icon = tone === "warn" ? "alert" : tone === "info" ? "info" : "check";
    el.innerHTML = `<span class="toast__ico toast__ico--${tone || "ok"}">${ic(icon, "icon icon--sm")}</span>
      <span class="toast__body"><b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ""}</span>
      <button class="toast__x" aria-label="Fermer">${ic("x", "icon icon--sm")}</button>`;
    $("#toasts").appendChild(el);
    const close = () => {
      el.classList.add("is-out");
      setTimeout(() => el.remove(), 220);
    };
    el.querySelector(".toast__x").addEventListener("click", close);
    setTimeout(close, 3600);
  }

  /* ---- Dropdowns ---- */
  function closeDropdowns(except) {
    $$("[data-dd-menu]").forEach((m) => {
      if (m.dataset.ddMenu !== except) {
        m.classList.add("u-hidden");
        const t = document.querySelector(`[data-dd="${CSS.escape(m.dataset.ddMenu)}"]`);
        if (t) t.classList.remove("is-open");
      }
    });
    if (except !== "profile") $(".profile-menu")?.remove();
    if (except !== "search") $("#searchResults").classList.add("u-hidden");
  }

  function onDropdownPick(id, value) {
    if (id === "dash-region") state.dash.region = value;
    else if (id === "dash-period") state.dash.period = value;
    else if (id === "dash-retailer") state.dash.retailer = value;
    else if (id === "sort-dd") { applySortLabel(value); }
    else if (id === "saved-views") {
      state.savedView = value;
      applySavedView(value);
      toast("Vue appliquée", `« ${value} » — filtres restaurés.`, "info");
    } else if (id === "date") {
      state.dateLabel = value;
      $("#dateLabel").textContent = value;
      toast("Période mise à jour", value, "info");
      render();
      return;
    } else if (id.startsWith("f-")) {
      const key = id.slice(2);
      state.filters[key] = value;
      state.pageNum = 1;
      state.savedView = null;
    } else if (id.startsWith("media-")) {
      toast("Filtre appliqué", value, "info");
    }
    render();
  }

  function applySavedView(name) {
    resetFilters(true);
    if (name === "Aéroports critiques Europe") {
      state.filters["Région"] = "Europe";
      state.filters["Statut"] = "Critique";
    } else if (name === "Ruptures parfum") {
      state.filters["Produit"] = "Parfums";
      state.filters["Rupture produit"] = "Oui";
    } else if (name === "Testeurs manquants") {
      state.filters["Testeur"] = "Manquant";
    } else if (name === "Performance France") {
      state.filters["Pays"] = "France";
      state.filters["Région"] = "Europe";
    }
    state.pageNum = 1;
  }

  function resetFilters(silent) {
    Object.keys(state.filters).forEach((k) => {
      state.filters[k] = FILTER_OPTIONS[k][0];
    });
    state.filters["Période"] = "30 derniers jours";
    state.pageNum = 1;
    state.savedView = null;
    if (!silent) render();
  }

  /* ---- Profil ---- */
  function openProfileMenu() {
    const dd = $("#profileDd");
    const menu = document.createElement("div");
    menu.className = "profile-menu";
    menu.innerHTML = `
      <div class="profile-menu__head">
        <span class="avatar avatar--lg avatar--gold">CM</span>
        <span>
          <b>Claire Martin</b>
          <span>Global Quality Manager</span>
          <small>claire.martin@groupe-tr.com</small>
        </span>
      </div>
      <button class="dd-opt" data-action="go" data-page="settings">${ic("users", "icon icon--sm")}Mon profil</button>
      <button class="dd-opt" data-action="go" data-page="settings">${ic("settings", "icon icon--sm")}Paramètres</button>
      <button class="dd-opt" data-action="toast" data-msg="Périmètre|Monde · 4 régions · 15 aéroports.">${ic("globe", "icon icon--sm")}Périmètre : Monde</button>
      <div class="dd-sep"></div>
      <button class="dd-opt" data-action="toast" data-msg="Langue|Interface disponible en français et en anglais.">${ic("flag", "icon icon--sm")}Langue : Français</button>
      <button class="dd-opt" data-action="toast" data-msg="Déconnexion simulée|Ceci est une maquette de démonstration." >${ic("logout", "icon icon--sm")}Se déconnecter</button>`;
    dd.appendChild(menu);
  }

  /* ---- Recherche globale ---- */
  function runSearch(q) {
    const box = $("#searchResults");
    const term = q.trim().toLowerCase();
    if (term.length < 1) {
      box.classList.add("u-hidden");
      return;
    }
    const results = [];
    AIRPORTS.forEach((a) => {
      if (`${a.name} ${a.code} ${a.city} ${a.country}`.toLowerCase().includes(term)) {
        results.push({ t: "Aéroport", b: `${a.name} (${a.code})`, s: `${a.city}, ${a.country}`, icon: "plane", act: `data-action="airport" data-code="${a.code}"` });
      }
    });
    AUDITS.slice(0, 60).forEach((a) => {
      if (`${a.store} ${a.id} ${a.product.label}`.toLowerCase().includes(term)) {
        results.push({ t: "Audit", b: `${a.id} — ${a.store}`, s: `${a.airport.name} · ${fmtDate(a.date)}`, icon: "clipboard", act: `data-action="open-audit" data-id="${a.id}"` });
      }
    });
    RETAILERS.forEach((r) => {
      if (r.toLowerCase().includes(term)) {
        results.push({ t: "Enseigne", b: r, s: "Enseigne partenaire", icon: "store", act: `data-action="go" data-page="network"` });
      }
    });

    box.innerHTML = results.length
      ? results.slice(0, 8).map((r) => `<button type="button" class="search-res" ${r.act}>
          <span class="search-res__ico">${ic(r.icon, "icon icon--sm")}</span>
          <span><b>${esc(r.b)}</b><span>${esc(r.s)}</span></span>
          <span class="search-res__type">${esc(r.t)}</span>
        </button>`).join("")
      : `<div class="search-empty">Aucun résultat pour « ${esc(q)} »</div>`;
    box.classList.remove("u-hidden");
  }

  /* ---- Lightbox ---- */
  let lbPhotos = [];

  function openLightbox(photos, idx) {
    lbPhotos = photos;
    state.lightbox = { open: true, idx };
    paintLightbox();
    $("#lightbox").classList.add("is-open");
  }

  function paintLightbox() {
    const p = lbPhotos[state.lightbox.idx];
    if (!p) return;
    $("#lbStage").innerHTML = sceneSvg(p.seed, { gapRow: 1, alt: p.cap });
    $("#lbTitle").textContent = `${String(state.lightbox.idx + 1).padStart(2, "0")} — ${p.cap}`;
    $("#lbMeta").textContent = p.loc ? `${p.time} · ${p.loc}` : `Prise à ${p.time}`;
    $("#lbCount").textContent = `${state.lightbox.idx + 1} / ${lbPhotos.length}`;
  }

  function moveLightbox(d) {
    state.lightbox.idx = (state.lightbox.idx + d + lbPhotos.length) % lbPhotos.length;
    paintLightbox();
  }

  function closeLightbox() {
    state.lightbox.open = false;
    $("#lightbox").classList.remove("is-open");
  }

  /* ---- Graphiques : survol ---- */
  function bindCharts() {
    $$("[data-chart]").forEach((wrap) => {
      const svg = wrap.querySelector("svg");
      const cursor = wrap.querySelector("[data-cursor]");
      const tip = wrap.querySelector("[data-tipbox]");
      if (!svg || !tip) return;

      wrap.addEventListener("mouseleave", () => {
        tip.classList.add("u-hidden");
        cursor.classList.add("u-hidden");
      });

      $$(".chart-hit", svg).forEach((hit) => {
        hit.addEventListener("mouseenter", () => {
          const cx = parseFloat(hit.dataset.cx);
          cursor.setAttribute("x1", cx);
          cursor.setAttribute("x2", cx);
          cursor.classList.remove("u-hidden");
          tip.innerHTML = `<b>${esc(hit.dataset.value)}</b><span>${esc(hit.dataset.label)}</span>`;
          tip.classList.remove("u-hidden");
          const rect = svg.getBoundingClientRect();
          const vb = svg.viewBox.baseVal;
          const px = (cx / vb.width) * rect.width;
          const py = (parseFloat(hit.dataset.cy) / vb.height) * rect.height;
          tip.style.left = px + "px";
          tip.style.top = py + "px";
        });
      });
    });
  }

  /* ---- Import simulé ---- */
  function simulateUpload(fmt, fileName) {
    const dz = $("#dropzone");
    if (!dz) return;
    const names = {
      CSV: "Audits_2024_06_10.csv",
      XLSX: "Audits_2024_06_10.xlsx",
      ZIP: "Photos_2024_06_10.zip"
    };
    const sizes = {
      CSV: "4,2 Mo · 1 271 lignes détectées",
      XLSX: "6,8 Mo · 1 271 lignes détectées",
      ZIP: "184 Mo · 214 photos détectées"
    };
    dz.classList.add("is-busy");
    $("#upIco").textContent = fmt;
    $("#upName").textContent = fileName || names[fmt] || names.CSV;
    $("#upSize").textContent = sizes[fmt] || sizes.CSV;
    const bar = $("#upBar");
    const status = $("#upStatus");
    status.className = "upload-status";
    status.innerHTML = `<i class="spinner"></i>Validation du fichier…`;
    bar.style.width = "0%";
    $("#importSteps").innerHTML = importSteps(1);

    setTimeout(() => { bar.style.width = "48%"; }, 120);
    setTimeout(() => {
      bar.style.width = "82%";
      status.innerHTML = `<i class="spinner"></i>Traitement des lignes…`;
      $("#importSteps").innerHTML = importSteps(2);
    }, 700);
    setTimeout(() => {
      bar.style.width = "100%";
      status.className = "upload-status is-done";
      status.innerHTML = `${ic("check", "icon icon--sm")}Import terminé`;
      $("#importSteps").innerHTML = importSteps(3);
      toast("Import terminé", "1 243 audits intégrés · 28 lignes rejetées.", "ok");
    }, 1500);
    setTimeout(() => {
      dz.classList.remove("is-busy");
      $("#importSteps").innerHTML = importSteps(0);
    }, 5200);
  }

  function bindDropzone() {
    const dz = $("#dropzone");
    if (!dz) return;
    ["dragenter", "dragover"].forEach((ev) =>
      dz.addEventListener(ev, (e) => {
        e.preventDefault();
        dz.classList.add("is-over");
      })
    );
    ["dragleave", "drop"].forEach((ev) =>
      dz.addEventListener(ev, (e) => {
        e.preventDefault();
        dz.classList.remove("is-over");
      })
    );
    dz.addEventListener("drop", (e) => {
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      const name = f ? f.name : null;
      const ext = name ? name.split(".").pop().toUpperCase() : "CSV";
      simulateUpload(["CSV", "XLSX", "ZIP"].includes(ext) ? ext : "CSV", name);
    });
  }

  /* ======================================================================
     15. Délégation d'événements
     ====================================================================== */

  document.addEventListener("click", (e) => {
    /* -- Dropdown : ouverture -- */
    const trigger = e.target.closest("[data-dd]");
    if (trigger) {
      const id = trigger.dataset.dd;
      const menu = document.querySelector(`[data-dd-menu="${CSS.escape(id)}"]`);
      const wasOpen = menu && !menu.classList.contains("u-hidden");
      closeDropdowns(id);
      if (menu) {
        menu.classList.toggle("u-hidden", wasOpen);
        trigger.classList.toggle("is-open", !wasOpen);
      }
      if (id === "date" && !menu) {
        // Le sélecteur de période construit son menu à la volée.
        buildDateMenu(trigger.parentElement, wasOpen);
      }
      e.stopPropagation();
      return;
    }

    /* -- Dropdown : sélection -- */
    const opt = e.target.closest("[data-dd-pick]");
    if (opt) {
      closeDropdowns();
      onDropdownPick(opt.dataset.ddPick, opt.dataset.value);
      e.stopPropagation();
      return;
    }

    /* -- Profil -- */
    if (e.target.closest("#profileBtn") || e.target.closest("#sideUser")) {
      const existing = $(".profile-menu");
      closeDropdowns("profile");
      if (existing) existing.remove();
      else openProfileMenu();
      e.stopPropagation();
      return;
    }

    const act = e.target.closest("[data-action]");
    if (!act) {
      closeDropdowns();
      return;
    }
    const a = act.dataset.action;
    if (act.closest(".profile-menu")) $(".profile-menu")?.remove();

    switch (a) {
      case "go":
        closeDropdowns();
        go(act.dataset.page);
        break;

      case "open-audit": {
        e.stopPropagation();
        closeDropdowns();
        state.auditId = act.dataset.id;
        state.openAcc = new Set(["Stock"]);
        go("audit-detail");
        break;
      }

      case "airport": {
        closeDropdowns();
        const code = act.dataset.code;
        const ap = AIRPORTS.find((x) => x.code === code);
        if (ap) {
          resetFilters(true);
          state.filters["Aéroport"] = `${ap.name} (${ap.code})`;
          state.filters["Région"] = ap.region;
          state.pageNum = 1;
          go("audits");
          toast("Filtre appliqué", `${ap.name} (${ap.code}) — ${filteredAudits().length} audits.`, "info");
        }
        break;
      }

      case "chip-remove": {
        e.stopPropagation();
        const key = act.dataset.key;
        state.filters[key] = FILTER_OPTIONS[key][0];
        state.pageNum = 1;
        state.savedView = null;
        render();
        break;
      }

      case "reset-filters":
        resetFilters();
        toast("Filtres réinitialisés", "L'ensemble du réseau est affiché.", "info");
        break;

      case "reset-dash":
        state.dash = { region: "Monde", period: "30 derniers jours", retailer: "Toutes" };
        render();
        toast("Filtres réinitialisés", "Vue monde, 30 derniers jours.", "info");
        break;

      case "save-view":
        toast("Vue enregistrée", `« Ma vue – ${new Date().getHours()}h » est disponible pour votre équipe.`, "ok");
        break;

      case "export":
        toast("Export généré", `${act.dataset.fmt} · ${filteredAudits().length} lignes — téléchargement démarré.`, "ok");
        break;

      case "download":
        toast("Export téléchargé", act.dataset.name || "", "ok");
        break;

      case "pick-file":
        simulateUpload(act.dataset.fmt);
        break;

      case "select-all": {
        e.stopPropagation();
        const rows = filteredAudits().slice((state.pageNum - 1) * state.perPage, state.pageNum * state.perPage);
        const all = rows.every((r) => state.selected.has(r.id));
        rows.forEach((r) => (all ? state.selected.delete(r.id) : state.selected.add(r.id)));
        render();
        break;
      }

      case "select-row": {
        e.stopPropagation();
        const id = act.dataset.id;
        state.selected.has(id) ? state.selected.delete(id) : state.selected.add(id);
        render();
        break;
      }

      case "acc": {
        const key = act.dataset.key;
        state.openAcc.has(key) ? state.openAcc.delete(key) : state.openAcc.add(key);
        act.parentElement.classList.toggle("is-open");
        break;
      }

      case "expand-all": {
        const all = ["Stock", "Testeurs", "Merchandising", "Signalétique", "Commentaires"];
        const opened = all.every((k) => state.openAcc.has(k));
        state.openAcc = opened ? new Set() : new Set(all);
        render();
        break;
      }

      case "lightbox": {
        e.stopPropagation();
        openLightbox(photosFor(currentAudit()), parseInt(act.dataset.idx, 10));
        break;
      }

      case "lightbox-media": {
        e.stopPropagation();
        const shots = $$(".shot", $("#canvas")).map((el, i) => ({
          seed: parseInt(AUDITS[i % AUDITS.length].id.slice(4), 10) * 17 + i,
          cap: el.querySelector(".shot__cap b").textContent,
          time: el.querySelector(".shot__cap span").textContent.split(" · ")[0],
          loc: el.querySelector(".shot__cap span").textContent.split(" · ").slice(1).join(" · ")
        }));
        openLightbox(shots, parseInt(act.dataset.idx, 10));
        break;
      }

      case "star": {
        act.classList.toggle("btn--gold");
        toast("Audit suivi", "Cet audit apparaîtra dans vos favoris.", "ok");
        break;
      }

      case "toggle":
        act.classList.toggle("is-on");
        toast("Préférence mise à jour", act.classList.contains("is-on") ? "Activé" : "Désactivé", "info");
        break;

      case "set-tab":
        state.settingsTab = act.dataset.tab;
        render();
        break;

      case "net-region":
        state.netPath[0] = act.dataset.v;
        state.netPath[1] = AIRPORTS.find((x) => x.region === act.dataset.v).country;
        state.netPath[2] = AIRPORTS.find((x) => x.region === act.dataset.v).code;
        render();
        break;

      case "net-country": {
        state.netPath[1] = act.dataset.v;
        state.netPath[2] = AIRPORTS.find((x) => x.country === act.dataset.v).code;
        render();
        break;
      }

      case "net-airport":
        state.netPath[2] = act.dataset.v;
        render();
        break;

      case "toast": {
        const [t, s] = (act.dataset.msg || "Action simulée").split("|");
        toast(t, s, "info");
        break;
      }
    }
  });

  /* ---- Menu de période (construit à la volée) ---- */
  function buildDateMenu(root, wasOpen) {
    if (wasOpen) return;
    const opts = [
      "12 mai – 10 juin 2024",
      "1 – 10 juin 2024",
      "1 – 31 mai 2024",
      "Trimestre en cours (Q2 2024)",
      "Année 2024"
    ];
    const menu = document.createElement("div");
    menu.className = "dd-menu dd-menu--right";
    menu.dataset.ddMenu = "date";
    menu.innerHTML = `<div class="dd-head">Période d'analyse</div>` +
      opts.map((o) => `<button type="button" class="dd-opt${o === state.dateLabel ? " is-selected" : ""}"
        data-dd-pick="date" data-value="${esc(o)}"><span>${esc(o)}</span>${ic("check", "icon icon--sm dd-opt__check")}</button>`).join("");
    root.appendChild(menu);
  }

  /* ---- Tri par en-tête ---- */
  document.addEventListener("click", (e) => {
    const th = e.target.closest("[data-sort]");
    if (!th) return;
    const key = th.dataset.sort;
    if (state.sort.key === key) state.sort.dir = state.sort.dir === "asc" ? "desc" : "asc";
    else state.sort = { key, dir: key === "date" || key === "score" ? "desc" : "asc" };
    render();
  });

  /* ---- Pagination ---- */
  document.addEventListener("click", (e) => {
    const pg = e.target.closest("[data-page-num]");
    if (!pg || pg.disabled) return;
    const n = parseInt(pg.dataset.pageNum, 10);
    if (!isNaN(n)) {
      state.pageNum = n;
      render();
    }
  });

  /* ---- Sidebar : réduction ---- */
  $("#collapseBtn").addEventListener("click", () => {
    state.collapsed = !state.collapsed;
    $("#app").classList.toggle("is-collapsed", state.collapsed);
  });

  /* ---- Notifications ---- */
  $("#notifBtn").addEventListener("click", () => {
    toast("3 alertes non traitées", "Dubai T3, Istanbul Airside A, Paris CDG T2E.", "warn");
  });

  /* ---- Recherche ---- */
  const searchInput = $("#globalSearch");
  searchInput.addEventListener("input", (e) => runSearch(e.target.value));
  searchInput.addEventListener("focus", (e) => {
    if (e.target.value) runSearch(e.target.value);
  });

  /* ---- Lightbox ---- */
  $("#lbClose").addEventListener("click", closeLightbox);
  $("#lbPrev").addEventListener("click", (e) => { e.stopPropagation(); moveLightbox(-1); });
  $("#lbNext").addEventListener("click", (e) => { e.stopPropagation(); moveLightbox(1); });
  $("#lightbox").addEventListener("click", (e) => {
    if (e.target.id === "lightbox") closeLightbox();
  });

  /* ---- Clavier ---- */
  document.addEventListener("keydown", (e) => {
    if (state.lightbox.open) {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") moveLightbox(-1);
      if (e.key === "ArrowRight") moveLightbox(1);
      return;
    }
    if (e.key === "Escape") closeDropdowns();
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      searchInput.focus();
      searchInput.select();
    }
  });

  /* ======================================================================
     16. Démarrage
     ====================================================================== */

  state.auditId = AUDITS[0].id;
  render();
  setTimeout(() => {
    toast("Données synchronisées", "1 470 audits consolidés au 10 juin 2024.", "ok");
  }, 900);
})();
