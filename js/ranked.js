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
    i: 4,   // Крижаний Щит (Перший номер)
    "Ξ": 4, // Тінь Гермеса (Перший номер)
    f: 4,   // Гефест
    x: 4,   // Танатос
    z: 4,   // Громовиця
    N: 4,   // Терези Немезиди
    "Π": 4, // Колесо Фортуни
    // 3 бали — ситуативні тактичні спецкарти
    u: 3,   // Хускад
    w: 3,   // Дивна угода
    "Σ": 3, // Дзеркало Нарциса
    "Υ": 3  // Пісня Сирен
  };

  const DEFAULT_SPEC_POOL = ["s", "f", "m", "z", "x", "u", "w", "i", "e", "c", "N", "Σ", "Θ", "Λ", "Ψ", "Π", "Ξ", "Υ"];
  const DEFAULT_HEAL_CARDS = "hgrtnHFBKT1234568πρστυφχψΓΔΦΩбгджзийлмпфцчшщ";
  const FIRST_PRIO_SPECS = new Set(["s", "m", "i", "Ξ", "Λ"]);

  const RARITY_META = [
    { r: 0, key: "common", name: "Зелена", color: "#3e9b5f" },
    { r: 1, key: "rare", name: "Синя", color: "#3b82c4" },
    { r: 2, key: "epic", name: "Фіолетова", color: "#9461c9" },
    { r: 3, key: "mythic", name: "Червона", color: "#c4453f" },
    { r: 4, key: "legendary", name: "Легендарна", color: "#e0b02c" }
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

  function getCardCategory(card) {
    if (!card) return "dmg";
    const t = String(card.t);
    if (card.sp || isSpecialKey(t)) return "spec";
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
        if (html) return html;
      }
      if (typeof SVG_IC !== "undefined" && SVG_IC) {
        const baseKey = (typeof BASE !== "undefined" && BASE[card.t]) ? BASE[card.t] : card.t;
        const raw = SVG_IC[card.t] || SVG_IC[baseKey] || "";
        if (raw) return uniquifySvgIds(raw, "rkc");
      }
    } catch (_) {}
    return '<svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9 12h6M12 9v6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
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
    const sp = !!(card.sp || isSpecialKey(t));
    if (sp) return "sp:" + t;
    return t + ":" + (Number(card.r) || 0);
  }

  function normalizeCard(card) {
    if (!card || !card.t) return null;
    const t = String(card.t);
    const sp = !!(card.sp || isSpecialKey(t));
    const r = Math.max(0, Math.min(4, Math.floor(Number(card.r) || 0)));
    return { t: t, r: r, sp: sp };
  }

  function getCardCost(card) {
    if (!card || !card.t) return 1;
    const t = String(card.t);
    if (card.sp || isSpecialKey(t)) {
      return Object.prototype.hasOwnProperty.call(SPEC_COST, t) ? SPEC_COST[t] : 4;
    }
    const r = Math.max(0, Math.min(4, Math.floor(Number(card.r) || 0)));
    return RARITY_COST[r] != null ? RARITY_COST[r] : 1;
  }

  function getMaxCopies(card) {
    if (!card) return MAX_COPIES_NORMAL;
    const t = String(card.t);
    if (card.sp || isSpecialKey(t)) return MAX_COPIES_SPECIAL;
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
      const color = sp ? "#f59e0b" : (rInfo ? rInfo.c || rInfo.color : "#3e9b5f");
      const rarityName = rInfo ? (rInfo.n || rInfo.name) : RARITY_META[r].name;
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
    const norm = arr.map(normalizeCard).filter(Boolean);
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

  function getDeckCards() {
    const existing = loadDeck();
    if (existing) {
      return existing.map(function (c) { return { t: c.t, r: c.r, sp: !!c.sp }; });
    }
    const starter = autoBuildDeck();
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
  let _dbCat = "all";
  let _dbRar = "all";
  let _dbQuery = "";
  let _dbReturnToSetup = false;
  let _dbFeedbackTimer = null;

  function setDbFeedback(msg, kind) {
    const el = document.getElementById("db-feedback");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("is-err", "is-ok");
    if (kind === "err") el.classList.add("is-err");
    else if (kind === "ok") el.classList.add("is-ok");
    if (_dbFeedbackTimer) clearTimeout(_dbFeedbackTimer);
    if (kind) {
      _dbFeedbackTimer = setTimeout(function () {
        const cur = document.getElementById("db-feedback");
        if (cur) {
          cur.classList.remove("is-err", "is-ok");
          cur.textContent = "Натисни на карту в лотку, щоб прибрати · Клацни в каталозі, щоб додати";
        }
      }, 2800);
    }
  }

  function renderDbHudAndTray() {
    const sum = getDeckSummary(_dbDraft);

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

    // Лічильники категорій
    const cntDmg = document.getElementById("db-cnt-dmg");
    const cntHeal = document.getElementById("db-cnt-heal");
    const cntSpec = document.getElementById("db-cnt-spec");
    if (cntDmg) {
      cntDmg.innerHTML = "Шкода: <b>" + sum.dmg + "/" + REQ_DMG + "</b>";
      cntDmg.classList.toggle("is-full", sum.dmg === REQ_DMG);
      cntDmg.classList.toggle("is-over", sum.dmg > REQ_DMG);
    }
    if (cntHeal) {
      cntHeal.innerHTML = "Хіл: <b>" + sum.heal + "/" + REQ_HEAL + "</b>";
      cntHeal.classList.toggle("is-full", sum.heal === REQ_HEAL);
      cntHeal.classList.toggle("is-over", sum.heal > REQ_HEAL);
    }
    if (cntSpec) {
      cntSpec.innerHTML = "Спец: <b>" + sum.spec + "/" + REQ_SPEC + "</b>";
      cntSpec.classList.toggle("is-full", sum.spec === REQ_SPEC);
      cntSpec.classList.toggle("is-over", sum.spec > REQ_SPEC);
    }

    // Кнопка збереження
    const saveBtn = document.getElementById("db-save-btn");
    if (saveBtn) {
      saveBtn.classList.toggle("is-disabled", !sum.valid);
      saveBtn.setAttribute("aria-disabled", sum.valid ? "false" : "true");
    }

    // Активний лоток із 10 візуальних слотів (6 Шкоди, 3 Хілу, 1 Спец)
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
      { list: healCards, count: REQ_HEAL, cls: "is-heal", emptyLbl: "Хіл" },
      { list: specCards, count: REQ_SPEC, cls: "is-spec", emptyLbl: "Спец" }
    ];

    const parts = [];
    for (let g = 0; g < slotSpecs.length; g++) {
      const grp = slotSpecs[g];
      for (let s = 0; s < grp.count; s++) {
        const pair = grp.list[s];
        if (!pair) {
          parts.push(
            '<div class="db-tray-slot ' + grp.cls + ' is-empty">' +
            '<span class="db-slot-empty-lbl">' + grp.emptyLbl + '</span>' +
            '</div>'
          );
        } else {
          const entry = getCatalogEntry(pair.card);
          const col = entry ? entry.color : "#3e9b5f";
          const cost = entry ? entry.cost : getCardCost(pair.card);
          const nm = entry ? entry.name : getCardNameSafe(pair.card);
          const valLbl = entry ? entry.labelHtml : "";
          parts.push(
            '<button type="button" class="db-tray-slot ' + grp.cls + ' is-filled r' + pair.card.r + (pair.card.sp ? " is-spec" : "") + '"' +
            ' data-deck-idx="' + pair.idx + '" style="--rc:' + col + '" title="Прибрати «' + esc(nm) + '»">' +
            '<span class="db-slot-cost">' + cost + '</span>' +
            '<span class="db-slot-rm" aria-hidden="true">&times;</span>' +
            '<span class="db-slot-ic">' + getCardIconHtml(pair.card) + '</span>' +
            '<span class="db-slot-name">' + esc(nm) + '</span>' +
            (valLbl ? '<span class="db-slot-val">' + valLbl + '</span>' : "") +
            '</button>'
          );
        }
      }
    }
    tray.innerHTML = parts.join("");
  }

  function updateCatalogStatesInPlace() {
    const grid = document.getElementById("db-catalog");
    if (!grid) return;
    const sum = getDeckSummary(_dbDraft);
    const tiles = grid.querySelectorAll(".db-tile");

    for (let i = 0; i < tiles.length; i++) {
      const tile = tiles[i];
      const t = tile.getAttribute("data-t");
      const r = Number(tile.getAttribute("data-r")) || 0;
      const sp = tile.getAttribute("data-sp") === "1";
      const key = sp ? ("sp:" + t) : (t + ":" + r);
      const entry = _catalogMap ? _catalogMap[key] : null;
      if (!entry) continue;

      const curCopies = sum.countsByKey[key] || 0;
      const check = canAddCard(_dbDraft, entry);
      tile.classList.toggle("is-disabled", !check.ok);
      tile.classList.toggle("is-in-deck", curCopies > 0);
      tile.setAttribute("aria-disabled", check.ok ? "false" : "true");

      const cpEl = tile.querySelector(".db-tile-copies");
      if (cpEl) cpEl.textContent = curCopies + "/" + entry.maxCopies;
    }
  }

  function renderDbCatalog() {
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

    if (!filtered.length) {
      grid.innerHTML = '<div class="db-empty">За цим фільтром карт не знайдено. Спробуй змінити рідкість або пошуковий запит.</div>';
      return;
    }

    const html = [];
    for (let i = 0; i < filtered.length; i++) {
      const it = filtered[i];
      const curCopies = sum.countsByKey[it.key] || 0;
      const check = canAddCard(_dbDraft, it);
      const catLbl = it.cat === "spec"
        ? (it.isFirstPriority ? "Спец · №1" : "Спецкарта")
        : (it.cat === "heal" ? "Лікування" : "Шкода");
      const shortDesc = it.plainDesc.length > 104 ? it.plainDesc.slice(0, 102).trim() + "..." : it.plainDesc;

      html.push(
        '<button type="button" class="db-tile r' + it.r +
        (it.sp ? " is-spec" : "") +
        (curCopies > 0 ? " is-in-deck" : "") +
        (!check.ok ? " is-disabled" : "") + '"' +
        ' data-t="' + esc(it.t) + '" data-r="' + it.r + '" data-sp="' + (it.sp ? "1" : "0") + '"' +
        ' style="--rc:' + it.color + '" aria-disabled="' + (check.ok ? "false" : "true") + '"' +
        ' title="' + esc(it.name + " — " + it.plainDesc) + '">' +
        '<div class="db-tile-top">' +
          '<span class="db-tile-rar">' + esc(it.sp ? "Спец" : it.rarityName) + '</span>' +
          '<span class="db-tile-cost">' + energyIconSvg(12) + '<b>' + it.cost + '</b></span>' +
        '</div>' +
        '<div class="db-tile-mid">' +
          '<span class="db-tile-ic">' + getCardIconHtml(it) + '</span>' +
          '<div class="db-tile-info">' +
            '<div class="db-tile-name">' + esc(it.name) + '</div>' +
            '<div class="db-tile-val">' + it.labelHtml + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="db-tile-desc">' + esc(shortDesc) + '</div>' +
        '<div class="db-tile-foot">' +
          '<span class="db-tile-cat is-' + it.cat + '">' + esc(catLbl) + '</span>' +
          '<span class="db-tile-copies">' + curCopies + '/' + it.maxCopies + '</span>' +
        '</div>' +
        '</button>'
      );
    }

    grid.innerHTML = html.join("");
  }

  function renderDbShell(ov) {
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
        '<div class="db-head">' +
          '<div class="db-head-top">' +
            '<div class="db-title-wrap">' +
              '<span class="db-title-ic">' + deckScrollSvg(24) + '</span>' +
              '<div>' +
                '<h2 id="db-title" class="db-title">КОЛОДА ДЛЯ РЕЙТИНГУ</h2>' +
                '<div class="db-sub">Збери 10 карт у бюджеті 25 балів · Зелена 1 · Синя 2 · Фіол. 3 · Черв. 4 · Лег. 6 · Спец 3–5</div>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="db-close" id="db-close" aria-label="Закрити">&times;</button>' +
          '</div>' +
          '<div class="db-hud">' +
            '<div class="db-budget" id="db-budget">' +
              '<div class="db-budget-row">' +
                '<span class="db-budget-lbl">' + energyIconSvg(15) + ' Бюджет сили</span>' +
                '<span class="db-budget-val" id="db-budget-val">0 / ' + MAX_BUDGET + '</span>' +
              '</div>' +
              '<div class="db-budget-track"><div class="db-budget-fill" id="db-budget-fill"></div></div>' +
            '</div>' +
            '<div class="db-slots" id="db-slots">' +
              '<span class="db-slot-pill is-dmg" id="db-cnt-dmg">Шкода: <b>0/6</b></span>' +
              '<span class="db-slot-pill is-heal" id="db-cnt-heal">Хіл: <b>0/3</b></span>' +
              '<span class="db-slot-pill is-spec" id="db-cnt-spec">Спец: <b>0/1</b></span>' +
            '</div>' +
            '<div class="db-actions">' +
              '<button type="button" class="db-act-btn is-auto" id="db-auto-btn">Автозбірка</button>' +
              '<button type="button" class="db-act-btn is-clear" id="db-clear-btn">Очистити</button>' +
              '<button type="button" class="db-act-btn is-save" id="db-save-btn">Зберегти</button>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="db-tray-wrap">' +
          '<div class="db-tray-head">' +
            '<span class="db-tray-lbl">АКТИВНА КОЛОДА (6 ШКОДИ · 3 ХІЛУ · 1 СПЕЦ)</span>' +
            '<span class="db-tray-hint" id="db-feedback">Натисни на карту в лотку, щоб прибрати · Клацни в каталозі, щоб додати</span>' +
          '</div>' +
          '<div class="db-tray" id="db-tray"></div>' +
        '</div>' +

        '<div class="db-controls">' +
          '<div class="db-cat-tabs" id="db-cat-tabs">' +
            '<button type="button" class="db-tab is-active" data-cat="all">Усі</button>' +
            '<button type="button" class="db-tab" data-cat="dmg">Шкода</button>' +
            '<button type="button" class="db-tab" data-cat="heal">Лікування</button>' +
            '<button type="button" class="db-tab" data-cat="spec">Спецкарти</button>' +
          '</div>' +
          '<div class="db-rar-pills" id="db-rar-pills">' + rarBtns.join("") + '</div>' +
          '<div class="db-search-wrap">' +
            '<input type="search" id="db-search" class="db-search" placeholder="Пошук карти за назвою або ефектом..." autocomplete="off">' +
          '</div>' +
        '</div>' +

        '<div class="db-catalog-wrap">' +
          '<div class="db-catalog" id="db-catalog"></div>' +
        '</div>' +

        '<div class="db-foot-note">' +
          'Правило Рейтингу: макс. 2 копії звичайної карти, 1 Легендарна копія, 1 Спецкарта. У 2-му колі виснажуються Спец, Міфічні та Легендарні карти — лишаються Епічні, Рідкісні та Звичайні.' +
        '</div>' +
      '</div>';

    // Прив'язка подій (делегування всередині модалки)
    const closeBtn = document.getElementById("db-close");
    if (closeBtn) closeBtn.addEventListener("click", closeDeckBuilder);

    const autoBtn = document.getElementById("db-auto-btn");
    if (autoBtn) {
      autoBtn.addEventListener("click", function () {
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
        playSnd("click");
        _dbDraft = [];
        renderDbHudAndTray();
        updateCatalogStatesInPlace();
        setDbFeedback("Колоду очищено. Обери 6 карт шкоди, 3 лікування та 1 спецкарту.", "");
      });
    }

    const saveBtn = document.getElementById("db-save-btn");
    if (saveBtn) {
      saveBtn.addEventListener("click", function () {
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
      });
    }

    // Видалення карти з лотка
    const tray = document.getElementById("db-tray");
    if (tray) {
      tray.addEventListener("click", function (e) {
        const btn = e.target.closest(".db-tray-slot.is-filled");
        if (!btn) return;
        const idx = Number(btn.getAttribute("data-deck-idx"));
        if (!Number.isInteger(idx) || idx < 0 || idx >= _dbDraft.length) return;
        playSnd("click");
        _dbDraft.splice(idx, 1);
        renderDbHudAndTray();
        updateCatalogStatesInPlace();
      });
    }

    // Додавання карти з каталогу
    const catalog = document.getElementById("db-catalog");
    if (catalog) {
      catalog.addEventListener("click", function (e) {
        const tile = e.target.closest(".db-tile");
        if (!tile) return;
        const card = {
          t: tile.getAttribute("data-t"),
          r: Number(tile.getAttribute("data-r")) || 0,
          sp: tile.getAttribute("data-sp") === "1"
        };
        const check = canAddCard(_dbDraft, card);
        if (!check.ok) {
          playSnd("err");
          setDbFeedback(check.reason, "err");
          return;
        }
        playSnd("card");
        _dbDraft.push(card);
        _dbDraft = sortDeckCards(_dbDraft);
        renderDbHudAndTray();
        updateCatalogStatesInPlace();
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
        playSnd("click");
        _dbCat = val;
        catTabs.querySelectorAll(".db-tab").forEach(function (el) {
          el.classList.toggle("is-active", el === tab);
        });
        renderDbCatalog();
      });
    }

    // Фільтри рідкості
    const rarPills = document.getElementById("db-rar-pills");
    if (rarPills) {
      rarPills.addEventListener("click", function (e) {
        const pill = e.target.closest(".db-rar-pill");
        if (!pill) return;
        const val = pill.getAttribute("data-rar") || "all";
        if (val === _dbRar) return;
        playSnd("click");
        _dbRar = val;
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
        _dbQuery = searchInp.value || "";
        renderDbCatalog();
      });
    }
  }

  function openDeckBuilder(opts) {
    const ov = document.getElementById("deckbuilder-ov");
    if (!ov) return;

    // Якщо відкрито налаштування бою — закриваємо
    if (_rkSetupOpen) closeSetupModal();

    _dbReturnToSetup = !!(opts && opts.returnToSetup);
    _dbDraft = getDeckCards();
    _dbCat = "all";
    _dbRar = "all";
    _dbQuery = "";

    buildCatalog(true);
    renderDbShell(ov);
    renderDbHudAndTray();
    renderDbCatalog();

    ov.classList.add("open", "show");
    ov.setAttribute("aria-hidden", "false");
    _dbOpen = true;
    playSnd("click");
  }

  function closeDeckBuilder() {
    const ov = document.getElementById("deckbuilder-ov");
    if (!ov) return;
    ov.classList.remove("open", "show");
    ov.setAttribute("aria-hidden", "true");
    _dbOpen = false;
    _dbReturnToSetup = false;
    if (_dbFeedbackTimer) {
      clearTimeout(_dbFeedbackTimer);
      _dbFeedbackTimer = null;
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
      if (e.key !== "Escape") return;
      if (_dbOpen) {
        e.stopPropagation();
        closeDeckBuilder();
      } else if (_rkSetupOpen) {
        e.stopPropagation();
        closeSetupModal();
      }
    });

    document.addEventListener("click", function (e) {
      const dbOv = document.getElementById("deckbuilder-ov");
      if (_dbOpen && dbOv && e.target === dbOv) {
        closeDeckBuilder();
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

    openDeckBuilder: openDeckBuilder,
    closeDeckBuilder: closeDeckBuilder,
    openSetupModal: openSetupModal,
    closeSetupModal: closeSetupModal,
    refreshMenuBadges: refreshMenuBadges
  };
})();
