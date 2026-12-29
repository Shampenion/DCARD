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

  function caseIcon(rarityKey, extraClass = "") {
    const key = (RARITY_BY_KEY[rarityKey] || RARITIES[0]).key;
    return `<img class="mkt-chest-svg case-icon ${extraClass}" src="assets/vaults/${key}-icon.webp" alt="">`;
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

  function sanitizeCtx(ctxUid) {
    return String(ctxUid || "c").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 18) || "c";
  }

  // ===== 3A. ПЛАШКИ ПРОФІЛЮ (47 шт: 1 базова + 1 бос Глави 1 + 45 Ринку = по 9 на кожну рідкість) =====
  // Ключі тем у збереженнях лишаються незалежними від оформлення.
  const bannerStories = [
    [
      ["basalt","Базальт Фери","Шестигранні злами застиглого каменю","292f39","9caeb9"],
      ["steel","Криця Спарти","Поліровані смуги збройової сталі","344353","b7cfdf"],
      ["clay","Теракота Кносса","Випалена глина з розписом гончарів","713726","f6b58b"],
      ["pebble","Галька Егіни","Окатані морем камінці мілководдя","354947","accebe"],
      ["paper","Пергамент Архімеда","Лінії циркуля на старому сувої","725231","efce90"],
      ["crypt","Катакомби Коринфа","Кам’яні арки під старим містом","413839","c8ac91"],
      ["ash","Попіл Помпеїв","Сірі шари попелу над містом","484550","c3bac0"],
      ["slate","Сланець Пеліону","Тонкі відколи синього сланцю","263c51","9cc2db"]
    ], [
      ["meander","Меандр Еллади","Різьблений лабіринт на синій кераміці","24498c","fbd382"],
      ["rime","Іній Олімпу","Крижані розетки гірського перевалу","266780","c7faff"],
      ["spears","Списи фаланги","Бронзові вістря македонського строю","792833","ffcc83"],
      ["scales","Луска Нерея","Смарагдова кольчуга морського бога","116052","81f1ca"],
      ["surf","Хвилі Ітаки","Білі гребені в гавані Одіссея","135494","8fe8ff"],
      ["amber","Бурштин Фаетона","Мозаїка зі скам’янілих сліз Геліад","89431c","ffd168"],
      ["onyx","Онікс Нікти","Чорні ромби зі срібною інкрустацією","352e52","ceb7ff"],
      ["silk","Багряний шовк","Малинові складки царської мантії","851039","ff9abb"]
    ], [
      ["hydra","Лернейська гідра","Три голови над водами Лерни","166256","7ffed2"],
      ["eye","Око циклопа","Золотий погляд Поліфема в темряві печери","782a40","ffd481"],
      ["peaks","Снігові вершини","Засніжені хребти Пінду під місяцем","365691","d8fcff"],
      ["cliff","Храм на скелі","Святилище Афіни над урвищем","744059","ffdfa2"],
      ["meteors","Метеоритний дощ","Зорепад над нічним Егейським морем","4d2885","ebbbff"],
      ["wings","Крила Ніки","Мармурове пір’я богині перемоги","245286","ffeca9"],
      ["grid","Кібер-сітка Дедала","Вузли блакитного лабіринту в перспективі","133b77","5afcff"],
      ["olive","Оливковий гай","Старі оливи на пагорбах Аттики","3b5829","d8ed8a"]
    ], [
      ["aurora","Полярне сяйво","Бірюзові завіси над фіолетовими горами","343075","57ffdb"],
      ["leviathan","Хвилі Левіафана","Спина велетня розтинає приплив","08476d","54e5fa"],
      ["volcano","Пробудження Етни","Розпечене жерло дихає над Сицилією","731a24","ff963e"],
      ["vortex","Вихор Астралу","Спіраль зоряного пилу довкола ядра","532284","efa3ff"],
      ["flames","Танець вогню","Полум’я Гестії над бронзовою чашею","922421","ffca54"],
      ["fog","Туман Елізію","Срібні пасма між кипарисами","345362","b9ffe4"],
      ["blizzard","Крижаний шторм","Хуртовина на синьому льодовику","123975","95dcff"],
      ["flux","Потік ефіру","Світлові нитки течуть між орбітами","59266f","ff86e4"]
    ], [
      ["jungle","Тропічні джунглі","Сяйво світлячків під рухливим шатром ліан","075139","93ffad"],
      ["stars","Зоряне небо Олімпу","Падаюча зоря перетинає сузір’я Оріона","272361","bfc7ff"],
      ["caldera","Кальдера титана","Ріки лави під золотим дощем іскор","801c18","ff913b"],
      ["styx","Водоспад Стіксу","Потоки ефіру зникають у тумані підземного світу","12316c","6ffaff"],
      ["gardens","Сади Гесперид","Пелюстки золотих яблунь у вечірньому саду","546022","ffdc65"],
      ["throne","Трон блискавок","Електричні дуги над престолом громовержця","403093","c0cfff"],
      ["winter","Вічна мерзлота Борея","Сніжинки кружляють навколо кришталевих піків","125884","ceffff"],
      ["helios","Колісниця Геліоса","Золоте колесо мчить крізь сонячний ореол","a54713","fff39a"]
    ]
  ];

  function profileDesign(id, rarity, theme, [scene,name,desc,tone,ink]) {
    const level = RARITY_KEYS.indexOf(rarity);
    const border = level === 4 ? "#ffdc85" : "#" + ink + (level ? "dd" : "83");
    const base = `linear-gradient(112deg,#0a111f,#${tone}99 55%,#${tone}),#0b101c`;
    const light = `radial-gradient(ellipse at 84% 49%,#${ink}59,transparent 44%)`;
    const bg = level >= 2 ? light + "," + base : base;
    return {id,name,rarity,theme,desc,border,bg,scene,ink:"#"+ink,
      fxClass:`insignia insignia-${rarity} scene-${scene}`};
  }

  const PROFILE_BANNERS = [
    {...profileDesign("default","common","carbon",["agora","Обсидіан Агори","Матова кладка античної площі","242631","b2a18b"]),free:true},
    {...profileDesign("pb_polis_laurel","epic","imperial",["laurel","Лавр Поліса","Золотий вінець і Парфенон за перемогу над Центуріоном","79401e","ffdd77"]),campaignLvl:10},
    profileDesign("pb_marble_hall","common","frost",["marble","Мармур Парфенону","Світлі прожилки на колонах Акрополя","455975","b6d2d9"]),
    profileDesign("pb_aegean_bronze","rare","cyber",["aegean","Бронза Егейського моря","Тризуб Посейдона в морській піні","14576b","ffc979"]),
    profileDesign("pb_zeus_storm","epic","astral",["storm","Гроза Зевса","Блискавка розколює хмари над Додоною","423474","ddceff"]),
    profileDesign("pb_tartarus_fire","mythic","crimson",["tartarus","Вогонь Тартару","Жарини над розломами підземелля","701125","ff763b"]),
    profileDesign("pb_olympus_radiance","legendary","imperial",["radiance","Золоте сяйво Олімпу","Промені світанку крізь лаврові гілки","885111","ffe68e"])
  ];

  bannerStories.forEach((stories, level) => {
    const rarity = RARITY_KEYS[level];
    stories.forEach((story, i) => {
      const theme = THEME_KEYS[(i + level) % THEME_KEYS.length];
      PROFILE_BANNERS.push(profileDesign(`pb_${rarity}_${theme}_${i}`, rarity, theme, story));
    });
  });

  // Векторні шари не мають id і можуть повторюватися в одному документі.
  const bannerLayerCache = new WeakMap();
  function renderBannerLayersHtml(banner) {
    if (bannerLayerCache.has(banner)) return bannerLayerCache.get(banner);
    const html = buildBannerLayers(banner);
    bannerLayerCache.set(banner, html);
    return html;
  }

  function buildBannerLayers(banner) {
    const {scene,ink,rarity} = banner;
    const repeat = (n,draw) => Array.from({length:n},(_,i)=>draw(i)).join("");
    const path = (d,fill="none",width=2) => `<path d="${d}" fill="${fill}" stroke-width="${width}"/>`;
    const night = "#0a1021", gold = "#ffdb78";
    const group = (motion,content) => `<g class="art-${motion}">${content}</g>`;
    const mirror = shape => shape + `<g transform="translate(200 0) scale(-1 1)">${shape}</g>`;
    const disc = (x,y,r,fill=ink) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="none"/>`;
    const hills = path("M0 120 40 86 61 94 115 42 157 88 182 65 210 80V130Z",night,0);
    const snow = path("M69 86 115 42 153 84 119 63 123 78 106 63Z",ink,0);
    const temple = path("M64 51 110 30 156 51ZM68 56H152M65 88H155M60 93H160",night,3)
      +repeat(6,i=>path(`M${75+i*14} 60v24`, "none",6));
    const waves = repeat(4,i=>path(`M-20 ${79+i*13}q15 -13 30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0`, "none",2));
    const cloud = path("M3 41Q8 20 43 24Q69 -8 102 20Q149 -4 160 26Q196 19 209 48L175 40 144 51 90 38 62 48Z",night,1);
    const lightning = path("M132 26 88 68 111 65 75 115 151 52 125 56 156 26Z","#fff8d6",1);
    const rays = repeat(20,i=>`<path transform="rotate(${i*18} 110 60)" d="M107 37 110 -27 113 37Z" fill="${ink}" opacity=".47" stroke="none"/>`);
    const branch = path("M105 113Q20 94 59 22")
      +repeat(7,i=>`<path transform="rotate(${-i*14} 100 58)" d="M45 47Q32 45 24 28Q41 30 45 47Q44 32 57 24Q56 39 45 47" fill="${ink}" stroke="none"/>`);
    const tree = path("M116 123Q90 88 113 56L84 29 115 46 160 12 132 49 185 40 125 62 111 90 135 122Z",night,1)
      +repeat(15,i=>`<ellipse cx="${66+i*47%126}" cy="${6+i*17%48}" rx="13" ry="6" fill="${ink}" opacity=".${3+i%6}" transform="rotate(-18 128 30)"/>`);
    const sparks = repeat(19,i=>disc(23+i*73%176,5+i*47%112,.7+i%4*.45,rarity==="legendary"?gold:ink));
    const spires = path("M21 120 50 39 72 72 100 5 130 80 162 32 191 120Z",night)
      +path("M50 40 56 111 70 73ZM100 6 92 98 120 75ZM162 33 145 96 171 75Z",ink,0);
    const lava = path("M0 99 67 66 91 74 145 17 135 48 162 41 197 5M91 74 80 96 115 82 102 116M67 66 50 59 19 65M136 48 177 65 159 74 209 102","none",4);
    const stars = repeat(35,i=>disc(6+i*73%188,3+i*41%111,.5+i%3*.45,"#fffbea"));
    const orbit = repeat(4,i=>`<ellipse cx="112" cy="60" rx="78" ry="23" transform="rotate(${i*45} 112 60)" stroke-width="1.5"/>`);
    const cliff = path("M0 130 32 106 44 91 177 91 202 112V130Z",night,1);
    const wing = path("M99 84Q80 24 12 11Q22 35 68 47L19 35Q29 54 72 60L34 55Q42 72 81 73L54 71Q65 92 99 95Z",ink,1);
    const crest = path("M18 87Q45 84 58 69T106 69Q154 93 199 55V130H15Z",night,1);
    const mist = repeat(5,i=>path(`M0 ${55+i*11}q44 -16 96 0t120 0`,"none",6));
    const eruption = path("M0 128 52 86 90 42 130 42 168 89 210 119Z",night)
      +group("heat",path("M88 42 130 42 155 84 119 58 122 113 99 54 65 89Z",ink,0));
    let art = "";
    switch (scene) {
      case "meander": art = repeat(6,i=>path(`M${i*34} 75v-30h27v22h-18V54h9M${i*34} 75h34`,"none",4)); break;
      case "marble": art = temple; break;
      case "aegean": art = waves + path("M115 88V10M104 23 115 10 126 23M81 23V43Q81 69 115 69T149 43V23M71 36 81 23 91 36M139 36 149 23 159 36","none",5); break;
      case "laurel": art = '<g transform="translate(20 20) scale(.73)">'+temple+'</g>'+mirror(branch); break;
      case "storm": art = hills+group("flash",lightning)+cloud; break;
      case "tartarus": art = group("heat",lava)+group("rise",sparks); break;
      case "radiance": art = group("spin",rays)+disc(110,60,21)+mirror(branch)+group("rise",sparks); break;
      case "hydra": art = repeat(3,i=>`<g transform="rotate(${(i-1)*35} 110 100)">${path("M92 114Q142 54 96 46L67 38 83 22 121 15 111 28Q158 57 118 114",night,3)}${disc(91,30,3)}</g>`)+crest; break;
      case "eye": art = path("M12 60Q106 -20 192 60Q106 140 12 60Z",night,4)+disc(106,60,32)+path("M106 33Q131 60 106 87Q81 60 106 33",night)+disc(117,47,5,"white"); break;
      case "peaks": art = disc(155,31,20)+hills+snow+crest; break;
      case "cliff": art = disc(155,35,27)+temple+cliff; break;
      case "meteors": art = stars+repeat(6,i=>path(`M${52+i*27} ${35+i*27%65}l64 -55 -60 56Z`,ink))+hills; break;
      case "wings": art = mirror(wing)+disc(100,39,13,gold); break;
      case "grid": art = repeat(10,i=>path(`M106 40L${i*44-100} 120M0 ${40+i*i}H200`,"none",1))+path("M106 5 139 40 106 74 73 40Z",night,3); break;
      case "olive": art = hills+tree; break;
      case "aurora": art = stars+group("veil",repeat(24,i=>path(`M${i*8} 0q-24 35 7 ${46+30*Math.sin(i*.32)}`,"none",6)))+hills; break;
      case "leviathan": art = path("M35 91Q62 8 146 62L165 39 163 71 199 60 165 92Z",night,3)+group("tide",waves); break;
      case "volcano": art = eruption+group("rise",sparks); break;
      case "vortex": art = group("spin",orbit+stars)+disc(112,60,14); break;
      case "flames": art = group("flicker",path("M104 95Q55 76 77 34L92 55Q119 33 103 5Q140 26 132 61L147 40Q162 81 117 95Z",ink))+path("M58 90H164L143 107H79Z",night,3); break;
      case "fog": art = hills+repeat(6,i=>path(`M${60+i*25} 115l10 -${45+i*19%63} 10 90Z`,night,0))+group("drift",mist); break;
      case "blizzard": art = hills+snow+group("sleet",repeat(28,i=>path(`M${i*47%230} ${i*71%120}l-23 10`))); break;
      case "flux": art = group("flow",repeat(9,i=>path(`M0 ${i*11}C68 130 115 -40 215 ${i*14}`)))+disc(120,49,9,"white"); break;
      case "jungle": art = group("sway",mirror(path("M46 -5Q96 84 38 111M5 0Q9 53 70 60Q52 14 5 0ZM47 89Q72 42 96 46Q90 86 47 89Z",night,2)))+group("flies",sparks); break;
      case "stars": art = group("twinkle",stars)+path("M57 15 82 51 133 25 120 69 165 86 103 102 82 51","none",1)+group("shoot",path("M20 63 98 12 27 64Z","#fff",0)); break;
      case "caldera": art = hills+group("heat",lava)+group("rise",sparks)+path("M30 94Q108 68 190 94Q108 110 30 94Z",gold); break;
      case "styx": art = path("M0 120 35 53 78 43 78 12H163V38L210 64V125Z",night)+group("falls",repeat(13,i=>path(`M${84+i*6} ${i*13%32-32}v123`,"none",3)))+group("drift",mist)+group("flies",sparks); break;
      case "gardens": art = tree+repeat(5,i=>disc(72+i*25,25+i*17%30,6,gold))+group("petals",sparks); break;
      case "throne": art = group("flash",mirror(path("M12 0 65 45 28 38 72 92 54 55 82 61Z","#fefbff")))+path("M71 96H151V113H71ZM81 80 72 18 110 40 150 18 141 80ZM58 62 89 87H134L165 62 155 96H65Z",night,4)+group("twinkle",sparks); break;
      case "winter": art = spires+group("snow",repeat(13,i=>path(`M${i*71%206} ${i*39%120}h12m-6 -6v12m-4 -10 8 8m-8 0 8 -8`,"none",1.5))); break;
      case "helios": art = group("spin",rays)+disc(110,60,37,gold)+disc(110,60,33,night)+group("spin",repeat(8,i=>`<path d="M110 27V60" transform="rotate(${i*45} 110 60)" stroke-width="4"/>`))+path("M9 19H69L89 46H47ZM26 52H68L73 67H47Z",gold)+group("rise",sparks); break;
    }
    const vector = art ? `<svg viewBox="0 0 200 120" preserveAspectRatio="xMaxYMid meet" fill="none" stroke="${ink}" stroke-linejoin="round">${art}</svg>` : "";
    return `<span class="banner-art" aria-hidden="true" style="--ink:${ink}">${vector}</span>`;
  }

  // Діаметр портрета — 64 з 80 одиниць. Центральна ділянка залишається прозорою.
  const AVATAR_FRAMES = (() => {
    const ink = "#171423", ice = "#e1fcff", sun = "#fff6bd";
    const metal = "@metal", gold = "@gold", opal = "@opal";
    const path = (d, fill, stroke = "none", w = 1.4) =>
      `<path fill-rule="evenodd" d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
    const line = (d, color, w = 2) => path(d, "none", color, w);
    const bead = (x, y, r, color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
    const rim = (color, width, radius = 32, dash = "") =>
      `<circle cx="40" cy="40" r="${radius}" fill="none" stroke="${color}" stroke-width="${width}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
    const mirror = art => art + `<g transform="translate(80 0) scale(-1 1)">${art}</g>`;
    const turn = (angle, art) => `<g transform="rotate(${angle} 40 40)">${art}</g>`;
    const radial = (n, art) => Array.from({ length: n }, (_, i) => turn(360 * i / n, art)).join("");
    const fx = (motion, art) => `<g class="fr-${motion}">${art}</g>`;
    const star = (x, y, size) => `<g transform="translate(${x} ${y}) scale(${size})">${path("M0-1 .22-.23 1 0 .22.23 0 1-.22.23-1 0-.22-.23Z", "#fff")}</g>`;
    const jewel = (x, y, r, color) => bead(x,y,r+1,ink) + bead(x,y,r,color) + bead(x-r*.28,y-r*.33,r*.34,"#fff");
    const materials = {
      gold: ["#fffad2","#ffcc52","#bc5715","#fff5a1","#f89b18","#ffeeb6"],
      opal: ["#ffeb94","#45fff1","#678cff","#e088ff","#ff556e","#fff39d"]
    };
    function renderFrame(art, rarity, theme, ctxUid) {
      const th = THEMES[theme];
      const sc = sanitizeCtx(ctxUid);
      let defs = "";
      for (const key of ["metal", "gold", "opal"]) {
        if (!art.includes("@" + key)) continue;
        const id = uid(`fr_${sc}_${key}`);
        const colors = materials[key] || [th.stroke, th.c3, th.hi, th.c2, th.c3, th.stroke];
        const stops = colors.map((color, i) =>
          `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`).join("");
        defs += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="16" y1="3" x2="57" y2="77">${stops}</linearGradient>`;
        art = art.replaceAll("@" + key, `url(#${id})`);
      }
      return `<svg class="av-frame-svg fr-${rarity}" viewBox="0 0 80 80" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${defs ? "<defs>" + defs + "</defs>" : ""}${art}</svg>`;
    }

    // Ключі є частиною збережених профілів. Тема задає матеріал оправи й палітру HP.
    const frames = [{
      id: "none", name: "Класичне кільце", rarity: "common", theme: "default",
      free: true, desc: "Стандартна золота оправа дуелянта", renderSvg: () => ""
    }];
    function add(id, rarity, theme, name, desc, art, unlock = {}) {
      frames.push({ id, rarity, theme, name, desc, ...unlock,
        renderSvg: (ctxUid = "fr") => renderFrame(art, rarity, theme, ctxUid) });
    }

    // Початкова п’ятірка й нагорода за Піки Гіпербореї.
    add("fr_bronze_wreath", "common", "emerald", "Оливковий вінок", "Гілки оливи, перев’язані бронзовою стрічкою",
      rim("#96774b",2.5) + mirror(
        line("M45 75Q4 69 6 37Q7 21 21 12","#b49a64",2.5) +
        path("M7 42Q0 33 5 24L9 36Q8 20 21 13Q20 22 10 29Q16 26 13 35L8 44Q13 37 12 46L10 51Q13 48 17 54L20 62Q22 57 27 65L31 71Q18 71 12 65L21 66Q7 63 4 53L12 58Q2 49 2 41L8 47Z","#879657")) +
      path("M33 69L47 75M47 69L33 75","none","#bc8c53",3));

    add("fr_azure_meander", "rare", "frost", "Сапфіровий меандр", "Срібна стежка на синій емалі завжди повертає до початку",
      rim("#122e5c",8) + rim(metal,1.8,36) + rim("#b6edff",1.3,28.5) +
      radial(12,line("M32 9L35 8L35 11L42 10L42 6L39 6L39 8M42 6L47 7L47 10",ice,1.65)));

    add("fr_moirai_halo", "epic", "astral", "Ореол Мойр", "Три нитки долі сходяться у вузлах з аметисту",
      rim("#462178",4) + radial(3,`<ellipse cx="40" cy="40" rx="37" ry="30" fill="none" stroke="${gold}" stroke-width="1.8"/>`) +
      radial(3,jewel(40,7,4,"#c468ff")) + fx("gleam",radial(3,star(40,7,5)+star(60,68,3))));

    add("fr_tartarus_fang", "mythic", "magma", "Ікла Тартару", "Обсидіанова паща стискається над вогняним проваллям",
      rim("#470e19",7) + mirror(path("M7 20L17 9L36 4L40 9L24 15L14 26L8 50L18 63L32 70L40 77L15 70L3 53Z",metal,ink) +
        path("M8 22L18 14L13 35ZM20 13L27 10L21 23ZM6 52L16 61L13 45ZM19 65L27 69L20 55Z",sun,"#85251a")) +
      fx("burn",mirror(path("M5 45Q0 32 6 17L7 29L12 24ZM22 12L17 2L30 8Z","#ff5d1b"))) +
      fx("glint",rim("#ffe052",2,31,"12 9 2 8")));

    add("fr_hyperborea_frost", "epic", "frost", "Іній Гіпербореї", "Крижаний водоспад за 9 зірок у Главі II «Піки Гіпербореї»",
      rim(metal,5) + mirror(path("M6 32L9 17L18 15L24 6L38 4L40 10L29 11L24 20L21 14L13 24L11 40Z",metal,ice) +
        path("M5 47L13 55L18 62L32 70L28 77L23 68L18 74L15 64L11 69Z","#60c6fa",ice)) +
      fx("gleam",mirror(line("M6 49L16 63L27 70M16 19L27 9L38 7",ice)+star(18,15,5))),
      { campaignChapter: 2, campaignChestId: "ch2_9" });

    add("fr_olympus_crown", "legendary", "imperial", "Корона Сонця Олімпу", "Золоті зубці над сонячним диском і пурпурова мантія володаря",
      rim("#761a55",7) + rim(gold,2,29) + mirror(path("M11 26L3 34L3 57L12 50L9 67L25 61L18 48L14 55L9 42Z",opal,gold,2)) +
      fx("orbit",rim(gold,3,35,"2 4 9 4")+radial(4,star(40,5,4))) +
      path("M15 5L28 11L29 3L36 8L40 1L44 8L51 3L52 11L65 5L60 17Q40 9 20 17Z",gold,ink) +
      mirror(line("M20 12L32 9M11 52Q16 72 38 74",gold,3)+jewel(24,12,2,"#db2360")) +
      jewel(40,8,4,opal)+fx("gleam",star(40,7,6)+star(61,12,4))+
      fx("glint",rim(sun,1.8,31,"17 32")));

    // Матові матеріали, без анімації.
    add("fr_common_cyber_0", "common", "carbon", "Клепане залізо", "Чотири квадратні накладки тримають ковану смугу",
      rim("#373943",6)+rim("#868487",3.5)+radial(4,path("M34 4H46L48 9L44 12H36L32 9Z","#747176",ink)+bead(40,8,2,"#cec4ac")));
    add("fr_common_crimson_1", "common", "crimson", "Рятувальний круг", "Потертий круг із чотирма червоними латками",
      rim("#997767",1.8,38)+rim("#ddd2b7",8)+turn(45,radial(4,line("M34 9Q40 7 46 9","#b34f44",8)+line("M40 3V12","#a7413b",2))));
    add("fr_common_astral_2", "common", "carbon", "Камінь розлому", "Базальтовий кант, розколотий ударом молота",
      path("M6 26L20 9L43 4L66 13L76 35L72 56L53 74L27 74L6 57Z M11 35L14 51L30 68H50L66 53L69 34L59 19L40 11L24 16Z","#837f77","#494849",2) +
      line("M29 8L33 13L27 13L31 17M74 42L68 43L72 49L67 51M12 61L18 58L16 65",ink,2.4));
    add("fr_common_frost_3", "common", "frost", "Бинти новачка", "Полотняна стрічка з недбалим вузлом на скроні",
      rim("#ded0ae",7)+radial(13,line("M37 5L43 11","#897663",1.7))+
      path("M5 15L20 9L17 19L24 12L20 24L13 21L4 29L8 20Z","#ddcdb0","#88715d")+line("M12 16L18 21","#917759",3));
    add("fr_common_emerald_4", "common", "emerald", "Дубова бочка", "Шість дубових клепок під темними обручами",
      rim("#503929",8)+radial(6,path("M24 12Q40 3 56 12L54 16Q40 9 26 16Z","#a16b40","#503929")+
        line("M28 12L39 10","#c59158",1.6))+rim("#433e36",2,35));
    add("fr_common_imperial_5", "common", "imperial", "Вузол моряка", "Груба конопляна линва з подвійним вузлом",
      rim("#775330",6)+radial(23,line("M37 10Q37 6 43 5","#d8ae71",3.6))+
      line("M51 70Q70 58 68 70Q63 76 57 60Q55 54 65 59L74 66","#e1bb7e",3.6));
    add("fr_common_magma_6", "common", "magma", "Котячі вушка", "Рудий кіт причаївся за портретом",
      rim("#ad6d45",4)+mirror(path("M7 26L9 4L27 13Z","#c58253","#633d30",2)+
        path("M12 18L13 9L20 13Z","#edb694")+line("M11 48L2 46M13 52L3 54","#c7ac8b",2.4)));
    add("fr_common_carbon_7", "common", "carbon", "Шкіряний ремінь", "Темна шкіра зі старою латунною пряжкою",
      rim("#654636",6)+rim("#be906b",1.4,32,"3 5")+path("M4 32H14V48H4Z","none","#c8a36a",3)+line("M5 40H12","#d8b785",2.6));

    // Полірований метал, скло та емаль.
    add("fr_rare_astral_0", "rare", "carbon", "Привід годинникаря", "Сталеві зубці та вороновані пази годинникового колеса",
      radial(12,path("M34 10L36 1H44L46 10Z","#9aaabe",ink)+line("M37 3H43",ice,1.5))+
      rim("#384354",5,31)+rim(metal,3,31)+rim(ice,1.2,28.5));
    add("fr_rare_frost_1", "rare", "frost", "Скло лагуни", "Грановане бірюзове скло з двома срібними затискачами",
      path("M7 27L26 7H54L73 27V53L54 73H26L7 53Z","none",metal,5)+
      line("M10 25L26 9H46M70 55L54 71H36",ice,2)+
      radial(2,path("M4 30L12 36V44L4 50Z",ice,"#276389")));
    add("fr_rare_emerald_2", "rare", "emerald", "Сова дозору", "Пара срібних крил із зеленими кінчиками пір’їн",
      rim("#2b676a",4)+mirror(path("M20 15L3 8L5 22L1 19L6 37L2 35L9 51L14 26Z",ice,"#16484c",2)+
        path("M5 12L16 19L12 23ZM5 24L12 29L10 34ZM5 38L10 40L9 46Z",metal))+
      line("M26 10L40 4L54 10","#98ded3",3));
    add("fr_rare_imperial_3", "rare", "imperial", "Ліра Аполлона", "Дві мідні дуги тримають золотий місток струн",
      rim("#b9763f",3)+mirror(path("M20 12Q18 3 9 7Q1 12 8 28Q-1 51 20 67L39 76L34 68Q4 60 13 25Q8 14 14 13Z",gold,"#753515")+
        bead(14,11,3,"#71362c"))+line("M14 12Q40 4 66 12","#ffca75",3)+line("M32 7V11M40 6V10M48 7V11",sun,2.5));
    add("fr_rare_magma_4", "rare", "crimson", "Ковпак блазня", "Червоно-синій ковпак із трьома мідними бубонцями",
      rim("#873349",4)+path("M8 19Q12 1 32 9Q42 0 52 9Q69 4 72 19L55 15Q40 9 25 16Z","#de344d",ink)+
      path("M15 14L26 7L30 14L39 4L45 12L56 8L62 15Q38 8 15 18Z","#4a83dd")+
      line("M17 18Q40 6 63 18",gold,3)+jewel(40,5,3,gold)+mirror(jewel(8,20,3.5,gold)));
    add("fr_rare_carbon_5", "rare", "carbon", "Кажан дзвіниці", "Темні перетинки між срібними ребрами крил",
      rim(metal,3)+mirror(path("M16 20Q10 11 2 10L4 50Q7 38 12 38L17 24L27 11Z","#322348","#b7a3eb",1.8)+
        line("M4 13L10 37M4 13L15 26","#8a79bc",2)+path("M14 58L20 69L40 76L29 68Z",metal)));
    add("fr_rare_aurora_6", "rare", "aurora", "Щит капітана", "Широкі плечі морського щита сходяться біля кіля",
      path("M6 14L40 5L74 14V41Q74 63 40 76Q6 63 6 41Z","none","#143c50",7)+
      path("M6 14L40 5L74 14V41Q74 63 40 76Q6 63 6 41Z","none",metal,4)+
      mirror(path("M6 14L24 10L8 28Z",ice,"#13586f")+bead(11,17,2,"#20647b"))+line("M40 70V77",ice,3));
    add("fr_rare_cyber_7", "rare", "cyber", "Мідний компас", "Стрілка мандрівника в оправі з чотирма напрямками світу",
      rim("#ad562f",4)+rim("#ffd1a0",1.6,30)+turn(22.5,radial(8,line("M40 5V9","#e4b489",2)))+
      radial(4,path("M40 1L48 10L40 13L32 10Z","#dc9756","#56273b")+path("M40 2V12L46 10Z","#82eeff")));

    // Прикраси з рухомими деталями.
    add("fr_epic_emerald_0", "epic", "emerald", "Уроборос", "Смарагдовий змій ловить кінчик власного хвоста",
      line("M28 10A32 32 0 1 0 52 10L35 6","#183c37",9)+
      line("M28 10A32 32 0 1 0 52 10L35 6",metal,6.5)+rim("#c9f76e",1.6,32,"2 6")+
      path("M16 14L26 5L39 3L48 10L37 14L29 12L18 19Z","#16986e",gold,2)+
      fx("gleam",jewel(34,8,2.7,"#e5ff42")+line("M42 11L54 15L56 13M54 15L56 18","#ff647e")));
    add("fr_epic_imperial_1", "epic", "imperial", "Ланцюг Прометея", "Ланки з чорного заліза скуті розпеченими золотими скобами",
      radial(8,path("M34 4H46Q51 8 46 12H34Q29 8 34 4Z","none",metal,3)+
        turn(22.5,line("M33 9Q40 6 47 9",ink,5)+line("M33 9Q40 6 47 9",gold,3)))+
      fx("glint",rim(sun,1.7,32,"4 21")));
    add("fr_epic_magma_2", "epic", "magma", "Карти долі", "Чотири карти з мастями, вкритими вогняною емаллю",
      rim("#8d3648",5)+rim(gold,1.5,30)+
      radial(4,turn(45,path("M34 1H46V15H34Z",sun,"#873747",2)))+
      fx("gleam",turn(45,path("M40 4L44 8L40 13L36 8Z","#d91d43")+
        turn(90,path("M40 4Q48 11 41 10L42 13H38L39 10Q32 11 40 4",ink))+
        turn(180,path("M40 12C28 3 40 2 40 6C41 2 51 4 40 12","#d91d43"))+
        turn(270,bead(40,6,2.5,ink)+bead(38,9,2.4,ink)+bead(42,9,2.4,ink)+line("M40 9V12",ink,2)))));
    add("fr_epic_carbon_3", "epic", "carbon", "Кістяний шолом", "Сиві роги й пластини зі слонової кістки під черепом звіра",
      rim("#5f475d",5)+mirror(path("M28 12Q6 15 4 2Q0 21 20 22L12 31L11 46L4 60L3 39L10 20Z","#eee1bd","#584458")+
        line("M11 14L15 19M6 10L9 15M9 30L5 40","#b18470"))+
      path("M28 6L40 2L52 6L49 13L43 14L40 21L37 14L31 13Z",sun,ink)+
      fx("gleam",mirror(path("M31 8L39 10Q36 16 31 8","#cd2358"))));
    add("fr_epic_aurora_4", "epic", "aurora", "Сад німфи", "Кучеряві пагони з бірюзовими бутонами і рожевим цвітом",
      rim(metal,3)+mirror(line("M40 74Q8 68 8 49Q2 27 19 28Q10 29 7 17","#86ed82",2.5)+
        path("M12 52Q0 49 2 35Q11 39 12 52M9 31Q10 14 26 13Q23 24 9 31M15 57Q25 55 28 68Q14 68 8 59Z",metal,"#122e40"))+
      fx("gleam",radial(5,bead(40,6,4,"#f66dac")+bead(40,6,1.8,sun)))+
      mirror(jewel(8,31,3,"#3fffe3")));
    add("fr_epic_cyber_5", "epic", "cyber", "Нульовий сектор", "Розімкнені голографічні панелі проєктора",
      rim("#2572be",2,31,"32 17")+
      radial(4,path("M19 10L29 4H51L61 10L49 9H31Z",metal,"#75fcff")+line("M28 11H49","#ab76ff",2))+
      fx("glint",rim("#adffff",3,34,"7 4 2 28")));
    add("fr_epic_crimson_6", "epic", "crimson", "Печатка чаклунки", "Знаки на багряному воску спалахують під кутами п’ятикутника",
      path("M40 3L76 28L63 71H17L4 28Z","none","#762043",6)+rim(metal,2.5,30)+
      radial(5,path("M33 6L40 1L47 6L44 13H36Z","#871c4e","#fc88a5"))+
      fx("gleam",radial(5,line("M37 6L40 9L43 6M40 4V11",sun,1.7))));
    add("fr_epic_astral_7", "epic", "astral", "Друза аметисту", "Фіолетові кристали ростуть навскіс із двох розломів",
      rim("#8357dd",4)+rim("#dab2ff",1.5,30)+
      radial(2,path("M4 31L3 10L14 18L16 3L24 12L34 3L30 12L18 19L11 35Z",metal,"#d2baff")+
        path("M5 14L12 22L9 29ZM17 6L22 14L17 17Z","#f4b5ff"))+
      fx("gleam",radial(2,star(15,18,6)+star(30,8,3))));

    // Два незалежні шари руху.
    add("fr_mythic_magma_0", "mythic", "magma", "Роги Інферно", "Закручені роги демона обіймають потоки лави",
      rim("#721027",6)+rim("#ff8a19",2,30)+
      fx("burn",mirror(path("M19 28Q0 20 10 2L14 14L19 6L25 17L38 8L26 5L29 15Z","#ff6122")))+
      mirror(path("M23 18Q4 21 4 3Q0 27 15 33L4 39L11 54L19 63L11 35L31 12Z",metal,ink,2)+
        line("M7 19L15 26M11 18L20 22M17 18L22 19",sun,1.7))+
      fx("sparks",mirror(star(7,41,4)+star(19,11,3)+star(13,54,3))));
    add("fr_mythic_carbon_1", "mythic", "carbon", "Тіньові клинки", "Чотири вигнуті леза женуться за примарною іскрою",
      rim("#50288b",3)+fx("orbit",radial(4,path("M6 38Q10 10 42 2L35 12L24 12L15 24Z",metal,"#b897ff",1.6)+
        path("M12 23L37 5L27 12Z",ice)))+
      fx("glint",rim("#e06bff",2.6,31,"7 6 2 34")));
    add("fr_mythic_aurora_2", "mythic", "aurora", "Розлом часу", "Дві половини порталу зсуваються на межі епох",
      rim("#1b2850",6)+radial(2,path("M40 9L24 15L16 23L10 36L12 54L3 40L9 18L26 5L52 4Z",metal,ice)+
        path("M20 14L24 6L12 8L6 20Z","#6276ff","#aafaff"))+
      fx("glint",rim("#78fff1",2.4,29,"20 6 3 15"))+
      fx("reverse",radial(2,line("M9 26Q19 1 47 4","#ed9eff",2.6)+star(47,4,3))));
    add("fr_mythic_cyber_3", "mythic", "cyber", "Візор мисливця", "Бічні далекоміри та лазерний приціл стежать за ціллю",
      rim("#0b656f",4,32,"42 8")+mirror(path("M3 25L10 20L14 29L11 44L14 52L6 59L2 48Z","#142942",metal,2)+
        line("M14 19L25 8H36M12 60L26 72H34","#33fafd",3)+jewel(8,39,4,"#ff205c"))+
      fx("scan",mirror(line("M4 38H12","#fff",2.5)))+
      fx("gleam",path("M29 4L40 13L51 4Z","#e43270")+mirror(line("M16 16L24 10","#fff",3))));
    add("fr_mythic_crimson_4", "mythic", "crimson", "Крила суккуба", "Рвані багряні крила на шипастих кістяних дугах",
      rim(metal,4)+fx("burn",mirror(path("M19 15L2 3L6 27L2 21L7 55L12 33L22 20L34 9Z","#eb2355","#ffc194",1.8)))+
      mirror(path("M4 5L18 19L11 20L8 38L5 16L11 17ZM12 52L3 61L22 66L16 55L15 59Z",ink,"#ff688d"))+
      fx("gleam",mirror(jewel(15,18,4,"#ff1834")+line("M11 32L8 47","#ff7860",3))));
    add("fr_mythic_astral_5", "mythic", "astral", "Горизонт подій", "Над чорною дірою схрещуються два акреційні диски",
      rim("#060217",9)+rim("#c78afe",2,29)+rim("#705ff9",1.5,36)+
      fx("orbit",`<ellipse cx="40" cy="40" rx="38" ry="29" stroke="${metal}" fill="none" stroke-width="3"/>`+star(3,40,3))+
      fx("reverse",`<ellipse cx="40" cy="40" rx="28" ry="38" stroke="#fe9966" fill="none" stroke-width="2.5"/>`+star(40,3,3)));
    add("fr_mythic_frost_6", "mythic", "frost", "Фаланга Борея", "Чотири крижані списи охороняють щит північного вітру",
      rim("#244e96",6)+rim(ice,1.4,29)+radial(4,path("M2 2L19 8L26 15L19 19L15 26L8 19Z",metal,ice)+
        path("M4 4L19 18L10 17Z","#dcffff")+line("M22 9L32 6L28 11","#72eaff",3))+
      fx("gleam",radial(4,star(13,13,6)))+fx("glint",rim("#66eeff",3,33,"14 12 2 24")));
    add("fr_mythic_emerald_7", "mythic", "emerald", "Терни Медузи", "Отруйні колючки пробиваються крізь смарагдову броню",
      rim("#164a48",7)+fx("orbit",radial(9,path("M29 10L37 7L35 2L49 7L43 12Z",metal,"#92f365")))+
      mirror(path("M2 33L12 39L4 45L14 47L10 58L19 60L16 68L3 54Z","#164b40","#8fff96"))+
      fx("gleam",mirror(bead(8,46,3,"#d4ff47")+star(16,62,4))+rim("#deff52",1.6,29,"3 7")));

    // Золото, опал, незалежні орбіти й локальні відблиски.
    add("fr_legendary_aurora_0", "legendary", "aurora", "Крила серафима", "Шість крил із перламутру несуть золотий німб",
      rim(gold,5)+fx("reverse",rim(opal,2.5,29,"14 4 2 4")+radial(3,star(40,11,4)))+
      fx("burn",mirror(path("M18 27Q3 22 3 3L20 14L28 11L16 32L3 23L9 35L2 32L8 51L13 40L19 61L6 53L20 70L24 62Z",opal,gold,2)))+
      mirror(path("M5 8L21 19L16 22ZM5 27L14 33L10 39ZM10 58L23 65L20 68Z",sun)+
        line("M9 41L14 51L9 48M20 16L30 10",gold,2.5))+
      `<ellipse cx="40" cy="7" rx="17" ry="4.5" stroke="${gold}" stroke-width="3" fill="none"/>`+
      jewel(40,10,4,"#36daee")+fx("gleam",star(40,9,6)+mirror(star(10,22,4))));
    add("fr_legendary_cyber_1", "legendary", "cyber", "Механізм Хроноса", "Три золоті циферблати відлічують секунди до зупинки часу",
      rim(ink,8)+rim(gold,2,28.5)+fx("orbit",rim(opal,4,33,"1 4.18")+rim(gold,1.6,36))+
      radial(3,jewel(40,9,7,gold)+bead(40,9,5,"#142d49")+
        line("M40 5V9L43 11",sun,1.8)+path("M27 7L21 17L33 12ZM53 7L59 17L47 12Z",gold))+
      fx("reverse",radial(3,turn(60,star(40,6,5)+bead(46,7,1.8,ice))))+
      fx("gleam",radial(3,star(35,6,4))));
    add("fr_legendary_crimson_2", "legendary", "crimson", "Рубінова троянда", "Пелюстки з рубінового скла розкриваються на золотій лозі",
      rim(gold,3)+fx("reverse",rim(opal,2.2,30,"11 4 1 7"))+
      radial(5,path("M22 14Q29 2 37 10Q40 0 43 10Q51 2 58 14L48 12L40 17L32 12Z",metal,gold,1.7)+
        path("M35 7L40 2L45 7L40 14Z","#fb3861",gold)+
        turn(36,path("M32 8Q40 1 48 9L40 12Z",opal,gold)))+
      fx("gleam",radial(5,star(40,8,4)))+fx("orbit",radial(5,bead(40,3,1.8,sun))));
    add("fr_legendary_astral_3", "legendary", "astral", "Карта небосхилу", "Сім зірок Великої Ведмедиці над рухомим зодіаком",
      rim("#19205d",7)+rim(gold,1.5,29)+rim(opal,2,35)+
      fx("reverse",radial(12,line("M37 9L40 6L43 9M40 6V11",gold,1.6)))+
      path("M4 22L16 8L29 11L40 4L52 6L65 5L59 15L52 6","none",gold,2)+
      [[4,22],[16,8],[29,11],[40,4],[52,6],[65,5],[59,15]].map(([x,y])=>jewel(x,y,2.4,opal)).join("")+
      fx("orbit",radial(3,star(40,4,4)+bead(47,5,1.6,ice)))+
      fx("gleam",star(16,8,6)+star(59,15,5)+star(41,4,4)));
    add("fr_legendary_frost_4", "legendary", "frost", "Діадема Скаді", "Семипроменева крижана діадема зі скандинавськими рунами",
      rim(metal,5)+fx("glint",rim(sun,2.2,30,"6 3 2 13"))+
      mirror(path("M2 39L11 14L15 23L17 5L25 14L29 2L35 11L40 1L40 13L21 19L10 36L6 55Z",opal,gold,2)+
        path("M10 22L5 36L13 28ZM18 8L25 15L20 17ZM29 5L33 12L27 13Z",ice)+
        path("M6 48L21 65L35 70L26 75L12 63Z",metal,gold))+
      jewel(40,10,5,metal)+fx("gleam",mirror(star(17,12,6)+star(10,55,4))+star(40,9,6))+
      fx("orbit",radial(6,bead(40,4,1.7,ice)+bead(45,5,1,sun))));
    add("fr_legendary_emerald_5", "legendary", "emerald", "Дракони раю", "Два нефритові дракони сперечаються за перлину безсмертя",
      rim(gold,5)+fx("glint",rim(opal,3,32,"6 3"))+
      mirror(path("M31 70L16 70L20 65Q-2 52 7 32L2 28L10 24L5 9L19 14L16 3L29 10L36 8L33 16L22 17L13 29Q1 55 31 70Z",metal,gold,1.8)+
        path("M14 24L5 8L17 17L12 2L23 13ZM9 42L2 53L13 50Z",gold)+
        path("M19 14L28 12L24 16Z",sun)+line("M34 12Q18 23 10 16",sun,1.5))+
      fx("orbit",radial(4,star(40,4,3)+bead(46,5,1.5,"#80ffcb")))+
      jewel(40,8,6,opal)+fx("gleam",star(40,7,6)+mirror(star(21,14,3))));
    add("fr_legendary_imperial_6", "legendary", "imperial", "Брама Пантеону", "Золоте склепіння спирається на опалові колони",
      rim(gold,3)+fx("reverse",rim(opal,2,29,"18 6")+radial(4,star(40,11,3)))+
      mirror(path("M3 23H14L11 30V52L15 62H2L6 52V30Z",gold,ink)+
        line("M8 31V52",opal,3)+path("M3 23L12 11L40 2V10L22 14L14 23Z",gold,ink)+
        line("M8 19L19 12L36 7","#fff1a9",2)+path("M3 65H19L40 73V77L12 71Z",gold))+
      fx("glint",rim(sun,1.4,30,"4 9 2 8"))+
      jewel(40,8,5,"#ea2b52")+fx("gleam",mirror(star(9,24,5)+star(8,57,4))+star(40,7,5)));
    add("fr_legendary_magma_7", "legendary", "magma", "Вінець наднової", "Золоті спалахи вириваються за межі райдужної корони зорі",
      rim("#a32f2a",6)+fx("orbit",radial(12,path("M32 9L41 1L43 7L48 10L40 12Z",gold,"#fc7d29",1)+
        path("M38 8L41 3L42 9Z",sun)))+
      fx("reverse",rim(opal,3,30,"12 4")+radial(6,star(40,10,4)))+
      radial(4,path("M30 11L40 3L50 11L40 15Z",gold,ink)+jewel(40,9,3.8,"#ff381e"))+
      fx("gleam",radial(4,star(40,9,6))));
    return frames;
  })();

  // ===== 3C. АВАТАРИ РИНКУ (45 шт = по 9 на рідкість) =====
  // Окремі ілюстрації. Спільні лише векторні примітиви, матеріали й освітлення.
  const MARKET_AVATARS = (() => {
    const ink = "#171426", white = "#fff8db", gold = "@gold", prism = "@prism";
    const p = (fill, d, stroke = "none", width = 2) =>
      `<path fill="${fill}" d="${d}" stroke="${stroke}" stroke-width="${width}"/>`;
    const line = (color, d, width = 2) => p("none", d, color, width);
    const dot = (fill, cx, cy, r) => `<circle fill="${fill}" cx="${cx}" cy="${cy}" r="${r}"/>`;
    const motion = (kind, art) => `<g class="portrait-${kind}">${art}</g>`;
    const glint = (x, y, r) => `<path transform="translate(${x} ${y}) scale(${r})" fill="#fff" d="M0-1 .2-.2 1 0 .2.2 0 1-.2.2-1 0-.2-.2Z"/>`;
    const common = [
      ["Щит Лавра", "Бронзовий щит переможця першої дуелі", "#354440",
        dot("#d4b478",32,32,24)+dot("#875938",32,32,21)+dot("#b88750",32,32,17)+
        p("#58412f","M32 15L37 26L46 28L39 36L40 44L32 40L24 44L25 36L18 28L27 26Z")+
        p("#e5c68b","M32 19L35 29L42 30L32 36L22 30L29 29Z")+
        p("#e5c68b","M31 51Q13 48 13 29L20 37L19 31L26 44L25 39ZM33 51Q51 48 51 29L44 37L45 31L38 44L39 39Z")],
      ["Глек із тріщиною", "Остання вціліла амфора в залі тренувань", "#3e363b",
        line("#d39772","M22 20C-2 9 9 39 20 36M42 20C66 9 55 39 44 36",4) +
        p("#bb7053","M20 11H44L40 21C62 33 40 45 40 50L43 54H21L24 50C24 45 2 33 24 21Z") +
        line("#edb98a","M20 12H44M16 30H48",4) + p("#3e363b","M29 10H35L30 23L37 27L27 42L32 28L26 24Z")],
      ["Жабка Квася", "Проковтнула муху й замислилася", "#394850",
        dot("#94ac70",19,22,12)+dot("#94ac70",45,22,12)+p("#94ac70","M4 39Q5 18 32 21Q59 18 60 39Q57 55 32 56Q7 55 4 39")+
        dot("#e4dfa9",19,22,8)+dot("#e4dfa9",45,22,8)+dot("#283530",23,23,4)+dot("#283530",41,20,4)+line("#283530","M14 39Q28 48 50 37",3)],
      ["Сірий муркотун", "Проспав початок дуелі", "#665653",
        p("#a2a4ab","M8 41L11 9L26 20H38L54 9L56 42Q35 67 8 41")+
        p("#585967","M23 19L27 28L30 18L33 29L37 18L41 24L43 17")+
        line("#292936","M14 32Q19 38 25 32M39 32Q45 38 50 32M29 39H35L32 42ZM32 42Q29 48 24 44M32 42Q36 48 40 44M16 41L4 39M48 41L60 39",2.5)],
      ["Іржавий клинок", "Защерблений меч із підвалу зброяра", "#374149",
        line("#91573d","M13 51L25 39",7)+p("#b6b8ac","M18 35L39 14L52 12L50 25L42 33L41 28L37 37L29 45Z")+
        p("#91573d","M25 41L50 15L37 32L35 38L29 44ZM34 21L40 17L37 24") + line("#d1a970","M13 32L32 51M11 48L16 53",5)],
      ["Мумія навиворіт", "Заплуталася у власних бинтах", "#4d5654",
        dot("#c6b493",32,32,24)+p("#2c2930","M8 26L54 18L56 34L10 40Z")+dot("#eee1c2",23,32,6)+dot("#eee1c2",42,28,4)+dot("#2c2930",25,32,2)+dot("#2c2930",43,27,1.6)+
        line("#87755e","M16 15L37 20M9 39L50 48M19 53L36 45M29 10L48 18") + line("#eee1c2","M7 24L53 16M10 42L58 34",5)],
      ["Миша в сирі", "Запаслася провізією на весь турнір", "#454254",
        dot("#bca39c",16,20,10)+dot("#bca39c",44,16,9)+dot("#bca39c",31,29,16)+dot(ink,25,25,2.6)+dot(ink,38,24,2.6)+dot(ink,32,32,3.6)+
        p("#dbad55","M6 41L53 31V50L14 55Z")+dot("#94623a",22,46,4)+dot("#94623a",42,40,3)],
      ["Чобіт велетня", "Один крок до перемоги", "#45504f",
        p("#936245","M12 11H37L34 32Q51 29 55 44L51 50H12Z")+p("#583f36","M12 43Q34 47 55 42V51H30L25 47V51H11Z")+
        line("#d9b98a","M12 15H38M23 23L34 25M22 30L33 32M21 37L32 39",4)],
      ["Равлик-спринтер", "Ще долає перше коло", "#443d42",
        line("#a7ad78","M45 37L41 17M48 35L55 20",3)+dot("#d1cf9c",41,17,4)+dot("#d1cf9c",54,20,4)+
        p("#a7ad78","M6 47L38 36Q49 20 55 34Q56 50 42 50Z")+dot("#bd7951",24,30,16)+line("#5e4035","M29 43C7 47 6 16 26 20C41 22 33 39 24 35Q18 32 24 28",3)]
    ];
    const rare = [
      ["Тризуб припливу", "Піднімає хвилі над списами гоплітів", "#147eab",
        p("#07335b","M0 36Q18 20 34 42Q49 54 64 29V64H0")+line("#66e5ff","M0 36Q15 26 31 42T66 28",4)+
        p(gold,"M29 58V39Q10 38 10 17L19 25H16Q19 32 29 33V21H24L32 6L40 21H35V33Q45 32 48 25H45L54 17Q54 38 35 39V58Z",ink,1.5)+glint(32,16,5)],
      ["Качка-гопліт", "Вимагає поєдинку за останню крихту", "#168899",
        p("#bd3445","M14 22Q12 0 44 6L51 15Q32 9 30 23Z",ink)+
        p(white,"M13 56Q24 51 18 29L47 22Q56 47 39 50L43 64Z",ink)+
        p("#efa22b","M36 39Q46 33 58 37Q61 46 45 46L34 43Z",ink)+line("#9c471d","M40 41H57")+
        dot(ink,41,31,4)+dot(white,42,30,1.4)+p(gold,"M9 31Q13 6 36 13Q48 14 53 26H29L25 46L13 42L16 31Z",ink)+line(white,"M16 24Q20 17 29 17")],
      ["Король Отетерій", "Корона з’їхала від подиву", "#874478",
        p("#d3bbae","M24 56V46Q10 43 13 28Q18 12 40 17Q55 21 52 36L43 46V56Z",ink)+dot(white,31,32,17)+
        dot(ink,23,33,7)+dot(ink,42,31,8)+dot(white,25,31,2)+dot(white,40,29,2)+dot(ink,33,49,5)+p(ink,"M29 42L32 36L36 42Z")+
        p(gold,"M13 26L7 13L19 16L23 6L31 12L39 5L38 19Z",ink)+dot("#b72552",24,16,3)],
      ["Блазень арени", "Уже знає, хто сміятиметься останнім", "#287693",
        dot("#f45b38",12,23,12)+dot("#ff9844",22,13,10)+dot("#e34043",47,15,12)+dot("#ff853b",55,29,11)+dot("#ee4541",9,39,10)+
        p("#ffe8c6","M11 35Q11 12 32 14Q54 12 54 34Q52 57 32 59Q13 56 11 35",ink)+
        p("#23609a","M15 35L22 16L28 34ZM37 33L44 17L50 35Z")+line(ink,"M17 26L25 30M39 30L47 26",3)+
        p(white,"M15 37Q34 46 50 35Q34 65 15 37Z","#bb213e",3)+dot("#f62638",32,34,7)+dot(white,30,31,2)],
      ["Поштова ворона", "Несе виклик із печаткою арени", "#c58147",
        p("#24223e","M6 52L16 31Q10 11 31 9Q44 8 47 21L57 29L39 32L47 58Z",ink)+p("#555583","M12 48Q18 29 31 32L23 40L28 40Z")+
        dot(white,36,20,5)+dot(ink,38,20,3)+p(gold,"M43 21L60 30L39 29Z")+p(white,"M27 33L55 29L57 46L29 50Z",ink)+line("#ad7051","M28 34L43 42L55 30")+dot("#c53248",43,42,4)],
      ["Краб на варті", "Грізно клацає обома клешнями", "#126387",
        line("#ed6651","M13 25Q11 42 30 37T52 25M22 40L12 45L10 52M42 40L52 45L54 52M27 44L21 53M37 44L43 53",4)+
        p("#fc7347","M17 10L13 22L6 17Q2 36 19 30Q30 21 17 10M47 10L51 22L58 17Q62 36 45 30Q34 21 47 10",ink)+
        p("#c83046","M15 37Q32 19 49 37Q43 55 21 47Z",ink)+dot(white,26,29,6)+dot(white,38,29,6)+dot(ink,28,30,3)+dot(ink,36,30,3)+line(white,"M26 40Q32 45 38 40")],
      ["Крила вісника", "Срібний знак гінців Гермеса на чорненій сталі", "#325085",
        p("#162036","M4 17L25 24L32 17L39 24L60 17L55 34L44 45L32 54L20 45L9 34Z",ink)+
        p("#d4f4ff","M4 16L26 23L28 41L14 37L10 31L21 33L8 27L6 23L20 27ZM60 16L38 23L36 41L50 37L54 31L43 33L56 27L58 23L44 27Z")+
        p("#769aca","M14 38L27 41L31 48L21 45ZM50 38L37 41L33 48L43 45Z")+
        dot(gold,32,31,11)+dot("#202545",32,31,8)+p(white,"M35 23L26 32H31L29 39L38 29H33Z")+glint(39,23,4)],
      ["Циклоп-сміхотун", "Підморгнув і на мить осліп", "#bc5047",
        dot("#538983",32,36,25)+dot("#8abb94",29,33,21)+p(white,"M23 17L34 4L39 17Z",ink)+
        p("#254352","M12 26Q32 6 52 26Q31 14 12 26")+line(ink,"M21 31Q32 23 43 31",4)+p(ink,"M16 36Q33 43 48 35Q38 64 16 36")+p(white,"M25 39L32 40V46L25 45Z")+p("#ee7069","M25 48Q33 43 40 48Q34 56 25 48")],
      ["Лицар реп’яха", "Замість пера носить польову квітку", "#477654",
        line("#99df66","M32 21Q28 10 42 11",3)+p("#f791cf","M41 15L34 7L43 8L47 3L49 10L55 12L46 17Z")+
        p("#97b1c6","M13 26Q30 3 50 23L51 43L32 57L14 44Z",ink)+p("#46537a","M32 16L50 25V43L32 56Z")+
        p(ink,"M10 23L32 28L55 22L51 34L32 38L13 34Z")+line(white,"M11 23L32 28L54 22M20 39L21 43M26 40L27 47M33 41V50",2.5)+dot(gold,46,40,4)]
    ];
    const epic = [
      ["Сова Афіни", "Читає наміри ворога в місячному сяйві", "#673db7",
        dot("#b6adff",32,29,24)+p("#392652","M6 11L26 21H38L58 11L52 35L55 55L32 63L9 55L12 35Z",ink)+
        p("#9575db","M9 21L31 29L55 21L48 39L32 52L15 38Z")+dot(ink,21,32,10)+dot(ink,43,32,10)+
        motion("pulse",dot("#ffce39",21,32,8)+dot("#ffce39",43,32,8))+dot(ink,23,31,4)+dot(ink,41,31,4)+
        p(gold,"M26 36L32 32L38 36L32 46ZM20 19L32 6L44 19L32 26Z")+line(white,"M14 23L30 29M50 23L34 29M24 48L32 54L40 48")],
      ["Капітан Вісім Рук", "Загубив око, але втримав штурвал", "#086ba7",
        line("#6df3e0","M0 21Q32 43 64 21M0 15Q32 37 64 15")+
        motion("sway",line("#fa5589","M22 36Q10 54 6 36M27 41Q15 62 13 48M36 42Q50 68 51 45M43 37Q57 52 59 32M32 40Q24 54 33 57",6))+
        dot("#ad225a",32,32,19)+dot("#ff7490",30,30,16)+dot(white,24,31,7)+dot(ink,26,32,4)+dot(ink,41,31,8)+line(ink,"M17 20L45 31",3)+
        p("#222142","M6 24L14 12L20 15Q33-4 44 15L54 11L58 23Z",gold)+line(white,"M28 12L36 19M36 12L28 19",3)+dot(ink,32,42,4)],
      ["Сфінкс на канікулах", "Сховав загадку за темними окулярами", "#e46549",
        dot("#ffc445",32,30,23)+p("#184b95","M2 57L11 18Q32-4 53 18L62 57L42 53H22Z",gold)+
        line("#43d7ef","M9 27L19 30M7 35L17 38M6 44L18 46M55 27L45 30M57 35L47 38M58 44L46 46",4)+
        p(gold,"M15 18Q32 9 49 18L47 41L32 54L17 41ZM28 12L32 4L36 12L32 22Z",ink)+
        p(ink,"M9 24H55L51 36Q36 42 34 29H30Q27 42 13 36Z")+motion("pulse",line("#6dfaff","M16 33L23 26M22 34L29 27M39 33L46 26",2.5))+
        line("#873523","M26 42Q33 46 39 40",2.5)],
      ["Астральна сфера", "Два супутники прокладають шлях між сузір’ями", "#4527a2",
        dot("#a3e9ff",32,32,20)+dot("#15205f",32,32,18.5)+
        p("#5350d4","M15 35Q14 16 34 14L41 18L31 22L35 28L26 31L22 42Z")+
        p("#33d6df","M17 30Q22 14 35 16L23 23L26 26ZM39 29L49 28L47 37L40 44L37 41L42 35Z")+
        motion("spin",line("#ffc2fa","M12 33C-8 64 73 25 53 19",2.6)+dot(white,12,43,4)+dot("#ff9bdc",50,23,3))+
        motion("pulse",glint(26,22,6)+glint(47,47,4)+glint(14,13,3))],
      ["Хом’як-берсерк", "За останню насінину б’ється до кінця", "#dc3136",
        p("#ffb337","M0 45L11 26L7 9L24 22L32 0L40 21L59 9L53 30L64 48Z")+
        dot("#b24c28",16,19,10)+dot("#b24c28",48,19,10)+dot("#f18f40",32,34,23)+dot("#ffdea2",18,41,13)+dot("#ffdea2",46,41,13)+
        p("#395484","M11 21L22 10H42L53 21L35 19L32 29L29 19Z",ink)+dot(gold,32,14,5)+
        p(ink,"M12 23L29 29Q20 42 12 23M52 23L35 29Q44 42 52 23M27 35H37L32 40ZM21 50Q32 30 43 50Z")+
        motion("pulse",line("#ff5021","M18 28L24 30M46 28L40 30",3))+p(white,"M27 42H37V49H27Z")+line(ink,"M32 42V49",1)],
      ["Меч у камені", "Вибере того, хто зрушить скелю", "#4b3197",
        p("#ab8cff","M31 41L0 20L28 31L16 0L33 30L58 2L40 31L64 19Z")+
        p("#453c72","M3 51L17 37L39 34L53 40L64 58L29 64Z",ink)+p("#887abc","M6 49L17 37L39 34L50 40L30 46Z")+
        motion("sway",line("#763344","M32 8V20",6)+p("#c6faff","M25 20H39L35 40H29Z",ink)+p("#398ddc","M32 21H38L34 40H32Z")+
        p(gold,"M13 14L30 18L51 14L46 23H18Z",ink)+dot(gold,32,8,4))+motion("pulse",line("#56faff","M32 41L22 46L26 49L16 55M34 41L40 46L38 51"))],
      ["Лисиця чарівниці", "Заманює мандрівників блакитним вогником", "#204283",
        motion("sway",p("#54ffee","M5 47Q-2 31 10 22L8 37Q20 23 16 10Q33 36 5 47M51 47Q65 40 55 19Q71 35 58 49"))+
        p("#fb542d","M10 8L29 20L39 17L55 7L49 30L54 38L32 56L9 38L15 32Z",ink)+
        p("#82224a","M15 15L24 22L19 28ZM50 15L41 22L46 28Z")+p(white,"M10 33L26 38L32 47L38 38L54 33L48 43L32 56L14 43Z")+
        line(ink,"M16 29L26 34M48 29L38 34",3)+p(ink,"M26 46H38L32 52Z")+p(gold,"M28 24L32 15L36 24L32 34Z")],
      ["Мандрівний гриб", "Виростив цілий ліс на власному капелюсі", "#008570",
        line("#84ff98","M1 49L10 31L14 47M50 48L57 27L63 51")+
        p("#ffdab1","M21 28H43Q39 38 49 51Q31 60 15 51Q25 38 21 28Z",ink)+
        p("#ec2364","M5 32Q8 12 31 9Q51 7 59 29Q52 38 32 33Q15 39 5 32Z",ink)+p("#ff8160","M10 27Q19 5 40 13Q23 12 18 26Z")+
        dot(white,22,22,5)+dot(white,39,17,3)+dot(white,47,26,4)+line(ink,"M27 39V43M37 39V43",3)+line("#98383a","M29 47Q32 50 35 47")+
        motion("rise",glint(13,40,5)+glint(51,13,4)+glint(34,26,4))],
      ["Лютня сирени", "Її струни підкорюють морські течії", "#0b6288",
        p("#15b5bc","M0 38Q15 14 27 34Q10 30 17 49Q36 60 64 27V64H0")+
        motion("sway",p("#bf4475","M36 26Q36 43 26 52Q9 59 8 41Q8 26 36 26Z",gold,3)+
        dot(ink,23,39,7)+line(gold,"M24 38L47 11M39 12L48 20M45 8L53 15",5)+line(white,"M16 43L43 13M20 47L48 16",1.4)+line(gold,"M14 40L23 48",3))+
        motion("rise",line("#9fffff","M17 19V12L25 10V17M47 43V30L55 34",2.5)+dot(white,14,19,3)+dot(white,22,17,3)+dot(white,44,43,4))]
    ];
    const mythic = [
      ["Цербер Тартару", "Три пащі пильнують єдиний вихід", "#ea2539",
        motion("flare",p("#ff9831","M0 53L5 14L17 28L24 3L32 19L47 2L46 21L60 12L63 54Z"))+
        p("#76223e","M2 34L8 27L9 13L22 24L32 19L44 24L55 13L56 27L62 34L56 45L46 43L40 61H24L18 43L8 45Z",ink)+
        p(ink,"M3 34L8 30L11 34L18 35L11 44L8 38ZM61 34L56 30L53 34L46 35L53 44L56 38Z")+
        p(ink,"M16 14L26 21L32 18L38 21L48 14L45 36L42 51L32 58L22 51L19 36Z","#ff6440")+
        p("#9c2846","M23 24L32 28L41 24L32 37Z")+
        motion("pulse",p("#ffe266","M9 29L17 27L15 32ZM55 29L47 27L49 32ZM19 30L30 34L26 37ZM45 30L34 34L38 37Z"))+
        p(white,"M5 35L15 37L11 42L10 38ZM59 35L49 37L53 42L54 38ZM22 43L32 46L42 43L38 54L36 48H28L26 54Z")+p("#ff4952","M26 39H38L32 44Z")],
      ["Крижаний рев", "Білий ведмідь розколює льодовик", "#117cd9",
        motion("rise",p("#68ffff","M2 50L7 12L14 36L30 1L43 30L60 10L57 45Z"))+
        dot("#6582db",16,18,9)+dot("#6582db",48,18,9)+p("#ddffff","M8 34L19 14L34 10L48 18L57 36L46 52L31 59L14 49Z",ink)+
        p("#63b9ed","M32 11L48 18L57 36L46 52L31 59L40 31Z")+p("#132250","M12 23L27 27L25 32ZM52 23L37 27L39 32ZM23 30H41L32 38ZM18 36Q32 42 46 36L40 53L32 56L24 53Z")+
        p(white,"M21 38L27 40L24 47ZM43 38L37 40L40 47Z")+motion("pulse",p("#3affff","M25 51Q32 41 39 51L32 54Z")+line("#fff","M6 42L15 40M47 43L57 46"))],
      ["Неонова маска клинка", "Два плазмові леза сходяться на переніссі", "#6024ac",
        motion("pulse",line("#ff45a8","M3 36L17 52L14 39M61 36L47 52L50 39",3))+
        p("#171434","M6 12L25 20L32 8L39 20L58 12L51 34L46 46L32 57L18 46L13 34Z","#70ffff")+
        p("#593594","M7 14L26 23L32 33L18 29ZM57 14L38 23L32 33L46 29ZM19 39L29 42L32 55Z")+
        p("#b646bb","M32 10L37 21L32 30L27 21ZM45 39L35 42L32 55Z")+
        motion("pulse",p("#62ffff","M12 23L30 33L21 34ZM52 23L34 33L43 34Z"))+
        line("#ff62c3","M22 38L32 42L42 38M26 44L32 47L38 44")+glint(32,19,4)],
      ["Вулканічний титан", "Його кулак прокидається разом із вулканом", "#e93b19",
        motion("flare",p("#ffc327","M0 43L12 8L17 26L37 0L43 21L56 7L63 54Z"))+
        p("#54253c","M16 62L20 46L8 31L12 17L21 18L25 10L33 13L39 9L46 15L52 16L55 36L43 48L48 62Z",ink,3)+
        p("#9f3950","M11 28L13 18L20 19L18 31ZM24 13L32 14L29 29L21 30ZM38 12L45 16L41 30L33 27ZM48 17L53 19L51 32L45 30Z")+
        motion("pulse",line("#ffbf26","M21 17L19 31L27 41L33 37L42 45M33 13L30 28L50 34M44 16L41 31M28 46L33 51L29 60",2.5))+
        p("#813051","M9 32L18 26L36 31L30 39L21 37L17 43Z",ink)+line("#ff7154","M12 31L19 28L32 32")],
      ["Вісник чуми", "Збирає зелені випари в дзьобі з міді", "#008974",
        motion("rise",line("#80ff6e","M7 51Q19 42 7 34T9 11M51 56Q65 46 56 34T55 11",4))+
        p("#192639","M4 61L20 38L18 23L49 17L52 44L63 60Z","#57fddb")+
        p("#dfb66c","M45 24Q45 40 32 42L8 51Q13 27 29 22Z",ink)+p("#9b5739","M9 50L22 38L39 35L30 42Z")+
        dot(ink,32,31,10)+motion("pulse",dot("#9aff44",32,31,7)+glint(30,29,4))+
        p(ink,"M5 25L19 18L17 9L42 5L46 16L59 19Z","#ae71ff")+line(gold,"M20 16L44 13",3)+line("#58f5cd","M32 45L44 53L50 40",3)],
      ["Пекельний баран", "Висікає іскри спіральними рогами", "#a61965",
        motion("flare",p("#ff5341","M6 44L3 17L24 23L31 0L39 22L60 10L57 49Z"))+
        p("#401536","M13 24L32 14L51 24L40 53L32 58L24 53Z","#ff8954")+
        line(gold,"M23 25C24 3 0 11 8 32Q14 44 18 28M41 25C40 3 64 11 56 32Q50 44 46 28",6)+
        p("#c22d49","M25 22L32 12L39 22L32 44ZM23 46L32 42L41 46L32 54Z")+
        motion("pulse",line("#fff366","M18 32L27 36M46 32L37 36",3))+line(ink,"M27 46L32 49L37 46",3)],
      ["Грім морів", "Корабель-привид пливе просто на блискавку", "#3e36a6",
        motion("pulse",p("#91ffff","M18 0L3 26L14 23L6 47L24 15L13 19ZM52 4L43 26L54 23L47 38L64 15L51 20Z"))+
        motion("sway",line(gold,"M32 6V47M17 17H48M11 30H54",3)+
        p("#14e4e7","M18 18H46L51 28H14ZM15 31H51L55 40H10Z",ink)+p("#266aa3","M32 18H46L51 28H32ZM32 31H51L55 40H32Z")+
        p(ink,"M5 39L36 45L59 37L46 54H18Z",gold)+p("#ff428c","M33 5L49 10L33 14Z"))+
        line("#5cfaff","M4 52Q13 46 22 52T40 52T60 52",4)],
      ["Скорпіон помсти", "Заніс розпечене жало над пісками", "#c01c44",
        line("#ff7133","M10 46L22 37L9 31M14 52L24 43L30 54M37 42L45 49L51 44",3)+
        line("#311439","M27 43C64 66 70 2 34 12",10)+line("#ff9364","M44 43L47 51M51 37L59 40M51 27L59 25M44 17L48 10",3)+
        motion("sway",p(gold,"M39 8Q21 3 23 24L39 15Z",ink))+
        p("#8f2451","M17 38L24 26L36 30L39 42L26 49ZM21 30Q1 32 10 14L14 22L19 15ZM34 29L40 18L41 25L48 20Q49 36 34 34Z",ink)+
        motion("pulse",dot("#fff64c",26,32,2.5)+dot("#fff64c",32,34,2.5))],
      ["Банші затемнення", "Її крик гасить останній промінь сонця", "#732cbd",
        dot("#ed58bd",32,28,25)+dot("#221541",35,25,22)+
        motion("flare",p("#59f8fa","M0 48Q15 41 8 12L19 20Q30-5 46 14L56 7Q50 26 64 38L52 35L59 57L35 52L9 60L14 42Z"))+
        p("#382364","M9 49L18 19Q34 3 47 21L57 50L32 64Z")+p("#beb6ff","M17 29L36 14L47 29L42 45L32 54L22 45Z")+
        p("#23123d","M17 28L29 30L24 42ZM47 28L35 30L40 42ZM27 46Q32 26 37 46Q32 54 27 46")+
        motion("pulse",line("#ff43bd","M20 30L26 32M44 30L38 32",2.6)+glint(32,22,5))]
    ];
    const legendary = [
      ["Егіда Горгони", "Живі змії охороняють золоту егіду Афіни", "#037876",
        dot(gold,32,32,24)+dot("#102346",32,32,21)+
        motion("sway",line(prism,"M20 40C-5 22 30 28 13 12M26 27Q15 11 30 8M40 31Q57 13 42 10M45 47C67 22 39 33 54 19",5)+
        dot(gold,13,12,4)+dot(gold,54,19,4)+dot(ink,13,12,1.5)+dot(ink,54,19,1.5))+
        p("#299690","M14 28L32 15L50 28L43 45L32 54L21 45Z",gold,2.5)+p("#174559","M32 17L48 28L42 44L32 51L37 39L32 37Z")+
        p(gold,"M11 20L27 24L32 10L37 24L53 20L42 30L32 26L22 30Z",ink)+
        motion("pulse",line("#eaff61","M19 32L28 35M45 32L36 35",3))+line(gold,"M27 44L32 42L37 44M29 47H35")+glint(32,20,5)],
      ["Фенікс світанку", "Розпалює крила над попелом старого сонця", "#c02854",
        dot("#ffba32",32,25,18)+dot("#fff1a8",32,25,14)+
        motion("flare",p(prism,"M32 58Q4 43 1 12L15 28L10 4L33 32L55 3L50 27L63 11Q58 48 32 58",gold))+
        p("#d32a46","M31 53L10 33L25 39L15 20L33 34L50 19L41 38L56 30Z",gold)+
        p(gold,"M19 60Q40 43 27 32Q21 24 38 20L44 12L32 16L28 10L24 19L17 25L26 26Q39 34 19 60Z",ink,1.5)+
        p("#ff7034","M28 61Q42 43 33 31Q53 44 28 61")+dot(ink,29,21,2)+motion("rise",glint(12,34,5)+glint(46,35,6)+glint(32,52,4))],
      ["Зевс Громовержець", "Кує блискавку в грозових хмарах Олімпу", "#2444b6",
        motion("pulse",p("#86ffff","M11 8L1 36L13 31L5 58L22 22L10 26ZM54 4L43 32L54 29L47 57L64 20L53 24Z"))+
        dot("#9ca7ed",31,27,21)+p("#b46d56","M15 25L28 15L47 22L43 39L31 48L18 37Z",ink)+
        p("#fcaf69","M18 24L29 19L32 27L29 33L34 35L24 38Z")+
        motion("sway",p(white,"M14 20L9 33L15 31L13 46L20 42L23 55L28 50L33 62L40 48L44 52L51 30L45 34L44 27L39 37L32 35L24 37Z","#879fe0"))+
        p(white,"M9 25L17 12L27 13L34 5L50 13L54 26L33 17Z")+
        p(gold,"M10 12L26 18L32 7L38 18L54 12L46 24L32 20L18 24Z",ink)+
        line(ink,"M18 25L28 29M46 25L36 29M26 41L32 39L38 41",3)+line("#83ffff","M20 28L26 30M44 28L38 30")+line("#929ede","M25 44L30 51M39 44L34 55")],
      ["Дракон небозводу", "Кусає комету за вогняний хвіст", "#68219d",
        motion("spin",p(prism,"M3 36Q0 0 45 6Q11 10 13 39ZM60 32Q57 63 20 58Q51 50 50 33Z"))+
        p("#15577c","M15 57Q49 47 33 35L20 38L6 32L17 21L14 12L29 16L46 5L42 18L57 13L49 28L59 30L51 36L55 48L44 44L43 56Z",gold,2.4)+
        p(prism,"M10 31L23 20L39 18L26 27L42 31L31 32L20 36Z")+
        p("#071b36","M19 24L33 20L26 27ZM14 33L35 30L22 37Z")+dot("#fff349",25,24,2)+dot(ink,14,30,1.5)+
        line(gold,"M35 36L45 33M38 41L47 39M35 47L43 46M28 52L35 53",2.5)+
        motion("flare",p("#ff5943","M29 39L5 37L11 43L1 50L20 46L16 51Z")+glint(15,42,6))],
      ["Володарка ночі", "Тримає молодий місяць на долоні", "#383293",
        motion("sway",p(gold,"M45 6A26 26 0 1 0 57 43Q22 55 21 25Q21 10 45 6"))+
        p("#291849","M17 46Q8 20 32 10Q52 7 51 36L58 52L40 60Z",prism,2)+
        p("#c87ebb","M38 16L46 25L45 30L51 35L46 36Q47 44 39 42L36 50L25 43L33 33L29 29Z",ink)+
        p(gold,"M18 26L15 12L25 19L27 5L33 15L44 6L40 20L28 23Z",ink)+line(ink,"M37 28Q43 31 46 26",2.4)+
        line(prism,"M17 36Q18 46 40 55M19 29Q21 39 30 41",3)+dot(gold,31,29,4)+line(gold,"M31 32V39")+
        motion("pulse",glint(31,38,5)+glint(51,18,5)+glint(21,47,4))],
      ["Сонячний скарабей", "Штовхає сонце над золотими пісками", "#09577c",
        motion("pulse",dot("#ff7c23",32,14,10)+dot(gold,32,14,8)+glint(32,14,7))+
        motion("sway",p(prism,"M26 39Q3 40 3 12L24 28ZM38 39Q61 40 61 12L40 28Z",gold)+
        line(ink,"M5 21L21 31M10 31L21 35M59 21L43 31M54 31L43 35"))+
        line(gold,"M27 28L18 19L21 12M37 28L46 19L43 12M21 38L11 45L16 51M43 38L53 45L48 51M27 49L23 58M37 49L41 58",3)+
        p("#0c2853","M19 37Q32 10 45 37Q47 52 32 56Q17 52 19 37",gold,3)+
        p(prism,"M22 36L30 33V52Q21 48 22 36M42 36L34 33V52Q43 48 42 36")+line(gold,"M21 35L32 31L43 35M32 32V55")+glint(26,40,4)],
      ["Зоря полярного сяйва", "На кінчиках крижаної зорі танцює північне сяйво", "#08547c",
        motion("sway",p(prism,"M0 15Q12 31 23 14T44 13T64 11V38Q48 21 40 36T19 40T0 48Z"))+
        p("#11224e","M11 12L32 21L53 12L43 32L53 52L32 43L11 52L21 32Z",gold)+
        motion("spin",p(prism,"M32 5L39 25L57 32L39 39L32 59L25 39L7 32L25 25Z",gold,2.4)+
        p(white,"M32 7V32L25 25ZM55 32H32L39 25ZM32 57V32L39 39ZM9 32H32L25 39Z"))+
        dot(gold,32,32,8)+dot("#4032b3",32,32,5)+motion("pulse",glint(32,32,9)+glint(16,16,4)+glint(48,48,4))],
      ["Пегас веселки", "Розсікає грозу крилом із семи барв", "#263487",
        motion("sway",p(prism,"M17 54Q31 33 5 23L15 22L8 10L26 16L32 3L42 17L33 41Z",gold)+line(white,"M15 17L26 25M12 26L23 32M16 37L24 39"))+
        p(white,"M15 55Q31 38 25 26L21 12L33 18L41 10L40 22L54 38L49 45L34 39L41 57Z",ink)+
        p("#a6b7fa","M16 55L30 32L34 47L41 57ZM36 28L51 41L48 44L37 38Z")+
        p(gold,"M23 16L35 21L43 17L41 25L34 25L28 31Z",ink,1.4)+dot(ink,39,29,2.5)+dot(ink,49,38,1.6)+
        line(gold,"M30 33L43 43L50 35M21 48L37 52",3)+motion("pulse",glint(33,22,5)+glint(14,29,6)+glint(43,44,4))],
      ["Лев нескінченності", "Зоряна грива спалахує на межі світів", "#ae3a30",
        motion("flare",p(prism,"M0 40L9 32L1 17L16 20L14 4L28 13L36 0L43 14L57 7L53 23L64 20L55 36L64 46L46 48L42 64L31 56L19 63L17 49Z",gold))+
        p("#832444","M9 29L15 13L30 20L47 12L56 28L47 49L32 60L16 48Z",ink)+
        p(gold,"M13 18L25 22L32 13L39 22L51 18L45 32L49 40L39 49L32 55L25 49L15 40L19 32Z",ink)+
        p("#b34c28","M17 22L30 29L25 38ZM47 22L34 29L39 38Z")+
        dot(white,26,41,7)+dot(white,38,41,7)+p(ink,"M25 36H39L32 43ZM20 28L30 32L25 34ZM44 28L34 32L39 34Z")+
        line(ink,"M23 44Q28 48 32 42Q36 48 41 44",2.5)+
        motion("pulse",p(prism,"M20 9L28 16L32 5L36 16L44 9L39 20H25Z",ink)+glint(32,16,6))]
    ];

    function portrait([name, desc, background, drawing], tier, slot) {
      // Перші п’ять ключів та наступні блоки по вісім збережено для PROFILE.crest.
      const originals = ["laurel", "poseidon", "athena_owl", "cerberus", "aegis_gold"];
      const rarity = RARITY_KEYS[tier];
      const theme = slot ? THEME_KEYS[(slot - 1 + tier * 3) % THEME_KEYS.length] : undefined;
      const id = slot ? `av_${rarity}_${theme}_${slot - 1}` : `av_mkt_${originals[tier]}`;
      const stops = colors => colors.map((color, i) =>
        `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`).join("");
      let defs = "";
      let layers = dot(background,32,32,32);
      if (tier) {
        defs += `<radialGradient id="ID_bg" cx="40%" cy="35%" r="72%">${stops([background,background,"#100d28"])}</radialGradient>`;
        layers = dot("@bg",32,32,32);
      }
      if (tier === 2) {
        layers += '<g opacity=".22">' + line("#fff", "M2 24L62 40M2 40L62 24M10 10L54 54M10 54L54 10M24 2L40 62M40 2L24 62",3) + "</g>";
      }
      if (tier === 3) {
        defs += `<linearGradient id="ID_light" y2="50%"><stop stop-color="#55eeff" stop-opacity=".55"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#ff247e" stop-opacity=".48"/></linearGradient>`;
        drawing += dot("@light",32,32,32) + motion("rise",glint(10,34,3)+glint(49,16,3)+glint(52,46,2));
      }
      if (tier === 4) {
        defs += `<linearGradient id="ID_prism" gradientUnits="userSpaceOnUse" x2="48" y2="64">${stops(["#fffca2","#51ffde","#3286ff","#e97aff","#ff7840"])}</linearGradient>`;
        drawing += motion("spin",`<circle cx="32" cy="32" r="27" fill="none" stroke="@gold" stroke-width="1.6" stroke-dasharray="31 4 3 5 9 5"/>` +
          glint(32,5,4)+glint(32,59,3)+dot(white,59,32,1.7)+dot(white,5,32,1.7)) +
          motion("shine",p("#fff","M-32 0H-22L-49 64H-59ZM-18 0H-15L-42 64H-45Z"));
      }
      if (drawing.includes(gold)) {
        defs += `<linearGradient id="ID_gold" gradientUnits="userSpaceOnUse" x2="18" y2="60">${stops(["#fffbc5","#ffbf39","#fff5ad","#bb5c12","#ffdf62"])}</linearGradient>`;
      }
      const body = (layers + drawing).replace(/@(gold|prism|bg|light)/g, "url(#ID_$1)");
      const svg = `<svg class="av-svg mkt-portrait portrait-${rarity}" viewBox="0 0 64 64" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${defs ? "<defs>" + defs + "</defs>" : ""}${body}</svg>`;
      return {
        id, name, desc, rarity, theme, marketOnly: true,
        get svg() { return defs ? svg.replace(/ID_/g, uid("portrait") + "_") : svg; }
      };
    }
    const rows = [common, rare, epic, mythic, legendary].map((row, tier) =>
      row.map((entry, slot) => portrait(entry, tier, slot)));
    return [...rows.map(row => row[0]), ...rows.flatMap(row => row.slice(1))];
  })();
  // ===== 3D. ЩИТИ БОЮ РИНКУ (45 шт = по 9 на рідкість, реєструються в PL_BANNERS) =====
  // Силуети йдуть від звичайного до легендарного незалежно від індексу в id.
  const SHIELD_SHAPES_BY_THEME = {
    cyber:    ["heater", "chamfer", "faceted", "chamfer", "faceted"],
    crimson:  ["kite", "heater", "baroque", "kite", "chamfer"],
    astral:   ["baroque", "kite", "faceted", "imperial", "baroque"],
    frost:    ["heater", "faceted", "kite", "faceted", "imperial"],
    emerald:  ["kite", "heater", "imperial", "baroque", "kite"],
    imperial: ["imperial", "chamfer", "heater", "baroque", "imperial"],
    magma:    ["chamfer", "kite", "faceted", "chamfer", "baroque"],
    carbon:   ["heater", "chamfer", "kite", "heater", "chamfer"],
    aurora:   ["faceted", "baroque", "heater", "kite", "faceted"]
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

  // Змішуємо кольори один раз при створенні каталогу. SVG отримує готові RGB.
  function shieldPalette(th, tier) {
    function mix(from, to, amount) {
      return "#" + [1, 3, 5].map(i => {
        const a = parseInt(from.slice(i, i + 2), 16);
        const b = parseInt(to.slice(i, i + 2), 16);
        return Math.round(a + (b - a) * amount).toString(16).padStart(2, "0");
      }).join("");
    }
    switch (tier) {
      case 1:
        return { fill: th.c2, stroke: mix(th.hi, "#c6c3be", .48), inner: th.hi + "90",
          glow: th.c3 + "32", disc1: mix(th.c3, th.c2, .35), disc2: th.c1 };
      case 2:
        return { fill: mix(th.c2, th.c3, .22), stroke: th.hi, inner: th.stroke + "ba",
          glow: th.c3 + "78", disc1: th.c3, disc2: mix(th.c1, th.c2, .24) };
      case 3:
        return { fill: mix(th.c2, th.c1, .2), stroke: th.stroke, inner: th.hi,
          glow: th.c3 + "a8", disc1: mix(th.c3, th.hi, .4), disc2: mix(th.c1, "#000008", .55) };
      case 4:
        return { fill: mix(th.c2, th.c3, .36), stroke: mix("#ffdf88", th.stroke, .2), inner: "#fff4c6eb",
          glow: th.c3 + "d6", disc1: mix(th.hi, "#fff6d1", .32), disc2: mix(th.c1, "#200b2f", .32) };
      default:
        return { fill: mix(th.c2, "#29323d", .55), stroke: mix(th.hi, "#777c80", .65), inner: th.hi + "60",
          glow: "transparent", disc1: mix(th.c3, "#495262", .69), disc2: mix(th.c1, "#161a25", .6) };
    }
  }

  const MARKET_BATTLE_SHIELDS = [];
  RARITY_KEYS.forEach((rk, rIdx) => {
    for (let i = 0; i < 9; i++) {
      const thKey = THEME_KEYS[(i + rIdx) % THEME_KEYS.length];
      const th = THEMES[thKey];
      const sufIdx = (i + 3) % 9;
      const suf = RARITY_SUFFIXES[rk][sufIdx];
      const id = `sh_${rk}_${thKey}_${i}`;
      const shape = SHIELD_SHAPES_BY_THEME[thKey][rIdx];
      const fxClass = rIdx ? SHIELD_FX_BY_THEME[thKey] : "";
      const shieldColors = shieldPalette(th, rIdx);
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
        desc: `Геральдичний щит бою у стилі «${th.label}»`,
        preview: `linear-gradient(155deg, ${shieldColors.disc1}, ${shieldColors.fill} 52%, ${shieldColors.disc2})`,
        shieldColors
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
        if (typeof AV_SVG !== "undefined" && Array.isArray(AV_SVG)) {
          // Лобі й бій можуть одночасно показувати кілька копій портрета.
          Object.defineProperty(AV_SVG, AV_SVG.length, {
            enumerable: true, configurable: true, get: () => av.svg
          });
        }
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

  function buildHpDecorSvg(themeKey, borderCol, hiCol, c3Col, ctxUid, tier) {
    if (!themeKey || themeKey === "default") return "";
    const sc = sanitizeCtx(ctxUid);
    const gId = uid(`hpDec_${sc}`);
    let art = "";
    switch (themeKey) {
      case "magma":
        art = `
          <path d="M2 18c2-6 5-10 9-13-1 5 2 7 5 9-3 1-5 4-6 7H2z" fill="url(#${gId})" opacity="0.88"/>
          <path d="M108 18c-2-6-5-10-9-13 1 5-2 7-5 9 3 1 5 4 6 7h8z" fill="url(#${gId})" opacity="0.88"/>
          <circle cx="12" cy="5" r="1.4" fill="${hiCol}"/>
          <circle cx="98" cy="5" r="1.4" fill="${hiCol}"/>`;
        break;
      case "frost":
        art = `
          <polygon points="1,12 8,5 14,12 8,19" fill="url(#${gId})" stroke="${hiCol}" stroke-width="0.7" opacity="0.9"/>
          <polygon points="109,12 102,5 96,12 102,19" fill="url(#${gId})" stroke="${hiCol}" stroke-width="0.7" opacity="0.9"/>
          <path d="M15 3l4 3-4 3M95 3l-4 3 4 3" fill="none" stroke="${hiCol}" stroke-width="1" stroke-linecap="round"/>`;
        break;
      case "cyber":
        art = `
          <path d="M1 8L7 2H17M1 16L7 22H17M109 8L103 2H93M109 16L103 22H93" fill="none" stroke="${borderCol}" stroke-width="1.5" stroke-linecap="square"/>
          <rect x="3" y="10" width="4" height="4" fill="${hiCol}"/>
          <rect x="103" y="10" width="4" height="4" fill="${hiCol}"/>
          <line x1="18" y1="2.5" x2="92" y2="2.5" stroke="${hiCol}" stroke-width="0.9" opacity="0.65"/>`;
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
          <circle cx="8" cy="12" r="2.2" fill="${hiCol}"/>
          <circle cx="102" cy="12" r="2.2" fill="${hiCol}"/>
          <circle cx="15" cy="5" r="1.1" fill="#ffffff" opacity="0.85"/>
          <circle cx="95" cy="19" r="1.1" fill="#ffffff" opacity="0.85"/>`;
        break;
      case "emerald":
        art = `
          <path d="M4 12l6-7 4 7-4 7zM106 12l-6-7-4 7 4 7z" fill="url(#${gId})" stroke="${hiCol}" stroke-width="0.8"/>
          <path d="M14 5h6M14 19h6M90 5h6M90 19h6" stroke="${borderCol}" stroke-width="1.1" stroke-linecap="round"/>`;
        break;
      case "aurora":
        art = `
          <path d="M2 16C7 6 13 18 19 8" fill="none" stroke="url(#${gId})" stroke-width="2" stroke-linecap="round"/>
          <path d="M108 16C103 6 97 18 91 8" fill="none" stroke="url(#${gId})" stroke-width="2" stroke-linecap="round"/>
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
    const trim = tier === 4 ? "#ffdf74" : hiCol;
    const armor = tier >= 3 ? `
      <path d="M18 2H7L1 8V16L7 22H18L10 18L6 12L10 6ZM92 2H103L109 8V16L103 22H92L100 18L104 12L100 6Z"
        fill="url(#${gId})" stroke="${trim}" stroke-width="1"/>
      <path d="M14 1H37L42 3H18ZM96 1H73L68 3H92Z" fill="${trim}"/>
      ${tier === 4 ? '<path class="hp-diadem" d="M39 2L49 1L55 4L61 1L71 2L55 7ZM12 22H44L50 20H17ZM98 22H66L60 20H93Z" fill="#ffdf74"/>' : ""}` : "";
    return `<svg class="pl-hp-decor-svg" viewBox="0 0 110 24" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="${gId}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${hiCol}"/>
          <stop offset="55%" stop-color="${c3Col}"/>
          <stop offset="100%" stop-color="${borderCol}"/>
        </linearGradient>
      </defs>
      ${armor}${art}
    </svg>`;
  }

  function getFrameHpTheme(frameId, ctxUid = "p") {
    const frame = getAvatarFrameById(frameId);
    const tier = RARITY_KEYS.indexOf(frame.rarity);
    const th = THEMES[frame.theme];
    const plain = tier === 0;
    const border = plain ? "#a28b65" : tier === 4 ? "#ffda72" : tier === 3 ? th.stroke : th.hi;
    const cssVars = {
      "--frame-hp-bg": plain ? "#10141d" : `linear-gradient(180deg, ${th.c2}ee, ${th.c1}f7)`,
      "--frame-hp-border": border,
      "--frame-hp-glow": tier < 2 ? "transparent" : tier === 2 ? th.c3 + "40" : th.glow,
      "--frame-hp-accent": "#fffbeb",
      "--frame-hp-icon": plain ? "#d7be8c" : th.hi
    };
    return {
      frameId: frame.id,
      themeKey: frame.theme,
      rarity: frame.rarity,
      shapeClass: plain ? "hp-shape-pill" : HP_SHAPE_BY_THEME[frame.theme],
      animClass: tier >= 3 ? HP_FX_BY_THEME[frame.theme] : "",
      cssVars,
      styleAttr: Object.entries(cssVars).map(([k, v]) => `${k}:${v}`).join(";"),
      decorSvg: tier >= 2 ? buildHpDecorSvg(frame.theme, border, th.hi, th.c3, ctxUid, tier) : ""
    };
  }

  function getBattleShieldMeta(bannerObjOrId) {
    const obj = bannerObjOrId && typeof bannerObjOrId === "object" ? bannerObjOrId : null;
    const bn = obj?.theme ? obj : getBattleShieldById(obj?.id || bannerObjOrId) || {};
    const themeKey = Object.hasOwn(THEMES, bn.theme) ? bn.theme : "carbon";
    const rarity = RARITY_KEYS[bn.rarIdx] || bn.rarity || "common";
    const rarIdx = Math.max(0, RARITY_KEYS.indexOf(rarity));
    return {
      id: bn.id || "obsidian",
      themeKey,
      shape: bn.shape || "heater",
      fxClass: rarIdx ? (bn.fxClass ?? SHIELD_FX_BY_THEME[themeKey]) : "",
      rarity,
      rarIdx,
      variantIdx: bn.variantIdx || 0,
      colors: bn.shieldColors || shieldPalette(THEMES[themeKey], rarIdx)
    };
  }

  function buildShieldReliefSvg(meta, sheenId) {
    const { id, rarIdx: tier, themeKey: theme, colors: c, variantIdx } = meta;
    if (!tier) return "";
    const metal = `url(#${sheenId})`;
    const edge = c.stroke, dark = c.disc2;
    const light = THEMES[theme].hi;
    const v = variantIdx % 3;
    const pair = svg => `${svg}<g transform="translate(92 0) scale(-1 1)">${svg}</g>`;
    const plate = (d, fill = metal, stroke = edge, width = 1) =>
      `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
    const line = (d, color = edge, width = 1.4) => plate(d, "none", color, width);
    const fx = (name, svg) => meta.fxClass ? `<g class="sh-anim-${name}">${svg}</g>` : svg;
    const glint = (x, y, r) =>
      `<path transform="translate(${x} ${y}) scale(${r})" fill="#fffdf5" d="M0 -1L.22 -.21L1 0L.22 .21L0 1L-.22 .21L-1 0L-.22 -.21Z"/>`;
    const gem = (x, y, w, h, color = light) => `<g transform="translate(${x} ${y})">
      ${plate(`M0 -${h}L${w} 0L0 ${h}L-${w} 0Z`, color, edge, 1.5)}
      <path d="M0 0L${w} 0L0 ${h}L-${w} 0Z" fill="${dark}" opacity=".68"/>
      <path d="M0 0L-${w} 0L0 -${h}Z" fill="#fff" opacity=".8"/>
    </g>`;
    const rivet = (x, y) => `<circle cx="${x}" cy="${y}" r="2.6" stroke="${dark}" fill="${metal}"/>`;
    const layer = svg => `<g class="shield-relief-layer" stroke-linejoin="round" stroke-linecap="round">${svg}</g>`;

    // Відкриті ділянки довкола портрета: наплічники, ребра та кіль під іменем.
    if (tier === 1) {
      const shoulder = [
        plate("M1 16L12 5H24L13 11L5 29Z") + rivet(9, 14),
        line("M5 28L4 12L21 9M7 23L16 14", edge, 2) + rivet(9, 16),
        plate("M2 8L24 12L12 18L7 29Z") + rivet(10, 14)
      ][v];
      return layer(pair(shoulder) + plate("M34 85L46 91L58 85L46 98Z") +
        fx("shimmer", pair(glint(10, 14, 2.8))));
    }

    const embers = () => fx("ember", pair(`<path fill="#ffb12d" d="M-4 65L-6 59L-2 55L-1 62ZM7 72L4 66L8 64Z"/>`)) +
      fx("ember", pair(`<path fill="#fff499" d="M1 43L-1 36L3 39ZM-5 29L-7 24L-4 26Z"/>`));
    const orbit = (radius, color, dash = "none") =>
      `<circle cx="46" cy="47" r="${radius}" fill="none" stroke="${color}" stroke-width="1.4" stroke-dasharray="${dash}"/>`;
    const stardust = () => fx("orbit", orbit(54, light, "19 8 2 5") + glint(46, -7, 3) + glint(46, 101, 3));
    const twinkle = (x, y) => fx("shimmer", pair(glint(x, y, 4.5)));
    const laurel = (color, rim) => pair(
      line("M29 85Q-13 61 0 14", rim, 2) +
      [ [0,25,-2], [-2,38,-10], [0,51,-23], [6,64,-37], [16,75,-45] ].map(([x,y,a]) =>
        `<g transform="translate(${x} ${y}) rotate(${a})">${plate("M0 2Q-10 -1 -11 -14Q-1 -11 0 2M0 2Q0 -10 8 -14Q10 -5 0 2",color,rim,.85)}</g>`
      ).join("")
    );
    const ice = (x, y, angle, scale) => `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">
      ${plate("M0 -18L7 -7L5 8L0 14L-6 7L-7 -7Z", "#208ac9", "#d5fcff", 1.2)}
      <path d="M0 -18L7 -7L0 -3L-7 -7Z" fill="#e1fbff"/>
      <path d="M0 -18V14L-6 7L-7 -7Z" fill="#88eaff"/>
      <path d="M0 -3L7 -7L0 14Z" fill="#0c468e"/>
    </g>`;
    const crown = (stone, style = v) => {
      const profile = [
        "M26 -6L38 -1L46 -13L54 -1L66 -6L60 5L46 2L32 5Z",
        "M21 -5L34 -2L38 -8L42 -6L46 -14L50 -6L54 -8L58 -2L71 -5L61 5L46 1L31 5Z",
        "M23 -10L34 -3L40 -10H52L58 -3L69 -10L64 3L55 6L46 2L37 6L28 3Z",
        "M20 -8L32 -2L34 -11L40 -5L46 -14L52 -5L58 -11L60 -2L72 -8L64 6Q46 -2 28 6Z"
      ][style];
      return plate(profile, metal, "#ffdf88", 1.5) + gem(46, -5, 4, 6, stone) + fx("shimmer", glint(44, -8, 4));
    };
    const keel = color => plate("M28 84L40 87L46 83L52 87L64 84L46 109Z") + gem(46, 96, 6, 9, color);

    // Дорога Олімпу й Глава II мають власні композиції незалежно від ринкових серій.
    switch (id) {
      case "frost":
        return layer(pair(ice(6, 10, -28, 1.08) + ice(19, 6, 10, .72) + ice(4, 36, 6, .58)) +
          ice(46, 94, 180, .92) + twinkle(4, 5));
      case "magma":
        return layer(pair(
          plate("M15 30L1 24L-8 -6L8 9L20 -3L23 9L12 17L6 33L10 54L-2 70L-5 44L2 35Z", "#24142a", "#ff8c33", 1.8) +
          line("M-5 2L6 15L17 7M6 15L4 23M2 42L6 52L1 61", "#ff5421", 3.4) +
          line("M-5 2L6 15L17 7M2 42L6 52L1 61", "#ffe168", 1.2)
        ) + embers() + gem(46, 94, 6, 9, "#ff5120"));
      case "astral":
        return layer(orbit(51, "#ccabff") + stardust() + pair(gem(0, 24, 4, 6) + glint(4, 76, 6)) +
          fx("shimmer", glint(46, -4, 10) + glint(46, 98, 10)) + pair(glint(-5, 51, 4)));
      case "imperial":
        return layer(laurel(metal, "#fff0ae") + crown("#d81043", 3) +
          pair(gem(9, 12, 5, 7, "#cf173f")) + keel("#c41342") + twinkle(2, 53));
      case "glacial_bastion":
        return layer(pair(
          plate("M-5 29L-3 -3L8 3L17 -7L25 6L18 17L10 13L6 35L9 64L0 58Z", "#338bc6", "#ddfcff") +
          plate("M-3 -3L10 13L-5 29ZM17 -7L18 17L8 3ZM0 58L6 35L9 64Z", "#a9f2ff") +
          line("M-5 29L6 35L10 13L17 -7M6 35L0 58", "#e8fdff")
        ) + ice(46, 93, 180, .86) + twinkle(10, 13));
      case "aegis_permafrost":
        return layer(laurel("#8deaff", edge) + pair(ice(6, 8, -22, 1.06) + ice(19, 6, 6, .74)) +
          crown("#12c2ff") + keel("#58e5ff") + twinkle(-2, 32) + fx("laurel", pair(glint(13, 69, 5))));
    }

    const corner = [
      plate("M0 7L26 7L10 15L5 27Z") + rivet(7, 12),
      plate("M1 11L12 3L24 8L12 11L7 24Z") + gem(10, 10, 3, 5),
      plate("M0 4L16 12L5 25Z") + line("M5 11L7 17M11 8L24 4", light, 2)
    ][v];
    if (tier === 2) {
      let inlay;
      switch (theme) {
        case "cyber": case "carbon":
          inlay = line("M4 22V34L10 40V53L5 59M1 31V43L5 47V53", light, 2) + rivet(5, 59);
          break;
        case "frost": case "astral":
          inlay = gem(6, 32, 4, 9) + gem(8, 51, 3, 6) + glint(6, 22, 3);
          break;
        case "magma": case "crimson":
          inlay = plate("M2 20L11 28L5 43L-2 33ZM5 42L13 51L6 65L1 54Z", c.disc1);
          break;
        case "imperial":
          inlay = line("M4 21V39H11V29H8V35M5 44H11V59H5V50H8V55", light, 2);
          break;
        case "emerald":
          inlay = plate("M9 57Q-1 54 2 44Q10 49 9 57M6 42Q0 29 11 22Q14 34 6 42", light);
          break;
        case "aurora":
          inlay = line("M8 22Q-1 31 6 43T7 62M12 22Q5 31 11 42", light, 2.6);
          break;
      }
      return layer(pair(corner + inlay + glint(6, 58, 3)) + gem(46, 93, 5, 8) + twinkle(7, 12));
    }

    // Міфічні отримують зовнішнє оздоблення, легендарні також мають вінець і підвіску.
    const royal = tier === 4;
    const jewel = THEMES[theme].c3;
    let sides = "";
    switch (theme) {
      case "imperial": case "aurora": {
        const feather = theme === "aurora" ? "#7de8ec" : "#ffdc8a";
        const feathers = plate("M12 49Q-10 31 -13 -5L16 14L8 24L19 23Z", metal, edge, 1.5) +
          plate("M10 42Q-4 37 -12 19L5 25L-9 9L9 18L16 14Z", feather, dark, 1.2) +
          plate("M9 57Q-4 51 -11 34L6 42L14 34Z", metal, edge) +
          line("M-8 3L12 19M-6 25L7 34M-5 40L5 47", "#fff8d6") +
          gem(9, 27, 5, 9, theme === "aurora" ? light : "#a83668");
        sides = pair(feathers) + fx(theme === "aurora" ? "wave" : "laurel",
          pair(line("M-9 7L7 22M-5 28L5 35M-3 44L6 49", "#fff", 1.8)));
        break;
      }
      case "magma": case "crimson":
        sides = pair(plate("M18 16L7 31L-8 22L-11 -10L4 10L9 -4L14 9L28 1Z", "#200f21", edge, 1.7) +
          plate("M13 46L15 69L29 85L5 76L-8 45L6 57Z", "#250f22", edge, 1.7) +
          plate("M-11 -10L-3 18L7 31L-8 22ZM-8 45L8 70L29 85L5 76Z", jewel, light) +
          line("M-4 8L6 17L9 5M4 58L11 69", "#ffad44", 2) + gem(7, 19, 3, 6, jewel)) + embers();
        break;
      case "frost":
        sides = ice(5, 10, -28, 1.34) + ice(19, 5, 10, .76) +
          ice(83, 8, 14, 1.11) + ice(93, 20, 30, .86) +
          pair(ice(2, 47, 166, .9)) + ice(46, 89, 180, 1.1) + twinkle(4, 11);
        if (royal) sides += fx("wave", pair(line("M-2 39L5 46L0 56", "#f1fdff", 2)));
        break;
      case "astral":
        sides = orbit(55, edge) + stardust() +
          pair(gem(5, 10, 5, 8, jewel) + glint(3, 81, 7) + glint(-9, 47, 5)) +
          fx("shimmer", pair(glint(5, 10, 6)));
        break;
      case "cyber": case "carbon": {
        const gear = `<g transform="translate(1 ${v === 1 ? 36 : 28})">
          ${plate("M-3 -13H3L4 -9L8 -11L12 -7L9 -3L13 -2V3L9 4L11 8L7 12L3 9L2 13H-3L-4 9L-8 11L-12 7L-9 3L-13 2V-3L-9 -4L-11 -8L-7 -12L-3 -9Z", metal)}
          <circle r="7.4" fill="${dark}" stroke="${edge}" stroke-width="1.5"/>
          ${plate("M-5 0L-3 -4H3L5 0L3 4H-3Z", jewel, light)}
        </g>`;
        sides = pair(plate("M-4 11L10 5H22L7 22V55L14 67L6 71L-4 57Z", dark, edge, 1.7) +
          rivet(3, 14) + rivet(3, 55) + gear) +
          fx("scan", pair(line("M-7 34H10", "#e6ffff", 2.5)));
        break;
      }
      case "emerald":
        sides = laurel("#1bc688", edge) + pair(gem(4, 11, 5, 9, "#56ffb7")) +
          fx("rune", pair(line("M-4 27L1 32L-2 37M1 47L6 52L4 57", "#f2ffbe", 2.5)));
        break;
    }
    const crest = royal ? crown(jewel) : pair(corner);
    const point = royal ? keel(jewel) : gem(46, 95, 5 + v, 8, jewel);
    return layer(sides + crest + point + (royal ? twinkle(8, 14) : ""));
  }

  function renderBattleShieldSvg(bannerObjOrId, ctxUid = "sh") {
    const meta = getBattleShieldMeta(bannerObjOrId);
    const sc = sanitizeCtx(ctxUid);
    return window.DCARD_SHIELDS.render(meta, prefix => uid(`${prefix}_${sc}`), buildShieldReliefSvg);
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
        ${renderBannerLayersHtml(item.meta)}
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
        <div class="pm-cc-ico">${caseIcon(caseR.key)}</div>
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
    return `<img class="vault-art" src="assets/vaults/${r.key}.webp" alt="" width="800" height="720">`;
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
              ${caseIcon(r.key, "mini-ch")}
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
              ${UI_IC.chest}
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
    for (const button of ov.querySelectorAll("[data-case-inv], [data-case-buy]:enabled")) {
      const prepare = () => {
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
          DCARD_VAULT.prepare(button.dataset.caseInv || button.dataset.caseBuy);
        }
      };
      button.addEventListener("pointerenter", prepare, {once:true});
      button.addEventListener("focus", prepare, {once:true});
    }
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

  // Нагорода вже збережена. Пропуск і закриття керують лише показом.
  function launchCaseOpeningAnimation(result, opts = {}) {
    if (_isOpeningCase) return;
    _isOpeningCase = true;
    const { caseDef, dropRarityKey, item } = result;
    const ov = getCaseOpenOverlay();
    const market = document.getElementById("market-ov");
    const active = market?.classList.contains("open");
    const previousFocus = document.activeElement;
    const body = document.getElementById("mkt-body");
    const head = document.getElementById("mkt-head");
    const scroll = {
      left: window.scrollX, top: window.scrollY, market: market?.scrollTop,
      x: body?.scrollLeft, y: body?.scrollTop, collapsed: head?.classList.contains("is-collapsed"),
      inert: market?.inert
    };
    if (active) {
      clearMarketHeaderBinding();
      market.inert = true;
    }
    const lock = "vault-locked";
    document.documentElement.classList.add(lock);
    const rarity = RARITY_BY_KEY[dropRarityKey];
    ov.className = "case-open-ov open";
    ov.setAttribute("role","dialog");
    ov.setAttribute("aria-modal","true");
    ov.setAttribute("aria-hidden","false");
    ov.setAttribute("aria-label",caseDef.caseSub);
    ov.style.setProperty("--drop-c",rarity.color);
    ov.style.setProperty("--drop-b",rarity.bright);
    ov.style.setProperty("--case-glow", caseDef.bright);
    ov.innerHTML = `
      <div class="vault-veil" aria-hidden="true"></div>
      <div class="vault-scene" aria-hidden="true">
        <canvas class="vault-pedestal" width="960" height="234"></canvas>
        <div class="vault-reflection"><i></i></div>
        <div class="vault-shadow"></div>
        <div class="vault-stage"></div>
        <canvas class="vault-particles"></canvas>
      </div>
      <div class="vault-prize" inert aria-hidden="true">
        <div class="vault-item">
          <div class="vault-glint"></div>
          <div class="vault-artwork">${renderItemPreviewHtml(item,"xl")}</div>
        </div>
        <div class="vault-details">
          <div class="vault-tier">${esc(rarity.name)}</div>
          <h2 id="vault-name"${item.type === "title" ? " hidden" : ""}>${esc(item.name)}</h2>
          <div class="vault-actions">
            <button type="button" id="btn-co-equip">Одягнути</button>
            <button type="button" id="btn-co-claim">Закрити</button>
          </div>
        </div>
      </div>
      <button type="button" id="btn-co-skip">Пропустити</button>`;

    function restoreScroll() {
      document.documentElement.classList.remove(lock);
      if (active) {
        const current = document.getElementById("mkt-body");
        market.scrollTop = scroll.market;
        current?.scrollTo({left:scroll.x, top:scroll.y, behavior:"instant"});
        document.getElementById("mkt-head")?.classList.toggle("is-collapsed",scroll.collapsed);
      }
      window.scrollTo({top:scroll.top,left:scroll.left,behavior:"instant"});
    }
    function finish(equipped) {
      _isOpeningCase = false;
      ov.className = "case-open-ov";
      ov.setAttribute("aria-hidden","true");
      ov.removeAttribute("aria-labelledby");
      delete ov.dataset.phase;
      ov.replaceChildren();
      const applied = equipped && equipItem(item);
      if (active) {
        market.inert = scroll.inert;
        renderMarketModal();
      }
      restoreScroll();
      if (typeof snd === "function") snd(equipped ? "swap" : "throw");
      if (!equipped && typeof renderBentoHub === "function" && document.getElementById("ov")?.style.display !== "none" && !window.TOUR) {
        renderBentoHub("");
      }
      if (applied) showToastNotification(`Застосовано: «${item.name}»`);
      if (typeof opts.onDone === "function") opts.onDone(result);
      if (!_isOpeningCase && document.activeElement === document.body) {
        const target = previousFocus?.isConnected && previousFocus !== document.body ? previousFocus :
          market?.querySelector(`[data-case-inspect="${caseDef.key}"]`);
        target?.focus({preventScroll:true});
      }
    }
    DCARD_STRIKE.play(ov,result,{
      ...opts,
      onReveal(value) {
        restoreScroll();
        opts.onReveal?.(value);
      }
    },finish);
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
    renderBannerLayersHtml,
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
    caseIcon,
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
