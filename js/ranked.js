/* ==========================================================================
   DCARD — РЕЙТИНГОВИЙ РЕЖИМ, ELO-ЛІГИ ТА КОНСТРУКТОР КОЛОД (js/ranked.js)
   Чистий Vanilla ES6+ у IIFE · Без Unicode-емодзі · Кастомні 2D SVG-емблеми
   Експортує: window.DCARD_RANKED
   ========================================================================== */
(function () {
  "use strict";

  // =========================================================================
  // 1. КОНСТАНТИ ПРАВИЛ РЕЙТИНГУ ТА КОНСТРУКТОРА
  // =========================================================================
  const DECK_STORAGE_KEY = "dcard_ranked_deck_v1";
  const DECK_TS_KEY = "dcard_ranked_deck_ts_v1";
  const MODE_STORAGE_KEY = "dcard_ranked_mode_players_v1";

  const ELO_START = 1000;
  const ELO_FLOOR = 100;

  const MAX_BUDGET = 25;
  const REQ_DMG = 6;
  const REQ_HEAL = 3;
  const REQ_SPEC = 1;
  const REQ_TOTAL = 10;

  const MAX_COPIES_NORMAL = 2;
  const MAX_COPIES_LEGENDARY = 1;
  const MAX_COPIES_SPECIAL = 1;

  // Вартість базових карт за рідкістю: Зелена=1, Синя=2, Фіолетова=3, Червона=4, Легендарна=6
  const RARITY_COST = [1, 2, 3, 4, 6];

  // Вартість кожної спецкарти (3–5 балів залежно від тактичної потужності)
  const SPEC_COST = {
    // 5 балів — найсильніші реактивні щити, копіювання та контроль часу
    s: 5,   // Егіда (Перший номер)
    m: 5,   // Щит Персея (Перший номер)
    c: 5,   // Мімікрія (x1.25)
    e: 5,   // Преферанс
    "Θ": 5, // Кайдани Кроноса (Викривлення часу)
    "Λ": 5, // Нить Аріадни (Перший номер)
    "Ψ": 5, // Скипетр Аїда
    // 4 бали — сильні ультимейти, контроль, баланс
    N: 4,   // Терези Немезиди
    i: 4,   // Крижаний Щит (Перший номер)
    "Ξ": 4, // Тінь Гермеса (Перший номер)
    f: 4,   // Гефест
    x: 4,   // Танатос
    z: 4,   // Громовиця
    "Π": 4, // Колесо Фортуни
    // 3 бали — ситуативні тактичні спецкарти
    u: 3,   // Хускад
    w: 3,   // Дивна угода
    "Σ": 3, // Дзеркало Нарциса
    "Υ": 3  // Пісня Сирен
  };

  const DEFAULT_SPEC_POOL = ["s", "f", "m", "z", "x", "u", "w", "i", "e", "c", "Σ", "Θ", "Λ", "Ψ", "Π", "Ξ", "Υ", "N"];
  const DEFAULT_HEAL_CARDS = "hgrtnHFBKT1234568πρστυφχψΓΔΦΩбгджзийлмпфцчшще";
  const FIRST_PRIO_SPECS = new Set(["s", "m", "i", "Ξ", "Λ"]);

  const RARITY_META = [
    { r: 0, key: "common", name: "Зелена", color: "#22c55e" },
    { r: 1, key: "rare", name: "Синя", color: "#3b82f6" },
    { r: 2, key: "epic", name: "Фіолетова", color: "#a855f7" },
    { r: 3, key: "mythic", name: "Червона", color: "#ef4444" },
    { r: 4, key: "legendary", name: "Легендарна", color: "#f59e0b" }
  ];

  // =========================================================================
  // 2. УТИЛІТИ: UID, XSS-ЕКРАНУВАННЯ, МІСТ ДО ENGINE
  // =========================================================================
  let _uidSeq = 0;
  function uid(prefix) {
    _uidSeq += 1;
    return (prefix || "rk") + "_" + _uidSeq;
  }

  function getBridge() {
    return (typeof window !== "undefined" && window.DCARD_RANKED_BRIDGE) ? window.DCARD_RANKED_BRIDGE : null;
  }

  function esc(str) {
    const b = getBridge();
    if (b && typeof b.esc === "function") return b.esc(String(str == null ? "" : str));
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function playSnd(name) {
    try {
      const b = getBridge();
      if (b && typeof b.snd === "function") b.snd(name);
      else if (typeof window.snd === "function") window.snd(name);
    } catch (_) {}
  }

  function getProfileSafe() {
    try {
      const b = getBridge();
      if (b && typeof b.getProfile === "function") {
        const p = b.getProfile();
        if (p && typeof p === "object") return p;
      }
      if (typeof PROFILE !== "undefined" && PROFILE && typeof PROFILE === "object") return PROFILE;
    } catch (_) {}
    return null;
  }

  function saveProfileSafe() {
    try {
      const b = getBridge();
      if (b && typeof b.saveProfile === "function") {
        b.saveProfile();
        return;
      }
      if (typeof saveProfile === "function") saveProfile();
    } catch (_) {}
  }

  function getPlayerElo() {
    const p = getProfileSafe();
    const raw = p && typeof p.elo === "number" && !Number.isNaN(p.elo) ? p.elo : ELO_START;
    return Math.max(ELO_FLOOR, Math.round(raw));
  }

  function getSpecPool() {
    const b = getBridge();
    if (b && Array.isArray(b.SPEC_POOL) && b.SPEC_POOL.length) return b.SPEC_POOL;
    if (typeof SPEC_POOL !== "undefined" && Array.isArray(SPEC_POOL)) return SPEC_POOL;
    return DEFAULT_SPEC_POOL;
  }

  function getHealCardsStr() {
    const b = getBridge();
    if (b && typeof b.HEAL_CARDS === "string" && b.HEAL_CARDS.length) return b.HEAL_CARDS;
    if (typeof HEAL_CARDS !== "undefined" && typeof HEAL_CARDS === "string") return HEAL_CARDS;
    return DEFAULT_HEAL_CARDS;
  }

  function isSpecialKey(t) {
    return getSpecPool().includes(String(t));
  }

  function isSpecialCard(card) {
    // Старі збереження можуть містити sp: true для Терезів Феміди.
    return card.t !== "Т" && !!(card.sp || isSpecialKey(card.t));
  }

  function getCardCategory(card) {
    if (!card) return "dmg";
    const t = String(card.t);
    if (isSpecialCard(card)) return "spec";
    if (getHealCardsStr().includes(t)) return "heal";
    return "dmg";
  }

  function uniquifySvgIds(svgStr, prefix) {
    if (!svgStr || typeof svgStr !== "string") return "";
    const tag = uid(prefix || "rkic");
    const ids = [];
    const replaced = svgStr.replace(/\bid="([^"]+)"/g, function (_, oldId) {
      ids.push(oldId);
      return 'id="' + tag + "_" + oldId + '"';
    });
    if (!ids.length) return svgStr;
    let out = replaced;
    for (let i = 0; i < ids.length; i++) {
      const oldId = ids[i];
      const safeOld = oldId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const reUrl = new RegExp("url\\(#" + safeOld + "\\)", "g");
      const reHref = new RegExp("(xlink:href|href)=\"#" + safeOld + "\"", "g");
      out = out.replace(reUrl, "url(#" + tag + "_" + oldId + ")");
      out = out.replace(reHref, '$1="#' + tag + "_" + oldId + '"');
    }
    return out;
  }

  function getCardIconHtml(card) {
    try {
      if (typeof iconFor === "function") {
        const html = iconFor(card);
        if (html) {
          if (typeof window !== "undefined" && window.SVG_CACHE) return html;
          return uniquifySvgIds(html, "rkc");
        }
      }
      if (typeof SVG_IC !== "undefined" && SVG_IC) {
        const baseKey = (typeof BASE !== "undefined" && BASE[card.t]) ? BASE[card.t] : card.t;
        const raw = SVG_IC[card.t] || SVG_IC[baseKey] || "";
        if (raw) return uniquifySvgIds(raw, "rkc");
      }
    } catch (_) {}
    return '<svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9 12h6M12 9v6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  }

  function swordIconSvg(size) {
    const s = Math.max(10, Number(size) || 14);
    return '<svg class="ui-svg" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 4.5L15 5l-7.5 7.5 4 4L19 9l.5-4.5z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M6.2 13.8l4 4M4.5 19.5l2.8-2.8M11.5 12.5l4.2-4.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  }

  function heartIconSvg(size) {
    const s = Math.max(10, Number(size) || 14);
    return '<svg class="ui-svg" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.4s-7.8-4.9-7.8-10.3C4.2 6.8 6.7 4.4 9.5 4.4c1.7 0 2.5.9 2.5 2.1 0-1.2.8-2.1 2.5-2.1 2.8 0 5.3 2.4 5.3 5.7 0 5.4-7.8 10.3-7.8 10.3z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>';
  }

  function sparkleIconSvg(size) {
    const s = Math.max(10, Number(size) || 14);
    return '<svg class="ui-svg" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.2 6.6L20.8 12l-6.6 2.8L12 21.4l-2.2-6.6L3.2 12l6.6-2.8L12 2.6z" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  }

  function plusIconSvg(size) {
    const s = Math.max(10, Number(size) || 16);
    return '<svg class="ui-svg" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  }

  function checkIconSvg(size) {
    const s = Math.max(10, Number(size) || 12);
    return '<svg class="ui-svg" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.6l4.7 4.7L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function filterIconSvg(size) {
    const s = Math.max(12, Number(size) || 15);
    return '<svg class="ui-svg" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  }

  function swapIconSvg(size) {
    const s = Math.max(12, Number(size) || 15);
    return '<svg class="ui-svg" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h14l-3.5-3.5M20 15H6l3.5 3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function infoIconSvg(size) {
    const s = Math.max(12, Number(size) || 15);
    return '<svg class="ui-svg" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 10.5v6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="7.5" r="1.2" fill="currentColor"/></svg>';
  }

  function removeIconSvg(size) {
    const s = Math.max(12, Number(size) || 15);
    return '<svg class="ui-svg" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 12h7" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>';
  }

  function searchIconSvg(size) {
    const s = Math.max(12, Number(size) || 15);
    return '<svg class="ui-svg" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.6 15.6L20.4 20.4" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>';
  }

  function closeIconSvg(size) {
    const s = Math.max(12, Number(size) || 16);
    return '<svg class="ui-svg" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  }

  function getCatIconSvg(cat, size) {
    if (cat === "heal") return heartIconSvg(size);
    if (cat === "spec") return sparkleIconSvg(size);
    return swordIconSvg(size);
  }

  function getCardNameSafe(card) {
    try {
      if (typeof cardName === "function") {
        const nm = cardName(card);
        if (nm) return String(nm);
      }
      if (typeof NAMES !== "undefined" && NAMES) {
        const entry = NAMES[card.t];
        if (Array.isArray(entry)) return String(entry[card.r] || entry[0] || card.t);
        if (entry) return String(entry);
      }
    } catch (_) {}
    return String(card.t || "?");
  }

  // =========================================================================
  // 3. КАСТОМНІ 2D SVG-ІКОНКИ ТА 6 АНТИЧНИХ ELO-ЛІГ
  // =========================================================================
  function eloIconSvg(size) {
    const s = Math.max(12, Number(size) || 18);
    const gBody = uid("rkEloB");
    const gRim = uid("rkEloR");
    return (
      '<svg class="ui-svg rk-elo-svg" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="' + gBody + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#93c5fd"/><stop offset="50%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#1e3a8a"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + gRim + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#fef9c3"/><stop offset="55%" stop-color="#e0e7ff"/><stop offset="100%" stop-color="#94a3b8"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<path d="M12 2.2L20.2 5.6V11.8C20.2 16.9 16.7 20.5 12 22.2C7.3 20.5 3.8 16.9 3.8 11.8V5.6L12 2.2Z" fill="url(#' + gBody + ')" stroke="url(#' + gRim + ')" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<polygon points="12,6.4 13.5,10 17.3,10.3 14.4,12.8 15.3,16.5 12,14.5 8.7,16.5 9.6,12.8 6.7,10.3 10.5,10" fill="#fef9c3"/>' +
      '</svg>'
    );
  }

  function energyIconSvg(size) {
    const s = Math.max(12, Number(size) || 16);
    const gId = uid("rkEn");
    return (
      '<svg class="ui-svg rk-energy-svg" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="' + gId + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#e0f2fe"/><stop offset="48%" stop-color="#60a5fa"/><stop offset="100%" stop-color="#4338ca"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<polygon points="12,2 19.5,10.5 12,22 4.5,10.5" fill="url(#' + gId + ')" stroke="#dbeafe" stroke-width="1.4" stroke-linejoin="round"/>' +
      '<path d="M12 2v20M4.5 10.5h15" stroke="#eff6ff" stroke-width="1" stroke-opacity="0.7"/>' +
      '</svg>'
    );
  }

  function deckScrollSvg(size) {
    const s = Math.max(14, Number(size) || 22);
    const g1 = uid("rkDkA");
    const g2 = uid("rkDkB");
    return (
      '<svg class="ui-svg rk-deck-svg" width="' + s + '" height="' + s + '" viewBox="0 0 28 28" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="' + g1 + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#60a5fa"/><stop offset="100%" stop-color="#1e3a8a"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + g2 + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#fef3c7"/><stop offset="100%" stop-color="#d4a24a"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<rect x="3.5" y="6" width="12" height="17" rx="2.2" transform="rotate(-11 9.5 14.5)" fill="#0f172a" stroke="#93c5fd" stroke-width="1.2"/>' +
      '<rect x="12.5" y="6" width="12" height="17" rx="2.2" transform="rotate(11 18.5 14.5)" fill="#0f172a" stroke="#93c5fd" stroke-width="1.2"/>' +
      '<rect x="8" y="4.5" width="12" height="18" rx="2.2" fill="url(#' + g1 + ')" stroke="url(#' + g2 + ')" stroke-width="1.4"/>' +
      '<polygon points="14,9.2 16.5,13.5 14,17.8 11.5,13.5" fill="url(#' + g2 + ')"/>' +
      '</svg>'
    );
  }

  function buildLeagueSvg(leagueId) {
    const g1 = uid("rkLgA");
    const g2 = uid("rkLgB");
    if (leagueId === "bronze_hoplite") {
      return (
        '<svg class="ui-svg rk-league-svg" viewBox="0 0 40 40" aria-hidden="true">' +
        '<defs>' +
        '<linearGradient id="' + g1 + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f6c18b"/><stop offset="52%" stop-color="#b4632c"/><stop offset="100%" stop-color="#532309"/></linearGradient>' +
        '<linearGradient id="' + g2 + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde2c4"/><stop offset="100%" stop-color="#c2783e"/></linearGradient>' +
        '</defs>' +
        '<path d="M20 3L34 8.5V20c0 8.5-5.8 14.3-14 17C11.8 34.3 6 28.5 6 20V8.5L20 3z" fill="url(#' + g1 + ')" stroke="url(#' + g2 + ')" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<path d="M20 7.6L30 11.5V20c0 6-4 10.3-10 12.4C14 30.3 10 26 10 20v-8.5L20 7.6z" fill="#261005" fill-opacity="0.52" stroke="#d98a4e" stroke-width="1"/>' +
        '<path d="M13.5 24.5L20 12.5l6.5 12" fill="none" stroke="#fde2c4" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M15.5 21.5h9" stroke="#f6c18b" stroke-width="1.5" stroke-linecap="round"/>' +
        '</svg>'
      );
    }
    if (leagueId === "silver_strategist") {
      return (
        '<svg class="ui-svg rk-league-svg" viewBox="0 0 40 40" aria-hidden="true">' +
        '<defs>' +
        '<linearGradient id="' + g1 + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f8fafc"/><stop offset="48%" stop-color="#94a3b8"/><stop offset="100%" stop-color="#334155"/></linearGradient>' +
        '<linearGradient id="' + g2 + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#cbd5e1"/></linearGradient>' +
        '</defs>' +
        '<path d="M20 3L34.5 8.5V20c0 8.8-6 14.5-14.5 17C11.5 34.5 5.5 28.8 5.5 20V8.5L20 3z" fill="url(#' + g1 + ')" stroke="url(#' + g2 + ')" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<path d="M20 7.2L30.5 11.4V20c0 6.4-4.3 10.8-10.5 12.9C13.8 30.8 9.5 26.4 9.5 20v-8.6L20 7.2z" fill="#0f172a" fill-opacity="0.56" stroke="#cbd5e1" stroke-width="1"/>' +
        '<path d="M20 10.5v18M13.5 17.5L20 11l6.5 6.5M14 23.5h12" fill="none" stroke="#e2e8f0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="20" cy="18.5" r="2.2" fill="#93c5fd" stroke="#f8fafc" stroke-width="0.9"/>' +
        '</svg>'
      );
    }
    if (leagueId === "gold_archon") {
      return (
        '<svg class="ui-svg rk-league-svg" viewBox="0 0 40 40" aria-hidden="true">' +
        '<defs>' +
        '<linearGradient id="' + g1 + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="46%" stop-color="#eab308"/><stop offset="100%" stop-color="#78350f"/></linearGradient>' +
        '<linearGradient id="' + g2 + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient>' +
        '</defs>' +
        '<path d="M20 2.5L35 8.5V20c0 9-6.2 14.8-15 17.5C11.2 34.8 5 29 5 20V8.5L20 2.5z" fill="url(#' + g1 + ')" stroke="url(#' + g2 + ')" stroke-width="1.7" stroke-linejoin="round"/>' +
        '<circle cx="20" cy="19.5" r="8.8" fill="#422006" fill-opacity="0.58" stroke="#fde047" stroke-width="1.15"/>' +
        '<path d="M12.2 25.2c-2.2-3.6-1.8-8.8 1.5-12.2M27.8 25.2c2.2-3.6 1.8-8.8-1.5-12.2" fill="none" stroke="#fef08a" stroke-width="1.6" stroke-linecap="round"/>' +
        '<polygon points="20,12 22.1,16.8 27,17.4 23.3,20.8 24.4,25.6 20,23 15.6,25.6 16.7,20.8 13,17.4 17.9,16.8" fill="#fef08a"/>' +
        '</svg>'
      );
    }
    if (leagueId === "sapphire_oracle") {
      return (
        '<svg class="ui-svg rk-league-svg" viewBox="0 0 40 40" aria-hidden="true">' +
        '<defs>' +
        '<linearGradient id="' + g1 + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#bae6fd"/><stop offset="44%" stop-color="#2563eb"/><stop offset="100%" stop-color="#172554"/></linearGradient>' +
        '<linearGradient id="' + g2 + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#eff6ff"/><stop offset="50%" stop-color="#60a5fa"/><stop offset="100%" stop-color="#facc15"/></linearGradient>' +
        '</defs>' +
        '<polygon points="20,2 35.5,9.5 33.5,26 20,38 6.5,26 4.5,9.5" fill="url(#' + g1 + ')" stroke="url(#' + g2 + ')" stroke-width="1.7" stroke-linejoin="round"/>' +
        '<polygon points="20,6.8 30.5,12.5 29,24.2 20,33 11,24.2 9.5,12.5" fill="#0b1536" fill-opacity="0.62" stroke="#93c5fd" stroke-width="1"/>' +
        '<polygon points="20,10.5 26.5,19.5 20,28.5 13.5,19.5" fill="#38bdf8" stroke="#eff6ff" stroke-width="1.2" stroke-linejoin="round"/>' +
        '<polygon points="20,14.5 23,19.5 20,24.5 17,19.5" fill="#fef08a"/>' +
        '</svg>'
      );
    }
    if (leagueId === "platinum_titan") {
      return (
        '<svg class="ui-svg rk-league-svg" viewBox="0 0 40 40" aria-hidden="true">' +
        '<defs>' +
        '<linearGradient id="' + g1 + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="40%" stop-color="#c7d2fe"/><stop offset="72%" stop-color="#6366f1"/><stop offset="100%" stop-color="#1e1b4b"/></linearGradient>' +
        '<linearGradient id="' + g2 + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#a5b4fc"/></linearGradient>' +
        '</defs>' +
        '<polygon points="20,1.8 36,9.2 34,26.8 20,38.2 6,26.8 4,9.2" fill="url(#' + g1 + ')" stroke="url(#' + g2 + ')" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<polygon points="20,6.5 31.4,12 29.8,24.6 20,33.4 10.2,24.6 8.6,12" fill="#0d1028" fill-opacity="0.66" stroke="#c7d2fe" stroke-width="1.05"/>' +
        '<path d="M11.5 24.5c-1.8-4-1.2-9.5 2.4-12.8M28.5 24.5c1.8-4 1.2-9.5-2.4-12.8" fill="none" stroke="#e0e7ff" stroke-width="1.5" stroke-linecap="round"/>' +
        '<polygon points="22,10.5 14.5,20.2 19.8,20.2 18,29.5 25.8,19.2 20.5,19.2" fill="#e0e7ff" stroke="#ffffff" stroke-width="0.9" stroke-linejoin="round"/>' +
        '</svg>'
      );
    }
    // olympian_immortal (1800+)
    return (
      '<svg class="ui-svg rk-league-svg" viewBox="0 0 40 40" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="' + g1 + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="28%" stop-color="#fde047"/><stop offset="62%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#312e81"/></linearGradient>' +
      '<linearGradient id="' + g2 + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="50%" stop-color="#fde047"/><stop offset="100%" stop-color="#93c5fd"/></linearGradient>' +
      '</defs>' +
      '<polygon points="20,1.6 36.4,9 34.4,27 20,38.4 5.6,27 3.6,9" fill="url(#' + g1 + ')" stroke="url(#' + g2 + ')" stroke-width="1.9" stroke-linejoin="round"/>' +
      '<polygon points="20,6.2 31.8,11.6 30.2,24.8 20,33.8 9.8,24.8 8.2,11.6" fill="#090c1e" fill-opacity="0.72" stroke="#fde047" stroke-width="1.15"/>' +
      '<path d="M10.8 25.5c-1.8-4-1.2-9.6 2.5-13M29.2 25.5c1.8-4 1.2-9.6-2.5-13" fill="none" stroke="#93c5fd" stroke-width="1.5" stroke-linecap="round"/>' +
      '<path d="M12.2 24h15.6l1.6-9.5-4.8 3.8L20 10.6l-4.6 7.7-4.8-3.8L12.2 24z" fill="#fde047" stroke="#fffbeb" stroke-width="1" stroke-linejoin="round"/>' +
      '<circle cx="20" cy="20.4" r="2.1" fill="#3b82f6" stroke="#eff6ff" stroke-width="0.8"/>' +
      '</svg>'
    );
  }

  const LEAGUES = [
    { id: "bronze_hoplite", name: "Бронзовий Гопліт", minElo: 100, maxElo: 999, color: "#d98a4e", glow: "rgba(217, 138, 78, 0.36)" },
    { id: "silver_strategist", name: "Срібний Стратег", minElo: 1000, maxElo: 1199, color: "#cbd5e1", glow: "rgba(203, 213, 225, 0.36)" },
    { id: "gold_archon", name: "Золотий Архонт", minElo: 1200, maxElo: 1399, color: "#facc15", glow: "rgba(250, 204, 21, 0.40)" },
    { id: "sapphire_oracle", name: "Сапфіровий Оракул", minElo: 1400, maxElo: 1599, color: "#60a5fa", glow: "rgba(96, 165, 250, 0.44)" },
    { id: "platinum_titan", name: "Платиновий Титан", minElo: 1600, maxElo: 1799, color: "#c7d2fe", glow: "rgba(165, 180, 252, 0.46)" },
    { id: "olympian_immortal", name: "Олімпійський Безсмертний", minElo: 1800, maxElo: 999999, color: "#fde047", glow: "rgba(253, 224, 71, 0.52)" }
  ];

  function getEloLeague(elo) {
    const val = Math.max(ELO_FLOOR, Math.round(Number(elo) || ELO_START));
    let found = LEAGUES[0];
    for (let i = 0; i < LEAGUES.length; i++) {
      if (val >= LEAGUES[i].minElo) found = LEAGUES[i];
    }
    return {
      id: found.id,
      name: found.name,
      color: found.color,
      glow: found.glow,
      minElo: found.minElo,
      maxElo: found.maxElo,
      svg: buildLeagueSvg(found.id)
    };
  }

  // =========================================================================
  // 4. ВАРТІСТЬ КАРТ, КАТАЛОГ ТА ВАЛІДАЦІЯ КОЛОДИ
  // =========================================================================
  function cardKey(card) {
    if (!card) return "";
    const t = String(card.t);
    const sp = isSpecialCard(card);
    if (sp) return "sp:" + t;
    return t + ":" + (Number(card.r) || 0);
  }

  function normalizeCard(card) {
    if (!card || !card.t) return null;
    const t = String(card.t);
    const sp = isSpecialCard(card);
    if (t === "u") return { t, r: 4, sp: true };
    const r = Math.max(0, Math.min(4, Math.floor(Number(card.r) || 0)));
    return { t: t, r: r, sp: sp };
  }

  function getCardCost(card) {
    if (!card || !card.t) return 1;
    const t = String(card.t);
    if (isSpecialCard(card)) {
      return Object.prototype.hasOwnProperty.call(SPEC_COST, t) ? SPEC_COST[t] : 4;
    }
    const r = Math.max(0, Math.min(4, Math.floor(Number(card.r) || 0)));
    return RARITY_COST[r] != null ? RARITY_COST[r] : 1;
  }

  function getMaxCopies(card) {
    if (!card) return MAX_COPIES_NORMAL;
    if (isSpecialCard(card)) return MAX_COPIES_SPECIAL;
    if (Number(card.r) >= 4) return MAX_COPIES_LEGENDARY;
    return MAX_COPIES_NORMAL;
  }

  let _catalogCache = null;
  let _catalogMap = null;

  function computeCardPresentation(t, r, sp) {
    const c = { t: t, r: r };
    const b = getBridge();
    let labelHtml = "";
    let descHtml = "";
    let savedArena;
    let arenaSwapped = false;
    try {
      if (typeof CUR_ARENA !== "undefined") {
        savedArena = CUR_ARENA;
        CUR_ARENA = null;
        arenaSwapped = true;
      }
      const valFn = (b && typeof b.val0 === "function") ? b.val0 : (typeof val0 === "function" ? val0 : null);
      const lblFn = (b && typeof b.cardLabel === "function") ? b.cardLabel : (typeof cardLabel === "function" ? cardLabel : null);
      const descMap = (b && b.DESC) ? b.DESC : (typeof DESC !== "undefined" ? DESC : null);

      const v = valFn ? valFn(c, 100) : 0;
      if (lblFn) {
        labelHtml = String(lblFn(c, 100) || "");
      } else {
        labelHtml = v > 0 ? String(v) : "";
      }
      if (descMap && typeof descMap[t] === "function") {
        descHtml = String(descMap[t](c, v) || "");
      }
    } catch (_) {
      labelHtml = labelHtml || "";
      descHtml = descHtml || "";
    } finally {
      if (arenaSwapped) {
        try { CUR_ARENA = savedArena; } catch (_) {}
      }
    }
    return { labelHtml: labelHtml, descHtml: descHtml };
  }

  function buildCatalog(forceRebuild) {
    if (_catalogCache && !forceRebuild) return _catalogCache;

    const b = getBridge();
    let rawList = [];

    if (b && typeof b.getCardVariants === "function") {
      try {
        const res = b.getCardVariants();
        if (Array.isArray(res) && res.length) rawList = res;
      } catch (_) {}
    }

    if (!rawList.length && typeof CODEX_ENTRIES !== "undefined" && Array.isArray(CODEX_ENTRIES)) {
      rawList = CODEX_ENTRIES.map(function (it) {
        const sp = it.cat === "spec" || isSpecialKey(it.t);
        return {
          t: String(it.t),
          r: Math.max(0, Math.min(4, Number(it.r) || 0)),
          sp: sp,
          cat: sp ? "spec" : (it.cat === "heal" ? "heal" : "dmg")
        };
      });
    }

    // Додаємо запасний мінімальний пул, якщо CODEX_ENTRIES ще не завантажено
    if (!rawList.length) {
      for (let r = 0; r <= 4; r++) {
        rawList.push({ t: "d", r: r, sp: false, cat: "dmg" });
        rawList.push({ t: "p", r: r, sp: false, cat: "dmg" });
        rawList.push({ t: "h", r: r, sp: false, cat: "heal" });
        rawList.push({ t: "g", r: r, sp: false, cat: "heal" });
      }
      getSpecPool().forEach(function (st) {
        rawList.push({ t: st, r: 3, sp: true, cat: "spec" });
      });
    }

    const seen = new Set();
    const out = [];
    const map = Object.create(null);

    for (let i = 0; i < rawList.length; i++) {
      const it = rawList[i];
      if (!it || !it.t) continue;
      const t = String(it.t);
      const sp = !!(it.sp || it.cat === "spec" || isSpecialKey(t));
      const r = Math.max(0, Math.min(4, Math.floor(Number(it.r) || 0)));
      const key = sp ? ("sp:" + t) : (t + ":" + r);
      if (seen.has(key)) continue;
      seen.add(key);

      const cat = sp ? "spec" : (it.cat === "heal" || getHealCardsStr().includes(t) ? "heal" : "dmg");
      const cost = getCardCost({ t: t, r: r, sp: sp });
      const maxCopies = getMaxCopies({ t: t, r: r, sp: sp });
      const rInfo = (typeof R !== "undefined" && R[r]) ? R[r] : RARITY_META[r];
      const meta = RARITY_META[r] || RARITY_META[0];
      const color = sp ? "#ec4899" : meta.color;
      const rarityName = sp ? "Спецкарта" : (rInfo ? (rInfo.n || rInfo.name) : meta.name);
      const name = getCardNameSafe({ t: t, r: r });
      const pres = computeCardPresentation(t, r, sp);
      const plainDesc = pres.descHtml.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
      const isFp = sp && FIRST_PRIO_SPECS.has(t);

      const entry = {
        key: key,
        t: t,
        r: r,
        sp: sp,
        cat: cat,
        cost: cost,
        maxCopies: maxCopies,
        name: name,
        rarityName: rarityName,
        color: color,
        labelHtml: pres.labelHtml,
        descHtml: pres.descHtml,
        plainDesc: plainDesc,
        isFirstPriority: isFp,
        searchBlob: (
          name + " " + rarityName + " " + plainDesc +
          (sp ? " спецкарта ультимейт" : cat === "heal" ? " лікування хіл здоров'я" : " атака шкода") +
          (isFp ? " перший номер реактивна пріоритет" : "")
        ).toLowerCase()
      };

      out.push(entry);
      map[key] = entry;
    }

    const catOrder = { dmg: 0, heal: 1, spec: 2 };
    out.sort(function (a, b) {
      if (catOrder[a.cat] !== catOrder[b.cat]) return catOrder[a.cat] - catOrder[b.cat];
      if (a.r !== b.r) return a.r - b.r;
      if (a.cost !== b.cost) return a.cost - b.cost;
      return a.name.localeCompare(b.name, "uk");
    });

    _catalogCache = out;
    _catalogMap = map;
    return out;
  }

  function getCatalogEntry(card) {
    if (!card) return null;
    if (!_catalogMap) buildCatalog();
    return _catalogMap[cardKey(card)] || null;
  }

  function sortDeckCards(deck) {
    const catOrd = { dmg: 0, heal: 1, spec: 2 };
    return deck.slice().sort(function (a, b) {
      const ca = catOrd[getCardCategory(a)];
      const cb = catOrd[getCardCategory(b)];
      if (ca !== cb) return ca - cb;
      if (a.r !== b.r) return a.r - b.r;
      return getCardNameSafe(a).localeCompare(getCardNameSafe(b), "uk");
    });
  }

  function getDeckSummary(deck) {
    const list = Array.isArray(deck) ? deck : [];
    const countsByKey = Object.create(null);
    let dmg = 0;
    let heal = 0;
    let spec = 0;
    let points = 0;
    const errors = [];

    if (!_catalogMap) buildCatalog();

    for (let i = 0; i < list.length; i++) {
      const nc = normalizeCard(list[i]);
      if (!nc) {
        errors.push("Виявлено пошкоджену карту в колоді.");
        continue;
      }
      const key = cardKey(nc);
      const entry = _catalogMap[key];
      if (!entry) {
        errors.push("Невідома комбінація карти (" + nc.t + ", рідкість " + nc.r + ").");
        continue;
      }
      const cat = entry.cat;
      if (cat === "dmg") dmg += 1;
      else if (cat === "heal") heal += 1;
      else spec += 1;

      points += entry.cost;
      countsByKey[key] = (countsByKey[key] || 0) + 1;

      if (countsByKey[key] > entry.maxCopies) {
        errors.push("Перевищено ліміт копій для «" + entry.name + "» (макс. " + entry.maxCopies + ").");
      }
    }

    const total = dmg + heal + spec;
    if (total !== REQ_TOTAL) {
      errors.push("У колоді має бути рівно " + REQ_TOTAL + " карт (зараз " + total + ").");
    }
    if (dmg !== REQ_DMG) {
      errors.push("Карт шкоди має бути рівно " + REQ_DMG + " (зараз " + dmg + ").");
    }
    if (heal !== REQ_HEAL) {
      errors.push("Карт лікування має бути рівно " + REQ_HEAL + " (зараз " + heal + ").");
    }
    if (spec !== REQ_SPEC) {
      errors.push("Спецкарта має бути рівно " + REQ_SPEC + " (зараз " + spec + ").");
    }
    if (points > MAX_BUDGET) {
      errors.push("Перевищено бюджет сили: " + points + " / " + MAX_BUDGET + " балів.");
    }

    return {
      total: total,
      dmg: dmg,
      heal: heal,
      spec: spec,
      points: points,
      maxBudget: MAX_BUDGET,
      remaining: MAX_BUDGET - points,
      countsByKey: countsByKey,
      valid: errors.length === 0,
      errors: errors
    };
  }

  function validateDeck(deck) {
    const summary = getDeckSummary(deck);
    return {
      valid: summary.valid,
      errors: summary.errors.slice(),
      summary: summary
    };
  }

  function canAddCard(deck, card) {
    const nc = normalizeCard(card);
    if (!nc) return { ok: false, reason: "Некоректна карта" };
    const entry = getCatalogEntry(nc);
    if (!entry) return { ok: false, reason: "Карта недоступна в каталозі" };

    const sum = getDeckSummary(deck);
    if (sum.total >= REQ_TOTAL) {
      return { ok: false, reason: "Колода вже заповнена (10/10 карт)" };
    }
    if (entry.cat === "dmg" && sum.dmg >= REQ_DMG) {
      return { ok: false, reason: "Досягнуто ліміт карт шкоди (" + REQ_DMG + "/" + REQ_DMG + ")" };
    }
    if (entry.cat === "heal" && sum.heal >= REQ_HEAL) {
      return { ok: false, reason: "Досягнуто ліміт карт лікування (" + REQ_HEAL + "/" + REQ_HEAL + ")" };
    }
    if (entry.cat === "spec" && sum.spec >= REQ_SPEC) {
      return { ok: false, reason: "Досягнуто ліміт спецкарт (" + REQ_SPEC + "/" + REQ_SPEC + ")" };
    }
    const curCopies = sum.countsByKey[entry.key] || 0;
    if (curCopies >= entry.maxCopies) {
      return { ok: false, reason: "Ліміт копій «" + entry.name + "» (" + curCopies + "/" + entry.maxCopies + ")" };
    }
    if (entry.cost > sum.remaining) {
      return { ok: false, reason: "Недостатньо бюджету (потрібно " + entry.cost + ", є " + sum.remaining + ")" };
    }
    return { ok: true, reason: "" };
  }

  // =========================================================================
  // 5. АВТОЗБІРКА, ГЕНЕРАТОР КОЛОД БОТІВ ТА РОЗРАХУНОК ELO
  // =========================================================================
  function pickRandom(arr) {
    if (!arr || !arr.length) return null;
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function buildValidDeckWithTarget(targetMin, targetMax, specPrefCosts, maxLegCount) {
    const cat = buildCatalog();
    const dmgByCost = { 1: [], 2: [], 3: [], 4: [], 6: [] };
    const healByCost = { 1: [], 2: [], 3: [], 4: [], 6: [] };
    const specsAll = [];

    for (let i = 0; i < cat.length; i++) {
      const it = cat[i];
      if (it.cat === "dmg" && dmgByCost[it.cost]) dmgByCost[it.cost].push(it);
      else if (it.cat === "heal" && healByCost[it.cost]) healByCost[it.cost].push(it);
      else if (it.cat === "spec") specsAll.push(it);
    }

    const prefSpecs = specsAll.filter(function (s) { return specPrefCosts.includes(s.cost); });
    const specPool = prefSpecs.length ? prefSpecs : specsAll;

    // До 60 спроб підібрати збалансовану колоду з >= 4 картами r<=2 (для 2-го кола рейтингу!)
    for (let attempt = 0; attempt < 60; attempt++) {
      const spec = pickRandom(specPool);
      if (!spec) break;

      const remBudget = Math.min(MAX_BUDGET, targetMin + Math.floor(Math.random() * (targetMax - targetMin + 1))) - spec.cost;
      if (remBudget < 9) continue;

      // Починаємо з 9 слотів по 1 балу (6 dmg + 3 heal) і розподіляємо залишок балів
      const slotCats = ["dmg", "dmg", "dmg", "dmg", "dmg", "dmg", "heal", "heal", "heal"];
      const slotCosts = [1, 1, 1, 1, 1, 1, 1, 1, 1];
      let left = remBudget - 9;
      let legUsed = 0;

      // Якщо дозволено легендарку (вартість 6 = +5 поверх бази 1) і є достатньо бюджету
      if (maxLegCount > 0 && left >= 5 && Math.random() < 0.68) {
        const legIdx = Math.floor(Math.random() * 9);
        const legPool = slotCats[legIdx] === "dmg" ? dmgByCost[6] : healByCost[6];
        if (legPool && legPool.length) {
          slotCosts[legIdx] = 6;
          left -= 5;
          legUsed += 1;
        }
      }

      // Розподіляємо решту балів по не-легендарних слотах (макс. 4 бали = червона),
      // лишаючи мінімум 4 слоти з вартістю <= 3 (r <= 2) для живучості на 2-му колі!
      let guard = 0;
      while (left > 0 && guard < 120) {
        guard += 1;
        const lowCount = slotCosts.filter(function (c) { return c <= 3; }).length;
        const candidates = [];
        for (let idx = 0; idx < 9; idx++) {
          const cur = slotCosts[idx];
          if (cur >= 4) continue;
          if (cur === 3 && lowCount <= 4) continue;
          const pool = slotCats[idx] === "dmg" ? dmgByCost[cur + 1] : healByCost[cur + 1];
          if (pool && pool.length) candidates.push(idx);
        }
        if (!candidates.length) break;
        const pickIdx = pickRandom(candidates);
        slotCosts[pickIdx] += 1;
        left -= 1;
      }

      // Заповнюємо слоти унікальними (або до 2 копій для не-легендарних) картами з каталогу
      const deck = [];
      const counts = Object.create(null);
      let ok = true;

      for (let idx = 0; idx < 9; idx++) {
        const cost = slotCosts[idx];
        const pool = slotCats[idx] === "dmg" ? dmgByCost[cost] : healByCost[cost];
        if (!pool || !pool.length) { ok = false; break; }
        // Надаємо перевагу новим картам (різноманітна колода), але допускаємо 2-гу копію якщо потрібно
        const fresh = pool.filter(function (it) { return !counts[it.key]; });
        const allowed = pool.filter(function (it) { return (counts[it.key] || 0) < it.maxCopies; });
        const chosen = fresh.length ? pickRandom(fresh) : pickRandom(allowed);
        if (!chosen) { ok = false; break; }
        counts[chosen.key] = (counts[chosen.key] || 0) + 1;
        deck.push({ t: chosen.t, r: chosen.r, sp: false });
      }

      if (!ok) continue;
      deck.push({ t: spec.t, r: spec.r, sp: true });

      const v = validateDeck(deck);
      if (v.valid) return sortDeckCards(deck);
    }

    // Детермінований гарантовано валідний фолбек (6 шкоди + 3 хілу + 1 спец = 24 бали)
    const fallback = [
      { t: "d", r: 0, sp: false }, // 1
      { t: "p", r: 1, sp: false }, // 2
      { t: "d", r: 1, sp: false }, // 2
      { t: "d", r: 2, sp: false }, // 3
      { t: "p", r: 2, sp: false }, // 3
      { t: "d", r: 3, sp: false }, // 4
      { t: "h", r: 0, sp: false }, // 1
      { t: "g", r: 1, sp: false }, // 2
      { t: "h", r: 1, sp: false }, // 2
      { t: "i", r: 3, sp: true }   // 4 => total 24
    ];
    return sortDeckCards(fallback);
  }

  function autoBuildDeck() {
    return buildValidDeckWithTarget(24, 25, [4, 5], 1);
  }

  function generateBotDeck(botElo) {
    const elo = Math.max(ELO_FLOOR, Number(botElo) || ELO_START);
    if (elo < 950) {
      return buildValidDeckWithTarget(20, 22, [3, 4], 0);
    }
    if (elo < 1250) {
      return buildValidDeckWithTarget(22, 24, [3, 4, 5], 1);
    }
    if (elo < 1600) {
      return buildValidDeckWithTarget(24, 25, [4, 5], 1);
    }
    return buildValidDeckWithTarget(25, 25, [5, 4], 1);
  }

  function calcEloDelta(myElo, oppAvgElo, won) {
    const my = Math.max(ELO_FLOOR, Number(myElo) || ELO_START);
    const opp = Math.max(ELO_FLOOR, Number(oppAvgElo) || ELO_START);
    const expected = 1 / (1 + Math.pow(10, (opp - my) / 400));
    if (won) {
      const delta = Math.round(20 + (1 - expected) * 10);
      return Math.max(20, Math.min(30, delta));
    }
    const loss = Math.round(15 + expected * 10);
    return -Math.max(15, Math.min(25, loss));
  }

  // =========================================================================
  // 6. ЗБЕРЕЖЕННЯ ТА СИНХРОНІЗАЦІЯ КОЛОДИ (localStorage + PROFILE + Cloud)
  // =========================================================================
  function parseRawDeck(raw) {
    if (!raw) return null;
    let arr = null;
    if (Array.isArray(raw)) arr = raw;
    else if (raw && Array.isArray(raw.deck)) arr = raw.deck;
    else if (raw && typeof raw === "object") {
      const vals = Object.keys(raw)
        .filter(function (k) { return /^\d+$/.test(k); })
        .sort(function (a, b) { return Number(a) - Number(b); })
        .map(function (k) { return raw[k]; });
      if (vals.length === REQ_TOTAL) arr = vals;
    }
    if (!arr || arr.length !== REQ_TOTAL) return null;
    // Зберігаємо склад 6+3+1 старих колод. Якщо є обидві карти, міняються лише ролі.
    const hasNemesis = arr.some(c => c?.t === "N");
    const hasThemis = arr.some(c => c?.t === "Т");
    const otherSpec = arr.some(c => c && c.t !== "N" && isSpecialKey(c.t));
    const norm = arr.map(c => {
      if (c?.t === "N" && otherSpec && !hasThemis) return normalizeCard({ t: "Т", r: 4 });
      if (c?.t === "Т" && !otherSpec && !hasNemesis) return normalizeCard({ t: "N", r: 4 });
      return normalizeCard(c);
    }).filter(Boolean);
    if (norm.length !== REQ_TOTAL) return null;
    const check = validateDeck(norm);
    return check.valid ? sortDeckCards(norm) : null;
  }

  function loadDeck() {
    let localDeck = null;
    let localTs = 0;
    try {
      const rawStr = localStorage.getItem(DECK_STORAGE_KEY);
      if (rawStr) localDeck = parseRawDeck(JSON.parse(rawStr));
      localTs = Number(localStorage.getItem(DECK_TS_KEY)) || 0;
    } catch (_) {}

    const prof = getProfileSafe();
    let profDeck = null;
    let profTs = 0;
    if (prof && prof.rankedDeck) {
      profDeck = parseRawDeck(prof.rankedDeck);
      profTs = Number(prof.rankedDeckUpdatedAt) || 0;
    }

    if (profDeck && localDeck) {
      return profTs >= localTs ? profDeck : localDeck;
    }
    if (profDeck) return profDeck;
    if (localDeck) {
      // Синхронізуємо локальну колоду у PROFILE, якщо там ще порожньо
      if (prof && !prof.rankedDeck) {
        prof.rankedDeck = localDeck.map(function (c) { return { t: c.t, r: c.r, sp: !!c.sp }; });
        prof.rankedDeckUpdatedAt = localTs || Date.now();
      }
      return localDeck;
    }
    return null;
  }

  function saveDeck(deck, opts) {
    const norm = Array.isArray(deck) ? deck.map(normalizeCard).filter(Boolean) : [];
    const check = validateDeck(norm);
    if (!check.valid) {
      return { ok: false, errors: check.errors, summary: check.summary };
    }
    const compact = sortDeckCards(norm).map(function (c) {
      return { t: c.t, r: c.r, sp: !!c.sp };
    });
    const now = Date.now();

    try {
      localStorage.setItem(DECK_STORAGE_KEY, JSON.stringify(compact));
      localStorage.setItem(DECK_TS_KEY, String(now));
    } catch (_) {}

    const prof = getProfileSafe();
    if (prof) {
      prof.rankedDeck = compact.map(function (c) { return { t: c.t, r: c.r, sp: !!c.sp }; });
      prof.rankedDeckUpdatedAt = now;
      saveProfileSafe();
    }

    if (!opts || !opts.skipCloud) {
      try {
        if (window.DCARD_CLOUD && typeof window.DCARD_CLOUD.syncProfileToCloud === "function") {
          window.DCARD_CLOUD.syncProfileToCloud();
        }
      } catch (_) {}
    }

    refreshMenuBadges();
    return { ok: true, deck: compact, summary: getDeckSummary(compact), errors: [] };
  }

  // Reuse the preview in the workshop without writing to a new profile on menu load.
  let starterPreview = null;
  function previewDeckCards() {
    const cards = loadDeck() || (starterPreview ||= autoBuildDeck());
    return cards.map(({t,r,sp}) => ({t,r,sp:!!sp}));
  }

  function getDeckCards() {
    const existing = loadDeck();
    if (existing) {
      return existing.map(function (c) { return { t: c.t, r: c.r, sp: !!c.sp }; });
    }
    const starter = starterPreview || autoBuildDeck();
    starterPreview = null;
    saveDeck(starter, { skipCloud: true });
    return starter.map(function (c) { return { t: c.t, r: c.r, sp: !!c.sp }; });
  }

  // =========================================================================
  // 7. СИНХРОНІЗАЦІЯ БЕЙДЖІВ ГОЛОВНОГО МЕНЮ
  // =========================================================================
  function refreshMenuBadges() {
    const eloEl = document.getElementById("rk-menu-elo");
    const lgEl = document.getElementById("rk-menu-league");
    const deckEl = document.getElementById("rk-menu-deck-status");

    if (!eloEl && !lgEl && !deckEl) return;

    const elo = getPlayerElo();
    const league = getEloLeague(elo);

    if (eloEl) {
      eloEl.innerHTML = eloIconSvg(16) + "<span>" + esc(elo) + " ELO</span>";
    }
    if (lgEl) {
      lgEl.style.setProperty("--lg-c", league.color);
      lgEl.innerHTML = league.svg + "<span>" + esc(league.name) + "</span>";
    }
    if (deckEl) {
      const cards = getDeckCards();
      const sum = getDeckSummary(cards);
      deckEl.classList.toggle("is-valid", sum.valid);
      deckEl.classList.toggle("is-invalid", !sum.valid);
      deckEl.innerHTML =
        energyIconSvg(14) +
        "<span>" + sum.total + "/" + REQ_TOTAL + " карт · " + sum.points + "/" + MAX_BUDGET + " балів</span>";
    }
  }

  // =========================================================================
  // 8. МОДАЛКА КОНСТРУКТОРА КОЛОДИ (#deckbuilder-ov)
  // =========================================================================
  let _dbOpen = false;
  let _dbDraft = [];
  let suspendedDeck = null;
  const pocket = matchMedia("(max-width: 800px)");
  const slotPositions = new WeakMap();
  let _dbCat = "all";
  let _dbRar = "all";
  let _dbQuery = "";
  let _dbReturnToSetup = false;
  let returnToRoom = null;
  let _dbFeedbackTimer = null;
  let _dbCollapseCleanup = null;
  let _dbResizeObserver = null;
  let _dbCatalogObserver = null;
  let _dbSwapTarget = null;
  let _dbPopoverState = null;
  let _dbInfoOpen = false;
  let _dbLastSwappedKey = "";
  let _dbLastSwappedTimer = null;

  function setDbFeedback(msg, kind) {
    const el = document.getElementById("db-feedback");
    if (!el) return;
    document.getElementById("db-notice").textContent = kind === "err" ? msg : "";
    el.textContent = msg;
    el.classList.remove("is-err", "is-ok");
    if (kind === "err") el.classList.add("is-err");
    else if (kind === "ok") el.classList.add("is-ok");
    if (_dbFeedbackTimer) clearTimeout(_dbFeedbackTimer);
    if (kind) {
      _dbFeedbackTimer = setTimeout(function () {
        const cur = document.getElementById("db-feedback");
        if (cur) {
          document.getElementById("db-notice").textContent = "";
          cur.classList.remove("is-err", "is-ok");
          cur.textContent = "Натисни або перетягни карту";
        }
      }, 2800);
    }
  }

  function getEligibleSwapIndices(entry) {
    if (!entry) return [];
    const sum = getDeckSummary(_dbDraft);
    const curCopies = sum.countsByKey[entry.key] || 0;
    if (curCopies >= entry.maxCopies) return [];

    const indices = [];
    for (let i = 0; i < _dbDraft.length; i++) {
      const slotCard = _dbDraft[i];
      if (!slotCard) continue;
      if (getCardCategory(slotCard) !== entry.cat) continue;
      if (cardKey(slotCard) === entry.key) continue;
      const newPoints = sum.points - getCardCost(slotCard) + entry.cost;
      if (newPoints > MAX_BUDGET) continue;
      indices.push(i);
    }
    return indices;
  }

  function buildOriginalCardFallbackHtml(entry) {
    const cat = entry.cat || getCardCategory(entry);
    const tCls = cat === "heal" ? "h" : (cat === "dmg" ? "d" : String(entry.t));
    const col = entry.sp ? "#f59e0b" : (entry.color || "#3fb950");
    const rTag = entry.sp
      ? '<span class="spec-badge" title="Унікальна спецкарта"><span>СПЕЦ</span></span>'
      : '<span class="r-tag" style="--rc:' + col + '">' + esc(entry.rarityName) + '</span>';
    const fxCls = cat === "spec" ? "fx-spec" : (cat === "heal" ? "fx-heal" : "fx-dmg");
    const fxPill = '<span class="fx-pill ' + fxCls + '">' + getCatIconSvg(cat, 10) + '</span>';
    return (
      '<div class="card r' + entry.r + ' t' + esc(tCls) + (entry.sp ? " spec" : "") + '" style="--c:' + col + '">' +
        rTag +
        '<span class="ic">' + getCardIconHtml(entry) + '</span>' +
        '<div class="v-wrap"><span class="v">' + (entry.labelHtml || "") + '</span>' + fxPill + '</div>' +
        '<small>' + esc(entry.name) + '</small>' +
      '</div>'
    );
  }

  function renderOriginalDeckCard(entry, opts) {
    const b = getBridge();
    let battleCardHtml = "";
    if (b && typeof b.renderBattleCardHtml === "function") {
      try {
        battleCardHtml = b.renderBattleCardHtml({ t: entry.t, r: entry.r, sp: !!entry.sp });
      } catch (_) {
        battleCardHtml = "";
      }
    }
    if (!battleCardHtml) {
      battleCardHtml = buildOriginalCardFallbackHtml(entry);
    }

    const costBadgeHtml =
      '<span class="db-cost-pill" style="--rc:' + entry.color + '" title="Вартість у бюджеті: ' + entry.cost + ' балів">' +
        '<b>' + entry.cost + '</b>' +
        '<small>б.</small>' +
      '</span>';

    let copyBadgeHtml = "";
    if (opts && opts.mode === "catalog") {
      const curCopies = (opts && typeof opts.curCopies === "number") ? opts.curCopies : 0;
      const isMaxed = curCopies >= entry.maxCopies;
      copyBadgeHtml =
        '<span class="db-copy-pill' + (isMaxed ? " is-maxed" : (curCopies > 0 ? " is-partial" : "")) + '">' +
          '<span>' + curCopies + '/' + entry.maxCopies + '</span>' +
        '</span>';
    }

    return (
      '<span class="db-card-stage" aria-hidden="true">' +
        battleCardHtml +
      '</span>' +
      costBadgeHtml +
      copyBadgeHtml
    );
  }

  function syncDbCardScales() {
    const tray = document.getElementById("db-tray");
    if (tray) {
      const sampleSlot = tray.querySelector(".db-tray-slot");
      if (sampleSlot) {
        const w = sampleSlot.clientWidth || sampleSlot.offsetWidth;
        if (w > 10) tray.style.setProperty("--db-tray-scale", (w / 78).toFixed(4));
      }
    }
    const grid = document.getElementById("db-catalog");
    if (grid) {
      const sampleTile = grid.querySelector(".db-card-tile");
      if (sampleTile) {
        const w = sampleTile.clientWidth || sampleTile.offsetWidth;
        if (w > 10) grid.style.setProperty("--db-cat-scale", (w / 78).toFixed(4));
      }
    }
  }

  function updateCollapsedMiniHud(sum) {
    const miniBudget = document.getElementById("db-mini-budget");
    if (miniBudget) {
      miniBudget.innerHTML = energyIconSvg(13) + "<span>" + sum.points + "/" + MAX_BUDGET + "</span>";
      miniBudget.classList.toggle("is-full", sum.points === MAX_BUDGET);
      miniBudget.classList.toggle("is-over", sum.points > MAX_BUDGET);
    }
    document.getElementById("db-mini-total").textContent = _dbDraft.length + "/10";
    const miniSave = document.getElementById("db-mini-save");
    if (miniSave) {
      miniSave.classList.toggle("is-disabled", !sum.valid);
      miniSave.setAttribute("aria-disabled", sum.valid ? "false" : "true");
    }
  }

  function updateSwapUi() {
    const banner = document.getElementById("db-swap-banner");
    const bannerTxt = document.getElementById("db-swap-banner-txt");
    const modalEl = document.querySelector("#deckbuilder-ov .db-modal");
    const isSwap = !!_dbSwapTarget;

    if (modalEl) modalEl.classList.toggle("is-swap-mode", isSwap);

    if (banner) {
      banner.hidden = !isSwap;
      if (isSwap && bannerTxt) {
        bannerTxt.innerHTML = swapIconSvg(15) + '<span>Обери карту в колоді для заміни «' + esc(_dbSwapTarget.name) + '»</span>';
      }
    }

    const eligibleSet = new Set(isSwap ? getEligibleSwapIndices(_dbSwapTarget) : []);
    const traySlots = document.querySelectorAll("#db-tray .db-tray-slot");
    for (let i = 0; i < traySlots.length; i++) {
      const slot = traySlots[i];
      if (!isSwap) {
        slot.classList.remove("is-swap-eligible", "is-swap-dimmed");
        continue;
      }
      const idxAttr = slot.getAttribute("data-deck-idx");
      const idx = idxAttr !== null ? Number(idxAttr) : -1;
      const ok = slot.classList.contains("is-filled") && Number.isInteger(idx) && eligibleSet.has(idx);
      slot.classList.toggle("is-swap-eligible", ok);
      slot.classList.toggle("is-swap-dimmed", !ok);
    }

    const tiles = document.querySelectorAll("#db-catalog .db-card-tile");
    for (let i = 0; i < tiles.length; i++) {
      const tile = tiles[i];
      const key = tile.getAttribute("data-key") || "";
      tile.classList.toggle("is-swap-source", isSwap && key === _dbSwapTarget.key);
    }
  }

  function enterSwapMode(entry) {
    if (!entry) return;
    closeCardPopover();
    _dbSwapTarget = entry;
    updateSwapUi();
    playSnd("click");

    const modalEl = document.querySelector("#deckbuilder-ov .db-modal");
    if (modalEl && typeof modalEl.scrollTo === "function") {
      modalEl.scrollTo({ top: 0, behavior: "smooth" });
    } else if (modalEl) {
      modalEl.scrollTop = 0;
    }
  }

  function cancelSwapMode(silent) {
    if (!_dbSwapTarget) return;
    _dbSwapTarget = null;
    updateSwapUi();
    if (!silent) playSnd("click");
  }

  function addToDraft(entry) {
    const card={ t:entry.t, r:entry.r, sp:!!entry.sp };
    const check=canAddCard(_dbDraft,card);
    closeCardPopover();
    if (!check.ok) {
      playSnd("err");
      setDbFeedback(check.reason,"err");
      return;
    }
    playSnd("card");
    _dbDraft.push(card);
    _dbDraft=sortDeckCards(_dbDraft);
    renderDbHudAndTray();
    updateCatalogStatesInPlace();
  }
  function bindDeckDrag(modal) {
    const catalog=modal.querySelector("#db-catalog");
    const tray=modal.querySelector("#db-tray");
    const events=new AbortController();
    const opts={signal:events.signal};
    let drag=null, suppressClick=false;
    function release() {
      if (!drag) return;
      const prev=drag;
      drag=null;
      prev.preview?.remove();
      if (catalog.hasPointerCapture(prev.id)) catalog.releasePointerCapture(prev.id);
      for (const slot of tray.querySelectorAll(".db-tray-slot")) slot.classList.remove("db-allow","db-over");
      modal.classList.remove("db-grabbing");
    }
    function target(e){
      return document.elementFromPoint(e.clientX,e.clientY)?.closest("#db-tray .db-allow");
    }
    function lift(){
      closeCardPopover();
      cancelSwapMode(true);
      suppressClick=true;
      const {entry}=drag;
      const targets=getEligibleSwapIndices(entry);
      const add=canAddCard(_dbDraft,entry);
      for (const slot of tray.querySelectorAll(".db-tray-slot")) {
        const valid=slot.classList.contains("is-empty") ?
          add.ok && slot.classList.contains("is-"+entry.cat) :
          targets.includes(Number(slot.dataset.deckIdx));
        slot.classList.toggle("db-allow",valid);
      }
      modal.classList.add("db-grabbing");
      modal.scrollTop=0;
      const preview=document.createElement("div");
      preview.className="db-flight";
      preview.setAttribute("aria-hidden","true");
      const body=renderOriginalDeckCard(entry,{mode:"deck"});
      preview.innerHTML=window.uniquifySvgIds?window.uniquifySvgIds(body):body;
      document.body.appendChild(preview);
      drag.preview=preview;
      playSnd("cardPickup");
    }
    catalog.addEventListener("pointerdown",e=>{
      if (pocket.matches) return;
      if (drag || e.button!==0 || !e.isPrimary) return;
      suppressClick=false;
      const tile=e.target.closest(".db-card-tile");
      if(!tile || (e.pointerType==="touch"&&!e.target.closest(".db-grip")))return;
      const entry=_catalogMap?.[tile.dataset.key];
      if (!entry) return;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,entry};
    },opts);
    window.addEventListener("pointermove",e=>{
      if (!drag||e.pointerId!==drag.id) return;
      if (!drag.preview) {
        if (Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7) return;
        if(e.isTrusted)catalog.setPointerCapture(e.pointerId);
        lift();
      }
      const hovered=target(e);
      if(hovered!==drag.hovered){
        drag.hovered?.classList.remove("db-over");
        hovered?.classList.add("db-over");
        drag.hovered=hovered;
      }
      const tilt=matchMedia("(prefers-reduced-motion: reduce)").matches?0:Math.max(-12,Math.min(12,(e.clientX-drag.x)/21));
      drag.preview.style.transform="translate3d("+e.clientX+"px,"+e.clientY+"px,0) translate(-50%,-78%) perspective(420px) rotateY("+tilt+"deg)";
    },opts);
    window.addEventListener("pointerup",e=>{
      if (!drag||e.pointerId!==drag.id)return;
      const {entry,preview}=drag;
      const slot=preview && target(e);
      release();
      if(!preview)return;
      if (!slot) {
        if(document.elementFromPoint(e.clientX,e.clientY)?.closest("#db-tray")){
          setDbFeedback("Потрібне місце відповідного типу й достатньо балів.","err");
          playSnd("err");
        }
        return;
      }
      if(slot.classList.contains("is-empty"))addToDraft(entry);
      else {
        _dbSwapTarget=entry;
        performSwap(Number(slot.dataset.deckIdx));
      }
    },opts);
    catalog.addEventListener("click",e=>{
      if(suppressClick && e.detail>0){e.preventDefault();e.stopImmediatePropagation()}
      suppressClick=false;
    },{...opts,capture:true});
    window.addEventListener("pointercancel",release,opts);
    window.addEventListener("blur",release,opts);
    window.addEventListener("keydown",e=>{if(e.key==="Escape"&&drag){release();e.stopPropagation()}},{...opts,capture:true});
    catalog.addEventListener("dragstart",e=>e.preventDefault(),opts);
    return ()=>{release();events.abort()};
  }
  function performSwap(deckIdx) {
    if (!_dbSwapTarget) return;
    const eligible = getEligibleSwapIndices(_dbSwapTarget);
    if (!eligible.includes(deckIdx)) {
      playSnd("err");
      return;
    }
    const swappedName = _dbSwapTarget.name;
    const swappedKey = _dbSwapTarget.key;
    _dbDraft[deckIdx] = { t: _dbSwapTarget.t, r: _dbSwapTarget.r, sp: !!_dbSwapTarget.sp };
    _dbDraft = sortDeckCards(_dbDraft);
    _dbSwapTarget = null;
    _dbLastSwappedKey = swappedKey;
    if (_dbLastSwappedTimer) clearTimeout(_dbLastSwappedTimer);
    _dbLastSwappedTimer = setTimeout(function () {
      _dbLastSwappedKey = "";
      document.querySelectorAll("#db-tray .db-tray-slot.is-swap-flash").forEach(function (el) {
        el.classList.remove("is-swap-flash");
      });
    }, 650);

    playSnd("card");
    renderDbHudAndTray();
    updateCatalogStatesInPlace();
    setDbFeedback("Замінено на «" + swappedName + "».", "ok");
  }

  function closeCardPopover() {
    const pop = document.getElementById("db-popover");
    if (pop) {
      pop.classList.remove("is-open");
      pop.setAttribute("aria-hidden", "true");
    }
    document.querySelectorAll(".is-popover-target").forEach(function (el) {
      el.classList.remove("is-popover-target");
    });
    _dbPopoverState = null;
  }

  function positionCardPopover(pop, triggerEl) {
    if (!pop || !triggerEl) return;
    const tr = triggerEl.getBoundingClientRect();
    const modalEl = document.querySelector("#deckbuilder-ov .db-modal");
    const mr = modalEl ? modalEl.getBoundingClientRect() : { left: 8, top: 8, right: window.innerWidth - 8, bottom: window.innerHeight - 8 };

    const boundLeft = Math.max(8, mr.left + 8);
    const boundRight = Math.min(window.innerWidth - 8, mr.right - 8);
    const boundTop = Math.max(8, mr.top + 8);
    const boundBottom = Math.min(window.innerHeight - 8, mr.bottom - 8);

    const pw = pop.offsetWidth || 184;
    const ph = pop.offsetHeight || 112;

    let left = tr.left + tr.width / 2 - pw / 2;
    left = Math.max(boundLeft, Math.min(boundRight - pw, left));

    let top = tr.top - ph - 8;
    if (top < boundTop) {
      top = tr.bottom + 8;
    }
    top = Math.max(boundTop, Math.min(boundBottom - ph, top));

    pop.style.left = Math.round(left) + "px";
    pop.style.top = Math.round(top) + "px";
  }

  function openCardPopover(opts) {
    const pop = document.getElementById("db-popover");
    if (!pop || !opts || !opts.entry || !opts.triggerEl) return;

    const sameTrigger = _dbPopoverState && _dbPopoverState.triggerEl === opts.triggerEl;
    closeCardPopover();
    if (sameTrigger) return;

    const entry = opts.entry;
    const sum = getDeckSummary(_dbDraft);
    const curCopies = sum.countsByKey[entry.key] || 0;
    const isMaxed = curCopies >= entry.maxCopies;

    let actionBtnHtml = "";
    let reasonHtml = "";

    if (opts.mode === "deck") {
      actionBtnHtml =
        '<button type="button" class="db-pop-btn is-remove" data-pop-act="remove">' +
          removeIconSvg(14) + '<span>Зняти</span>' +
        '</button>';
    } else {
      const directCheck = canAddCard(_dbDraft, entry);
      const eligibleSwaps = getEligibleSwapIndices(entry);
      if (isMaxed) {
        actionBtnHtml =
          '<button type="button" class="db-pop-btn is-maxed" disabled>' +
            checkIconSvg(13) + '<span>Максимум (' + curCopies + '/' + entry.maxCopies + ')</span>' +
          '</button>';
      } else if (directCheck.ok) {
        actionBtnHtml =
          '<button type="button" class="db-pop-btn is-add" data-pop-act="add">' +
            plusIconSvg(14) + '<span>В колоду</span>' +
          '</button>';
      } else if (eligibleSwaps.length > 0) {
        actionBtnHtml =
          '<button type="button" class="db-pop-btn is-swap" data-pop-act="swap">' +
            swapIconSvg(14) + '<span>Замінити</span>' +
          '</button>';
      } else {
        actionBtnHtml =
          '<button type="button" class="db-pop-btn is-disabled" disabled>' +
            swapIconSvg(14) + '<span>Замінити</span>' +
          '</button>';
        reasonHtml = '<div class="db-pop-reason">' + esc(directCheck.reason || "Недостатньо бюджету") + '</div>';
      }
    }

    pop.className = "db-popover r" + entry.r + (entry.sp ? " is-spec" : "");
    pop.style.setProperty("--rc", entry.color);
    pop.innerHTML =
      '<div class="db-pop-head">' +
        '<span class="db-pop-name">' + esc(entry.name) + '</span>' +
        '<span class="db-pop-cost">' + energyIconSvg(12) + '<b>' + entry.cost + '</b></span>' +
      '</div>' +
      '<div class="db-pop-actions">' +
        actionBtnHtml +
        '<button type="button" class="db-pop-btn is-info" data-pop-act="info">' +
          infoIconSvg(14) + '<span>Інфо</span>' +
        '</button>' +
      '</div>' +
      reasonHtml;

    _dbPopoverState = {
      mode: opts.mode,
      entry: entry,
      deckIdx: typeof opts.deckIdx === "number" ? opts.deckIdx : -1,
      triggerEl: opts.triggerEl
    };
    opts.triggerEl.classList.add("is-popover-target");

    pop.setAttribute("aria-hidden", "false");
    positionCardPopover(pop, opts.triggerEl);
    window.requestAnimationFrame(function () {
      if (_dbPopoverState && _dbPopoverState.triggerEl === opts.triggerEl) {
        pop.classList.add("is-open");
      }
    });
    playSnd("click");
  }

  function closeCardInfoModal() {
    const ov = document.getElementById("db-card-info-ov");
    if (!ov) return;
    ov.classList.remove("is-open");
    ov.setAttribute("aria-hidden", "true");
    _dbInfoOpen = false;
  }

  function openCardInfoModal(entry) {
    const ov = document.getElementById("db-card-info-ov");
    if (!ov || !entry) return;
    closeCardPopover();

    const catLbl = entry.cat === "spec"
      ? "Спецкарта"
      : (entry.cat === "heal" ? "Лікування" : "Шкода");
    const fpBadge = entry.isFirstPriority
      ? '<span class="db-info-badge is-fp">' + sparkleIconSvg(11) + '<span>Перший номер</span></span>'
      : "";
    const descContent = entry.descHtml || esc(entry.plainDesc || "Унікальний артефакт Дуелі Артефактів.");

    ov.innerHTML =
      '<div class="db-info-modal r' + entry.r + (entry.sp ? " is-spec" : "") + '" role="dialog" aria-modal="true" aria-labelledby="db-info-title" style="--rc:' + entry.color + '">' +
        '<div class="db-info-head">' +
          '<div class="db-info-head-txt">' +
            '<h3 id="db-info-title" class="db-info-title">' + esc(entry.name) + '</h3>' +
            '<div class="db-info-badges">' +
              '<span class="db-info-badge is-rar">' + esc(entry.rarityName) + '</span>' +
              '<span class="db-info-badge is-cat is-' + entry.cat + '">' + getCatIconSvg(entry.cat, 11) + '<span>' + esc(catLbl) + '</span></span>' +
              fpBadge +
            '</div>' +
          '</div>' +
          '<button type="button" class="db-info-close" id="db-info-close" aria-label="Закрити">' + closeIconSvg(16) + '</button>' +
        '</div>' +
        '<div class="db-info-body">' +
          '<div class="db-info-card-wrap">' +
            '<div class="db-card-host db-info-card r' + entry.r + (entry.sp ? " is-spec" : "") + '" style="--rc:' + entry.color + '">' +
              renderOriginalDeckCard(entry, { mode: "info" }) +
            '</div>' +
          '</div>' +
          '<div class="db-info-details">' +
            '<div class="db-info-stats-grid">' +
              '<div class="db-info-stat-box">' +
                '<span class="db-info-stat-lbl">Вартість</span>' +
                '<span class="db-info-stat-val">' + energyIconSvg(14) + '<b>' + entry.cost + '</b></span>' +
              '</div>' +
              '<div class="db-info-stat-box">' +
                '<span class="db-info-stat-lbl">Ефект</span>' +
                '<span class="db-info-stat-val">' + (entry.labelHtml || "—") + '</span>' +
              '</div>' +
              '<div class="db-info-stat-box">' +
                '<span class="db-info-stat-lbl">Макс. копій</span>' +
                '<span class="db-info-stat-val"><b>' + entry.maxCopies + '</b></span>' +
              '</div>' +
            '</div>' +
            '<div class="db-info-desc-box">' +
              '<div class="db-info-desc-lbl">Опис та механіка</div>' +
              '<div class="db-info-desc">' + descContent + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="db-info-foot">' +
          '<button type="button" class="db-info-ok" id="db-info-ok">Закрити</button>' +
        '</div>' +
      '</div>';

    const closeBtn = document.getElementById("db-info-close");
    const okBtn = document.getElementById("db-info-ok");
    if (closeBtn) closeBtn.addEventListener("click", closeCardInfoModal);
    if (okBtn) okBtn.addEventListener("click", closeCardInfoModal);

    ov.classList.add("is-open");
    ov.setAttribute("aria-hidden", "false");
    _dbInfoOpen = true;
    playSnd("click");
  }

  function renderDbHudAndTray() {
    const sum = getDeckSummary(_dbDraft);
    const filled = document.getElementById("db-filled");
    document.getElementById("db-summary").textContent = `Шкода ${sum.dmg}/6 · Лікування ${sum.heal}/3 · Спец ${sum.spec}/1`;
    if (filled) filled.textContent = sum.total + "/10";

    // Прогрес-бар бюджету (тільки transform: scaleX — GPU-only!)
    const budgetVal = document.getElementById("db-budget-val");
    const budgetFill = document.getElementById("db-budget-fill");
    const budgetBox = document.getElementById("db-budget");
    if (budgetVal) budgetVal.textContent = sum.points + " / " + MAX_BUDGET;
    if (budgetFill) {
      const ratio = Math.max(0, Math.min(1, sum.points / MAX_BUDGET));
      budgetFill.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }
    if (budgetBox) {
      budgetBox.classList.toggle("is-full", sum.points === MAX_BUDGET);
      budgetBox.classList.toggle("is-over", sum.points > MAX_BUDGET);
    }

    // Кнопка збереження
    const saveBtn = document.getElementById("db-save-btn");
    if (saveBtn) {
      saveBtn.classList.toggle("is-disabled", !sum.valid);
      saveBtn.setAttribute("aria-disabled", sum.valid ? "false" : "true");
    }

    updateCollapsedMiniHud(sum);

    // Активний лоток 5x2 (6 Шкоди, 3 Лікування, 1 Спец)
    const tray = document.getElementById("db-tray");
    if (!tray) return;

    const dmgCards = [];
    const healCards = [];
    const specCards = [];
    for (let i = 0; i < _dbDraft.length; i++) {
      const c = _dbDraft[i];
      const cat = getCardCategory(c);
      const item = { card: c, idx: i };
      if (cat === "dmg") dmgCards.push(item);
      else if (cat === "heal") healCards.push(item);
      else specCards.push(item);
    }

    const slotSpecs = [
      { list: dmgCards, count: REQ_DMG, cls: "is-dmg", emptyLbl: "Шкода" },
      { list: healCards, count: REQ_HEAL, cls: "is-heal", emptyLbl: "Лікування" },
      { list: specCards, count: REQ_SPEC, cls: "is-spec", emptyLbl: "Спец" }
    ];

    let flashedOnce = false;
    const parts = [];
    for (let g = 0; g < slotSpecs.length; g++) {
      const grp = slotSpecs[g];
      if (pocket.matches && grp.cls === "is-spec") grp.emptyLbl = "Спецкарта";
      parts.push('<section class="db-group ' + grp.cls + '" style="--slots:' + grp.count + '">' +
        '<h3>' + grp.emptyLbl + ' <span>' + grp.list.length + '/' + grp.count + '</span></h3>');
      const slots = Array(grp.count).fill(null);
      for (const pair of grp.list) {
        const pos = pocket.matches ? slotPositions.get(pair.card) : undefined;
        if (pos !== undefined) slots[pos] = pair;
      }
      for (const pair of grp.list) {
        if (!slots.includes(pair)) slots[slots.indexOf(null)] = pair;
      }
      for (let s = 0; s < grp.count; s++) {
        const pair = slots[s];
        if (pair && pocket.matches) slotPositions.set(pair.card,s);
        if (!pair) {
          parts.push(
            '<button type="button" class="db-tray-slot db-artifact-slot ' + grp.cls + ' is-empty">' +
              '<span class="db-slot-plus" aria-hidden="true">' + plusIconSvg(18) + '</span>' +
              '<span class="db-slot-empty-lbl">' + grp.emptyLbl + '</span>' +
            '</button>'
          );
        } else {
          const entry = getCatalogEntry(pair.card) || {
            key: cardKey(pair.card),
            t: pair.card.t,
            r: pair.card.r,
            sp: !!pair.card.sp,
            cat: getCardCategory(pair.card),
            cost: getCardCost(pair.card),
            maxCopies: getMaxCopies(pair.card),
            name: getCardNameSafe(pair.card),
            rarityName: RARITY_META[pair.card.r] ? RARITY_META[pair.card.r].name : "Зелена",
            color: pair.card.sp ? "#ec4899" : (RARITY_META[pair.card.r] ? RARITY_META[pair.card.r].color : "#22c55e"),
            labelHtml: ""
          };
          const shouldFlash = _dbLastSwappedKey && entry.key === _dbLastSwappedKey && !flashedOnce;
          if (shouldFlash) flashedOnce = true;

          parts.push(
            '<button type="button" class="db-tray-slot db-card-host ' + grp.cls + ' is-filled r' + entry.r +
            (entry.sp ? " is-spec" : "") +
            (shouldFlash ? " is-swap-flash" : "") + '"' +
            ' data-deck-idx="' + pair.idx + '" data-key="' + esc(entry.key) + '"' +
            ' style="--rc:' + entry.color + '" aria-label="' + esc(entry.name) + '">' +
              renderOriginalDeckCard(entry, { mode: "deck" }) +
            '</button>'
          );
        }
      }
      parts.push("</section>");
    }
    tray.innerHTML = parts.join("");
    updateSwapUi();
    window.requestAnimationFrame(syncDbCardScales);
  }

  function updateCatalogStatesInPlace() {
    const grid = document.getElementById("db-catalog");
    if (!grid) return;
    const sum = getDeckSummary(_dbDraft);
    const tiles = grid.querySelectorAll(".db-card-tile");

    for (let i = 0; i < tiles.length; i++) {
      const tile = tiles[i];
      const t = tile.getAttribute("data-t");
      const r = Number(tile.getAttribute("data-r")) || 0;
      const sp = tile.getAttribute("data-sp") === "1";
      const key = sp ? ("sp:" + t) : (t + ":" + r);
      const entry = _catalogMap ? _catalogMap[key] : null;
      if (!entry) continue;

      const curCopies = sum.countsByKey[key] || 0;
      const isMaxed = curCopies >= entry.maxCopies;
      tile.classList.toggle("is-in-deck", curCopies > 0);
      tile.classList.toggle("is-maxed", isMaxed);
      tile.classList.toggle("is-swap-source", !!(_dbSwapTarget && _dbSwapTarget.key === key));

      const cpEl = tile.querySelector(".db-copy-pill");
      if (cpEl) {
        cpEl.classList.toggle("is-maxed", isMaxed);
        cpEl.classList.toggle("is-partial", curCopies > 0 && !isMaxed);
        const label = curCopies + "/" + entry.maxCopies;
        if (cpEl.firstElementChild.textContent !== label) cpEl.firstElementChild.textContent = label;
      }
    }
    updateSwapUi();
  }

  function stopCatalogObserver() {
    _dbCatalogObserver?.disconnect();
    _dbCatalogObserver = null;
  }

  function catalogFace(entry, counts) {
    return renderOriginalDeckCard(entry, { mode: "catalog", curCopies: counts[entry.key] || 0 }) +
      '<span class="db-grip" aria-hidden="true"><svg class="ui-svg" viewBox="0 0 24 12"><path d="M4 4h16M4 8h16" stroke="currentColor" stroke-width="2"/></svg></span>';
  }

  function renderDbCatalog() {
    stopCatalogObserver();
    const grid = document.getElementById("db-catalog");
    if (!grid) return;

    const all = buildCatalog();
    const q = _dbQuery.trim().toLowerCase();
    const sum = getDeckSummary(_dbDraft);

    const filtered = all.filter(function (it) {
      if (_dbCat !== "all" && it.cat !== _dbCat) return false;
      if (_dbRar !== "all" && String(it.r) !== String(_dbRar)) return false;
      if (q && !it.searchBlob.includes(q)) return false;
      return true;
    });

    const order = document.getElementById("db-order").value;
    if (order === "name") filtered.sort((a,b) => a.name.localeCompare(b.name,"uk"));
    if (order === "power") filtered.sort((a,b) => b.cost-a.cost);
    const activeFilters = Number(_dbCat !== "all") + Number(_dbRar !== "all") + Number(order !== "base");
    const filterButton = document.getElementById("db-filters");
    filterButton.classList.toggle("is-active", activeFilters > 0);
    filterButton.dataset.count = activeFilters || "";
    if (!filtered.length) {
      grid.innerHTML = '<div class="db-empty">За цим фільтром карт не знайдено. Спробуй змінити рідкість або пошуковий запит.</div>';
      const modalEl = document.querySelector("#deckbuilder-ov .db-modal");
      const headEl = document.getElementById("db-head");
      if (modalEl && headEl && modalEl.scrollTop < 15) headEl.classList.remove("is-collapsed");
      return;
    }

    // The buttons keep their aspect ratio, focus and position even without the SVG.
    const lazy = window.IntersectionObserver && window.matchMedia("(pointer: coarse), (max-width: 830px)").matches;
    const html = [];
    for (let i = 0; i < filtered.length; i++) {
      const it = filtered[i];
      const curCopies = sum.countsByKey[it.key] || 0;
      const isMaxed = curCopies >= it.maxCopies;
      const isSwapSource = !!(_dbSwapTarget && _dbSwapTarget.key === it.key);

      html.push(
        '<button type="button" class="db-card-tile db-card-host r' + it.r +
        (it.sp ? " is-spec" : "") +
        (curCopies > 0 ? " is-in-deck" : "") +
        (isMaxed ? " is-maxed" : "") +
        (isSwapSource ? " is-swap-source" : "") + '"' +
        ' data-t="' + esc(it.t) + '" data-r="' + it.r + '" data-sp="' + (it.sp ? "1" : "0") + '" data-key="' + esc(it.key) + '"' +
        ' style="--rc:' + it.color + '" aria-label="' + esc(it.name) + '">' +
          (lazy && i >= 12 ? "" : catalogFace(it, sum.countsByKey)) +
        '</button>'
      );
    }

    grid.innerHTML = html.join("");
    if (lazy) {
      _dbCatalogObserver = new IntersectionObserver((changes, observer) => {
        if (observer !== _dbCatalogObserver) return;
        let counts;
        for (const {target: tile, isIntersecting} of changes) {
          if (!isIntersecting) {
            if (tile.firstChild) tile.replaceChildren();
          } else if (!tile.firstChild) {
            counts ??= getDeckSummary(_dbDraft).countsByKey;
            tile.innerHTML = catalogFace(_catalogMap[tile.dataset.key], counts);
          }
        }
      }, {root: grid.closest(".db-modal"), rootMargin: "480px 0px"});
      for (const tile of grid.children) _dbCatalogObserver.observe(tile);
    }
    window.requestAnimationFrame(syncDbCardScales);
  }

  function bindDbCollapsibleHeader(scrollEl, headEl) {
    if (!scrollEl || !headEl) return function () {};
    let externalCleanup = null;
    if (typeof window.DCARD_bindCollapsibleHeader === "function") {
      externalCleanup = window.DCARD_bindCollapsibleHeader(scrollEl, headEl, { collapseAt: 40, expandAt: 15 });
    }

    let rafId = 0;
    function syncHeaderFallback() {
      rafId = 0;
      if (_dbPopoverState) closeCardPopover();
      if (externalCleanup) return;
      const top = scrollEl.scrollTop || 0;
      const collapsed = headEl.classList.contains("is-collapsed");
      if (!collapsed && top > 40 && (scrollEl.scrollHeight - scrollEl.clientHeight > 90)) {
        headEl.classList.add("is-collapsed");
      } else if (collapsed && top < 15) {
        headEl.classList.remove("is-collapsed");
      }
    }

    function onScroll() {
      if (!rafId) rafId = window.requestAnimationFrame(syncHeaderFallback);
    }

    scrollEl.addEventListener("scroll", onScroll, { passive: true });
    return function () {
      scrollEl.removeEventListener("scroll", onScroll);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (typeof externalCleanup === "function") {
        try { externalCleanup(); } catch (_) {}
      }
    };
  }

  // Local copies stay independent of the active, cloud-synced ranked deck.
  function openDeckShelf() {
    const sum = getDeckSummary(_dbDraft);
    const key = "dcard_workshop_v1:" + (window.DCARD_FB?.uid || "local");
    const emblems = [swordIconSvg, heartIconSvg, sparkleIconSvg, energyIconSvg];
    const labels = ["Меч", "Серце", "Зірка", "Енергія"];
    const dialog = document.createElement("dialog");
    dialog.id = "db-shelf";
    dialog.setAttribute("aria-labelledby", "db-shelf-title");
    const costs = new Map(), effects = new Map();
    const count = (map,k) => map.set(k,(map.get(k)||0)+1);
    for (const card of _dbDraft) {
      count(costs,getCardCost(card));
      for (const group of collectionEffects(card)) count(effects,group);
    }
    const rarity = RARITY_META.map(m => '<span style="border-color:'+m.color+'">'+m.name+' <b>'+_dbDraft.filter(c=>c.r===m.r).length+'</b></span>').join("");
    const breakdown = [...costs].sort((a,b)=>a[0]-b[0]).map(([price,n])=>n+" × "+price+" б.").join(" · ");
    const tags = [...effects].map(([tag,n])=>esc(tag)+" ("+n+")").join(" · ");
    dialog.innerHTML =
      '<header><h2 id="db-shelf-title">Мої колоди</h2><button type="button" aria-label="Закрити">'+closeIconSvg(18)+'</button></header>'+
      '<strong>Заповнено '+sum.total+'/10 · Вільно '+(10-sum.total)+' · Бюджет '+sum.points+'/'+sum.maxBudget+'</strong>'+
      '<p>Шкода '+sum.dmg+'/6 · Лікування '+sum.heal+'/3 · Спецкарти '+sum.spec+'/1</p>'+
      '<div class="db-dist">'+rarity+'</div>'+
      '<p>Вартість карт — '+(breakdown||"колода порожня")+'</p>'+
      '<p>Ефекти в описах — '+(tags||"немає позначок")+'</p>'+
      '<form><input maxlength="32" placeholder="Назва колоди" required aria-label="Назва колоди">'+
      '<div class="db-crests">'+emblems.map((fn,i)=>'<button type="button" aria-pressed="'+(i===0)+'" aria-label="'+labels[i]+'">'+fn(22)+'</button>').join("")+'</div>'+
      '<button type="submit">Зберегти копію</button></form>'+
      '<small>Копії зберігаються на цьому пристрої. Щоб грати обраною колодою, відкрий її та натисни «Зберегти» в майстерні.</small>'+
      '<p role="status"></p><section></section>';
    document.getElementById("deckbuilder-ov").append(dialog);
    const q = s => dialog.querySelector(s);
    const status = q("[role=status]"), input = q("input"), list = q("section");
    const submit = q("[type=submit]");
    let crest = 0, items;
    q("header button").onclick = () => dialog.close();
    dialog.onclose = () => dialog.remove();
    dialog.addEventListener("keydown",e=>e.stopPropagation());
    dialog.querySelectorAll(".db-crests button").forEach((el,i)=>el.onclick=()=>{
      q('[aria-pressed=true]').setAttribute("aria-pressed","false");
      el.setAttribute("aria-pressed","true");
      crest=i;
    });
    function save(next) {
      try {
        localStorage.setItem(key,JSON.stringify(next));
        items=next;
        render();
        return true;
      } catch (_) {
        status.textContent="Не вдалося записати колоди на пристрій.";
        return false;
      }
    }
    function render() {
      list.replaceChildren();
      for (const item of items) {
        const row=document.createElement("div"), load=document.createElement("button"), del=document.createElement("button");
        load.innerHTML=emblems[item.crest](21);
        load.append(document.createTextNode(item.name+" · "+getDeckSummary(item.cards).points+" б."));
        load.onclick=()=>{
          closeCardPopover();
          cancelSwapMode(true);
          _dbDraft=item.cards.map(normalizeCard);
          renderDbHudAndTray();
          updateCatalogStatesInPlace();
          dialog.close();
          setDbFeedback("Відкрито «"+item.name+"»","ok");
        };
        del.textContent="Видалити";
        del.onclick=()=>{
          if (del.textContent==="Видалити") { del.textContent="Підтвердити"; return; }
          if(save(items.filter(other=>other!==item)))status.textContent="Копію видалено.";
        };
        row.append(load,del);
        list.append(row);
      }
    }
    q("form").onsubmit=e=>{
      e.preventDefault();
      const name=input.value.trim();
      if(!name || !sum.valid || submit.disabled)return;
      if(items.some(item=>item.name===name)){status.textContent="Ця назва вже зайнята. Введи іншу.";return;}
      if(save([{name,crest,cards:_dbDraft.map(normalizeCard)},...items])){
        status.textContent="Збережено «"+name+"».";
        input.value="";
      }
    };
    submit.disabled=!sum.valid;
    if (!sum.valid) status.textContent=sum.errors.join(" ");
    try {
      items=JSON.parse(localStorage.getItem(key)||"[]");
      if(!Array.isArray(items)||items.some(item=>!item||typeof item.name!=="string"||!Number.isInteger(item.crest)||!emblems[item.crest]||!validateDeck(item.cards).valid))throw Error();
      render();
    } catch (_) {
      submit.disabled=true;
      status.textContent="Немає доступу до збережених колод або їхній формат застарів.";
    }
    dialog.showModal();
  }


  function renderDbShell(ov) {
    if (_dbCollapseCleanup) {
      try { _dbCollapseCleanup(); } catch (_) {}
      _dbCollapseCleanup = null;
    }
    if (_dbResizeObserver) {
      try { _dbResizeObserver.disconnect(); } catch (_) {}
      _dbResizeObserver = null;
    }

    const rarBtns = ['<button type="button" class="db-rar-pill is-active" data-rar="all">Усі</button>'];
    for (let i = 0; i < RARITY_META.length; i++) {
      const rm = RARITY_META[i];
      rarBtns.push(
        '<button type="button" class="db-rar-pill r' + rm.r + '" data-rar="' + rm.r + '" style="--rc:' + rm.color + '">' +
        esc(rm.name) + '</button>'
      );
    }

    ov.innerHTML =
      '<div class="db-modal" role="dialog" aria-modal="true" aria-labelledby="db-title">' +
        '<div class="db-head" id="db-head">' +
          '<div class="db-head-full">' +
            '<div class="db-head-top">' +
              '<div class="db-title-wrap">' +
                '<span class="db-title-ic">' + deckScrollSvg(22) + '</span>' +
                '<div class="db-title-txt">' +
                  '<h2 id="db-title" class="db-title">Майстерня колоди</h2>' +
                  '</div>' +
              '</div>' +
              '<button type="button" class="db-close" id="db-close" aria-label="Закрити">' + closeIconSvg(16) + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="db-head-compact">' +
            '<span class="db-mini-budget" id="db-mini-budget">' + energyIconSvg(13) + '<span>0/' + MAX_BUDGET + '</span></span>' +
            '<span id="db-mini-total" aria-label="Кількість карт"></span>' +
            '<div class="db-mini-actions">' +
              '<button type="button" class="db-mini-btn is-filter" id="db-mini-filter" title="До фільтрів" aria-label="До фільтрів">' + filterIconSvg(15) + '</button>' +
              '<button type="button" class="db-mini-btn is-save" id="db-mini-save">Зберегти</button>' +
              '<button type="button" class="db-mini-btn is-close" id="db-mini-close" aria-label="Закрити">' + closeIconSvg(14) + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="db-swap-banner" id="db-swap-banner" hidden>' +
            '<div class="db-swap-banner-txt" id="db-swap-banner-txt"></div>' +
            '<button type="button" class="db-swap-cancel" id="db-swap-cancel">Скасувати</button>' +
          '</div>' +
        '</div>' +

        '<div class="db-switch"><button id="db-mine" aria-pressed="true">Моя колода</button><button id="db-browse" aria-pressed="false">Каталог карт</button></div>' +
        '<div id="db-summary"></div><div id="db-target"></div><div id="db-notice" role="status"></div>' +
        '<div class="db-tray-wrap" id="db-tray-wrap">' +
          '<div class="db-tray-head">' +
            '<button type="button" id="db-library" aria-haspopup="dialog">Мої колоди · <span id="db-filled"></span></button>' +
            '<span class="db-tray-hint" id="db-feedback">Натисни або перетягни карту</span>' +
          '</div>' +
          '<div class="db-tray" id="db-tray"></div>' +
        '</div>' +

        '<div class="db-hud" id="db-hud">' +
          '<div class="db-hud-top">' +
            '<div class="db-budget" id="db-budget">' +
              '<div class="db-budget-row">' +
                '<span class="db-budget-lbl">' + energyIconSvg(14) + ' Бюджет сили</span>' +
                '<span class="db-budget-val" id="db-budget-val">0 / ' + MAX_BUDGET + '</span>' +
              '</div>' +
              '<div class="db-budget-track"><div class="db-budget-fill" id="db-budget-fill"></div></div>' +
            '</div>' +
          '</div>' +
          '<div class="db-actions">' +
            '<button type="button" class="db-act-btn is-auto" id="db-auto-btn">Автозбірка</button>' +
            '<button type="button" class="db-act-btn is-clear" id="db-clear-btn">Очистити</button>' +
            '<button type="button" class="db-act-btn is-save" id="db-save-btn">Зберегти</button>' +
          '</div>' +
        '</div>' +

        '<div class="db-controls" id="db-controls">' +
          '<div class="db-tools">' +
            '<div class="db-search-wrap">' +
              '<span class="db-search-ic" aria-hidden="true">' + searchIconSvg(14) + '</span>' +
              '<input type="search" id="db-search" class="db-search" placeholder="Пошук карти…" aria-label="Пошук карти" autocomplete="off">' +
            '</div>' +
            '<button class="db-tab" id="db-filters" type="button" aria-expanded="false" aria-controls="db-options">' + filterIconSvg(16) + ' Фільтри</button>' +
          '</div>' +
          '<div id="db-options" hidden>' +
          '<div class="db-cat-tabs" id="db-cat-tabs">' +
            '<button type="button" class="db-tab is-active" data-cat="all">Усі</button>' +
            '<button type="button" class="db-tab" data-cat="dmg">' + swordIconSvg(13) + '<span>Шкода</span></button>' +
            '<button type="button" class="db-tab" data-cat="heal">' + heartIconSvg(13) + '<span>Лікування</span></button>' +
            '<button type="button" class="db-tab" data-cat="spec">' + sparkleIconSvg(13) + '<span>Спецкарти</span></button>' +
          '</div>' +
          '<div class="db-filter-row">' +
            '<div class="db-rar-pills" id="db-rar-pills">' + rarBtns.join("") + '</div>' +
            '<select id="db-rarity-picker" aria-label="Рідкість"><option value="all">Усі рідкості</option>' +
              RARITY_META.map(r=>'<option value="'+r.r+'">'+esc(r.name)+'</option>').join("")+'</select>' +
            '<select id="db-order" aria-label="Сортування карт">' +
              '<option value="base">Звичайний порядок</option><option value="power">Спочатку дорожчі</option><option value="name">За назвою</option></select>' +
          '</div>' +
          '</div>' +
        '</div>' +

        '<div class="db-catalog-wrap" id="db-catalog-wrap">' +
          '<div class="db-catalog" id="db-catalog"></div>' +
        '</div>' +

        '<div class="db-foot-note">' +
          'Правило Рейтингу: макс. 2 копії звичайної карти, 1 Легендарна копія, 1 Спецкарта. У 2-му колі виснажуються Спец, Міфічні та Легендарні карти.' +
        '</div>' +
      '</div>' +
      '<div class="db-popover" id="db-popover" role="dialog" aria-hidden="true"></div>' +
      '<div class="db-card-info-ov" id="db-card-info-ov" aria-hidden="true"></div>';

    const modalEl = ov.querySelector(".db-modal");
    const headEl = document.getElementById("db-head");
    ov.querySelector("#db-library").onclick = openDeckShelf;
    const detachHeader=bindDbCollapsibleHeader(modalEl,headEl);
    const detachDrag=bindDeckDrag(modalEl);
    const mine = ov.querySelector("#db-mine");
    const browse = ov.querySelector("#db-browse");
    const target = ov.querySelector("#db-target");
    const order = ov.querySelector("#db-order");
    let picking = null;
    let lastPick = -Infinity;
    let catalogTop = 0;
    let trayTop = 0;

    function changeView(catalog, slot = null) {
      closeCardPopover();
      const wasCatalog = modalEl.classList.contains("db-browsing");
      if (!wasCatalog) trayTop = modalEl.scrollTop;
      else if (!picking) catalogTop = modalEl.scrollTop;
      if (picking) {
        _dbCat = picking.cat;
        _dbQuery = picking.query;
        _dbRar = picking.rarity;
        order.value = picking.order;
        showFilters(picking.filters);
      }
      const refresh = !!(slot || picking);
      picking = null;
      target.textContent = "";
      ov.querySelector("#db-notice").textContent = "";
      if (slot) {
        const group = slot.closest(".db-group");
        const index = Number(slot.dataset.deckIdx ?? -1);
        picking = {index, position:[...group.querySelectorAll(".db-tray-slot")].indexOf(slot),
          cat:_dbCat, query:_dbQuery, rarity:_dbRar, order:order.value, filters:!options.hidden};
        _dbCat = group.classList.contains("is-dmg") ? "dmg" : group.classList.contains("is-heal") ? "heal" : "spec";
        _dbQuery = "";
        _dbRar = "all";
        order.value = "base";
        showFilters(false);
        target.textContent = index < 0 ? "Додати · "+group.querySelector("h3").firstChild.textContent :
          "Заміна · "+getCardNameSafe(_dbDraft[index]);
      }
      modalEl.classList.toggle("db-browsing",catalog);
      modalEl.classList.toggle("db-picking",!!slot);
      mine.textContent = catalog ? "Назад" : "Моя колода";
      mine.setAttribute("aria-pressed",String(!catalog));
      browse.setAttribute("aria-pressed",String(catalog));
      if (refresh) {
        searchInp.value = _dbQuery;
        picker.value = _dbRar;
        for (const pill of rarPills.children) pill.classList.toggle("is-active",pill.dataset.rar === _dbRar);
      }
      if (refresh || !ov.querySelector("#db-catalog").firstChild) renderDbCatalog();
      modalEl.scrollTop = catalog ? (slot ? 0 : catalogTop) : trayTop;
      requestAnimationFrame(syncDbCardScales);
    }
    mine.onclick = () => changeView(false);
    browse.onclick = () => {
      if (!modalEl.classList.contains("db-browsing")) {
        cancelSwapMode(true);
        changeView(true);
      }
    };
    function resizeWorkshop() {
      changeView(false);
      renderDbHudAndTray();
    }
    pocket.addEventListener("change",resizeWorkshop);
    _dbCollapseCleanup=()=>{pocket.removeEventListener("change",resizeWorkshop);detachDrag();detachHeader?.()};

    if (_dbResizeObserver) {
      try { _dbResizeObserver.disconnect(); } catch (_) {}
      _dbResizeObserver = null;
    }
    if (modalEl && typeof window.ResizeObserver === "function") {
      _dbResizeObserver = new window.ResizeObserver(function () {
        syncDbCardScales();
      });
      _dbResizeObserver.observe(modalEl);
    }

    const closeBtn = document.getElementById("db-close");
    if (closeBtn) closeBtn.addEventListener("click", closeDeckBuilder);
    const miniCloseBtn = document.getElementById("db-mini-close");
    if (miniCloseBtn) miniCloseBtn.addEventListener("click", closeDeckBuilder);

    const filters = document.getElementById("db-filters");
    const options = document.getElementById("db-options");
    function showFilters(open) {
      options.hidden = !open;
      filters.setAttribute("aria-expanded", String(open));
    }
    filters.onclick = () => showFilters(options.hidden);
    const miniFilterBtn = document.getElementById("db-mini-filter");
    if (miniFilterBtn) {
      miniFilterBtn.addEventListener("click", function () {
        playSnd("click");
        closeCardPopover();
        const controls = document.getElementById("db-controls");
        if (modalEl && controls) {
          showFilters(true);
          const targetTop = Math.max(0, controls.offsetTop - headEl.offsetHeight);
          if (typeof modalEl.scrollTo === "function") {
            modalEl.scrollTo({ top: targetTop, behavior: "smooth" });
          } else {
            modalEl.scrollTop = targetTop;
          }
        }
      });
    }

    function handleSaveClick() {
      cancelSwapMode(true);
      closeCardPopover();
      const res = saveDeck(_dbDraft);
      if (!res.ok) {
        playSnd("err");
        setDbFeedback(res.errors[0] || "Колода не відповідає правилам рейтингу.", "err");
        return;
      }
      playSnd("win");
      const shouldReturn = _dbReturnToSetup;
      closeDeckBuilder();
      if (shouldReturn) openSetupModal();
    }

    const saveBtn = document.getElementById("db-save-btn");
    if (saveBtn) saveBtn.addEventListener("click", handleSaveClick);
    const miniSaveBtn = document.getElementById("db-mini-save");
    if (miniSaveBtn) miniSaveBtn.addEventListener("click", handleSaveClick);

    const autoBtn = document.getElementById("db-auto-btn");
    if (autoBtn) {
      autoBtn.addEventListener("click", function () {
        cancelSwapMode(true);
        closeCardPopover();
        playSnd("card");
        _dbDraft = autoBuildDeck();
        renderDbHudAndTray();
        updateCatalogStatesInPlace();
        setDbFeedback("Зібрано збалансовану рейтингову колоду (24–25 балів).", "ok");
      });
    }

    const clearBtn = document.getElementById("db-clear-btn");
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        cancelSwapMode(true);
        closeCardPopover();
        playSnd("click");
        _dbDraft = [];
        renderDbHudAndTray();
        updateCatalogStatesInPlace();
        setDbFeedback("Колоду очищено. Обери 6 карт шкоди, 3 лікування та 1 спецкарту.", "");
      });
    }

    const swapCancelBtn = document.getElementById("db-swap-cancel");
    if (swapCancelBtn) {
      swapCancelBtn.addEventListener("click", function () {
        cancelSwapMode(false);
      });
    }

    // Активна колода 5x2: Swap Mode або Popover («Зняти» / «Інфо»)
    const tray = document.getElementById("db-tray");
    if (tray) {
      tray.addEventListener("click", function (e) {
        const slot = e.target.closest(".db-tray-slot");
        if (slot && pocket.matches && !_dbSwapTarget) {
          if (e.detail && performance.now()-lastPick < 300) return;
          changeView(true,slot);
          return;
        }
        const btn = e.target.closest(".db-tray-slot.is-filled");
        if (!btn) return;
        const idx = Number(btn.getAttribute("data-deck-idx"));
        if (!Number.isInteger(idx) || idx < 0 || idx >= _dbDraft.length) return;

        if (_dbSwapTarget) {
          performSwap(idx);
          return;
        }
        const entry = getCatalogEntry(_dbDraft[idx]);
        if (!entry) return;
        openCardPopover({ mode: "deck", entry: entry, deckIdx: idx, triggerEl: btn });
      });
    }

    // Колекція карт: відкриття Clash Royale Popover
    const catalog = document.getElementById("db-catalog");
    if (catalog) {
      catalog.addEventListener("click", function (e) {
        const tile = e.target.closest(".db-card-tile");
        if (!tile) return;
        const key = tile.getAttribute("data-key") || "";
        const entry = _catalogMap ? _catalogMap[key] : null;
        if (!entry) return;

        if (picking && pocket.matches) {
          const {index,position} = picking;
          const check = canAddCard(_dbDraft.filter((_,i)=>i!==index),entry);
          if (!check.ok || entry.cat !== _dbCat) {
            setDbFeedback(check.reason || "Обери карту цієї групи.", "err");
            playSnd("err");
            return;
          }
          lastPick = performance.now();
          const card = normalizeCard(entry);
          const changed = index < 0 ? _dbDraft.length : index;
          _dbDraft[changed] = card;
          slotPositions.set(card,position);
          renderDbHudAndTray();
          changeView(false);
          const updated = tray.querySelector('[data-deck-idx="'+changed+'"]');
          updated.focus({preventScroll:true});
          updated.classList.add("db-changed");
          setTimeout(()=>updated.classList.remove("db-changed"),700);
          playSnd("card");
          return;
        }

        if (_dbSwapTarget) {
          const prevKey = _dbSwapTarget.key;
          cancelSwapMode(true);
          if (prevKey === entry.key) {
            playSnd("click");
            return;
          }
        }
        openCardPopover({ mode: "catalog", entry: entry, triggerEl: tile });
      });
    }

    // Дії всередині Popover
    const pop = document.getElementById("db-popover");
    if (pop) {
      pop.addEventListener("click", function (e) {
        const actBtn = e.target.closest("[data-pop-act]");
        if (!actBtn || !_dbPopoverState) return;
        const act = actBtn.getAttribute("data-pop-act");
        const state = _dbPopoverState;

        if (act === "add") {
          addToDraft(state.entry);
        } else if (act === "swap") {
          enterSwapMode(state.entry);
          if (pocket.matches && _dbSwapTarget) changeView(false);
        } else if (act === "remove") {
          if (state.deckIdx >= 0 && state.deckIdx < _dbDraft.length) {
            playSnd("click");
            _dbDraft.splice(state.deckIdx, 1);
            closeCardPopover();
            renderDbHudAndTray();
            updateCatalogStatesInPlace();
          }
        } else if (act === "info") {
          openCardInfoModal(state.entry);
        }
      });
    }

    // Закриття Card Info по бекдропу
    const infoOv = document.getElementById("db-card-info-ov");
    if (infoOv) {
      infoOv.addEventListener("click", function (e) {
        if (e.target === infoOv) closeCardInfoModal();
      });
    }

    // Вкладки категорій
    const catTabs = document.getElementById("db-cat-tabs");
    if (catTabs) {
      catTabs.addEventListener("click", function (e) {
        const tab = e.target.closest(".db-tab");
        if (!tab) return;
        const val = tab.getAttribute("data-cat") || "all";
        if (val === _dbCat) return;
        closeCardPopover();
        playSnd("click");
        _dbCat = val;
        catTabs.querySelectorAll(".db-tab").forEach(function (el) {
          el.classList.toggle("is-active", el === tab);
        });
        renderDbCatalog();
      });
    }

    // Фільтри рідкості
    document.getElementById("db-order").onchange = () => {
      closeCardPopover();
      renderDbCatalog();
    };
    const rarPills = document.getElementById("db-rar-pills");
    const picker = document.getElementById("db-rarity-picker");
    picker.onchange = () => rarPills.children[picker.selectedIndex].click();
    if (rarPills) {
      rarPills.addEventListener("click", function (e) {
        const pill = e.target.closest(".db-rar-pill");
        if (!pill) return;
        const val = pill.getAttribute("data-rar") || "all";
        if (val === _dbRar) return;
        closeCardPopover();
        playSnd("click");
        _dbRar = val;
        picker.value = val;
        rarPills.querySelectorAll(".db-rar-pill").forEach(function (el) {
          el.classList.toggle("is-active", el === pill);
        });
        renderDbCatalog();
      });
    }

    // Пошук
    const searchInp = document.getElementById("db-search");
    if (searchInp) {
      searchInp.addEventListener("input", function () {
        closeCardPopover();
        _dbQuery = searchInp.value || "";
        renderDbCatalog();
      });
    }
  }

  function openDeckBuilder(opts) {
    const ov = document.getElementById("deckbuilder-ov");
    if (!ov) return;

    if (_rkSetupOpen) closeSetupModal();

    returnToRoom = opts?.onReturnToRoom || null;
    _dbReturnToSetup = !!(opts && opts.returnToSetup);
    const saved = getDeckCards();
    _dbDraft = !_dbReturnToSetup && suspendedDeck?.saved === JSON.stringify(saved)
      ? suspendedDeck.draft : saved;
    suspendedDeck = null;
    _dbCat = "all";
    _dbRar = "all";
    _dbQuery = "";
    _dbSwapTarget = null;
    _dbPopoverState = null;
    _dbInfoOpen = false;
    _dbLastSwappedKey = "";

    buildCatalog(true);
    renderDbShell(ov);
    renderDbHudAndTray();
    if (!pocket.matches) renderDbCatalog();

    ov.classList.add("open", "show");
    ov.setAttribute("aria-hidden", "false");
    _dbOpen = true;
    playSnd("click");
  }

  function closeDeckBuilder(suspend = false) {
    stopCatalogObserver();
    if (suspend === true && _dbOpen) suspendedDeck = {draft:_dbDraft, saved:JSON.stringify(getDeckCards())};
    const ov = document.getElementById("deckbuilder-ov");
    if (!ov) return;
    closeCardInfoModal();
    closeCardPopover();
    _dbSwapTarget = null;
    if (_dbCollapseCleanup) {
      try { _dbCollapseCleanup(); } catch (_) {}
      _dbCollapseCleanup = null;
    }
    if (_dbResizeObserver) {
      try { _dbResizeObserver.disconnect(); } catch (_) {}
      _dbResizeObserver = null;
    }
    ov.classList.remove("open", "show");
    ov.setAttribute("aria-hidden", "true");
    _dbOpen = false;
    _dbReturnToSetup = false;
    const returnAction = returnToRoom;
    returnToRoom = null;
    if (suspend !== true) returnAction?.();
    if (_dbFeedbackTimer) {
      clearTimeout(_dbFeedbackTimer);
      _dbFeedbackTimer = null;
    }
    if (_dbLastSwappedTimer) {
      clearTimeout(_dbLastSwappedTimer);
      _dbLastSwappedTimer = null;
    }
  }

  // =========================================================================
  // 9. МОДАЛКА ЗАПУСКУ РЕЙТИНГОВОГО БОЮ (#ranked-setup-ov)
  // =========================================================================
  let _rkSetupOpen = false;
  let _rkSelectedPlayers = 2;

  try {
    const savedMode = Number(localStorage.getItem(MODE_STORAGE_KEY));
    if (savedMode === 2 || savedMode === 3 || savedMode === 4) _rkSelectedPlayers = savedMode;
  } catch (_) {}

  function openSetupModal() {
    const ov = document.getElementById("ranked-setup-ov");
    if (!ov) return;

    if (_dbOpen) closeDeckBuilder();

    const elo = getPlayerElo();
    const league = getEloLeague(elo);
    const deck = getDeckCards();
    const sum = getDeckSummary(deck);
    const statusText = sum.valid
      ? (sum.total + "/" + REQ_TOTAL + " карт · " + sum.points + "/" + MAX_BUDGET + " балів · Готова до бою")
      : (sum.errors[0] || "Колода потребує налаштування");

    const modes = [
      { n: 2, title: "1 на 1", sub: "Дуель · 2 гравці" },
      { n: 3, title: "3 гравці", sub: "Трикутник" },
      { n: 4, title: "4 гравці", sub: "Коло" }
    ];

    const modeBtns = modes.map(function (m) {
      const act = m.n === _rkSelectedPlayers ? " is-active" : "";
      return (
        '<button type="button" class="rk-mode-btn' + act + '" data-players="' + m.n + '">' +
        '<b>' + esc(m.title) + '</b>' +
        '<span>' + esc(m.sub) + '</span>' +
        '</button>'
      );
    }).join("");

    ov.innerHTML =
      '<div class="rk-setup-modal" role="dialog" aria-modal="true" aria-labelledby="rk-setup-title">' +
        '<div class="rk-setup-head">' +
          '<div class="rk-setup-title-wrap">' +
            '<span class="rk-setup-league-ic">' + league.svg + '</span>' +
            '<div>' +
              '<h2 id="rk-setup-title" class="rk-setup-title">РЕЙТИНГОВИЙ БІЙ</h2>' +
              '<div class="rk-setup-league-name" style="--lg-c:' + league.color + '">' + esc(league.name) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="rk-setup-elo-badge">' + eloIconSvg(16) + '<span>' + esc(elo) + ' ELO</span></div>' +
          '<button type="button" class="rk-setup-close" id="rk-setup-close" aria-label="Закрити">&times;</button>' +
        '</div>' +

        '<div class="rk-setup-deck-bar ' + (sum.valid ? "is-valid" : "is-invalid") + '" id="rk-setup-deck-bar">' +
          '<div class="rk-setup-deck-info">' +
            '<div class="rk-setup-deck-lbl">' + deckScrollSvg(16) + '<span>БОЙОВА КОЛОДА</span></div>' +
            '<div class="rk-setup-deck-status">' + esc(statusText) + '</div>' +
          '</div>' +
          '<button type="button" class="rk-setup-edit-btn" id="rk-setup-edit-btn">' +
            (sum.valid ? "Редагувати" : "Зібрати колоду") +
          '</button>' +
        '</div>' +

        '<div class="rk-setup-modes-lbl">ФОРМАТ ПОЄДИНКУ</div>' +
        '<div class="rk-setup-modes" id="rk-setup-modes">' + modeBtns + '</div>' +

        '<div class="rk-setup-rules">' +
          '<div>Перемога дає <b>+20..+30 ELO</b>, поразка знімає <b>−15..−25 ELO</b> (поріг 100 ELO).</div>' +
          '<div>Спецкарта грається 1 раз за бій. У 2-му колі виснажуються Спец, Міфічні та Легендарні карти.</div>' +
        '</div>' +

        '<div class="rk-setup-foot">' +
          '<button type="button" class="rk-setup-cta' + (sum.valid ? "" : " is-disabled") + '" id="rk-setup-go"' +
          (sum.valid ? "" : ' aria-disabled="true"') + '>' +
            eloIconSvg(18) + '<span>У Рейтинговий бій</span>' +
          '</button>' +
        '</div>' +
      '</div>';

    const closeBtn = document.getElementById("rk-setup-close");
    if (closeBtn) closeBtn.addEventListener("click", closeSetupModal);

    const editBtn = document.getElementById("rk-setup-edit-btn");
    if (editBtn) {
      editBtn.addEventListener("click", function () {
        openDeckBuilder({ returnToSetup: true });
      });
    }

    const modesBox = document.getElementById("rk-setup-modes");
    if (modesBox) {
      modesBox.addEventListener("click", function (e) {
        const btn = e.target.closest(".rk-mode-btn");
        if (!btn) return;
        const cnt = Number(btn.getAttribute("data-players"));
        if (cnt !== 2 && cnt !== 3 && cnt !== 4) return;
        playSnd("click");
        _rkSelectedPlayers = cnt;
        try { localStorage.setItem(MODE_STORAGE_KEY, String(cnt)); } catch (_) {}
        modesBox.querySelectorAll(".rk-mode-btn").forEach(function (el) {
          el.classList.toggle("is-active", el === btn);
        });
      });
    }

    const goBtn = document.getElementById("rk-setup-go");
    if (goBtn) {
      goBtn.addEventListener("click", function () {
        const curDeck = getDeckCards();
        const check = validateDeck(curDeck);
        if (!check.valid) {
          playSnd("err");
          openDeckBuilder({ returnToSetup: true });
          return;
        }
        playSnd("card");
        const count = _rkSelectedPlayers;
        closeSetupModal();
        const b = getBridge();
        if (b && typeof b.startRankedMatch === "function") {
          b.startRankedMatch(count);
        } else if (typeof window.startRankedMatch === "function") {
          window.startRankedMatch(count);
        }
      });
    }

    ov.classList.add("open", "show");
    ov.setAttribute("aria-hidden", "false");
    _rkSetupOpen = true;
    playSnd("click");
  }

  function closeSetupModal() {
    const ov = document.getElementById("ranked-setup-ov");
    if (!ov) return;
    ov.classList.remove("open", "show");
    ov.setAttribute("aria-hidden", "true");
    _rkSetupOpen = false;
  }

  // =========================================================================
  // 10. ГЛОБАЛЬНІ СЛУХАЧІ: ESC ТА КЛІК ПО БЕКДРОПУ + АВТОСИНХРОНІЗАЦІЯ
  // =========================================================================
  function bindGlobalModalEvents() {
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || document.querySelector("#db-shelf[open]")) return;
      if (_dbOpen) {
        e.stopPropagation();
        if (_dbInfoOpen) {
          closeCardInfoModal();
        } else if (_dbPopoverState) {
          closeCardPopover();
        } else if (pocket.matches && document.querySelector(".db-browsing")) {
          document.getElementById("db-mine").click();
        } else if (_dbSwapTarget) {
          cancelSwapMode(false);
        } else {
          closeDeckBuilder();
        }
      } else if (_rkSetupOpen) {
        e.stopPropagation();
        closeSetupModal();
      }
    });

    document.addEventListener("click", function (e) {
      if (_dbOpen && _dbPopoverState) {
        const pop = document.getElementById("db-popover");
        const inPop = pop && pop.contains(e.target);
        const onCardTrigger = e.target && e.target.closest && e.target.closest(".db-card-tile, .db-tray-slot.is-filled");
        if (!inPop && !onCardTrigger) {
          closeCardPopover();
          const dbOv = document.getElementById("deckbuilder-ov");
          if (dbOv && e.target === dbOv) return;
        }
      }

      const dbOv = document.getElementById("deckbuilder-ov");
      if (_dbOpen && dbOv && e.target === dbOv) {
        if (_dbInfoOpen) {
          closeCardInfoModal();
        } else {
          closeDeckBuilder();
        }
        return;
      }
      const rkOv = document.getElementById("ranked-setup-ov");
      if (_rkSetupOpen && rkOv && e.target === rkOv) {
        closeSetupModal();
      }
    });

    window.addEventListener("dcard:auth", function () {
      refreshMenuBadges();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      bindGlobalModalEvents();
      refreshMenuBadges();
    });
  } else {
    bindGlobalModalEvents();
    refreshMenuBadges();
  }

  // =========================================================================
  // 11. ПУБЛІЧНИЙ API (window.DCARD_RANKED)
  // =========================================================================
  window.DCARD_RANKED = {
    ELO_START: ELO_START,
    ELO_FLOOR: ELO_FLOOR,
    MAX_BUDGET: MAX_BUDGET,
    REQ_DMG: REQ_DMG,
    REQ_HEAL: REQ_HEAL,
    REQ_SPEC: REQ_SPEC,
    REQ_TOTAL: REQ_TOTAL,
    RARITY_COST: RARITY_COST.slice(),
    SPEC_COST: Object.assign({}, SPEC_COST),
    LEAGUES: LEAGUES.map(function (l) { return Object.assign({}, l); }),

    getEloLeague: getEloLeague,
    eloIconSvg: eloIconSvg,
    energyIconSvg: energyIconSvg,
    deckScrollSvg: deckScrollSvg,

    getCardCategory: getCardCategory,
    getCardCost: getCardCost,
    getMaxCopies: getMaxCopies,
    buildCatalog: buildCatalog,
    getDeckSummary: getDeckSummary,
    validateDeck: validateDeck,
    canAddCard: canAddCard,
    autoBuildDeck: autoBuildDeck,
    generateBotDeck: generateBotDeck,
    calcEloDelta: calcEloDelta,

    loadDeck: loadDeck,
    saveDeck: saveDeck,
    getDeckCards: getDeckCards,
    previewDeckCards: previewDeckCards,

    openDeckBuilder: openDeckBuilder,
    closeDeckBuilder: closeDeckBuilder,
    openSetupModal: openSetupModal,
    closeSetupModal: closeSetupModal,
    refreshMenuBadges: refreshMenuBadges
  };
})();
