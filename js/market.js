/* ==========================================================================
   DCARD — СИСТЕМА «РИНОК», ЖЕТОНИ, КЕЙСИ, ІНВЕНТАР, АЛХІМІЯ ТА РОЗШИРЕНА КОСМЕТИКА
   Усі іконки та косметика — кастомні 2D векторні SVG з унікальними ID градієнтів.
   Жодних системних емодзі! 60 FPS GPU-анімації.
   ========================================================================== */
(function () {
  "use strict";

  let _svgUid = 0;
  function uid(prefix) {
    _svgUid += 1;
    return `${prefix}_${_svgUid}`;
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function randInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  // ===== 1. КОНФІГУРАЦІЯ 5 РІДКОСТЕЙ ЖЕТОНІВ ТА КЕЙСІВ =====
  const RARITIES = [
    {
      key: "common",
      idx: 0,
      name: "Звичайний",
      pluralGen: "Звичайних",
      caseTitle: "Зелений кейс",
      caseSub: "Скриня Оливкового Поліса",
      color: "#22c55e",
      bright: "#4ade80",
      dark: "#0b291a",
      bgBot: "#0d1520",
      glow: "rgba(34, 197, 94, 0.52)",
      caseCost: 200,
      directMult: 2.25,
      directPrice: 450,
      odds: [
        { rarity: "common", pct: 85 },
        { rarity: "rare", pct: 14 },
        { rarity: "epic", pct: 1 }
      ]
    },
    {
      key: "rare",
      idx: 1,
      name: "Рідкісний",
      pluralGen: "Рідкісних",
      caseTitle: "Синій кейс",
      caseSub: "Релікварій Егейських Хвиль",
      color: "#3b82f6",
      bright: "#60a5fa",
      dark: "#0d2244",
      bgBot: "#0d1520",
      glow: "rgba(59, 130, 246, 0.56)",
      caseCost: 100,
      directMult: 2.3,
      directPrice: 230,
      odds: [
        { rarity: "rare", pct: 75 },
        { rarity: "epic", pct: 20 },
        { rarity: "mythic", pct: 5 }
      ]
    },
    {
      key: "epic",
      idx: 2,
      name: "Епічний",
      pluralGen: "Епічних",
      caseTitle: "Фіолетовий кейс",
      caseSub: "Скриня Ткалі Мойр",
      color: "#a855f7",
      bright: "#c084fc",
      dark: "#25113d",
      bgBot: "#0d1520",
      glow: "rgba(168, 85, 247, 0.58)",
      caseCost: 50,
      directMult: 2.3,
      directPrice: 115,
      odds: [
        { rarity: "epic", pct: 75 },
        { rarity: "mythic", pct: 20 },
        { rarity: "legendary", pct: 5 }
      ]
    },
    {
      key: "mythic",
      idx: 3,
      name: "Міфічний",
      pluralGen: "Міфічних",
      caseTitle: "Червоний кейс",
      caseSub: "Саркофаг Кузні Тартару",
      color: "#ef4444",
      bright: "#f87171",
      dark: "#381116",
      bgBot: "#0d1520",
      glow: "rgba(239, 68, 68, 0.62)",
      caseCost: 25,
      directMult: 2.4,
      directPrice: 60,
      odds: [
        { rarity: "mythic", pct: 80 },
        { rarity: "legendary", pct: 20 }
      ]
    },
    {
      key: "legendary",
      idx: 4,
      name: "Легендарний",
      pluralGen: "Легендарних",
      caseTitle: "Легендарний кейс",
      caseSub: "Золота Скарбниця Олімпу",
      color: "#f59e0b",
      bright: "#fbbf24",
      dark: "#3b270b",
      bgBot: "#0d1520",
      glow: "rgba(245, 158, 11, 0.68)",
      caseCost: 5,
      directMult: 2.4,
      directPrice: 12,
      odds: [
        { rarity: "legendary", pct: 100 }
      ]
    }
  ];

  const RARITY_BY_KEY = Object.fromEntries(RARITIES.map(r => [r.key, r]));

  const ALCHEMY_RECIPES = [
    { id: "c_to_r", from: "common", fromAmt: 800, to: "rare", toAmt: 100, title: "Оливкова Трансмутація" },
    { id: "r_to_e", from: "rare", fromAmt: 400, to: "epic", toAmt: 50, title: "Егейська Дистиляція" },
    { id: "e_to_m", from: "epic", fromAmt: 200, to: "mythic", toAmt: 25, title: "Вогняне Переплавлення" },
    { id: "m_to_l", from: "mythic", fromAmt: 100, to: "legendary", toAmt: 5, title: "Філософський Камінь Олімпу" }
  ];

  const CAT_LABELS = {
    profileBanner: "Плашка профілю",
    avatar: "Аватар",
    avatarFrame: "Рамка аватара",
    banner: "Щит бою",
    cardBack: "Сорочка карт",
    title: "Титул"
  };

  // ===== 2. КАСТОМНІ 2D ВЕКТОРНІ SVG-ІКОНКИ =====

  function tokenSvg(rarityKey, sizeClass = "") {
    const gBg = uid("tkBg");
    const gRim = uid("tkRim");
    const gCore = uid("tkCore");
    const cls = sizeClass ? `mkt-tok-svg ${sizeClass}` : "mkt-tok-svg";

    if (rarityKey === "common") {
      return `<svg class="${cls}" viewBox="0 0 36 36" aria-hidden="true">
        <defs>
          <radialGradient id="${gBg}" cx="35%" cy="30%" r="72%">
            <stop offset="0%" stop-color="#86efac"/><stop offset="52%" stop-color="#22c55e"/><stop offset="100%" stop-color="#14532d"/>
          </radialGradient>
          <linearGradient id="${gRim}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#dcfce7"/><stop offset="50%" stop-color="#3e9b5f"/><stop offset="100%" stop-color="#052e16"/>
          </linearGradient>
        </defs>
        <circle cx="18" cy="18" r="16" fill="url(#${gBg})" stroke="url(#${gRim})" stroke-width="2.2"/>
        <circle cx="18" cy="18" r="12.2" fill="none" stroke="#dcfce7" stroke-opacity="0.48" stroke-width="1" stroke-dasharray="2.5 2"/>
        <path d="M18 26V11M18 22c-4.5-1-6.5-4.5-5-8 3.2 1.2 4.8 3.8 5 8zm0-2.5c4.5-1 6.5-4.5 5-8-3.2 1.2-4.8 3.8-5 8z" fill="#ecfdf5" stroke="#064e3b" stroke-width="0.7" stroke-linejoin="round"/>
      </svg>`;
    }
    if (rarityKey === "rare") {
      return `<svg class="${cls}" viewBox="0 0 36 36" aria-hidden="true">
        <defs>
          <linearGradient id="${gBg}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#7dd3fc"/><stop offset="48%" stop-color="#2563eb"/><stop offset="100%" stop-color="#172554"/>
          </linearGradient>
          <linearGradient id="${gRim}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#1d4ed8"/>
          </linearGradient>
        </defs>
        <polygon points="18,2 32,10 32,26 18,34 4,26 4,10" fill="url(#${gBg})" stroke="url(#${gRim})" stroke-width="2.1" stroke-linejoin="round"/>
        <polygon points="18,6 28.5,12 28.5,24 18,30 7.5,24 7.5,12" fill="none" stroke="#bae6fd" stroke-opacity="0.45" stroke-width="1"/>
        <path d="M18 9v18M12 13v4c0 3 2.5 4.5 6 4.5s6-1.5 6-4.5v-4M18 9l-2 3h4l-2-3zM12 11.5l-1.5 2.5h3L12 11.5zM24 11.5l-1.5 2.5h3L24 11.5z" fill="#f0f9ff" stroke="#f0f9ff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
    }
    if (rarityKey === "epic") {
      return `<svg class="${cls}" viewBox="0 0 36 36" aria-hidden="true">
        <defs>
          <radialGradient id="${gBg}" cx="38%" cy="28%" r="72%">
            <stop offset="0%" stop-color="#f0abfc"/><stop offset="48%" stop-color="#9333ea"/><stop offset="100%" stop-color="#2e1065"/>
          </radialGradient>
          <linearGradient id="${gRim}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fae8ff"/><stop offset="55%" stop-color="#a855f7"/><stop offset="100%" stop-color="#3b0764"/>
          </linearGradient>
        </defs>
        <polygon points="18,2 30,9 34,18 30,27 18,34 6,27 2,18 6,9" fill="url(#${gBg})" stroke="url(#${gRim})" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="18,8 25,18 18,28 11,18" fill="#fae8ff" fill-opacity="0.28" stroke="#f5d0fe" stroke-width="1.4"/>
        <circle cx="18" cy="18" r="3.2" fill="#ffffff"/>
        <path d="M18 5v4M18 27v4M5 18h4M27 18h4" stroke="#f5d0fe" stroke-width="1.3" stroke-linecap="round"/>
      </svg>`;
    }
    if (rarityKey === "mythic") {
      return `<svg class="${cls}" viewBox="0 0 36 36" aria-hidden="true">
        <defs>
          <radialGradient id="${gBg}" cx="40%" cy="30%" r="74%">
            <stop offset="0%" stop-color="#fca5a5"/><stop offset="44%" stop-color="#dc2626"/><stop offset="100%" stop-color="#450a0a"/>
          </radialGradient>
          <linearGradient id="${gRim}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#fef2f2"/><stop offset="50%" stop-color="#ef4444"/><stop offset="100%" stop-color="#7f1d1d"/>
          </linearGradient>
        </defs>
        <path d="M18 2L31 7.5v10.2C31 25.5 25.5 31 18 34 10.5 31 5 25.5 5 17.7V7.5L18 2z" fill="url(#${gBg})" stroke="url(#${gRim})" stroke-width="2.1" stroke-linejoin="round"/>
        <path d="M18 8c3.6 4.2 6 7.5 6 11.2a6 6 0 1 1-12 0c0-3.7 2.4-7 6-11.2z" fill="#fef2f2" fill-opacity="0.9"/>
        <path d="M18 14.5c1.7 2.1 2.7 3.8 2.7 5.5a2.7 2.7 0 0 1-5.4 0c0-1.7 1-3.4 2.7-5.5z" fill="#dc2626"/>
      </svg>`;
    }
    return `<svg class="${cls}" viewBox="0 0 36 36" aria-hidden="true">
      <defs>
        <radialGradient id="${gBg}" cx="36%" cy="28%" r="74%">
          <stop offset="0%" stop-color="#fef9c3"/><stop offset="42%" stop-color="#facc15"/><stop offset="82%" stop-color="#b45309"/><stop offset="100%" stop-color="#451a03"/>
        </radialGradient>
        <linearGradient id="${gRim}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fffbeb"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#78350f"/>
        </linearGradient>
        <linearGradient id="${gCore}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#fde047"/>
        </linearGradient>
      </defs>
      <circle cx="18" cy="18" r="15.8" fill="url(#${gBg})" stroke="url(#${gRim})" stroke-width="2.2"/>
      <circle cx="18" cy="18" r="12" fill="none" stroke="#fffbeb" stroke-opacity="0.58" stroke-width="1"/>
      <polygon points="18,6.5 21.1,13.6 28.8,14.3 23,19.3 24.7,26.8 18,22.9 11.3,26.8 13,19.3 7.2,14.3 14.9,13.6" fill="url(#${gCore})" stroke="#92400e" stroke-width="0.9" stroke-linejoin="round"/>
    </svg>`;
  }

  function marketEmblemSvg(cls = "mkt-emblem-svg") {
    const gGold = uid("mkEmG");
    const gTeal = uid("mkEmT");
    const gCoin = uid("mkEmC");
    return `<svg class="${cls}" viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="${gGold}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#d4a24a"/><stop offset="100%" stop-color="#7c4d12"/>
        </linearGradient>
        <radialGradient id="${gTeal}" cx="50%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#5eead4" stop-opacity="0.55"/><stop offset="100%" stop-color="#0f766e" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="${gCoin}" cx="38%" cy="32%" r="68%">
          <stop offset="0%" stop-color="#fffbeb"/><stop offset="55%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#78350f"/>
        </radialGradient>
      </defs>
      <circle cx="32" cy="30" r="26" fill="url(#${gTeal})"/>
      <path d="M18 54h28l-3-5H21l-3 5z" fill="url(#${gGold})" stroke="#fef9c3" stroke-width="1.2" stroke-linejoin="round"/>
      <rect x="29.5" y="18" width="5" height="31" rx="2" fill="url(#${gGold})" stroke="#fef9c3" stroke-width="1"/>
      <path d="M11 20h42" stroke="url(#${gGold})" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="32" cy="14" r="6.5" fill="url(#${gCoin})" stroke="#fffbeb" stroke-width="1.4"/>
      <polygon points="32,9.8 33.4,13 36.8,13.3 34.2,15.5 35,18.7 32,17 29,18.7 29.8,15.5 27.2,13.3 30.6,13" fill="#fffbeb"/>
      <path d="M14 20l-6 15h12l-6-15zM50 20l-6 15h12l-6-15z" fill="none" stroke="#fde68a" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M6.5 35c0 5 3.4 8 7.5 8s7.5-3 7.5-8h-15zM42.5 35c0 5 3.4 8 7.5 8s7.5-3 7.5-8h-15z" fill="url(#${gGold})" stroke="#fef9c3" stroke-width="1.3" stroke-linejoin="round"/>
      <circle cx="14" cy="33" r="2.2" fill="#2dd4bf"/><circle cx="50" cy="33" r="2.2" fill="#fde047"/>
    </svg>`;
  }

  function chestSvg(rarityKey, opened = false, extraClass = "") {
    const gBody = uid("chB");
    const gLid = uid("chL");
    const gTrim = uid("chT");
    const gGlow = uid("chG");
    const palettes = {
      common:    { body1: "#166534", body2: "#0b291a", trim1: "#bbf7d0", trim2: "#22c55e", gem: "#4ade80", aura: "#22c55e" },
      rare:      { body1: "#1d4ed8", body2: "#0d2244", trim1: "#dbeafe", trim2: "#3b82f6", gem: "#60a5fa", aura: "#3b82f6" },
      epic:      { body1: "#6b21a8", body2: "#25113d", trim1: "#f3e8ff", trim2: "#a855f7", gem: "#c084fc", aura: "#a855f7" },
      mythic:    { body1: "#991b1b", body2: "#381116", trim1: "#fee2e2", trim2: "#ef4444", gem: "#f87171", aura: "#ef4444" },
      legendary: { body1: "#b45309", body2: "#3b270b", trim1: "#fef3c7", trim2: "#f59e0b", gem: "#fbbf24", aura: "#f59e0b" }
    };
    const p = palettes[rarityKey] || palettes.common;
    const lidTransform = opened ? `transform="translate(0 -12) rotate(-14 60 44)"` : "";
    return `<svg class="mkt-chest-svg ${extraClass}" viewBox="0 0 120 100" aria-hidden="true">
      <defs>
        <linearGradient id="${gBody}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${p.body1}"/><stop offset="100%" stop-color="${p.body2}"/>
        </linearGradient>
        <linearGradient id="${gLid}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${p.body1}"/><stop offset="60%" stop-color="${p.body2}"/><stop offset="100%" stop-color="#05070c"/>
        </linearGradient>
        <linearGradient id="${gTrim}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${p.trim1}"/><stop offset="55%" stop-color="${p.trim2}"/><stop offset="100%" stop-color="${p.body2}"/>
        </linearGradient>
        <radialGradient id="${gGlow}" cx="50%" cy="55%" r="52%">
          <stop offset="0%" stop-color="${p.gem}" stop-opacity="${opened ? "0.9" : "0.45"}"/><stop offset="100%" stop-color="${p.aura}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <ellipse class="ch-aura-el" cx="60" cy="56" rx="52" ry="38" fill="url(#${gGlow})"/>
      <ellipse cx="60" cy="88" rx="42" ry="7" fill="rgba(0,0,0,0.58)"/>
      ${opened ? `<polygon points="24,46 96,46 112,8 8,8" fill="${p.gem}" opacity="0.28"/>` : ""}
      <g class="ch-body-grp">
        <path d="M18 46h84l-5 38a6 6 0 0 1-6 5H29a6 6 0 0 1-6-5l-5-38z" fill="url(#${gBody})" stroke="url(#${gTrim})" stroke-width="2.6" stroke-linejoin="round"/>
        <rect x="28" y="47" width="8" height="41" fill="url(#${gTrim})" opacity="0.82"/>
        <rect x="84" y="47" width="8" height="41" fill="url(#${gTrim})" opacity="0.82"/>
        <path d="M19 52h82M22 79h76" stroke="${p.trim1}" stroke-opacity="0.55" stroke-width="1.5"/>
      </g>
      <g class="ch-lid-grp" ${lidTransform}>
        <path d="M14 46c0-18 14-29 46-29s46 11 46 29H14z" fill="url(#${gLid})" stroke="url(#${gTrim})" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M26 24c4-4 8-6 12-7l-2 29h-9l-1-22zM94 24c-4-4-8-6-12-7l2 29h9l1-22z" fill="url(#${gTrim})" opacity="0.72"/>
        <path d="M22 39h76" stroke="${p.trim1}" stroke-opacity="0.5" stroke-width="1.4" stroke-dasharray="5 3"/>
        ${rarityKey === "legendary" ? `<polygon points="60,7 64,16 74,17 66,23 68,32 60,27 52,32 54,23 46,17 56,16" fill="#fef08a" stroke="#92400e" stroke-width="1.2"/>` : ""}
      </g>
      <g class="ch-lock-grp">
        <path d="M50 40h20v17l-10 8-10-8V40z" fill="url(#${gTrim})" stroke="#0b0f19" stroke-width="1.4" stroke-linejoin="round"/>
        <polygon class="ch-lock-gem" points="60,44 66,51 60,59 54,51" fill="${p.gem}" stroke="#ffffff" stroke-width="1.1"/>
        <circle cx="58.5" cy="49.2" r="1.4" fill="#ffffff"/>
      </g>
    </svg>`;
  }

  function bigTrophySvg(isPositive = true, isNeutral = false) {
    const gCup = uid("pmCup");
    const gAura = uid("pmAura");
    const c1 = isNeutral ? "#e2e8f0" : isPositive ? "#fef08a" : "#fca5a5";
    const c2 = isNeutral ? "#94a3b8" : isPositive ? "#f59e0b" : "#ef4444";
    const c3 = isNeutral ? "#334155" : isPositive ? "#78350f" : "#7f1d1d";
    return `<svg class="pm-trophy-svg" viewBox="0 0 72 72" aria-hidden="true">
      <defs>
        <linearGradient id="${gCup}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c1}"/><stop offset="52%" stop-color="${c2}"/><stop offset="100%" stop-color="${c3}"/>
        </linearGradient>
        <radialGradient id="${gAura}" cx="50%" cy="45%" r="50%">
          <stop offset="0%" stop-color="${c2}" stop-opacity="0.55"/><stop offset="100%" stop-color="${c2}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle cx="36" cy="34" r="32" fill="url(#${gAura})"/>
      <path d="M20 14h32v14c0 11-7 19-16 21-9-2-16-10-16-21V14z" fill="url(#${gCup})" stroke="${c1}" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M20 18H11c0 10 4 15 11 16M52 18h9c0 10-4 15-11 16" fill="none" stroke="url(#${gCup})" stroke-width="3.2" stroke-linecap="round"/>
      <rect x="32.5" y="48" width="7" height="9" fill="url(#${gCup})"/>
      <path d="M23 57h26l3 6H20l3-6z" fill="url(#${gCup})" stroke="${c1}" stroke-width="1.3" stroke-linejoin="round"/>
      <polygon points="36,20 38.6,26 45,26.6 40.2,30.8 41.6,37 36,33.7 30.4,37 31.8,30.8 27,26.6 33.4,26" fill="#fffbeb" opacity="0.92"/>
    </svg>`;
  }

  function alchemyIconSvg() {
    const g1 = uid("alchG");
    return `<svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id="${g1}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fde047"/><stop offset="100%" stop-color="#2dd4bf"/>
        </linearGradient>
      </defs>
      <path d="M9 3h6M10 3v5.5L5.2 17a2.5 2.5 0 0 0 2.2 3.7h9.2a2.5 2.5 0 0 0 2.2-3.7L14 8.5V3" fill="none" stroke="url(#${g1})" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M7.5 15h9l1.8 3.2a1 1 0 0 1-.9 1.5H6.6a1 1 0 0 1-.9-1.5L7.5 15z" fill="url(#${g1})" fill-opacity="0.35"/>
      <circle cx="11" cy="17.2" r="1" fill="#fef08a"/><circle cx="14" cy="16.4" r="0.8" fill="#5eead4"/>
    </svg>`;
  }

  function showcaseIconSvg() {
    const g1 = uid("shwG");
    return `<svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id="${g1}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fef08a"/><stop offset="100%" stop-color="#f59e0b"/>
        </linearGradient>
      </defs>
      <polygon points="12,2.5 15,8.5 21.5,9.5 16.8,14 18,20.5 12,17.3 6,20.5 7.2,14 2.5,9.5 9,8.5" fill="url(#${g1})" fill-opacity="0.28" stroke="url(#${g1})" stroke-width="1.7" stroke-linejoin="round"/>
    </svg>`;
  }

  function lockSvg() {
    const g1 = uid("lckG");
    return `<svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id="${g1}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fde68a"/><stop offset="100%" stop-color="#b45309"/>
        </linearGradient>
      </defs>
      <path d="M7.5 10.5V7.8a4.5 4.5 0 0 1 9 0v2.7" fill="none" stroke="url(#${g1})" stroke-width="2" stroke-linecap="round"/>
      <rect x="5" y="10.5" width="14" height="10.5" rx="2.5" fill="rgba(212,162,74,0.2)" stroke="url(#${g1})" stroke-width="1.8"/>
      <circle cx="12" cy="15.5" r="1.4" fill="#fef08a"/>
    </svg>`;
  }

  function caseMeanderPatternSvg(rarity) {
    const patId = uid("mkPat");
    const gradId = uid("mkPatG");
    const col = rarity ? rarity.bright : "#d4af37";
    return `<svg class="mkt-case-meander-bg" viewBox="0 0 220 260" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#d4af37" stop-opacity="0.85"/>
          <stop offset="50%" stop-color="${col}" stop-opacity="0.7"/>
          <stop offset="100%" stop-color="#b48a28" stop-opacity="0.45"/>
        </linearGradient>
        <pattern id="${patId}" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M2 2h16v12h-8v-4h4v-4h-8v12h16V2h4v20H2z" fill="none" stroke="url(#${gradId})" stroke-width="0.95"/>
        </pattern>
      </defs>
      <rect width="220" height="260" fill="url(#${patId})"/>
    </svg>`;
  }

  function heraldicBannerSvg(outcome) {
    if (outcome === "win") {
      const gGold = uid("pmWinG");
      const gBlade = uid("pmWinB");
      const gShield = uid("pmWinS");
      const gAura = uid("pmWinA");
      return `<svg class="pm-heraldic-svg is-win" viewBox="0 0 132 88" aria-hidden="true">
        <defs>
          <radialGradient id="${gAura}" cx="50%" cy="48%" r="50%">
            <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.55"/><stop offset="65%" stop-color="#d4af37" stop-opacity="0.14"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="${gGold}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fffbeb"/><stop offset="48%" stop-color="#d4af37"/><stop offset="100%" stop-color="#926815"/>
          </linearGradient>
          <linearGradient id="${gBlade}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#f8fafc"/><stop offset="55%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#475569"/>
          </linearGradient>
          <linearGradient id="${gShield}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1e293b"/><stop offset="55%" stop-color="#111827"/><stop offset="100%" stop-color="#060911"/>
          </linearGradient>
        </defs>
        <ellipse cx="66" cy="44" rx="58" ry="38" fill="url(#${gAura})"/>
        <g stroke="#d4af37" stroke-width="1.2" fill="url(#${gGold})" opacity="0.95">
          <path d="M26 62c-10-10-12-26-4-38 2 6 6 10 11 11-5 6-5 15 1 23z"/>
          <path d="M35 70c-12-7-17-19-14-31 4 4 9 6 14 6-3 7 0 16 7 22z"/>
          <path d="M106 62c10-10 12-26 4-38-2 6-6 10-11 11 5 6 5 15-1 23z"/>
          <path d="M97 70c12-7 17-19 14-31-4 4-9 6-14 6 3 7 0 16-7 22z"/>
        </g>
        <g>
          <path d="M35 16l6 3 48 48-4 4-48-48z" fill="url(#${gBlade})" stroke="#e2e8f0" stroke-width="0.9"/>
          <path d="M97 16l-6 3-48 48 4 4 48-48z" fill="url(#${gBlade})" stroke="#e2e8f0" stroke-width="0.9"/>
          <path d="M36 62l8 8M96 62l-8 8" stroke="url(#${gGold})" stroke-width="3" stroke-linecap="round"/>
          <circle cx="34" cy="69" r="2.6" fill="#fde047"/><circle cx="98" cy="69" r="2.6" fill="#fde047"/>
        </g>
        <path d="M66 15L86 23v19c0 14-8.5 24.5-20 30-11.5-5.5-20-16-20-30V23l20-8z" fill="url(#${gShield})" stroke="url(#${gGold})" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M66 21L80 26.8v14.8c0 10.6-6 18.6-14 23-8-4.4-14-12.4-14-23V26.8L66 21z" fill="none" stroke="rgba(212,175,55,0.45)" stroke-width="1"/>
        <polygon points="66,27 69.4,35 78,35.8 71.5,41.4 73.5,49.8 66,45.3 58.5,49.8 60.5,41.4 54,35.8 62.6,35" fill="url(#${gGold})" stroke="#fffbeb" stroke-width="0.8" stroke-linejoin="round"/>
      </svg>`;
    }
    if (outcome === "lose") {
      const gSteel = uid("pmLoseSt");
      const gBronze = uid("pmLoseBr");
      const gCrack = uid("pmLoseCr");
      const gAura = uid("pmLoseAu");
      return `<svg class="pm-heraldic-svg is-lose" viewBox="0 0 132 88" aria-hidden="true">
        <defs>
          <radialGradient id="${gAura}" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#ef4444" stop-opacity="0.42"/><stop offset="65%" stop-color="#7f1d1d" stop-opacity="0.16"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="${gSteel}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#475569"/><stop offset="52%" stop-color="#1e293b"/><stop offset="100%" stop-color="#090d16"/>
          </linearGradient>
          <linearGradient id="${gBronze}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#b48a28"/><stop offset="50%" stop-color="#78350f"/><stop offset="100%" stop-color="#3b1b0a"/>
          </linearGradient>
          <linearGradient id="${gCrack}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#fca5a5"/><stop offset="100%" stop-color="#ef4444"/>
          </linearGradient>
        </defs>
        <ellipse cx="66" cy="44" rx="56" ry="36" fill="url(#${gAura})"/>
        <path d="M40 24l12 46M92 24l-12 46" stroke="#475569" stroke-width="2.4" stroke-linecap="round" opacity="0.5"/>
        <path d="M64 16L45 24v19c0 14 8 24 19 29l2-14-5-11 6-10-3-10z" fill="url(#${gSteel})" stroke="url(#${gBronze})" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M69 17L87 24v19c0 14-8 24-18 29l2-14-5-11 6-10-3-10z" fill="url(#${gSteel})" stroke="url(#${gBronze})" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M66 17l-2 10 6 10-6 10 5 11-2 13" fill="none" stroke="url(#${gCrack})" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M56 36l9 3M76 46l-8-2" stroke="#f87171" stroke-width="1.3" stroke-linecap="round" opacity="0.8"/>
      </svg>`;
    }
    const gGold = uid("pmDrG");
    const gSteel = uid("pmDrS");
    const gAura = uid("pmDrA");
    return `<svg class="pm-heraldic-svg is-draw" viewBox="0 0 132 88" aria-hidden="true">
      <defs>
        <radialGradient id="${gAura}" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#94a3b8" stop-opacity="0.34"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="${gGold}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#d4af37"/><stop offset="100%" stop-color="#785312"/>
        </linearGradient>
        <linearGradient id="${gSteel}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f1f5f9"/><stop offset="100%" stop-color="#64748b"/>
        </linearGradient>
      </defs>
      <ellipse cx="66" cy="44" rx="54" ry="34" fill="url(#${gAura})"/>
      <rect x="63.5" y="18" width="5" height="44" rx="2" fill="url(#${gGold})"/>
      <path d="M48 64h36l-4-5H52l-4 5z" fill="url(#${gGold})" stroke="#fef9c3" stroke-width="0.9"/>
      <path d="M28 28h76" stroke="url(#${gGold})" stroke-width="3" stroke-linecap="round"/>
      <path d="M34 28l-9 18h18l-9-18zM98 28l-9 18h18l-9-18z" fill="none" stroke="#cbd5e1" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M24 46c0 5.5 4.5 9 10 9s10-3.5 10-9H24zM88 46c0 5.5 4.5 9 10 9s10-3.5 10-9H88z" fill="url(#${gSteel})" stroke="url(#${gGold})" stroke-width="1.2"/>
      <circle cx="66" cy="17" r="5" fill="url(#${gGold})" stroke="#fffbeb" stroke-width="1"/>
    </svg>`;
  }

  function battleStatIconSvg(kind) {
    const gId = uid(`pmSt_${kind}`);
    if (kind === "dmg") {
      return `<svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true">
        <defs><linearGradient id="${gId}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fca5a5"/><stop offset="55%" stop-color="#ef4444"/><stop offset="100%" stop-color="#d4af37"/></linearGradient></defs>
        <path d="M18.5 3.5L20.5 5.5 10 16l-2-2L18.5 3.5z" fill="url(#${gId})" stroke="#fecaca" stroke-width="0.9" stroke-linejoin="round"/>
        <path d="M6.5 12.5l5 5M5 19l3-3M4 17l3 3" stroke="#d4af37" stroke-width="2" stroke-linecap="round"/>
      </svg>`;
    }
    if (kind === "heal") {
      return `<svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true">
        <defs><linearGradient id="${gId}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#86efac"/><stop offset="55%" stop-color="#22c55e"/><stop offset="100%" stop-color="#15803d"/></linearGradient></defs>
        <path d="M12 20.2s-7-4.4-8.8-9.2C1.9 7.5 4.4 4.2 7.8 4.2c1.9 0 3.4 1 4.2 2.4.8-1.4 2.3-2.4 4.2-2.4 3.4 0 5.9 3.3 4.6 6.8-1.8 4.8-8.8 9.2-8.8 9.2z" fill="url(#${gId})" stroke="#dcfce7" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M12 8.8v5M9.5 11.3h5" stroke="#052e16" stroke-width="1.7" stroke-linecap="round"/>
      </svg>`;
    }
    return `<svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true">
      <defs><linearGradient id="${gId}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde68a"/><stop offset="55%" stop-color="#d4af37"/><stop offset="100%" stop-color="#1e293b"/></linearGradient></defs>
      <rect x="4" y="5" width="10" height="14" rx="2" transform="rotate(-10 9 12)" fill="#111827" stroke="#94a3b8" stroke-width="1.4"/>
      <rect x="9.5" y="4.5" width="10.5" height="15" rx="2" transform="rotate(8 14.5 12)" fill="url(#${gId})" fill-opacity="0.28" stroke="#fde047" stroke-width="1.6"/>
      <polygon points="15,9.5 16.8,12 15,14.5 13.2,12" fill="#fef08a"/>
    </svg>`;
  }

  // ===== 3. ТЕМАТИЧНІ СТИЛІ ТА ГЕНЕРАТОРИ РОЗШИРЕНОЇ КОСМЕТИКИ =====
  // 9 сучасних, фентезійних та абстрактних тем + антика
  const THEMES = {
    cyber:    { key: "cyber",    label: "Кібер-обсидіан",    c1: "#090f1d", c2: "#0f2744", c3: "#06b6d4", hi: "#67e8f9", glow: "rgba(34,211,238,0.6)",  stroke: "#a5f3fc" },
    crimson:  { key: "crimson",  label: "Неоновий багрянець", c1: "#18040c", c2: "#580823", c3: "#f43f5e", hi: "#fda4af", glow: "rgba(244,63,94,0.62)",  stroke: "#fecdd3" },
    astral:   { key: "astral",   label: "Космічний астрал",  c1: "#09041f", c2: "#2e1065", c3: "#a855f7", hi: "#f0abfc", glow: "rgba(168,85,247,0.62)", stroke: "#f5d0fe" },
    frost:    { key: "frost",    label: "Крижаний кристал",  c1: "#041424", c2: "#0c4a6e", c3: "#38bdf8", hi: "#bae6fd", glow: "rgba(56,189,248,0.6)",  stroke: "#e0f2fe" },
    emerald:  { key: "emerald",  label: "Смарагдова безодня", c1: "#021812", c2: "#064e3b", c3: "#10b981", hi: "#6ee7b7", glow: "rgba(16,185,129,0.58)", stroke: "#d1fae5" },
    imperial: { key: "imperial", label: "Імперське золото",  c1: "#1c0e02", c2: "#713f12", c3: "#f59e0b", hi: "#fde047", glow: "rgba(250,204,21,0.68)", stroke: "#fef9c3" },
    magma:    { key: "magma",    label: "Вулканічна магма",  c1: "#190503", c2: "#7f1d1d", c3: "#f97316", hi: "#fdba74", glow: "rgba(249,115,22,0.65)", stroke: "#ffedd5" },
    carbon:   { key: "carbon",   label: "Тіньовий карбон",   c1: "#0a0d14", c2: "#1e293b", c3: "#818cf8", hi: "#e2e8f0", glow: "rgba(129,140,248,0.55)", stroke: "#f1f5f9" },
    aurora:   { key: "aurora",   label: "Північне сяйво",    c1: "#041322", c2: "#115e59", c3: "#2dd4bf", hi: "#c084fc", glow: "rgba(45,212,191,0.6)",  stroke: "#ccfbf1" }
  };

  const THEME_KEYS = Object.keys(THEMES);
  const RARITY_KEYS = ["common", "rare", "epic", "mythic", "legendary"];

  const RARITY_SUFFIXES = {
    common:    ["Іскра", "Контур", "Основа", "Осколок", "Знак", "Граніт", "Штрих", "Ехо", "Символ"],
    rare:      ["Імпульс", "Призма", "Вектор", "Резонанс", "Вихор", "Хвиля", "Кристал", "Спектр", "Потік"],
    epic:      ["Моноліт", "Затемнення", "Сингулярність", "Фантом", "Каскад", "Горизонт", "Розлом", "Вінець", "Оракул"],
    mythic:    ["Катаклізм", "Апогей", "Левіафан", "Наднова", "Імператор", "Інферно", "Титан", "Загарбник", "Абсолют"],
    legendary: ["Безкінечність", "Суверен", "Пантеон", "Сотворіння", "Зеніт", "Етерніум", "Небесний Трон", "Тріумфатор", "Першоджерело"]
  };

  // SVG-генератор для різноманітних аватарів (9 унікальних векторних мотивів × 5 рівнів деталізації)
  function buildThemedAvatarSvg(theme, motifIdx, rarIdx) {
    const bgId = uid("avThBg");
    const fgId = uid("avThFg");
    const acId = uid("avThAc");
    const ringOp = (0.35 + rarIdx * 0.14).toFixed(2);
    const tierDeco = rarIdx >= 3
      ? `<circle cx="32" cy="32" r="27" fill="none" stroke="${theme.hi}" stroke-width="1.3" stroke-dasharray="5 3" opacity="0.72"/>
         <circle cx="11" cy="11" r="1.8" fill="${theme.stroke}"/><circle cx="53" cy="11" r="1.8" fill="${theme.stroke}"/>
         <circle cx="11" cy="53" r="1.8" fill="${theme.hi}"/><circle cx="53" cy="53" r="1.8" fill="${theme.hi}"/>`
      : rarIdx >= 1
      ? `<circle cx="32" cy="32" r="25" fill="none" stroke="${theme.c3}" stroke-width="1" opacity="${ringOp}"/>`
      : "";
    const crownStar = rarIdx === 4
      ? `<polygon points="32,3 34.4,8.2 40,8.7 35.8,12.4 37,17.8 32,14.9 27,17.8 28.2,12.4 24,8.7 29.6,8.2" fill="#fef08a" stroke="#92400e" stroke-width="0.6"/>`
      : "";

    let shape = "";
    switch (motifIdx % 9) {
      case 0: // Кібер-гексагон + процесорне око
        shape = `
          <polygon points="32,10 51,21 51,43 32,54 13,43 13,21" fill="url(#${fgId})" stroke="${theme.stroke}" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M13 21l19 11 19-11M32 32v22" stroke="${theme.c1}" stroke-width="1.6" opacity="0.7"/>
          <polygon points="32,20 42,26 42,38 32,44 22,38 22,26" fill="${theme.c1}" stroke="${theme.hi}" stroke-width="1.4"/>
          <circle cx="32" cy="32" r="4.5" fill="url(#${acId})"/>`;
        break;
      case 1: // Неонова маска клинка
        shape = `
          <path d="M16 14l16 8 16-8-4 24-12 16-12-16-4-24z" fill="url(#${fgId})" stroke="${theme.stroke}" stroke-width="1.5" stroke-linejoin="round"/>
          <path d="M21 28l9 4-8 4zM43 28l-9 4 8 4z" fill="${theme.stroke}"/>
          <path d="M32 22v28" stroke="${theme.hi}" stroke-width="1.6" opacity="0.8"/>`;
        break;
      case 2: // Астральна сфера з орбітами
        shape = `
          <ellipse cx="32" cy="32" rx="24" ry="9" transform="rotate(-32 32 32)" fill="none" stroke="${theme.hi}" stroke-width="1.8"/>
          <ellipse cx="32" cy="32" rx="24" ry="9" transform="rotate(32 32 32)" fill="none" stroke="${theme.c3}" stroke-width="1.5" opacity="0.85"/>
          <circle cx="32" cy="32" r="11" fill="url(#${fgId})" stroke="${theme.stroke}" stroke-width="1.5"/>
          <circle cx="28" cy="28" r="3" fill="#ffffff" opacity="0.7"/>`;
        break;
      case 3: // Крижана призма-кристал
        shape = `
          <polygon points="32,8 49,26 42,52 22,52 15,26" fill="url(#${fgId})" stroke="${theme.stroke}" stroke-width="1.6" stroke-linejoin="round"/>
          <polygon points="32,8 41,28 32,52 23,28" fill="#ffffff" fill-opacity="0.22"/>
          <path d="M15 26h34M32 8v44" stroke="${theme.stroke}" stroke-width="1.1" opacity="0.75"/>`;
        break;
      case 4: // Око Безодні / Вихор
        shape = `
          <path d="M10 32c6-13 38-13 44 0-6 13-38 13-44 0z" fill="${theme.c1}" stroke="${theme.hi}" stroke-width="2"/>
          <circle cx="32" cy="32" r="10.5" fill="url(#${fgId})" stroke="${theme.stroke}" stroke-width="1.4"/>
          <polygon points="32,23 35.5,32 32,41 28.5,32" fill="${theme.c1}"/>
          <circle cx="30" cy="29" r="2" fill="#ffffff"/>`;
        break;
      case 5: // Імперська корона-щит
        shape = `
          <path d="M15 16h34v18c0 11-7.5 18-17 21-9.5-3-17-10-17-21V16z" fill="url(#${fgId})" stroke="${theme.stroke}" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M21 26l5 6 6-9 6 9 5-6-2 13H23l-2-13z" fill="${theme.c1}" stroke="${theme.hi}" stroke-width="1.2" stroke-linejoin="round"/>`;
        break;
      case 6: // Вулканічне полум'я / Ядро
        shape = `
          <path d="M32 9c10 11 16 19 16 28a16 16 0 1 1-32 0c0-9 6-17 16-28z" fill="url(#${fgId})" stroke="${theme.stroke}" stroke-width="1.6"/>
          <path d="M32 22c5 6 8 10 8 15a8 8 0 1 1-16 0c0-5 3-9 8-15z" fill="url(#${acId})"/>
          <polygon points="32,30 36,37 32,42 28,37" fill="#ffffff" opacity="0.9"/>`;
        break;
      case 7: // Карбоновий медальйон крил
        shape = `
          <path d="M8 22l16 6 8-13 8 13 16-6-7 15 4 11-21-7-21 7 4-11-7-15z" fill="url(#${fgId})" stroke="${theme.stroke}" stroke-width="1.5" stroke-linejoin="round"/>
          <polygon points="32,21 39,32 32,43 25,32" fill="${theme.c1}" stroke="${theme.hi}" stroke-width="1.4"/>
          <circle cx="32" cy="32" r="3" fill="${theme.stroke}"/>`;
        break;
      default: // Північне сяйво / Кристалічна зірка
        shape = `
          <path d="M6 42C16 26 28 48 38 30s14-14 20-8" fill="none" stroke="${theme.hi}" stroke-width="3" opacity="0.55" stroke-linecap="round"/>
          <polygon points="32,9 38,24 54,26 42,36 45,52 32,44 19,52 22,36 10,26 26,24" fill="url(#${fgId})" stroke="${theme.stroke}" stroke-width="1.5" stroke-linejoin="round"/>
          <circle cx="32" cy="32" r="5" fill="url(#${acId})"/>`;
        break;
    }

    return `<svg class="av-svg" viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <radialGradient id="${bgId}" cx="45%" cy="32%" r="72%">
          <stop offset="0%" stop-color="${theme.c2}"/><stop offset="72%" stop-color="${theme.c1}"/><stop offset="100%" stop-color="#03050a"/>
        </radialGradient>
        <linearGradient id="${fgId}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${theme.stroke}"/><stop offset="48%" stop-color="${theme.c3}"/><stop offset="100%" stop-color="${theme.c2}"/>
        </linearGradient>
        <radialGradient id="${acId}" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#ffffff"/><stop offset="55%" stop-color="${theme.hi}"/><stop offset="100%" stop-color="${theme.c3}"/>
        </radialGradient>
      </defs>
      <rect width="64" height="64" fill="url(#${bgId})"/>
      ${tierDeco}
      ${shape}
      ${crownStar}
    </svg>`;
  }

  // SVG-генератор для рамок аватара (3 осі: 9 тематичних силуетів × 9 суфікс-емблем × 5 рівнів рідкості)
  const FRAME_ANIM_BY_THEME = {
    cyber:    "fr-anim-cyber",
    crimson:  "fr-anim-flame",
    astral:   "fr-anim-cosmic",
    frost:    "fr-anim-frost",
    emerald:  "fr-anim-emerald",
    imperial: "fr-anim-gold",
    magma:    "fr-anim-flame",
    carbon:   "fr-anim-pulse",
    aurora:   "fr-anim-aurora"
  };

  function sanitizeCtx(ctxUid) {
    return String(ctxUid || "c").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 18) || "c";
  }

  function buildThemedFrameSvg(theme, motifIdx, rarIdx, suffixIdx = 0, ctxUid = "fr") {
    const sc = sanitizeCtx(ctxUid);
    const g1 = uid(`fr_${sc}_a`);
    const g2 = uid(`fr_${sc}_b`);
    const thKey = (theme && theme.key) ? theme.key : THEME_KEYS[motifIdx % THEME_KEYS.length];
    const themeAnim = FRAME_ANIM_BY_THEME[thKey] || "fr-anim-pulse";
    const animCls = rarIdx >= 4
      ? ` fr-anim-gold ${themeAnim}`
      : rarIdx === 3
      ? ` ${themeAnim}`
      : rarIdx === 2 && (thKey === "aurora" || thKey === "frost" || thKey === "cyber")
      ? ` ${themeAnim}`
      : "";

    // Вісь 1: Тематичний силует (9 унікальних геометрій)
    let silhouette = "";
    switch (thKey) {
      case "cyber": // Гексагональна фаска + мікросхемні вузли
        silhouette = `
          <polygon points="40,2 73,21 73,59 40,78 7,59 7,21" fill="none" stroke="url(#${g1})" stroke-width="3.2" stroke-linejoin="round"/>
          <path d="M40 2v8M40 70v8M7 21l7 4M73 21l-7 4M7 59l7-4M73 59l-7-4" stroke="${theme.stroke}" stroke-width="1.9" stroke-linecap="round"/>
          <rect x="37.5" y="1" width="5" height="3.2" rx="0.8" fill="${theme.hi}"/>
          <rect x="37.5" y="75.8" width="5" height="3.2" rx="0.8" fill="${theme.hi}"/>`;
        break;
      case "crimson": // Гострі багряні леза-ікла
        silhouette = `
          <circle cx="40" cy="40" r="35" fill="none" stroke="url(#${g1})" stroke-width="3.2"/>
          <path d="M40 0l5.5 11-5.5 3-5.5-3zM40 80l5.5-11-5.5-3-5.5 3zM0 40l11-5.5 3 5.5-3 5.5zM80 40l-11-5.5-3 5.5 3 5.5z" fill="url(#${g2})" stroke="${theme.stroke}" stroke-width="0.6"/>
          <path d="M12 12l9 4-5 5zM68 12l-9 4 5 5zM12 68l9-4-5-5zM68 68l-9-4 5-5z" fill="${theme.c3}"/>`;
        break;
      case "astral": // Подвійні орбіти та зоряні вузли
        silhouette = `
          <circle cx="40" cy="40" r="35" fill="none" stroke="url(#${g1})" stroke-width="3"/>
          <ellipse cx="40" cy="40" rx="38.2" ry="29" transform="rotate(-26 40 40)" fill="none" stroke="${theme.hi}" stroke-width="1.15" stroke-dasharray="6 3.5" opacity="0.82"/>
          <ellipse cx="40" cy="40" rx="38.2" ry="29" transform="rotate(26 40 40)" fill="none" stroke="${theme.c3}" stroke-width="1" stroke-dasharray="4 4" opacity="0.72"/>
          <circle cx="40" cy="4" r="3.2" fill="${theme.stroke}"/><circle cx="40" cy="76" r="2.6" fill="${theme.hi}"/>`;
        break;
      case "frost": // 8-променеві крижані уламки
        silhouette = `
          <circle cx="40" cy="40" r="34.8" fill="none" stroke="url(#${g1})" stroke-width="3.2"/>
          <polygon points="40,1 45,10 40,14 35,10" fill="${theme.stroke}" stroke="${theme.c2}" stroke-width="0.7"/>
          <polygon points="40,79 45,70 40,66 35,70" fill="${theme.stroke}" stroke="${theme.c2}" stroke-width="0.7"/>
          <polygon points="1,40 10,35 14,40 10,45" fill="${theme.hi}" stroke="${theme.c2}" stroke-width="0.6"/>
          <polygon points="79,40 70,35 66,40 70,45" fill="${theme.hi}" stroke="${theme.c2}" stroke-width="0.6"/>
          <polygon points="12,12 20,16 16,20" fill="${theme.stroke}"/><polygon points="68,12 60,16 64,20" fill="${theme.stroke}"/>
          <polygon points="12,68 20,64 16,60" fill="${theme.hi}"/><polygon points="68,68 60,64 64,60" fill="${theme.hi}"/>`;
        break;
      case "emerald": // Рунічна спіраль та смарагдові дуги
        silhouette = `
          <circle cx="40" cy="40" r="35" fill="none" stroke="url(#${g1})" stroke-width="3.2"/>
          <path d="M16 11c7-5.5 16-7.5 24-7.5s17 2 24 7.5M16 69c7 5.5 16 7.5 24 7.5s17-2 24-7.5" fill="none" stroke="${theme.stroke}" stroke-width="2" stroke-linecap="round"/>
          <path d="M7 30l4 4-4 4M73 30l-4 4 4 4M7 42l4 4-4 4M73 42l-4 4 4 4" fill="none" stroke="${theme.hi}" stroke-width="1.5" stroke-linecap="round"/>`;
        break;
      case "imperial": // Лаврова діадема та царські медальйони
        silhouette = `
          <circle cx="40" cy="40" r="35.2" fill="none" stroke="url(#${g1})" stroke-width="3.5"/>
          <path d="M24 11l5-8 5.5 5 5.5-7 5.5 7 5.5-5 5 8-16 3-16-3z" fill="url(#${g2})" stroke="${theme.stroke}" stroke-width="0.9" stroke-linejoin="round"/>
          <circle cx="5" cy="40" r="3.2" fill="${theme.hi}" stroke="${theme.c2}" stroke-width="0.8"/>
          <circle cx="75" cy="40" r="3.2" fill="${theme.hi}" stroke="${theme.c2}" stroke-width="0.8"/>`;
        break;
      case "magma": // Вулканічні ікла та лавові розколини
        silhouette = `
          <circle cx="40" cy="40" r="34.8" fill="none" stroke="url(#${g1})" stroke-width="3.5"/>
          <path d="M11 16l10 3-4.5 7.5L11 16zM69 16l-10 3 4.5 7.5L69 16zM11 64l10-3-4.5-7.5L11 64zM69 64l-10-3 4.5-7.5L69 64z" fill="url(#${g2})"/>
          <polygon points="40,1 45,10 40,13 35,10" fill="${theme.stroke}"/>
          <polygon points="40,79 44,71 36,71" fill="${theme.c3}"/>`;
        break;
      case "carbon": // Клепана карбонова броня з фаскою
        silhouette = `
          <polygon points="24,4 56,4 76,24 76,56 56,76 24,76 4,56 4,24" fill="none" stroke="url(#${g1})" stroke-width="3.4" stroke-linejoin="round"/>
          <circle cx="24" cy="6" r="1.9" fill="${theme.stroke}"/><circle cx="56" cy="6" r="1.9" fill="${theme.stroke}"/>
          <circle cx="24" cy="74" r="1.9" fill="${theme.hi}"/><circle cx="56" cy="74" r="1.9" fill="${theme.hi}"/>
          <circle cx="6" cy="24" r="1.9" fill="${theme.hi}"/><circle cx="74" cy="24" r="1.9" fill="${theme.hi}"/>
          <circle cx="6" cy="56" r="1.9" fill="${theme.stroke}"/><circle cx="74" cy="56" r="1.9" fill="${theme.stroke}"/>`;
        break;
      default: // aurora: подвійні дуги північного сяйва + зоря
        silhouette = `
          <circle cx="40" cy="40" r="35.2" fill="none" stroke="url(#${g1})" stroke-width="3.1"/>
          <path d="M8 26A34 34 0 0 1 72 26" fill="none" stroke="${theme.hi}" stroke-width="2.1" stroke-linecap="round"/>
          <path d="M8 54A34 34 0 0 0 72 54" fill="none" stroke="${theme.c3}" stroke-width="2.1" stroke-linecap="round"/>
          <polygon points="40,1 42.6,6.4 48,7.4 43.6,11 44.6,16 40,13 35.4,16 36.4,11 32,7.4 37.4,6.4" fill="${theme.stroke}" transform="scale(0.62) translate(24.5 0)"/>`;
        break;
    }

    // Вісь 2: Унікальна емблема/рельєф за suffixIdx (0..8) — прибирає візуальні клони
    let subEmblem = "";
    switch (suffixIdx % 9) {
      case 0: // Чотири ромбові самоцвіти
        subEmblem = `<polygon points="40,5 42.5,8 40,11 37.5,8" fill="${theme.stroke}"/><polygon points="40,69 42.5,72 40,75 37.5,72" fill="${theme.hi}"/>`;
        break;
      case 1: // Парні шевронні крила з боків
        subEmblem = `<path d="M3 33l5 7-5 7M77 33l-5 7 5 7" fill="none" stroke="${theme.stroke}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
        break;
      case 2: // Внутрішнє пунктирне рунічне кільце
        subEmblem = `<circle cx="40" cy="40" r="31.2" fill="none" stroke="${theme.hi}" stroke-width="1.2" stroke-dasharray="4 3.5" opacity="0.85"/>`;
        break;
      case 3: // Верхній і нижній списові наконечники
        subEmblem = `<path d="M35 6L40 0.5 45 6M35 74L40 79.5 45 74" fill="none" stroke="${theme.stroke}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
        break;
      case 4: // 4 кутові зоряні призми
        subEmblem = `<g fill="${theme.stroke}"><rect x="13" y="13" width="4.4" height="4.4" transform="rotate(45 15.2 15.2)"/><rect x="62.6" y="13" width="4.4" height="4.4" transform="rotate(45 64.8 15.2)"/><rect x="13" y="62.6" width="4.4" height="4.4" transform="rotate(45 15.2 64.8)"/><rect x="62.6" y="62.6" width="4.4" height="4.4" transform="rotate(45 64.8 64.8)"/></g>`;
        break;
      case 5: // Бокові дужки-півмісяці
        subEmblem = `<path d="M6 25a24 24 0 0 0 0 30M74 25a24 24 0 0 1 0 30" fill="none" stroke="${theme.hi}" stroke-width="1.8" stroke-linecap="round"/>`;
        break;
      case 6: // Трійний верхній гребінь
        subEmblem = `<path d="M29 9l4-5 7 3 7-3 4 5" fill="none" stroke="${theme.stroke}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`;
        break;
      case 7: // Діагональні розсічені фаски
        subEmblem = `<path d="M16 7l8 4M64 7l-8 4M16 73l8-4M64 73l-8-4" stroke="${theme.hi}" stroke-width="1.7" stroke-linecap="round"/>`;
        break;
      default: // 8-променевий ореол по периметру
        subEmblem = `<g stroke="${theme.stroke}" stroke-width="1.3" opacity="0.85"><line x1="40" y1="1" x2="40" y2="6"/><line x1="40" y1="74" x2="40" y2="79"/><line x1="1" y1="40" x2="6" y2="40"/><line x1="74" y1="40" x2="79" y2="40"/></g>`;
        break;
    }

    // Вісь 3: Ескалація деталізації за рідкістю (0..4)
    let tierLayer = "";
    if (rarIdx === 1) {
      tierLayer = `<circle cx="40" cy="40" r="32.2" fill="none" stroke="${theme.hi}" stroke-width="0.9" opacity="0.65"/>`;
    } else if (rarIdx === 2) {
      tierLayer = `<circle cx="40" cy="40" r="31.8" fill="none" stroke="${theme.stroke}" stroke-width="1.1" stroke-dasharray="6 3" opacity="0.72"/>
        <circle cx="40" cy="3.5" r="2.2" fill="${theme.stroke}"/>`;
    } else if (rarIdx === 3) {
      tierLayer = `<circle cx="40" cy="40" r="31.5" fill="none" stroke="${theme.hi}" stroke-width="1.2" stroke-dasharray="8 3 2 3" opacity="0.82"/>
        <circle cx="40" cy="40" r="38.2" fill="none" stroke="${theme.c3}" stroke-width="0.95" stroke-dasharray="5 5" opacity="0.62"/>`;
    } else if (rarIdx >= 4) {
      tierLayer = `<circle cx="40" cy="40" r="31.4" fill="none" stroke="#fef08a" stroke-width="1.25" opacity="0.78"/>
        <circle cx="40" cy="40" r="38.4" fill="none" stroke="${theme.stroke}" stroke-width="1.1" stroke-dasharray="7 3" opacity="0.85"/>
        <polygon points="40,0.5 42.4,5.4 47.6,6.1 43.8,9.6 44.7,14.8 40,12.2 35.3,14.8 36.2,9.6 32.4,6.1 37.6,5.4" fill="#fef08a" stroke="${theme.c2}" stroke-width="0.6" transform="scale(0.56) translate(31.4 -0.5)"/>`;
    }

    return `<svg class="av-frame-svg${animCls}" viewBox="0 0 80 80" aria-hidden="true">
      <defs>
        <linearGradient id="${g1}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${theme.stroke}"/><stop offset="50%" stop-color="${theme.c3}"/><stop offset="100%" stop-color="${theme.c2}"/>
        </linearGradient>
        <linearGradient id="${g2}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${theme.stroke}"/><stop offset="100%" stop-color="${theme.hi}"/>
        </linearGradient>
      </defs>
      ${tierLayer}
      ${silhouette}
      ${subEmblem}
    </svg>`;
  }

  // ===== 3A. ПЛАШКИ ПРОФІЛЮ (47 шт: 1 базова + 1 бос Глави 1 + 45 Ринку = по 9 на кожну рідкість) =====
  const PROFILE_BANNERS = [
    {
      id: "default",
      name: "Обсидіан Агори",
      rarity: "common",
      free: true,
      desc: "Класична обсидіанова плашка дуелянта",
      bg: "linear-gradient(135deg, #1b2334 0%, #0e1320 100%)",
      border: "rgba(250, 204, 21, 0.45)",
      fxClass: "pb-default"
    },
    {
      id: "pb_polis_laurel",
      name: "Лавр Поліса",
      rarity: "epic",
      campaignLvl: 10,
      desc: "Ексклюзивна плашка переможця Центуріона в Главі I «Шляху Арен»",
      bg: "linear-gradient(135deg, #7c2d12 0%, #92400e 42%, #1e1b4b 100%)",
      border: "#fde047",
      fxClass: "pb-olympus"
    },
    {
      id: "pb_marble_hall",
      name: "Мармур Парфенону",
      rarity: "common",
      desc: "Світлі античні прожилки мармуру та оливкова позолота",
      bg: "linear-gradient(135deg, #334155 0%, #1e293b 52%, #0f172a 100%)",
      border: "#6ee7b7",
      fxClass: "pb-marble"
    },
    {
      id: "pb_aegean_bronze",
      name: "Бронза Егейського Моря",
      rarity: "rare",
      desc: "Кована бронза з бірюзовими відблисками хвиль Посейдона",
      bg: "linear-gradient(135deg, #0c4a6e 0%, #1e3a5f 48%, #451a03 100%)",
      border: "#38bdf8",
      fxClass: "pb-aegean"
    },
    {
      id: "pb_zeus_storm",
      name: "Блискавки Зевса",
      rarity: "epic",
      desc: "Грозове небо Олімпу з живими електричними дугами",
      bg: "linear-gradient(135deg, #3b0764 0%, #1e1b4b 52%, #090d24 100%)",
      border: "#c084fc",
      fxClass: "pb-zeus"
    },
    {
      id: "pb_tartarus_fire",
      name: "Вогонь Тартару",
      rarity: "mythic",
      desc: "Анімоване полум'я підземної кузні та розпечені вуглини",
      bg: "linear-gradient(135deg, #7f1d1d 0%, #450a0a 52%, #180404 100%)",
      border: "#f87171",
      fxClass: "pb-tartarus"
    },
    {
      id: "pb_olympus_radiance",
      name: "Золоте Сяйво Олімпу",
      rarity: "legendary",
      desc: "Анімоване сонячне сяйво верховного пантеону богів",
      bg: "linear-gradient(135deg, #a16207 0%, #5c2d06 46%, #1f0e02 100%)",
      border: "#fde047",
      fxClass: "pb-olympus"
    }
  ];

  // Генеруємо ще по 8 унікальних тематичних плашок на кожну з 5 рідкостей (40 нових -> разом 9 на рідкість у Ринку)
  const BANNER_FX_MAP = {
    cyber: "pb-fx-cyber",
    crimson: "pb-fx-crimson",
    astral: "pb-fx-astral",
    frost: "pb-fx-frost",
    emerald: "pb-fx-emerald",
    imperial: "pb-fx-imperial",
    magma: "pb-fx-magma",
    carbon: "pb-fx-carbon",
    aurora: "pb-fx-aurora"
  };

  RARITY_KEYS.forEach((rk, rIdx) => {
    for (let i = 0; i < 8; i++) {
      const thKey = THEME_KEYS[(i + rIdx) % THEME_KEYS.length];
      const th = THEMES[thKey];
      const suf = RARITY_SUFFIXES[rk][i];
      const angle = 115 + ((i * 19 + rIdx * 13) % 50);
      const midStop = 42 + ((i * 7) % 18);
      PROFILE_BANNERS.push({
        id: `pb_${rk}_${thKey}_${i}`,
        name: `${th.label}: ${suf}`,
        rarity: rk,
        theme: thKey,
        desc: `Стильна плашка у тематиці «${th.label}» з переливчастим візерунком`,
        bg: `radial-gradient(circle at ${22 + (i * 9) % 55}% 25%, ${th.c3}44 0%, transparent 56%), linear-gradient(${angle}deg, ${th.c2} 0%, ${th.c1} ${midStop}%, #060912 100%)`,
        border: rIdx >= 3 ? th.stroke : th.hi,
        fxClass: BANNER_FX_MAP[thKey] || "pb-default"
      });
    }
  });

  // ===== 3B. РАМКИ АВАТАРА (47 шт: 1 базова + 6 тематичних + 40 Ринку) =====
  const AVATAR_FRAMES = [
    {
      id: "none",
      name: "Класичне кільце",
      rarity: "common",
      theme: "default",
      free: true,
      desc: "Стандартна золота оправа дуелянта",
      renderSvg: () => ""
    },
    {
      id: "fr_bronze_wreath",
      name: "Оливковий Вінок",
      rarity: "common",
      theme: "emerald",
      desc: "Смарагдові оливкові листки переможця Агори",
      renderSvg: (ctxUid = "fr") => {
        const g = uid(`frOli_${sanitizeCtx(ctxUid)}`);
        return `<svg class="av-frame-svg" viewBox="0 0 80 80" aria-hidden="true">
          <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#86efac"/><stop offset="100%" stop-color="#15803d"/></linearGradient></defs>
          <circle cx="40" cy="40" r="35" fill="none" stroke="url(#${g})" stroke-width="2.6"/>
          <g fill="url(#${g})">
            <ellipse cx="11" cy="52" rx="5" ry="2.6" transform="rotate(-48 11 52)"/>
            <ellipse cx="8" cy="40" rx="5.2" ry="2.6" transform="rotate(-85 8 40)"/>
            <ellipse cx="12" cy="27" rx="5" ry="2.6" transform="rotate(-122 12 27)"/>
            <ellipse cx="69" cy="52" rx="5" ry="2.6" transform="rotate(48 69 52)"/>
            <ellipse cx="72" cy="40" rx="5.2" ry="2.6" transform="rotate(85 72 40)"/>
            <ellipse cx="68" cy="27" rx="5" ry="2.6" transform="rotate(122 68 27)"/>
          </g>
          <polygon points="40,2 44,9 36,9" fill="#bbf7d0"/>
        </svg>`;
      }
    },
    {
      id: "fr_azure_meander",
      name: "Сапфіровий Меандр",
      rarity: "rare",
      theme: "frost",
      desc: "Античний орнамент у блакитному кришталі",
      renderSvg: (ctxUid = "fr") => {
        const g = uid(`frAzu_${sanitizeCtx(ctxUid)}`);
        return `<svg class="av-frame-svg" viewBox="0 0 80 80" aria-hidden="true">
          <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="50%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#1d4ed8"/></linearGradient></defs>
          <circle cx="40" cy="40" r="36" fill="none" stroke="url(#${g})" stroke-width="3"/>
          <circle cx="40" cy="40" r="32" fill="none" stroke="#bae6fd" stroke-width="1.2" stroke-dasharray="5 3"/>
          <polygon points="40,1 45,8 40,12 35,8" fill="#e0f2fe" stroke="#0284c7" stroke-width="0.8"/>
          <polygon points="40,79 45,72 40,68 35,72" fill="#e0f2fe" stroke="#0284c7" stroke-width="0.8"/>
          <polygon points="1,40 8,35 12,40 8,45" fill="#7dd3fc"/>
          <polygon points="79,40 72,35 68,40 72,45" fill="#7dd3fc"/>
        </svg>`;
      }
    },
    {
      id: "fr_moirai_halo",
      name: "Ореол Мойр",
      rarity: "epic",
      theme: "astral",
      desc: "Аметистові сузір'я та золоті нитки долі",
      renderSvg: (ctxUid = "fr") => {
        const g = uid(`frMoi_${sanitizeCtx(ctxUid)}`);
        return `<svg class="av-frame-svg fr-anim-cosmic" viewBox="0 0 80 80" aria-hidden="true">
          <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f5d0fe"/><stop offset="50%" stop-color="#a855f7"/><stop offset="100%" stop-color="#4c1d95"/></linearGradient></defs>
          <circle cx="40" cy="40" r="35.5" fill="none" stroke="url(#${g})" stroke-width="3.2"/>
          <circle cx="40" cy="40" r="38.2" fill="none" stroke="#e879f9" stroke-opacity="0.55" stroke-width="1" stroke-dasharray="7 4"/>
          <path d="M40 1l3.2 7.5L51 11l-7.8 2.5L40 20l-3.2-6.5L29 11l7.8-2.5z" fill="#fae8ff" transform="scale(0.55) translate(33 -2)"/>
          <circle cx="14" cy="14" r="2.6" fill="#f0abfc"/><circle cx="66" cy="14" r="2.6" fill="#f0abfc"/>
          <circle cx="14" cy="66" r="2.6" fill="#fde047"/><circle cx="66" cy="66" r="2.6" fill="#fde047"/>
        </svg>`;
      }
    },
    {
      id: "fr_tartarus_fang",
      name: "Щит Полум'я Тартару",
      rarity: "mythic",
      theme: "magma",
      desc: "Гострі багряні шипи та вогняний контур безодні",
      renderSvg: (ctxUid = "fr") => {
        const g = uid(`frTar_${sanitizeCtx(ctxUid)}`);
        return `<svg class="av-frame-svg fr-anim-flame" viewBox="0 0 80 80" aria-hidden="true">
          <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="45%" stop-color="#ef4444"/><stop offset="100%" stop-color="#7f1d1d"/></linearGradient></defs>
          <circle cx="40" cy="40" r="35" fill="none" stroke="url(#${g})" stroke-width="3.4"/>
          <path d="M40 1l5 9-5 3-5-3 5-9zM40 79l5-9-5-3-5 3 5 9zM1 40l9-5 3 5-3 5-9-5zM79 40l-9-5-3 5 3 5 9-5z" fill="url(#${g})" stroke="#fef2f2" stroke-width="0.7"/>
          <path d="M13 13l9 4-5 5-4-9zM67 13l-9 4 5 5 4-9zM13 67l9-4-5-5-4 9zM67 67l-9-4 5-5 4 9z" fill="#fb923c"/>
        </svg>`;
      }
    },
    {
      id: "fr_hyperborea_frost",
      name: "Іній Гіпербореї",
      rarity: "epic",
      theme: "frost",
      campaignChapter: 2,
      campaignChestId: "ch2_9",
      desc: "Кришталева рамка вічного морозу за 9 зірок у Главі II «Піки Гіпербореї»",
      renderSvg: (ctxUid = "fr") => {
        const sc = sanitizeCtx(ctxUid);
        const g1 = uid(`frHypA_${sc}`), g2 = uid(`frHypB_${sc}`);
        return `<svg class="av-frame-svg fr-anim-frost" viewBox="0 0 80 80" aria-hidden="true">
          <defs>
            <linearGradient id="${g1}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#ffffff"/>
              <stop offset="42%" stop-color="#bae6fd"/>
              <stop offset="78%" stop-color="#38bdf8"/>
              <stop offset="100%" stop-color="#0369a1"/>
            </linearGradient>
            <linearGradient id="${g2}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#e0f2fe"/>
              <stop offset="100%" stop-color="#0284c7"/>
            </linearGradient>
          </defs>
          <circle cx="40" cy="40" r="35.5" fill="none" stroke="url(#${g1})" stroke-width="3.2"/>
          <circle cx="40" cy="40" r="31.8" fill="none" stroke="#bae6fd" stroke-opacity="0.58" stroke-width="1.1" stroke-dasharray="6 3"/>
          <polygon points="40,1 45,9.5 40,14 35,9.5" fill="url(#${g2})" stroke="#ffffff" stroke-width="0.9"/>
          <polygon points="31,4 35,10 31.5,12 28.5,8.5" fill="#bae6fd" stroke="#ffffff" stroke-width="0.6"/>
          <polygon points="49,4 45,10 48.5,12 51.5,8.5" fill="#bae6fd" stroke="#ffffff" stroke-width="0.6"/>
          <polygon points="40,79 44.5,71 40,67 35.5,71" fill="url(#${g2})" stroke="#e0f2fe" stroke-width="0.8"/>
          <polygon points="1,40 9,35.5 13,40 9,44.5" fill="#7dd3fc" stroke="#ffffff" stroke-width="0.7"/>
          <polygon points="79,40 71,35.5 67,40 71,44.5" fill="#7dd3fc" stroke="#ffffff" stroke-width="0.7"/>
          <path d="M13 13l7 3-4 4-3-7zM67 13l-7 3 4 4 3-7zM13 67l7-3-4-4-3 7zM67 67l-7-3 4-4 3 7z" fill="#e0f2fe" opacity="0.9"/>
        </svg>`;
      }
    },
    {
      id: "fr_olympus_crown",
      name: "Корона Сонця Олімпу",
      rarity: "legendary",
      theme: "imperial",
      desc: "Анімована царська золота корона з лаврами та променями",
      renderSvg: (ctxUid = "fr") => {
        const g = uid(`frOly_${sanitizeCtx(ctxUid)}`);
        return `<svg class="av-frame-svg fr-anim-gold" viewBox="0 0 80 80" aria-hidden="true">
          <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="45%" stop-color="#facc15"/><stop offset="100%" stop-color="#b45309"/></linearGradient></defs>
          <circle cx="40" cy="40" r="35.5" fill="none" stroke="url(#${g})" stroke-width="3.6"/>
          <circle cx="40" cy="40" r="31.5" fill="none" stroke="#fffbeb" stroke-opacity="0.65" stroke-width="1"/>
          <path d="M24 13l5-9 6 6 5-9 5 9 6-6 5 9-16 3-16-3z" fill="url(#${g})" stroke="#fffbeb" stroke-width="1" stroke-linejoin="round"/>
          <polygon points="40,79 45,70 40,66 35,70" fill="#fde047" stroke="#fffbeb" stroke-width="0.9"/>
          <circle cx="6" cy="40" r="3.4" fill="#fde047" stroke="#fffbeb" stroke-width="1"/>
          <circle cx="74" cy="40" r="3.4" fill="#fde047" stroke="#fffbeb" stroke-width="1"/>
        </svg>`;
      }
    }
  ];

  // Генеруємо ще по 8 рамок на кожну з 5 рідкостей (40 нових -> 9 на рідкість у Ринку)
  RARITY_KEYS.forEach((rk, rIdx) => {
    for (let i = 0; i < 8; i++) {
      const thKey = THEME_KEYS[(i + rIdx * 2) % THEME_KEYS.length];
      const th = THEMES[thKey];
      const suffixIdx = (i + 1) % 9;
      const suf = RARITY_SUFFIXES[rk][suffixIdx];
      const motifIdx = (i + rIdx) % 9;
      AVATAR_FRAMES.push({
        id: `fr_${rk}_${thKey}_${i}`,
        name: `Оправа · ${th.label} (${suf})`,
        rarity: rk,
        theme: thKey,
        rarIdx: rIdx,
        suffixIdx,
        variantIdx: i,
        desc: `Векторна оправа аватара у стилі «${th.label}»`,
        renderSvg: (ctxUid = "fr") => buildThemedFrameSvg(th, motifIdx, rIdx, suffixIdx, ctxUid)
      });
    }
  });

  // ===== 3C. АВАТАРИ РИНКУ (45 шт = по 9 на рідкість) =====
  const MARKET_AVATARS = [
    {
      id: "av_mkt_laurel",
      name: "Щит Лавра",
      rarity: "common",
      marketOnly: true,
      desc: "Бронзовий щит з оливковим вінком переможця",
      svg: (() => {
        const bg = uid("avM0b"), sh = uid("avM0s");
        return `<svg class="av-svg" viewBox="0 0 64 64"><defs><radialGradient id="${bg}" cx="40%" cy="30%"><stop offset="0%" stop-color="#15803d"/><stop offset="68%" stop-color="#052e16"/><stop offset="100%" stop-color="#02140a"/></radialGradient><linearGradient id="${sh}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#bbf7d0"/><stop offset="50%" stop-color="#22c55e"/><stop offset="100%" stop-color="#14532d"/></linearGradient></defs><rect width="64" height="64" fill="url(#${bg})"/><circle cx="32" cy="32" r="21" fill="none" stroke="#86efac" stroke-width="2" stroke-dasharray="4 3" opacity="0.7"/><path d="M32 12L49 18v13c0 11-7 18-17 22-10-4-17-11-17-22V18l17-6z" fill="url(#${sh})" stroke="#ecfdf5" stroke-width="1.6" stroke-linejoin="round"/><path d="M32 21v22M24 34c2-4 5-6 8-7 3 1 6 3 8 7" fill="none" stroke="#052e16" stroke-width="2.2" stroke-linecap="round"/><circle cx="32" cy="27" r="3" fill="#fef08a"/></svg>`;
      })()
    },
    {
      id: "av_mkt_poseidon",
      name: "Тризуб Посейдона",
      rarity: "rare",
      marketOnly: true,
      desc: "Емблема володаря глибин Егейського моря",
      svg: (() => {
        const bg = uid("avM1b"), tr = uid("avM1t");
        return `<svg class="av-svg" viewBox="0 0 64 64"><defs><radialGradient id="${bg}" cx="50%" cy="35%"><stop offset="0%" stop-color="#0284c7"/><stop offset="68%" stop-color="#0c4a6e"/><stop offset="100%" stop-color="#041526"/></radialGradient><linearGradient id="${tr}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f0f9ff"/><stop offset="50%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0369a1"/></linearGradient></defs><rect width="64" height="64" fill="url(#${bg})"/><path d="M8 46c8-5 16 5 24 0s16 5 24 0" fill="none" stroke="#7dd3fc" stroke-width="2" opacity="0.55"/><path d="M32 10v44M18 16v11c0 6.5 6 10.5 14 10.5s14-4 14-10.5V16" fill="none" stroke="url(#${tr})" stroke-width="3.6" stroke-linecap="round"/><polygon points="32,7 27,16 37,16" fill="#e0f2fe"/><polygon points="18,12 14,19 22,19" fill="#bae6fd"/><polygon points="46,12 42,19 50,19" fill="#bae6fd"/><circle cx="32" cy="37.5" r="3.4" fill="#fde047"/></svg>`;
      })()
    },
    {
      id: "av_mkt_athena_owl",
      name: "Сова Афіни",
      rarity: "epic",
      marketOnly: true,
      desc: "Священна мудрість та погляд крізь темряву",
      svg: (() => {
        const bg = uid("avM2b"), ow = uid("avM2o");
        return `<svg class="av-svg" viewBox="0 0 64 64"><defs><radialGradient id="${bg}" cx="50%" cy="32%"><stop offset="0%" stop-color="#7e22ce"/><stop offset="65%" stop-color="#2e1065"/><stop offset="100%" stop-color="#0a0318"/></radialGradient><linearGradient id="${ow}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f5d0fe"/><stop offset="55%" stop-color="#a855f7"/><stop offset="100%" stop-color="#4c1d95"/></linearGradient></defs><rect width="64" height="64" fill="url(#${bg})"/><circle cx="32" cy="32" r="24" fill="none" stroke="#e879f9" stroke-opacity="0.45" stroke-width="1.4" stroke-dasharray="3 3"/><path d="M16 14l10 8h12l10-8-2 16c0 12-6 21-14 24-8-3-14-12-14-24l-2-16z" fill="url(#${ow})" stroke="#fae8ff" stroke-width="1.5" stroke-linejoin="round"/><circle cx="24.5" cy="29" r="5.5" fill="#0f0720" stroke="#fde047" stroke-width="1.5"/><circle cx="39.5" cy="29" r="5.5" fill="#0f0720" stroke="#fde047" stroke-width="1.5"/><circle cx="24.5" cy="29" r="2.3" fill="#fde047"/><circle cx="39.5" cy="29" r="2.3" fill="#fde047"/><polygon points="32,33 36,40 32,44 28,40" fill="#f59e0b"/></svg>`;
      })()
    },
    {
      id: "av_mkt_cerberus",
      name: "Маска Цербера",
      rarity: "mythic",
      marketOnly: true,
      desc: "Гнівний вартовий воріт Тартару",
      svg: (() => {
        const bg = uid("avM3b"), cb = uid("avM3c");
        return `<svg class="av-svg" viewBox="0 0 64 64"><defs><radialGradient id="${bg}" cx="50%" cy="40%"><stop offset="0%" stop-color="#b91c1c"/><stop offset="62%" stop-color="#450a0a"/><stop offset="100%" stop-color="#0d0203"/></radialGradient><linearGradient id="${cb}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fca5a5"/><stop offset="50%" stop-color="#dc2626"/><stop offset="100%" stop-color="#3f0808"/></linearGradient></defs><rect width="64" height="64" fill="url(#${bg})"/><path d="M12 10l9 14h22l9-14 3 22-10 17-13 6-13-6L9 32l3-22z" fill="url(#${cb})" stroke="#fecaca" stroke-width="1.5" stroke-linejoin="round"/><path d="M19 30l9 3.5-8 3.5zM45 30l-9 3.5 8 3.5z" fill="#fef08a"/><path d="M23 43l3 5 3-4 3 4 3-4 3 4 3-5" fill="none" stroke="#fffbeb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      })()
    },
    {
      id: "av_mkt_aegis_gold",
      name: "Егіда Олімпу",
      rarity: "legendary",
      marketOnly: true,
      desc: "Нездоланна золота печатка верховного пантеону",
      svg: (() => {
        const bg = uid("avM4b"), gd = uid("avM4g");
        return `<svg class="av-svg" viewBox="0 0 64 64"><defs><radialGradient id="${bg}" cx="50%" cy="40%"><stop offset="0%" stop-color="#b45309"/><stop offset="60%" stop-color="#451a03"/><stop offset="100%" stop-color="#120701"/></radialGradient><linearGradient id="${gd}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="45%" stop-color="#facc15"/><stop offset="100%" stop-color="#92400e"/></linearGradient></defs><rect width="64" height="64" fill="url(#${bg})"/><g stroke="#fde047" stroke-width="1.6" opacity="0.6"><line x1="32" y1="4" x2="32" y2="14"/><line x1="32" y1="50" x2="32" y2="60"/><line x1="4" y1="32" x2="14" y2="32"/><line x1="50" y1="32" x2="60" y2="32"/></g><polygon points="32,8 52,18 48,44 32,56 16,44 12,18" fill="url(#${gd})" stroke="#fffbeb" stroke-width="1.7" stroke-linejoin="round"/><polygon points="32,16 44,24 41,40 32,48 23,40 20,24" fill="#451a03" stroke="#fef08a" stroke-width="1.2"/><polygon points="34,20 26,33 32,33 29,44 39,30 33,30" fill="#fffbeb"/></svg>`;
      })()
    }
  ];

  const AV_PREFIXES = ["Емблема", "Печатка", "Око", "Призма", "Вартовий", "Знак", "Маска", "Ядро", "Аватар"];
  RARITY_KEYS.forEach((rk, rIdx) => {
    for (let i = 0; i < 8; i++) {
      const thKey = THEME_KEYS[(i + rIdx * 3) % THEME_KEYS.length];
      const th = THEMES[thKey];
      const suf = RARITY_SUFFIXES[rk][(i + 2) % 9];
      const pref = AV_PREFIXES[(i + rIdx) % AV_PREFIXES.length];
      MARKET_AVATARS.push({
        id: `av_${rk}_${thKey}_${i}`,
        name: `${pref}: ${th.label.split(" ")[0]} ${suf}`,
        rarity: rk,
        theme: thKey,
        marketOnly: true,
        desc: `Векторний аватар із серії «${th.label}»`,
        svg: buildThemedAvatarSvg(th, (i + rIdx) % 9, rIdx)
      });
    }
  });

  // ===== 3D. ЩИТИ БОЮ РИНКУ (45 шт = по 9 на рідкість, реєструються в PL_BANNERS) =====
  const SHIELD_SHAPES_BY_THEME = {
    cyber:    ["chamfer", "chamfer", "faceted"],
    crimson:  ["kite", "baroque", "chamfer"],
    astral:   ["baroque", "faceted", "imperial"],
    frost:    ["faceted", "kite", "imperial"],
    emerald:  ["kite", "heater", "baroque"],
    imperial: ["imperial", "heater", "baroque"],
    magma:    ["baroque", "kite", "chamfer"],
    carbon:   ["chamfer", "heater", "kite"],
    aurora:   ["faceted", "baroque", "heater"]
  };

  const SHIELD_FX_BY_THEME = {
    cyber:    "sh-fx-cyber",
    crimson:  "sh-fx-crimson",
    astral:   "sh-fx-cosmic",
    frost:    "sh-fx-frost",
    emerald:  "sh-fx-emerald",
    imperial: "sh-fx-imperial",
    magma:    "sh-fx-flame",
    carbon:   "sh-fx-carbon",
    aurora:   "sh-fx-aurora"
  };

  const MARKET_BATTLE_SHIELDS = [];
  RARITY_KEYS.forEach((rk, rIdx) => {
    for (let i = 0; i < 9; i++) {
      const thKey = THEME_KEYS[(i + rIdx) % THEME_KEYS.length];
      const th = THEMES[thKey];
      const sufIdx = (i + 3) % 9;
      const suf = RARITY_SUFFIXES[rk][sufIdx];
      const id = `sh_${rk}_${thKey}_${i}`;
      const shapePool = SHIELD_SHAPES_BY_THEME[thKey] || ["heater"];
      const shape = shapePool[(rIdx + i) % shapePool.length];
      const fxClass = rIdx >= 1 ? (SHIELD_FX_BY_THEME[thKey] || "") : (i % 2 === 0 ? (SHIELD_FX_BY_THEME[thKey] || "") : "");
      MARKET_BATTLE_SHIELDS.push({
        id,
        name: `Щит · ${th.label} (${suf})`,
        rarity: rk,
        rarIdx: rIdx,
        theme: thKey,
        shape,
        fxClass,
        variantIdx: i,
        suffixIdx: sufIdx,
        marketOnly: true,
        desc: `Геральдичний щит бою у стилі «${th.label}» із сяючим контуром`,
        preview: `linear-gradient(155deg, ${th.c3} 0%, ${th.c2} 52%, ${th.c1} 100%)`,
        shieldColors: {
          fill: th.c2,
          stroke: rIdx >= 3 ? th.stroke : th.hi,
          inner: `${th.hi}99`,
          glow: th.glow,
          disc1: th.c3,
          disc2: th.c1
        }
      });
    }
  });

  // ===== 3E. СОРОЧКИ КАРТ РИНКУ (45 шт = по 9 на рідкість) =====
  const MARKET_CARD_BACKS = [
    {
      id: "mkt_olive_mosaic",
      name: "Оливкова Мозаїка",
      rarity: "common",
      rarIdx: 0,
      theme: "emerald",
      motif: "emerald",
      variantIdx: 0,
      animClass: "",
      marketOnly: true,
      desc: "Смарагдовий візерунок античних садів",
      preview: "linear-gradient(150deg, #15803d 0%, #064e3b 58%, #021810 100%)",
      accent: "#86efac"
    },
    {
      id: "mkt_poseidon_wave",
      name: "Хвиля Посейдона",
      rarity: "rare",
      rarIdx: 1,
      theme: "frost",
      motif: "frost",
      variantIdx: 1,
      animClass: "",
      marketOnly: true,
      desc: "Морські спіралі та сапфіровий полиск",
      preview: "linear-gradient(150deg, #0284c7 0%, #1e3a8a 58%, #041029 100%)",
      accent: "#7dd3fc"
    },
    {
      id: "mkt_moirai_loom",
      name: "Верстат Мойр",
      rarity: "epic",
      rarIdx: 2,
      theme: "astral",
      motif: "astral",
      variantIdx: 2,
      animClass: "cb-anim-singularity",
      marketOnly: true,
      desc: "Переплетені аметистові нитки долі",
      preview: "linear-gradient(150deg, #9333ea 0%, #3b0764 58%, #10021f 100%)",
      accent: "#f0abfc"
    },
    {
      id: "mkt_tartarus_rune",
      name: "Печатка Тартару",
      rarity: "mythic",
      rarIdx: 3,
      theme: "magma",
      motif: "magma",
      variantIdx: 3,
      animClass: "cb-anim-inferno",
      marketOnly: true,
      desc: "Розпечені багряні руни підземного світу",
      preview: "linear-gradient(150deg, #dc2626 0%, #7f1d1d 55%, #1a0305 100%)",
      accent: "#fca5a5"
    },
    {
      id: "mkt_olympus_sun",
      name: "Сонце Пантеону",
      rarity: "legendary",
      rarIdx: 4,
      theme: "imperial",
      motif: "imperial",
      variantIdx: 4,
      animClass: "cb-anim-pantheon",
      marketOnly: true,
      desc: "Царське золото та промені божественної слави",
      preview: "linear-gradient(150deg, #f59e0b 0%, #78350f 55%, #1c0b01 100%)",
      accent: "#fef08a"
    }
  ];

  function resolveCardBackAnimClass(thKey, rIdx, suf) {
    if (suf === "Інферно" || suf === "Катаклізм") return "cb-anim-inferno";
    if (suf === "Сингулярність" || suf === "Наднова") return "cb-anim-singularity";
    if (suf === "Абсолют" || suf === "Затемнення") return "cb-anim-absolute";
    if (suf === "Безкінечність" || suf === "Етерніум") return "cb-anim-infinity";
    if (suf === "Суверен" || suf === "Імператор" || suf === "Тріумфатор") return "cb-anim-sovereign";
    if (suf === "Пантеон" || suf === "Небесний Трон" || suf === "Сотворіння" || suf === "Першоджерело" || suf === "Зеніт") return "cb-anim-pantheon";
    if (rIdx >= 3) {
      if (thKey === "magma" || thKey === "crimson") return "cb-anim-inferno";
      if (thKey === "astral") return "cb-anim-singularity";
      if (thKey === "frost") return "cb-anim-frost";
      if (thKey === "aurora" || thKey === "emerald") return "cb-anim-aurora";
      if (thKey === "cyber") return "cb-anim-cyber";
      if (thKey === "imperial") return "cb-anim-pantheon";
      return "cb-anim-absolute";
    }
    if (rIdx === 2) {
      if (thKey === "frost") return "cb-anim-frost";
      if (thKey === "aurora") return "cb-anim-aurora";
      if (thKey === "cyber") return "cb-anim-cyber";
      if (thKey === "astral") return "cb-anim-singularity";
    }
    return "";
  }

  RARITY_KEYS.forEach((rk, rIdx) => {
    for (let i = 0; i < 8; i++) {
      const thKey = THEME_KEYS[(i + rIdx * 2) % THEME_KEYS.length];
      const th = THEMES[thKey];
      const sufIdx = (i + 4) % 9;
      const suf = RARITY_SUFFIXES[rk][sufIdx];
      MARKET_CARD_BACKS.push({
        id: `cb_${rk}_${thKey}_${i}`,
        name: `${th.label}: ${suf}`,
        rarity: rk,
        rarIdx: rIdx,
        theme: thKey,
        variantIdx: i,
        suffixIdx: sufIdx,
        animClass: resolveCardBackAnimClass(thKey, rIdx, suf),
        marketOnly: true,
        desc: `Унікальна сорочка карт із серії «${th.label}»`,
        preview: `linear-gradient(150deg, ${th.c3} 0%, ${th.c2} 54%, ${th.c1} 100%)`,
        accent: th.hi,
        pal: [rIdx >= 3 ? th.stroke : th.hi, th.c2, th.c1, th.c3],
        motif: thKey
      });
    }
  });

  // ===== 3F. ТИТУЛИ ГРАВЦЯ РИНКУ (45 шт = по 9 на рідкість) =====
  const MARKET_TITLES = [
    { id: "ttl_mkt_disciple", name: "Учень Арени",     rarity: "common",    marketOnly: true, color: "#4ade80", desc: "Перші кроки на мармуровій арені" },
    { id: "ttl_mkt_warden",   name: "Вартовий Поліса", rarity: "rare",      marketOnly: true, color: "#38bdf8", desc: "Захисник античної цитаделі" },
    { id: "ttl_mkt_moirai",   name: "Обранець Мойр",   rarity: "epic",      marketOnly: true, color: "#c084fc", desc: "Той, чию нитку не розірвати" },
    { id: "ttl_mkt_hades",    name: "Тінь Аїда",       rarity: "mythic",    marketOnly: true, color: "#f87171", desc: "Незримий вісник підземного вогню" },
    { id: "ttl_mkt_archon",   name: "Архонт Олімпу",   rarity: "legendary", marketOnly: true, color: "#fde047", desc: "Легендарний володар золотої скарбниці" }
  ];

  const EXTRA_TITLES_BY_RARITY = {
    common: [
      ["Іскра Карбону", "Тихий дуелянт у тіньовій броні"],
      ["Слідопит Льоду", "Холоднокровний тактик перших дуелей"],
      ["Вартовий Нефриту", "Спокійний захисник смарагдових глибин"],
      ["Кібер-Новобранець", "Перший імпульс цифрової арени"],
      ["Неоновий Малиновий", "Яскравий слід на нічному полі бою"],
      ["Зоряний Мандрівник", "Подорожній між сузір'ями карт"],
      ["Попіл Базальту", "Загартований першим жаром кузні"],
      ["Полярний Вісник", "Той, хто бачив північні вогні"]
    ],
    rare: [
      ["Кібер-Тактик", "Розраховує кожен хід із точністю алгоритму"],
      ["Неоновий Клинок", "Стрімкі та нещадні багряні комбінації"],
      ["Астральний Навігатор", "Читає карти суперника за зорями"],
      ["Крижаний Страж", "Заморожує натиск будь-якого ворога"],
      ["Мисливець Безодні", "Постає зі смарагдового туману"],
      ["Золотий Легіонер", "Честь і міць імперського строю"],
      ["Коваль Магми", "Вогонь і метал у кожному ударі"],
      ["Син Полярного Сяйва", "Його колода переливається північним світлом"]
    ],
    epic: [
      ["Фантом Обсидіану", "Невловима тінь у кібернетичному панцирі"],
      ["Багряний Суддя", "Неоновий вирок для недбалих ворогів"],
      ["Ткач Сузір'їв", "Керує космічним резонансом арени"],
      ["Володар Вічної Криги", "Сковує поле бою кришталевою бурею"],
      ["Хранитель Смарагду", "Невичерпне відновлення з глибин"],
      ["Тіньовий Стратег", "Бездоганна точність карбонової школи"],
      ["Провісник Аврори", "Втілення магії північного небосхилу"],
      ["Серце Вулкану", "Вибухова міць розпеченої лави"]
    ],
    mythic: [
      ["Кібер-Сингулярність", "Абсолютний контроль над ритмом бою"],
      ["Неоновий Жнець", "Кожен удар залишає багряний спалах"],
      ["Пожирач Галактик", "Космічна міць, якій неможливо опиратися"],
      ["Абсолютний Нуль", "Крижаний вирок без шансу на порятунок"],
      ["Левіафан Безодні", "Прадавній володар смарагдових темряв"],
      ["Володар Магми", "Спалює щити ворогів одним поглядом"],
      ["Імператор Карбону", "Непробивний темний титан арени"],
      ["Король Північних Вогнів", "Небо схиляється перед його колодою"]
    ],
    legendary: [
      ["Суверен Кібер-Трону", "Легенда цифрового Олімпу"],
      ["Апогей Багрянцю", "Верховна сила неонової бурі"],
      ["Творець Астралу", "Той, хто запалює нові сузір'я"],
      ["Імператор Вічного Золота", "Жива легенда золотої доби DCARD"],
      ["Безсмертна Аврора", "Сяйво, що не згасає в віках"],
      ["Титан Кристалу", "Незламна крижана корона пантеону"],
      ["Першоджерело Полум'я", "Вогонь, із якого викувано арени"],
      ["Абсолютний Дуелянт", "Найвищий титул серед усіх майстрів DCARD"]
    ]
  };

  RARITY_KEYS.forEach(rk => {
    const rCol = RARITY_BY_KEY[rk].bright;
    (EXTRA_TITLES_BY_RARITY[rk] || []).forEach(([name, desc], i) => {
      MARKET_TITLES.push({
        id: `ttl_${rk}_${i}`,
        name,
        rarity: rk,
        marketOnly: true,
        color: rCol,
        desc
      });
    });
  });

  // Реєструємо предмети Ринку в глобальних масивах data.js
  if (typeof AVATARS !== "undefined" && Array.isArray(AVATARS)) {
    MARKET_AVATARS.forEach(av => {
      if (!AVATARS.some(x => x.id === av.id)) {
        AVATARS.push(av);
        if (typeof AV_SVG !== "undefined" && Array.isArray(AV_SVG)) AV_SVG.push(av.svg);
      }
    });
  }
  if (typeof PL_BANNERS !== "undefined" && Array.isArray(PL_BANNERS)) {
    MARKET_BATTLE_SHIELDS.forEach(sh => {
      if (!PL_BANNERS.some(x => x.id === sh.id)) PL_BANNERS.push(sh);
    });
  }
  if (typeof CARD_BACKS !== "undefined" && Array.isArray(CARD_BACKS)) {
    MARKET_CARD_BACKS.forEach(cb => {
      if (!CARD_BACKS.some(x => x.id === cb.id)) CARD_BACKS.push(cb);
    });
  }
  if (typeof PROFILE_TITLES !== "undefined" && Array.isArray(PROFILE_TITLES)) {
    MARKET_TITLES.forEach(t => {
      if (!PROFILE_TITLES.some(x => x.id === t.id)) PROFILE_TITLES.push(t);
    });
  }

  // Зведений каталог предметів Ринку (по 9 предметів × 6 категорій = 54 на кожну рідкість, 270 усього!)
  const MARKET_ITEMS = [
    ...PROFILE_BANNERS.filter(b => !b.free && !b.campaignLvl && !b.gloryReq).map(b => ({
      id: b.id, type: "profileBanner", itemId: b.id, name: b.name, rarity: b.rarity, desc: b.desc, meta: b
    })),
    ...MARKET_AVATARS.map(a => ({
      id: a.id, type: "avatar", itemId: a.id, name: a.name, rarity: a.rarity, desc: a.desc, meta: a
    })),
    ...AVATAR_FRAMES.filter(f => !f.free && !f.campaignLvl && !f.campaignChestId && !f.campaignChapter && !f.gloryReq).map(f => ({
      id: f.id, type: "avatarFrame", itemId: f.id, name: f.name, rarity: f.rarity, desc: f.desc, meta: f
    })),
    ...MARKET_BATTLE_SHIELDS.map(s => ({
      id: s.id, type: "banner", itemId: s.id, name: s.name, rarity: s.rarity, desc: s.desc, meta: s
    })),
    ...MARKET_CARD_BACKS.map(c => ({
      id: c.id, type: "cardBack", itemId: c.id, name: c.name, rarity: c.rarity, desc: c.desc, meta: c
    })),
    ...MARKET_TITLES.map(t => ({
      id: t.id, type: "title", itemId: t.id, name: t.name, rarity: t.rarity, desc: t.desc, meta: t
    }))
  ];

  const ITEM_BY_ID = Object.fromEntries(MARKET_ITEMS.map(it => [it.id, it]));
  const CARD_BACK_STYLE_BY_ID = Object.fromEntries(MARKET_CARD_BACKS.filter(c => c.pal).map(c => [c.id, c]));

  // ===== 4. БАЛАНС ЖЕТОНІВ, ІНВЕНТАР КЕЙСІВ ТА ВЛАСНІСТЬ У PROFILE =====

  function ensureProfileEconomy(prof) {
    const p = prof || (typeof PROFILE !== "undefined" ? PROFILE : null);
    if (!p) return null;
    if (!p.tokens || typeof p.tokens !== "object") {
      p.tokens = { common: 0, rare: 0, epic: 0, mythic: 0, legendary: 0 };
    }
    if (!p.caseInventory || typeof p.caseInventory !== "object") {
      p.caseInventory = { common: 0, rare: 0, epic: 0, mythic: 0, legendary: 0 };
    }
    RARITIES.forEach(r => {
      p.tokens[r.key] = Math.max(0, Math.floor(Number(p.tokens[r.key]) || 0));
      p.caseInventory[r.key] = Math.max(0, Math.floor(Number(p.caseInventory[r.key]) || 0));
    });
    if (!Array.isArray(p.ownedCosmetics)) p.ownedCosmetics = [];
    if (typeof p.profileBanner !== "string" || !PROFILE_BANNERS.some(b => b.id === p.profileBanner)) {
      p.profileBanner = "default";
    }
    if (typeof p.avatarFrame !== "string" || !AVATAR_FRAMES.some(f => f.id === p.avatarFrame)) {
      p.avatarFrame = "none";
    }
    if (p.elo === undefined) p.elo = 1000;
    if (p.eloPeak === undefined) p.eloPeak = Math.max(1000, Number(p.elo) || 1000);
    if (p.rankedWins === undefined) p.rankedWins = 0;
    if (p.rankedGames === undefined) p.rankedGames = 0;
    if (p.rankedDeck === undefined) p.rankedDeck = null;
    if (p.rankedDeckUpdatedAt === undefined) p.rankedDeckUpdatedAt = 0;
    return p;
  }

  function getTokens() {
    const p = ensureProfileEconomy();
    return p ? p.tokens : { common: 0, rare: 0, epic: 0, mythic: 0, legendary: 0 };
  }

  function grantTokens(rarityKey, amount) {
    const p = ensureProfileEconomy();
    if (!p || !RARITY_BY_KEY[rarityKey]) return false;
    const amt = Math.max(0, Math.floor(Number(amount) || 0));
    if (!amt) return false;
    p.tokens[rarityKey] = (p.tokens[rarityKey] || 0) + amt;
    if (typeof saveProfile === "function") saveProfile();
    return true;
  }

  function getCaseInventory() {
    const p = ensureProfileEconomy();
    return p ? p.caseInventory : { common: 0, rare: 0, epic: 0, mythic: 0, legendary: 0 };
  }

  function getTotalInventoryCases() {
    const inv = getCaseInventory();
    return RARITIES.reduce((sum, r) => sum + (Number(inv[r.key]) || 0), 0);
  }

  function addCaseToInventory(rarityKey, count = 1) {
    const p = ensureProfileEconomy();
    if (!p || !RARITY_BY_KEY[rarityKey]) return false;
    const amt = Math.max(1, Math.floor(Number(count) || 1));
    p.caseInventory[rarityKey] = (p.caseInventory[rarityKey] || 0) + amt;
    if (typeof saveProfile === "function") saveProfile();
    return true;
  }

  function isOwned(itemId) {
    const p = ensureProfileEconomy();
    if (!p) return false;
    return p.ownedCosmetics.includes(itemId);
  }

  function isMarketLocked(type, itemId) {
    const it = MARKET_ITEMS.find(x => x.type === type && x.itemId === itemId);
    if (!it) return null;
    return {
      locked: !isOwned(it.id),
      source: "market",
      rarity: it.rarity,
      item: it,
      badge: "Ринок"
    };
  }

  function canAffordAnyCase() {
    const tk = getTokens();
    return getTotalInventoryCases() > 0 || RARITIES.some(r => (tk[r.key] || 0) >= r.caseCost);
  }

  function getProfileBannerById(id) {
    return PROFILE_BANNERS.find(b => b.id === id) || PROFILE_BANNERS[0];
  }

  function getAvatarFrameById(id) {
    return AVATAR_FRAMES.find(f => f.id === id) || AVATAR_FRAMES[0];
  }

  function getBattleShieldById(id) {
    if (typeof PL_BANNERS !== "undefined") {
      return PL_BANNERS.find(b => b.id === id) || PL_BANNERS[0];
    }
    return MARKET_BATTLE_SHIELDS.find(b => b.id === id) || null;
  }

  function getCardBackStyle(id) {
    return CARD_BACK_STYLE_BY_ID[id] || null;
  }

  function getTitleMeta(titleName) {
    if (!titleName || typeof PROFILE_TITLES === "undefined") return null;
    return PROFILE_TITLES.find(x => x.name === titleName || x.id === titleName) || null;
  }

  function getTitleColor(titleName) {
    const t = getTitleMeta(titleName);
    return t ? t.color : "";
  }

  function equipItem(item) {
    const p = ensureProfileEconomy();
    if (!p || !item) return false;
    if (!isOwned(item.id)) return false;
    if (item.type === "profileBanner") {
      p.profileBanner = item.itemId;
    } else if (item.type === "avatarFrame") {
      p.avatarFrame = item.itemId;
    } else if (item.type === "avatar" && typeof AVATARS !== "undefined") {
      const idx = AVATARS.findIndex(a => a.id === item.itemId);
      if (idx >= 0) p.crest = idx;
    } else if (item.type === "banner" && typeof PL_BANNERS !== "undefined") {
      const idx = PL_BANNERS.findIndex(b => b.id === item.itemId);
      if (idx >= 0) p.banner = idx;
    } else if (item.type === "cardBack") {
      p.cardBack = item.itemId;
    } else if (item.type === "title") {
      p.activeTitle = item.name;
    }
    if (typeof saveProfile === "function") saveProfile();
    if (typeof renderBentoHub === "function" && document.getElementById("ov")?.style.display !== "none" && !window.TOUR) {
      renderBentoHub("");
    }
    return true;
  }

  // ===== 4B. ДИНАМІЧНІ ТЕМИ HP-ПЛАШОК, СКУЛЬПТУРНІ ЩИТИ ТА АРТ СОРОЧОК =====

  const HP_SHAPE_BY_THEME = {
    default:  "hp-shape-pill",
    cyber:    "hp-shape-chamfer",
    carbon:   "hp-shape-chamfer",
    frost:    "hp-shape-crystal",
    magma:    "hp-shape-flame",
    crimson:  "hp-shape-flame",
    imperial: "hp-shape-crest",
    astral:   "hp-shape-crest",
    emerald:  "hp-shape-rune",
    aurora:   "hp-shape-rune"
  };

  const HP_FX_BY_THEME = {
    default:  "",
    magma:    "hp-fx-flame",
    frost:    "hp-fx-frost",
    aurora:   "hp-fx-aurora",
    astral:   "hp-fx-cosmic",
    cyber:    "hp-fx-cyber",
    imperial: "hp-fx-imperial",
    emerald:  "hp-fx-emerald",
    crimson:  "hp-fx-crimson",
    carbon:   "hp-fx-carbon"
  };

  function buildHpDecorSvg(themeKey, borderCol, hiCol, c3Col, ctxUid) {
    if (!themeKey || themeKey === "default") return "";
    const sc = sanitizeCtx(ctxUid);
    const gId = uid(`hpDec_${sc}`);
    let art = "";
    switch (themeKey) {
      case "magma":
        art = `
          <path class="sh-anim-ember" d="M2 18c2-6 5-10 9-13-1 5 2 7 5 9-3 1-5 4-6 7H2z" fill="url(#${gId})" opacity="0.88"/>
          <path class="sh-anim-ember" d="M108 18c-2-6-5-10-9-13 1 5-2 7-5 9 3 1 5 4 6 7h8z" fill="url(#${gId})" opacity="0.88"/>
          <circle class="sh-anim-ember" cx="12" cy="5" r="1.4" fill="${hiCol}"/>
          <circle class="sh-anim-ember" cx="98" cy="5" r="1.4" fill="${hiCol}"/>`;
        break;
      case "frost":
        art = `
          <polygon points="1,12 8,5 14,12 8,19" fill="url(#${gId})" stroke="${hiCol}" stroke-width="0.7" opacity="0.9"/>
          <polygon points="109,12 102,5 96,12 102,19" fill="url(#${gId})" stroke="${hiCol}" stroke-width="0.7" opacity="0.9"/>
          <path class="sh-anim-shimmer" d="M15 3l4 3-4 3M95 3l-4 3 4 3" fill="none" stroke="${hiCol}" stroke-width="1" stroke-linecap="round"/>`;
        break;
      case "cyber":
        art = `
          <path d="M1 8L7 2H17M1 16L7 22H17M109 8L103 2H93M109 16L103 22H93" fill="none" stroke="${borderCol}" stroke-width="1.5" stroke-linecap="square"/>
          <rect x="3" y="10" width="4" height="4" fill="${hiCol}"/>
          <rect x="103" y="10" width="4" height="4" fill="${hiCol}"/>
          <line class="sh-anim-scan" x1="18" y1="2.5" x2="92" y2="2.5" stroke="${hiCol}" stroke-width="0.9" opacity="0.65"/>`;
        break;
      case "imperial":
        art = `
          <path d="M3 16c2-5 6-9 12-11-2 4-2 8 0 12-5-1-9 0-12 2z" fill="url(#${gId})" opacity="0.9"/>
          <path d="M107 16c-2-5-6-9-12-11 2 4 2 8 0 12 5-1 9 0 12 2z" fill="url(#${gId})" opacity="0.9"/>
          <polygon points="55,0.5 58,4 55,6.5 52,4" fill="${hiCol}"/>`;
        break;
      case "astral":
        art = `
          <path d="M2 12c5-6 10-8 16-8M2 12c5 6 10 8 16 8M108 12c-5-6-10-8-16-8M108 12c-5 6-10 8-16 8" fill="none" stroke="${borderCol}" stroke-width="1.2" opacity="0.8"/>
          <circle class="sh-anim-orbit" cx="8" cy="12" r="2.2" fill="${hiCol}"/>
          <circle class="sh-anim-orbit" cx="102" cy="12" r="2.2" fill="${hiCol}"/>
          <circle cx="15" cy="5" r="1.1" fill="#ffffff" opacity="0.85"/>
          <circle cx="95" cy="19" r="1.1" fill="#ffffff" opacity="0.85"/>`;
        break;
      case "emerald":
        art = `
          <path class="sh-anim-rune" d="M4 12l6-7 4 7-4 7zM106 12l-6-7-4 7 4 7z" fill="url(#${gId})" stroke="${hiCol}" stroke-width="0.8"/>
          <path d="M14 5h6M14 19h6M90 5h6M90 19h6" stroke="${borderCol}" stroke-width="1.1" stroke-linecap="round"/>`;
        break;
      case "aurora":
        art = `
          <path class="sh-anim-wave" d="M2 16C7 6 13 18 19 8" fill="none" stroke="url(#${gId})" stroke-width="2" stroke-linecap="round"/>
          <path class="sh-anim-wave" d="M108 16C103 6 97 18 91 8" fill="none" stroke="url(#${gId})" stroke-width="2" stroke-linecap="round"/>
          <circle cx="8" cy="6" r="1.3" fill="${hiCol}"/><circle cx="102" cy="6" r="1.3" fill="${hiCol}"/>`;
        break;
      case "crimson":
        art = `
          <polygon points="1,12 11,4 8,12 11,20" fill="url(#${gId})" opacity="0.92"/>
          <polygon points="109,12 99,4 102,12 99,20" fill="url(#${gId})" opacity="0.92"/>
          <line x1="14" y1="3" x2="22" y2="3" stroke="${hiCol}" stroke-width="1.2"/>
          <line x1="88" y1="3" x2="96" y2="3" stroke="${hiCol}" stroke-width="1.2"/>`;
        break;
      default: // carbon
        art = `
          <path d="M2 7L7 2H15M2 17L7 22H15M108 7L103 2H95M108 17L103 22H95" fill="none" stroke="${borderCol}" stroke-width="1.4"/>
          <circle cx="6" cy="12" r="1.8" fill="${hiCol}"/><circle cx="104" cy="12" r="1.8" fill="${hiCol}"/>`;
        break;
    }
    return `<svg class="pl-hp-decor-svg" viewBox="0 0 110 24" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="${gId}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${hiCol}"/>
          <stop offset="55%" stop-color="${c3Col}"/>
          <stop offset="100%" stop-color="${borderCol}"/>
        </linearGradient>
      </defs>
      ${art}
    </svg>`;
  }

  function getFrameHpTheme(frameId, ctxUid = "p") {
    const fId = (typeof frameId === "string" && frameId) ? frameId : "none";
    const frame = AVATAR_FRAMES.find(f => f.id === fId) || AVATAR_FRAMES[0];
    if (!frame || frame.id === "none") {
      const cssVars = {
        "--frame-hp-bg": "linear-gradient(180deg, rgba(16, 22, 34, 0.94) 0%, rgba(6, 9, 16, 0.96) 100%)",
        "--frame-hp-border": "rgba(212, 162, 74, 0.56)",
        "--frame-hp-glow": "rgba(212, 162, 74, 0.22)",
        "--frame-hp-accent": "#fffbeb",
        "--frame-hp-icon": "#fde047"
      };
      const styleAttr = Object.entries(cssVars).map(([k, v]) => `${k}:${v}`).join(";");
      return {
        frameId: "none",
        themeKey: "default",
        shapeClass: "hp-shape-pill",
        animClass: "",
        cssVars,
        styleAttr,
        decorSvg: ""
      };
    }

    const thKey = (frame.theme && THEMES[frame.theme]) ? frame.theme : "imperial";
    const th = THEMES[thKey] || THEMES.imperial;
    const rIdx = RARITY_KEYS.indexOf(frame.rarity || "common");
    const borderCol = rIdx >= 3 ? th.stroke : th.hi;
    const cssVars = {
      "--frame-hp-bg": `linear-gradient(180deg, ${th.c2}ee 0%, ${th.c1}f7 100%)`,
      "--frame-hp-border": borderCol,
      "--frame-hp-glow": th.glow,
      "--frame-hp-accent": "#f8fafc",
      "--frame-hp-icon": th.hi
    };
    const styleAttr = Object.entries(cssVars).map(([k, v]) => `${k}:${v}`).join(";");
    return {
      frameId: frame.id,
      themeKey: thKey,
      shapeClass: HP_SHAPE_BY_THEME[thKey] || "hp-shape-pill",
      animClass: HP_FX_BY_THEME[thKey] || "",
      cssVars,
      styleAttr,
      decorSvg: buildHpDecorSvg(thKey, borderCol, th.hi, th.c3, ctxUid)
    };
  }

  // 6 скульптурних силуетів щитів бою (viewBox="0 0 92 98")
  const SHIELD_GEOMETRY = {
    heater: {
      bgD: "M 10,1 H 82 A 9,9 0 0 1 91,10 V 69 L 46,96 L 1,69 V 10 A 9,9 0 0 1 10,1 Z",
      inD: "M 12,5 H 80 A 7,7 0 0 1 87,12 V 66.5 L 46,91.5 L 5,66.5 V 12 A 7,7 0 0 1 12,5 Z"
    },
    chamfer: {
      bgD: "M 14,1 H 78 L 91,14 V 68 L 76,84 L 46,96 L 16,84 L 1,68 V 14 Z",
      inD: "M 16,5 H 76 L 87,16 V 66 L 73,80 L 46,91 L 19,80 L 5,66 V 16 Z"
    },
    kite: {
      bgD: "M 16,2 L 46,1 L 76,2 L 90,14 L 84,60 L 46,96 L 8,60 L 2,14 Z",
      inD: "M 18,6 L 46,5 L 74,6 L 85,16 L 80,58 L 46,91 L 12,58 L 7,16 Z"
    },
    faceted: {
      bgD: "M 22,2 L 46,1 L 70,2 L 91,16 L 85,54 L 72,78 L 46,96 L 20,78 L 7,54 L 1,16 Z",
      inD: "M 24,6 L 46,5 L 68,6 L 86,18 L 81,52 L 69,74 L 46,91 L 23,74 L 11,52 L 6,18 Z"
    },
    imperial: {
      bgD: "M 10,6 L 28,2 L 46,1 L 64,2 L 82,6 L 91,14 L 88,68 L 46,96 L 4,68 L 1,14 Z",
      inD: "M 13,10 L 30,6 L 46,5 L 62,6 L 79,10 L 86,16 L 84,65 L 46,91 L 8,65 L 6,16 Z"
    },
    baroque: {
      bgD: "M 6,3 L 26,6 L 46,1 L 66,6 L 86,3 L 91,18 L 84,34 L 90,64 L 46,96 L 2,64 L 8,34 L 1,18 Z",
      inD: "M 10,8 L 27,10 L 46,6 L 65,10 L 82,8 L 86,19 L 80,34 L 85,62 L 46,91 L 7,62 L 12,34 L 6,19 Z"
    }
  };

  const BASE_SHIELD_PALETTE = {
    obsidian:         { themeKey: "carbon",   shape: "heater",   fxClass: "",               rarity: "common",    colors: { fill: "#111622", stroke: "#94a3b8", inner: "rgba(148,163,184,0.42)", glow: "rgba(148,163,184,0.35)", disc1: "#334155", disc2: "#07090f" } },
    marble:           { themeKey: "imperial", shape: "heater",   fxClass: "",               rarity: "common",    colors: { fill: "#283548", stroke: "#e2e8f0", inner: "rgba(226,232,240,0.45)", glow: "rgba(226,232,240,0.35)", disc1: "#64748b", disc2: "#0f172a" } },
    crimson:          { themeKey: "crimson",  shape: "kite",     fxClass: "sh-fx-crimson",  rarity: "rare",      colors: { fill: "#5a0e16", stroke: "#fca5a5", inner: "rgba(252,165,165,0.45)", glow: "rgba(239,68,68,0.52)",   disc1: "#b91c1c", disc2: "#1c0404" } },
    sapphire:         { themeKey: "frost",    shape: "faceted",  fxClass: "",               rarity: "rare",      colors: { fill: "#172d6e", stroke: "#93c5fd", inner: "rgba(147,197,253,0.45)", glow: "rgba(59,130,246,0.5)",   disc1: "#2563eb", disc2: "#04091a" } },
    jade:             { themeKey: "emerald",  shape: "kite",     fxClass: "sh-fx-emerald",  rarity: "rare",      colors: { fill: "#064e3b", stroke: "#6ee7b7", inner: "rgba(110,231,183,0.45)", glow: "rgba(16,185,129,0.5)",   disc1: "#10b981", disc2: "#01130f" } },
    bronze:           { themeKey: "imperial", shape: "chamfer",  fxClass: "",               rarity: "common",    colors: { fill: "#5c280a", stroke: "#fdba74", inner: "rgba(253,186,116,0.45)", glow: "rgba(217,119,6,0.48)",   disc1: "#b45309", disc2: "#1c0a01" } },
    frost:            { themeKey: "frost",    shape: "faceted",  fxClass: "sh-fx-frost",    rarity: "epic",      colors: { fill: "#074b78", stroke: "#bae6fd", inner: "rgba(186,230,253,0.58)", glow: "rgba(56,189,248,0.62)",  disc1: "#38bdf8", disc2: "#062035" } },
    magma:            { themeKey: "magma",    shape: "baroque",  fxClass: "sh-fx-flame",    rarity: "epic",      colors: { fill: "#7f1d1d", stroke: "#fdba74", inner: "rgba(253,186,116,0.58)", glow: "rgba(249,115,22,0.66)",  disc1: "#f97316", disc2: "#1c0505" } },
    astral:           { themeKey: "astral",   shape: "baroque",  fxClass: "sh-fx-cosmic",   rarity: "mythic",    colors: { fill: "#312066", stroke: "#f0abfc", inner: "rgba(240,171,252,0.58)", glow: "rgba(168,85,247,0.64)",  disc1: "#a855f7", disc2: "#09061a" } },
    imperial:         { themeKey: "imperial", shape: "imperial", fxClass: "sh-fx-imperial", rarity: "legendary", colors: { fill: "#7c4707", stroke: "#fef08a", inner: "rgba(254,240,138,0.64)", glow: "rgba(250,204,21,0.7)",   disc1: "#fde047", disc2: "#2e1503" } },
    glacial_bastion:  { themeKey: "frost",    shape: "faceted",  fxClass: "sh-fx-frost",    rarity: "epic",      colors: { fill: "#0c4a6e", stroke: "#e0f2fe", inner: "rgba(224,242,254,0.68)", glow: "rgba(56,189,248,0.68)",  disc1: "#7dd3fc", disc2: "#082f49" } },
    aegis_permafrost: { themeKey: "frost",    shape: "imperial", fxClass: "sh-fx-frost",    rarity: "legendary", colors: { fill: "#0c4a6e", stroke: "#fef08a", inner: "rgba(254,240,138,0.66)", glow: "rgba(250,204,21,0.66)",  disc1: "#38bdf8", disc2: "#1e1b08" } }
  };

  function getBattleShieldMeta(bannerObjOrId) {
    let bn = null;
    if (bannerObjOrId && typeof bannerObjOrId === "object") {
      bn = bannerObjOrId;
    } else if (typeof bannerObjOrId === "string") {
      bn = getBattleShieldById(bannerObjOrId);
    }
    if (!bn) bn = (typeof PL_BANNERS !== "undefined" && PL_BANNERS[0]) ? PL_BANNERS[0] : { id: "obsidian" };
    const id = bn.id || "obsidian";
    const base = BASE_SHIELD_PALETTE[id];
    if (base) {
      return {
        id,
        themeKey: bn.theme || base.themeKey,
        shape: bn.shape || base.shape,
        fxClass: bn.fxClass !== undefined ? bn.fxClass : base.fxClass,
        rarity: bn.rarity || base.rarity,
        variantIdx: 0,
        colors: bn.shieldColors || base.colors
      };
    }
    const thKey = (bn.theme && THEMES[bn.theme]) ? bn.theme : "carbon";
    const th = THEMES[thKey] || THEMES.carbon;
    const sc = bn.shieldColors || {
      fill: th.c2,
      stroke: th.hi,
      inner: `${th.hi}99`,
      glow: th.glow,
      disc1: th.c3,
      disc2: th.c1
    };
    return {
      id,
      themeKey: thKey,
      shape: (bn.shape && SHIELD_GEOMETRY[bn.shape]) ? bn.shape : "heater",
      fxClass: bn.fxClass || SHIELD_FX_BY_THEME[thKey] || "",
      rarity: bn.rarity || "common",
      variantIdx: typeof bn.variantIdx === "number" ? bn.variantIdx : 0,
      colors: sc
    };
  }

  function buildShieldReliefSvg(meta, sheenId) {
    const c = meta.colors;
    const stroke = c.stroke || "#fde047";
    const hi = c.disc1 || stroke;
    const v = meta.variantIdx % 4;

    // Особливі кампанійні щити Глави II
    if (meta.id === "glacial_bastion") {
      return `<g class="shield-relief-layer" aria-hidden="true">
        <g class="shield-ice-facets" fill="none" stroke="#e0f2fe" stroke-opacity="0.52" stroke-width="0.95">
          <polygon points="46,6 84,18 68,54 46,88 24,54 8,18" fill="rgba(224,242,254,0.12)"/>
          <path d="M46 6V88M8 18L46 42L84 18M24 54L46 42L68 54"/>
        </g>
        <path class="sh-anim-shimmer" d="M16 20L76 62" stroke="#ffffff" stroke-width="1.6" stroke-opacity="0.48" stroke-linecap="round"/>
      </g>`;
    }
    if (meta.id === "aegis_permafrost") {
      return `<g class="shield-relief-layer" aria-hidden="true">
        <polygon points="46,8 82,22 72,62 46,88 20,62 10,22" fill="rgba(186,230,253,0.12)" stroke="#fef08a" stroke-opacity="0.5" stroke-width="1"/>
        <path d="M46 8V88M10 22L46 44L82 22" stroke="#bae6fd" stroke-opacity="0.42" stroke-width="0.95"/>
        <path class="sh-anim-laurel" d="M26 12l6-5 8 4 6-6 6 6 8-4 6 5" fill="none" stroke="#fef08a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path class="sh-anim-shimmer" d="M18 16L74 68" stroke="#ffffff" stroke-width="1.6" stroke-opacity="0.45" stroke-linecap="round"/>
      </g>`;
    }

    let pattern = "";
    let fxEl = "";
    switch (meta.themeKey) {
      case "magma":
        pattern = v % 2 === 0
          ? `<path d="M14 26L34 44L22 68L46 88M78 26L58 44L70 68L46 88" fill="none" stroke="${hi}" stroke-width="1.2" stroke-opacity="0.5"/>`
          : `<path d="M46 12L30 40L46 58L62 40Z" fill="${hi}" fill-opacity="0.14" stroke="${stroke}" stroke-opacity="0.45" stroke-width="1"/>`;
        fxEl = `
          <path class="sh-anim-ember" d="M26 84c3-7 7-11 10-16 1 5 4 8 6 12M66 84c-3-7-7-11-10-16-1 5-4 8-6 12" fill="none" stroke="${hi}" stroke-width="1.5" stroke-linecap="round" opacity="0.72"/>
          <circle class="sh-anim-ember" cx="24" cy="64" r="1.6" fill="#fef08a"/>
          <circle class="sh-anim-ember" cx="68" cy="58" r="1.5" fill="${hi}"/>
          <circle class="sh-anim-ember" cx="46" cy="84" r="1.8" fill="#fef08a"/>`;
        break;
      case "frost":
        pattern = v % 2 === 0
          ? `<polygon points="46,8 80,24 68,62 46,88 24,62 12,24" fill="url(#${sheenId})" fill-opacity="0.18" stroke="${stroke}" stroke-opacity="0.45" stroke-width="0.95"/>`
          : `<path d="M46 8V88M12 36H80M22 18L70 72M70 18L22 72" stroke="${stroke}" stroke-opacity="0.34" stroke-width="0.9"/>`;
        fxEl = `
          <path class="sh-anim-shimmer" d="M16 18L74 64M24 12L78 52" stroke="#ffffff" stroke-width="1.3" stroke-opacity="0.45" stroke-linecap="round"/>
          <polygon class="sh-anim-shimmer" points="46,10 50,18 46,23 42,18" fill="${stroke}" opacity="0.78"/>`;
        break;
      case "aurora":
        pattern = `<path d="M8 32C28 16 64 48 84 26M8 62C28 46 64 78 84 56" fill="none" stroke="${stroke}" stroke-opacity="0.42" stroke-width="1.6"/>`;
        fxEl = `
          <path class="sh-anim-wave" d="M10 46C30 28 62 62 82 40" fill="none" stroke="${hi}" stroke-width="2.2" stroke-opacity="0.6" stroke-linecap="round"/>
          <circle class="sh-anim-wave" cx="26" cy="20" r="1.4" fill="#ffffff" opacity="0.8"/>
          <circle class="sh-anim-wave" cx="66" cy="22" r="1.3" fill="${stroke}" opacity="0.8"/>`;
        break;
      case "astral":
        pattern = `<circle cx="46" cy="46" r="30" fill="none" stroke="${stroke}" stroke-opacity="0.34" stroke-width="1" stroke-dasharray="4 4"/>`;
        fxEl = `
          <ellipse class="sh-anim-orbit" cx="46" cy="46" rx="34" ry="13" transform="rotate(-28 46 46)" fill="none" stroke="${stroke}" stroke-width="1.2" stroke-opacity="0.65"/>
          <circle class="sh-anim-orbit" cx="20" cy="22" r="1.5" fill="#ffffff"/>
          <circle class="sh-anim-orbit" cx="74" cy="28" r="1.4" fill="${hi}"/>
          <circle class="sh-anim-orbit" cx="46" cy="84" r="1.6" fill="${stroke}"/>`;
        break;
      case "cyber":
        pattern = v % 2 === 0
          ? `<path d="M12 22H28L36 30H56L64 22H80M12 64H26L34 56H58L66 64H80" fill="none" stroke="${stroke}" stroke-opacity="0.42" stroke-width="1.15"/>`
          : `<polygon points="46,12 78,28 78,62 46,82 14,62 14,28" fill="none" stroke="${hi}" stroke-opacity="0.42" stroke-width="1.1"/>`;
        fxEl = `
          <line class="sh-anim-scan" x1="10" y1="42" x2="82" y2="42" stroke="${stroke}" stroke-width="1.8" stroke-opacity="0.62"/>
          <rect x="42" y="8" width="8" height="2.4" rx="1" fill="${stroke}" opacity="0.85"/>`;
        break;
      case "imperial":
        pattern = `<path d="M16 14h60M18 72L46 88L74 72" fill="none" stroke="${stroke}" stroke-opacity="0.46" stroke-width="1.2"/>`;
        fxEl = `
          <path class="sh-anim-laurel" d="M26 11l6-5 8 4 6-6 6 6 8-4 6 5" fill="none" stroke="${stroke}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>
          <polygon class="sh-anim-laurel" points="46,78 50,84 46,89 42,84" fill="${stroke}" opacity="0.8"/>`;
        break;
      case "emerald":
        pattern = `<path d="M46 10L74 44L46 86L18 44Z" fill="none" stroke="${stroke}" stroke-opacity="0.38" stroke-width="1.15" stroke-dasharray="5 3"/>`;
        fxEl = `
          <path class="sh-anim-rune" d="M22 24l6 4-6 4M70 24l-6 4 6 4M22 64l6-4-6-4M70 64l-6-4 6-4" fill="none" stroke="${stroke}" stroke-width="1.4" stroke-linecap="round" opacity="0.78"/>
          <circle class="sh-anim-rune" cx="46" cy="83" r="2" fill="${hi}"/>`;
        break;
      case "crimson":
        pattern = `<path d="M14 16L46 46L78 16M14 66L46 88L78 66" fill="none" stroke="${stroke}" stroke-opacity="0.44" stroke-width="1.25"/>`;
        fxEl = `
          <polygon class="sh-anim-ember" points="46,8 51,18 46,22 41,18" fill="${hi}" opacity="0.82"/>
          <path class="sh-anim-ember" d="M16 58l8 12M76 58l-8 12" stroke="${stroke}" stroke-width="1.4" stroke-linecap="round" opacity="0.7"/>`;
        break;
      default: // carbon
        pattern = `<path d="M14 26L46 12L78 26M14 64L46 84L78 64" fill="none" stroke="${stroke}" stroke-opacity="0.36" stroke-width="1.15"/>`;
        fxEl = `<line class="sh-anim-shimmer" x1="18" y1="16" x2="74" y2="70" stroke="#ffffff" stroke-width="1.3" stroke-opacity="0.28" stroke-linecap="round"/>`;
        break;
    }

    const subCorner = v === 1
      ? `<circle cx="14" cy="14" r="1.8" fill="${stroke}" opacity="0.7"/><circle cx="78" cy="14" r="1.8" fill="${stroke}" opacity="0.7"/>`
      : v === 2
      ? `<path d="M12 12h8M72 12h8" stroke="${stroke}" stroke-width="1.4" opacity="0.7"/>`
      : v === 3
      ? `<polygon points="46,83 51,88 46,92 41,88" fill="${stroke}" opacity="0.72"/>`
      : "";

    return `<g class="shield-relief-layer" aria-hidden="true">${pattern}${subCorner}${fxEl}</g>`;
  }

  function renderBattleShieldSvg(bannerObjOrId, ctxUid = "sh") {
    const meta = getBattleShieldMeta(bannerObjOrId);
    const geo = SHIELD_GEOMETRY[meta.shape] || SHIELD_GEOMETRY.heater;
    const sc = sanitizeCtx(ctxUid);
    const bgId = uid(`shBg_${sc}`);
    const shId = uid(`shHi_${sc}`);
    const col = meta.colors;
    const relief = buildShieldReliefSvg(meta, shId);
    return `<svg class="shield-frame-svg sh-shape-${meta.shape}" viewBox="0 0 92 98" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="${bgId}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${col.disc1 || col.fill}"/>
          <stop offset="52%" stop-color="${col.fill}"/>
          <stop offset="100%" stop-color="${col.disc2 || "#05070e"}"/>
        </linearGradient>
        <linearGradient id="${shId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="${col.stroke || "#fde047"}" stop-opacity="0.05"/>
        </linearGradient>
      </defs>
      <path class="shield-bg-path" d="${geo.bgD}" fill="url(#${bgId})"/>
      ${relief}
      <path class="shield-inner-path" d="${geo.inD}"/>
    </svg>`;
  }

  const BASE_CARDBACK_META = {
    classic:           { pal: ["#d4af37", "#1f2937", "#050811", "#f59e0b"], motif: "classic",   rarIdx: 0, variantIdx: 0, animClass: "" },
    meander:           { pal: ["#fde047", "#5c2b06", "#160902", "#f59e0b"], motif: "meander",   rarIdx: 1, variantIdx: 0, animClass: "" },
    frost_back:        { pal: ["#bae6fd", "#0c4a6e", "#041426", "#38bdf8"], motif: "frost",     rarIdx: 2, variantIdx: 0, animClass: "cb-anim-frost" },
    astral_back:       { pal: ["#e879f9", "#3b0764", "#090318", "#a855f7"], motif: "astral",    rarIdx: 3, variantIdx: 0, animClass: "cb-anim-singularity" },
    forge_back:        { pal: ["#fdba74", "#7f1d1d", "#180404", "#f97316"], motif: "magma",     rarIdx: 3, variantIdx: 0, animClass: "cb-anim-inferno" },
    blizzard_heart:    { pal: ["#7dd3fc", "#0c223b", "#030712", "#38bdf8"], motif: "blizzard",  rarIdx: 4, variantIdx: 0, animClass: "cb-anim-frost" },
    mkt_olive_mosaic:  { pal: ["#86efac", "#14532d", "#03150a", "#22c55e"], motif: "olive",     rarIdx: 0, variantIdx: 0, animClass: "" },
    mkt_poseidon_wave: { pal: ["#7dd3fc", "#1e3a8a", "#041029", "#0284c7"], motif: "poseidon",  rarIdx: 1, variantIdx: 0, animClass: "" },
    mkt_moirai_loom:   { pal: ["#f0abfc", "#4c1d95", "#0e031c", "#a855f7"], motif: "moirai",    rarIdx: 2, variantIdx: 0, animClass: "cb-anim-singularity" },
    mkt_tartarus_rune: { pal: ["#fca5a5", "#7f1d1d", "#1a0305", "#ef4444"], motif: "tartarus",  rarIdx: 3, variantIdx: 0, animClass: "cb-anim-inferno" },
    mkt_olympus_sun:   { pal: ["#fef08a", "#854d0e", "#1c0b01", "#facc15"], motif: "olympus",   rarIdx: 4, variantIdx: 0, animClass: "cb-anim-pantheon" }
  };

  function getCardBackMeta(styleId) {
    const id = (typeof styleId === "string" && styleId) ? styleId : "classic";
    if (BASE_CARDBACK_META[id]) {
      return { id, ...BASE_CARDBACK_META[id] };
    }
    const dyn = MARKET_CARD_BACKS.find(c => c.id === id);
    if (dyn) {
      return {
        id: dyn.id,
        pal: dyn.pal || [dyn.accent || "#fde047", "#1e293b", "#05070e", dyn.accent || "#fde047"],
        motif: dyn.motif || dyn.theme || "carbon",
        rarIdx: typeof dyn.rarIdx === "number" ? dyn.rarIdx : 0,
        variantIdx: typeof dyn.variantIdx === "number" ? dyn.variantIdx : 0,
        animClass: dyn.animClass || ""
      };
    }
    return { id: "classic", ...BASE_CARDBACK_META.classic };
  }

  function renderCardBackArt(styleId, cardKind = "s", uidPrefix = "cb", pal = null) {
    const meta = getCardBackMeta(styleId);
    const p = (Array.isArray(pal) && pal.length >= 3) ? pal : meta.pal;
    const mc = p[0] || "#fde047";
    const ac = p[3] || mc;
    const v = meta.variantIdx % 8;
    const animClass = meta.animClass || "";
    const q = f => ["", "translate(100 0) scale(-1 1)", "translate(0 140) scale(1 -1)", "translate(100 140) scale(-1 -1)"].map(t => `<g transform="${t}">${f}</g>`).join("");

    // Кутова геометрія за variantIdx (щоб кожна сорочка в серії була унікальною)
    const cornerByVar = [
      q(`<path d="M10 10h12v4h-8v8h-4z" fill="${mc}" fill-opacity="0.28"/>`),
      q(`<path d="M10 22L22 10M10 14L14 10" stroke="${mc}" stroke-width="1.3" opacity="0.65"/>`),
      q(`<polygon points="10,10 22,10 10,22" fill="none" stroke="${ac}" stroke-width="1.15" opacity="0.65"/>`),
      q(`<circle cx="15" cy="15" r="4" fill="none" stroke="${mc}" stroke-width="1.1" opacity="0.65"/><circle cx="15" cy="15" r="1.3" fill="${ac}"/>`),
      q(`<path d="M10 10h14M10 10v14M16 16l6 6" stroke="${mc}" stroke-width="1.2" opacity="0.62"/>`),
      q(`<path d="M9 18c0-5 4-9 9-9" fill="none" stroke="${ac}" stroke-width="1.3" opacity="0.72"/>`),
      q(`<polygon points="15,10 20,15 15,20 10,15" fill="${ac}" fill-opacity="0.3" stroke="${mc}" stroke-width="0.9"/>`),
      q(`<path d="M10 10l8 4-4 4-4-8z" fill="${mc}" opacity="0.55"/>`)
    ][v];

    let customDeco = "";
    let emblemRing = "";

    switch (meta.motif) {
      case "classic":
        customDeco = `<rect x="8.5" y="8.5" width="83" height="123" rx="4" fill="none" stroke="${mc}" stroke-opacity="0.35" stroke-width="1"/>` +
          q(`<path d="M10 10h10v3h-7v7h-3z" fill="${mc}" fill-opacity="0.32"/>`);
        emblemRing = `<circle cx="50" cy="70" r="26" fill="none" stroke="${mc}" stroke-opacity="0.36" stroke-width="1"/>`;
        break;
      case "meander":
        customDeco = `<rect x="7.5" y="7.5" width="85" height="125" rx="3" fill="none" stroke="#fde047" stroke-width="1.3" stroke-dasharray="6 2 2 2" opacity=".75"/>` +
          q(`<path d="M9 9h14v5h-9v5h5v-2" fill="none" stroke="#fde047" stroke-width="1.4" opacity=".85"/>`);
        emblemRing = `<circle cx="50" cy="70" r="29" fill="none" stroke="#fde047" stroke-opacity="0.55" stroke-width="1.2" stroke-dasharray="5 2"/>`;
        break;
      case "blizzard":
        customDeco = `<g class="cb-bh-runes" fill="none" stroke="#7dd3fc" stroke-width="1.25">
          <polygon points="50,10 86,34 86,106 50,130 14,106 14,34" stroke-opacity=".58"/>
          <polygon points="50,22 76,70 50,118 24,70" stroke="#bae6fd" stroke-opacity=".46"/>
          <path d="M50 10V130M14 70H86M24 34L76 106M76 34L24 106" stroke="#38bdf8" stroke-opacity=".26"/>
          <path class="cb-bh-glyph cb-fx-pulse" d="M22 26l6 4-6 4M78 26l-6 4 6 4M22 114l6-4-6-4M78 114l-6-4 6-4M46 18h8M46 122h8" stroke="#e0f2fe" stroke-width="1.4" stroke-linecap="round"/>
        </g>`;
        emblemRing = `<g class="cb-fx-spin" style="transform-origin:50px 70px">
          <circle cx="50" cy="70" r="29" fill="none" stroke="#bae6fd" stroke-width="1.15" stroke-dasharray="7 4" stroke-opacity="0.72"/>
          <polygon points="50,38 53,44 50,47 47,44" fill="#e0f2fe"/>
          <polygon points="50,102 53,96 50,93 47,96" fill="#e0f2fe"/>
        </g>`;
        break;
      case "olive":
        customDeco = `<g fill="none" stroke="#86efac" stroke-opacity=".48" stroke-width="1.2"><rect x="10" y="10" width="80" height="120" rx="4" stroke-dasharray="4 3"/><ellipse cx="50" cy="70" rx="34" ry="48"/></g>` +
          q(`<path d="M12 18c6 0 11 5 11 11-6 0-11-5-11-11z" fill="#4ade80" fill-opacity=".38"/>`);
        emblemRing = `<circle cx="50" cy="70" r="27" fill="none" stroke="#86efac" stroke-opacity="0.55" stroke-width="1.2" stroke-dasharray="4 3"/>`;
        break;
      case "poseidon":
        customDeco = `<g fill="none" stroke="#7dd3fc" stroke-opacity=".48" stroke-width="1.3"><path d="M8 26c14-9 28 9 42 0s28 9 42 0"/><path d="M8 114c14-9 28 9 42 0s28 9 42 0"/><circle cx="50" cy="70" r="39" stroke-dasharray="6 3"/></g>`;
        emblemRing = `<path d="M50 38v8M42 42c0 4 3.5 6 8 6s8-2 8-6M50 102v-8M42 98c0-4 3.5-6 8-6s8 2 8 6" fill="none" stroke="#bae6fd" stroke-width="1.3" opacity="0.72"/>`;
        break;
      case "moirai":
        customDeco = `<g fill="none" stroke="#f0abfc" stroke-opacity=".46" stroke-width="1.2"><path d="M10 24C36 52 64 52 90 24"/><path d="M10 116C36 88 64 88 90 116"/><polygon points="50,12 88,70 50,128 12,70" stroke-dasharray="3 3"/></g>`;
        emblemRing = `<g class="cb-fx-spin" style="transform-origin:50px 70px"><circle cx="50" cy="70" r="29" fill="none" stroke="#f0abfc" stroke-width="1.1" stroke-dasharray="8 4" stroke-opacity="0.68"/></g>`;
        break;
      case "tartarus":
        customDeco = `<g fill="none" stroke="#fca5a5" stroke-opacity=".5" stroke-width="1.3"><polygon points="50,10 88,36 74,122 26,122 12,36"/><path d="M20 42L50 18L80 42M20 98L50 122L80 98"/></g>`;
        emblemRing = `<g class="cb-fx-pulse"><polygon points="50,36 74,70 50,104 26,70" fill="none" stroke="#f97316" stroke-width="1.35" stroke-opacity="0.78"/><circle class="cb-fx-ember" cx="26" cy="40" r="1.7" fill="#fef08a"/><circle class="cb-fx-ember" cx="74" cy="100" r="1.7" fill="#fb923c"/></g>`;
        break;
      case "olympus":
        customDeco = `<g fill="none" stroke="#fef08a" stroke-opacity=".56" stroke-width="1.25"><circle cx="50" cy="70" r="42"/><polygon points="50,12 58,28 76,28 62,40 68,56 50,46 32,56 38,40 24,28 42,28" fill="#fde047" fill-opacity=".14"/></g>`;
        emblemRing = `<g class="cb-fx-spin" style="transform-origin:50px 70px"><circle cx="50" cy="70" r="32" fill="none" stroke="#fef08a" stroke-width="1.3" stroke-dasharray="6 3"/><circle cx="50" cy="38" r="2.2" fill="#fffbeb"/><circle cx="50" cy="102" r="2.2" fill="#fffbeb"/></g>`;
        break;
      case "cyber":
        customDeco = `${cornerByVar}<g fill="none" stroke="${mc}" stroke-opacity=".48" stroke-width="1.2">
          <polygon points="50,12 86,33 86,107 50,128 14,107 14,33"/>
          <path d="M14 33L50 52L86 33M14 107L50 88L86 107M50 12V36M50 104V128"/>
        </g>`;
        emblemRing = `<g class="cb-fx-dash"><polygon points="50,40 76,55 76,85 50,100 24,85 24,55" fill="none" stroke="${ac}" stroke-width="1.35" stroke-dasharray="10 4" stroke-opacity="0.78"/></g>`;
        break;
      case "crimson":
        customDeco = `${cornerByVar}<g fill="none" stroke="${mc}" stroke-opacity=".5" stroke-width="1.3">
          <path d="M12 18L88 122M88 18L12 122" stroke-opacity=".26"/>
          <polygon points="50,10 86,70 50,130 14,70"/>
        </g>`;
        emblemRing = `<g class="cb-fx-pulse"><polygon points="50,36 74,70 50,104 26,70" fill="none" stroke="${ac}" stroke-width="1.35" stroke-opacity="0.78"/></g>`;
        break;
      case "astral":
        customDeco = `${cornerByVar}<g fill="none" stroke="${mc}" stroke-opacity=".46">
          <circle cx="50" cy="70" r="42" stroke-dasharray="3 4"/>
          <ellipse cx="50" cy="70" rx="40" ry="15" transform="rotate(-30 50 70)"/>
          <ellipse cx="50" cy="70" rx="40" ry="15" transform="rotate(30 50 70)"/>
        </g><g fill="${mc}" opacity=".88"><circle cx="22" cy="24" r="1.5"/><circle cx="78" cy="26" r="1.4"/><circle cx="22" cy="116" r="1.5"/><circle cx="78" cy="114" r="1.4"/></g>`;
        emblemRing = `<g class="cb-fx-spin" style="transform-origin:50px 70px">
          <circle cx="50" cy="70" r="30" fill="none" stroke="${ac}" stroke-width="1.2" stroke-dasharray="8 4" stroke-opacity="0.78"/>
          <circle cx="50" cy="40" r="2" fill="#ffffff"/>
          <circle cx="50" cy="100" r="1.8" fill="${mc}"/>
        </g>`;
        break;
      case "frost":
        customDeco = `${cornerByVar}<g stroke="${mc}" stroke-opacity=".48" stroke-width="1.15" fill="none">
          <polygon points="50,12 84,70 50,128 16,70"/>
          <path d="M50 12V128M16 70H84M26 36L74 104M74 36L26 104" stroke-opacity=".28"/>
        </g>`;
        emblemRing = `<g class="cb-fx-shimmer">
          <polygon points="50,38 72,70 50,102 28,70" fill="none" stroke="#e0f2fe" stroke-width="1.25" stroke-opacity="0.75"/>
          <polygon points="50,32 53,39 50,42 47,39" fill="#e0f2fe"/>
          <polygon points="50,108 53,101 50,98 47,101" fill="#e0f2fe"/>
        </g>`;
        break;
      case "emerald":
        customDeco = `${cornerByVar}<g fill="none" stroke="${mc}" stroke-opacity=".46" stroke-width="1.25">
          <ellipse cx="50" cy="70" rx="36" ry="52"/>
          <path d="M10 34Q50 18 90 34M10 106Q50 122 90 106"/>
        </g>`;
        emblemRing = `<g class="cb-fx-pulse"><ellipse cx="50" cy="70" rx="26" ry="36" fill="none" stroke="${ac}" stroke-width="1.3" stroke-dasharray="6 3" stroke-opacity="0.75"/></g>`;
        break;
      case "imperial":
        customDeco = `${cornerByVar}<g fill="none" stroke="${mc}" stroke-opacity=".55" stroke-width="1.3">
          <rect x="9" y="9" width="82" height="122" rx="4" stroke-dasharray="7 2 2 2"/>
          <circle cx="50" cy="70" r="40"/>
        </g>`;
        emblemRing = `<g class="cb-fx-spin" style="transform-origin:50px 70px">
          <circle cx="50" cy="70" r="30" fill="none" stroke="${ac}" stroke-width="1.3" stroke-dasharray="5 3"/>
          <polygon points="50,34 53,41 50,44 47,41" fill="#fef08a"/>
          <polygon points="50,106 53,99 50,96 47,99" fill="#fef08a"/>
        </g>`;
        break;
      case "magma":
        customDeco = `${cornerByVar}<g fill="none" stroke="${mc}" stroke-opacity=".52" stroke-width="1.3">
          <path d="M12 28L36 48L18 76L38 108M88 28L64 48L82 76L62 108"/>
          <polygon points="50,14 86,44 74,122 26,122 14,44"/>
        </g>`;
        emblemRing = `<g class="cb-fx-pulse">
          <circle cx="50" cy="70" r="29" fill="none" stroke="${ac}" stroke-width="1.4" stroke-dasharray="7 3" stroke-opacity="0.8"/>
          <circle class="cb-fx-ember" cx="24" cy="46" r="1.6" fill="#fef08a"/>
          <circle class="cb-fx-ember" cx="76" cy="96" r="1.6" fill="#fb923c"/>
        </g>`;
        break;
      case "carbon":
        customDeco = `${cornerByVar}<g fill="none" stroke="${mc}" stroke-opacity=".42" stroke-width="1.2">
          <rect x="11" y="11" width="78" height="118" rx="6"/>
          <path d="M11 38L50 16L89 38M11 102L50 124L89 102"/>
        </g>`;
        emblemRing = `<g class="cb-fx-dash"><circle cx="50" cy="70" r="28" fill="none" stroke="${ac}" stroke-width="1.25" stroke-dasharray="9 4" stroke-opacity="0.72"/></g>`;
        break;
      default: // aurora
        customDeco = `${cornerByVar}<g fill="none" stroke="${mc}" stroke-opacity=".5" stroke-width="1.4">
          <path d="M8 30C28 10 72 50 92 26"/>
          <path d="M8 110C28 90 72 130 92 106"/>
        </g>`;
        emblemRing = `<g class="cb-fx-shimmer"><circle cx="50" cy="70" r="31" fill="none" stroke="${ac}" stroke-width="1.35" stroke-dasharray="6 3" stroke-opacity="0.78"/></g>`;
        break;
    }

    return { customDeco, emblemRing, animClass };
  }

  // ===== 5. РЕНДЕР ПРЕВ'Ю КОСМЕТИЧНИХ ПРЕДМЕТІВ (100% КАСТОМНІ SVG) =====

  function renderItemPreviewHtml(item, size = "md") {
    if (!item) return "";
    const r = RARITY_BY_KEY[item.rarity] || RARITIES[0];
    if (item.type === "avatar") {
      const safeSvg = window.uniquifySvgIds ? window.uniquifySvgIds(item.meta.svg) : item.meta.svg;
      return `<div class="mkt-prev mkt-prev-av sz-${size}" style="--rc:${r.color}">${safeSvg}</div>`;
    }
    if (item.type === "avatarFrame") {
      const rawBaseAv = (typeof AV_SVG !== "undefined" && AV_SVG[0]) ? AV_SVG[0] : "";
      const baseAv = window.uniquifySvgIds ? window.uniquifySvgIds(rawBaseAv) : rawBaseAv;
      const frCtx = uid("mktFr");
      const hpTheme = getFrameHpTheme(item.itemId, frCtx);
      const hpPreview = size !== "sm"
        ? `<div class="mkt-pf-hp-preview ${hpTheme.shapeClass} ${hpTheme.animClass}" style="${hpTheme.styleAttr}">${hpTheme.decorSvg ? `<span class="pl-hp-decor" aria-hidden="true">${hpTheme.decorSvg}</span>` : ""}100 · 10</div>`
        : "";
      return `<div class="mkt-prev mkt-prev-frame sz-${size}" style="--rc:${r.color}">
        <div class="mkt-pf-inner">${baseAv}</div>
        ${item.meta.renderSvg(frCtx)}
        ${hpPreview}
      </div>`;
    }
    if (item.type === "profileBanner") {
      return `<div class="mkt-prev mkt-prev-banner sz-${size} ${item.meta.fxClass || ""}" style="background:${item.meta.bg};border-color:${item.meta.border}">
        <span class="mkt-pb-dot"></span>
        <span class="mkt-pb-lines"><i></i><b></b></span>
      </div>`;
    }
    if (item.type === "banner") {
      const meta = getBattleShieldMeta(item.meta);
      const sc = meta.colors;
      return `<div class="mkt-prev mkt-prev-shield sz-${size} sh-shape-${meta.shape} ${meta.fxClass}" style="--rc:${r.color};--rb:${r.bright};--sh-fill:${sc.fill};--sh-stroke:${sc.stroke};--sh-inner:${sc.inner};--sh-glow:${sc.glow};--sh-disc1:${sc.disc1};--sh-disc2:${sc.disc2}">
        ${renderBattleShieldSvg(item.meta, uid("mktSh"))}
      </div>`;
    }
    if (item.type === "cardBack") {
      const svgHtml = typeof backSvg === "function"
        ? backSvg("s", item.itemId)
        : `<div class="mkt-cb-fallback" style="background:${item.meta.preview}"></div>`;
      return `<div class="mkt-prev mkt-prev-cback sz-${size} cback-${item.itemId}">${svgHtml}</div>`;
    }
    if (item.type === "title") {
      const g1 = uid("ttlRibbon");
      return `<div class="mkt-prev mkt-prev-title sz-${size}" style="--ttl-c:${item.meta.color}">
        <svg class="mkt-ttl-svg" viewBox="0 0 120 44" aria-hidden="true">
          <defs>
            <linearGradient id="${g1}" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="${item.meta.color}" stop-opacity="0.12"/>
              <stop offset="50%" stop-color="${item.meta.color}" stop-opacity="0.4"/>
              <stop offset="100%" stop-color="${item.meta.color}" stop-opacity="0.12"/>
            </linearGradient>
          </defs>
          <path d="M8 8h104l-7 14 7 14H8l7-14L8 8z" fill="url(#${g1})" stroke="${item.meta.color}" stroke-width="1.4"/>
        </svg>
        <span class="mkt-ttl-txt" style="color:${item.meta.color}">${esc(item.name)}</span>
      </div>`;
    }
    return "";
  }

  // ===== 6. ЕКОНОМІКА ВИПАДІННЯ ЖЕТОНІВ ПІСЛЯ МАТЧУ =====
  function rollAndGrantMatchTokens(opts = {}) {
    const p = ensureProfileEconomy();
    if (!p) return [];

    const won = !!opts.won;
    const draw = !!opts.draw;
    const guaranteedMythic = !!(
      (opts.mode === "tournament" && (opts.tourOutcome === "champion" || opts.tourOutcome === "finalist")) ||
      (opts.mode === "campaign" && won && opts.isCampaignBoss)
    );
    const boostedLegend = !!(
      (opts.mode === "tournament" && opts.tourOutcome === "champion" && (opts.tourPlayers || 3) >= 4) ||
      (opts.mode === "campaign" && won && opts.isChapterClear)
    );

    const drops = [];
    const commonAmt = won ? randInt(15, 25) : draw ? randInt(10, 14) : randInt(8, 12);
    drops.push({ rarity: "common", amount: commonAmt, bonusTag: "" });

    if (Math.random() < 0.60) {
      drops.push({ rarity: "rare", amount: randInt(5, 10), bonusTag: "" });
    }
    if (Math.random() < 0.30) {
      drops.push({ rarity: "epic", amount: randInt(2, 4), bonusTag: "" });
    }
    if (guaranteedMythic || Math.random() < 0.15) {
      const tag = guaranteedMythic
        ? (opts.mode === "tournament" ? "Фінал Турніру" : "Бос Арени")
        : "";
      drops.push({ rarity: "mythic", amount: randInt(1, 2), bonusTag: tag });
    }
    const legChance = boostedLegend ? 0.45 : 0.05;
    if (Math.random() < legChance) {
      const tag = boostedLegend
        ? (opts.mode === "tournament" ? "Чемпіон 4×" : "Глава підкорена")
        : "";
      drops.push({ rarity: "legendary", amount: 1, bonusTag: tag });
    }

    // Додаткові гарантовані жетони за вузол кампанії
    if (Array.isArray(opts.bonusTokens)) {
      opts.bonusTokens.forEach(bt => {
        if (!bt || !bt.rarity || !bt.amount) return;
        const ex = drops.find(d => d.rarity === bt.rarity);
        if (ex) {
          ex.amount += bt.amount;
          if (!ex.bonusTag && bt.bonusTag) ex.bonusTag = bt.bonusTag;
        } else {
          drops.push({ rarity: bt.rarity, amount: bt.amount, bonusTag: bt.bonusTag || "Шлях Арен" });
        }
      });
    }

    drops.forEach(d => {
      p.tokens[d.rarity] = (p.tokens[d.rarity] || 0) + d.amount;
    });
    if (typeof saveProfile === "function") saveProfile();
    return drops;
  }

  // ===== 7. ПІСЛЯМАТЧЕВИЙ ЕКРАН (ІЗ ПІДТРИМКОЮ ВІДКРИТТЯ ОТРИМАНОГО КЕЙСУ) =====

  function getPostMatchOverlay() {
    let ov = document.getElementById("postmatch-ov");
    if (!ov) {
      ov = document.createElement("div");
      ov.id = "postmatch-ov";
      ov.setAttribute("aria-hidden", "true");
      document.body.appendChild(ov);
    }
    return ov;
  }

  let _pmRematchListener = null;

  function showPostMatchModal(cfg = {}) {
    const ov = getPostMatchOverlay();
    if (_pmRematchListener) {
      window.removeEventListener("dcard:rematch-state", _pmRematchListener);
      _pmRematchListener = null;
    }

    const p = ensureProfileEconomy();
    const curTr = p ? (Number(p.trophies) || 0) : 0;

    const outcome = cfg.outcome || (cfg.won ? "win" : cfg.draw ? "draw" : "lose");
    const defaultHeadline = outcome === "win" ? "ПЕРЕМОГА!" : outcome === "draw" ? "НІЧИЯ" : "ПОРАЗКА";
    const headline = (outcome === "win" && (!cfg.headline || cfg.headline === "ПЕРЕМОГА"))
      ? "ПЕРЕМОГА!"
      : (cfg.headline || defaultHeadline);
    const subtitle = cfg.subtitle || "";
    const modeLabel = cfg.modeLabel || "";

    const sparksHtml = outcome === "win" ? `
      <div class="pm-win-sparks" aria-hidden="true">
        <span class="pm-spark s1"></span><span class="pm-spark s2"></span>
        <span class="pm-spark s3"></span><span class="pm-spark s4"></span>
        <span class="pm-spark s5"></span><span class="pm-spark s6"></span>
        <span class="pm-spark s7"></span><span class="pm-spark s8"></span>
      </div>
    ` : "";

    const heraldicBannerHtml = `
      <div class="pm-heraldic-banner is-${outcome}">
        <div class="pm-hb-aura" aria-hidden="true"></div>
        ${sparksHtml}
        <div class="pm-hb-emblem">${heraldicBannerSvg(outcome)}</div>
        ${modeLabel ? `<div class="pm-mode-kicker">${esc(modeLabel)}</div>` : ""}
        <h2 class="pm-title" id="pm-headline">${esc(headline)}</h2>
        ${subtitle ? `<div class="pm-sub">${esc(subtitle)}</div>` : ""}
      </div>
    `;

    // Центральна картка рейтингу: ELO (у рейтингу) або Кубки (коли delta !== 0)
    const trRes = cfg.trophyRes || null;
    const trDelta = trRes ? Number(trRes.delta) || 0 : 0;
    const showTrophies = !!(trRes && trDelta !== 0);
    const showElo = !!(cfg.isRanked || typeof cfg.eloDelta === "number");

    const trophyMiniSvg = `<svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v4a6 6 0 0 1-12 0V4zM6 6H3v2a3 3 0 0 0 3 3M18 6h3v2a3 3 0 0 1-3 3M12 14v4M8 20h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

    let ratingHeroHtml = "";
    if (showElo) {
      const eloDelta = Math.round(Number(cfg.eloDelta) || 0);
      const eloAfter = Math.max(100, Math.round(Number(
        cfg.eloAfter != null ? cfg.eloAfter : (p && p.elo != null ? p.elo : 1000)
      )));
      const eloStateCls = eloDelta > 0 ? "pos" : eloDelta < 0 ? "neg" : "flat";
      const eloDeltaTxt = eloDelta > 0 ? `+${eloDelta}` : eloDelta < 0 ? `−${Math.abs(eloDelta)}` : "0";
      const rkLg = (window.DCARD_RANKED && typeof window.DCARD_RANKED.getEloLeague === "function")
        ? window.DCARD_RANKED.getEloLeague(eloAfter)
        : null;
      const eloLgName = (rkLg && rkLg.name) ? rkLg.name : "Рейтингова Ліга";
      const eloColor = (rkLg && rkLg.color) ? rkLg.color : "#d4af37";
      const gBg = uid("pmEloBg");
      const gRm = uid("pmEloRm");
      const fallbackEloSvg = `<svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="${gBg}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#60a5fa"/><stop offset="55%" stop-color="#2563eb"/><stop offset="100%" stop-color="#172554"/></linearGradient><linearGradient id="${gRm}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="100%" stop-color="#cbd5e1"/></linearGradient></defs><path d="M12 2.4L4.5 5.6v5.8c0 5.1 3.2 8.7 7.5 10.2 4.3-1.5 7.5-5.1 7.5-10.2V5.6L12 2.4z" fill="url(#${gBg})" stroke="url(#${gRm})" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 7.2l1.2 2.7 2.9.3-2.2 1.9.7 2.9-2.6-1.5-2.6 1.5.7-2.9-2.2-1.9 2.9-.3z" fill="#fef08a" stroke="#ffffff" stroke-width="0.45" stroke-linejoin="round"/></svg>`;
      const eloIconSvg = (rkLg && rkLg.svg)
        ? (typeof window.uniquifySvgIds === "function" ? window.uniquifySvgIds(rkLg.svg) : rkLg.svg)
        : fallbackEloSvg;
      ratingHeroHtml = `
        <div class="pm-rating-hero is-elo ${eloStateCls}" style="--rk-c:${eloColor}">
          <div class="pm-rh-ico" aria-hidden="true">${eloIconSvg}</div>
          <div class="pm-rh-center">
            <div class="pm-rh-delta-row">
              <b class="pm-rh-delta">${esc(eloDeltaTxt)}</b>
              <span class="pm-rh-unit">ELO</span>
            </div>
            <div class="pm-rh-league">${esc(eloLgName)}</div>
          </div>
          <div class="pm-rh-bal">
            <span>${eloAfter}</span>
            <small>ELO</small>
          </div>
        </div>
      `;
    } else if (showTrophies) {
      const trIsPos = trDelta > 0;
      const trStateCls = trIsPos ? "pos" : "neg";
      const trSign = trIsPos ? "+" : "−";
      const trLeague = (typeof TROPHY_LEAGUES !== "undefined" && Array.isArray(TROPHY_LEAGUES))
        ? (TROPHY_LEAGUES.find(l => curTr >= l.min && curTr <= l.max) || TROPHY_LEAGUES[0])
        : null;
      const trLgName = trLeague ? trLeague.name : "Кубки Олімпу";
      const trColor = trLeague ? trLeague.color : "#d4af37";
      const rawLgIco = (trLeague && typeof trLeague.icon === "function") ? trLeague.icon() : trophyMiniSvg;
      const trIconSvg = (typeof window.uniquifySvgIds === "function") ? window.uniquifySvgIds(rawLgIco) : rawLgIco;
      ratingHeroHtml = `
        <div class="pm-rating-hero is-trophy ${trStateCls}" style="--rk-c:${trColor}">
          <div class="pm-rh-ico" aria-hidden="true">${trIconSvg}</div>
          <div class="pm-rh-center">
            <div class="pm-rh-delta-row">
              <b class="pm-rh-delta">${trSign}${Math.abs(trDelta)}</b>
              <span class="pm-rh-unit">${trophyMiniSvg}</span>
            </div>
            <div class="pm-rh-league">${esc(trLgName)}</div>
          </div>
          <div class="pm-rh-bal">
            <span>${curTr}</span>
            <span class="pm-rh-bal-ico">${trophyMiniSvg}</span>
          </div>
        </div>
      `;
    }

    // Нагороди (жетони): ряд із SVG-жетоном рідкості та жирним +N
    const drops = Array.isArray(cfg.tokenDrops) ? cfg.tokenDrops.filter(d => d && d.amount > 0) : [];
    const dropsHtml = drops.length ? `
      <div class="pm-tokens-row">
        ${drops.map((d, idx) => {
          const r = RARITY_BY_KEY[d.rarity] || RARITIES[0];
          return `
            <div class="pm-tok-pill pm-tok-enter" style="--rc:${r.color};--rb:${r.bright};--rg:${r.glow};--stagger:${110 + idx * 80}ms" title="${r.name} жетон">
              ${tokenSvg(r.key)}
              <div class="pm-tok-val">
                <b>+${d.amount}</b>
                ${d.bonusTag ? `<small>${esc(d.bonusTag)}</small>` : ""}
              </div>
            </div>
          `;
        }).join("")}
      </div>
    ` : "";

    // 3-колонкова компактна статистика бою (коли передано cfg.matchStats)
    const ms = cfg.matchStats && typeof cfg.matchStats === "object" ? cfg.matchStats : null;
    const matchStatsHtml = ms ? `
      <div class="pm-stats-grid" aria-label="Статистика бою">
        <div class="pm-stat-card is-dmg">
          <div class="pm-stat-ico">${battleStatIconSvg("dmg")}</div>
          <b class="pm-stat-val">${Math.max(0, Math.round(Number(ms.dmg) || 0))}</b>
          <span class="pm-stat-lbl">Завдано шкоди</span>
        </div>
        <div class="pm-stat-card is-heal">
          <div class="pm-stat-ico">${battleStatIconSvg("heal")}</div>
          <b class="pm-stat-val">${Math.max(0, Math.round(Number(ms.heal) || 0))}</b>
          <span class="pm-stat-lbl">Відновлено HP</span>
        </div>
        <div class="pm-stat-card is-cards">
          <div class="pm-stat-ico">${battleStatIconSvg("cards")}</div>
          <b class="pm-stat-val">${Math.max(0, Math.round(Number(ms.cards) || 0))}</b>
          <span class="pm-stat-lbl">Зіграно карт</span>
        </div>
      </div>
    ` : "";

    // Кейс (якщо випав): компактна картка = іконка + назва + одна кнопка «Відкрити»
    const caseReward = cfg.campaignCaseReward || null;
    let caseRewardState = caseReward ? "pending" : "none";
    const caseR = caseReward ? (RARITY_BY_KEY[caseReward.caseRarity] || RARITIES[0]) : null;
    const caseRewardHtml = caseReward && caseR ? `
      <div class="pm-case-compact" id="pm-case-reward-box" style="--rc:${caseR.color};--rb:${caseR.bright};--rg:${caseR.glow}">
        <div class="pm-cc-ico">${chestSvg(caseR.key, false)}</div>
        <b class="pm-cc-name">${esc(caseR.caseTitle)}</b>
        <div class="pm-cc-act" id="pm-case-actions">
          <button type="button" class="pm-case-open-btn" id="btn-pm-open-case">Відкрити</button>
        </div>
      </div>
    ` : "";

    const campRewardHtml = cfg.campaignReward ? `
      <div class="pm-camp-compact">
        <span class="pm-cr-ico">${typeof UI_IC !== "undefined" ? UI_IC.crown : ""}</span>
        <b>${esc(cfg.campaignReward.label)}</b>
      </div>
    ` : "";

    const extraTableHtml = cfg.tourTableHtml ? `
      <div class="pm-tour-table-wrap">${cfg.tourTableHtml}</div>
    ` : "";

    const iconMap = {
      exit: `<svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4H6a1.5 1.5 0 0 0-1.5 1.5v13A1.5 1.5 0 0 0 6 20h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M11 12h9.5M17 8.5L20.5 12 17 15.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      eye: `<svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12C5 6.8 8.5 4.5 12 4.5S19 6.8 22 12c-3 5.2-6.5 7.5-10 7.5S5 17.2 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>`,
      play: `<svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true"><polygon points="6,4 20,12 6,20" fill="currentColor"/></svg>`,
      check: `<svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4.5 4.5L19 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      users: `<svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M3 19c0-3 2.7-5 6-5s6 2 6 5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="17" cy="9" r="2.4" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M16.5 14.5c2.2.4 4.5 1.9 4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`
    };

    const isOnlineRematch = !!(cfg.onlineRematch && window.DCARD_NET && window.NET && NET.inGroup);
    const hasPlayAgain = typeof cfg.onPlayAgain === "function";
    let actionsHtml = "";
    let actionsCls = "";
    if (Array.isArray(cfg.actions) && cfg.actions.length) {
      actionsHtml = cfg.actions.map((act, idx) => {
        const variant = act.variant || (idx === cfg.actions.length - 1 ? "primary" : "secondary");
        const ico = act.icon && iconMap[act.icon] ? iconMap[act.icon] : "";
        return `
          <button type="button" class="pm-btn pm-btn-${variant}" id="${esc(act.id || ("btn-pm-act-" + idx))}" data-pm-act="${idx}">
            ${ico}<span>${esc(act.label)}</span>
          </button>
        `;
      }).join("");
    } else if (isOnlineRematch) {
      actionsCls = "is-online-stack";
      actionsHtml = `
        <button type="button" class="pm-btn pm-btn-primary pm-rematch-btn" id="btn-pm-rematch">
          ${iconMap.play}<span id="pm-rematch-lbl">Грати ще</span>
        </button>
        <div class="pm-sub-actions">
          <button type="button" class="pm-btn pm-btn-secondary" id="btn-pm-lobby">
            ${iconMap.users}<span>В лобі</span>
          </button>
          <button type="button" class="pm-btn pm-btn-ghost-danger" id="btn-pm-leave">
            ${iconMap.exit}<span>Покинути групу</span>
          </button>
        </div>
      `;
    } else if (hasPlayAgain) {
      actionsCls = "is-dual-stack";
      actionsHtml = `
        <button type="button" class="pm-btn pm-btn-primary pm-btn-full" id="btn-pm-play-again">
          ${iconMap.play}<span>${esc(cfg.playAgainLabel || "ГРАТИ ЩЕ")}</span>
        </button>
        <button type="button" class="pm-btn pm-btn-secondary pm-btn-full" id="btn-pm-exit">
          ${iconMap.exit}<span>В ГОЛОВНЕ МЕНЮ</span>
        </button>
      `;
    } else {
      actionsHtml = `
        <button type="button" class="pm-btn pm-btn-primary pm-btn-full" id="btn-pm-exit">
          ${iconMap.exit}<span>В ГОЛОВНЕ МЕНЮ</span>
        </button>
      `;
    }

    ov.className = `pm-ov open pm-state-${outcome}`;
    ov.setAttribute("aria-hidden", "false");
    ov.innerHTML = `
      <div class="pm-backdrop" aria-hidden="true"></div>
      <div class="pm-card pm-compact-card" role="dialog" aria-modal="true" aria-labelledby="pm-headline">
        <div class="pm-top-glow" aria-hidden="true"></div>
        ${heraldicBannerHtml}
        <div class="pm-report">
          ${ratingHeroHtml}
          ${dropsHtml}
          ${matchStatsHtml}
          ${caseRewardHtml}
          ${campRewardHtml}
          ${extraTableHtml}
          <div class="pm-actions ${actionsCls}">
            ${actionsHtml}
          </div>
        </div>
      </div>
    `;

    ov.onclick = (ev) => { ev.stopPropagation(); };

    const openCaseBtn = document.getElementById("btn-pm-open-case");
    if (openCaseBtn && caseReward && caseR) {
      openCaseBtn.onclick = () => {
        if (caseRewardState !== "pending") return;
        caseRewardState = "opened";
        openCaseFromInventory(caseR.key, {
          onDone: () => {
            const acts = document.getElementById("pm-case-actions");
            if (acts) acts.innerHTML = `<span class="pm-case-done-pill">${iconMap.check} Відкрито</span>`;
          }
        });
      };
    }

    if (Array.isArray(cfg.actions) && cfg.actions.length) {
      ov.querySelectorAll("[data-pm-act]").forEach(btn => {
        const idx = parseInt(btn.getAttribute("data-pm-act"), 10);
        const act = cfg.actions[idx];
        if (!act) return;
        btn.onclick = () => {
          if (typeof snd === "function") snd("swap");
          if (act.keepOpen !== true) closePostMatchModal();
          if (typeof act.onClick === "function") act.onClick();
        };
      });
    } else if (isOnlineRematch) {
      const rmBtn = document.getElementById("btn-pm-rematch");
      const rmLbl = document.getElementById("pm-rematch-lbl");
      const lobbyBtn = document.getElementById("btn-pm-lobby");
      const leaveBtn = document.getElementById("btn-pm-leave");

      const paintRematch = (st) => {
        if (!rmBtn || !rmLbl || !st) return;
        const cntTxt = st.totalHumans > 0 ? ` (${st.readyCount}/${st.totalHumans})` : "";
        rmBtn.classList.toggle("is-voted", !!st.myVoted);
        if (st.myVoted) {
          rmLbl.textContent = `Готовий${cntTxt}`;
        } else if (st.isHost && st.canHostStart && st.readyCount > 0) {
          rmLbl.textContent = `Почати гру${cntTxt}`;
        } else {
          rmLbl.textContent = `Грати ще${cntTxt}`;
        }
      };

      paintRematch(window.DCARD_NET.getRematchState());
      _pmRematchListener = (ev) => paintRematch(ev.detail);
      window.addEventListener("dcard:rematch-state", _pmRematchListener);

      if (rmBtn) {
        rmBtn.onclick = () => {
          const st = window.DCARD_NET.getRematchState();
          if (st.isHost && st.canHostStart && !st.myVoted && st.totalHumans > 1 && st.readyCount === st.totalHumans - 1) {
            window.DCARD_NET.toggleRematchVote();
            return;
          }
          window.DCARD_NET.toggleRematchVote();
        };
      }
      if (lobbyBtn) {
        lobbyBtn.onclick = () => {
          if (typeof snd === "function") snd("swap");
          closePostMatchModal();
          if (typeof cfg.onReturnToLobby === "function") cfg.onReturnToLobby();
          else if (window.DCARD_NET) window.DCARD_NET.returnToRoomLobby(false);
        };
      }
      if (leaveBtn) {
        leaveBtn.onclick = () => {
          if (typeof snd === "function") snd("swap");
          closePostMatchModal();
          if (typeof cfg.onExit === "function") cfg.onExit();
          else if (window.DCARD_NET) window.DCARD_NET.leaveRoom(true);
        };
      }
    } else {
      const playAgainBtn = document.getElementById("btn-pm-play-again");
      if (playAgainBtn && hasPlayAgain) {
        playAgainBtn.onclick = () => {
          if (typeof snd === "function") snd("swap");
          closePostMatchModal();
          cfg.onPlayAgain();
        };
      }
      const exitBtn = document.getElementById("btn-pm-exit");
      if (exitBtn) {
        exitBtn.onclick = () => {
          if (typeof snd === "function") snd("swap");
          closePostMatchModal();
          if (typeof cfg.onExit === "function") {
            cfg.onExit();
          } else if (typeof window.showMenu === "function") {
            window.showMenu();
          }
        };
      }
    }

    if (typeof window.syncBattleChrome === "function") window.syncBattleChrome();
  }

  function closePostMatchModal() {
    if (_pmRematchListener) {
      window.removeEventListener("dcard:rematch-state", _pmRematchListener);
      _pmRematchListener = null;
    }
    const ov = document.getElementById("postmatch-ov");
    if (!ov) return;
    ov.classList.remove("open");
    ov.setAttribute("aria-hidden", "true");
    ov.innerHTML = "";
  }

  // ===== 8. ВІТРИНА ДНЯ (24-ГОДИННА РОТАЦІЯ ЗА ПОТОЧНОЮ ДАТОЮ) =====

  function getTodayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function getDailyShowcaseItems() {
    const dateKey = getTodayKey();
    const rng = mulberry32(hashString("DCARD_DAILY_MARKET_V2_" + dateKey));

    const slotPools = [
      ["common", "rare"],
      ["rare", "epic"],
      ["epic", "mythic"],
      ["mythic", "legendary"]
    ];
    const picked = [];
    const usedIds = new Set();

    slotPools.forEach((rarPool, idx) => {
      const chosenRar = rarPool[Math.floor(rng() * rarPool.length)];
      let candidates = MARKET_ITEMS.filter(it => it.rarity === chosenRar && !usedIds.has(it.id));
      if (!candidates.length) {
        candidates = MARKET_ITEMS.filter(it => rarPool.includes(it.rarity) && !usedIds.has(it.id));
      }
      if (candidates.length) {
        const item = candidates[Math.floor(rng() * candidates.length)];
        usedIds.add(item.id);
        const r = RARITY_BY_KEY[item.rarity] || RARITIES[0];
        const multStep = 2.2 + Math.floor(rng() * 7) * 0.05;
        const rawPrice = r.key === "epic"
          ? 115
          : r.key === "legendary"
            ? Math.round(r.caseCost * (2.2 + (idx % 2) * 0.2))
            : Math.round((r.caseCost * multStep) / 5) * 5;
        picked.push({
          slot: idx + 1,
          item,
          rarityKey: r.key,
          price: Math.max(r.directPrice - 10, rawPrice)
        });
      }
    });

    return { dateKey, slots: picked };
  }

  function getCountdownToMidnight() {
    const now = new Date();
    const next = new Date(now);
    next.setHours(24, 0, 0, 0);
    const diffSec = Math.max(0, Math.floor((next.getTime() - now.getTime()) / 1000));
    const hh = String(Math.floor(diffSec / 3600)).padStart(2, "0");
    const mm = String(Math.floor((diffSec % 3600) / 60)).padStart(2, "0");
    const ss = String(diffSec % 60).padStart(2, "0");
    return `${hh}:${mm}:${ss}`;
  }

  // ===== 9. ЛОГІКА ВІДКРИТТЯ КЕЙСУ ТА ЗАХИСТ ВІД ДУБЛІКАТІВ =====

  function rollCaseDrop(caseRarityKey) {
    const caseDef = RARITY_BY_KEY[caseRarityKey] || RARITIES[0];
    const roll = Math.random() * 100;
    let acc = 0;
    let dropRarityKey = caseDef.odds[0].rarity;
    for (const o of caseDef.odds) {
      acc += o.pct;
      if (roll < acc) {
        dropRarityKey = o.rarity;
        break;
      }
    }
    const pool = MARKET_ITEMS.filter(it => it.rarity === dropRarityKey);
    const item = pool[Math.floor(Math.random() * pool.length)] || MARKET_ITEMS[0];
    return { caseDef, dropRarityKey, item };
  }

  function getCasePool(caseRarityKey) {
    const caseDef = RARITY_BY_KEY[caseRarityKey] || RARITIES[0];
    return caseDef.odds.map(o => ({
      rarity: RARITY_BY_KEY[o.rarity],
      pct: o.pct,
      items: MARKET_ITEMS.filter(it => it.rarity === o.rarity)
    }));
  }

  function resolveDropAndPersist(caseDef) {
    const p = ensureProfileEconomy();
    const { dropRarityKey, item } = rollCaseDrop(caseDef.key);
    const isDuplicate = p.ownedCosmetics.includes(item.id);
    let refundAmt = 0;

    if (isDuplicate) {
      refundAmt = Math.max(1, Math.round(caseDef.caseCost * 0.4));
      p.tokens[caseDef.key] = (p.tokens[caseDef.key] || 0) + refundAmt;
    } else {
      p.ownedCosmetics.push(item.id);
    }

    if (typeof saveProfile === "function") saveProfile();
    return { caseDef, dropRarityKey, item, isDuplicate, refundAmt };
  }

  // ===== 10. КАРТКА «РИНОК» ДЛЯ ГОЛОВНОГО МЕНЮ =====

  function buildMarketMenuCardHtml() {
    const tk = getTokens();
    const invTotal = getTotalInventoryCases();
    const affordable = canAffordAnyCase();

    const tokenStrip = RARITIES.map(r => `
      <span class="mkt-mini-tok" style="--rc:${r.color};--rb:${r.bright}" title="${r.name}: ${tk[r.key] || 0} (Кейс: ${r.caseCost})">
        ${tokenSvg(r.key, "xs")}
        <b>${tk[r.key] || 0}</b>
      </span>
    `).join("");

    const marketBgParticles = `
      <div class="market-fx-bg" aria-hidden="true">
        <div class="mkfx-orb o1"></div>
        <div class="mkfx-orb o2"></div>
        <svg class="mkfx-grid-svg" viewBox="0 0 240 280" preserveAspectRatio="none">
          <path class="mkfx-arc" d="M16 62 Q 120 14 224 68"/>
          <path class="mkfx-arc" d="M16 218 Q 120 172 224 224"/>
          <circle class="mkfx-pt" cx="44" cy="54" r="3"/>
          <circle class="mkfx-pt" cx="196" cy="60" r="3"/>
          <circle class="mkfx-pt" cx="56" cy="208" r="2.8"/>
          <circle class="mkfx-pt" cx="184" cy="210" r="3.2"/>
        </svg>
      </div>
    `;

    const beaconText = invTotal > 0 ? `У ТЕБЕ ${invTotal} КЕЙС${invTotal === 1 ? "" : invTotal < 5 ? "И" : "ІВ"}` : "КЕЙС ДОСТУПНИЙ";

    return `
      <div class="fan-artifact-card market-artifact fan-p6 ${affordable ? "can-open-case" : ""}" id="card-market-mode" role="button" tabindex="0" data-rot="0" data-dot-col="#2dd4bf">
        <div class="fac-inner-frame"></div>
        <div class="fac-corner-rune tl">${alchemyIconSvg()}</div>
        <div class="fac-corner-rune tr">VI</div>
        <div class="sc-sheen"></div>
        ${marketBgParticles}

        ${affordable ? `<div class="mkt-ready-beacon" title="Доступний кейс для відкриття!"><i></i><span>${beaconText}</span></div>` : ""}

        <div class="fac-content">
          <div class="sc-badge market-badge"><i class="mkt-badge-dot"></i> СКАРБНИЦЯ</div>

          <div class="fac-art-medallion market-emblem">
            <div class="fac-ring-orbit"></div>
            ${marketEmblemSvg("mkt-medallion-svg")}
          </div>

          <div class="fac-title-block">
            <div class="fac-title">РИНОК</div>
            <div class="fac-divider market-div"></div>
            <div class="fac-desc">Кейси 5 рідкостей, 270+ скінів, Вітрина дня та Алхімія</div>
          </div>

          <div class="fac-bottom-controls">
            <div class="market-tokens-preview" aria-label="Баланс жетонів">
              ${tokenStrip}
            </div>
            <button type="button" class="showcase-cta-btn market-cta" id="btn-market-open">
              ${showcaseIconSvg()} ВІДКРИТИ РИНОК
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // ===== 11. ПОВНОЕКРАННЕ ВІКНО «РИНОК» ТА ЕПІЧНА 3-ЕТАПНА АНІМАЦІЯ КЕЙСІВ =====

  let selectedOffer = 0;
  let _activeTab = "cases";
  let _dailyTimerId = null;
  let _isOpeningCase = false;

  function clearDailyTimer() {
    if (_dailyTimerId) {
      clearInterval(_dailyTimerId);
      _dailyTimerId = null;
    }
  }

  function getMarketOverlay() {
    let ov = document.getElementById("market-ov");
    if (!ov) {
      ov = document.createElement("div");
      ov.id = "market-ov";
      ov.setAttribute("aria-hidden", "true");
      document.body.appendChild(ov);
    }
    return ov;
  }

  function getCaseOpenOverlay() {
    let ov = document.getElementById("case-open-ov");
    if (!ov) {
      ov = document.createElement("div");
      ov.id = "case-open-ov";
      ov.className = "case-open-ov";
      ov.setAttribute("aria-hidden", "true");
      document.body.appendChild(ov);
    }
    return ov;
  }

  function getMarketSubmodal() {
    let sub = document.getElementById("mkt-submodal");
    if (!sub) {
      sub = document.createElement("div");
      sub.id = "mkt-submodal";
      sub.className = "mkt-submodal";
      sub.setAttribute("aria-hidden", "true");
      document.body.appendChild(sub);
    } else if (sub.parentElement !== document.body) {
      document.body.appendChild(sub);
    }
    return sub;
  }

  let _mktHeaderCleanup = null;

  function clearMarketHeaderBinding() {
    if (typeof _mktHeaderCleanup === "function") {
      try { _mktHeaderCleanup(); } catch {}
    }
    _mktHeaderCleanup = null;
  }

  function bindMarketCollapsible(ov) {
    clearMarketHeaderBinding();
    const headEl = document.getElementById("mkt-head");
    if (!ov || !headEl) return;
    if (typeof window.DCARD_bindCollapsibleHeader === "function") {
      _mktHeaderCleanup = window.DCARD_bindCollapsibleHeader(ov, headEl, { collapseAt: 40, expandAt: 15 });
      return;
    }
    let raf = 0;
    const sync = () => {
      raf = 0;
      const y = ov.scrollTop || 0;
      if (y > 40) headEl.classList.add("is-collapsed");
      else if (y < 15) headEl.classList.remove("is-collapsed");
    };
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(sync);
    };
    ov.addEventListener("scroll", onScroll, { passive: true });
    _mktHeaderCleanup = () => {
      ov.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }

  function openMarketModal(initialTab = "cases") {
    ensureProfileEconomy();
    _activeTab = initialTab || _activeTab || "cases";
    const ov = getMarketOverlay();
    ov.classList.add("open");
    ov.setAttribute("aria-hidden", "false");
    ov.scrollTop = 0;
    if (typeof snd === "function") snd("swap");
    renderMarketModal();
  }

  function closeMarketModal() {
    if (_isOpeningCase) return;
    clearDailyTimer();
    clearMarketHeaderBinding();
    closeSubmodal();
    const ov = document.getElementById("market-ov");
    if (!ov) return;
    ov.classList.remove("open");
    ov.setAttribute("aria-hidden", "true");
    if (typeof snd === "function") snd("throw");
    if (typeof renderBentoHub === "function" && document.getElementById("ov")?.style.display !== "none" && !window.TOUR) {
      renderBentoHub("");
    }
  }

  function renderTopBalanceBarHtml() {
    const p = ensureProfileEconomy();
    const tk = getTokens();
    const trophies = p ? (Number(p.trophies) || 0) : 0;
    const tokenPills = RARITIES.map(r => `
      <div class="mkt-bal-pill" style="--rc:${r.color};--rb:${r.bright}" title="${r.name} жетон">
        ${tokenSvg(r.key, "sm")}
        <span>${tk[r.key] || 0}</span>
      </div>
    `).join("");

    return `
      <div class="mkt-topbar">
        <div class="mkt-top-left">
          <svg class="mkt-brazier" viewBox="0 0 32 44" aria-hidden="true">
            <path fill="#ff923b" d="M7 23Q3 16 11 9L11 15Q18 9 15 0Q25 9 21 16L25 12Q29 21 22 23Z"/>
            <path fill="#fff1a2" d="M12 22Q10 18 17 11L21 22Z"/>
            <path fill="#94603b" stroke="#ebc07a" d="M3 23H29L21 30H11ZM13 30H19L22 42H10Z"/>
          </svg>
          <div>
            <div class="mkt-top-title">Агора Олімпу</div>
            <div class="mkt-top-sub">Ринок артефактів</div>
          </div>
        </div>
        <div class="mkt-bal-strip">
          <div class="mkt-bal-pill mkt-bal-trophy" title="Баланс кубків">
            ${typeof UI_IC !== "undefined" ? UI_IC.trophy : ""}
            <span>${trophies}</span>
          </div>
          ${tokenPills}
        </div>
        <button type="button" class="mkt-back-btn" id="btn-mkt-close" title="Повернутись у головне меню (Esc)">
          <svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <span>У меню</span>
        </button>
      </div>
    `;
  }

  function treasuryArt(r) {
    const id = uid("vault");
    const [light, panel, shadow, edge, metal, patina, glow] = {
      common:    ["#c2cf80", "#62733a", "#202c19", "#f5e59b", "#9d9954", "#494126", "#90ef81"],
      rare:      ["#83e9ff", "#146da0", "#0c2348", "#ffe5ae", "#c18a52", "#513225", "#65dfff"],
      epic:      ["#e6a6ff", "#733499", "#271439", "#ffe4ff", "#a67ac1", "#412654", "#eb80ff"],
      mythic:    ["#9d8582", "#482f32", "#190f17", "#ffc599", "#aa553c", "#46252a", "#ff6021"],
      legendary: ["#fffef2", "#f2dca3", "#947043", "#ffffce", "#edb13b", "#814313", "#ffdc58"]
    }[r.key];
    const trim = `url(#${id}trim)`;
    const enamel = `url(#${id}panel)`;
    const sun = r.key === "legendary";
    const arcane = r.key === "epic";
    const iron = r.key === "mythic";
    const gradient = (name, colors) => `<linearGradient id="${id}${name}" x2="0" y2="1">
      ${colors.map((color, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`).join("")}
    </linearGradient>`;

    // Орнамент у локальних координатах передньої панелі.
    let ornament;
    if (r.key === "rare") {
      ornament = `<path fill="#75e9f8" stroke="#073e69" stroke-width="1.5" d="M0 23C4 1 31 -5 34 11C36 22 20 23 22 13Q25 17 28 13C26 3 10 15 21 23C38 35 44 0 66 3C84 5 77 25 67 19Q61 15 68 11C67 16 74 14 70 10C58 3 53 38 24 33Q9 31 10 19Z"/>`;
    } else if (arcane) {
      ornament = `<path fill="none" stroke="#f3bcff" stroke-width="1.7" d="M0 17L19 1L39 17L59 1L78 17L59 33L39 17L19 33Z M0 3L39 33L78 3M0 31L39 1L78 31"/>`;
    } else if (iron) {
      const cracks = "M1 3L14 19L24 21L31 33M14 19L9 32M24 21L42 12L51 20L66 15L77 1M42 12L37 0M51 20L48 25L56 34M66 15L77 25";
      ornament = `<path d="${cracks}" stroke="#ff3900" stroke-width="5" opacity=".58" fill="none"/>
        <path d="${cracks}" stroke="#ffb24b" stroke-width="1.8" fill="none"/>`;
    } else {
      const twig = `<path d="M40 32Q13 27 3 2Q6 24 40 34ZM13 20Q0 20 0 10Q9 11 13 20ZM23 27Q8 31 6 22Q17 21 23 27ZM35 32Q23 38 17 31Q25 28 35 32ZM16 19Q7 9 13 1Q20 7 16 19ZM25 26Q16 17 21 9Q28 13 25 26ZM36 31Q25 25 29 17Q37 20 36 31Z"/>`;
      ornament = `<g fill="${trim}" stroke="${patina}">${twig}<g transform="translate(78 0) scale(-1 1)">${twig}</g></g>`;
    }

    let lock;
    if (sun) {
      lock = `${Array.from({length: 12}, (_, i) => `<path transform="rotate(${30 * i})" d="M-4 -11L0 -23L4 -11Z" fill="${trim}" stroke="${patina}"/>`).join("")}
        <circle r="13" fill="${trim}" stroke="${patina}"/><circle r="9" fill="url(#${id}stone)" stroke="#fff5af"/>`;
    } else if (iron || arcane) {
      lock = `<path d="M0 -23L16 -9V10L0 23L-16 10V-9Z" fill="${trim}" stroke="${patina}" stroke-width="2"/>
        <path d="M0 -16L10 -6V7L0 16L-10 7V-6Z" fill="${iron ? "#f22e0b" : "#ab36eb"}" stroke="${shadow}" stroke-width="2"/>
        <path d="M0 -15L10 -6L4 -3L0 10L-5 -3L-10 -6Z" fill="${glow}"/>
        <path d="M0 -11L4 -3L0 6L-4 -3Z" fill="#fff3cd"/>`;
    } else {
      lock = `<circle r="17" fill="${trim}" stroke="${patina}" stroke-width="2"/>
        <circle r="12" stroke="${patina}" stroke-width="2" fill="${r.key === "rare" ? `url(#${id}stone)` : metal}"/>
        ${r.key === "common" ? '<path fill="#191b10" d="M-2 0a4 4 0 1 1 4 0L4 8H-4Z"/>' : '<circle cx="-4" cy="-5" r="3" fill="white"/>'}`;
    }

    const arch = `<path d="M-25 0C-25 -56 25 -47 25 13L16 11C16 -34 -20 -44 -20 2Z" fill="${trim}" stroke="${patina}" stroke-width="1.6"/>
      <path d="M-22 -12C-16 -48 20 -35 22 7" stroke="${edge}" fill="none" stroke-width="1.6"/>`;
    const foot = `<path d="M-5 0H5L6 46L10 56L0 60L-10 56L-6 46Z" fill="${trim}" stroke="${patina}" stroke-width="2"/>
      <path d="M-3 5V45L-7 54M-6 47L5 47" stroke="${edge}" fill="none"/>`;
    return `<svg class="vault-art" viewBox="0 0 216 164" aria-hidden="true" stroke-linejoin="round">
      <defs>
        ${gradient("trim", [edge, metal, patina, metal, edge, metal])}
        ${gradient("panel", [shadow, panel, panel, shadow])}
        ${gradient("lid", [panel, light, panel, shadow])}
        <radialGradient id="${id}stone" cx=".34" cy=".28" r=".76">
          <stop stop-color="white"/><stop offset=".4" stop-color="${glow}"/><stop offset="1" stop-color="${sun ? patina : shadow}"/>
        </radialGradient>
        <radialGradient id="${id}halo"><stop stop-color="${glow}"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>
      </defs>
      <ellipse cx="108" cy="77" rx="108" ry="77" fill="url(#${id}halo)" opacity=".72"/>
      <ellipse cx="108" cy="138" rx="87" ry="13" fill="#04030a" opacity=".55"/>
      <g fill="${sun ? edge : glow}">
        ${[[18,49],[73,15],[197,84],[192,29],[16,111],[110,9],[203,60]].map(([x,y], i) =>
          `<path transform="translate(${x} ${y}) scale(${sun && i < 4 ? 1 : .32})" d="M0 -10L1 -1L8 0L1 1L0 10L-1 1L-8 0L-1 -1Z"/>`).join("")}
      </g>
      <path d="M30 72L80 86L183 69V123L80 146L30 127Z" fill="${enamel}" stroke="#120f16" stroke-width="4"/>
      <path d="M30 72L80 86V146L30 127Z" fill="#080716" opacity=".53"/>
      <g transform="translate(55 105) skewY(17) scale(.75 1)">
        <circle r="12" stroke="${patina}" stroke-width="6" fill="none"/>
        <circle r="12" stroke="${metal}" stroke-width="3" fill="none"/>
        <circle cy="-11" r="5" fill="${trim}"/>
      </g>
      <g transform="translate(92 100) skewY(-11)">${ornament}</g>
      <path d="M29 118L80 137L184 114V123L80 146L29 127Z" fill="${trim}" stroke="${patina}" stroke-width="2"/>
      <g transform="translate(30 73) scale(.8 1)">${foot}</g>
      <g transform="translate(80 88)">${foot}</g>
      <g transform="translate(183 68)">${foot}</g>
      <path d="M29 72L135 55L185 69L80 90Z" fill="#16101c" stroke="${metal}" stroke-width="4"/>
      <g class="vault-lid">
        <path d="M30 73C30 49 40 35 51 35L154 20Q184 18 183 68L80 86Z" fill="url(#${id}lid)" stroke="#19131d" stroke-width="3"/>
        <path d="M30 73C30 17 80 26 80 86Z" fill="${enamel}" stroke="${patina}"/>
        <g transform="translate(70 39) skewY(-9) skewX(21) scale(1 .93)">${ornament}</g>
        <g transform="translate(55 73)">${arch}</g>
        <path d="M144 22L155 20Q184 18 183 65L174 66Q173 26 144 22Z" fill="${trim}" stroke="${patina}" stroke-width="1.6"/>
        <path d="M154 22Q179 25 180 62" fill="none" stroke="${edge}" stroke-width="1.6"/>
        <path d="M26 66L80 81L188 63V70L80 89L26 73Z" fill="${trim}" stroke="#1b1214" stroke-width="2"/>
        <path d="M27 73L80 89L187 70" fill="none" stroke="${patina}" stroke-width="3"/>
        <path d="M80 83L186 65" stroke="${edge}" stroke-width="2"/>
        ${arcane ? `<g stroke="#f7baff" fill="none" opacity=".85"><path d="M9 97C-3 34 176 162 203 65M20 54C43 -49 132 142 191 27"/></g>` : ""}
        <g transform="translate(133 79) skewY(-9) scale(.92 1)">${lock}</g>
      </g>
      <path class="vault-seam" d="M27 73L80 89L187 70" stroke="currentColor" stroke-width="3" fill="none" opacity="0"/>
    </svg>`;
  }

  function renderCasesTabHtml() {
    const tk = getTokens();
    const inv = getCaseInventory();
    const invTotal = getTotalInventoryCases();

    const invBannerHtml = invTotal > 0 ? `
      <div class="mkt-inv-banner">
        <div class="mkt-inv-title">
          ${showcaseIconSvg()}
          <div>
            <b>ІНВЕНТАР КЕЙСІВ (${invTotal} шт.)</b>
            <span>Трофейні скрині з «Дороги Олімпу» та «Шляху Арен» — відкривай безкоштовно!</span>
          </div>
        </div>
        <div class="mkt-inv-chips">
          ${RARITIES.filter(r => (inv[r.key] || 0) > 0).map(r => `
            <button type="button" class="mkt-inv-open-chip" data-case-inv="${r.key}" style="--rc:${r.color};--rb:${r.bright};--rg:${r.glow}">
              ${chestSvg(r.key, false, "mini-ch")}
              <span>${r.caseTitle} <b>×${inv[r.key]}</b></span>
            </button>
          `).join("")}
        </div>
      </div>
    ` : "";

    return `
      <div class="mkt-pane-head">
        <div>
          <h3>КЕЙСИ СКАРБНИЦІ</h3>
          <p>Відкривай скрині за жетони або з інвентарю. Кожна рідкість містить 54 унікальні скіни (6 категорій). За дублікат — +40% жетонів.</p>
        </div>
      </div>
      ${invBannerHtml}
      <div class="mkt-cases-grid">
        ${RARITIES.map(r => {
          const bal = tk[r.key] || 0;
          const invCnt = inv[r.key] || 0;
          const canBuy = bal >= r.caseCost;
          const pctFill = Math.min(100, Math.round((bal / r.caseCost) * 100));
          const oddsHtml = r.odds.map(o => {
            const or = RARITY_BY_KEY[o.rarity];
            return `<span class="mkt-odd-chip" style="--oc:${or.bright}">${o.pct}% ${or.name}</span>`;
          }).join("");

          return `
            <div class="mkt-case-card mkt-case-${r.key} ${(canBuy || invCnt > 0) ? "is-ready" : ""}" style="--rc:${r.color};--rb:${r.bright};--rd:${r.dark};--rdb:${r.bgBot || "#0d1520"};--rg:${r.glow}">
              ${caseMeanderPatternSvg(r)}
              <div class="mkt-case-inner-frame" aria-hidden="true"></div>
              <span class="mkt-case-corner tl" aria-hidden="true"></span>
              <span class="mkt-case-corner tr" aria-hidden="true"></span>
              <span class="mkt-case-corner bl" aria-hidden="true"></span>
              <span class="mkt-case-corner br" aria-hidden="true"></span>
              <div class="mkt-case-top-row">
                <div class="mkt-case-rar-tag">${r.name}</div>
                ${invCnt > 0 ? `<div class="mkt-case-inv-badge">У тебе: ${invCnt}</div>` : ""}
              </div>
              <div class="mkt-case-art">
                <span class="mkt-case-aura" aria-hidden="true"></span>
                ${treasuryArt(r)}
              </div>
              <div class="mkt-case-name">${r.caseTitle}</div>
              <div class="mkt-case-sub">${r.caseSub}</div>
              <div class="mkt-case-odds">${oddsHtml}</div>
              <div class="mkt-case-prog">
                <div class="mkt-case-prog-bar"><i style="width:${pctFill}%"></i></div>
                <span class="mkt-case-prog-val">${tokenSvg(r.key, "xs")}<b>${bal} / ${r.caseCost}</b></span>
              </div>
              <div class="mkt-case-btns">
                <button type="button" class="mkt-sec-btn" data-case-inspect="${r.key}">
                  <svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12C5 6.8 8.5 4.5 12 4.5S19 6.8 22 12c-3 5.2-6.5 7.5-10 7.5S5 17.2 2 12z" fill="none" stroke="currentColor" stroke-width="1.9"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>
                  <span>Вміст кейсу</span>
                </button>
                ${invCnt > 0
                  ? `<button type="button" class="mkt-buy-btn ready is-inv-btn" data-case-inv="${r.key}">
                      ${showcaseIconSvg()}
                      <span>ВІДКРИТИ КЕЙС (×${invCnt})</span>
                    </button>`
                  : `<button type="button" class="mkt-buy-btn ${canBuy ? "ready" : "disabled"}" data-case-buy="${r.key}" ${canBuy ? "" : "disabled"}>
                      ${canBuy ? tokenSvg(r.key, "xs") : lockSvg()}
                      <span>ВІДКРИТИ КЕЙС · ${r.caseCost}</span>
                    </button>`
                }
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;
  }

  function renderDailyTabHtml() {
    const tk = getTokens();
    const { slots } = getDailyShowcaseItems();
    return `
      <div class="mkt-pane-head">
        <div>
          <h3>Вітрина дня</h3>
        </div>
        <div class="mkt-daily-timer">
          <svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7v5l3.5 2.2" fill="none" stroke="#fde047" stroke-width="2" stroke-linecap="round"/></svg>
          <span>Оновлення через <b id="mkt-daily-cd">${getCountdownToMidnight()}</b></span>
        </div>
      </div>
      <div class="agora">
        <div class="agora-list" role="group" aria-label="Предмети вітрини">
          ${slots.map(({item,rarityKey,price},index) => {
            const r = RARITY_BY_KEY[rarityKey] || RARITIES[0];
            return `<button type="button" data-display="${index}" aria-label="${esc(item.name)} · ${isOwned(item.id) ? "У колекції" : price+" жет."}" aria-pressed="${index === selectedOffer}" style="--rc:${r.color};--rb:${r.bright}">
              <span class="agora-mini">${renderItemPreviewHtml(item,"sm")}</span>
              <span class="agora-label"><small>${CAT_LABELS[item.type]}</small>${esc(item.name)}</span>
              <span class="agora-price">${isOwned(item.id) ? "Є" : tokenSvg(r.key,"xs")+price}</span>
            </button>`;
          }).join("")}
        </div>
        <div class="mkt-daily-grid" aria-live="polite">
        ${slots.map((s,index) => {
          const it = s.item;
          const r = RARITY_BY_KEY[s.rarityKey] || RARITIES[0];
          const owned = isOwned(it.id);
          const bal = tk[r.key] || 0;
          const canBuy = !owned && bal >= s.price;
          return `
            <div ${index !== selectedOffer ? "hidden" : ""} data-kind="${it.type}" class="mkt-daily-card ${owned ? "is-owned" : ""}" style="--rc:${r.color};--rb:${r.bright};--rd:${r.dark};--rg:${r.glow}">
              <div class="display-caption">Перегляд</div>
              <div class="mkt-dc-top">
                <span class="mkt-dc-rar">${r.name}</span>
                <span class="mkt-dc-cat">${CAT_LABELS[it.type] || ""}</span>
              </div>
              <div class="mkt-dc-preview">
                ${it.type === "title" ? `<strong class="agora-name">${esc(PROFILE.name || "ТИ")}</strong>` : ""}
                ${renderItemPreviewHtml(it, "lg")}
                ${it.type === "profileBanner" ? `<div class="agora-player">${window.uniquifySvgIds(AV_SVG[PROFILE.crest] || AV_SVG[0])}<strong>${esc(PROFILE.name || "ТИ")}</strong></div>` : ""}
              </div>
              <div class="mkt-dc-name">${esc(it.name)}</div>
              <div class="mkt-dc-desc">${esc(it.desc)}</div>
              <div class="mkt-dc-foot">
                ${owned
                  ? `<button type="button" class="mkt-owned-btn" data-quick-equip="${it.id}">
                      <svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                      У колекції · Одягнути
                    </button>`
                  : `<span class="agora-cost" title="${r.name}">${tokenSvg(r.key,"sm")}${s.price}</span>
                    <button type="button" class="mkt-buy-btn ${canBuy ? "ready" : "disabled"}" data-daily-buy="${it.id}" data-daily-rar="${r.key}" data-daily-price="${s.price}" ${canBuy ? "" : "disabled"}>
                      <span>${canBuy ? "Придбати" : "Бракує "+(s.price-bal)}</span>
                    </button>`
                }
              </div>
            </div>
          `;
        }).join("")}
        </div>
      </div>
    `;
  }

  function renderAlchemyTabHtml() {
    const tk = getTokens();
    return `
      <div class="mkt-pane-head">
        <div>
          <h3>ОБМІННИК · АЛХІМІЯ ЖЕТОНІВ</h3>
          <p>Ліворуч — витрати, праворуч — скільки жетонів отримаєш за один обмін.</p>
        </div>
      </div>
      <div class="mkt-alchemy-list">
        ${ALCHEMY_RECIPES.map(rec => {
          const rf = RARITY_BY_KEY[rec.from];
          const rt = RARITY_BY_KEY[rec.to];
          const have = tk[rec.from] || 0;
          const canCraft = have >= rec.fromAmt;
          const pct = Math.min(100, Math.round((have / rec.fromAmt) * 100));
          return `
            <div class="mkt-alch-card ${canCraft ? "is-ready" : ""}" style="--rf:${rf.bright};--rt:${rt.bright};--rtg:${rt.glow}">
              <div class="mkt-alch-side from">
                <div class="mkt-alch-tok">${tokenSvg(rf.key, "lg")}</div>
                <div class="mkt-alch-meta">
                  <b>${rec.fromAmt}</b>
                  <span>${rf.pluralGen}</span>
                  <small class="mkt-alch-have ${canCraft ? "ok" : ""}">Є ${have}</small>
                </div>
              </div>
              <div class="mkt-alch-mid">
                <div class="mkt-alch-title">${rec.title}</div>
                <div class="mkt-alch-arrow">
                  <svg viewBox="0 0 64 20" aria-hidden="true">
                    <path d="M4 10h50M46 4l8 6-8 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </div>
                <div class="mkt-alch-prog"><i style="width:${pct}%"></i></div>
              </div>
              <div class="mkt-alch-side to">
                <div class="mkt-alch-tok">${tokenSvg(rt.key, "lg")}</div>
                <div class="mkt-alch-meta">
                  <b>+${rec.toAmt}</b>
                  <span>${rt.pluralGen}</span>
                  <small>Стане ${(tk[rec.to] || 0) + rec.toAmt}</small>
                </div>
              </div>
              <div class="mkt-alch-act">
                <button type="button" class="mkt-buy-btn ${canCraft ? "ready" : "disabled"}" data-alch-id="${rec.id}" ${canCraft ? "" : "disabled"}>
                  ${alchemyIconSvg()}
                  <span>${canCraft ? "Обміняти" : "Бракує " + (rec.fromAmt - have)}</span>
                </button>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;
  }

  function renderMarketModal() {
    clearDailyTimer();
    clearMarketHeaderBinding();
    const ov = getMarketOverlay();
    const invTotal = getTotalInventoryCases();
    const paneHtml = _activeTab === "daily"
      ? renderDailyTabHtml()
      : _activeTab === "alchemy"
        ? renderAlchemyTabHtml()
        : renderCasesTabHtml();

    ov.innerHTML = `
      <div class="mkt-shell" data-scene="${_activeTab}">
        <header class="mkt-head" id="mkt-head">
          ${renderTopBalanceBarHtml()}
          <div class="mkt-tabs" role="group" aria-label="Розділи Агори">
            <button type="button" class="mkt-tab ${_activeTab === "cases" ? "act" : ""}" data-mtab="cases">
              <svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h16v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9zM3 9c0-3 3-5 9-5s9 2 9 5H3z" fill="rgba(212,162,74,0.2)" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><rect x="10" y="10" width="4" height="5" rx="1" fill="currentColor"/></svg>
              <span>КЕЙСИ${invTotal > 0 ? ` (${invTotal})` : ""}</span>
            </button>
            <button type="button" class="mkt-tab ${_activeTab === "daily" ? "act" : ""}" data-mtab="daily">
              ${showcaseIconSvg()}
              <span>ВІТРИНА ДНЯ</span>
            </button>
            <button type="button" class="mkt-tab ${_activeTab === "alchemy" ? "act" : ""}" data-mtab="alchemy">
              ${alchemyIconSvg()}
              <span>АЛХІМІЯ</span>
            </button>
          </div>
        </header>
        <div class="mkt-body" id="mkt-body">
          ${paneHtml}
        </div>
      </div>
    `;

    ov.scrollTop = 0;
    bindMarketEvents(ov);
    bindMarketCollapsible(ov);

    if (_activeTab === "daily") {
      const today = getTodayKey();
      _dailyTimerId = setInterval(() => {
        if (today !== getTodayKey()) return renderMarketModal();
        const el = document.getElementById("mkt-daily-cd");
        if (el) el.textContent = getCountdownToMidnight();
      }, 1000);
    }
  }

  function bindMarketEvents(ov) {
    for (const tab of ov.querySelectorAll("[data-mtab]")) tab.setAttribute("aria-pressed",String(tab.dataset.mtab === _activeTab));
    const displays = ov.querySelectorAll("[data-display]");
    const items = ov.querySelectorAll(".mkt-daily-card");
    let outgoing;
    displays.forEach((button,index) => {
      button.onclick = () => {
        if (index === selectedOffer) return;
        const previous = ov.querySelector(".mkt-daily-card:not([hidden]) .mkt-dc-preview");
        outgoing?.cancel();
        items.forEach((item,i) => item.inert = i !== index);
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && !document.body.matches(".gfx-no-glow,.perf-no-blur")) {
          outgoing = previous.firstElementChild.animate([{opacity:1},{opacity:0}], {duration:90});
          for (const child of Array.from(previous.children).slice(1)) {
            child.animate([{opacity:1},{opacity:0}], {duration:90});
          }
          const fade = outgoing;
          fade.onfinish = () => {
            if (fade !== outgoing || !ov.contains(previous)) return;
            items.forEach((item,i) => item.hidden = i !== selectedOffer);
          };
        } else {
          items.forEach((item,i) => item.hidden = i !== index);
        }
        selectedOffer = index;
        displays.forEach((entry,i) => entry.setAttribute("aria-pressed",String(i === index)));
      };
    });
    const closeBtn = document.getElementById("btn-mkt-close");
    if (closeBtn) closeBtn.onclick = closeMarketModal;

    ov.querySelectorAll("[data-mtab]").forEach(btn => {
      btn.onclick = () => {
        if (_isOpeningCase) return;
        const tab = btn.getAttribute("data-mtab");
        if (tab === _activeTab) return;
        _activeTab = tab;
        if (typeof snd === "function") snd("throw");
        renderMarketModal();
      };
    });

    ov.querySelectorAll("[data-case-inspect]").forEach(btn => {
      btn.onclick = () => {
        const rKey = btn.getAttribute("data-case-inspect");
        if (typeof snd === "function") snd("throw");
        openCaseContentsModal(rKey);
      };
    });

    ov.querySelectorAll("[data-case-buy]").forEach(btn => {
      btn.onclick = () => {
        const rKey = btn.getAttribute("data-case-buy");
        purchaseAndOpenCase(rKey);
      };
    });

    ov.querySelectorAll("[data-case-inv]").forEach(btn => {
      btn.onclick = () => {
        const rKey = btn.getAttribute("data-case-inv");
        openCaseFromInventory(rKey);
      };
    });

    ov.querySelectorAll("[data-daily-buy]").forEach(btn => {
      btn.onclick = () => {
        const itemId = btn.getAttribute("data-daily-buy");
        const rarKey = btn.getAttribute("data-daily-rar");
        const price = parseInt(btn.getAttribute("data-daily-price"), 10) || 0;
        const offer = getDailyShowcaseItems().slots[selectedOffer];
        if (offer?.item.id !== itemId || offer.price !== price || offer.rarityKey !== rarKey) return renderMarketModal();
        purchaseDailyItem(itemId, rarKey, price);
      };
    });

    ov.querySelectorAll("[data-quick-equip]").forEach(btn => {
      btn.onclick = () => {
        const item = ITEM_BY_ID[btn.getAttribute("data-quick-equip")];
        if (!item || !equipItem(item)) return;
        confirmDailyAction(btn);
        if (typeof snd === "function") snd("swap");
        showToastNotification(`Застосовано: «${item.name}»`);
      };
    });

    ov.querySelectorAll("[data-alch-id]").forEach(btn => {
      btn.onclick = () => {
        const recId = btn.getAttribute("data-alch-id");
        executeAlchemy(recId);
      };
    });
  }

  function showToastNotification(msg) {
    let toast = document.getElementById("mkt-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "mkt-toast";
      toast.className = "mkt-toast";
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.remove("show");
    void toast.offsetWidth;
    toast.classList.add("show");
    clearTimeout(toast._tid);
    toast._tid = setTimeout(() => toast.classList.remove("show"), 2200);
  }

  function openCaseContentsModal(caseRarityKey, catFilter = "all") {
    const sub = getMarketSubmodal();
    if (!sub) return;
    const caseDef = RARITY_BY_KEY[caseRarityKey] || RARITIES[0];
    const groups = getCasePool(caseRarityKey);
    const cats = [
      { k: "all", lbl: "Усі" },
      { k: "profileBanner", lbl: "Плашки" },
      { k: "avatar", lbl: "Аватари" },
      { k: "avatarFrame", lbl: "Рамки" },
      { k: "banner", lbl: "Щити" },
      { k: "cardBack", lbl: "Сорочки" },
      { k: "title", lbl: "Титули" }
    ];

    sub.classList.add("open");
    sub.setAttribute("aria-hidden", "false");
    sub.innerHTML = `
      <div class="mkt-contents-box" style="--rc:${caseDef.color};--rb:${caseDef.bright}">
        <div class="mkt-cb-head">
          <div class="mkt-cb-title">
            ${treasuryArt(caseDef)}
            <div>
              <b>ВМІСТ: ${caseDef.caseTitle.toUpperCase()}</b>
              <span>Ціна: ${caseDef.caseCost} ${caseDef.pluralGen} · Дублікат повертає +${Math.round(caseDef.caseCost * 0.4)} жетонів</span>
            </div>
          </div>
          <button type="button" class="set-close-x" id="btn-cb-close" title="Закрити">${typeof UI_IC !== "undefined" ? UI_IC.close : "×"}</button>
        </div>
        <div class="mkt-cb-filters">
          ${cats.map(c => `<button type="button" class="mkt-cbf-btn ${catFilter === c.k ? "act" : ""}" data-cbcat="${c.k}">${c.lbl}</button>`).join("")}
        </div>
        <div class="mkt-cb-scroll">
          ${groups.map(g => {
            const list = catFilter === "all" ? g.items : g.items.filter(it => it.type === catFilter);
            return `
              <div class="mkt-cb-group" style="--gc:${g.rarity.color};--gb:${g.rarity.bright};--gd:${g.rarity.dark};--gg:${g.rarity.glow}">
                <div class="mkt-cb-ghead">
                  <b>${g.rarity.name} (${list.length})</b>
                  <span class="mkt-cb-pct-badge">Шанс: ${g.pct}%</span>
                </div>
                <div class="mkt-cb-items">
                  ${list.map(it => {
                    const own = isOwned(it.id);
                    return `
                      <div class="mkt-cb-item ${own ? "owned" : ""}">
                        <div class="mkt-cbi-top">
                          <span class="mkt-cbi-pct">${g.pct}%</span>
                          ${own ? `<span class="mkt-cbi-own">Є</span>` : ""}
                        </div>
                        <div class="mkt-cbi-art">
                          ${renderItemPreviewHtml(it, "sm")}
                        </div>
                        <div class="mkt-cbi-plate">
                          <div class="mkt-cbi-name">${esc(it.name)}</div>
                          <div class="mkt-cbi-cat">${CAT_LABELS[it.type] || ""}</div>
                        </div>
                      </div>
                    `;
                  }).join("")}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;

    sub.onclick = (ev) => {
      if (ev.target === sub) closeSubmodal();
    };
    const scrollBox = sub.querySelector(".mkt-cb-scroll");
    if (scrollBox) scrollBox.scrollTop = 0;
    const cl = document.getElementById("btn-cb-close");
    if (cl) {
      cl.onclick = closeSubmodal;
      if (typeof cl.focus === "function") cl.focus({ preventScroll: true });
    }
    sub.querySelectorAll("[data-cbcat]").forEach(btn => {
      btn.onclick = () => {
        if (typeof snd === "function") snd("throw");
        openCaseContentsModal(caseRarityKey, btn.getAttribute("data-cbcat") || "all");
      };
    });
  }

  function closeSubmodal() {
    if (_isOpeningCase) return;
    const sub = document.getElementById("mkt-submodal");
    if (!sub) return;
    sub.classList.remove("open");
    sub.setAttribute("aria-hidden", "true");
    sub.innerHTML = "";
  }

  function purchaseAndOpenCase(caseRarityKey, opts = {}) {
    if (_isOpeningCase) return;
    const p = ensureProfileEconomy();
    const caseDef = RARITY_BY_KEY[caseRarityKey];
    if (!p || !caseDef) return;
    if ((p.tokens[caseDef.key] || 0) < caseDef.caseCost) {
      if (typeof snd === "function") snd("thud");
      return;
    }
    p.tokens[caseDef.key] -= caseDef.caseCost;
    const res = resolveDropAndPersist(caseDef);
    launchCaseOpeningAnimation(res, opts);
  }

  function openCaseFromInventory(caseRarityKey, opts = {}) {
    if (_isOpeningCase) return;
    const p = ensureProfileEconomy();
    const caseDef = RARITY_BY_KEY[caseRarityKey];
    if (!p || !caseDef || (p.caseInventory[caseDef.key] || 0) <= 0) {
      if (typeof snd === "function") snd("thud");
      return;
    }
    p.caseInventory[caseDef.key] -= 1;
    const res = resolveDropAndPersist(caseDef);
    launchCaseOpeningAnimation(res, opts);
  }

  function openDirectCase(caseRarityKey, opts = {}) {
    if (_isOpeningCase) return;
    const caseDef = RARITY_BY_KEY[caseRarityKey] || RARITIES[0];
    const res = resolveDropAndPersist(caseDef);
    launchCaseOpeningAnimation(res, opts);
  }

  // До руху кришки ефекти нейтральні. Нагороду вже збережено.
  function launchCaseOpeningAnimation({ caseDef, dropRarityKey, item, isDuplicate, refundAmt }, opts = {}) {
    const ov = getCaseOpenOverlay();
    _isOpeningCase = true;

    const dropR = RARITY_BY_KEY[dropRarityKey] || RARITIES[0];
    ov.className = "case-open-ov open phase-charge";
    ov.setAttribute("aria-hidden", "false");
    ov.style.setProperty("--drop-b", dropR.bright);
    ov.style.setProperty("--drop-c", dropR.color);
    ov.innerHTML = `
      <div class="vault-scene">
        <div class="vault-stage" aria-hidden="true">
          ${treasuryArt(caseDef)}
          ${dropR.key === "legendary" ? '<i class="vault-ring"></i>' : ""}
          ${Array.from({length:8}, (_, i) => `<i class="vault-spark" style="--angle:${i * 45}deg"></i>`).join("")}
        </div>
        <div class="vault-prize" hidden>
              <div class="mkt-reveal-badge">${dropR.name} · ${CAT_LABELS[item.type] || ""}</div>
              <div class="mkt-reveal-art">${renderItemPreviewHtml(item, "xl")}</div>
              <div class="mkt-reveal-name">${esc(item.name)}</div>
              <div class="mkt-reveal-desc">${esc(item.desc)}</div>
              ${isDuplicate
                ? `<div class="mkt-dup-pill">
                    ${tokenSvg(caseDef.key, "sm")}
                    <span>Дублікат: +${refundAmt} ${caseDef.pluralGen}</span>
                  </div>`
                : `<div class="mkt-new-pill">НОВИЙ ПРЕДМЕТ У КОЛЕКЦІЇ</div>`
              }
              <div class="mkt-reveal-actions">
                ${!isDuplicate
                  ? `<button type="button" class="mkt-sec-btn mkt-equip-now" id="btn-co-equip">Одягнути зараз</button>`
                  : ""
                }
                <button type="button" class="mkt-claim-btn" id="btn-co-claim">ЗАБРАТИ</button>
              </div>
        </div>
        <button type="button" class="mkt-skip-btn" id="btn-co-skip">Пропустити</button>
      </div>`;
    const timers = [];
    let finished = false;

    const finishAndClose = (equipped = false) => {
      timers.forEach(t => clearTimeout(t));
      _isOpeningCase = false;
      ov.classList.remove("open", "phase-charge", "phase-tease", "phase-burst", "phase-reveal");
      ov.setAttribute("aria-hidden", "true");
      setTimeout(() => { if (!_isOpeningCase) ov.innerHTML = ""; }, 220);
      if (document.getElementById("market-ov")?.classList.contains("open")) {
        renderMarketModal();
      }
      if (typeof renderBentoHub === "function" && document.getElementById("ov")?.style.display !== "none" && !window.TOUR) {
        renderBentoHub("");
      }
      if (equipped) showToastNotification(`Застосовано: «${item.name}»`);
      if (typeof opts.onDone === "function") opts.onDone({ item, dropRarityKey, isDuplicate, refundAmt });
    };

    const enterReveal = (immediate = false) => {
      if (finished) return;
      finished = true;
      timers.forEach(t => clearTimeout(t));
      ov.classList.remove("phase-charge", "phase-tease");
      ov.classList.add("phase-burst", "phase-reveal");
      ov.classList.toggle("co-instant", immediate);
      ov.querySelector(".vault-prize").hidden = false;
      const sk = document.getElementById("btn-co-skip");
      if (sk) sk.style.display = "none";

      if (typeof snd === "function") {
        snd(dropR.idx >= 3 ? "win" : "coins");
        if (!immediate && dropR.idx >= 4 && typeof bell === "function") timers.push(setTimeout(() => bell(), 120));
      }

      const claimBtn = document.getElementById("btn-co-claim");
      if (claimBtn) {
        claimBtn.onclick = () => {
          if (typeof snd === "function") snd("throw");
          finishAndClose(false);
        };
      }
      const eqBtn = document.getElementById("btn-co-equip");
      if (eqBtn) {
        eqBtn.onclick = () => {
          equipItem(item);
          if (typeof snd === "function") snd("swap");
          finishAndClose(true);
        };
      }
    };

    const skipBtn = document.getElementById("btn-co-skip");
    if (skipBtn) skipBtn.onclick = () => enterReveal(true);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      enterReveal(true);
      return;
    }

    if (typeof snd === "function") snd("swap");

    timers.push(setTimeout(() => {
      ov.classList.remove("phase-charge");
      ov.classList.add("phase-tease");
      if (typeof snd === "function") snd("anvil");
    }, 850));

    timers.push(setTimeout(() => {
      ov.classList.remove("phase-tease");
      ov.classList.add("phase-burst");
      if (typeof snd === "function") snd("shatter");
    }, 1050));

    timers.push(setTimeout(() => enterReveal(), 1350));
  }

  function confirmDailyAction(button) {
    if (!button || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    button.classList.add("daily-confirmed");
    button.addEventListener("animationend", () => button.classList.remove("daily-confirmed"), {once:true});
  }

  function purchaseDailyItem(itemId, rarKey, price) {
    const p = ensureProfileEconomy();
    const item = ITEM_BY_ID[itemId];
    const r = RARITY_BY_KEY[rarKey];
    if (!p || !item || !r) return;
    if (p.ownedCosmetics.includes(item.id)) return;
    if ((p.tokens[r.key] || 0) < price) {
      if (typeof snd === "function") snd("thud");
      return;
    }

    p.tokens[r.key] -= price;
    p.ownedCosmetics.push(item.id);
    if (typeof saveProfile === "function") saveProfile();
    if (typeof snd === "function") snd("win");
    renderMarketModal();
    confirmDailyAction(document.querySelector(".agora .mkt-daily-card:not([hidden]) button"));
    showToastNotification(`Придбано: «${item.name}»!`);
  }

  function executeAlchemy(recId) {
    const p = ensureProfileEconomy();
    const rec = ALCHEMY_RECIPES.find(x => x.id === recId);
    if (!p || !rec) return;
    if ((p.tokens[rec.from] || 0) < rec.fromAmt) {
      if (typeof snd === "function") snd("thud");
      return;
    }

    p.tokens[rec.from] -= rec.fromAmt;
    p.tokens[rec.to] = (p.tokens[rec.to] || 0) + rec.toAmt;
    if (typeof saveProfile === "function") saveProfile();
    if (typeof snd === "function") snd("swap");
    const rt = RARITY_BY_KEY[rec.to];
    renderMarketModal();
    showToastNotification(`Алхімія завершена: +${rec.toAmt} ${rt.pluralGen}!`);
  }

  // ===== 12. ПУБЛІЧНИЙ API =====

  window.DCARD_MARKET = {
    RARITIES,
    RARITY_BY_KEY,
    ALCHEMY_RECIPES,
    CAT_LABELS,
    THEMES,
    PROFILE_BANNERS,
    AVATAR_FRAMES,
    MARKET_AVATARS,
    MARKET_BATTLE_SHIELDS,
    MARKET_CARD_BACKS,
    MARKET_TITLES,
    MARKET_ITEMS,
    ITEM_BY_ID,
    ensureProfileEconomy,
    getTokens,
    grantTokens,
    getCaseInventory,
    getTotalInventoryCases,
    addCaseToInventory,
    isOwned,
    isMarketLocked,
    canAffordAnyCase,
    getProfileBannerById,
    getAvatarFrameById,
    getBattleShieldById,
    getCardBackStyle,
    getFrameHpTheme,
    getBattleShieldMeta,
    renderBattleShieldSvg,
    getCardBackMeta,
    renderCardBackArt,
    getTitleMeta,
    getTitleColor,
    equipItem,
    tokenSvg,
    chestSvg,
    marketEmblemSvg,
    bigTrophySvg,
    alchemyIconSvg,
    showcaseIconSvg,
    lockSvg,
    renderItemPreviewHtml,
    rollAndGrantMatchTokens,
    showPostMatchModal,
    closePostMatchModal,
    buildMarketMenuCardHtml,
    openMarketModal,
    closeMarketModal,
    openDirectCase,
    openCaseFromInventory,
    isOpeningCase: () => _isOpeningCase
  };
})();
